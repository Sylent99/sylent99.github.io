# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import sys,time,numpy as np,cma;from multiprocessing import Pool;from env import *
def fit(a):
    p,st=a;s=0
    cs=[(2.5,1,5),(2.5,2,5)] if st==0 else [(1.6,1,7),(2.5,2,7),(4,3,6)]
    for v0,sd,T in cs:
        q=rollout(p,v0,T,noise=.12 if st else .06,seed=sd);n=max(len(q['yaw']),1);s+=q['alive']*10
        if q['alive']>.3:s-=.3*min(3,np.abs(q['yaw']).mean())+.15*min(4,np.abs(q['lat']).mean())
        s+=(q['v']-v0)*(1.5 if st else .6)*q['alive']
        s-=.15*q['eff']
        if st and q['alive']>.95:
            L=q['lat'][-250:];t=np.arange(len(L));A=[ (lambda y:np.std(y-np.polyval(np.polyfit(t,y,2),t)))(L[:,i])*141 for i in (0,1)];s+=.12*min(12,A[1])-.12*max(0,A[0]-.45*A[1])
    return -s/len(cs)-0
if __name__=='__main__':
    st=int(sys.argv[1]);mins=float(sys.argv[2]);x0=np.load(sys.argv[3]) if len(sys.argv)>3 else np.zeros(NP);out=f's{st}.npy';sg=float(sys.argv[4]) if len(sys.argv)>4 else .5
    es=cma.CMAEvolutionStrategy(x0,sg,dict(popsize=32,verbose=-9,seed=3));t=time.time();g=0;best=1e9
    with Pool(2) as P:
        while time.time()-t<mins*60:
            X=es.ask();F=P.map(fit,[(x,st) for x in X],4);es.tell(X,F);g+=1
            if min(F)<best:best=min(F);np.save(out,X[int(np.argmin(F))])
            if g%40==0:print(g,int(time.time()-t),'best',round(-best,2),'median',round(-np.median(F),2),'sigma',round(es.sigma,3),flush=True)
    np.save(out.replace('.','m.'),es.mean);p=np.load(out)
    for v0 in (1,1.6,2.5,4,6):
        for w in (1,0):q=rollout(p,v0,10,wig=w,noise=.1,seed=9);print('from',v0,'wiggle' if w else 'still ','up',round(q['alive']*10,1),'s, speed',round(q['v'],2),'turned',round(float(q['yaw'][-1])*57) if len(q['yaw']) else 0)
