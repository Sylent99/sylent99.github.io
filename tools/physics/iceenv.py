# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import mujoco as mj,numpy as np,sys,time
from scipy.optimize import least_squares
from ice import ixml
m=mj.MjModel.from_xml_string(ixml());AN=[m.actuator(i).name for i in range(m.nu)];AI={n:i for i,n in enumerate(AN)};JQ=np.array([m.joint(n).qposadr[0] for n in AN])
LJ=['hipX','hipY','hipZ','knee','ankX','ankY'];IF=np.array([AI[j+'F'] for j in LJ]);IB=np.array([AI[j+'B'] for j in LJ]);SG=np.array([1,-1,-1,1,1,-1.])
WX,WY,WZ=AI['waistX'],AI['waistY'],AI['waistZ'];PEL=m.body('pelvis').id;CH=m.body('chest').id;P=m.joint('pel').qposadr[0]
BL=[m.geom('blade'+n).id for n in 'FB']
def stance():
    d=mj.MjData(m);d.qpos[:]=m.qpos0
    for n in 'FB':d.qpos[JQ[AI['shX'+n]]]=-.3;d.qpos[JQ[AI['shY'+n]]]=-.35 if n=='F' else .35;d.qpos[JQ[AI['elb'+n]]]=-.7
    d.qpos[JQ[WX]]=.35
    def f(v):
        d.qpos[P:P+3]=[0,0,v[0]];d.qpos[JQ[IF]]=v[1:];d.qpos[JQ[IB]]=v[1:]*SG;mj.mj_forward(m,d);b=d.site('soleF').xpos;R=d.geom_xmat[BL[0]].reshape(3,3)
        c=d.subtree_com[PEL];fr=d.xmat[m.body('footF').id].reshape(3,3)
        return np.array([(b[2]-.006)*10,(b[0]-.13)*10,(c[1]-b[1])*10,fr[2,0]*5,fr[2,1]*5,fr[0,1]*5,(v[0]-.93)*3]+list(.02*(v[1:]-[-.5,0,0,.9,-.4,0])))
    r=least_squares(f,[.95,-.5,0,0,.9,-.4,0]);f(r.x);return d.qpos.copy(),r.cost
Q0,COST=stance();C0=Q0[JQ].copy()
NP=24+4+1+6+12+12+2
def unpack(p):
    i=0;A=p[:24].reshape(6,2,2)*np.array([.12,.12,.12,.15,.12,.08])[:,None,None];W=p[24:28].reshape(2,2)*.08;f=1.1*np.exp(.2*p[28]);b=p[29:35]*.06
    return A,W,f,b,p[35:47].reshape(3,4)*np.array([1.2,.25,.4,.08]),p[47:59].reshape(3,4)*np.array([1.2,.25,.4,.08]),p[59:61]*np.array([.15,.3])
def roll(p,v0=1.5,T=8,delta=np.pi,wig=1,rec=None,noise=0,seed=0,want=0,start=60):
    A,W,f,b,KS,KF,KY=unpack(p);d=mj.MjData(m);d.qpos[:]=Q0;r=np.random.RandomState(seed);d.qvel[:3]=[noise*r.randn(),-v0+noise*r.randn(),0];d.ctrl[:]=C0;mj.mj_forward(m,d)
    n=int(T*62.5);ph=0;xs=[];sp=[];yaw0=0;lift=0;eff=0;alive=n;yl=0;cp=None
    for k in range(n):
        R=d.xmat[PEL].reshape(3,3);fw=-R[:,1];psi=np.arctan2(fw[0],-fw[1]);psi=yl+(psi-yl+np.pi)%(2*np.pi)-np.pi;yr=(psi-yl)*62.5 if k else 0;yl=psi   # + = turned to its left (+x)
        fx,fy=np.sin(psi),-np.cos(psi);rx,ry=np.cos(psi),np.sin(psi)
        c=d.subtree_com[PEL];mid=(d.geom_xpos[BL[0]]+d.geom_xpos[BL[1]])/2;e=c-mid;s=e[0]*fx+e[1]*fy;l=e[0]*rx+e[1]*ry
        if cp is None:cp=(s,l)
        vs,vl=(s-cp[0])*62.5,(l-cp[1])*62.5;cp=(s,l)
        w=d.qvel[m.joint('pel').dofadr[0]+3:][:3]   # pelvis spin, its own frame
        up=R[2];S=np.array([s*4,vs,-up[1],-w[0]]);F=np.array([l*4,vl,up[0],-w[1]])
        am=wig*min(1,k/start)
        def leg(q):return am*(A[:,0,0]*np.sin(q)+A[:,0,1]*np.cos(q)+A[:,1,0]*np.sin(2*q)+A[:,1,1]*np.cos(2*q))+b*min(1,k/20)
        ks=KS@S;kf=KF@F;ky=KY@np.array([yr,psi-want]);add=np.array([ks[0],0,0,0,ks[1],0]);anti=np.array([0,kf[0],ky,0,0,kf[1]])
        o1=leg(ph)+add;o2=leg(ph+delta)+add
        c1=C0.copy();c1[IF]+=np.clip(o1+anti,-.8,.8);c1[IB]+=np.clip(o2*SG+anti,-.8,.8)
        wv=am*(W[:,0]*np.sin(ph)+W[:,1]*np.cos(ph)) if delta else np.zeros(2)
        c1[WX]+=np.clip(ks[2],-.5,.5);c1[WY]+=np.clip(kf[2]+wv[0],-.4,.4);c1[WZ]+=wv[1]
        # arms swing against the legs
        c1[AI['shXF']]+=np.clip(o2[0]*1.2,-.6,.6);c1[AI['shXB']]+=np.clip(o1[0]*1.2,-.6,.6)
        ph+=2*np.pi*f/62.5;d.ctrl[:]=c1;mj.mj_step(m,d,4)
        if rec is not None:rec.append((d.xpos.copy(),d.xquat.copy()))
        h=d.xpos[CH][2]
        if not np.isfinite(h) or h<.8 or abs(s)>.4 or abs(l)>.45 or R[2,2]<.5:alive=k;break
        eff+=np.sum(d.actuator_force**2)*1e-6;v=d.qvel[:2];sp.append(-d.qvel[1]);xs.append((d.qpos[0],psi))
        z=[d.site('soleF').xpos[2],d.site('soleB').xpos[2]];lift+=(max(z)>.03)
    return dict(alive=alive/n,v=np.mean(sp[-90:]) if len(sp)>90 else 0,x=np.array(xs),eff=eff/max(1,alive),lift=lift/max(1,alive),sp=np.array(sp),f=f)
def fit(a):
    p,st,delta=a;cs=[(1.5,1,5)] if st==0 else [(1.0,1,7),(3,2,6)];t=0
    for v0,sd,T in cs:
        q=roll(p,v0,T,delta,wig=st>0 and 1 or 0,noise=.1,seed=sd);t+=q['alive']*10-1.0*q['eff']
        if len(q['x']):t-=.6*min(2,np.abs(q['x'][:,1]).mean())+.25*min(3,np.abs(q['x'][:,0]).mean())
        if st:t+=max(-2,q['v']-v0)*2.5*q['alive']
    return -t/len(cs)
def train(st,secs,x0,sg,delta,out):
    import cma;from multiprocessing import Pool
    es=cma.CMAEvolutionStrategy(x0,sg,dict(popsize=28,verbose=-9,seed=5));t=time.time();g=0;best=1e9
    with Pool(2) as Q:
        while time.time()-t<secs:
            X=es.ask();F=Q.map(fit,[(x,st,delta) for x in X],2);es.tell(X,F);g+=1
            if min(F)<best:best=min(F);bx=X[int(np.argmin(F))];np.save(out,bx)
            if g%25==0:print(g,int(time.time()-t),'best',round(-best,2),'mid',round(-np.median(F),2),flush=True)
            if st==0 and -np.median(F)>9.7:break
    return bx
def report(p,delta):
    for v0 in (0,1,2,4):
        q=roll(p,v0,12,delta,noise=.1,seed=11);print(f"from {v0}: up {q['alive']*12:.1f} s, speed {q['v']:.2f}, one foot off the ice {q['lift']*100:.0f}%, sideways {q['x'][-1][0]:.1f} m, turned {q['x'][-1][1]*57:.0f}" if len(q['x']) else 'fell')
if __name__=='__main__':
    print('stance',round(COST,4),dict(zip(LJ,np.round(C0[IF],2))));q=roll(np.zeros(NP),1.5,6);print('no practice: up',round(q['alive']*6,1),'s')
    x=np.zeros(NP);p=train(0,70,x,.5,np.pi,'ice0.npy')
    for nm,dl in (('swizzle',0),('stride',np.pi)):
        print('==',nm);p1=train(1,85,p,.35,dl,f'ice_{nm}.npy');report(p1,dl)
