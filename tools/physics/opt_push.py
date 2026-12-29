# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import json,sys,time,numpy as np,cma,boards as B;from multiprocessing import Pool
# the shape is hers and not up for search: tall between, low and long in the push. Only balance, force and small timing are
KS=dict(F=(120,330),cx=(-.04,.10),dx=(.04,.18),kx=(1.5,4.5),kv=(.0,.5),share=(.3,.8),ah=(.0,.14),bend=(.35,.6),hh=(.54,.62),back=(-.72,-.56),reach=(.20,.32),every=(1.0,1.3),lean=(.1,.35),kp=(2,4),knee=(.26,.40));N=list(KS);LO=np.array([KS[k][0] for k in N]);HI=np.array([KS[k][1] for k in N]);RG={}
dec=lambda z:dict(zip(N,[float(v) for v in LO+(HI-LO)*np.clip(z,0,1)]))
def go(k,T=9,v0=.8,rec=None):
    if 'r' not in RG:RG['r']=B.Rig('skate',shoe=True)
    return RG['r'],B.ride(RG['r'],B.lunge(**k),v0,T,h=.8,lean=k['lean'],ft=1.35,op=1.15,rec=rec)
def far(o):   # how far ahead the hips really get in the pushes
    p=o['px'][160:];return float(np.sort(p)[-len(p)//4:].mean()) if len(p)>40 else 0.
def one(z):
    k_=dec(z);r,o=go(k_);return 6*(o['up']-1)+(o['v'][-80:].mean()-.8 if o['up']>.99 else 0)-.25*abs(o['yaw'][-1])-.001*max(0,o['hold'].sum()-120)
if __name__=='__main__':
    t0=time.time()
    with Pool(4) as p:
        good=dict(F=200,cx=0.,dx=.13,kx=3.64,kv=.02,share=.49,ah=.06,bend=.52,hh=.58,back=-.58,reach=.25,every=1.1,lean=.19,kp=3.,knee=.28);x0=np.array([(good[k]-KS[k][0])/(KS[k][1]-KS[k][0]) for k in N]);X=np.clip(x0+.22*np.random.default_rng(3).standard_normal((160,len(N))),0,1);S=np.array(p.map(one,X));j=int(np.argmax(S));print('stayed up',int((S>-.5).sum()),'of 160, best',S[j].round(2),round(time.time()-t0),'s',flush=True);best=(S[j],X[j]);es=cma.CMAEvolutionStrategy(X[j],.18,dict(bounds=[0,1],popsize=16,verbose=-9,seed=2))
        while time.time()-t0<200:
            q=es.ask();v=p.map(one,q);es.tell(q,[-s for s in v]);i=int(np.argmax(v))
            if v[i]>best[0]:best=(v[i],q[i])
    k=dec(best[1]);json.dump(k,open('push_k.json','w'));r,o=go(k,12);print(round(best[0],2),{a:round(b,2) for a,b in k.items()});B.rep('lunge',o,r.M,a=1);print(o['v'][::42].round(1))
