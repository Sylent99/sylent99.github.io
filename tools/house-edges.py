"""Finds the true outer edges of the Victorian's surfaces inside a box, for the soft edge lines (trial: the fireplace room, key O in the game):
   assets/models/victorian_edges.bin.gz  (u32 count, then per line 6 x f32: both ends, house metres).
   Off the edge of a face, look back at where the face would go on. Still there at the same depth: only the model's triangles end here, no line.
   Gone, or further back: a true edge. This works however the pieces were modelled.   python3 tools/house-edges.py [x0 y0 z0 x1 y1 z1]"""
import sys
src = open('tools/house-seams.py').read(); exec(src[:src.index('def find(')])
BOX = np.array(sys.argv[1:7] or [-5.45, -.5, -12.75, 1.25, 6., -7.0], float).reshape(2, 3)
near = lambda p, m: ((p > BOX[0]-m) & (p < BOX[1]+m)).all(-1)
S = np.concatenate([p[1] for p in parts if 'Glass' not in p[0]]); S = S[near(S.min(1), 9) | near(S.max(1), 9)]; scene = rs.EmbreeScene(); TriangleMesh(scene, S.astype(np.float32))
def ray(o, d, far):
    r = np.full(len(o), np.inf)
    for s in range(0, len(o), 400000):
        q = scene.run(o[s:s+400000].astype(np.float32), d[s:s+400000].astype(np.float32), dists=np.full(len(o[s:s+400000]), far, np.float32), query='DISTANCE'); r[s:s+400000] = np.where(q < far*.999, q, np.inf)
    return r
T = np.concatenate([p[1] for p in fixed]); lo, hi = T.min(1), T.max(1); T = T[((hi > BOX[0]) & (lo < BOX[1])).all(1)]
F = np.cross(T[:, 1]-T[:, 0], T[:, 2]-T[:, 0]); A = np.linalg.norm(F, axis=1); ok = A > 1e-8; T, F = T[ok], F[ok]/A[ok][:, None]
rows = []
for side in (1, -1):                                 # the winding can't be trusted: both sides of a face are asked, and only a side facing open air counts
    a = np.concatenate([T[:, 0], T[:, 1], T[:, 2]]); b = np.concatenate([T[:, 1], T[:, 2], T[:, 0]]); c = np.concatenate([T[:, 2], T[:, 0], T[:, 1]]); n = np.concatenate([F]*3)*side
    d = b-a; L = np.linalg.norm(d, axis=1); k = L > .006; a, b, c, n, d, L = a[k], b[k], c[k], n[k], d[k]/L[k][:, None], L[k]
    I = np.cross(n, d); I[((c-a)*I).sum(1) < 0] *= -1
    cnt = np.maximum(1, np.ceil(L/.015).astype(int)); e = np.repeat(np.arange(len(L)), cnt); j = np.concatenate([np.arange(x) for x in cnt]); Q = a[e]+d[e]*((j+.5)/cnt[e]*L[e])[:, None]; N, J = n[e], I[e]
    k = near(Q, 0); air = np.zeros(len(Q), bool); air[k] = (ray(Q[k]+J[k]*.002+N[k]*.0012, N[k], .03) == np.inf) & (ray(Q[k]+J[k]*.002+N[k]*.0012, (N[k]-J[k])*.70711, .02) == np.inf)    # open straight out, and out over the edge
    good = air.copy(); good[air] = ray(Q[air]-J[air]*.004+N[air]*.003, -N[air], .0052) == np.inf
    st = np.concatenate([[0], np.cumsum(cnt)[:-1]])
    for i in np.unique(e[good]):
        m = good[st[i]:st[i]+cnt[i]]; z = np.flatnonzero(np.diff(np.concatenate([[0], m.astype(int), [0]])))
        rows += [[a[i]+d[i]*(p/cnt[i]*L[i]), a[i]+d[i]*(q/cnt[i]*L[i])] for p, q in z.reshape(-1, 2)]
R = np.array(rows); print(len(R), 'pieces')
# pieces on the same line become one; both faces of an edge give the same line
from scipy.spatial import cKDTree
d = R[:, 1]-R[:, 0]; ln = np.linalg.norm(d, axis=1); d /= ln[:, None]; d *= np.sign(d[np.arange(len(d)), np.abs(d).argmax(1)])[:, None]; mid = R.mean(1); foot = mid-(mid*d).sum(1)[:, None]*d; up = list(range(len(R)))
def root(i):
    while up[i] != i: up[i] = up[up[i]]; i = up[i]
    return i
for i, j in cKDTree(np.concatenate([foot/.0025, d/.02], 1)).query_pairs(1.): up[root(i)] = root(j)
g = {}; [g.setdefault(root(i), []).append(i) for i in range(len(R))]; out = []
for q in g.values():
    q = np.array(q); w = ln[q]; D = np.average(d[q], axis=0, weights=w); D /= np.linalg.norm(D); f = np.average(foot[q], axis=0, weights=w); f -= D*(f@D); t = np.sort(np.stack([(R[q, 0]*D).sum(1), (R[q, 1]*D).sum(1)], 1), 1); t = t[np.argsort(t[:, 0])]; s0, s1 = t[0]
    for x, y in list(t[1:])+[(np.inf, 0)]:
        if x <= s1+.03: s1 = max(s1, y); continue
        if s1-s0 > .02: out.append([f+D*s0, f+D*s1])
        s0, s1 = x, y
V = np.array(out, '<f4'); L = np.linalg.norm(V[:, 1]-V[:, 0], axis=1); print(len(V), 'lines,', round(float(L.sum())), 'm, shorter than 5 cm:', int((L < .05).sum()))
open('assets/models/victorian_edges.bin.gz', 'wb').write(gzip.compress(struct.pack('<I', len(V))+V.tobytes(), 9))
