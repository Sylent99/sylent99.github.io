# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""search for the timing of hips and shoulders against the feet"""
import sys,numpy as np,cma,boards as B;from multiprocessing import Pool
RG={}
def snk(x):
    ha,hp,ta,tp,hz,P,gap=x;st=dict(f=0.,b=0.)
    def br(t,s):
        w=2*np.pi*hz;on=B.sm((t-.4)/.6);u=w*(t-.4);b=on*P*B.flick(u);f=on*P*B.flick(u-w*gap);st['f']+=(f-st['f'])*.22;st['b']+=(b-st['b'])*.22
        return dict(turn=(st['f'],st['b']),tip=(0,0),hip=on*ha*np.sin(u+hp),twist=on*ta*np.sin(u+tp))
    return br
def one(x):
    if 'r' not in RG:RG['r']=B.Rig('snake')
    r=RG['r'];s=0
    for v0 in(.6,3.):
        o=B.ride(r,snk(x),v0,6);v=o['v'];s+=(v[-60:].mean()-v0 if o['up']>.99 and len(v)>200 else -3)-.5*max(0,np.ptp(o['yaw'][-160:])-1.3)-.3*max(0,abs(o['yaw'][-160:].mean())-.6)-.0004*o['hold'].sum()
    return s
if __name__=='__main__':
    lo=np.array([.0,-3.2,0,-3.2,.8,.35,.06]);hi=np.array([.16,3.2,.8,3.2,1.5,.7,.25])
    with Pool(4) as p:
        rng=np.random.default_rng(0);X=lo+(hi-lo)*rng.random((160,7));S=np.array(p.map(one,X));o=np.argsort(-S)[:2];print(S[o],X[o].round(2),flush=True);best=(-9,None)
        for j in o:
            es=cma.CMAEvolutionStrategy((X[j]-lo)/(hi-lo),.18,dict(bounds=[-.2,1.2],popsize=16,maxiter=26,verbose=-9,seed=1))
            while not es.stop():
                q=es.ask();es.tell(q,[-s for s in p.map(one,[np.clip(lo+(hi-lo)*np.array(a),[0,-9,0,-9,.7,.2,.03],[.17,9,.9,9,1.7,.75,.3]) for a in q])])
            x=np.clip(lo+(hi-lo)*es.result.xbest,[0,-9,0,-9,.7,.2,.03],[.17,9,.9,9,1.7,.75,.3]);print(round(-es.result.fbest,2),x.round(3),flush=True)
            if -es.result.fbest>best[0]:best=(-es.result.fbest,x)
    x=best[1];np.save('snake_x.npy',x);r=B.Rig('snake');B.rep('snakeboard, best',B.ride(r,snk(x),1.,12),r.M)
    for n,i,v in(('no hips',0,0.),('no shoulders',2,0.),('plates still',5,0.),('front foot first',6,-x[6]),('feet together',6,0.),('gap .25 s',6,.25)):
        y=x.copy();y[i]=v;B.rep('  '+n,B.ride(r,snk(y),1.,12),r.M)
