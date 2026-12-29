import json,numpy as np;import hand as H,feet as F
from hand import m
RUN=dict(one=dict(one=True,share=.65),both=dict(one=False,tp=.42,tr=.34,over=.25,D=.44,push=380.))
def pack(title,note,rec,sp,force=None):
    fr=[]
    for x,Q in rec[::2]:
        o=[]
        for i in range(1,m.nbody):o+=[round(float(v),3) for v in x[i]]+[round(float(v),3) for v in Q[i]]
        fr.append(o)
    r=dict(title=title,note=note,frames=fr,speed=[round(float(v),2) for v in sp[::2]])
    if force is not None:r['push']=[[int(round(v)) for v in f.flatten()] for f in force[::2]]
    return r
G=[]
for g in range(m.ngeom):
    if m.geom_bodyid[g]:G.append(dict(b=int(m.geom_bodyid[g])-1,t=int(m.geom_type[g]),s=[round(float(v),4) for v in m.geom_size[g]],p=[round(float(v),4) for v in m.geom_pos[g]],q=[round(float(v),4) for v in m.geom_quat[g]],c=[round(float(v),2) for v in m.geom_rgba[g][:3]],blade=int(g in H.BG)))
runs=[]
for t,n,k in (('One-foot strides','29% of the leg work becomes speed','one'),('Both feet in turn','27% of the leg work becomes speed','both')):
    rec=[];r=H.skate(T=12,rec=rec,**RUN[k]);runs.append(pack(t,n,rec,r['sp'],r['force']));print(t,r['up'],r['sp'][-1])
rec=[];q=F.ride(np.load('feet.npy'),1.5,12,.1,112,rec=rec);runs.append(pack('Before (taught itself)','14% of the leg work becomes speed',rec,q['sp']))
open('skater.html','w').write(open('view.html').read().replace('/*DATA*/',json.dumps(dict(geoms=G,runs=runs,dt=2/62.5),separators=(',',':'))))
