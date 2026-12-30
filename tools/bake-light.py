"""Path traces the Victorian's light in Blender's Cycles, one layer at a time, onto a sheet the game lays over the untouched textures.
   pip install bpy numpy pillow opencv-python-headless xatlas embreex pyoidn   (bpy 5 needs Python 3.13)
   python3.13 tools/bake-light.py prep            lays the house out flat: assets/models/light/uv.bin.gz (run again whenever victorian.glb changes)
   python3.13 tools/bake-light.py hidden          marks what is tucked behind trim: assets/models/light/hidden.png (right after prep)
   python3.13 tools/bake-light.py LAYER [samples] LAYER = sky | lamps | sun_am | sun_noon | sun_pm  ->  assets/models/light/LAYER.webp
   python3.13 tools/bake-light.py patch LAYER [samples]   bakes only the furniture pieces that were still inside out and lays them over the finished layer (a full bake now has them too)
   python3.13 tools/bake-light.py join            packs the three sun layers into suns.webp, the one the game loads
   python3.13 tools/bake-light.py trim sky lamps suns   last of all: evens out the light along mouldings and edges thinner than the sheet can draw (needs scipy)
   Every layer holds sqrt(light / its scale), so 255 is SCALE[layer]. sky and lamps hold all of their light; the sun layers hold only what bounces, because the game draws
   the direct sun itself. Doors: shut for the lamps, out of the way for daylight, as before."""
import warnings; warnings.filterwarnings('ignore')
import sys, json, struct, gzip, re, time, os, math, numpy as np
t0 = time.time(); OUT = 'assets/models/light/'; SIZE = 4096; os.makedirs(OUT, exist_ok=True)
SCALE = dict(sky=1., lamps=2.5, sun_am=.5, sun_noon=.5, sun_pm=.5)
SUN = dict(sun_am=(.39988, .34553, -.84894), sun_noon=(.72855, .68228, -.0609), sun_pm=(.5388, .32822, .77586))      # toward the sun at 9:00, 13:00 and 17:00, from the game's sky
LAMPS = json.load(open('tools/victorian_lamps.json'))                                                                # x, y, z in house metres and strength, one per bulb, from tools/house-fixtures.py
if sys.argv[1] == 'join':                               # the three sun layers become one picture: morning in red, midday in green, evening in blue
    from PIL import Image
    k = [np.asarray(Image.open(OUT+f'{n}.webp').convert('RGB')).astype(np.float32)/255 for n in ('sun_am', 'sun_noon', 'sun_pm')]
    Image.fromarray(np.stack([np.sqrt((q*q).mean(2))*255+.5 for q in k], 2).astype(np.uint8)).save(OUT+'suns.webp', quality=93, method=4); print('suns.webp', os.path.getsize(OUT+'suns.webp')//1024, 'KB'); sys.exit()
b = open('assets/models/victorian.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20+n]); blob = b[28+n:]
def acc(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    w = k*np.dtype(dt).itemsize; o = v.get('byteOffset', 0)+a.get('byteOffset', 0); st = v.get('byteStride', 0) or w
    raw = np.frombuffer(blob, np.uint8, (a['count']-1)*st+w, o); return raw[(np.arange(a['count'])[:, None]*st+np.arange(w)).ravel()].view(dt).reshape(a['count'], k)
def loc(nd):
    if 'matrix' in nd: return np.array(nd['matrix']).reshape(4, 4).T
    x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); M = np.eye(4)
    M[:3, :3] = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])*nd.get('scale', [1, 1, 1]); M[:3, 3] = nd.get('translation', [0, 0, 0]); return M
fix = json.loads(re.search(r'const DOOR_FIX=(\{.*?\});', open('game/world/index.html', encoding='utf-8').read(), re.S).group(1)); clean = lambda s: re.sub(r'[\[\]\.:/]', '', s.replace(' ', '_'))
def colour(nm, m, inside=True):                         # roughly what light picks up when it bounces off this
    for r, c in ((r'Glossy|Porcelain|Basin|Bath|Toilet', None), (r'Outer.?Wall', (.45, .52, .42)), (r'Ceiling', (.86, .84, .78)), (r'Inner.?Wall', (.76, .66, .53)), (r'Floorboards|^Ground Floor', (.5, .34, .18)), (r'1st.?Floor$', (.18, .08, .04)),
                 (r'Doors?_|Door.?Frames|Window.?Frames|Rails|Step', (.16, .07, .035)), (r'Panel|Skirting|Cornice|Fireplace|Cupboard|Shelves|Stair', (.52, .35, .18)), (r'Roof', (.06, .06, .08)), (r'Brick|Chimney|Lower', (.25, .13, .09)), (r'Fence|Gate|Deck|Porch', (.25, .15, .09))):
        if c and (re.search(r, nm, re.I) or re.search(r, m, re.I)): return c
    return (.62, .56, .47)
prims = []
def walk(i, M, door):
    nd = g['nodes'][i]; M = M@loc(nd); raw = nd.get('name', ''); name = clean(raw); leaf = name if re.match(r'Doors?_(?!.*(Handle|Circle|Knob))', name) else door
    if 'mesh' in nd and raw != 'Ground':
        for p in g['meshes'][nd['mesh']]['primitives']:
            L = acc(p['attributes']['POSITION']); I = acc(p['indices']).astype(np.uint32).ravel(); P = L@M[:3, :3].T+M[:3, 3]; N = acc(p['attributes']['NORMAL'])@np.linalg.inv(M[:3, :3]); N /= np.linalg.norm(N, axis=1)[:, None]+1e-12
            mat = g['materials'][p['material']]['name'] if 'material' in p else ''; z = lambda v, d: re.sub(r'^-(0\.0+)$', r'\1', f'%.{d}f' % v)
            key = ','.join(['%d' % len(L), '%d' % len(I)]+[z(v, 3) for v in L[0]]+[z(v, 2) for v in M[:3, 3]])
            if leaf and leaf in fix: hx, hz, turn = fix[leaf][:3]; c, s = np.cos(turn), np.sin(turn); R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); H = np.array([hx, 0, hz]); P = (P-H)@R.T+H; N = N@R.T   # doors shut, as the game starts them
            if name.startswith(('Outer_Walls_Top', 'Outer_Wall_02')): N = -N
            if name.startswith('Under_Roof'): N[:, 1] = -np.abs(N[:, 1])
            prims.append(dict(key=key, name=raw, mat=mat, P=P.astype(np.float32), N=N.astype(np.float32), I=I.reshape(-1, 3), door=bool(leaf) or 'Garage_Door' in name, sure=name.startswith(('Outer_Wall_02', 'Under_Roof')) or '_BOARD' in p['attributes'], lamp=bool(re.match(r'Subsurfed_(Lights(?!.?Switch)|Lanterns)', name))))
    for c in nd.get('children', []): walk(c, M, leaf)
for r in g['scenes'][0]['nodes']: walk(r, np.eye(4), '')
lit = [p for p in prims if not p['mat'].lower().startswith('glass')]
if sys.argv[1] == 'prep':
    import xatlas
    far = re.compile(r'Fence|Gate|Drive|Roof|Gutter|Outer.?Wall|Lower|Chimney|Garage|Porch|Deck|Balcony(?!_)|Attic|Rail', re.I); share = lambda p: .4 if far.search(p['name']) else 1.      # the outdoors gets coarser light, the rooms finer
    tpu = 58.
    while True:
        at = xatlas.Atlas()
        for p in lit: at.add_mesh(p['P']*share(p), p['I'], p['N'])
        po = xatlas.PackOptions(); po.padding = 3; po.bilinear = True; po.create_image = False; po.texels_per_unit = tpu; po.resolution = 0; co = xatlas.ChartOptions(); co.max_iterations = 1
        at.generate(chart_options=co, pack_options=po); W, H = at.width, at.height; print('laid out on', W, 'x', H, 'sheets', at.atlas_count, '%.1f texels per metre indoors' % tpu, round(time.time()-t0), 's', flush=True)
        if at.atlas_count == 1 and max(W, H) <= SIZE: break
        tpu *= min(.97, SIZE/max(W, H)*.995)
    assert at.atlas_count == 1
    head, body = [], []
    for m, p in enumerate(lit): _, ind, uv = at[m]; head.append([p['key'], ind.size]); body.append(np.round(uv[ind].reshape(-1, 2)*[W, H]/SIZE*65535).astype(np.uint16))
    h = json.dumps(head).encode(); h += b' '*(-(len(h)+4) % 4); open(OUT+'uv.bin.gz', 'wb').write(gzip.compress(struct.pack('<I', len(h))+h+np.concatenate(body).tobytes(), 9)); print('uv written', os.path.getsize(OUT+'uv.bin.gz')//1024, 'KB'); sys.exit()
PATCH = sys.argv[1] == 'patch'                         # patch LAYER [samples]: bakes only the pieces turned in the second look (furniture and tiles) and lays them over a finished layer
if PATCH: sys.argv.pop(1)
layer = sys.argv[1]; TRIM = sys.argv[2:]; SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 and layer not in ('trim', 'riser', 'rails', 'kicks', 'slabs') else 48; SIZE = int(os.environ.get('SIZE', SIZE))
raw = gzip.open(OUT+'uv.bin.gz').read(); n = struct.unpack('<I', raw[:4])[0]; off = 4+n
for (key, k), p in zip(json.loads(raw[4:4+n]), lit): assert key == p['key'] and k == p['I'].size, 'uv.bin.gz is older than the model: run prep'; p['uv'] = np.frombuffer(raw, np.uint16, k*2, off).reshape(-1, 2)/65535.; off += k*4
if layer == 'slabs':                                    # python3.13 tools/bake-light.py slabs sky lamps suns: the kitchen's doors became plain slabs (slabDoors in game/world/index.html), but the sheet still shows the shade of their old raised panels. Each takes one soft gradient of its own light. Last of all; run again after any new bake
    from PIL import Image
    p = [p for p in lit if p['name'] == 'Subsurfed_Kitchen Cupboards' and 'White' in p['mat']][0]; P, I, UV = p['P'], p['I'], p['uv'].reshape(-1, 3, 2)*SIZE; key_ = [tuple(k) for k in np.round(P*1000).astype(int)]; up = {k: k for k in key_}
    def root(k):
        while up[k] != k: up[k] = up[up[k]]; k = up[k]
        return k
    for t in I: a_ = root(key_[t[0]]); up[root(key_[t[1]])] = a_; up[root(key_[t[2]])] = a_
    own = {}; [own.setdefault(root(key_[t[0]]), []).append(i) for i, t in enumerate(I)]
    W3 = np.array([[a_, b2, 1-a_-b2] for a_ in np.linspace(0, 1, 90) for b2 in np.linspace(0, 1, 90) if a_+b2 <= 1.0001]); E = {f: np.asarray(Image.open(OUT+f+'.webp').convert('RGB')).astype(np.float32)/255 for f in TRIM}; new = {f: E[f].copy() for f in TRIM}; done = 0
    for ts in own.values():
        T = P[I[ts]]; V = T.reshape(-1, 3); X_ = V[:, [0, 2]]-V[:, [0, 2]].mean(0); e_ = np.linalg.eigh(X_.T@X_)[1][:, 0]; ax = np.array([e_[0], 0, e_[1]])
        if np.ptp(V@ax) > .03: continue
        across = np.array([-ax[2], 0, ax[0]]); q_ = np.stack([V@across, V[:, 1]], 1); lo, hi = q_.min(0), q_.max(0); q_ = q_.reshape(-1, 3, 2); mid = (lo+hi)/2
        x_ = lambda a_, b2: (b2[:, 0]-a_[:, 0])*(mid[1]-a_[:, 1])-(b2[:, 1]-a_[:, 1])*(mid[0]-a_[:, 0]); s_ = np.stack([x_(q_[:, k], q_[:, (k+1) % 3]) for k in range(3)], 1)
        if not ((s_ >= 0).all(1) | (s_ <= 0).all(1)).any(): continue                                                  # glass in the middle: it kept its frame
        inner = ((q_ > lo+.004) & (q_ < hi-.004)).all(2).any(1); f_ = np.cross(T[:, 1]-T[:, 0], T[:, 2]-T[:, 0]); f_ /= np.linalg.norm(f_, axis=1)[:, None]+1e-12; flat = np.abs(f_@ax) > .98
        def dots(m): U = np.array(UV[ts])[m]; return np.einsum('kc,tcd->tkd', W3, U).reshape(-1, 2), (np.einsum('kc,tcd->tkd', W3, q_[m]).reshape(-1, 2)-mid)/(hi-lo)*2
        B_ = lambda z: np.stack([np.ones(len(z)), z[:, 0], z[:, 1], z[:, 0]**2, z[:, 1]**2, z[:, 0]*z[:, 1]], 1); Q, z = dots(inner & flat); i_ = np.clip(Q.astype(int), 0, SIZE-1); Qa, za = dots(inner)
        for f in TRIM:
            v = E[f][i_[:, 1], i_[:, 0]]**2; l_ = v.mean(1); w = np.ones(len(v))
            for _ in range(4): c_ = np.linalg.lstsq(B_(z)*w[:, None], v*w[:, None], rcond=None)[0]; r_ = l_-(B_(z)@c_).mean(1); sd = np.median(np.abs(r_))*1.5+1e-5; w = 1./(1+(r_/sd)**2)*np.where(r_ < -sd, .3, 1)
            g_ = np.sqrt(np.clip(B_(za)@c_, np.quantile(v, .1, axis=0), np.quantile(v, .985, axis=0)))
            for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)): j_ = np.clip(np.floor(Qa-.5).astype(int)+[dx, dy], 0, SIZE-1); new[f][j_[:, 1], j_[:, 0]] = g_
        done += 1
    for f in TRIM: Image.fromarray((new[f]*255+.5).astype(np.uint8)).save(OUT+f+'.webp', quality=92, method=4)
    print(done, 'slabs smoothed', round(time.time()-t0), 's'); sys.exit()
# every triangle must face the side it is seen from
from embreex import rtcore_scene; from embreex.mesh_construction import TriangleMesh
sc = rtcore_scene.EmbreeScene(); TriangleMesh(sc, np.concatenate([p['P'][p['I']] for p in lit]).astype(np.float32))
for p in lit:
    T = p['P'][p['I']]; Nc = p['N'][p['I']].copy(); f = np.cross(T[:, 1]-T[:, 0], T[:, 2]-T[:, 0]); f /= np.linalg.norm(f, axis=1)[:, None]+1e-12; f[(f*Nc.mean(1)).sum(1) < 0] *= -1
    if re.match(r'Ground Floor$|UVs_Driveway', p['name']): turn = f[:, 1] < -.9; f[turn] *= -1; Nc[turn] *= -1          # one sheet each, modelled facing the dirt
    elif not p['sure']:                                 # many walls are modelled facing their own cavity. The typical way to the next surface tells: a hand's width in a cavity, metres in a room
        def room(s):
            r = np.random.default_rng(7); q = 0
            for k in range(48):
                w = r.dirichlet((1, 1, 1), len(T)); o = (T*w[..., None]).sum(1); D = r.normal(size=f.shape); D /= np.linalg.norm(D, axis=1)[:, None]; D *= np.where((D*f*s).sum(1) < 0, -1, 1)[:, None]; t = sc.run((o+f*s*.008).astype(np.float32), D.astype(np.float32), output=1); q = q+np.where(t['primID'] < 0, 4., np.minimum(t['tfar'], 4.))
            return q/48
        # a flat wall decides as one: its top edge can be buried behind a cornice on both sides
        Ar = np.linalg.norm(np.cross(T[:, 1]-T[:, 0], T[:, 2]-T[:, 0]), axis=1); up = list(range(len(T))); at_ = {}
        def root(i):
            while up[i] != i: up[i] = up[up[i]]; i = up[i]
            return i
        fr = np.round(f, 2)+0.; vk = np.round(T*200).astype(int)
        for i in range(len(T)):
            for c in range(3): k = (*vk[i, c], *fr[i]); up[root(at_.setdefault(k, i))] = root(i)
        gp = np.unique([root(i) for i in range(len(T))], return_inverse=True)[1].ravel(); pool = lambda v: (np.bincount(gp, v*Ar)/np.maximum(np.bincount(gp, Ar), 1e-9))[gp]
        a, b_ = pool(room(1)), pool(room(-1)); turn = b_ > a*(1.25 if 'Wall' in p['name'] else 1.8)+.05
        late = ~turn & (pool(room(-1)) > a*1.35+.05) & bool(re.search(r'Cupboard|Shelves|Fireplace|Bench|Tiles', p['name'])) & (Ar > .002); p['late'] = late; turn = turn | late; f[turn] *= -1; Nc[turn] *= -1
    # third look, over everything: ceilings always face down, and nothing may face a clearly tighter space than its back does
    if not re.search(r'Door|Roof|Outer|Lower|Fence|Gate|Chimney|Porch|Gutter|Drive', p['name']) and '_New' not in p['name']:
        cei = p['name'].startswith('Ceiling') & (f[:, 1] > .3); wrong = np.zeros(len(T), bool)
        if not p['sure'] and len(T) > 0: wrong = (np.where(turn, a, b_) > np.where(turn, b_, a)*1.15+.1) & (Ar > .004) if 'Ar' in dir() and len(turn) == len(T) and not re.match(r'Ground Floor$|UVs_Driveway', p['name']) else wrong
        if p['name'].startswith('Ceiling'): wrong &= np.abs(np.where(cei, 1, f[:, 1])) < .75          # the sides of the ceiling's beams
        w3 = cei | wrong; f[w3] *= -1; Nc[w3] *= -1; p['third'] = w3
    # outdoors: a face looks to the side that sees more sky (some of the foundation, gables and chimney are inside out)
    if re.match(r'UVs_Lower|Outer Wall|UVs_Chimney|UVs_Deck_Back|Lower Porch', p['name']):
        r = np.random.default_rng(9); up_ = np.zeros((2, len(T)))
        for k in range(40):
            D = r.normal(size=f.shape); D /= np.linalg.norm(D, axis=1)[:, None]; D[:, 1] = np.abs(D[:, 1])
            for j, s in enumerate((1, -1)): d_ = np.where((D*f*s).sum(1)[:, None] < 0, D-2*(D*f).sum(1)[:, None]*f, D); t = sc.run((T.mean(1)+f*s*.02).astype(np.float32), d_.astype(np.float32), output=1); up_[j] += (t['primID'] < 0) & (d_[:, 1] > 0)
        w4 = up_[1] > up_[0]+5; f[w4] *= -1; Nc[w4] *= -1; p['fourth'] = w4
    elif p['name'] == 'UVs_Stairs': p['fourth'] = (np.abs(f[:, 1]) < .3) & (np.abs(T.mean(1)[:, 2]+2.61) < .03)
    if p['name'] == 'UVs_Porch Deck': w5 = f[:, 1] < -.9; w5 &= np.abs(T[:, :, 1]+.4).max(1) < .01; f[w5] *= -1; Nc[w5] *= -1; p['fifth'] = w5          # the left arm of the front porch's floor is modelled facing the ground
    if p['name'].startswith('Ceiling'):                 # the ceiling's beams are hollow, and their inside opens to the loft, which fooled the looks above: only rays that go down count, a beam's own underside stops those
        r = np.random.default_rng(11); dn_ = np.zeros((2, len(T)))
        for k in range(32):
            D = r.normal(size=f.shape); D /= np.linalg.norm(D, axis=1)[:, None]; D[:, 1] = -np.abs(D[:, 1])-.15
            for j, s in enumerate((1, -1)): d_ = np.where((D*f*s).sum(1)[:, None] < 0, D-2*(D*f).sum(1)[:, None]*f, D); d_ /= np.linalg.norm(d_, axis=1)[:, None]; t = sc.run((T.mean(1)+f*s*.01).astype(np.float32), d_.astype(np.float32), output=1); dn_[j] += np.where(t['primID'] < 0, 3., np.minimum(t['tfar'], 3.))/32
        w6 = (np.abs(f[:, 1]) < .3) & (dn_[1] > dn_[0]*1.5+.1); f[w6] *= -1; Nc[w6] *= -1; p['sixth'] = w6; print(p['name'], 'beam sides turned', w6.sum())
    p['f'] = f; p['Nc'] = Nc
def texels(least):                                     # every texel of the sheet with its place and facing in the house
    X, Y_, PP, FF = [], [], [], []
    for p in lit:
        T = p['P'][p['I']]; U = p['uv'].reshape(-1, 3, 2)*SIZE; lo = np.maximum(np.floor(U.min(1)).astype(int), 0); hi = np.minimum(np.ceil(U.max(1)).astype(int), SIZE)
        for t in np.where(((hi-lo).min(1) > 1))[0]:
            (ax, ay), (bx, by), (cx, cy) = U[t]; d = (by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
            if abs(d) < least: continue
            xs = np.arange(lo[t, 0], hi[t, 0]); ys = np.arange(lo[t, 1], hi[t, 1])[:, None]; w0 = ((by-cy)*(xs+.5-cx)+(cx-bx)*(ys+.5-cy))/d; w1 = ((cy-ay)*(xs+.5-cx)+(ax-cx)*(ys+.5-cy))/d; m = (w0 > -.01) & (w1 > -.01) & (w0+w1 < 1.01); j, i = np.nonzero(m)
            if len(i): X.append(i+lo[t, 0]); Y_.append(j+lo[t, 1]); q0, q1 = w0[m], w1[m]; PP.append((q0[:, None]*T[t, 0]+q1[:, None]*T[t, 1]+(1-q0-q1)[:, None]*T[t, 2]).astype(np.float32)); FF.append(np.tile(p['f'][t], (len(i), 1)).astype(np.float32))
    return map(np.concatenate, (X, Y_, PP, FF))
if layer == 'kicks':                                    # python3.13 tools/bake-light.py kicks sky lamps suns: the white kickers of the inside stairs came out cloudy (a few dots each). Every kicker takes one soft gradient of its own light. After riser
    from PIL import Image
    p = [p for p in lit if p['name'] == 'UVs_Stairs' and 'White' in p['mat']][0]; T = p['P'][p['I']]; U = p['uv'].reshape(-1, 3, 2)*SIZE; f_ = p['f']; W3 = np.array([[a_, b2, 1-a_-b2] for a_ in np.linspace(0, 1, 60) for b2 in np.linspace(0, 1, 60) if a_+b2 <= 1.0001])
    up_ = np.abs(f_[:, 2]) > .9; zz = T.mean(1)[:, 2]; zs_ = np.sort(zz[up_]); rows_ = [np.where(up_ & (np.abs(zz-g_.mean()) < .03))[0] for g_ in np.split(zs_, np.where(np.diff(zs_) > .05)[0]+1)]; rows_ = [r_ for r_ in rows_ if len(r_)]; print(len(rows_), 'kickers')
    E = {f: np.asarray(Image.open(OUT+f+'.webp').convert('RGB')).astype(np.float32)/255 for f in TRIM}; new = {f: E[f].copy() for f in TRIM}
    for r_ in rows_:
        P3 = np.einsum('kc,tcd->tkd', W3, T[r_]).reshape(-1, 3); Q = np.einsum('kc,tcd->tkd', W3, U[r_]).reshape(-1, 2); i_ = np.clip(Q.astype(int), 0, SIZE-1); x0 = (P3[:, 0]-P3[:, 0].mean())/max(np.ptp(P3[:, 0]), .01); y0 = (P3[:, 1]-P3[:, 1].mean())/max(np.ptp(P3[:, 1]), .01); B_ = np.stack([np.ones_like(x0), x0, y0, x0*x0], 1)
        for f in TRIM:
            v = E[f][i_[:, 1], i_[:, 0]]**2; l_ = v.mean(1); w = (l_ >= np.quantile(l_, .3)).astype(float)                      # the darkest third is where a tread or the next step got in the way
            c_ = np.linalg.lstsq(B_*w[:, None], v*w[:, None], rcond=None)[0]; g_ = np.sqrt(np.clip(B_@c_, np.quantile(v, .25, axis=0), np.quantile(v, .97, axis=0)))
            for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)): j_ = np.clip(np.floor(Q-.5).astype(int)+[dx, dy], 0, SIZE-1); new[f][j_[:, 1], j_[:, 0]] = g_
    for f in TRIM: Image.fromarray((new[f]*255+.5).astype(np.uint8)).save(OUT+f+'.webp', quality=92, method=4)
    sys.exit()
if layer == 'rails':                                    # python3.13 tools/bake-light.py rails sky lamps suns: the porch's balusters are a tenth of a dot wide on the sheet, so what lands there is chance. They take the even light of the porch woodwork around them. After trim
    from PIL import Image; from scipy.spatial import cKDTree
    every = lit; lit = [p for p in every if p['name'] == 'Subsurfed_Porch']; X, Y_, PP, FF = texels(.05); W3 = np.array([[a_, b2, 1-a_-b2] for a_ in np.linspace(0, 1, 9) for b2 in np.linspace(0, 1, 9) if a_+b2 <= 1.0001]); qx, qy, qp, qf = [X], [Y_], [PP], [FF]
    for p in lit:
        T = p['P'][p['I']]; U = p['uv'].reshape(-1, 3, 2)*SIZE; q_ = np.einsum('kc,tcd->tkd', W3, U); g_ = np.einsum('kc,tcd->tkd', W3, T).reshape(-1, 3)
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)): i_ = np.clip(np.floor(q_-.5).astype(int)+[dx, dy], 0, SIZE-1); qx.append(i_[..., 0].ravel()); qy.append(i_[..., 1].ravel()); qp.append(g_); qf.append(np.repeat(p['f'], len(W3), 0))          # all four dots the game blends between, not only the one underneath
    qx, qy, qp, qf = map(np.concatenate, (qx, qy, qp, qf)); _, one = np.unique(qy.astype(np.int64)*SIZE+qx, return_index=True); qx, qy, qp, qf = qx[one], qy[one], qp[one].astype(np.float32), qf[one].astype(np.float32)
    k_ = lambda P, F: np.concatenate([P, F*.28], 1).astype(np.float32); print(len(qx), 'dots from', len(X))
    for f in TRIM:
        E = np.asarray(Image.open(OUT+f+'.webp').convert('RGB')).astype(np.float32)/255; new = E.copy()
        few = np.random.default_rng(6).permutation(len(X))[:4000]; far = cKDTree(np.concatenate([PP[few], FF[few]*.9], 1)); d_, m_ = far.query(np.concatenate([PP, FF*.9], 1), k=60, workers=-1); ref = np.quantile((E[Y_[few], X[few]]**2).mean(1)[m_], .65, axis=1); good = (E[Y_, X]**2).mean(1) > .6*ref          # dark clusters: judged against a metre of the same woodwork facing the same way
        src_ = np.where(good)[0]; tr = cKDTree(k_(PP[src_], FF[src_])); print(f, 'left out', int((~good).sum()), 'of', len(good))
        for s0 in range(0, len(qx), 100000):
            z = slice(s0, s0+100000); d, n_ = tr.query(k_(qp[z], qf[z]), k=160, workers=-1); n_ = src_[n_]; v = E[Y_[n_], X[n_]]**2; l_ = v.mean(2); hi_ = np.quantile(l_, .7, axis=1)[:, None]; w = np.exp(-(d/.3)**2)*(l_ > .45*hi_)*(l_ < 2.2*hi_)+1e-9; w /= w.sum(1)[:, None]; new[qy[z], qx[z]] = np.sqrt((v*w[..., None]).sum(1))
        Image.fromarray((new*255+.5).astype(np.uint8)).save(OUT+f+'.webp', quality=92, method=4)
    sys.exit()
if layer == 'riser':                                    # python3.13 tools/bake-light.py riser sky lamps suns: the first riser above the landing lies right against another face and bakes black; it takes the light of the riser above it. After trim
    from PIL import Image; from scipy.spatial import cKDTree
    X, Y_, PP, FF = texels(.05); up_ = np.abs(FF[:, 2]) > .9; st = (PP[:, 0] > -1.95) & (PP[:, 0] < -.7) & up_; a_ = np.where(st & (np.abs(PP[:, 2]+2.61) < .035) & (PP[:, 1] > .5) & (PP[:, 1] < .9))[0]; b2 = np.where(st & (np.abs(PP[:, 2]+2.9) < .035) & (PP[:, 1] > .7) & (PP[:, 1] < 1.15))[0]
    n_ = cKDTree(PP[b2]).query(PP[a_]+np.array([0, .235, -.29], np.float32), k=6)[1]; print(len(a_), 'dots from', len(b2))
    for f in TRIM:
        E = np.asarray(Image.open(OUT+f+'.webp').convert('RGB')).copy(); v = E[Y_[b2[n_]], X[b2[n_]]].astype(float); E[Y_[a_], X[a_]] = np.sort(v, 1)[:, 2:].mean(1)
        Image.fromarray(E).save(OUT+f+'.webp', quality=92, method=4)
    sys.exit()
if layer == 'trim':                                     # python3.13 tools/bake-light.py trim FILE...: mouldings are thinner than a dot or two, so each one's light is averaged along its length with its neighbours'
    import cv2; from PIL import Image; from scipy.spatial import cKDTree
    X, Y_, PP, FF = texels(.05); have = np.zeros((SIZE, SIZE), np.uint8); have[Y_, X] = 1; wide = cv2.morphologyEx(have, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); thin = wide[Y_, X] == 0
    hid = (cv2.imread(OUT+'hidden.png', 0) > 0)[Y_, X]; use = ~hid; key = np.concatenate([PP, FF*.12], 1).astype(np.float32); tr = cKDTree(key[use]); q = np.where(thin)[0]; ux, uy = X[use], Y_[use]; print('thin texels', len(q), 'of', len(X), round(time.time()-t0), 's', flush=True)
    im = {f: np.asarray(Image.open(OUT+f+'.webp').convert('RGB')).astype(np.float32)/255 for f in TRIM}; new = {f: v.copy() for f, v in im.items()}
    q = np.arange(len(X)); isthin = thin
    # the model has copies of some panels lying in the same place, and the buried one baked black: anything much darker than what lies within 2 cm on the same plane is left out, and takes its neighbours' light
    lum = sum((im[f][Y_, X]**2).mean(1) for f in im); t0_ = cKDTree(key); bur = np.zeros(len(X), bool)
    for s0 in range(0, len(q), 400000): z = q[s0:s0+400000]; d, n_ = t0_.query(key[z], k=8, distance_upper_bound=.02, workers=-1); bur[z] = lum[z] < .2*np.where(np.isfinite(d), np.append(lum, 0)[n_], 0).max(1)
    use = ~hid & ~bur; tr = cKDTree(key[use]); ux, uy = X[use], Y_[use]; print('buried', int(bur.sum()), flush=True)
    for s0 in range(0, len(q), 200000):                 # sky and sun bounces are smooth by nature, so every spot is averaged with its neighbours and stray bright dots are held back; the lamps keep their shadow edges, only trim is evened out
        z = q[s0:s0+200000]; d, n_ = tr.query(key[z], k=48, workers=-1)
        for f in im:
            v = im[f][uy[n_], ux[n_]]; v = v*v; md = np.median(v, 1)[:, None]; md = np.where(isthin[z][:, None, None], np.quantile(v, .7, axis=1)[:, None], md); v = np.minimum(v, md*1.6+.0004); q3 = np.quantile(v.mean(2), .75, axis=1)[:, None]; lit_ = np.where(isthin[z][:, None], v.mean(2) > .4*q3, True); w = np.exp(-(d/(np.where(isthin[z], .07, .035 if f == 'sky' else .09)[:, None]))**2)+1e-6; w *= lit_+1e-4; w /= w.sum(1)[:, None]          # a ledge that runs in under a panel is black there: thin trim listens only to its lit neighbours
            r_ = np.sqrt((v*w[..., None]).sum(1)); own_ = im[f][Y_[z], X[z]]; new[f][Y_[z], X[z]] = r_ if f != 'lamps' else np.where(isthin[z][:, None], r_, np.where(bur[z][:, None], r_, np.minimum(own_, np.sqrt(md[:, 0]*2.2+.002))))
    # stretches of trim that are black for a hand's width (they run half under a panel): judged against the same moulding up to 30 cm away
    kf = np.concatenate([PP, FF*.9], 1).astype(np.float32); src_ = np.where(use & isthin)[0]; sub = src_[np.random.default_rng(3).random(len(src_)) < .12]; cand = np.where((isthin | hid | bur) & (lum < .05))[0]; far_ = cKDTree(kf[sub]);          # only trim that faces the same way counts: indoors never borrows from outdoors
    fx, fy = X[sub], Y_[sub]; mended = 0
    for s0 in range(0, len(cand), 200000):
        z = cand[s0:s0+200000]; d, n_ = far_.query(kf[z], k=48, distance_upper_bound=.3, workers=-1); ok = np.isfinite(d); n_ = np.where(ok, n_, 0)
        for f in im:
            v = new[f][fy[n_], fx[n_]]**2; l_ = np.where(ok, v.mean(2), 0); q3 = np.quantile(l_, .75, axis=1); mine = (new[f][Y_[z], X[z]]**2).mean(1); bad = (mine < .3*q3) & (ok.sum(1) > 12); w = np.exp(-(d/.12)**2)*(l_ > .5*q3[:, None])*ok+1e-9; w /= w.sum(1)[:, None]
            if bad.any(): new[f][Y_[z[bad]], X[z[bad]]] = np.sqrt((v[bad]*w[bad][..., None]).sum(1)); mended += int(bad.sum())
    print('mended', mended, flush=True)
    # faces too thin to own a single dot used to show whatever lay beside them on the sheet (white dots along edges): give the dots under them the light of the nearest surface facing the same way
    qx, qy, qp, qf = [], [], [], []; W3 = np.array([[a_, b2, 1-a_-b2] for a_ in np.linspace(0, 1, 9) for b2 in np.linspace(0, 1, 9) if a_+b2 <= 1.0001])
    for p in lit:
        T = p['P'][p['I']]; U = p['uv'].reshape(-1, 3, 2)*SIZE; sz = np.ptp(U, axis=1).max(1); q_ = np.einsum('kc,tcd->tkd', W3, U); g_ = np.einsum('kc,tcd->tkd', W3, T); i_ = np.clip(q_.astype(int), 0, SIZE-1); free = have[i_[..., 1], i_[..., 0]] == 0; t_, k_ = np.nonzero(free)
        qx.append(i_[t_, k_, 0]); qy.append(i_[t_, k_, 1]); qp.append(g_[t_, k_]); qf.append(p['f'][t_])
    qx, qy = np.concatenate(qx), np.concatenate(qy); _, one = np.unique(qy.astype(np.int64)*SIZE+qx, return_index=True); qx, qy = qx[one], qy[one]; kk = np.concatenate([np.concatenate(qp)[one], np.concatenate(qf)[one]*.12], 1).astype(np.float32); print('slivers', len(qx), flush=True)
    for s0 in range(0, len(qx), 200000):
        z = slice(s0, s0+200000); d, n_ = tr.query(kk[z], k=16, workers=-1); w0_ = np.exp(-(d/.05)**2)+1e-6
        for f in im: w = w0_; v = im[f][uy[n_], ux[n_]]**2; v = np.minimum(v, np.quantile(v, .7, axis=1)[:, None]*1.6+.0004); w = w*(v.mean(2) > .4*np.quantile(v.mean(2), .75, axis=1)[:, None])+1e-9; w /= w.sum(1)[:, None]; new[f][qy[z], qx[z]] = np.sqrt((v*w[..., None]).sum(1))
    have[qy, qx] = 1
    # the splotches: walls, ceilings and paneling get their light evened out over a hand's width, among points that face the same way
    wood = np.zeros((SIZE, SIZE), np.uint8)
    for p in lit:
        k_ = 2 if re.search(r'Panel|Skirting|Cornice|^Door_|^Doors_', p['name']) else 1 if re.search(r'Inner Wall|Wall_1st|Ceiling|2nd Story', p['name']) else 0
        if k_: cv2.fillPoly(wood, list(np.round(p['uv'].reshape(-1, 3, 2)*SIZE-.5).astype(np.int32)), k_)
    kd = np.concatenate([PP, FF*1.2], 1).astype(np.float32); cls = wood[Y_, X]; src_ = np.where(use & (cls > 0))[0]; src_ = src_[np.random.default_rng(4).random(len(src_)) < .2]; t5 = cKDTree(kd[src_]); go = np.where(cls > 0)[0]; keep_ = {f: v.copy() for f, v in new.items()}
    for s0 in range(0, len(go), 200000):
        z = go[s0:s0+200000]; d, n_ = t5.query(kd[z], k=48, distance_upper_bound=.35, workers=-1); ok = np.isfinite(d); q_ = src_[np.where(ok, n_, 0)]
        for f in im:
            sg = np.where(cls[z] == 2, .13, .1)[:, None]*(1. if f != 'lamps' else .8); w = np.exp(-(d/sg)**2)*ok; enough = w.sum(1) > 1.5; w /= np.maximum(w.sum(1), 1e-9)[:, None]; v = keep_[f][Y_[q_], X[q_]]**2; r_ = np.sqrt((v*w[..., None]).sum(1)); new[f][Y_[z[enough]], X[z[enough]]] = r_[enough]
    for f in im:
        E, m = new[f], have > 0
        for _ in range(3):
            s_ = np.zeros_like(E); c = np.zeros((SIZE, SIZE), np.float32)
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): k_ = np.roll(m, (dy, dx), (0, 1)); s_ += np.roll(E, (dy, dx), (0, 1))*k_[..., None]; c += k_
            g_ = ~m & (c > 0); E[g_] = s_[g_]/c[g_][:, None]; m |= g_
        Image.fromarray((np.clip(E, 0, 1)*255+.5).astype(np.uint8)).save(OUT+f+'.webp', quality=92 if f == 'suns' else 89, method=4); print(f, 'trim smoothed', round(time.time()-t0), 's', flush=True)
    sys.exit()
if layer == 'hidden':                                   # python3.13 tools/bake-light.py hidden: marks the spots tucked behind trim, where no light gets, so their black never bleeds into view
    from PIL import Image
    M = np.zeros((SIZE, SIZE), np.uint8); r = np.random.default_rng(5); X, Y_, PP, FF = texels(4)
    far = np.zeros(len(X), np.uint8)
    for k in range(10):
        for s0 in range(0, len(X), 2000000):
            z = slice(s0, s0+2000000); D = r.normal(size=(len(X[z]), 3)).astype(np.float32); D /= np.linalg.norm(D, axis=1)[:, None]; D *= np.where((D*FF[z]).sum(1) < 0, -1, 1)[:, None]; far[z] += sc.run(PP[z]+FF[z]*.004, D.astype(np.float32), dists=np.full(len(D), .35, np.float32), query='OCCLUDED') < 0
    M[Y_[far == 0], X[far == 0]] = 255; Image.fromarray(M).convert('1').save(OUT+'hidden.png'); print('hidden: %.1f%% of %d texels' % ((far == 0).mean()*100, len(X)), round(time.time()-t0), 's'); sys.exit()
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = SAMPLES; C.use_adaptive_sampling = False; C.max_bounces = 5; C.diffuse_bounces = 5; C.use_denoising = False; C.sample_clamp_indirect = 4
S.render.threads_mode = 'AUTO'; S.render.bake.margin = 0; S.render.bake.use_clear = True
Y = lambda v: np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1)                                                       # the game's y-up to Blender's z-up
img = bpy.data.images.new('light', SIZE, SIZE, alpha=True, float_buffer=True); img.colorspace_settings.name = 'Non-Color'; img.generated_color = (0, 0, 0, 0)
def mesh(name, ps):
    T = np.concatenate([p['P'][p['I']] for p in ps]); F = np.concatenate([p['f'] for p in ps]); N = np.concatenate([p['Nc'] for p in ps]); U = np.concatenate([p['uv'].reshape(-1, 3, 2) for p in ps]).copy(); col = np.concatenate([np.tile(colour(p['name'], p['mat']), (len(p['I']), 1)) for p in ps])
    bad = (np.cross(T[:, 1]-T[:, 0], T[:, 2]-T[:, 0])*F).sum(1) < 0
    for q in (T, N, U): q[bad] = q[bad][:, ::-1]
    m = bpy.data.meshes.new(name); nt = len(T); m.vertices.add(nt*3); m.vertices.foreach_set('co', Y(T).astype(np.float32).ravel()); m.loops.add(nt*3); m.loops.foreach_set('vertex_index', np.arange(nt*3, dtype=np.int32)); m.polygons.add(nt); m.polygons.foreach_set('loop_start', np.arange(0, nt*3, 3, dtype=np.int32)); m.update(calc_edges=True)
    U[..., 1] = 1-U[..., 1]; m.uv_layers.new(name='uv').data.foreach_set('uv', U.astype(np.float32).ravel()); a = m.attributes.new('col', 'FLOAT_COLOR', 'FACE'); a.data.foreach_set('color', np.concatenate([col, np.ones((nt, 1))], 1).astype(np.float32).ravel())
    m.polygons.foreach_set('use_smooth', np.ones(nt, bool)); m.normals_split_custom_set(Y(N).reshape(-1, 3).astype(np.float32).tolist())
    M = bpy.data.materials.new(name); M.use_nodes = True; nt_ = M.node_tree; nt_.nodes.clear(); o = nt_.nodes.new('ShaderNodeOutputMaterial'); d = nt_.nodes.new('ShaderNodeBsdfDiffuse'); at_ = nt_.nodes.new('ShaderNodeAttribute'); at_.attribute_name = 'col'
    nt_.links.new(at_.outputs['Color'], d.inputs['Color']); nt_.links.new(d.outputs[0], o.inputs[0]); t = nt_.nodes.new('ShaderNodeTexImage'); t.image = img; nt_.nodes.active = t; m.materials.append(M); ob = bpy.data.objects.new(name, m); S.collection.objects.link(ob); return ob
if PATCH:
    cut = lambda p, m: dict(p, I=p['I'][m], f=p['f'][m], Nc=p['Nc'][m], uv=p['uv'].reshape(-1, 3, 2)[m].reshape(-1, 2)); key_ = os.environ.get('PATCH', 'late'); [p.__setitem__('late', p[key_]) for p in lit if key_ in p]; L_ = [p for p in lit if key_ in p and p[key_].any()]; new_ = mesh('new', [cut(p, p['late']) for p in L_]); ids = {id(p) for p in L_}; lit = [cut(p, ~p['late']) if id(p) in ids else p for p in lit]
doors = mesh('doors', [p for p in lit if p['door']]); lampO = mesh('lamps', [p for p in lit if p['lamp']]); house = mesh('house', [p for p in lit if not p['door'] and not p['lamp']])
gm = bpy.data.meshes.new('ground'); gm.from_pydata([(-90, -90, -1.17), (90, -90, -1.17), (90, 90, -1.17), (-90, 90, -1.17)], [], [(0, 1, 2, 3)]); go = bpy.data.objects.new('ground', gm); S.collection.objects.link(go); mm = bpy.data.materials.new('g'); mm.use_nodes = True; mm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.16, .2, .08, 1); mm.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0; gm.materials.append(mm)
def ghost(ob): ob.visible_diffuse = ob.visible_glossy = ob.visible_transmission = ob.visible_shadow = False
if layer != 'lamps': ghost(doors)
ghost(lampO); W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1. if layer == 'sky' else 0.
if layer in SUN:
    from mathutils import Vector
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = math.pi; l.angle = .009; o = bpy.data.objects.new('sun', l); o.rotation_euler = Vector(Y(np.array(SUN[layer])).tolist()).to_track_quat('Z', 'Y').to_euler(); S.collection.objects.link(o)
if layer == 'lamps':
    # the fixtures stand in the light: metal stops it, cloth shades glow it through
    fx = np.load('tools/victorian_fixture_shapes.npz')
    for nm_, m_, alb in (('metal', ~fx['shade'], (.35, .26, .15)), ('cloth', fx['shade'], (.86, .8, .7))):
        T = fx['T'][m_]; me = bpy.data.meshes.new(nm_); me.vertices.add(len(T)*3); me.vertices.foreach_set('co', Y(T).astype(np.float32).ravel()); me.loops.add(len(T)*3); me.loops.foreach_set('vertex_index', np.arange(len(T)*3, dtype=np.int32)); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(0, len(T)*3, 3, dtype=np.int32)); me.update(calc_edges=True)
        M = bpy.data.materials.new(nm_); M.use_nodes = True; k = M.node_tree; k.nodes.clear(); o = k.nodes.new('ShaderNodeOutputMaterial'); d = k.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs['Color'].default_value = (*alb, 1); sh = d
        if nm_ == 'cloth': t = k.nodes.new('ShaderNodeBsdfTranslucent'); t.inputs['Color'].default_value = (*alb, 1); sh = k.nodes.new('ShaderNodeMixShader'); sh.inputs[0].default_value = .6; k.links.new(d.outputs[0], sh.inputs[1]); k.links.new(t.outputs[0], sh.inputs[2])
        k.links.new(sh.outputs[0], o.inputs[0]); me.materials.append(M); S.collection.objects.link(bpy.data.objects.new(nm_, me))
    for x, y, z, pw in LAMPS: l = bpy.data.lights.new('l', 'POINT'); l.energy = 4*math.pi**2*1.1/.45*.55*pw; l.shadow_soft_size = .03; o = bpy.data.objects.new('l', l); o.location = (x, -z, y); S.collection.objects.link(o)
print('scene ready', round(time.time()-t0), 's', flush=True)
S.render.bake.use_pass_direct = layer not in SUN; S.render.bake.use_pass_indirect = True; S.render.bake.use_pass_color = False
for ob in ((new_,) if PATCH else (house, doors, lampO)):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'INDIRECT'} if layer in SUN else {'DIRECT', 'INDIRECT'}, margin=0, use_clear=PATCH or ob is house); print('baked', ob.name, round(time.time()-t0), 's', flush=True)
A = np.empty(SIZE*SIZE*4, np.float32); img.pixels.foreach_get(A); A = A.reshape(SIZE, SIZE, 4)[::-1]
import cv2
E = A[..., :3].copy(); have = A[..., 3] > .5
np.savez_compressed('/tmp/'+layer+'_raw.npz', E=E.astype(np.float16), have=have) if os.environ.get('RAW') else None
def fill(E, have):                                       # the gaps between pieces take the colour of what is nearest, so the denoiser sees no black edges
    if have.all() or min(have.shape) < 2: return E
    w = have.astype(np.float32); k = E*w[..., None]; h, v = have.shape; w2 = w.reshape(h//2, 2, v//2, 2).sum((1, 3)); e2 = k.reshape(h//2, 2, v//2, 2, 3).sum((1, 3))/np.maximum(w2, 1e-6)[..., None]
    big = cv2.resize(fill(e2, w2 > 0), (v, h), interpolation=cv2.INTER_LINEAR); return np.where(have[..., None], E, big).astype(np.float32)
if os.path.exists(OUT+'hidden.png'): hid = cv2.resize(cv2.imread(OUT+'hidden.png', 0), (SIZE, SIZE), interpolation=cv2.INTER_NEAREST) > 0; shown = have & ~hid; have = shown if shown.any() else have
import pyoidn
E = np.minimum(E, 40*np.median(E[have & (E.max(2) > 1e-3)])+SCALE[layer]*2); D = np.ascontiguousarray(fill(E, have)); E = np.asarray(pyoidn.denoise(D, hdr=True, filter_type=pyoidn.OIDN_FILTER_TYPE_RT_LIGHTMAP)); E = np.where(have[..., None], np.maximum(E, 0), 0).astype(np.float32); print('denoised', round(time.time()-t0), 's', flush=True)
E = np.sqrt(np.clip(E/SCALE[layer], 0, 1)); m = have.copy()
for _ in range(6):                                                                                                    # bleed past the edges of each piece, so filtering never picks up black
    s = np.zeros_like(E); c = np.zeros(E.shape[:2], np.float32)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): q = np.roll(m, (dy, dx), (0, 1)); s += np.roll(E, (dy, dx), (0, 1))*q[..., None]; c += q
    new = ~m & (c > 0); E[new] = (s[new]/c[new][:, None]); m |= new
from PIL import Image
if PATCH: m = cv2.dilate(have.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; E = np.where(m[..., None], E, np.asarray(Image.open(OUT+layer+'.webp').convert('RGB').resize((SIZE, SIZE))).astype(np.float32)/255)
Image.fromarray((E*255+.5).astype(np.uint8)).save(OUT+layer+'.webp', quality=88, method=4)
v = E[have]**2; print(layer, 'done: average %.3f, brightest %.2f, black %.1f%%, clipped %.2f%%' % (v.mean(), v.max(), (v.max(1) < .0005).mean()*100, (v.max(1) > .995).mean()*100), os.path.getsize(OUT+layer+'.webp')//1024, 'KB', round(time.time()-t0), 's')
