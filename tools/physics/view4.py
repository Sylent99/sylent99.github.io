# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import json,numpy as np,mujoco as mj,hand as H,cast as C
z=np.sqrt(.5);qz=np.array([z,0,0,-z])   # the caster board rolls along x, the skates along -y: turned to match
def geoms(m,feet,kind):
    return [dict(b=int(m.geom_bodyid[g])-1,t=int(m.geom_type[g]),s=[round(float(v),4) for v in m.geom_size[g]],p=[round(float(v),4) for v in m.geom_pos[g]],q=[round(float(v),4) for v in m.geom_quat[g]],c=[round(float(v),2) for v in m.geom_rgba[g][:3]],blade=kind if g in feet else 0) for g in range(m.ngeom) if m.geom_bodyid[g]]
def pack(title,note,m,rec,sp,F,dt,turn,set_,hip):
    n=int(rec[-1] is not None and len(rec)*dt/.032);fr=[];pu=[];sv=[];out=np.zeros(4)
    for k in range(n):
        i=min(len(rec)-1,int(round(k*.032/dt)));x,Q=rec[i];o=[]
        for b in range(1,m.nbody):
            p=x[b];q=Q[b]
            if turn:p=np.array([p[1],-p[0],p[2]]);mj.mju_mulQuat(out,qz,q);q=out.copy()
            o+=[round(float(v),3) for v in p]+[round(float(v),3) for v in q]
        fr.append(o);f=F[i]
        if turn:f=np.stack([f[:,1],-f[:,0]],1)
        pu.append([int(round(float(v))) for v in f.flatten()]);sv.append(round(float(sp[i]),2))
    return dict(title=title,note=note,frames=fr,speed=sv,push=pu,set=set_,hip=hip)
if __name__=='__main__':
    runs=[];sets=[geoms(H.m,H.BG,1)]
    rec=[];r=H.skate(False,v0=0.,T=12,rec=rec,once=True,heel=.12,open=.6,tp=.42,tr=.22,D=.46,push=300.,share=.6);runs.append(pack('T-push once each, then strides','left foot, right foot, then ordinary strides',H.m,rec,r['sp'],r['force'],.016,False,0,H.PEL-1));print('T',r['up'],r['sp'][-1])
    for t,nt,geo,k in (('Caster, back wiggles','the front foot only pivots',dict(),dict(hz=1.6,shove=150.,back_m=.18,front_m=.04,front_shove=.8)),('Caster, both ends','to compare',dict(stiff=2.6),dict(hz=1.6,shove=100.,back_m=.12,front_m=-.07,front_shove=1.,tipk=1.3))):
        C.build(**geo);rec=[];r=C.ride(T=12,rec=rec,**k);sets.append(geoms(C.m,C.TY,2));runs.append(pack(t,nt,C.m,rec,r['v'],r['F'],.012,True,len(sets)-1,C.PEL-1));print(t,r['up'],r['v'][-1]);C.rep(t,r)
    open('skater.html','w').write(open('view.html').read().replace('/*DATA*/',json.dumps(dict(sets=sets,runs=runs,dt=.032),separators=(',',':'))))

