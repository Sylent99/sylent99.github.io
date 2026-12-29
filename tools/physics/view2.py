import json,sys;import feet as Z;from iceenv import *
def rec(p,v0,sd,T=12):
    r=[];q=Z.ride(p,v0,T,.1,sd,rec=r);return q,r[::2]
def pack(title,note,q,r):
    F=[]
    for x,Q in r:
        o=[]
        for i in range(1,m.nbody):o+=[round(float(v),3) for v in x[i]]+[round(float(v),3) for v in Q[i]]
        F.append(o)
    return dict(title=title,note=note,frames=F,speed=[round(float(v),2) for v in q['sp'][::2]])
G=[]
for g in range(m.ngeom):
    if m.geom_bodyid[g]==0:continue
    G.append(dict(b=int(m.geom_bodyid[g])-1,t=int(m.geom_type[g]),s=[round(float(v),4) for v in m.geom_size[g]],p=[round(float(v),4) for v in m.geom_pos[g]],q=[round(float(v),4) for v in m.geom_quat[g]],c=[round(float(v),2) for v in m.geom_rgba[g][:3]],blade=int(g in BL)))
p=np.load(sys.argv[1]);runs=[]
for title,note,v0 in (('New stride','starts with a small push',1.5),('A fall','the same skater on another try, about as long as it usually lasts',1.5)):
    best=None
    for s in (range(50,75) if title=='New stride' else range(50,75)):
        q,r=rec(p,v0,s)
        if title=='A fall' and not 4<q['alive']*12<6:continue
        if title=='A fall':best=(q,r);break
        if best is None or q['alive']>best[0]['alive']+.01:best=(q,r)
        if q['alive']==1:break
    runs.append(pack(title,note,*best));print(title,best[0]['alive']*12,'s',s)
r=[];q=roll(np.load('ice2_stride.npy'),0,12,np.pi,noise=.1,seed=11,rec=r);runs.append(pack('The old wiggle','to compare',q,r[::2]))
open('skater.html','w').write(open('view.html').read().replace('/*DATA*/',json.dumps(dict(geoms=G,runs=runs,dt=2/62.5),separators=(',',':'))))
