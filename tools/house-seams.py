"""Finds every inside corner of the Victorian's fixed joinery and writes a thin strip of contact shading along it:
   assets/models/victorian_seams.bin.gz  (u32 strips, 6 x f32 lo/size, then per strip 4 corners x 3 x u16; corners 0,1 lie in the corner, 2,3 fade out).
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
fixed = [p for p in parts if not MOVES.search(p[0].replace(' ', '_'))]; wood = [p for p in fixed if WOOD.search(p[0])]
scene = rs.EmbreeScene(); TriangleMesh(scene, np.concatenate([p[1] for p in fixed]).astype(np.float32))
def hit(o, d, far):                                 # distance along d, or inf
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
import os
if os.path.exists('tools/victorian_joints.npy'):        # joints between boards (tools/house-boards.py): a hairline on both sides
    for a, b_, n_ in np.load('tools/victorian_joints.npy'):
        d = b_-a; ln = np.linalg.norm(d); w = np.cross(n_, d/ln)*.0022; o = n_*.0006
        for s in (1, -1): rows.append([a+o, b_+o, b_+o+w*s, a+o+w*s])
V = np.array(rows, np.float32); lo = V.reshape(-1, 3).min(0); size = V.reshape(-1, 3).max(0)-lo
out = struct.pack('<I', len(V))+np.concatenate([lo, size]).astype('<f4').tobytes()+np.round((V-lo)/size*65535).astype('<u2').tobytes()
open('assets/models/victorian_seams.bin.gz', 'wb').write(gzip.compress(out, 9)); print(len(V), 'strips written', len(gzip.compress(out, 9))//1024, 'KB')
