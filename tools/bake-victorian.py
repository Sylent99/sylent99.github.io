"""Bakes the Victorian's soft light (sky light + two bounces; the sun stays live in the game).
   pip install numpy pillow xatlas embreex;  python3 tools/bake-victorian.py   (run from the repo root)
   Writes assets/models/victorian_light.png (sqrt of the light) and victorian_light.bin.gz (lightmap coordinates).
   Re-run it whenever victorian.glb changes."""
import json, struct, gzip, re, time, numpy as np, xatlas
from PIL import Image
from embreex import rtcore_scene, mesh_construction

t0 = time.time(); SIZE = 2048; RAYS = 64
b = open('assets/models/victorian.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]
g = json.loads(b[20:20+n]); blob = b[28+n:]
def acc(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0) or k*np.dtype(dt).itemsize
    raw = np.frombuffer(blob, np.uint8, (a['count']-1)*st + k*np.dtype(dt).itemsize, o)
    idx = (np.arange(a['count'])[:, None]*st + np.arange(k*np.dtype(dt).itemsize)).ravel()
    return raw[idx].view(dt).reshape(a['count'], k)
def local(nd):
    if 'matrix' in nd: return np.array(nd['matrix']).reshape(4, 4).T
    x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); M = np.eye(4)
    R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    M[:3, :3] = R*nd.get('scale', [1, 1, 1]); M[:3, 3] = nd.get('translation', [0, 0, 0]); return M

fix = json.loads(re.search(r'const DOOR_FIX=(\{.*?\});', open('game/world/index.html', encoding='utf-8').read(), re.S).group(1))
clean = lambda s: re.sub(r'[\[\]\.:/]', '', s.replace(' ', '_'))
prims = []
def walk(i, M, door):
    nd = g['nodes'][i]; M = M @ local(nd); name = clean(nd.get('name', ''))
    leaf = name if re.match(r'Doors?_(?!.*(Handle|Circle|Knob))', name) else door
    if 'mesh' in nd and nd.get('name') != 'Ground':
        for p in g['meshes'][nd['mesh']]['primitives']:
            L = acc(p['attributes']['POSITION']).astype(np.float32); I = acc(p['indices']).astype(np.uint32).ravel()
            P = L @ M[:3, :3].T + M[:3, 3]
            N = acc(p['attributes']['NORMAL']) @ np.linalg.inv(M[:3, :3]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
            mat = g['materials'][p['material']]['name'] if 'material' in p else ''
            key = ','.join(['%d' % len(L), '%d' % len(I)] + [re.sub(r'^-(0\.0+)$', r'\1', '%.3f' % v) for v in L[0]] + [re.sub(r'^-(0\.0+)$', r'\1', '%.2f' % v) for v in M[:3, 3]])
            if leaf and leaf in fix:   # bake doors shut, as the game starts them
                hx, hz, turn = fix[leaf][:3]; c, s = np.cos(turn), np.sin(turn)
                R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); H = np.array([hx, 0, hz]); P = (P-H) @ R.T + H; N = N @ R.T
            if name.startswith(('Outer_Walls_Top', 'Outer_Wall_02')): N = -N   # the attic gables and the back porch's column and beam are modelled inside out: light the street side, not the attic
            if name.startswith('Under_Roof'): N[:, 1] = -np.abs(N[:, 1])   # soffits: some triangles face the attic
            prims.append(dict(key=key, P=P.astype(np.float32), N=N.astype(np.float32), I=I.reshape(-1, 3), mat=mat, door=bool(leaf) or 'Garage_Door' in name, box=name.startswith(('Outer_Wall_02', 'Under_Roof'))))
    for c in nd.get('children', []): walk(c, M, leaf)
for r in g['scenes'][0]['nodes']: walk(r, np.eye(4), '')

glass = lambda p: p['mat'].lower().startswith('glass')
lit = [p for p in prims if not glass(p)]
atlas = xatlas.Atlas()
for p in lit: atlas.add_mesh(p['P'], p['I'], p['N'])
pack = xatlas.PackOptions(); pack.resolution = SIZE; pack.padding = 2; pack.bilinear = True; pack.create_image = False
chart = xatlas.ChartOptions(); chart.max_iterations = 1
atlas.generate(chart_options=chart, pack_options=pack)
W, H = atlas.width, atlas.height
print('unwrapped', len(lit), 'meshes into', W, H, 'atlases', atlas.atlas_count, round(time.time()-t0), 's', flush=True)
assert atlas.atlas_count == 1

# ---- which texel belongs to which point of which triangle
pos = np.zeros((H, W, 3), np.float32); nor = np.zeros((H, W, 3), np.float32); have = np.zeros((H, W), bool)
corner_uv = []
tid = np.zeros((H, W), np.int32); ntri = 0
for m, p in enumerate(lit):
    vmap, ind, uv = atlas[m]
    T = uv[ind] * [W, H]                                  # (tris, 3, 2) in texels
    corner_uv.append(uv[ind].astype(np.float32))
    V = p['P'][vmap][ind]; Nn = p['N'][vmap][ind]
    for t in range(len(ind)):
        ntri += 1
        (ax, ay), (bx, by), (cx, cy) = T[t]
        d = (by-cy)*(ax-cx) + (cx-bx)*(ay-cy)
        if abs(d) < 1e-8: continue
        x0, x1 = max(int(min(ax, bx, cx)-.7), 0), min(int(max(ax, bx, cx)+1.7), W); y0, y1 = max(int(min(ay, by, cy)-.7), 0), min(int(max(ay, by, cy)+1.7), H)
        X, Y = np.meshgrid(np.arange(x0, x1)+.5, np.arange(y0, y1)+.5)
        a = ((by-cy)*(X-cx)+(cx-bx)*(Y-cy))/d; b_ = ((cy-ay)*(X-cx)+(ax-cx)*(Y-cy))/d; c = 1-a-b_
        inside = (a >= -.02) & (b_ >= -.02) & (c >= -.02)
        if not inside.any():
            yy, xx = min(int((ay+by+cy)/3), H-1), min(int((ax+bx+cx)/3), W-1)
            if have[yy, xx]: continue
            pos[yy, xx] = V[t].mean(0); nor[yy, xx] = Nn[t].mean(0); have[yy, xx] = True; tid[yy, xx] = ntri; continue
        yi = (Y[inside]-.5).astype(int); xi = (X[inside]-.5).astype(int)
        w = np.stack([a[inside], b_[inside], c[inside]], 1)
        pos[yi, xi] = w @ V[t]; nor[yi, xi] = w @ Nn[t]; have[yi, xi] = True; tid[yi, xi] = ntri
ys, xs = np.nonzero(have); P = pos[ys, xs]; N = nor[ys, xs]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
print('texels', len(P), round(time.time()-t0), 's', flush=True)

# ---- rays. Glass and door leaves don't block (doors open; their own light is baked shut)
occ = [p for p in lit if not p['door']]
ground = np.array([[-60, -1.17, -70], [50, -1.17, -70], [50, -1.17, 60], [-60, -1.17, 60]], np.float32)
tri = np.concatenate([p['P'][p['I']] for p in occ] + [ground[[[0, 2, 1], [0, 3, 2]]]]).astype(np.float32)
# texel address of every occluder corner, so a bounce ray can read the light where it lands
tuv = np.concatenate([corner_uv[m] for m, p in enumerate(lit) if not p['door']])
scene = rtcore_scene.EmbreeScene(); mesh_construction.TriangleMesh(scene, tri)
# some faces point into their own wall: where the normal side is boxed in and the other side is open, use the other
def room(sign):
    r = np.random.default_rng(7); tot = np.zeros(len(P))
    for k in range(12):
        D = r.normal(size=(len(P), 3)).astype(np.float32); D /= np.linalg.norm(D, axis=1)[:, None]
        D *= np.where((D*N*sign).sum(1) < 0, -1, 1)[:, None].astype(np.float32)
        t = scene.run((P + N*sign*.012).astype(np.float32), D, output=1); tot += np.where(t['primID'] < 0, 4.0, np.minimum(t['tfar'], 4.0))
    return tot/12
front, back = room(1), room(-1)
T_ = tid[ys, xs]; C_ = np.maximum(np.bincount(T_), 1)          # decide once per triangle, not per texel
front, back = (np.bincount(T_, front)/C_)[T_], (np.bincount(T_, back)/C_)[T_]
sure = np.concatenate([[0]] + [np.full(len(p['I']), p['box']) for p in lit]).astype(bool)[T_]   # already turned the right way by name: leave alone
flip = (front < .35) & (back > front*2 + .1) & ~sure
N[flip] *= -1
print('flipped', int(flip.sum()), 'of', len(P), round(time.time()-t0), 's', flush=True)
rng = np.random.default_rng(1)
T1 = np.cross(N, np.where(np.abs(N[:, 1:2]) < .9, [0, 1, 0], [1, 0, 0])); T1 /= np.linalg.norm(T1, axis=1)[:, None]; T2 = np.cross(N, T1)
def gather(light):
    """light: the previous pass's atlas (None = sky only). Returns new per-texel light 0..1."""
    total = np.zeros(len(P), np.float32); r = np.random.default_rng(1)
    for k in range(RAYS):
        u1 = (k + r.random(len(P)))/RAYS; u2 = (k*0.618034 + r.random()) % 1 + r.random(len(P))*.05
        rad = np.sqrt(u1); phi = 2*np.pi*u2
        D = (T1*(rad*np.cos(phi))[:, None] + T2*(rad*np.sin(phi))[:, None] + N*np.sqrt(1-u1)[:, None]).astype(np.float32)
        O = (P + N*.012).astype(np.float32)
        res = scene.run(O, D, output=1); prim = res['primID']; miss = prim < 0
        v = np.zeros(len(P), np.float32)
        v[miss] = np.where(D[miss, 1] > -.02, 1.0, .3)
        floor = (~miss) & (prim >= len(tuv)); v[floor] = .22
        if light is not None:
            h = np.nonzero((~miss) & (prim < len(tuv)))[0]
            bu = res['u'][h][:, None]; bv = res['v'][h][:, None]; c = tuv[prim[h]]
            uv = c[:, 0]*(1-bu-bv) + c[:, 1]*bu + c[:, 2]*bv
            v[h] = .55*light[np.clip((uv[:, 1]*H).astype(int), 0, H-1), np.clip((uv[:, 0]*W).astype(int), 0, W-1)]
        total += v
    return total/RAYS
def dilate(img, mask, steps=4):
    img = img.copy(); mask = mask.copy()
    for _ in range(steps):
        s = np.zeros_like(img); c = np.zeros_like(img)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            m = np.roll(mask, (dy, dx), (0, 1)); s += np.roll(img, (dy, dx), (0, 1))*m; c += m
        new = (~mask) & (c > 0); img[new] = s[new]/c[new]; mask |= new
    return img
light = None
for bounce in range(3):
    v = gather(light); img = np.zeros((H, W), np.float32); img[ys, xs] = v; light = dilate(img, have)
    print('pass', bounce+1, 'mean', round(float(v.mean()), 3), round(time.time()-t0), 's', flush=True)

# smooth the ray noise inside charts only
acc_, cnt = light*have*2, have*2.0
for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
    m = np.roll(have, (dy, dx), (0, 1)); val = np.roll(light, (dy, dx), (0, 1))
    close = np.linalg.norm(np.roll(pos, (dy, dx), (0, 1)) - pos, axis=2) < .25
    ok = m & have & close; acc_ += val*ok; cnt += ok
light = dilate(np.where(cnt > 0, acc_/np.maximum(cnt, 1), 0).astype(np.float32), have, 6)
Image.fromarray((np.sqrt(np.clip(light, 0, 1))*255+.5).astype(np.uint8)).save('assets/models/victorian_light.png', optimize=True)
head = []; body = []
for m, p in enumerate(lit):
    head.append([p['key'], len(corner_uv[m])*3]); body.append(np.round(corner_uv[m].reshape(-1, 2)*65535).astype(np.uint16))
h = json.dumps(head).encode(); h += b' '*(-(len(h)+4) % 4)
open('assets/models/victorian_light.bin.gz', 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + np.concatenate(body).tobytes(), 9))
print('written', round(time.time()-t0), 's')
