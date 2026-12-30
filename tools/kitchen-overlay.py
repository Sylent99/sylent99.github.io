# Measures the kitchen's modern fronts (ROADMAP 1.44) from assets/models/victorian.glb and prints the two tables in game/world/index.html:
# OVERLAY: how far each door can grow over its cabinet's face frame, leaving 7 mm between neighbours; POSTS: the carved posts' sunk panels.
# Run: python3 tools/kitchen-overlay.py
import json,struct,os,numpy as np
from collections import defaultdict
d=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/models/victorian.glb'),'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=d[28+n:]
T={5126:'f4',5123:'u2',5125:'u4',5122:'i2',5120:'i1',5121:'u1'};C={'SCALAR':1,'VEC3':3,'VEC2':2}
def A(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);c=C[a['type']];t=np.dtype(T[a['componentType']]);s=v.get('byteStride',c*t.itemsize)
    r=np.ndarray((a['count'],c),t,B,o,(s,t.itemsize)).copy();return r

def mesh(name,mat):
    nd=[n for n in j['nodes'] if n.get('name')==name][0]
    for p in j['meshes'][nd['mesh']]['primitives']:
        if j['materials'][p['material']]['name']==mat:return A(p['attributes']['POSITION']).astype(float)+nd['translation'],A(p['indices']).reshape(-1,3)
names=[n['name'] for n in j['nodes'] if 'Cupboard' in n.get('name','')];
P,I=mesh('Subsurfed_Kitchen Cupboards','White_Diffuse');B,BI=mesh('Kitchen Cupboards','White_Diffuse')
key=[tuple(k) for k in np.round(P*1000).astype(int)];up={k:k for k in key}
def f(a):
    while up[a]!=a:up[a]=up[up[a]];a=up[a]
    return a
for t in I:a=f(key[t[0]]);up[f(key[t[1]])]=a;up[f(key[t[2]])]=a
g={}
for t in I:g.setdefault(f(key[t[0]]),set()).update(t)
D=[]
for v in g.values():
    q=P[sorted(v)];X=q[:,[0,2]]-q[:,[0,2]].mean(0);w,V=np.linalg.eigh(X.T@X);cx,cz=V[:,0]
    d=q[:,0]*cx+q[:,2]*cz;u=-q[:,0]*cz+q[:,2]*cx;y=q[:,1]
    if np.ptp(d)>.03:continue
    inn=(u>u.min()+.004)&(u<u.max()-.004)&(y>y.min()+.004)&(y<y.max()-.004)
    s_=1 if d.max()-d[inn].max()<d[inn].min()-d.min() else -1
    if s_<0:cx,cz=-cx,-cz;d=-d;u=-u
    D.append(dict(cx=cx,cz=cz,F=d.max(),back=d.min(),r=[u.min(),u.max(),y.min(),y.max()]))
T=B[BI];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
def cover(D_):
    ax=np.array([D_['cx'],0,D_['cz']]);m=np.abs(n@ax)>.98;d=(T[m]@ax).mean(1);k=np.abs(d-D_['back'])<.012;Q=T[m][k];uu=-Q[:,:,0]*D_['cz']+Q[:,:,2]*D_['cx'];yy=Q[:,:,1]
    def hit(u,y):
        a=[(uu[:,(i+1)%3]-uu[:,i])*(y-yy[:,i])-(yy[:,(i+1)%3]-yy[:,i])*(u-uu[:,i]) for i in range(3)];a=np.stack(a);return ((a>=-1e-7).all(0)|(a<=1e-7).all(0)).any()
    return hit
GAP=.0035;out=[]
for a,A_ in enumerate(D):
    hit=cover(A_);u0,u1,y0,y1=A_['r'];new=[]
    for side in range(4):
        sg=-1 if side%2==0 else 1;hor=side<2;e=A_['r'][side];lim=.12
        lo,hi=(y0,y1) if hor else (u0,u1)
        for b,B_ in enumerate(D):
            if b==a or abs(B_['cx']-A_['cx'])+abs(B_['cz']-A_['cz'])>.02 or abs(B_['F']-A_['F'])>.02:continue
            bl,bh=(B_['r'][2],B_['r'][3]) if hor else (B_['r'][0],B_['r'][1])
            if min(hi,bh)-max(lo,bl)<.02:continue
            be=B_['r'][side^1];gap=(be-e)*sg
            if -.005<gap<.24:lim=min(lim,gap/2-GAP)
        far=0;at=np.linspace(lo+.02,hi-.02,5)
        x=.004
        while x<=.12:
            if sum(bool(hit(e+sg*x,t) if hor else hit(t,e+sg*x)) for t in at)>=4:far=x;x+=.002
            else:break
        if side==2:lim=min(lim,.05)
        x=min(lim,max(far-GAP,0))
        if side==2 and abs(y0+.238)<.004:x=.05   # every lower front ends at the same height
        x=max(x,-.002)
        new.append(e+sg*x)
    out.append(new)

tab=[]
for A_,o in zip(D,out):
    u0,u1,y0,y1=A_['r'];cx,cz,F=A_['cx'],A_['cz'],A_['F'];u=(u0+u1)/2
    tab.append([round(float(v),3)+0 for v in (F*cx-u*cz,(y0+y1)/2,F*cz+u*cx,cx,cz,u0-o[0],o[1]-u1,y0-o[2],o[3]-y1)])
print('const OVERLAY='+json.dumps(tab,separators=(',',':'))+';')

# flat upright patches of the cabinet boxes, grouped by plane and joined at shared corners
c=[tuple(k) for k in np.round(B*1000).astype(int)];by={};PO=[]
for i in range(len(BI)):
    if abs(n[i][1])>.05:continue
    a=T[i]@n[i];by.setdefault((*np.round(n[i][[0,2]],1)+0.,round(a.mean(),3)),[]).append(i)
for k,v in sorted(by.items()):
    up={}
    def f(a):
        up.setdefault(a,a)
        while up[a]!=a:a=up[a]
        return a
    for i in v:a,b,d=[c[x] for x in BI[i]];up[f(b)]=f(a);up[f(d)]=f(a)
    g={}
    for i in v:g.setdefault(f(c[BI[i][0]]),[]).append(i)
    for w in g.values():
        q=T[w].reshape(-1,3);nn=n[w[0]];u=-q[:,0]*nn[2]+q[:,2]*nn[0]
        ar=sum(np.linalg.norm(np.cross(T[i][1]-T[i][0],T[i][2]-T[i][0]))/2 for i in w);full=np.ptp(u)*np.ptp(q[:,1])
        if .047<np.ptp(u)<.052 and np.ptp(q[:,1])>.35 and ar/full>.99:
            m=((q.min(0)+q.max(0))/2)[[0,2]];o=nn[[0,2]];near=[(T[i]@nn).mean()-(q@nn).mean() for i in range(len(BI)) if abs(n[i]@nn)>.99 and np.abs(T[i].mean(0)[[0,2]]-m).max()<.05]
            if sum(abs(f_+.0115)<.002 for f_ in near)>sum(abs(f_-.0115)<.002 for f_ in near):o=-o   # some are modelled inside out: the post's frame stands 11.5 mm in front of its panel
            PO.append([round(float(x),4) for x in m]+[round(float(x),3)+0 for x in o])
print('const POSTS='+json.dumps(PO,separators=(',',':'))+';')
