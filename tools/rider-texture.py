"""Paint the skater's outfit.

Run with Blender:  blender -b -P tools/rider-texture.py

It reads assets/models/rider.glb, paints a small texture atlas and writes the glb back, so the mesh, the rig and the skin weights
come out exactly as they went in (the toe bones the game measures off are part of that file, not of human_low.blend).

How the outfit is made: every face is given a square of one cell in the atlas, picked from the bone that drives the face
and from where it sits on the body - so a thigh is denim, a forearm is skin, the underside of a foot is gum rubber. There
is no unwrapping to go wrong: a face is one flat colour, which suits a 142-face figure. Two materials share the sheet,
rider_body and rider_legs, because the game keeps only the one whose name contains "leg" visible in first person.

Gotcha, and the reason the cells sit in the top row: glTF puts UV v=0 at the top of an image while Blender puts it at the
bottom, and the exporter flips v on the way out. An atlas painted along Blender's bottom row ends up sampled from the
black, unpainted part of the sheet in three.js.
"""
import bpy, collections, random, os, sys
random.seed(7)
GLB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','models','rider.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
meshes=[o for o in bpy.data.objects if o.type=='MESH']
if not meshes:
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
ob=meshes[0]; me=ob.data
vg={g.index:g.name for g in ob.vertex_groups}
print('IMPORTED', ob.name, [o.name for o in bpy.data.objects if o.type=='ARMATURE'], len(me.polygons), 'mats', [m.name for m in me.materials])
def top(p):
    c=collections.Counter()
    for v in p.vertices:
        for g in me.vertices[v].groups: c[vg[g.group]]+=g.weight
    return c.most_common(1)[0][0] if c else '-'

def srgb(h):
    h=h.lstrip('#'); return [int(h[i:i+2],16)/255 for i in (0,2,4)]

P={'hair':'#241c17','skin':'#c78d63','skinD':'#b1744c','tee':'#eceadf','band':'#c05a33','collar':'#26333f',
   'denim':'#3f5f88','denimL':'#5a7ba3','cuff':'#93a6ba','shoe':'#e3ddcd','toe':'#f2eee3','sole':'#a8703f',
   'stripe':'#2a2a2f','lace':'#f7f5ee'}

CELL=32; N=16; SIZE=CELL*N
cells=['hair','skin','skinD','tee','band','collar','denim','denimL','cuff','shoe','toe','sole','stripe','lace']
idx={c:i for i,c in enumerate(cells)}
img=bpy.data.images.get('rider') or bpy.data.images.new('rider',SIZE,SIZE,alpha=False)
if tuple(img.size)!=(SIZE,SIZE):
    bpy.data.images.remove(img); img=bpy.data.images.new('rider',SIZE,SIZE,alpha=False)
px=[0.0]*(SIZE*SIZE*4)
def put(x,y,rgb,shade=1.0):
    o=(y*SIZE+x)*4
    px[o]=min(1,rgb[0]*shade); px[o+1]=min(1,rgb[1]*shade); px[o+2]=min(1,rgb[2]*shade); px[o+3]=1.0
for name in cells:
    i=idx[name]; cx=(i%N)*CELL; cy=((N-1)-(i//N))*CELL; base=srgb(P[name])
    for y in range(CELL):
        for x in range(CELL):
            f=y/CELL
            grain=1.0+(random.random()-.5)*.06
            put(cx+x,cy+y,base,(.94+.06*f)*grain)     # a touch darker at the bottom: fakes contact shadow
img.pixels=px
img.pack()
try: img.save_render('C:/Users/Beatrice/AppData/Local/Temp/atlas.png')
except Exception as e: print('ATLASFAIL',e)

def face_cell(p):
    g=top(p); n=p.normal; c=p.center
    if g=='Head': return 'hair' if (c.z>1.855 or n.y>.25) else 'skin'
    if g=='Back':
        if n.z>.4: return 'collar'
        return 'tee'
    if g.startswith('Upperarm'): return 'skin' if c.z<1.27 else 'collar'
    if g.startswith('Forearm'): return 'skin'
    if g.startswith('Hand'): return 'skinD'
    if g.startswith('Hip'): return 'collar' if n.z>.5 else 'denim'
    if g.startswith('Thigh'): return 'denim'
    if g.startswith('Shin'): return 'cuff' if c.z<0.34 else 'denim'
    if g.startswith('Foot'):
        if n.z<-.4: return 'sole'                 # the underside is all gum
        if n.z>.4: return 'lace'                  # the top of the shoe: laces and stitching
        return 'toe' if c.y<-.10 else 'shoe'
    return 'tee'


uvl=me.uv_layers[0]
try: me.uv_layers.active=uvl; uvl.active_render=True
except Exception as e: print('UVLAYER',e)
inset=CELL*.28
for p in me.polygons:
    i=idx[face_cell(p)]; cx=(i%N)*CELL; cy=((N-1)-(i//N))*CELL
    x0,y0,x1,y1=cx+inset,cy+inset,cx+CELL-inset,cy+CELL-inset
    for k,li in enumerate(p.loop_indices):
        u,v=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)][min(k,3)]
        uvl.data[li].uv=(u/SIZE,v/SIZE)
print('UVS written', len(me.uv_layers), [l.name for l in me.uv_layers])

# four materials, because the game decides what to draw in first person by material name:
#   rider_legs  the legs and feet - drawn in first person, so you see your legs under you and the board between them
#   rider_body  the chest, waist and arms - drawn only with the "show your chest and arms" switch on
#   rider_head  the head - never drawn: the camera sits inside it
legs=[p for p in me.polygons if top(p).startswith(('Thigh','Shin','Foot'))]
heads=[p for p in me.polygons if top(p)=='Head']
while len(me.materials)<3: me.materials.append(None)
def mat(name,mi):
    m=bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial'); bs=nt.nodes.new('ShaderNodeBsdfPrincipled')
    tex=nt.nodes.new('ShaderNodeTexImage'); tex.image=img; tex.interpolation='Closest'
    bs.inputs['Roughness'].default_value=.86; bs.inputs['Metallic'].default_value=0
    nt.links.new(tex.outputs['Color'],bs.inputs['Base Color']); nt.links.new(bs.outputs['BSDF'],out.inputs['Surface'])
    me.materials[mi]=m
mat('rider_body',0); mat('rider_legs',1); mat('rider_head',2)
for p in me.polygons: p.material_index=2 if p in heads else 1 if p in legs else 0
print('SPLIT legs',len(legs),'head',len(heads),'rest',len(me.polygons)-len(legs)-len(heads))
print('LEGSFACES',len(legs),'TOTAL',len(me.polygons))
for o in bpy.data.objects: o.select_set(False)
for o in bpy.data.objects:
    if o.type in ('MESH','ARMATURE'): o.select_set(True)
bpy.context.view_layer.objects.active=ob
bpy.ops.export_scene.gltf(filepath=GLB,export_format='GLB',
  use_selection=True,export_apply=False,export_animations=False,export_skins=True)
print('EXPORTED')
