# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import json;from iceenv import *
runs=[];bodies=[m.body(i).name for i in range(m.nbody)]
for title,note,nm,dl,v0,sd in (('One foot at a time','starts standing still','stride',np.pi,0,11),('Both feet, in and out','starts standing still','swizzle',0,0,11),('No practice','a small push, then nothing learned yet',None,0,1.5,0)):
    p=np.zeros(NP) if nm is None else np.load(f'ice2_{nm}.npy');rec=[];q=roll(p,v0,12 if nm else 1.0,dl,noise=.1 if nm else 0,seed=sd,rec=rec)
    if nm is None:
        # let it fall all the way: limp, with a floor under every part
        rec=rec[:]
    rec=rec[::2];F=[]
    for x,Q in rec:
        o=[]
        for i in range(1,m.nbody):o+=[round(float(v),3) for v in x[i]]+[round(float(v),3) for v in Q[i]]
        F.append(o)
    runs.append(dict(title=title,note=note,frames=F,speed=[round(float(v),2) for v in q['sp'][::2]]));print(title,len(F),round(q['alive'],2),q['v'])
G=[]
for g in range(m.ngeom):
    if m.geom_bodyid[g]==0:continue
    G.append(dict(b=int(m.geom_bodyid[g])-1,t=int(m.geom_type[g]),s=[round(float(v),4) for v in m.geom_size[g]],p=[round(float(v),4) for v in m.geom_pos[g]],q=[round(float(v),4) for v in m.geom_quat[g]],c=[round(float(v),2) for v in m.geom_rgba[g][:3]],blade=int(g in BL)))
json.dump(dict(geoms=G,runs=runs,dt=2/62.5),open('ice.json','w'),separators=(',',':'))
html=open('view.html').read().replace('/*DATA*/',open('ice.json').read());open('skater.html','w').write(html);print(len(html)//1024,'KB')
