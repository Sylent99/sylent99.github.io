# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import sys;from iceenv import *;import iceenv
def fit2(a):
    p,delta=a;t=0;cs=[(0.0,1,6),(1.2,2,8),(4,3,6)]
    for v0,sd,T in cs:
        q=roll(p,v0,T,delta,noise=.12,seed=sd);t+=q['alive']*10-1.5*q['eff']
        if len(q['x']):t-=1.*min(2,np.abs(q['x'][:,1]).mean())+.3*min(3,np.abs(q['x'][:,0]).mean())
        t+=min(5,max(-2,q['v']-v0*.8))*1.5*q['alive']
        if delta:t+=1.5*min(.5,q['lift'])*q['alive']
    return -t/3
def go(nm,delta,secs,seed):
    import cma;x0=np.load(f'ice_{nm}.npy');es=cma.CMAEvolutionStrategy(x0,.15,dict(popsize=24,verbose=-9,seed=seed));t=time.time();best=1e9;g=0;h=[]
    while time.time()-t<secs:
        X=es.ask();F=[fit2((x,delta)) for x in X];es.tell(X,F);g+=1
        if min(F)<best:best=min(F);bx=X[int(np.argmin(F))];np.save(f'ice2_{nm}.npy',bx)
        if g%20==0:h.append(f'{-best:.1f}/{-np.median(F):.1f}')
    print('==',nm,g,'rounds',' '.join(h));report(bx,delta)
go(sys.argv[1],0 if sys.argv[1]=='swizzle' else np.pi,float(sys.argv[2]),int(sys.argv[3]))
