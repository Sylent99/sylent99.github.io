"""Measures every fixed window pane of the Victorian for the sharp sunlight: assets/models/victorian_windows.json.
   The game works out sunbeam edges from shapes, not from a shadow picture, so it needs to know how wide the opening is at each depth of the frame:
   for a pane, slices every 2 cm from 24 cm inside to 24 cm outside, each with the free distance left, right, down and up from the pane's middle.
   [middle x, y, z, outward nx, nz, [[depth, u0, u1, v0, v1], ...]]; u runs along (nz, 0, -nx).   python3 tools/house-windows.py"""
import json, struct, re, numpy as np
from scipy.ndimage import label, find_objects
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
src = open('tools/house-seams.py').read(); exec(src[src.index('b = open('):src.index('MOVES = ')])       # parts, as house-seams reads them
b2 = {}
def mats(i):
    nd = g['nodes'][i]
    if 'mesh' in nd: b2.setdefault(nd.get('name', ''), []).extend(g['materials'][p.get('material', 0)]['name'] for p in g['meshes'][nd['mesh']]['primitives'])
    for c in nd.get('children', []): mats(c)
for r in g['scenes'][0]['nodes']: mats(r)
seen = {}; tag = []
for p in parts: k = seen.get(p[0], 0); seen[p[0]] = k+1; tag.append(b2[p[0]][k])
# the outside doors with glass count while they are shut (as the game starts them); the game drops them when they open
fix = json.loads(re.search(r'const DOOR_FIX=(\{.*?\});', open('game/world/index.html', encoding='utf-8').read(), re.S).group(1)); clean = lambda n: re.sub(r'[\[\]\.:/]', '', n.replace(' ', '_'))
OUTER = re.compile(r'^Doors_(Back_Glass|Front$|Balcony$)')
def shut(p):
    k = clean(p[0])
    if k not in fix: return p
    hx, hz, turn = fix[k][:3]; c, s_ = np.cos(turn), np.sin(turn); R = np.array([[c, 0, s_], [0, 1, 0], [-s_, 0, c]]); H = np.array([hx, 0, hz]); return (p[0], (p[1]-H)@R.T+H, p[2]@R.T)
parts = [shut(p) for p in parts]
glass = lambda m: m.startswith('Glass')
solid = np.concatenate([p[1] for p, m in zip(parts, tag) if not glass(m) and p[0] != 'Ground' and (OUTER.match(clean(p[0])) or not re.match(r'Doors?_', clean(p[0])))])
sc = rs.EmbreeScene(); TriangleMesh(sc, solid.astype(np.float32))
def cast(o, d, far=9.):
    t = sc.run(np.atleast_2d(o).astype(np.float32), np.atleast_2d(d).astype(np.float32), dists=np.full(len(np.atleast_2d(o)), far, np.float32), query='DISTANCE'); return np.minimum(np.where(t < 0, far, t), far)
out = []; centre = solid.reshape(-1, 3).mean(0); cells = 0
for p, m in zip(parts, tag):
    if not glass(m) or not (re.match(r'WIndows_Glass|Glass_Entrances|Doors_Balcony Glass', p[0]) or OUTER.match(clean(p[0]))): continue
    door = clean(p[0]) if OUTER.match(clean(p[0])) else ''
    T = p[1]; up = list(range(len(T))); at = {}
    def root(i):
        while up[i] != i: i = up[i]
        return i
    for i, t in enumerate(T):
        for v in t: k = tuple(np.round(v*500).astype(int)); up[root(at.setdefault(k, i))] = root(i)
    for q in {root(i) for i in range(len(T))}:
        V = T[[i for i in range(len(T)) if root(i) == q]]; n = np.cross(V[0, 1]-V[0, 0], V[0, 2]-V[0, 0]); n /= np.linalg.norm(n); c = (V.reshape(-1, 3).min(0)+V.reshape(-1, 3).max(0))/2
        if abs(n[1]) > .2: continue
        n[1] = 0; n /= np.linalg.norm(n); r = np.random.default_rng(1).normal(size=(300, 3)); r /= np.linalg.norm(r, axis=1)[:, None]                                 # outward: the side with more open sky
        s = np.sign(r@n); far = cast(np.tile(c, (300, 1))+r*.02, r, 60.); n = n if far[s > 0].mean() > far[s < 0].mean() else -n
        U = np.array([n[2], 0, -n[0]]); Y = np.array([0, 1., 0]); W, H = np.ptp(V.reshape(-1, 3)@U), np.ptp(V[..., 1]); st = .008
        # looking straight through: bars split a pane into cells, and each cell is an opening of its own
        gu, gv = np.meshgrid(np.arange(-W/2+st/2, W/2, st), np.arange(-H/2+st/2, H/2, st)); o = c+gu.reshape(-1, 1)*U+gv.reshape(-1, 1)*Y
        free = ((cast(o-n*.05, np.tile(n, (len(o), 1)), .1) >= .099) & (cast(o+n*.05, np.tile(-n, (len(o), 1)), .1) >= .099)).reshape(gu.shape); lb, k_ = label(free)
        for z in find_objects(lb):
            h_, w_ = (z[0].stop-z[0].start)*st, (z[1].stop-z[1].start)*st
            if h_ < .05 or w_ < .05: continue
            c2 = c+U*(-W/2+(z[1].start+z[1].stop)/2*st)+Y*(-H/2+(z[0].start+z[0].stop)/2*st); sl = []
            for d in np.arange(-.24, .241, .02):
                f = [float(np.median(cast(c2+n*d+np.linspace(-.6, .6, 7)[:, None]*h*E, np.tile(D, (7, 1)), 3.))) for D, E, h in ((-U, Y, h_/2), (U, Y, h_/2), (-Y, U, w_/2), (Y, U, w_/2))]
                sl.append([round(float(d), 2), round(-f[0], 4), round(f[1], 4), round(-f[2], 4), round(f[3], 4)])
            keep = [x for x in sl if x[2]-x[1] > .04 and x[4]-x[3] > .04]; cells += k_ > 1
            out.append([*np.round(c2, 4).tolist(), round(float(n[0]), 5), round(float(n[2]), 5), keep, door, p[0], [round(w_, 2), round(h_, 2)]])
# the doorways themselves, for when a door stands open ("+name"): measured with every door leaf taken away
wall = np.concatenate([p[1] for p, m in zip(parts, tag) if not glass(m) and p[0] != 'Ground' and not re.match(r'Doors?_|UVs_Garage_Door', clean(p[0]))]); sc = rs.EmbreeScene(); TriangleMesh(sc, wall.astype(np.float32))
for key in sorted({clean(p[0]) for p in parts if OUTER.match(clean(p[0])) or 'Garage_Door' in clean(p[0])}):
    P = np.concatenate([p[1].reshape(-1, 3) for p in parts if clean(p[0]) == key]); lo, hi = P.min(0), P.max(0); c = (lo+hi)/2; n = np.array([1., 0, 0]) if hi[0]-lo[0] < hi[2]-lo[2] else np.array([0, 0, 1.])
    r = np.random.default_rng(1).normal(size=(300, 3)); r /= np.linalg.norm(r, axis=1)[:, None]; far = cast(np.tile(c, (300, 1))+r*.02, r, 60.); n = n if far[r@n > 0].mean() > far[r@n < 0].mean() else -n; U = np.array([n[2], 0, -n[0]]); Y = np.array([0, 1., 0]); w_, h_ = np.ptp(P@U), hi[1]-lo[1]
    sl = [[round(float(d), 2), -round(min(float(np.median(cast(c+n*d+np.linspace(-.6, .6, 7)[:, None]*h_/2*Y, np.tile(-U, (7, 1)), 3.))), w_/2+.02), 4), round(min(float(np.median(cast(c+n*d+np.linspace(-.6, .6, 7)[:, None]*h_/2*Y, np.tile(U, (7, 1)), 3.))), w_/2+.02), 4), round(-h_/2-.05, 4), round(h_/2+.02, 4)] for d in np.arange(-.12, .121, .04)]
    out.append([*np.round(c, 4).tolist(), round(float(n[0]), 5), round(float(n[2]), 5), sl, '+'+key, key, [round(w_, 2), round(h_, 2)]]); print('doorway', key, np.round(c, 2), 'faces', n, 'size', round(w_, 2), round(h_, 2))
json.dump([o[:7] if o[6] else o[:6] for o in out], open('assets/models/victorian_windows.json', 'w'), separators=(',', ':')); print(len(out), 'openings,', cells, 'of them cells between bars')
for o in out[::19]: w = min(x[2]-x[1] for x in o[5]); h = min(x[4]-x[3] for x in o[5]); print(o[7], np.round(o[:3], 2), 'faces', o[3:5], 'glass', o[8], 'narrowest', round(w, 2), round(h, 2), 'slices', len(o[5]))
