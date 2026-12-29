# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""The caster board by the same principle as the skates, set by hand (Beatrice, 29 Dec, 03:52: "rather than a blade, it's a rotating disc that grips the surface, the slip is in the bearing", "try making that ramp be more of an "s" curve").
A wheel rolls along itself and holds across, like a blade. It hangs on a free swivel, so it always turns to where it is dragged: swing an end from side to side while rolling and its wheel draws an S.
The S is the ramp. While an end moves out, the foot shoves it out against a wheel that is turned out too, and the ground answers in and forward; at the edge of the S it all swaps.
What the rider sets: where each foot goes from side to side, how hard it shoves, and the tip of each deck. The tip is what lets a free swivel hold a sideways shove: sin(tip) = sin(30) sin(wheel turn) + cos(30) shove / weight.
x = ahead, y = left. The rider stands sideways. HOLD as on the skates: upright, over the line, never forward or up, and its work is counted."""
import re,sys,numpy as np,mujoco as mj;from model import xml;from scipy.optimize import least_squares
def cxml(plate=30.,trail=.05,stiff=2.6,swdamp=.03,down=.042,back=.021):
    s=xml(plate=plate,trail=trail,swdamp=swdamp,down=down,back=back).replace('impratio="5"','impratio="30"').replace('timestep=".0025"','timestep=".002"')
    def f(q):k=float(q[2])*stiff;return f'{q[1]}gainprm="{k:.0f}" biasprm="0 -{k:.0f} -{2.0*k**.5:.1f}"'
    s=re.sub(r'(<general name="(?:hip|knee|ank|waist)[^>]*?)gainprm="([\d.]+)" biasprm="[^"]*"',f,s)
    return s.replace('forcerange="-200 200"','forcerange="-280 280"').replace('forcerange="-180 180"','forcerange="-240 240"')
def build(plate=30.,trail=.05,stiff=4.,swdamp=.03,down=.06,back=.038,firm=1.):   # sizes picked by what rolls best, not taken from anybody's board. firm: how much firmer the front leg holds
    global m,LJ,AI,II,LQ,LD,JR,P,PV,PEL,CH,SO,GR,TY,WH,SWV,RL,KP,KD,MR,M,HOLD,R0,PL,dk,jp,jr,qt
    PL=np.radians(plate)
    m=mj.MjModel.from_xml_string(cxml(plate,trail,stiff,swdamp,down,back));LJ=['hipX','hipY','hipZ','knee','ankX','ankY'];AI={m.actuator(i).name:i for i in range(m.nu)};II=[np.array([AI[j+n] for j in LJ]) for n in 'FB'];LQ=[np.array([m.joint(j+n).qposadr[0] for j in LJ]) for n in 'FB'];LD=[np.array([m.joint(j+n).dofadr[0] for j in LJ]) for n in 'FB'];JR=[np.array([m.joint(j+n).range for j in LJ]) for n in 'FB']
    P=m.joint('pel').qposadr[0];PV=m.joint('pel').dofadr[0];PEL=m.body('pelvis').id;CH=m.body('chest').id;SO=[m.site('sole'+n).id for n in 'FB'];GR=[m.site('grip'+n).id for n in 'FB'];TY=[m.geom('tyre'+n).id for n in 'FB'];WH=[m.body('wheel'+n).id for n in 'FB'];SWV=[m.joint('swivel'+n) for n in 'FB'];RL=[m.joint('roll'+n) for n in 'FB']
    for j_ in LJ:
        a_=m.actuator(j_+'F').id;m.actuator_gainprm[a_,0]*=firm;m.actuator_biasprm[a_,1]*=firm;m.actuator_biasprm[a_,2]*=firm**.5
    KP=[m.actuator_gainprm[i,0].copy() for i in II];KD=[-m.actuator_biasprm[i,2].copy() for i in II];MR=float(m.body_subtreemass[PEL]);M=float(m.body_mass.sum());HOLD=(900.,110.,400.,250.);R0=.036
    dk=mj.MjData(m);jp=np.zeros((3,m.nv));jr=np.zeros((3,m.nv));qt=np.zeros(4)
build()
sm=lambda x:(lambda t:t*t*(3-2*t))(min(1,max(0,x)))
def Rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def Rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ik(i,R,pos,F,q0,it=3):
    dk.qpos[P:P+3]=0;mj.mju_mat2Quat(qt,R.flatten());dk.qpos[P+3:P+7]=qt;dk.qpos[LQ[i]]=q0
    for _ in range(it):
        mj.mj_kinematics(m,dk);mj.mj_comPos(m,dk);mj.mj_jacSite(m,dk,jp,jr,SO[i]);A=dk.site_xmat[SO[i]].reshape(3,3);e=np.concatenate([pos-dk.site_xpos[SO[i]],.5*sum(np.cross(A[:,c],F[:,c]) for c in range(3))]);J=np.vstack([jp[:,LD[i]],jr[:,LD[i]]])
        dk.qpos[LQ[i]]=np.clip(dk.qpos[LQ[i]]+np.clip(J.T@np.linalg.solve(J@J.T+2e-4*np.eye(6),e),-.35,.35),JR[i][:,0],JR[i][:,1])
    return dk.qpos[LQ[i]].copy()
STYLE=dict(h=.74,lean=.22,back=.10,hz=1.5,back_m=.09,front_m=-.03,shove=110.,front_shove=.5,phase=0.,arms=0.,tipk=1.,most_tip=.6)
def place(g):
    d=mj.MjData(m);d.qpos[:]=m.qpos0;q=[np.array([-.6,0,0,1.,-.4,0]) for _ in 'FB'];
    for i in (0,1):q[i]=ik(i,Rx(g['lean']),np.array([.24*(1 if i==0 else -1),.0,-g['h']]),np.eye(3),q[i],40);d.qpos[LQ[i]]=q[i]
    d.qpos[P+3:P+7]=0;mj.mju_mat2Quat(qt,Rx(g['lean']).flatten());d.qpos[P+3:P+7]=qt;mj.mj_forward(m,d);cy=d.subtree_com[PEL][1]-d.xpos[PEL][1]
    for i in (0,1):q[i]=ik(i,Rx(g['lean']),np.array([.24*(1 if i==0 else -1),cy,-g['h']]),np.eye(3),q[i],40);d.qpos[LQ[i]]=q[i]
    d.qpos[P:P+3]=[0,-cy,0];mj.mj_forward(m,d);z=min(d.xpos[w][2] for w in WH)-R0;d.qpos[2]-=z;mj.mj_forward(m,d);d.qpos[P+2]=d.site_xpos[GR[0]][2]+g['h'];return d,q
def ride(v0=1.5,T=10,rec=None,free=False,**k):
    g=dict(STYLE,**k);d,q=place(g);d.qvel[0]=d.qvel[PV]=v0
    for r in RL:d.qvel[r.dofadr[0]]=v0/R0
    mj.mj_forward(m,d);dt=.012;n=int(T/dt);o={a:[] for a in('v','motor','skid','hold','sf','F','Y','tip','sw','across','tw')};g6=np.zeros(6);w=2*np.pi*g['hz'];ds=[0.,0.];sway=0.;vy=[0.,0.];yl=None;ql=[q[0].copy(),q[1].copy()]
    A=[g['front_m'],g['back_m']]
    for k_ in range(n):
        t=k_*dt;on=0. if free else sm((t-.5)/.8);ph=w*max(0,t-.5);ctr=np.zeros(m.nu);com=d.subtree_com[PEL].copy();pel=d.xpos[PEL].copy();mj.mj_subtreeVel(m,d);v=d.subtree_linvel[PEL][0]
        yy=[d.site_xpos[b][1] for b in GR];
        if yl is not None:vy=[.5*vy[i]+.5*(yy[i]-yl[i])/dt for i in (0,1)]
        yl=yy
        Y=[on*a*np.sin(ph) for a in A];psi=np.arctan2(Y[0]-Y[1],.48);tips=[];Fs=[]
        for i in (0,1):
            s=1 if i==0 else -1;out=on*np.clip(vy[i]/(w*max(.02,abs(A[i]))*.7),-1,1);   # shove the way this end is really moving, eased at the edges of the S
            S=g['shove']*(g['front_shove'] if i==0 else 1)*out   # shove: the foot on the ground, + = to the left
            sd=float(d.qpos[SWV[i].qposadr[0]]);ds[i]+=(sd-ds[i])*.5
            N=.5*MR*9.81;sp=np.sin(PL)*np.sin(ds[i])-np.cos(PL)*S/N*g['tipk']   # tip to the left that lets the swivel hold it (the ground answers with -S)
            tip=float(np.arcsin(np.clip(sp,-g['most_tip'],g['most_tip'])))*(0 if free else 1);tips.append(tip);Fs.append(S)
            yaw=psi*np.cos(0);pos=np.array([s*.24*np.cos(psi)+0*com[0],Y[i]-pel[1],0.]);pos[0]+=com[0]*0+(d.xpos[1][0]+d.xpos[m.body('back').id][0])/2-pel[0];pos[2]=-g['h'];pos[0]=s*.24*np.cos(psi)-.0
            q[i]=ik(i,Rx(g['lean']),pos,Rz(yaw)@Rx(-tip),q[i],3);f=np.array([0,S,-N]);ctr[II[i]]=q[i]+np.clip(KD[i]/KP[i]*(q[i]-ql[i])/dt,-.4,.4)+np.clip((jp[:,LD[i]].T@f)/KP[i],-.6,.6);ql[i]=q[i].copy()
        tw=on*np.cos(ph)*g['arms'];ctr[AI['waistX']]=g['back'];ctr[AI['waistZ']]=.35*tw+.35;ctr[AI['shXF']]=-.35;ctr[AI['shXB']]=-.35;ctr[AI['shYF']]=-.75-.3*tw;ctr[AI['shYB']]=.75-.3*tw;ctr[AI['elbF']]=ctr[AI['elbB']]=-.5
        if 'neck' in AI:ctr[AI['neck']]=-.15
        d.ctrl[:]=ctr;row=np.zeros(4);acr=[0.,0.];F=np.zeros((2,2))
        for _ in range(6):
            R=d.xmat[PEL].reshape(3,3);E=Rx(g['lean'])@R.T;ax=.5*np.array([E[2,1]-E[1,2],E[0,2]-E[2,0],E[1,0]-E[0,1]]);om=d.cvel[PEL][:3].copy();tq=HOLD[0]*ax-HOLD[1]*om;c=d.subtree_com[PEL];lv=d.qvel[PV+1];sf=float(np.clip(-HOLD[2]*c[1]-HOLD[3]*lv,-300,300));d.xfrc_applied[PEL][3:]=tq;d.xfrc_applied[PEL][1]=sf
            pr=[d.xpos[b][:2]-d.subtree_com[PEL][:2] for b in WH];mj.mj_step(m,d);row[0]+=np.maximum(0,d.actuator_force*d.actuator_velocity).sum()*.002;row[2]+=(max(0,tq@om)+max(0,sf*lv))*.002;row[3]+=abs(sf)/6
            for c_ in range(d.ncon):
                C=d.contact[c_];gg=max(C.geom1,C.geom2)
                if gg in TY:
                    j=TY.index(gg);mj.mj_contactForce(m,d,c_,g6);fr=C.frame.reshape(3,3);f3=(fr[0]*g6[0]+fr[1]*g6[1]+fr[2]*g6[2])*(1 if gg==C.geom2 else -1);F[j]+=-f3[:2]/6;axl=d.geom_xmat[gg].reshape(3,3)[:,1][:2];axl=axl/max(1e-6,np.hypot(*axl));vel=np.zeros(6);mj.mj_objectVelocity(m,d,mj.mjtObj.mjOBJ_BODY,WH[j],vel,0);row[1]+=abs((f3[:2]@axl)*(vel[3:5]@axl))*.002
                    mv=(d.xpos[WH[j]][:2]-d.subtree_com[PEL][:2])-pr[j];acr[0]+=abs(mv@axl);acr[1]+=abs(mv@np.array([axl[1],-axl[0]]))
        if rec is not None:rec.append((d.xpos.copy(),d.xquat.copy()))
        o['v'].append(v);o['motor'].append(row[0]);o['skid'].append(row[1]);o['hold'].append(row[2]);o['sf'].append(row[3]);o['F'].append(F);o['Y'].append([d.site_xpos[b][1] for b in GR]);o['tip'].append(tips);o['sw'].append(list(ds));o['across'].append(acr)
        if not np.isfinite(v) or d.xpos[CH][2]<.7 or d.xmat[1][8]<.5 or abs(v)>30:break
    r={a:np.array(b) for a,b in o.items() if b};r['up']=len(o['v'])/n;return r
def rep(name,r,a=110,sec=5.):
    v=r['v'];e=min(len(v),a+int(sec/.012))
    if e<a+60:print(name,'fell after',round(len(v)*.012,1),'s');return 0
    gain=.5*M*(v[e-50:e].mean()**2-v[a:a+50].mean()**2);w=r['motor'][a:e].sum()+r['hold'][a:e].sum();ac=r['across'][a:e].sum(0);Y=r['Y'][a:e]
    print(f"{name:44s} up {r['up']*100:.0f}% {v[a:a+50].mean():.2f}->{v[e-50:e].mean():.2f} m/s, speed {gain:.0f} of {w:.0f} J = {100*gain/w:.0f}%, skid {r['skid'][a:e].sum():.0f} J, across {100*ac[0]/(ac.sum()+1e-9):.0f}%, swing F {np.ptp(Y[:,0])*50:.0f} B {np.ptp(Y[:,1])*50:.0f} cm, tips {np.degrees(np.abs(r['tip'][a:e]).max(0)).round()}, wheels {np.degrees(np.abs(r['sw'][a:e]).max(0)).round()}, hold {r['sf'][a:e].mean():.0f} N");return gain/w
if __name__=='__main__':
    rep('standing still on it, rolling',ride(free=True))
    for s in (110.,0.,-110.):rep(f'shove {s:.0f}',ride(shove=s))
