# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import json,sys,time,numpy as np,cma,boards as B;from multiprocessing import Pool
KS=dict(turn=(.18,.45),out=(.25,.6),lead=(.0,.35),off=(.1,.75),tilt=(.0,.75),dip=(.0,.2),pop=(.0,.04),wind=(0,.9),k=(.8,3.5),kd=(0,.35),shift=(-.15,.3),carve=(0,.3),front=(-.02,.2),rear=(-.05,.2));N=list(KS);LO=np.array([KS[k][0] for k in N]);HI=np.array([KS[k][1] for k in N]);RG={}
dec=lambda z:dict(zip(N,[float(v) for v in LO+(HI-LO)*np.clip(z,0,1)]))
def go(k,mu,v0=5.,T=5.,rec=None,**kw):
    if 'r' not in RG:RG['r']=B.Rig('skate')
    B.grip(RG['r'],mu);return RG['r'],B.ride(RG['r'],B.slide(**dict(k,**kw)),v0,T,rec=rec)
def one(a):
    z,mu=a;k=dec(z);r,o=go(k,mu,hold=.5);y=np.abs(o['yaw']);n=len(y);s=6*(o['up']-1)-2*max(0,o['edge'].max()-.35)-2*max(0,o['slip'].max()-.05)
    if n<120:return s-3
    m=y[100:min(n,240)].max();s+=-4*max(0,1.35-m)-2*max(0,m-1.95)
    if o['up']>.99:e=y[-60:];s+=1-1.5*min(2,abs(e.mean()))-.0012*o['tq'][90:260].mean()+.15*min(3,o['vx'][-60:].mean())
    return s
def search(p,mu,T=110,seed=1,x0=None):
    t0=time.time();X=np.random.default_rng(seed).random((240 if x0 is None else 96,len(N)))
    if x0 is not None:X=np.clip(x0+.25*(X-.5)*2,0,1);X[0]=x0
    S=np.array(p.map(one,[(x,mu) for x in X]));j=int(np.argmax(S));best=(S[j],X[j]);up=int((S>-1).sum());es=cma.CMAEvolutionStrategy(X[j],.2,dict(bounds=[0,1],popsize=16,verbose=-9,seed=2))
    while time.time()-t0<T:
        q=es.ask();v=p.map(one,[(a,mu) for a in q]);es.tell(q,[-s for s in v]);i=int(np.argmax(v))
        if v[i]>best[0]:best=(v[i],q[i])
    return best,up
if __name__=='__main__':
    out={}
    with Pool(4) as p:
        k0=json.load(open('slide_k.json'))['0.7'];x0=np.array([(k0[k]-KS[k][0])/(KS[k][1]-KS[k][0]) for k in N])
        for mu,T in((.7,170),):
            b,up=search(p,mu,T,x0=x0);x0=b[1] if x0 is None else x0;k=dec(b[1]);r,o=go(k,mu,hold=.5);y=np.degrees(np.abs(o['yaw']));sl=np.where(y>50)[0];v=o['vx'];q=o['tq'];out[str(mu)]=k
            print(f"grip {mu}: score {b[0]:.2f}, stayed up {o['up']*100:.0f}%, across {y.max():.0f} deg for {len(sl)*.012:.2f} s, speed {v[60]:.1f} -> {v[-30:].mean():.1f}, slows {(v[sl[0]]-v[sl[-1]])/max(.01,(sl[-1]-sl[0])*.012)/9.81 if len(sl)>3 else 0:.2f} g, steadying torque {q[90:260].mean():.0f} Nm, ends pointing {y[-30:].mean():.0f}",{a:round(c,2) for a,c in k.items()},flush=True)
    json.dump(out,open('slide_loose.json','w'))
