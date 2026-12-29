# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""Snakeboard, reduced: rider's mass at a,b (ahead, right), heading r, two plates (front f, back k) turned by the feet, wheels roll along and hold across up to MU with the skateboard's grip curve.
The body only follows the plates: twist = c1 f + c2 k, hips across = c3 f + c4 k. Nothing pushes forward. Vectorised over candidates."""
import numpy as np
TM=1.;HM=.13;A=.33;IB=.014;IT=.016;g=9.8
def run(p,v0,T=6,SQ=3.,MU=2.8,STIFF=16.,SHAPE=1.5,dt=1/480,coast=.12,air=.0012,trace=False,FOOT=22.):
    p=np.atleast_2d(p);n=len(p);P,lag,hz,c1,c2,c3,c4,FOOT,wm=p.T;a=np.full(n,float(v0));b=np.zeros(n);r=np.zeros(n);f=np.zeros(n);k=np.zeros(n);th=np.zeros(n);thV=np.zeros(n);hp=np.zeros(n);hV=np.zeros(n);y=np.zeros(n);X=np.zeros(n);Y=np.zeros(n);w=2*np.pi*hz;N=g/2;work=np.zeros(n);skid=np.zeros(n);mt=np.zeros(n);mh=np.zeros(n);half=None;tr=[]
    ysum=np.zeros(n);yw=[]
    for i in range(int(T/dt)):
        t=i*dt;on=min(1,t/.4);pm=np.minimum(P,np.arctan(1.15*MU*g*A/np.maximum(.3,np.abs(a))**2));kn=.6/pm;kk=pm*np.clip(SQ*np.sin(w*t),-1,1);ff=pm*np.clip(SQ*np.sin(w*(t-lag)),-1,1)
        k0,f0=k,f;k=k+(kk-k)*FOOT*dt;f=f+(ff-f)*FOOT*dt
        ta=wm*wm*(TM*np.tanh((c1*f+c2*k)*kn/TM)-th)-2*wm*thV;ha=wm*wm*(HM*np.tanh((c3*f+c4*k)*kn/HM)-hp)-2*wm*hV;ta=np.clip(ta,-60,60);ha=np.clip(ha,-12,12);thV=thV+ta*dt;th=th+thV*dt;hV=hV+ha*dt;hp=hp+hV*dt
        Fa=0;Fb=0;Tq=-IT*ta
        for s,d in((1,f),(-1,k)):
            c,q=np.cos(d),np.sin(d);vx=a;vy=b-hV+r*s*A;al=vx*c+vy*q;ac=-vx*q+vy*c;F=-MU*N*np.sin(SHAPE*np.arctan(STIFF*np.arctan2(ac,np.maximum(np.abs(al),1.2))));Fa=Fa-F*q;Fb=Fb+F*c;Tq=Tq+s*A*F*c;skid+=np.abs(F*ac)*dt;work+=np.abs(F*c*hV)*dt*0
        work+=(np.maximum(0,-(Fb)*(-hV))+np.maximum(0,IT*ta*(thV)))*dt
        sp=np.hypot(a,b);loss=(coast+air*sp*sp)*dt/np.maximum(sp,.05);a,b=a+(Fa+r*b)*dt-a*loss,b+(Fb-r*a)*dt-b*loss;r=r+Tq/IB*dt;y=y+r*dt
        X+=(a*np.cos(y)-b*np.sin(y))*dt;Y+=(a*np.sin(y)+b*np.cos(y))*dt;mt=np.maximum(mt,abs(th));mh=np.maximum(mh,abs(hp))
        if i>(T-2)/dt:yw.append(y.copy())
        if trace and i%8==0:tr.append((t,a[0],b[0],r[0],f[0],k[0],th[0],hp[0],y[0]))
    yw=np.array(yw);R=dict(v=np.hypot(a,b),dv=(np.hypot(a,b)-v0)/T,drift=np.abs(y),swing=np.ptp(yw,0),work=work,skid=skid,mt=mt,mh=mh)
    if trace:R['tr']=np.array(tr)
    return R

if __name__=='__main__':   # about 3 minutes: finds the body rule for flicks of two sticks (SNK.C in game/physics/glide.js)
    import cma
    SET=[(.6,L,h) for L in(.08,.14,.2,.27) for h in(.8,1.2,1.7)];W=np.array([1.,1.,1.,.7,.7,.7][0:1]*12);W/=W.sum()
    def full(x):x=np.atleast_2d(x);return np.column_stack([x[:,0]*3,x[:,1]*3,x[:,2],x[:,3],12+8*x[:,4],20+8*x[:,5]])
    def ok(x):x=np.atleast_2d(x);return 5*np.clip(6-(12+8*x[:,4]),0,99)+5*np.clip((12+8*x[:,4])-24,0,99)+5*np.clip(12-(20+8*x[:,5]),0,99)+5*np.clip((20+8*x[:,5])-28,0,99)
    def sc(x,T=4):
        c=full(x);s=-ok(x)
        for v in(.3,4.):
            q=np.array([[*S,*y] for y in c for S in SET]);R=run(q,v,T=T,dt=1/360);f=lambda k:np.nan_to_num(R[k].reshape(len(c),-1),nan=-9);s=s+((f('dv')-.25*np.clip(f('drift')-.8,0,5)-.5*np.clip(f('swing')-1.3,0,5))*W).sum(1)+.5*np.sort(f('dv'),1)[:,:3].mean(1)
        return s
    best=(9,None)
    for x0 in([.6,0,-.8,2.2,0,.5],[0,.5,.5,1.5,0,0],[0,0,-2,3,-.3,0]):
        es=cma.CMAEvolutionStrategy(x0,.4,dict(popsize=18,maxiter=50,verbose=-9,seed=4))
        while not es.stop():
            q=np.array(es.ask());es.tell(list(q),list(-sc(q)))
        print(full(es.result.xbest).round(3),round(-es.result.fbest,2),flush=True)
        if es.result.fbest<best[0]:best=(es.result.fbest,es.result.xbest)
    c=full(best[1])[0];
    R=run(np.array([[*S,*c] for S in SET]),.3,T=6);print('after 6 s; rows: gap .08 .14 .2 .27 s; across: .8 1.2 1.7 a second');print(R['v'].reshape(4,3).round(1))
    for n,L in(('front first .14',-.14),('together',0)):print(n,run(np.array([[.6,L,1.2,*c]]),.3,T=6)['v'].round(1))
