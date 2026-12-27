"""Cuts the Victorian's flat paneling and doors into real boards, in victorian.glb itself.
   The model has each frame as one flat sheet, so wood grain ran sideways across upright boards. Here every flat face is cut along the lines of its openings and
   each piece joins the direction it runs furthest in: rails across, stiles up, sloped rails along the stairs, and flat fields with upright grain. The surface itself does not move.
   Every changed vertex carries _BOARD: xyz = the way the grain runs (house metres), w = a number of its own for each board, so no two boards show the same piece of wood.
   The joints between boards go to tools/victorian_joints.npy, which tools/house-seams.py turns into hairlines.
   pip install numpy shapely mapbox_earcut;  python3 tools/house-boards.py   (safe to run twice: finished parts are skipped). Then house-seams.py and bake-light.py."""
import json, struct, re, collections, numpy as np, mapbox_earcut as earcut
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union, polygonize
from shapely import set_precision
F = 'assets/models/victorian.glb'
b = open(F, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20+n]); blob = b[28+n:]
DT = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}; KN = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; dt = DT[a['componentType']]; k = KN[a['type']]; w = k*np.dtype(dt).itemsize
    o = v.get('byteOffset', 0)+a.get('byteOffset', 0); st = v.get('byteStride', 0) or w
    raw = np.frombuffer(blob, np.uint8, (a['count']-1)*st+w, o); return raw[(np.arange(a['count'])[:, None]*st+np.arange(w)).ravel()].view(dt).reshape(a['count'], k)
def loc(nd):
    if 'matrix' in nd: return np.array(nd['matrix']).reshape(4, 4).T
    x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); M = np.eye(4)
    M[:3, :3] = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])*nd.get('scale', [1, 1, 1]); M[:3, 3] = nd.get('translation', [0, 0, 0]); return M
new, joints, owner, stat = {}, [], [], collections.Counter()
from embreex import rtcore_scene; from embreex.mesh_construction import TriangleMesh
ALL = []
def every(i, M):
    nd = g['nodes'][i]; M = M@loc(nd)
    if 'mesh' in nd and nd.get('name') != 'Ground':
        for q in g['meshes'][nd['mesh']]['primitives']: ALL.append((acc(q['attributes']['POSITION'])@M[:3, :3].T+M[:3, 3])[acc(q['indices']).astype(int).ravel()].reshape(-1, 3, 3))
    for c in nd.get('children', []): every(c, M)
for r in g['scenes'][0]['nodes']: every(r, np.eye(4))
SC = rtcore_scene.EmbreeScene(); TriangleMesh(SC, np.concatenate(ALL).astype(np.float32))
def room(c, n):                                        # how much open space a face looks out on, up to 4 m
    r = np.random.default_rng(7); tot = np.zeros(len(c))
    for k in range(48):
        D = r.normal(size=(len(c), 3)); D /= np.linalg.norm(D, axis=1)[:, None]; D *= np.where((D*n).sum(1) < 0, -1, 1)[:, None]
        t = SC.run((c+n*.006).astype(np.float32), D.astype(np.float32), output=1); tot += np.where(t['primID'] < 0, 4., np.minimum(t['tfar'], 4.))
    return tot/48
def polys(s): return [q for q in getattr(s, 'geoms', [s]) if q.geom_type == 'Polygon' and q.area > 1e-7]
def cut(poly):
    """-> [(polygon, axis angle)] and joint lines"""
    lines = []; ang = {0., 90.}; ext = 0
    for r in [poly.exterior, *poly.interiors]:
        c = np.array(r.coords); d = c[1:]-c[:-1]; L = np.hypot(*d.T)
        for p, v, l in zip(c, d, L):
            if l < .03: continue
            a = np.degrees(np.arctan2(v[1], v[0])) % 180; a = 0. if min(a, 180-a) < 1 else 90. if abs(a-90) < 1 else float(round(a, 1))
            lines.append((p, p+v, a, l))
            if a not in (0., 90.) and l > .15: ang.add(a)
    x0, y0, x1, y1 = poly.bounds; W, H = x1-x0, y1-y0; fill = poly.area/poly.convex_hull.area
    if fill > .97 or len(lines) > 400:                     # a plain field or a plain board
        if min(W, H) < .13: return [(poly, 0. if W > H else 90.)], []
        mr = poly.minimum_rotated_rectangle; e = np.array(mr.exterior.coords); s = np.hypot(*(e[1:3]-e[:2]).T)
        if min(s) < .13: v = (e[1]-e[0]) if s[0] > s[1] else (e[2]-e[1]); return [(poly, float(np.degrees(np.arctan2(v[1], v[0])) % 180))], []
        return [(poly, 90.)], []
    cuts = [poly.boundary]
    for p, q, a, l in lines:
        if a not in ang: continue
        v = (q-p)/l; cuts.append(LineString([p-v*30, q+v*30]).intersection(poly.buffer(1e-5)))
    cells = [set_precision(c, 1e-5) for c in polygonize(set_precision(unary_union(cuts), 1e-5))]
    cells = [c for c in cells if c.area > 1e-8 and poly.buffer(1e-4).contains(c.representative_point())]
    big = poly.buffer(2e-4); lab = []
    for c in cells:
        p = np.array(c.representative_point().coords[0]); best = (-1, 0.)
        for a in sorted(ang):
            v = np.array([np.cos(np.radians(a)), np.sin(np.radians(a))]); seg = LineString([p-v*30, p+v*30]).intersection(big)
            run = max((s.length for s in getattr(seg, 'geoms', [seg]) if s.distance(Point(p)) < 1e-6), default=0)
            if run > best[0]+1e-3: best = (run, a)
        lab.append(best[1])
    out = [(q, a) for a in set(lab) for q in polys(unary_union([c for c, l in zip(cells, lab) if l == a]))]
    J = []
    for i in range(len(out)):
        for k in range(i):
            s = out[i][0].intersection(out[k][0].buffer(2e-5)) if out[i][0].distance(out[k][0]) < 1e-5 else None
            s = out[i][0].boundary.intersection(out[k][0].boundary) if s is not None else None
            for q in getattr(s, 'geoms', [s]) if s is not None else []:
                if q.geom_type == 'LineString' and q.length > .01: J.append(np.array(q.coords)[[0, -1]])
    if abs(sum(q.area for q, _ in out)-poly.area) > 1e-4+poly.area*.002: stat['kept whole'] += 1; return [(poly, 90.)], []
    return out, J
bid = 0
nm_ = ['']
def rebuild(name, pr, M):
    global bid; nm_[0] = name
    P = acc(pr['attributes']['POSITION'])@M[:3, :3].T+M[:3, 3]; I = acc(pr['indices']).astype(int).ravel().reshape(-1, 3); N = acc(pr['attributes']['NORMAL'])@np.linalg.inv(M[:3, :3]); N /= np.linalg.norm(N, axis=1)[:, None]+1e-12
    T = P[I]; fn = np.cross(T[:, 1]-T[:, 0], T[:, 2]-T[:, 0]); A = np.linalg.norm(fn, axis=1); fn /= A[:, None]+1e-12
    flip = (fn*N[I].mean(1)).sum(1) < 0; fn[flip] *= -1; done = np.zeros(len(I), bool); OP, ON, OB = [], [], []
    # some faces are modelled inside out (half of the access door under the stairs): turn every face toward the side with more room. Faces that agree with their neighbours decide together
    up = list(range(len(I))); ky = [tuple(x) for x in np.round(P*1000).astype(int)]; ed = collections.defaultdict(list)
    def f(a):
        while up[a] != a: up[a] = up[up[a]]; a = up[a]
        return a
    for i_, t in enumerate(I):
        t = t if (np.cross(T[i_, 1]-T[i_, 0], T[i_, 2]-T[i_, 0])@fn[i_]) > 0 else t[::-1]
        for k in range(3): p_, q_ = ky[t[k]], ky[t[(k+1) % 3]]; ed[min(p_, q_), max(p_, q_)].append((i_, p_ < q_))
    for e_ in ed.values():                             # neighbours that agree which way is out share the edge in opposite directions
        for (i_, d_) in e_[1:]:
            if d_ != e_[0][1] and fn[i_]@fn[e_[0][0]] > -.7: up[f(i_)] = f(e_[0][0])
    pc = np.unique([f(i_) for i_ in range(len(I))], return_inverse=True)[1].ravel(); a_, b_ = room(T.mean(1), fn), room(T.mean(1), -fn)
    wa, wb = np.bincount(pc, a_*A), np.bincount(pc, b_*A); turn = (wb > wa*1.6+1e-9)[pc]; solid = np.zeros(len(I), bool)
    if name == 'Stairwell_Panels':                     # the access door: its second leaf is a mirrored copy, never turned back over, and shares its middle edge with the first
        c = T.mean(1); box_ = lambda q: (T[pc == q].reshape(-1, 3).min(0), T[pc == q].reshape(-1, 3).max(0)); leafs = [q for q in np.unique(pc) if box_(q)[1][0]-box_(q)[0][0] < .06 and box_(q)[1][1] < 1.2 and box_(q)[1][2]-box_(q)[0][2] > 1]
        d_ = np.isin(pc, leafs); turn = np.where(d_, np.where(np.abs(fn[:, 0]) > .3, fn[:, 0] > 0, b_ > a_*1.2), turn); print('   access door leaf:', int((turn & d_).sum()), 'triangles turned')
    N = N[I].copy(); I = np.arange(len(I)*3).reshape(-1, 3); P = T.reshape(-1, 3); N = N.reshape(-1, 3)
    if turn.any():
        for q in np.unique(pc[turn]): m = pc == q; print('   turned', nm_[0], np.round(T[m].mean((0, 1)), 2).tolist(), int(m.sum()), 'triangles', round(A[m].sum()/2, 3), 'm2, room in front %.2f behind %.2f' % (wa[q]/A[m].sum(), wb[q]/A[m].sum())) if A[m].sum() > .02 else None
        fn[turn] *= -1; N.reshape(-1, 3, 3)[turn] *= -1
    groups = []; flat = np.where((np.abs(fn[:, 1]) < .3) & (A > 1e-9))[0]; d = (fn*T.mean(1)).sum(1)
    left = flat[np.argsort(-A[flat])]; used = np.zeros(len(I), bool)
    for i in left:
        if used[i]: continue
        m = flat[(~used[flat]) & (fn[flat]@fn[i] > .99995) & (np.abs((T[flat]-T[i, 0])@fn[i]).max(1) < .0006)]
        if not len(m): continue
        used[m] = True; groups.append((i, m))
    for i, m in groups:
        nn = fn[i]; u = np.cross([0, 1, 0], nn); u /= np.linalg.norm(u); v = np.cross(nn, u); o = T[i, 0]
        pl = [Polygon(np.stack([(t-o)@u, (t-o)@v], 1)) for t in T[m]]
        for poly in polys(set_precision(unary_union([set_precision(q.buffer(0), 1e-5) for q in pl if q.area > 1e-9]), 1e-5)):
            if poly.buffer(-.011).is_empty: continue
            mine = [k for k, q in zip(m, pl) if poly.buffer(1e-4).contains(q.representative_point())]
            if not mine: continue
            out, J = cut(poly); done[mine] = True; stat['faces'] += 1; stat['boards'] += len(out)
            for a, c in J: joints.append(np.stack([o+a[0]*u+a[1]*v, o+c[0]*u+c[1]*v, nn])); owner.append(name)
            for q, ang in out:
                bid += 1; rings = [np.array(r.coords)[:-1] for r in [q.exterior, *q.interiors]]; V = np.concatenate(rings)
                tr = earcut.triangulate_float64(V, np.cumsum([len(r) for r in rings]).astype(np.uint32)).reshape(-1, 3)
                w = o+V[:, :1]*u+V[:, 1:]*v; a = np.radians(ang); ax = np.cos(a)*u+np.sin(a)*v; t = w[tr]; bad = (np.cross(t[:, 1]-t[:, 0], t[:, 2]-t[:, 0])@nn) < 0; tr[bad] = tr[bad][:, ::-1]
                OP.append(w[tr].reshape(-1, 3)); ON.append(np.tile(nn, (tr.size, 1))); OB.append(np.tile([*ax, bid % 997+1], (tr.size, 1)))
    if not OP: return
    w_ = np.cross(P[I[:, 1]]-P[I[:, 0]], P[I[:, 2]]-P[I[:, 0]]); bad = (w_*fn).sum(1) < 0; I[bad] = I[bad][:, ::-1]
    r = I[~done]; OP.append(P[r].reshape(-1, 3)); ON.append(N[r].reshape(-1, 3)); OB.append(np.zeros((r.size, 4)))
    X = np.concatenate([np.concatenate(OP), np.concatenate(ON), np.concatenate(OB)], 1); was = A.sum()/2
    key, idx = np.unique(np.round(X, 5), axis=0, return_inverse=True); first = np.zeros(len(key), int); first[idx.ravel()[::-1]] = np.arange(len(X))[::-1]; X = X[first]; idx = idx.ravel()
    t = X[idx, :3].reshape(-1, 3, 3); now = np.linalg.norm(np.cross(t[:, 1]-t[:, 0], t[:, 2]-t[:, 0]), axis=1).sum()/2
    print(f'{name:34s} {len(I):5d} -> {len(idx)//3:5d} triangles, area {was:.2f} -> {now:.2f} m2')
    Mi = np.linalg.inv(M); new[id(pr)] = (pr, ((X[:, :3]-M[:3, 3])@np.linalg.inv(M[:3, :3]).T).astype('<f4'), None, (X[:, 3:6]@M[:3, :3]), X[:, 6:].astype('<f4'), idx.astype('<u4'))
WANT = re.compile(r'Panel|^Doors?_', re.I); SKIP = re.compile(r'Handle|Knob|Circle', re.I)
def walk(i, M):
    nd = g['nodes'][i]; M = M@loc(nd); nm = nd.get('name', '')
    if 'mesh' in nd and WANT.search(nm) and not SKIP.search(nm):
        for pr in g['meshes'][nd['mesh']]['primitives']:
            if g['materials'][pr.get('material', 0)]['name'] == 'White_Diffuse' and '_BOARD' not in pr['attributes']: rebuild(nm, pr, M)
    for c in nd.get('children', []): walk(c, M)
for r in g['scenes'][0]['nodes']: walk(r, np.eye(4))
print(dict(stat), len(joints), 'joints')
if new:
    use = collections.Counter(nd['mesh'] for nd in g['nodes'] if 'mesh' in nd)
    assert all(use[m] < 2 for m, me in enumerate(g['meshes']) if any(id(p) in new for p in me['primitives'])), 'a changed mesh is shared by two nodes'
    out = bytearray(); views = []; accs = []; memo = {}
    def put(raw, target=None):
        while len(out) % 4: out.append(0)
        views.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': len(raw), **({'target': target} if target else {})}); out.extend(raw); return len(views)-1
    def keep(i, idx=False):
        if i not in memo: a = dict(g['accessors'][i]); a.pop('byteOffset', None); a['bufferView'] = put(acc(i).tobytes(), 34963 if idx else 34962); accs.append(a); memo[i] = len(accs)-1
        return memo[i]
    def add(X, typ, idx=False):
        a = {'bufferView': put(X.tobytes(), 34963 if idx else 34962), 'componentType': 5125 if idx else 5126, 'count': len(X), 'type': typ}
        if typ == 'VEC3': a['min'] = X.min(0).tolist(); a['max'] = X.max(0).tolist()
        accs.append(a); return len(accs)-1
    for me in g['meshes']:
        for p in me['primitives']:
            if id(p) in new:
                _, L, _, Nn, B, ix = new[id(p)]; Nn = (Nn/np.linalg.norm(Nn, axis=1)[:, None]).astype('<f4'); p['attributes'] = {'POSITION': add(L, 'VEC3'), 'NORMAL': add(Nn, 'VEC3'), '_BOARD': add(B, 'VEC4')}; p['indices'] = add(ix, 'SCALAR', True)
            else: p['attributes'] = {k: keep(v) for k, v in p['attributes'].items()}; p['indices'] = keep(p['indices'], True)
    for im in g.get('images', []):
        if 'bufferView' in im: v = g['bufferViews'][im['bufferView']]; im['bufferView'] = put(blob[v.get('byteOffset', 0):v.get('byteOffset', 0)+v['byteLength']])
    while len(out) % 4: out.append(0)
    g['bufferViews'] = views; g['accessors'] = accs; g['buffers'] = [{'byteLength': len(out)}]; j = json.dumps(g, separators=(',', ':')).encode(); j += b' '*(-len(j) % 4)
    open(F, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(j)+len(out))+struct.pack('<I4s', len(j), b'JSON')+j+struct.pack('<I4s', len(out), b'BIN\0')+out)
    np.save('tools/victorian_joints.npy', np.array(joints, np.float32)); json.dump(owner, open('tools/victorian_joints.json', 'w')); print('written', (28+len(j)+len(out))//1024, 'KB')
