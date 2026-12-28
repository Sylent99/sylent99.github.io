"""Finds every inside corner of the Victorian's fixed joinery and writes a thin strip of contact shading along it:
   assets/models/victorian_seams.bin.gz  (u32 header length, JSON header [fixed count, [door, count]...], 6 x f32 lo/size, then per strip 4 corners x 3 x u16; corners 0,1 lie in the corner, 2,3 fade out).
   A point just inside a face looks along that face toward its edge: meeting something within a few millimetres means an inside corner there.
   That works however the pieces were modelled (split edges, parts pushed through each other).   python3 tools/house-seams.py"""
import json, struct, gzip, re, numpy as np
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
b = open('assets/models/victorian.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20+n]); blob = b[28+n:]
def acc(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    o = v.get('byteOffset', 0)+a.get('byteOffset', 0); st = v.get('byteStride', 0) or k*np.dtype(dt).itemsize
    raw = np.frombuffer(blob, np.uint8, (a['count']-1)*st+k*np.dtype(dt).itemsize, o); idx = (np.arange(a['count'])[:, None]*st+np.arange(k*np.dtype(dt).itemsize)).ravel(); return raw[idx].view(dt).reshape(a['count'], k)
def loc(nd):
    if 'matrix' in nd: return np.array(nd['matrix']).reshape(4, 4).T
    x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); M = np.eye(4)
    M[:3, :3] = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])*nd.get('scale', [1, 1, 1]); M[:3, 3] = nd.get('translation', [0, 0, 0]); return M
parts = []
def walk(i, M):
    nd = g['nodes'][i]; M = M@loc(nd)
    if 'mesh' in nd:
        for p in g['meshes'][nd['mesh']]['primitives']:
            P = acc(p['attributes']['POSITION'])@M[:3, :3].T+M[:3, 3]; N = acc(p['attributes']['NORMAL'])@np.linalg.inv(M[:3, :3])
            parts.append((nd.get('name', ''), P[acc(p['indices']).astype(int).ravel()].reshape(-1, 3, 3), N[acc(p['indices']).astype(int).ravel()].reshape(-1, 3, 3).mean(1)))
    for c in nd.get('children', []): walk(c, M)
for r in g['scenes'][0]['nodes']: walk(r, np.eye(4))
MOVES = re.compile(r'^Doors?_|Garage_Door|Glass|Handle|Knob|Circle', re.I)
WOOD = re.compile(r'Panel|Skirting|Cornice|Door.?Frames|Window.?Frames|Fireplace|Cupboard|Shelves|Architrave', re.I)
LEAF = re.compile(r'^Doors?_(?!.*(Handle|Circle|Knob|Balcony.?Glass))')
clean = lambda n: re.sub(r'[\[\]\.:/]', '', n.replace(' ', '_'))
fixed = [p for p in parts if not MOVES.search(p[0].replace(' ', '_'))]
def find(wood, solid):
    scene = rs.EmbreeScene(); TriangleMesh(scene, np.concatenate([p[1] for p in solid]).astype(np.float32))
    def hit(o, d, far):                             # distance along d, or inf
        r = np.full(len(o), np.inf)
        for s in range(0, len(o), 400000):
            q = scene.run(o[s:s+400000].astype(np.float32), d[s:s+400000].astype(np.float32), dists=np.full(len(o[s:s+400000]), far, np.float32), query='DISTANCE'); r[s:s+400000] = np.where(q < far*.999, q, np.inf)
        return r
    T = np.concatenate([p[1] for p in wood]); Nv = np.concatenate([p[2] for p in wood])
    F = np.cross(T[:, 1]-T[:, 0], T[:, 2]-T[:, 0]); A = np.linalg.norm(F, axis=1); ok = A > 1e-8; T, Nv, F = T[ok], Nv[ok], F[ok]/A[ok][:, None]; F[(F*Nv).sum(1) < 0] *= -1
    STEP, rows = .012, []
    A0 = np.concatenate([T[:, 0], T[:, 1], T[:, 2]]); B0 = np.concatenate([T[:, 1], T[:, 2], T[:, 0]]); C0 = np.concatenate([T[:, 2], T[:, 0], T[:, 1]]); FN = np.concatenate([F]*3)
    D = B0-A0; L = np.linalg.norm(D, axis=1); keep = L > .006; A0, B0, C0, FN, D, L = A0[keep], B0[keep], C0[keep], FN[keep], D[keep], L[keep]; D /= L[:, None]
    I = np.cross(FN, D); I[((C0-A0)*I).sum(1) < 0] *= -1        # into the face, away from the edge
    cnt = np.maximum(1, np.ceil(L/STEP).astype(int)); e = np.repeat(np.arange(len(L)), cnt); k = np.concatenate([np.arange(c) for c in cnt]); t = (k+.5)/cnt[e]
    Q = A0[e]+D[e]*(t*L[e])[:, None]; up = FN[e]; inn = I[e]
    corner = hit(Q+inn*.0025+up*.0012, -inn, .0065) < .0065
    free = hit(Q+inn*.0025+up*.0012, up, .012) == np.inf       # and the face is not buried under something
    face = np.zeros(len(Q))                                       # how far the flat face really runs from the edge
    for w in (.002, .004, .006, .009, .013):
        o = Q+inn*w+up*.0015; on = (hit(o, -up, .003) < .003) & (hit(Q+inn*.001+up*.0012, inn, w) == np.inf); face = np.where(on & (face >= w*.6-.0015), w, face)
    good = corner & free & (face > .003)
    def end(p, d, n, i): return hit((p-d*.004+i*.004+n*.0012)[None], d[None], .008)[0] < .008     # does the run stop at another wall? then mitre it
    seen = set(); start = np.concatenate([[0], np.cumsum(cnt)[:-1]])
    for j in range(len(L)):
        s = start[j]; m = good[s:s+cnt[j]]
        if not m.any(): continue
        a = 0
        while a < cnt[j]:
            if not m[a]: a += 1; continue
            z = a
            while z+1 < cnt[j] and m[z+1]: z += 1
            w = float(np.median(face[s+a:s+z+1])); p, q = A0[j]+D[j]*(a/cnt[j]*L[j]), A0[j]+D[j]*((z+1)/cnt[j]*L[j])
            key = tuple(np.round((p+q)/2*400).astype(int))+tuple(np.round(FN[j]*4).astype(int))+(int(np.linalg.norm(q-p)*200),)
            if key not in seen and np.linalg.norm(q-p) > .005:
                seen.add(key); ln = np.linalg.norm(q-p); m0 = min(w, ln*.45) if end(p, -D[j], FN[j], I[j]) else 0; m1 = min(w, ln*.45) if end(q, D[j], FN[j], I[j]) else 0
                o = FN[j]*.0006; rows.append([p+o, q+o, q+o+I[j]*w-D[j]*m1, p+o+I[j]*w+D[j]*m0])
            a = z+1
    return rows
def tidy(rows, solid, leaf=False):
    """The model's triangles chop one corner into many short runs, which showed as dashes. Runs on the same line become one, with one width; crumbs go.
    leaf: a door. Its panels each keep their own outline: a groove never runs on across the post or rail between two panels (that drew a grid), and the short
    top and bottom of an inner outline are kept, or only its sides are left."""
    if not rows: return rows
    sc_ = rs.EmbreeScene(); TriangleMesh(sc_, np.concatenate([p[1] for p in solid]).astype(np.float32))
    def carries_on(p, I, D):                          # is the surface beside the line still at the same depth here? then the groove runs on past the post
        for s in (1, -1):
            n_ = np.cross(D, I)*s; t = float(sc_.run((p+I*.0025+n_*.01)[None].astype(np.float32), (-n_)[None].astype(np.float32), query='DISTANCE')[0])
            if .0085 < t < .0115: return True
        return False
    from scipy.spatial import cKDTree
    R = np.array(rows, float); d = R[:, 1]-R[:, 0]; ln = np.linalg.norm(d, axis=1); d /= ln[:, None]; sg = np.sign(d[np.arange(len(d)), np.abs(d).argmax(1)]); d *= sg[:, None]
    c0 = ((R[:, 3]-R[:, 0])*d).sum(1)*sg > 4e-4; c1 = ((R[:, 1]-R[:, 2])*d).sum(1)*sg > 4e-4; c0, c1 = np.where(sg > 0, c0, c1), np.where(sg > 0, c1, c0)          # which ends run into a wall: only those are cut at an angle
    mid = (R[:, 0]+R[:, 1])/2; inn = (R[:, 2]+R[:, 3])/2-mid; w = np.linalg.norm(inn-(inn*d).sum(1)[:, None]*d, axis=1); inn = (inn-(inn*d).sum(1)[:, None]*d)/np.maximum(w, 1e-9)[:, None]
    foot = mid-(mid*d).sum(1)[:, None]*d; key = np.concatenate([foot/.0022, d/.02, inn/.25], 1); up = list(range(len(R)))
    def root(i):
        while up[i] != i: up[i] = up[up[i]]; i = up[i]
        return i
    for i, j in cKDTree(key).query_pairs(1.): up[root(i)] = root(j)
    g = {}; [g.setdefault(root(i), []).append(i) for i in range(len(R))]; out = []
    for ids in g.values():
        ids = np.array(ids); D = np.average(d[ids], axis=0, weights=ln[ids]); D /= np.linalg.norm(D); f = np.average(foot[ids], axis=0, weights=ln[ids]); I = np.average(inn[ids], axis=0, weights=ln[ids]); I -= D*(I@D); I /= np.linalg.norm(I)
        t = np.sort(np.stack([(R[ids, 0]*D).sum(1), (R[ids, 1]*D).sum(1)], 1), 1); o = np.argsort(t[:, 0]); t = t[o]; W = w[ids][o]; C0, C1 = c0[ids][o], c1[ids][o]; f = f-D*(f@D); a, z, ws, ls, ma, mz = t[0, 0], t[0, 1], [W[0]], [t[0, 1]-t[0, 0]], C0[0], C1[0]
        def put():
            if z-a < (.03 if ma and mz else .07 if leaf else .15): return              # a short run that doesn't end in two corners is a scrap
            m = np.average(ws, weights=np.maximum(ls, 1e-6)); m = min(m, (z-a)*.45); out.append([f+D*a, f+D*z, f+D*(z-m*mz)+I*m, f+D*(a+m*ma)+I*m])
        for k in range(1, len(t)):
            if t[k, 0] <= z+(.05 if t[k, 0]-z <= .05 or leaf or t[k, 0]-z > .2 or not all(carries_on(f+D*(z+(t[k, 0]-z)*u_), I, D) for u_ in (.25, .5, .75)) else .2):      # a groove that simply carries on past a post is one groove
                if t[k, 1] > z: z, mz = t[k, 1], C1[k]
                ws.append(W[k]); ls.append(t[k, 1]-t[k, 0])
            else: put(); a, z, ws, ls, ma, mz = t[k, 0], t[k, 1], [W[k]], [t[k, 1]-t[k, 0]], C0[k], C1[k]
        put()
    # the model has doubled pieces a few millimetres apart: where a shorter line runs along a longer one, the shorter goes
    from collections import defaultdict
    out.sort(key=lambda q: -np.linalg.norm(q[1]-q[0])); grid = defaultdict(list); keep = []
    for q in out:
        L = np.linalg.norm(q[1]-q[0]); D = (q[1]-q[0])/L; I = q[2]-q[1]; I = I-D*(I@D); I /= np.linalg.norm(I)+1e-12; n = max(2, int(L/.02)); P = q[0]+D*((np.arange(n)+.5)/n*L)[:, None]; hit = 0
        for x in P:
            c = tuple(np.floor(x/.01).astype(int)); ok = False
            for i in (-1, 0, 1):
                for j in (-1, 0, 1):
                    for k in (-1, 0, 1):
                        for y, E, J_ in grid.get((c[0]+i, c[1]+j, c[2]+k), ()):
                            v = x-y
                            if abs(E@D) > .99 and J_@I > .9 and np.linalg.norm(v-E*(v@E)) < .005 and abs(v@E) < .02: ok = True; break
                        if ok: break
                    if ok: break
                if ok: break
            hit += ok
        if hit > .6*n: continue
        keep.append(q)
        for x in q[0]+D*np.arange(0, L, .012)[:, None]: grid[tuple(np.floor(x/.01).astype(int))].append((x, D, I))
    return keep
J = list(zip(np.load('tools/victorian_joints.npy'), json.load(open('tools/victorian_joints.json'))))   # joints between boards (tools/house-boards.py): a hairline on both sides
def joints(ok):
    r = []
    for (a, b_, n_), who in J:
        if not ok(who): continue
        d = b_-a; ln = np.linalg.norm(d); w = np.cross(n_, d/ln)*.0022; o = n_*.0006
        for s in (1, -1): r.append([a+o, b_+o, b_+o+w*s, a+o+w*s])
    return r
rows = tidy(find([p for p in fixed if WOOD.search(p[0])], fixed), fixed); n0 = len(rows); rows += joints(lambda w: not LEAF.match(w)); print('fixed', n0, 'corners', len(rows)-n0, 'joints')
FIX = json.loads(re.search(r'const DOOR_FIX=(\{.*?\});', open('game/world/index.html', encoding='utf-8').read(), re.S).group(1))
sets = []                                           # doors carry their own lines, in the pose they were modelled in; the game hangs them on the leaf
for nm in sorted({p[0] for p in parts if LEAF.match(p[0])}):
    own = [p for p in parts if p[0] == nm]; r = tidy(find(own, own), own, True)          # no joints on doors: they read as stray lines
    xz = np.concatenate([p[1] for p in own]).reshape(-1, 3)[:, [0, 2]]; ax_ = np.linalg.svd(xz-xz.mean(0), full_matrices=False)[2][0]; t_ = xz@ax_      # short upright scraps at the leaf's two sides are its hinges, not grooves
    r = [q for q in r if not (np.linalg.norm(q[1]-q[0]) < .15 and abs((q[1]-q[0])[1]) > .06 and min((q[0]+q[1])[[0, 2]]@ax_/2-t_.min(), t_.max()-(q[0]+q[1])[[0, 2]]@ax_/2) < .035)]
    if re.match(r'Door_(Bed_03|Games_Room)_Closet', clean(nm)):       # bifolds: a line that crosses the fold is cut there, so each half carries its own piece
        hx, hz, turn, face, wd = FIX[clean(nm)][:5]; c_, s_ = np.cos(turn), np.sin(turn); along = lambda p: ((p[0]-hx)*c_+(p[2]-hz)*s_)*np.cos(face)+(-(p[0]-hx)*s_+(p[2]-hz)*c_)*np.sin(face); cut = []
        for q in r:
            a_, b2 = along(q[0])-wd/2, along(q[1])-wd/2
            if a_*b2 >= 0 or abs(a_-b2) < 1e-4: cut.append(q); continue
            t = a_/(a_-b2); m = q[0]+(q[1]-q[0])*t; L_ = q[1]-q[0]; L_ = L_/np.linalg.norm(L_); i_ = q[2]-q[1]; i_ = i_-L_*(i_@L_); e_ = L_*.0015; cut += [[q[0], m-e_, m-e_+i_, q[3]], [m+e_, q[1], q[2], m+e_+i_]]
        r = cut
    if r: sets.append((clean(nm), r))
print('doors', len(sets), 'lines', sum(len(r) for _, r in sets))
V = np.concatenate([np.array(rows, np.float32)]+[np.array(r, np.float32) for _, r in sets]); lo = V.reshape(-1, 3).min(0); size = V.reshape(-1, 3).max(0)-lo
h = json.dumps([len(rows)]+[[n_, len(r)] for n_, r in sets]).encode(); h += b' '*(-len(h) % 4)
out = struct.pack('<I', len(h))+h+np.concatenate([lo, size]).astype('<f4').tobytes()+np.round((V-lo)/size*65535).astype('<u2').tobytes()
open('assets/models/victorian_seams.bin.gz', 'wb').write(gzip.compress(out, 9)); print(len(V), 'strips written', len(gzip.compress(out, 9))//1024, 'KB')
