# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import json,numpy as np,cma,boards as B;from multiprocessing import Pool
KS=['F','cx','kx','kv','hh','share','every','bend','ah','reach','back'];SC=np.array([50,.04,.5,.15,.03,.12,.12,.1,.03,.04,.04]);k0=json.load(open('push_k.json'));x0=np.array([k0[k] for k in KS]);LO=np.array([60,.05,.5,.05,.62,.1,.75,.3,.05,.12,-.34]);HI=np.array([330,.3,4,1.,.76,.7,1.3,.7,.2,.34,-.12]);RG={}
def dec(z):return dict(zip(KS,[float(v) for v in np.clip(x0+SC*np.asarray(z),LO,HI)]))
def one(z):
    if 'r' not in RG:RG['r']=B.Rig('skate',shoe=True)
    s=0
    for v0 in(.7,):
        o=B.ride(RG['r'],B.pusher(**dec(z)),v0,9,h=.8,lean=.3,ft=1.35,op=1.15);s+=6*(o['up']-1)+(o['v'][-80:].mean()-v0 if o['up']>.99 else 0)-.2*abs(o['yaw'][-1])-.0015*max(0,o['hold'].sum()-100)
    return s
if __name__=='__main__':
    with Pool(4) as p:
        es=cma.CMAEvolutionStrategy(np.zeros(11),.7,dict(popsize=12,maxiter=16,verbose=-9,seed=2))
        while not es.stop():
            q=es.ask();es.tell(q,[-s for s in p.map(one,q)])
    k=dec(es.result.xbest);json.dump(k,open('push_k.json','w'));print(round(-es.result.fbest,2),{a:round(b,2) for a,b in k.items()});r=B.Rig('skate',shoe=True);x=B.ride(r,B.pusher(**k),.7,12,h=.8,lean=.3,ft=1.35,op=1.15);B.rep('pushing',x,r.M,a=1);print(x['v'][::42].round(1))
