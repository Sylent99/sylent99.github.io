# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""Skating by placing the feet. The skater decides where each foot goes and which way it points; the joints follow; the ice decides what comes of it.
One leg's beat, u from 0 to 1, read off Beatrice's video: set down under the body, glide on it bent, turn it out and push it out to the side until nearly straight, lift, bring it back in next to the other. The other leg is half a beat behind."""
import sys,time,re,numpy as np,mujoco as mj;import iceenv as E;from ice import ixml
def stronger(s):
    # same limits on strength, quicker to answer
    def f(q):
        k=float(q[2])*2.6;return f'{q[1]}gainprm="{k:.0f}" biasprm="0 -{k:.0f} -{2.0*k**.5*.9:.1f}"'
    return re.sub(r'(<general name="(?:hip|knee|ank|waist)[^>]*?)gainprm="([\d.]+)" biasprm="[^"]*"',f,s).replace('forcerange="-200 200"','forcerange="-280 280"').replace('forcerange="-180 180"','forcerange="-240 240"')
m=mj.MjModel.from_xml_string(stronger(ixml()));AI,JQ,IF,IB,SG,C0,Q0=E.AI,E.JQ,E.IF,E.IB,E.SG,E.C0,E.Q0;WX,WY,WZ=E.WX,E.WY,E.WZ
PEL,CH,P=E.PEL,E.CH,E.P;BG=[m.geom('blade'+n).id for n in 'FB'];ST=[m.site('sole'+n).id for n in 'FB'];LQ=[JQ[IF],JQ[IB]];LD=[np.array([m.joint(j+n).dofadr[0] for j in E.LJ]) for n in 'FB'];PV=m.joint('pel').dofadr[0]
JR=[np.array([m.joint(j+n).range for j in E.LJ]) for n in 'FB'];JR[0]=JR[0].copy()
SIDE=[1,-1]   # which way is outward for each leg (its left foot is at +x: it faces -y)
dk=mj.MjData(m);dk.qpos[:]=Q0;jp=np.zeros((3,m.nv));jr=np.zeros((3,m.nv));qt=np.zeros(4)
def rot(yaw,roll,lean):
    cy,sy,cr,sr,cl,sl=np.cos(yaw),np.sin(yaw),np.cos(roll),np.sin(roll),np.cos(lean),np.sin(lean)
    return np.array([[cy,-sy,0],[sy,cy,0],[0,0,1]])@np.array([[cr,0,sr],[0,1,0],[-sr,0,cr]])@np.array([[1,0,0],[0,cl,-sl],[0,sl,cl]])
def ik(i,R,pos,yaw,q0,it=2):
    """joint angles that put foot i at pos from the pelvis (level frame), pointing yaw, flat, with the pelvis turned R"""
    dk.qpos[P:P+3]=0;mj.mju_mat2Quat(qt,R.flatten());dk.qpos[P+3:P+7]=qt;dk.qpos[LQ[i]]=q0;F=rot(yaw,0,0)
    for _ in range(it):
        mj.mj_kinematics(m,dk);mj.mj_comPos(m,dk);mj.mj_jacSite(m,dk,jp,jr,ST[i]);A=dk.site_xmat[ST[i]].reshape(3,3)
        e=np.concatenate([pos-dk.site_xpos[ST[i]],.5*(np.cross(A[:,0],F[:,0])+np.cross(A[:,1],F[:,1])+np.cross(A[:,2],F[:,2]))]);J=np.vstack([jp[:,LD[i]],jr[:,LD[i]]])
        dq=J.T@np.linalg.solve(J@J.T+2e-4*np.eye(6),e);dk.qpos[LQ[i]]=np.clip(dk.qpos[LQ[i]]+np.clip(dq,-.35,.35),JR[i][:,0],JR[i][:,1])
    return dk.qpos[LQ[i]].copy()
#        name    start  scale
PAR=[('T',1.1,.12),('p0',.05,.05),('kv',.30,.12),('xp',.42,.08),('t0',.10,.08),('tp',.60,.15),('h',.86,.03),('lift',.07,.02),('lean',.30,.12),('c0',.0,.03),('c1',.40,.15),('c2',.13,.05),
 ('pst',.28,.06),('end',.60,.03),('roll',.05,.06),('wr',.5,.5),('wrv',.1,.1),('wp',.5,.5),('wpv',.1,.1),('arm',.5,.2),('ky',.4,.3),('kyw',.1,.1),('kx',.2,.3),('back',.05,.05),('wtw',.1,.1),('pw',.03,.03),('go',.35,.15),('ramp',.8,.25),('ph0',0,.08),('tk',1.3,.3),('aim',.9,.3),('vt',9.,1.),('ease',.5,.15)]
X0=np.array([p[1] for p in PAR]);SC=np.array([p[2] for p in PAR]);NAME=[p[0] for p in PAR];N=len(PAR)
# the feet's timing to each other, counted off the video picture by picture: a full beat 1.03 s, each foot in the air .34, both down .17 at every change, the same left and right
# easy = the pose it already knows, asked = what Beatrice asked for (29 Dec, 02:55): lean forward, really squat, the pushing foot more across. EASE goes from 0 to 1 during practice
EASY=dict(T=(1.0,1.06),lean=(.12,.45),p0=(.02,.12),h=(.76,.88),xp=(.34,.55),tp=(.40,.85),t0=(0,.3),lift=(.055,.12),end=(.655,.68),pst=(.15,.40),go=(.1,.8),ramp=(.3,1.4),ph0=(-.2,.2),tk=(.6,2.2),back=(0,.10))
ASKED=dict(EASY,lean=(.62,.85),p0=(.0,.09),h=(.66,.72),xp=(.46,.64),tp=(.85,1.15),t0=(.05,.35),back=(.10,.38))
EASE=[1.]
def limits():
    e=EASE[0];return [(k,EASY[k][0]+(ASKED[k][0]-EASY[k][0])*e,EASY[k][1]+(ASKED[k][1]-EASY[k][1])*e) for k in EASY]
HS=.90;LS=.12;sm=lambda x:(lambda t:t*t*(3-2*t))(min(1,max(0,x)))
def ride(z,v0=2.,T=8,noise=0,seed=0,rec=None,hold=None):
    g=dict(zip(NAME,X0+SC*np.asarray(z)));
    # what the video shows and it may not drop: knees bent, a wide push with the toes out, a real lift
    for a,lo,hi in limits():g[a]=min(hi,max(lo,g[a]))
    h0=g['h'];d=mj.MjData(m);d.qpos[:]=Q0;r=np.random.RandomState(seed);d.qvel[:3]=[noise*r.randn(),-v0+noise*r.randn(),0];d.ctrl[:]=C0;mj.mj_forward(m,d)
    n=int(T*62.5);ph=g['ph0'];yl=0;hold=g['go'] if hold is None else hold;q=[Q0[LQ[0]].copy(),Q0[LQ[1]].copy()];o=dict(gap=[],hf=[],sp=[],yaw=[],x=[],one=[],out=[],st=[],eff=0,top=[]);alive=n;g6=np.zeros(6);xt=[.09,.09];xs=[.09,.09];cw=0;pc=None
    uo=[0,0];wb=cl=0;turn=[.4,.4];reach=[g['xp'],g['xp']]
    for k in range(n):
        t=k/62.5;R=d.xmat[PEL].reshape(3,3);psi=np.arctan2(-R[0,1],R[1,1]);psi=yl+(psi-yl+np.pi)%(2*np.pi)-np.pi;yr=(psi-yl)*62.5 if k else 0;yl=psi   # heading: 0 = along -y
        ex=np.array([np.cos(psi),np.sin(psi),0]);ey=np.array([-np.sin(psi),np.cos(psi),0]);ez=np.array([0,0,1.])   # ex: to its left; ey: behind it
        H=np.stack([ex,ey,ez],1);com=d.subtree_com[PEL].copy();pel=d.xpos[PEL].copy();cv=np.zeros(3) if pc is None else (com-pc)*62.5;pc=com
        feet=[d.site_xpos[s].copy() for s in ST];on=min(1,max(0,(t-hold)/g['ramp']));sq=sm(t/.7);lean=LS+(g['lean']-LS)*sq;cr=H.T@(com-pel)
        if t>hold:ph=(ph+1/62.5/g['T'])%1
        us=[ph%1,(ph+.5)%1]
        # which foot carries it, and how the body moves against that foot
        fv=[np.zeros(3),np.zeros(3)]
        for i in (0,1):mj.mj_objectVelocity(m,d,mj.mjtObj.mjOBJ_SITE,ST[i],g6,0);fv[i]=g6[3:].copy()
        main=0 if us[0]<.5 else 1;rel=H.T@(com-feet[main]);rv=H.T@(cv-fv[main]);lat,fore=rel[0],-rel[1];vl,vf=rv[0],-rv[1]
        tau=np.zeros(m.nu);wl=H.T@d.cvel[PEL][:3]
        roll_now=np.arcsin(np.clip(-R[2,0],-1,1));lean_now=np.arcsin(np.clip(R[2,1],-1,1))
        # how the whole body tips and turns, not just the hips (moving a leg kicks the hips the other way)
        mj.mj_subtreeVel(m,d);am=H.T@d.subtree_angmom[PEL]/11.;ch=d.xmat[CH].reshape(3,3);lb=.6*np.arcsin(np.clip(ch[2,1],-1,1))+.4*lean_now;wb=.5*wb+.5*am[0];cl=.7*cl+.3*np.clip(g['c0']+g['c1']*(lb-lean)+g['c2']*wb,-.3,.3)
        # the riding foot turns out while it is still on the ice, and pushes; the other foot plants meanwhile and becomes the riding foot; only then does this one lift (Beatrice, 29 Dec).
        # How far round: a blade only slides along itself, so the faster you roll the less it can turn before it brakes, and the quicker the leg goes out and back the more. tp is the most
        tpush=(g['end']-g['pst'])*g['T'];ahead=-(H.T@cv)[1]
        # it eases off once it's rolling as fast as it wants to (vt): a shorter push, the same rhythm
        easy=min(1,max(g['ease'],1-(ahead-g['vt'])*.8))
        for i in (0,1):
            if g['pst']<=us[i]<g['pst']+.06:reach[i]=xt[i]+(g['xp']-xt[i])*easy
            if g['pst']<=us[i]<g['pst']+.06:turn[i]=min(g['tp'],max(.3,g['tk']*np.arctan2((reach[i]-xt[i])/tpush*1.5,max(.1,ahead-g['back']/tpush))))
        ctr=C0.copy()
        for i in (0,1):
            s=SIDE[i];u=us[i];pstart,end=g['pst'],g['end']
            if u<uo[i]:   # set down: under the body, and further out if it is falling that way
                pass
            # outward distance of the foot from the middle of the body
            land=np.clip(g['p0']+g['kv']*max(-1,min(1,s*vl))+g['kx']*s*lat*.0,-.12,.40)
            if u<.04:xt[i]=land
            if u<pstart:x=xt[i]+.0*u;yaw=g['t0'];lift=0
            elif u<end:a=sm((u-pstart)/(end-pstart));x=xt[i]+(reach[i]-xt[i])*a;yaw=g['t0']+(turn[i]-g['t0'])*sm((u-pstart)/(end-pstart)*1.6);lift=0
            else:a=(u-end)/(1-end);x=reach[i]+(land-reach[i])*sm(a*1.15);yaw=turn[i]+(g['t0']-turn[i])*sm(a);lift=g['lift']*np.sin(np.pi*min(1,a))**.7
            x=.10+(x-.10)*on;yaw*=on;lift*=on;swing=lift>.004
            # fore and aft the blade slides freely and can't push, so the only way to stop tipping is to slide the feet to the side it tips toward
            yf=-cl+cr[1]+(g['back']*on*(sm((u-pstart)/(end-pstart)) if u<end else 1-sm((u-end)/(1-end)*1.15)) if u>pstart else 0)
            # carrying: hold the body up level from this foot. in the air: go where it's wanted, whatever the body is doing
            Rd=rot(0,0,0)
            if swing:Rw=H.T@R;zf=(feet[1-i][2]-pel[2])+lift
            else:Rw=rot(0,(-s*g['roll'] if u<.5 else 0)*on+0,min(lb,lean+.5));zf=-(HS+(h0-HS)*sq)+(.0 if u<pstart else -g['pw']*on*sm((u-pstart)/(end-pstart)))
            pos=np.array([s*x+cr[0]*1.,yf,zf]);
            Lm=.995
            q[i]=ik(i,Rw,pos,s*yaw-(np.clip(g['aim']*psi+.1*yr,-.7,.7) if swing else 0),q[i]);ctr[IF if i==0 else IB]=q[i];uo[i]=u
            if u<.55:   # turning: the hip of the carrying leg brings the body back to straight ahead
                j=(IF if i==0 else IB)[2];ctr[j]+=np.clip(g['ky']*psi+g['kyw']*yr,-.4,.4)
        ctr[WX]=.05+np.clip(-g['wp']*(lb-lean)-g['wpv']*wb,-.4,.4)
        ctr[AI['neck']]=-np.clip(.75*np.arcsin(np.clip(ch[2,1],-1,1)),-.4,1.0);ctr[WY]=np.clip(g['wr']*(-roll_now)*1.-g['wrv']*wl[1],-.5,.5);sw=on*np.sin(2*np.pi*(ph-.42))
        ctr[WZ]=g['wtw']*sw;ctr[AI['shXF']]=-.3+.5*g['arm']*sw;ctr[AI['shXB']]=-.3-.5*g['arm']*sw;ctr[AI['shYF']]=-.35-g['arm']*max(0,-sw);ctr[AI['shYB']]=.35+g['arm']*max(0,sw)
        d.ctrl[:]=ctr;mj.mj_step(m,d,4)
        if rec is not None:rec.append((d.xpos.copy(),d.xquat.copy()))
        hh=d.xpos[CH][2];up=d.xmat[CH][8]
        if not np.isfinite(hh) or hh<.62 or up<.12 or abs(psi)>1.2:alive=k;break
        L=[0,0]
        for c in range(d.ncon):
            q2=max(d.contact[c].geom1,d.contact[c].geom2)
            if q2 in BG:mj.mj_contactForce(m,d,c,g6);L[BG.index(q2)]+=abs(g6[0])
        tot=L[0]+L[1];o['one'].append(max(L)/tot if tot>50 else 0);st=int(L[1]>L[0]);o['st'].append(st);a=H.T@d.geom_xmat[BG[1-st]].reshape(3,3)[:,2];o['out'].append(abs(a[0])/max(1e-6,np.hypot(a[0],a[1])))
        o['gap'].append(abs(H.T[0]@(feet[0]-feet[1])));o['hf'].append([d.geom_xpos[b][2]-abs(d.geom_xmat[b][8])*m.geom_size[b][1]-.006 for b in BG]);o['sp'].append(-d.qvel[PV+1]);o['yaw'].append(psi);o['x'].append(d.qpos[P]);o['eff']+=np.sum(d.actuator_force**2)*1e-6;o['top'].append(up)
    q3={a:np.array(b) for a,b in o.items()};q3['alive']=alive/n;q3['T']=g['T'];return q3
def glides(q):
    r=q['one']>.85;n=0;b=[]
    for i,x in enumerate(r):
        if x and n and q['st'][i]==q['st'][i-1]:n+=1
        else:
            if n>6:b.append(n)
            n=1 if x else 0
    if n>6:b.append(n)
    return np.mean(b)/62.5 if b else 0
def timing(q):
    # how the feet really came down, against the video: air .34 s, both down .17 s, and the lifted foot coming in close. 0 = the same
    h=q['hf']>.006;n=len(h);k0=80
    if n<k0+70:return .6,.4
    both=(~h[:,0]&~h[:,1])[k0:];S=np.zeros(n-k0,int);S[h[k0:,0]]=1;S[h[k0:,1]]=2;runs=[];a=0
    for i in range(1,len(S)+1):
        if i==len(S) or S[i]!=S[a]:runs.append((S[a],(i-a)/62.5,a+k0));a=i
    e=[];gp=[]
    for w,t,a in runs[1:-1]:
        if t<.04:e.append(.25);continue
        e.append(min(.3,abs(t-(.17 if w==0 else .34))))
        if w:gp.append(q['gap'][a:a+int(t*62.5)].min())
    air=[sum(1 for w,_,_ in runs if w==i) for i in (1,2)];return (np.mean(e) if e else .3)+.05*abs(air[0]-air[1]),(np.mean(gp) if gp else .5)
def fit2(a):
    # the same skater from several starts: stay up, right timing, feet close, get faster
    p,cs,EASE[0]=a;t=0
    for c in cs:
        q=ride(p,c[0],c[2],.1,c[1]);k=q['alive'];t+=12*k
        if len(q['sp'])>30:
            e,gp=timing(q);L=lifting(q);t+=k*(14*(.3-e)+6*(.5-max(.16,gp))+1.5*min(4,q['sp'][-60:].mean()-.7*c[0])+6*min(.8,np.percentile(q['out'],85))+1.5*L[0]+1.5*L[1])-1.2*np.abs(q['yaw']).mean()-.3*min(4,np.abs(q['x']).mean())-1.5*q['eff']/len(q['sp'])
    return -t/len(cs)+.001*float(np.sum(np.asarray(p)**2))
FRESH=len(sys.argv)>3   # new rides every round, so that it can't learn a few by heart
def lifting(q):
    # both feet: share of the time clear of the ice, and how high, the worse of the two
    h=q['hf'];return min(1,min((h[:,0]>.01).mean(),(h[:,1]>.01).mean())/.33),min(1,min(np.percentile(h[:,0],92),np.percentile(h[:,1],92))/.05)
def fit(a):
    p,cs=a;t=0
    for c in cs:
        v0,sd,T=c[:3];q=ride(p,v0,T,.1,sd,hold=c[3] if len(c)>3 else None);k=q['alive'];t+=10*k
        if len(q['sp'])>30:t+=k*(2*min(5,q['sp'][-80:].mean()-.6*v0)+4*min(.4,glides(q))+3*min(.5,q['out'].mean())+(lambda L:2.5*L[0]+2.5*L[1])(lifting(q))-3*abs(q['st'].mean()-.5))-1.2*np.abs(q['yaw']).mean()-.2*min(4,np.abs(q['x']).mean())-1.5*q['eff']/len(q['sp'])
    return -t/len(cs)-0+.004*float(np.sum(np.asarray(p)**2))
def show(p,V=(0,1.5,3),n=12):
    for v0 in V:
        q=[ride(p,v0,12,.1,s) for s in range(50,50+n)];ok=[x for x in q if x['alive']==1];b=max(q,key=lambda x:x['alive'])
        print(f"from {v0}: {len(ok)}/{n} up 12 s (mean {np.mean([x['alive'] for x in q])*12:.1f}); speed {b['sp'][-60:].mean():.1f}, one leg {np.mean(b['one']>.85)*100:.0f}%, {glides(b):.2f} s a glide, free foot out up to {np.degrees(np.arcsin(np.percentile(b['out'],90))):.0f} deg, turned {b['yaw'][-1]*57:.0f}, {2/b['T']:.1f} strides/s",flush=True)
if __name__=='__main__':
    import cma;from multiprocessing import Pool
    x=np.load(sys.argv[2]) if len(sys.argv)>2 else np.zeros(N);x=np.concatenate([x,np.zeros(N-len(x))])
    def inside(x):
        x=x.copy()
        for i,n in enumerate(NAME):
            for a,lo,hi in limits():
                if a==n:x[i]=(np.clip(X0[i]+SC[i]*x[i],lo+.1*(hi-lo),hi-.1*(hi-lo))-X0[i])/SC[i]
        return x
    with Pool(2) as Q:
        for cs,secs,sg,ease in eval(sys.argv[1]):
            EASE[0]=ease
            x=inside(x);es=cma.CMAEvolutionStrategy(x,sg,dict(popsize=20,verbose=-9,seed=4));t=time.time();g=0;best=1e9;h=[]
            while time.time()-t<secs:
                X=es.ask();cn=[(c[0],c[1]+100*g if FRESH else c[1],c[2]) for c in cs];F=Q.map(fit2,[(v,cn,ease) for v in X],1);es.tell(X,F);g+=1
                if min(F)<best:best=min(F);x=X[int(np.argmin(F))]
                if g%15==0:h.append(f'{-best:.1f}/{-np.median(F):.1f}')
            x=es.mean if FRESH else x if len(cs)<2 else es.mean if fit2((es.mean,cs,ease))<best+.5 else x;np.save('feet.npy',x);print(ease,g,'rounds',' '.join(h),flush=True)
    show(x)
