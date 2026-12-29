# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""The same yardstick for any of the skaters: how much of the work done by the muscles ends up as speed, and which way the pushing foot really goes (seen from the body, straight across its blade or along it)."""
import numpy as np,mujoco as mj;_step=mj.mj_step
class Meter:
    def __init__(s,m,BG,PEL):s.m,s.BG,s.PEL=m,BG,PEL;s.row=[]
    def __enter__(s):
        def step(m,d,n=1):
            g6=np.zeros(6);w=sk=br=0.
            for _ in range(n):
                p0=[d.geom_xpos[b].copy()-d.subtree_com[s.PEL] for b in s.BG];_step(m,d);w+=np.maximum(0,d.actuator_force*d.actuator_velocity).sum()*m.opt.timestep;L=[0,0]
                for c in range(d.ncon):
                    C=d.contact[c];g=max(C.geom1,C.geom2)
                    if g in s.BG:
                        mj.mj_contactForce(m,d,c,g6);fr=C.frame.reshape(3,3);f=(fr[0]*g6[0]+fr[1]*g6[1]+fr[2]*g6[2])*(1 if g==C.geom2 else -1);L[s.BG.index(g)]+=abs(g6[0]);v=np.zeros(6);mj.mj_objectVelocity(m,d,mj.mjtObj.mjOBJ_GEOM,g,v,0)
                        a=d.geom_xmat[g].reshape(3,3)[:,2][:2];a=a/max(1e-6,np.hypot(*a));x=np.array([-a[1],a[0]]);sk+=abs((f[:2]@x)*(v[3:5]@x))*m.opt.timestep
            mj.mj_subtreeVel(m,d);V=d.subtree_linvel[s.PEL].copy();al=ac=0.
            for i,b in enumerate(s.BG):
                r=((d.geom_xpos[b]-d.subtree_com[s.PEL])-p0[i])/m.opt.timestep;out=r[0]*(1 if (d.geom_xpos[b]-d.subtree_com[s.PEL])[0]>0 else -1)
                if L[i]>30 and out>.35:
                    a=d.geom_xmat[b].reshape(3,3)[:,2][:2];a=a/max(1e-6,np.hypot(*a));ac+=abs(r[:2]@np.array([-a[1],a[0]]));al+=abs(r[:2]@a)
            s.row.append((np.hypot(V[0],V[1]),w,sk,ac,al))
        mj.mj_step=step;return s
    def __exit__(s,*a):mj.mj_step=_step
    def show(s,name,skip=56,every=1):
        r=np.array(s.row)
        if every>1:n=len(r)//every;r=r[:n*every].reshape(n,every,5);r=np.concatenate([r[:,-1:,0],r[:,:,1:].sum(1)],1)   # the hand-set one steps the physics in quarters
        M=float(s.m.body_subtreemass[0]);v=r[:,0];e=min(len(v),skip+int(5*62.5));gain=.5*M*(v[e-12:e].mean()**2-v[skip:skip+12].mean()**2);w=r[skip:e,1].sum();a=r[skip:e].sum(0)
        print(f"{name:28s} {(e-skip)/62.5:.1f} s, {v[skip:skip+12].mean():.2f} -> {v[e-12:e].mean():.2f} m/s, became speed {gain:.0f} J of {w:.0f} J = {100*gain/w:.0f}%, lost skidding {a[2]:.0f} J ({100*a[2]/w:.0f}%), push foot moves across its blade {100*a[3]/max(1e-9,a[3]+a[4]):.0f}%")
        return round(100*gain/w)
if __name__=='__main__':
    import feet as F,feet_v2 as V,hand as H
    z=np.load('feet.npy')
    for sd in (112,109,121):
        with Meter(F.m,F.BG,F.PEL) as q:F.ride(z,1.5,12,.1,sd)
        if len(q.row)>200:q.show(f'squat, learnt ({sd})')
    for sd in (51,52,54):
        with Meter(V.m,V.BG,V.PEL) as q:V.ride(np.load('feet_v2.npy'),1.5,12,.1,sd)
        q.show(f'upright, learnt ({sd})')
    for one in (True,False):
        for k in [dict(tp=tp,share=sh,push=float(p),D=D) for tp in (.42,.50) for sh in (.5,.65,.8) for p in (300,380) for D in (.42,.5)]:
            with Meter(H.m,H.BG,H.PEL) as q:H.skate(one,**k)
            q.show(('one foot ' if one else 'both ')+str(k),every=4)
