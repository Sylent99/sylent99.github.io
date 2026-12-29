# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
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
for title,note,v0 in (('Squat, from standing','low, leaning forward, starts by itself',0),('Squat, small push','the same skater, already rolling',1.5)):
    best=max((rec(p,v0,s) for s in range(100,130)),key=lambda t:t[0]['alive']);n=len(best[1]);runs.append(pack(title,note,(best[0]),best[1]));print(title,round(best[0]['alive']*12,1))
import feet_v2 as V1;r=[];q=V1.ride(np.load('feet_v2.npy'),1.5,12,.1,51,rec=r);runs.append(pack('Before','upright, as you saw last time',q,r[::2]))
r=[];q=roll(np.load('ice2_stride.npy'),0,12,np.pi,noise=.1,seed=11,rec=r);runs.append(pack('The old wiggle','the very first version',q,r[::2]))
open('skater.html','w').write(open('view.html').read().replace('/*DATA*/',json.dumps(dict(geoms=G,runs=runs,dt=2/62.5),separators=(',',':'))))
