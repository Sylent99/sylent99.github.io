# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import sys,numpy as np,cma,boards as B;from multiprocessing import Pool
RG={}
def one(x):
    if 'r' not in RG:RG['r']=B.Rig('skate')
    r=RG['r'];hz,A,h,hp,tw,tp=x;s=0
    for v0 in(3.,):
        o=B.ride(r,B.carve(hz,A,h,hp,tw,tp),v0,7);v=o['v'];s+=(v[-80:].mean()-v0 if o['up']>.99 else -3)-.5*max(0,np.ptp(o['yaw'][-160:])-1.6)-.2*max(0,abs(o['yaw'][-160:].mean())-1.)-.0004*o['hold'].sum()-3*max(0,o['slip'].max()-.04)-3*o['air'].mean()
    return s
if __name__=='__main__':
    lo=np.array([.6,.05,0,-3.2,0,-3.2]);hi=np.array([1.3,.35,.16,3.2,.8,3.2]);cl=lambda a:np.clip(lo+(hi-lo)*np.array(a),[.55,0,0,-9,0,-9],[1.4,.4,.17,9,.9,9])
    with Pool(4) as p:
        rng=np.random.default_rng(0);X=lo+(hi-lo)*rng.random((120,6));S=np.array(p.map(one,X));o=np.argsort(-S)[:2];print(S[o].round(2),X[o].round(2),flush=True);best=(-9,None)
        for j in o:
            es=cma.CMAEvolutionStrategy((X[j]-lo)/(hi-lo),.18,dict(popsize=16,maxiter=9,verbose=-9,seed=1))
            while not es.stop():
                q=es.ask();es.tell(q,[-s for s in p.map(one,[cl(a) for a in q])])
            x=cl(es.result.xbest);print(round(-es.result.fbest,2),x.round(3),flush=True)
            if -es.result.fbest>best[0]:best=(-es.result.fbest,x)
    x=best[1];np.save('carve_loose.npy',x);r=B.Rig('skate');B.rep('carving, best',B.ride(r,B.carve(*x),2.,12),r.M)
    for n,i in(('no hips',2),('no shoulders',4),('no lean',1)):
        y=x.copy();y[i]=0;B.rep('  '+n,B.ride(r,B.carve(*y),2.,12),r.M)
    y=x.copy();y[0]=.72;B.rep("  at Beatrice's rhythm, 1.4 s",B.ride(r,B.carve(*y),2.,12),r.M)
