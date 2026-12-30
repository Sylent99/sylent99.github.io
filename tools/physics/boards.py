# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""The skateboard and the snakeboard, under the same jointed skater as the caster board and the skates (Beatrice, 29 Dec, 16:05: "Let's try to run simulation of all of them").
Wheels only: free to roll, gripping the ground by the same friction as everything else. The skateboard's trucks hang on pivots slanted 45 degrees, so leaning the deck is what turns them. The snakeboard's plates turn on
upright pins and take their wheels with them. x = ahead, y = left, the skater stands sideways. HOLD keeps the hips level and nothing else: no force pushes the skater anywhere, except on one foot (push), where a sideways one keeps it from falling off the side."""
import re,sys,numpy as np,mujoco as mj;from cast import cxml,Rx,Rz,sm
R0=.03;TOP=.133;TRK=110.;GRIPTAPE=2.;RS=.10;BASE=.43;TW=.52;SPR=18.;BOLTS=.215;BALL=.075   # grip tape holds a shoe sideways with up to 2 times what it presses, and never pulls up (Beatrice, 29 Dec, 19:01: "Put some griptape on that thang"). BOLTS: the front ones, from the middle of the board; BALL: the ball of the foot, ahead of the middle of the shoe
WID=dict(snake=(.33,-.33),skate=(.21,-.25),speed=(.20,-.20))
def board(kind):
    wheel=lambda n,y,z,x=0:f'<body name="wheel{n}" pos="{x} {y} {z}"><joint name="roll{n}" axis="0 1 0" damping=".0004"/><geom name="tyre{n}" type="ellipsoid" size="{R0} .018 {R0}" mass=".09" friction="1.1 .002 .0002" condim="4" contype="2" conaffinity="1" rgba=".95 .92 .85 1"/></body>'
    axle=lambda z:f'<geom type="capsule" fromto="0 -.08 {z} 0 .08 {z}" size=".008" mass=".25" contype="0" conaffinity="0" rgba=".7 .7 .75 1"/>'
    dz=-(TOP-R0)
    if kind=='snake':
        s=f'<body name="front" pos="0 0 {TOP}"><freejoint name="free"/><geom type="box" size=".30 .035 .010" pos="0 0 -.02" mass="1.0" contype="0" conaffinity="0" rgba=".48 .25 .63 1"/>'
        for n,x in zip('FB',WID[kind]):s+=f'<body name="plate{n}" pos="{x} 0 0"><joint name="steer{n}" axis="0 0 1" range="-1 1" damping=".15"/><geom type="ellipsoid" size=".135 .15 .010" pos="0 0 -.011" mass=".6" contype="0" conaffinity="0" rgba=".25 .13 .35 1"/><site name="grip{n}" pos="0 0 0"/>{axle(dz)}{wheel(n+"L",.09,dz)}{wheel(n+"R",-.09,dz)}</body>'
        return s+'</body>'
    s=f'<body name="front" pos="0 0 {TOP}"><freejoint name="free"/><geom name="deck" type="box" size=".30 .100 .006" pos="0 0 -.006" mass="1.3" friction="{GRIPTAPE} .02 .001" condim="4" contype="4" conaffinity="4" solref=".008 1" rgba=".10 .10 .11 1"/>'
    for a in (1,-1):s+=f'<geom type="box" size=".055 .085 .006" pos="{a*.345} 0 .010" euler="0 {-a*.35} 0" mass=".12" contype="0" conaffinity="0" rgba=".13 .13 .15 1"/>'
    for n,x in zip('FB',WID[kind]):s+=f'<site name="grip{n}" pos="{x} 0 0"/>'
    for n,a in (('F',1),('B',-1)):s+=f'<body name="truck{n}" pos="{a*.235} 0 {dz+.012}"><joint name="steer{n}" axis="{a*.7071:.4f} 0 .7071" range="-.6 .6" stiffness="{TRK}" damping="{TRK*.03:.2f}"/>{axle(-.012)}{wheel(n+"L",.088,-.012)}{wheel(n+"R",-.088,-.012)}</body>'
    return s+'</body>'
def speed(k=SPR,trail=.06,rake=.35):
    """The speedboard (Beatrice, 29 Dec, 17:10 and 18:58: "a skateboard with 2 wheels and it steers the front via a linkage", "Leaning the deck turns the wheel"). One fat wheel at each end, in a line, the deck slung between them.
    The front wheel turns about a line through its middle that meets the ground ahead of where the tyre touches (trail): lean the board and the ground turns the wheel into the lean, against a spring that pulls it straight.
    Nothing is geared together and nothing is copied: the shapes, sizes and the spring are ours. TW: how far it can turn"""
    ty=lambda n:f'<body name="wheel{n}" pos="0 0 0"><joint name="roll{n}" axis="0 1 0" damping=".002"/><geom name="tyre{n}" type="ellipsoid" size="{RS} .038 {RS}" mass="1.1" friction="1.1 .004 .0004" condim="4" contype="2" conaffinity="1" rgba=".12 .12 .13 1"/><geom type="cylinder" size=".045 .036" euler="1.5708 0 0" mass=".3" contype="0" conaffinity="0" rgba=".8 .62 .25 1"/></body>'
    z=RS-TOP;ax=(-np.sin(rake),np.cos(rake));off=RS*np.tan(rake)+0-trail   # the middle of the wheel sits this far ahead of the turning line, so that the trail comes out as asked
    s=f'<body name="front" pos="0 0 {TOP}"><freejoint name="free"/><geom name="deck" type="box" size=".30 .115 .008" pos="0 0 -.008" mass="2.6" friction="{GRIPTAPE} .02 .001" condim="4" contype="4" conaffinity="4" solref=".008 1" rgba=".10 .10 .11 1"/><geom type="box" size=".24 .07 .022" pos="0 0 -.038" mass="2.4" contype="0" conaffinity="0" rgba=".22 .22 .25 1"/>'
    for n,x in zip('FB',WID['speed']):s+=f'<site name="grip{n}" pos="{x} 0 0"/>'
    for y in (.075,-.075):s+=f'<geom type="capsule" fromto="-.29 {y} -.02 {-BASE} {y*.75} {z}" size=".009" mass=".2" contype="0" conaffinity="0" rgba=".8 .62 .25 1"/>'
    s+=f'<body name="axB" pos="{-BASE} 0 {z}">{ty("B")}</body><body name="forkF" pos="{BASE} 0 {z}"><joint name="steerF" pos="{-off} 0 0" axis="{ax[0]:.4f} 0 {ax[1]:.4f}" range="{-TW} {TW}" stiffness="{k}" damping="{k*.06:.2f}"/>'
    for y in (.06,-.06):s+=f'<geom type="capsule" fromto="{.29-BASE} {y*1.1} {-z-.02} 0 {y} 0" size=".009" mass=".15" contype="0" conaffinity="0" rgba=".8 .62 .25 1"/>'
    return s+ty("F")+'</body></body>'
def bxml(kind,shoe=False,strap=False):
    s=cxml();a=s.index('<body name="front"');b=s.index('<body name="pelvis"');s=s[:a]+(speed() if kind=='speed' else board(kind))+'\n  '+s[b:]
    if kind in('skate','speed') and not strap:   # shoes that stand on the deck by weight and grip, and on the ground. Not joined to the board (Beatrice, 29 Dec, 18:58: "attached to the foot, power is being transfered upward")
        for n in 'FB':
            i=s.index(f'<site name="sole{n}"');s=s[:i]+''.join(f'<geom name="shoe{n}{j}" type="sphere" size=".012" pos="{x} {y} -.058" mass=".001" friction="1.2 .01 .001" condim="4" contype="6" conaffinity="4" solref=".008 1"/>' for j,(x,y) in enumerate(((.035,-.16),(-.035,-.16),(.035,.05),(-.035,.05),(.035,-.125),(-.035,-.125),(.035,.015),(-.035,.015))))+s[i:]
        s=re.sub(r'<equality>.*?</equality>','',s,flags=re.S)
    return s
LJ=['hipX','hipY','hipZ','knee','ankX','ankY']
def Ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
class Rig:
    def __init__(s,kind,shoe=False,firm=1.,strap=False):   # shoe: standing to push, the front foot along the board with its ball on the bolts (Beatrice, 29 Dec, 19:01: "Ball foot on bolts")
        s.kind=kind;s.W=(BOLTS-BALL,WID[kind][1]) if shoe else WID[kind];m=s.m=mj.MjModel.from_xml_string(bxml(kind,shoe,strap));s.R=RS if kind=='speed' else R0;s.AI={m.actuator(i).name:i for i in range(m.nu)};s.II=[np.array([s.AI[j+n] for j in LJ]) for n in 'FB'];s.LQ=[np.array([m.joint(j+n).qposadr[0] for j in LJ]) for n in 'FB'];s.LD=[np.array([m.joint(j+n).dofadr[0] for j in LJ]) for n in 'FB'];s.JR=[np.array([m.joint(j+n).range for j in LJ]) for n in 'FB']
        s.P=m.joint('pel').qposadr[0];s.PV=m.joint('pel').dofadr[0];s.PEL=m.body('pelvis').id;s.CH=m.body('chest').id;s.SO=[m.site('sole'+n).id for n in 'FB'];s.GR=[m.site('grip'+n).id for n in 'FB'];s.WN=['F','B'] if kind=='speed' else ['FL','FR','BL','BR'];s.TY=[m.geom('tyre'+n).id for n in s.WN];s.WH=[m.body('wheel'+n).id for n in s.WN];s.RL=[m.joint('roll'+n) for n in s.WN];s.ST=[m.joint('steer'+n) for n in ('F' if kind=='speed' else 'FB')];s.BD=m.body('front').id
        m.site_pos[s.GR[0]][0]=s.W[0];m.opt.noslip_iterations=0 if strap else 4;s.SH=[g for g in range(m.ngeom) if m.geom(g).name.startswith('shoeB')];s.GND=m.geom('ground').id;s.MR=float(m.body_subtreemass[s.PEL]);s.M=float(m.body_mass.sum());s.KP=[m.actuator_gainprm[i,0].copy() for i in s.II];s.KD=[-m.actuator_biasprm[i,2].copy() for i in s.II];s.dk=mj.MjData(m);s.jp=np.zeros((3,m.nv));s.jr=np.zeros((3,m.nv));s.qt=np.zeros(4)
    def ik(s,i,R,pos,F,q0,it=3,again=False):
        m,dk=s.m,s.dk;dk.qpos[s.P:s.P+3]=0;mj.mju_mat2Quat(s.qt,R.flatten());dk.qpos[s.P+3:s.P+7]=s.qt;dk.qpos[s.LQ[i]]=q0
        for _ in range(it):
            mj.mj_kinematics(m,dk);mj.mj_comPos(m,dk);mj.mj_jacSite(m,dk,s.jp,s.jr,s.SO[i]);A=dk.site_xmat[s.SO[i]].reshape(3,3);e=np.concatenate([pos-dk.site_xpos[s.SO[i]],.5*sum(np.cross(A[:,c],F[:,c]) for c in range(3))]);J=np.vstack([s.jp[:,s.LD[i]],s.jr[:,s.LD[i]]])
            dk.qpos[s.LQ[i]]=np.clip(dk.qpos[s.LQ[i]]+np.clip(J.T@np.linalg.solve(J@J.T+2e-4*np.eye(6),e),-.35,.35),s.JR[i][:,0],s.JR[i][:,1])
        if not again and np.linalg.norm(pos-dk.site_xpos[s.SO[i]])>.06:return s.ik(i,R,pos,F,np.array([-.4,0,0,.7,-.2,0]),25,True)   # stuck the wrong way round: start over from a bent knee
        return dk.qpos[s.LQ[i]].copy()
    def place(s,h,lean,v0,ft=0.,op=0.):   # ft: the front foot turned along the board. op: the hips opened toward the way it rolls
        m=s.m;mj.mju_mat2Quat(s.qt,Rz(ft).flatten());m.site_quat[s.GR[0]]=s.qt;m.site_sameframe[s.GR[0]]=0;d=mj.MjData(m);d.qpos[:]=m.qpos0;q=[np.array([-.6,0,0,1.,-.4,0]) for _ in 'FB'];cy=0.
        for _ in range(3):
            for i in (0,1):q[i]=s.ik(i,Rz(op)@Rx(lean),np.array([s.W[i]-(.12 if op else 0),cy,-h]),Rz(ft) if i==0 else np.eye(3),q[i],40);d.qpos[s.LQ[i]]=q[i]
            mj.mju_mat2Quat(s.qt,(Rz(op)@Rx(lean)).flatten());d.qpos[s.P+3:s.P+7]=s.qt;d.qpos[s.P:s.P+3]=0;mj.mj_forward(m,d);cy=d.subtree_com[s.PEL][1]
        s.cy=cy;d.qpos[s.P:s.P+3]=[.12 if op else 0,-cy,TOP+h];d.qpos[:3]=[0,0,TOP+.0005];d.qvel[0]=d.qvel[s.PV]=v0
        for r in s.RL:d.qvel[r.dofadr[0]]=v0/s.R
        mj.mj_forward(m,d);return d,q
def ride(rig,brain,v0=1.,T=10,h=.74,lean=.22,rec=None,hold=(900.,110.),dt=.012,ft=0.,op=0.):
    """brain(t,state) says, in the board's own frame: hips across (m), each foot's turn and tip, how the shoulders wind. The joints follow; the ground decides what comes of it."""
    s=rig;m=s.m;d,q=s.place(h,lean,v0,ft,op);
    if op:q[1]=s.ik(1,Rz(op)@Rx(lean),np.array([-.30,-.21,-h-.03]),Rz(ft),np.array([-.4,0,0,.7,-.2,0]),60);d.qpos[s.LQ[1]]=q[1];mj.mj_forward(m,d)   # starts with one foot already off the board
    n=int(T/dt);o={a:[] for a in('v','motor','hold','F','steer','yaw','hip','y','px','tq','vx','pz','edge','air','slip')};g6=np.zeros(6);ql=[q[0].copy(),q[1].copy()]
    for k in range(n):
        t=k*dt;B=d.xmat[s.BD].reshape(3,3);psi=np.arctan2(B[1,0],B[0,0]);H=Rz(psi);mj.mj_subtreeVel(m,d);V=H.T@d.subtree_linvel[s.PEL];bc0=.5*(d.site_xpos[s.GR[0]]+d.site_xpos[s.GR[1]]);off=(H.T@(d.subtree_com[s.PEL]-bc0))[1];c=brain(t,dict(v=V[0],psi=psi,d=d,H=H,off=off,px=(H.T@(d.xpos[s.PEL]-bc0))[0],hx=(H.T@(d.subtree_com[s.PEL]-bc0))[0],hv=V[0]-(H.T@d.cvel[s.BD][3:])[0],offv=V[1]-(H.T@d.cvel[s.BD][3:])[1],om=d.cvel[s.BD][2]));ctr=np.zeros(m.nu);Rp=H@Rz(c.get('open',0.))@Rx(c.get('lean',lean));bc=d.site_xpos[s.GR[0]]*.5+d.site_xpos[s.GR[1]]*.5;h_=c.get('h',h)
        if c.get('tilt') is not None:Rp=Ry(-c['tilt'])@Rp   # the whole body leaning back against the way it travels
        w=c.get('w',(.5,.5));cr=H.T@(d.subtree_com[s.PEL]-d.xpos[s.PEL])
        for i in (0,1):
            p=c['foot'][i] if c.get('foot') and c['foot'][i] is not None else np.array([s.W[i],0,0]);pos=H@np.array([p[0]-c.get('ahead',0.),p[1]-c.get('hip',0.)+(s.cy if c.get('lean') is None else cr[1]),p[2]-h_])
            q[i]=s.ik(i,Rp,pos,H@Rx(c.get('deck',0.) if i==0 else 0.)@Rz(c['turn'][i])@Rx(c['tip'][i])@(np.eye(3) if not c.get('heel') or i==0 else Rx(c['heel'])),q[i],3);f=np.array([0,0,-s.MR*9.81*w[i]])+(H@c['shove'] if c.get('shove') is not None and i==1 else 0);ctr[s.II[i]]=q[i]+np.clip(s.KD[i]/s.KP[i]*(q[i]-ql[i])/dt,-.5,.5)+np.clip((s.jp[:,s.LD[i]].T@f)/s.KP[i],-.7,.7);ql[i]=q[i].copy()
        tw=c.get('twist',0.);ctr[s.AI['waistX']]=c.get('back',.10);ctr[s.AI['waistZ']]=tw+c.get('face',.3);ctr[s.AI['shXF']]=-.35-c.get('arm',0);ctr[s.AI['shXB']]=-.35-c.get('arm',0);ctr[s.AI['shYF']]=-.75+c.get('tuck',0);ctr[s.AI['shYB']]=.75-c.get('tuck',0);ctr[s.AI['elbF']]=ctr[s.AI['elbB']]=-.5;ctr[s.AI['neck']]=-.15
        d.ctrl[:]=ctr
        if m.neq>1:d.eq_active[1]=1 if c.get('on',True) else 0
        mo=ho=tm=0.;F=np.zeros((3,2));up_=0
        for _ in range(6):
            R=d.xmat[s.PEL].reshape(3,3);E=Rp@R.T;ax=.5*np.array([E[2,1]-E[1,2],E[0,2]-E[2,0],E[1,0]-E[0,1]]);om=d.cvel[s.PEL][:3].copy();tq=hold[0]*ax-hold[1]*om;tq[2]=np.clip(tq[2]*c.get('yawhold',.0),-60,60);d.xfrc_applied[s.PEL][3:]=tq;d.xfrc_applied[s.PEL][:3]=0;tm+=np.hypot(tq[0],tq[1])/6
            if c.get('side'):   # on one foot: sideways only
                e=(H.T@(d.subtree_com[s.PEL]-bc))[1]-c['side'][0];lv=(H.T@d.subtree_linvel[s.PEL])[1];sf=float(np.clip(-3000*e-500*lv,-400,400));d.xfrc_applied[s.PEL][:3]=H@np.array([0,sf,0]);ho+=max(0,sf*lv)*.002
            if c.get('drive') is not None:d.qfrc_applied[s.RL[-1].dofadr[0]]=float(np.clip(c['drive'],-25,25))   # a motor in the back wheel
            mj.mj_step(m,d);mo+=np.maximum(0,d.actuator_force*d.actuator_velocity).sum()*.002;ho+=max(0,tq@om)*.002
            for cc in range(d.ncon):
                C=d.contact[cc];gg=max(C.geom1,C.geom2);
                if s.GND not in(C.geom1,C.geom2):continue
                up_+=gg in s.TY
                j=(0 if s.TY.index(gg)<len(s.TY)//2 else 1) if gg in s.TY else 2 if gg in s.SH else None
                if j is None:continue
                mj.mj_contactForce(m,d,cc,g6);fr=C.frame.reshape(3,3);f3=(fr[0]*g6[0]+fr[1]*g6[1]+fr[2]*g6[2])*(1 if gg==C.geom2 else -1);F[j]+=-f3[:2]/6
        if rec is not None:rec.append((d.xpos.copy(),d.xquat.copy()))
        o['v'].append(V[0]);o['motor'].append(mo);o['hold'].append(ho);o['F'].append(F);o['steer'].append([float(d.qpos[j.qposadr[0]]) for j in s.ST]);o['yaw'].append(psi);o['tq'].append(tm);o['air'].append(up_==0);o['slip'].append(float(np.linalg.norm((d.site_xpos[s.SO[0]]-d.site_xpos[s.GR[0]])[:2])));o['edge'].append(abs(float(np.arcsin(np.clip(d.xmat[s.BD][7],-1,1)))));o['vx'].append(float(d.subtree_linvel[s.PEL][0]));o['pz'].append(float(d.xpos[s.PEL][2]));o['px'].append((H.T@(d.xpos[s.PEL]-bc0))[0]);o['hip'].append((H.T@(d.subtree_com[s.PEL]-bc))[1]);o['y'].append(d.subtree_com[s.PEL][1])
        if not np.isfinite(V[0]) or d.xpos[s.CH][2]<.7 or d.xmat[s.BD][8]<.5 or abs(V[0])>25:break
    r={a:np.array(b) for a,b in o.items()};r['up']=len(o['v'])/n;return r
def rep(name,r,M,a=60,dt=.012):
    v=r['v']
    if len(v)<a+80:print(name.ljust(40),'fell after',round(len(v)*dt,1),'s');return
    g=.5*M*(v[-60:].mean()**2-v[a:a+40].mean()**2);w=r['motor'][a:].sum()+r['hold'][a:].sum();print(f"{name.ljust(40)} up {r['up']*100:.0f}% {v[a:a+40].mean():.2f} -> {v[-60:].mean():.2f} m/s | {100*g/max(w,1):.0f}% of the work into speed ({w:.0f} J, hold {r['hold'][a:].sum():.0f}) | wheels turn {np.degrees(np.abs(r['steer'][a:]).max(0)).round()} | hips across {np.ptp(r['hip'][a:])*50:.0f} cm each way | heading {np.degrees(r['yaw'][-1]):.0f} | all wheels off the ground {100*r['air'][a:].mean():.0f}% | front foot crept {r['slip'][-1]*100:.0f} cm")
STILL=lambda t,s:dict(turn=(0,0),tip=(0,0))
flick=lambda p,k=3:float(np.clip(k*np.sin(p),-1,1))
def snake(hz=1.1,gap=.13,P=.5,hip=.12,twist=.6,ph=0.,C=(4.672,8.731,2.634,2.492),TM=1.):
    st=dict(f=0.,b=0.)
    def br(t,s):
        w=2*np.pi*hz;on=sm((t-.4)/.4);b=on*P*flick(w*(t-.4)+ph);f=on*P*flick(w*(t-.4-gap)+ph) if t>.4 else 0.;st['f']+=(f-st['f'])*.22;st['b']+=(b-st['b'])*.22;f,b=st['f'],st['b'];k=.6/P
        # turn + = left here; the same rule as in the game: hips and shoulders follow the feet
        return dict(turn=(f,b),tip=(0,0),hip=hip*np.tanh((C[2]*f+C[3]*b)*k/.13),twist=twist*np.tanh((C[0]*f+C[1]*b)*k/TM))
    return br
def carve(hz=.72,A=.16,hip=.05,hp=0.,twist=.5,tp=0.,kp=2.6,kd=.45,steer=0.):
    """side to side, as in Beatrice's clips (1.3 to 1.4 s for one whole swing). The feet tip the deck; balance: lean the deck toward the side you are falling to, and the trucks steer the board back under you"""
    def br(t,s):
        on=sm((t-.5)/.8);u=2*np.pi*hz*(t-.5);tip=on*A*np.sin(u)+steer-float(np.clip(kp*s['off']+kd*s['offv'],-.3,.3));h_=on*hip*np.sin(u+hp)
        return dict(turn=(0,0),tip=(tip,tip),hip=h_,twist=on*twist*np.sin(u+tp))
    return br
def pusher(every=1.1,F=170.,reach=.26,back=-.20,share=.5,T=99,lean=.30,hh=.70,ah=.13,cx=.20,kx=1.5,kv=.35,bend=.62,op=1.15,ft=1.35,kp=2.,kd=.4):
    """Beatrice's push: weight on the front foot, which points along the board; the other lands beside it, shoves straight back, leaves off the toe. The shoe grips every way, so it can point forward (a blade only grips across itself: that is why the T-push has to be turned)"""
    st=dict(x=-.3,z=0.,ph='air',t0=0.,fold=0.)
    def br(t,s):
        v=max(0,s['v']);a=t-st['t0'];TA=max(.35,every-(reach-back)/max(.6,v));shove=None;w=(1.,0.);heel=0.
        if st['ph']=='air':
            u=min(1,a/TA);x=back+(reach-back)*sm(u/.92)+(-v*.06*sm((u-.85)/.15));z=-TOP+.012+.13*np.sin(np.pi*min(1,u))**.7;st['x']=x
            if u>=1 and t<T:st.update(ph='down',t0=t)
        else:
            st['x']-=v*.012;x=st['x'];z=-TOP;u=(reach-x)/(reach-back);w=(1-share,share);shove=np.array([-F*sm(u/.15)*(1-sm((u-.85)/.15)),0,0]);heel=.55*sm((u-.55)/.45);z+=.05*heel
            if x<=back or a>1.2:st.update(ph='air',t0=t)
        f=1. if st['ph']=='down' else .35;st['fold']+=(f-st['fold'])*.06;fo=st['fold'];tip=-float(np.clip(kp*(s['off']+.02)+kd*s['offv'],-.2,.2))
        return dict(turn=(ft,ft),tip=(0,0),deck=tip,foot=(None,np.array([x,-.21,z])),on=False,open=op,lean=lean,h=.80-(.80-hh)*fo,ahead=ah-float(np.clip(kx*(s['hx']-cx)+kv*s['hv'],-.22,.22)),side=(-.02,),w=w,shove=shove,heel=heel,back=.10+bend*fo,face=0.,arm=.5*fo,tuck=.35)
    return br
def lunge(every=1.1,F=260.,reach=.26,back=-.36,share=.7,lean=.28,tall=.80,hh=.58,ah=.10,cx=.08,dx=.16,kx=2.,kv=.3,bend=.5,knee=.24,op=1.15,ft=1.35,kp=2.,kd=.4):
    """The push as a lunge (Beatrice, 29 Dec, 16:51: "It's like climbing a ladder but the ground is the wrung"): she stands up between pushes, the knee comes up, the foot steps down ahead onto the ground, the weight goes onto it,
    and she climbs past it: she sinks over the front knee (hh, dx) and the foot stays down until the back leg is long, well behind the tail (back), and leaves off the toe.
    In her own clip the hips stay behind the front foot; asked to go right over it, the skater pitches over the front truck"""
    st=dict(x=-.3,ph='air',t0=0.,f=0.)
    def br(t,s):
        v=max(0,s['v']);a=t-st['t0'];TA=max(.42,every-(reach-back)/max(.6,v));shove=None;w=(1.,0.);heel=0.;goal=0.
        if st['ph']=='air':
            u=min(1,a/TA);x=back+(reach-back)*sm(u/.88)-v*.05*sm((u-.85)/.15);z=-TOP+.012+(.10*(1-sm(u/.4))+knee*np.sin(np.pi*sm(u))**1.2)*(1-sm((u-.8)/.2)*.9);st['x']=x;heel=.9*(1-sm(u/.45));goal=.30*sm((u-.6)/.4)   # sinks a little to meet the ground
            if u>=1:st.update(ph='down',t0=t)
        else:
            st['x']-=v*.012;x=st['x'];z=-TOP;u=float(np.clip((reach-x)/(reach-back),0,1));w=(1-share*sm(u/.2)*(1-.6*sm((u-.6)/.4)),share*sm(u/.2)*(1-.6*sm((u-.6)/.4)));shove=np.array([-F*sm(u/.15)*(1-sm((u-.88)/.12)),0,0]);heel=.95*sm((u-.4)/.6);z+=.085*heel;goal=.30+.70*sm(u/.9)
            if x<=back or a>1.2:st.update(ph='air',t0=t)
        st['f']+=(goal-st['f'])*(.10 if goal>st['f'] else .055);f=st['f'];tip=-float(np.clip(kp*(s['off']+.02)+kd*s['offv'],-.2,.2));c=cx+dx*f
        return dict(turn=(ft,ft),tip=(0,0),deck=tip,foot=(None,np.array([x,-.21,z])),on=False,open=op,lean=lean,h=tall-(tall-hh)*f,ahead=ah+dx*f-float(np.clip(kx*(s['hx']-c)+kv*s['hv'],-.3,.3)),side=(-.02,),w=w,shove=shove,heel=heel,back=.05+bend*f,face=0.,arm=.55*f,tuck=.35)
    return br
def grip(rig,mu):
    """how hard the wheels hold the ground (the same number sideways whether they roll or skid)"""
    m=rig.m;m.geom_friction[m.geom('ground').id][0]=mu
    for g in rig.TY:m.geom_friction[g][0]=mu
def slide(t0=1.2,turn=.30,hold=.7,out=.35,yaw=1.45,lead=.12,off=.45,tilt=.4,dip=.10,pop=.05,wind=.5,k=1.6,kd=.12,shift=0.,side=1,carve=.10,front=.08,rear=.06):
    """A powerslide. The shoulders wind one way (wind), the legs go light (dip, then pop) and the hips throw the board across; the feet go ahead of the body (off, in m) and the whole body leans back against the skid (tilt),
    as far as the wheels drag: that is what keeps you from going over them. A board can't be turned across by the body alone, the body would just turn the other way; the ground has to help: carve into it (carve), then weight
    on the front foot (front, m), so its wheels drag more than the back ones and the tail comes round; weight on the back foot (rear) brings it home.
    The hips come round two thirds of the way. They get up to 60 Nm of help with that (yawhold): left to itself the skater jumped the board round and tipped it onto its edge. Then the board comes back round and rolls on. lead: how long before the board turns the feet start going ahead"""
    st=dict(y=0.)
    def br(t,s):
        a=t-t0;on=sm(a/turn)*(1-sm((a-turn-hold)/out));lean_=sm((a+lead)/(turn+lead))*(1-sm((a-turn-hold+shift)/out));Y=side*yaw*on;psi=s['psi'];o_=off*lean_
        u=(a+.18)/.18;light=dip*sm(u)*(1-sm(a/(turn*.7)))-pop*np.sin(np.pi*np.clip(a/(turn*.9),0,1))
        e=(Y-psi+np.pi)%(2*np.pi)-np.pi;cmd=float(np.clip(k*e-kd*s['om'],-.9,.9));w=wind*side*(sm((a+.3)/.3)*(1-sm((a+.02)/.2)))-.55*side*on
        fw=front*sm((a+.25)/.25)*(1-sm((a-turn)/.25))-rear*sm((a-turn-hold+.1)/.15)*(1-sm((a-turn-hold-out)/.3));tp=-side*carve*sm((a+.5)/.2)*(1-sm(a/.15))-float(np.clip(1.5*s['off']+.3*s['offv'],-.15,.15))*(1-lean_)*(1 if a<-.5 or a>turn+hold+out else 0)
        hy=float(np.clip(.65*Y-psi,-1.1,1.1))*(1 if a>-.3 else 0)
        return dict(open=hy,yawhold=.3 if a>-.3 else 0.,turn=(cmd,cmd),tip=(tp,tp),hip=o_*np.sin(psi),ahead=-o_*np.cos(psi)+fw,tilt=tilt*lean_,h=.74-light-.05*lean_,twist=w,arm=.2*lean_)
    return br
def surf(v=4.,hz=.25,A=.16,kp=0.,kd=0.,hip=.95,steer=0.,squat=.70,body=1.,hip0=.045):
    """the speedboard: a motor keeps the speed, the feet lean the deck. What steers it is where the hips go (hip): over to a side, and she turns that way. Ankles alone, or banking the back (body), hardly do.
    Balance on two wheels is steering: falling to one side the board leans, the front wheel turns that way and comes back under you. It does that by itself: she stays up with no balancing at all (kp and kd 0)"""
    def br(t,s):
        on=sm((t-1.5)/1.);want=on*A*np.sin(2*np.pi*hz*(t-1.5))+steer*on;tip=want-float(np.clip(kp*s['off']+kd*s['offv'],-.35,.35))
        return dict(turn=(0,0),tip=(tip,tip),h=squat,hip=hip0-hip*want,lean=.22+body*want,drive=6*(v-s['v']),arm=.1)
    return br
if __name__=='__main__':
    for k in ('snake','skate'):
        r=Rig(k);print(k,'skater',round(r.MR,1),'kg, all',round(r.M,1));rep('  standing still on it, rolling',ride(r,STILL,2.,5),r.M)
    r=Rig('snake')
    for s in (1,-1):
        for t in (1,-1):rep(f'  snake: hips {s:+d} shoulders {t:+d}',ride(r,snake(hip=.12*s,twist=.6*t),1.,8),r.M)
