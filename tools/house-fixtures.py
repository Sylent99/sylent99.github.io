"""Places the light fixtures and writes what the game and the light bake need. Models: Poly Haven (CC0), slimmed in Blender (tools say which): Chandelier 01 and 02, Lantern Chandelier 01,
   Modern Ceiling Lamp 01, Industrial Wall Sconce, Pull Chain Light Socket, Hanging Industrial Lamp.
   python3 tools/house-fixtures.py RAW.glb   ->  assets/models/fixtures.glb, assets/models/victorian_fixtures.json, tools/victorian_lamps.json
   Every ceiling light hangs from the ceiling found above it, in the middle of its room (measured wall to wall) or over the thing it is for."""
import sys, json, struct, gzip, io, numpy as np
from PIL import Image
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
src = open('tools/house-seams.py').read(); exec(src[src.index('b = open('):src.index('MOVES = ')])
import re
S = np.concatenate([p[1] for p in parts if not re.search('Light|Lantern|Handle|^Ground$', p[0])]).astype(np.float32); sc = rs.EmbreeScene(); TriangleMesh(sc, S)
def ray(o, d): return float(sc.run(np.array([o], np.float32), np.array([d], np.float32), query='DISTANCE')[0])
# type, [x, z] in house metres, floor height to look up from, scale, turn (degrees), what for
C1, C2, LA, GL, SC, PC, IN = 'Chandelier_01', 'Chandelier_02', 'lantern_chandelier_01', 'modern_ceiling_lamp_01', 'industrial_wall_sconce', 'pull_chain_light_socket', 'hanging_industrial_lamp'
HANG = [(C1, 2.47, 1.43, 1.2, 1, 0, 'front right room'), (C1, -1.95, 1.43, 1.2, 1, 30, 'front bay room'), (LA, -5.55, -.9, 1.2, .9, 0, 'entrance hall, in line with the front door'),
 (GL+'_long', 1.82, -4.25, 1.2, .72, 0, 'over the kitchen island'), (GL+'_long', 1.82, -3.03, 1.2, .72, 0, 'over the kitchen island'), (GL, 1.87, -6.95, 1.2, .8, 0, 'breakfast corner by the back doors'),
 (C2, -9.07, -.37, 1.2, 1, 0, 'den'), (PC, -6.69, -2.69, 1.2, 1.2, 0, 'den closet'), (LA, -5.56, -6.11, 1.2, .8, 0, 'back hall'), (PC, -5.65, -7.95, 1.2, 1.2, 0, 'coat closet'),
 (GL, -8.18, -10.65, 1.2, 1, 0, 'games room'), (IN, -10.38, -7.35, 1.2, .8, 0, 'garage'), (IN, -10.38, -4.33, 1.2, .8, 0, 'garage'),
 (C2, 2.42, -.92, 4.4, 1, 0, 'bedroom 4'), (LA, -5.47, -7.54, 4.4, .85, 0, 'landing, west'), (LA, .61, -7.57, 4.4, .85, 0, 'landing, east'), (LA, -2.41, -6.5, 4.4, .85, 0, 'landing, middle'),
 (PC, 2.77, -6.1, 4.4, 1.2, 0, 'laundry'), (C2, -1.79, 1.29, 4.4, 1, 0, 'spare room'), (C2, 2.41, -9.93, 4.4, 1, 0, 'bedroom 3'), (C2, -7.32, -9.98, 4.4, 1, 0, 'bedroom 2'),
 (PC, -10.42, -11.26, 4.4, 1.2, 0, 'bedroom 2 closet'), (GL, -11.6, -5.9, 4.4, .75, 0, 'master bathroom'), (GL, -7.34, -5.74, 4.4, .7, 0, 'dressing room'), (C1, -9.5, .15, 4.4, 1.05, 0, 'master bedroom'), (C2, -6.27, -1.24, 4.4, .95, 0, 'master bedroom, sitting end')]
# bathrooms: [mirror middle along the wall, wall probe from, toward, mirror top or None to make one], sconces at these offsets along the wall
WALL = [('downstairs toilet', (-6.3, 1.3, -4.56), (-1, 0, 0), 1.78, None, (-.24, .24)), ('master bathroom', (-10.345, 4.7, -7.4), (0, 0, -1), 5.31, None, (-.56, 0, .56)),
 ('bathroom 2', (2.155, 4.65, -3.15), (0, 0, 1), None, (.62, .8, 4.72), (-.2, .2)), ('bedroom 2 bathroom', (-9.69, 4.65, -8.62), (0, 0, 1), None, (.7, .8, 4.72), (-.22, .22))]
POWER = {C1: 2.7, C2: 2.4, LA: 1.5, GL: 1.0, SC: 1.3, PC: .75, IN: .8}
raw = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; G = json.loads(raw[20:20+n]); B = raw[28+n:]
def A(i):
    a = G['accessors'][i]; v = G['bufferViews'][a['bufferView']]; dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    return np.frombuffer(B, dt, a['count']*k, v.get('byteOffset', 0)+a.get('byteOffset', 0)).reshape(-1, k)
def tex(i): im = G['images'][G['textures'][i]['source']]; v = G['bufferViews'][im['bufferView']]; return Image.open(io.BytesIO(B[v.get('byteOffset', 0):v.get('byteOffset', 0)+v['byteLength']])).convert('RGB')
TOP, BULB, out = {}, {}, {}
for nd in G['nodes']:
    nm = nd['name'][2:]; body, glow = [], []
    for p in G['meshes'][nd['mesh']]['primitives']:
        m = G['materials'][p['material']]; q = dict(P=A(p['attributes']['POSITION']), N=A(p['attributes']['NORMAL']), U=A(p['attributes']['TEXCOORD_0']), I=A(p['indices']).ravel().astype(np.uint32), m=m)
        if nm == LA and m['name'].endswith('_glass'): continue
        lit = m['name'] != nm and re.search(r'^lamps_|_bulb$|_lamp$|_globe$|lamp_01_glass$|lamp_glass$', m['name']) is not None; (glow if lit else body).append(q)
    P = np.concatenate([q['P'] for q in body+glow]); TOP[nm] = float(P[:, 1].max()); out[nm] = (body, glow)
    if glow:                                                    # one light per separate bulb
        g_ = np.concatenate([q['P'] for q in glow]); cl = []
        for v in g_:
            for c in cl:
                if np.linalg.norm(np.mean(c, 0)-v) < .1: c.append(v); break
            else: cl.append([v])
        BULB[nm] = [np.mean(c, 0).tolist() for c in cl if len(c) > 12] if nm in (C1, C2) else [((g_.max(0)+g_.min(0))/2).tolist()]
    print(nm, 'top %.2f' % TOP[nm], 'bulbs', np.round(BULB.get(nm, []), 2).tolist())
# a long version of the globe for over the island: only the wire grows
GLL = GL+'_long'; low_ = lambda P: np.stack([P[:, 0], P[:, 1]-.62*np.clip((1.1-P[:, 1])/.5, 0, 1), P[:, 2]], 1)
out[GLL] = tuple([dict(q, P=low_(q['P'])) for q in k] for k in out[GL]); TOP[GLL] = TOP[GL]; BULB[GLL] = low_(np.array(BULB[GL])).tolist(); POWER[GLL] = POWER[GL]
# the pull-chain socket comes without a bulb: it borrows the lantern's
lb = out[LA][1][0]; c = (lb['P'].max(0)+lb['P'].min(0))/2; out[PC][1].append(dict(lb, P=(lb['P']-c)*[.75, .75, .75]+[0, -.105, 0])); BULB[PC] = [[0, -.105, 0]]
place, lamps = [], []
def rot(v, d): a = np.radians(d); return np.array([v[0]*np.cos(a)+v[2]*np.sin(a), v[1], -v[0]*np.sin(a)+v[2]*np.cos(a)])
def add(t, pos, s, turn, why, power, group):
    b_ = [np.array(pos)+rot(np.array(q)*s, turn) for q in BULB[t]]; place.append(dict(t=t, p=np.round(pos, 4).tolist(), s=s, r=turn, l=group, why=why)); [lamps[group][1].append([*np.round(q, 3).tolist(), round(power/len(b_), 4)]) for q in b_]
for t, x, z, y, s, turn, why in HANG:
    hs = [y+ray((x+dx, y, z+dz), (0, 1, 0)) for dx, dz in ((0, 0), (.04, .03), (-.04, .03), (.03, -.04))]; top = float(np.median(hs)); lamps.append([why, []]); add(t, [x, top-TOP[t]*s, z], s, turn, why, POWER[t], len(lamps)-1); low = min(q['P'][:, 1].min() for q in out[t][0]+out[t][1])*s+top-TOP[t]*s; fl = y-ray((x, y, z), (0, -1, 0)); print(f'{why:44s} ceiling {top:.2f} lowest point {low-fl:.2f} m above what is under it')
mirrors = []
for why, o, d, top, new, offs in WALL:
    o, d = np.array(o), np.array(d, float); w = ray(o, d); wall = o+d*w; along = np.array([d[2], 0, -d[0]]); turn = float(np.degrees(np.arctan2(-d[0], -d[2]))); lamps.append([why, []])
    if new: mw, mh, my = new; top = my+mh/2; mirrors.append(dict(c=np.round([wall[0], my, wall[2]], 4).tolist(), n=(-d).tolist(), w=mw, h=mh)); print(why, 'new mirror on the wall at', np.round(wall, 2))
    for k in offs:
        q = wall+along*k; w2 = ray(np.array([q[0], top+.2, q[2]])-d*.3, d); q = np.array([q[0], top+.02, q[2]])-d*(.3-w2) if False else np.array([q[0], top+.05, q[2]])-d*.3+d*w2; add(SC, q-d*0-rot(np.array([0, 0, .0]), turn), 1., turn, why, POWER[SC], len(lamps)-1)
    print(f'{why:44s} {len(offs)} sconces, from {top+.03:.2f} to {top+.37:.2f}')
# a new mirror and its frame are not on the light sheet: they borrow the light of the wall just below them
sys.argv, keep_ = ['x', 'none'], sys.argv; code = open('tools/bake-light.py').read(); ns = {}; exec(code[:code.index("if sys.argv[1] == 'prep':")], ns); lit_ = ns['lit']; sys.argv = keep_
rw = gzip.open('assets/models/light/uv.bin.gz').read(); n_ = struct.unpack('<I', rw[:4])[0]; of = 4+n_; UV = []
for (_, k) in json.loads(rw[4:4+n_]): UV.append(np.frombuffer(rw, np.uint16, k*2, of).reshape(-1, 3, 2)/65535.); of += k*4
UV = np.concatenate(UV); T_ = np.concatenate([p['P'][p['I']] for p in lit_]); s2 = rs.EmbreeScene(); TriangleMesh(s2, T_.astype(np.float32))
for m in mirrors: o = np.array(m['c'])+np.array(m['n'])*.3-[0, m['h']/2+.12, 0]; t = s2.run(np.array([o], np.float32), -np.array([m['n']], np.float32), output=1); q = UV[t['primID'][0]]; a_, b2 = float(t['u'][0]), float(t['v'][0]); m['uv'] = np.round(q[0]*(1-a_-b2)+q[1]*a_+q[2]*b2, 5).tolist()
# what the model already has: the two big chandeliers over the fireplace room, and the porch lanterns
for x in (-1.2, -3.63): lamps.append(['fireplace room', [[round(x+dx, 3), 5.02, round(-10.02+dz, 3), .55] for dx, dz in ((.1, -.17), (.1, .17), (-.2, 0))]])
for x, z in ((.79, -9.26), (2.92, -9.03), (-14.22, -8.5), (-14.22, -3.04), (-4.5, 1.18), (-6.96, 1.18)): lamps.append(['lantern', [[x, 1.88, z, .6]]])
assert len(lamps) <= 40, len(lamps)
json.dump([q for _, l in lamps for q in l], open('tools/victorian_lamps.json', 'w'))
json.dump(dict(place=[{k: v for k, v in p.items() if k != 'why'} for p in place], lamps=[np.round(np.mean([q[:3] for q in l], 0), 3).tolist() for _, l in lamps], mirrors=mirrors), open('assets/models/victorian_fixtures.json', 'w'), separators=(',', ':'))
# one small file: body (textured) and glow (plain) per fixture, colour and metal-roughness pictures only
o2 = bytearray(); V, AC, ME, ND, IM, TX, MT = [], [], [], [], [], [], []
def put(b_):
    while len(o2) % 4: o2.append(0)
    V.append(dict(buffer=0, byteOffset=len(o2), byteLength=len(b_))); o2.extend(b_); return len(V)-1
def ac(x, ty, idx=False):
    x = x.astype('<u2' if idx else '<f4'); a = dict(bufferView=put(x.tobytes()), componentType=5123 if idx else 5126, count=len(x), type=ty)
    if ty == 'VEC3': a['min'] = x.min(0).tolist(); a['max'] = x.max(0).tolist()
    AC.append(a); return len(AC)-1
_pics = {}
def pic(im, q=84):
    k = hash(im.tobytes())
    if k in _pics: return _pics[k]
    f = io.BytesIO(); im.save(f, 'JPEG', quality=q); IM.append(dict(bufferView=put(f.getvalue()), mimeType='image/jpeg')); TX.append(dict(source=len(IM)-1)); _pics[k] = len(TX)-1; return _pics[k]
bakeP, bakeS = [], []
for nm, (body, glow) in out.items():
    pr = []
    for part, qs in (('body', body), ('glow', glow)):
        if not qs: continue
        off, I = 0, []
        for q in qs: I.append(q['I']+off); off += len(q['P'])
        q0 = qs[0]['m'].get('pbrMetallicRoughness', {}); mat = dict(name=nm+'_'+part)
        if part == 'body': mat['pbrMetallicRoughness'] = dict(baseColorTexture=dict(index=pic(tex(q0['baseColorTexture']['index']))), metallicRoughnessTexture=dict(index=pic(tex(q0['metallicRoughnessTexture']['index']), 78)))
        MT.append(mat); pr.append(dict(attributes=dict(POSITION=ac(np.concatenate([q['P'] for q in qs]), 'VEC3'), NORMAL=ac(np.concatenate([q['N'] for q in qs]), 'VEC3'), TEXCOORD_0=ac(np.concatenate([q['U'] for q in qs]), 'VEC2')), indices=ac(np.concatenate(I), 'SCALAR', True), material=len(MT)-1))
    ME.append(dict(name=nm, primitives=pr)); ND.append(dict(name=nm, mesh=len(ME)-1))
    # for the bake: solid faces stop light, pale cloth shades let it glow through
    T, sh = [], []
    for q in body:
        t = q['P'][q['I'].reshape(-1, 3)]; pb = q['m']['pbrMetallicRoughness']; d_ = np.asarray(tex(pb['baseColorTexture']['index'])).astype(float)/255; m_ = np.asarray(tex(pb['metallicRoughnessTexture']['index'])).astype(float)/255; u = q['U'][q['I'].reshape(-1, 3)].mean(1) % 1
        at = lambda im: im[(u[:, 1]*im.shape[0]).astype(int) % im.shape[0], (u[:, 0]*im.shape[1]).astype(int) % im.shape[1]]; T.append(t); sh.append((at(d_).mean(1) > .42) & (at(m_)[:, 2] < .4) & (nm in (C1, C2)))
    T, sh = np.concatenate(T), np.concatenate(sh); print(nm, 'triangles', len(T), 'of them shade', int(sh.sum()))
    for p in place:
        if p['t'] == nm: w = T.reshape(-1, 3)*p['s']; w = np.stack([rot(v, p['r']) for v in w]) if p['r'] else w; w = (w+p['p']).reshape(-1, 3, 3); use = sh if nm in (C1, C2) else np.ones(len(sh), bool); bakeP.append(w[use]); bakeS.append(sh[use])          # a chandelier's arms are too thin to matter: their shadows only made the walls look dirty
np.savez_compressed('tools/victorian_fixture_shapes.npz', T=np.concatenate(bakeP).astype(np.float32), shade=np.concatenate(bakeS))
g2 = dict(asset=dict(version='2.0', generator='tools/house-fixtures.py'), scene=0, scenes=[dict(nodes=list(range(len(ND))))], nodes=ND, meshes=ME, materials=MT, textures=TX, images=IM, accessors=AC, bufferViews=V, buffers=[dict(byteLength=len(o2)+(-len(o2)) % 4)])
while len(o2) % 4: o2.append(0)
j = json.dumps(g2, separators=(',', ':')).encode(); j += b' '*(-len(j) % 4); open('assets/models/fixtures.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(j)+len(o2))+struct.pack('<I4s', len(j), b'JSON')+j+struct.pack('<I4s', len(o2), b'BIN\0')+o2)
print(len(place), 'fixtures', len(lamps), 'lights to switch', sum(len(l) for _, l in lamps), 'bulbs', (28+len(j)+len(o2))//1024, 'KB')
