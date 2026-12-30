# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""Skating set by hand, nothing learnt (Beatrice, 29 Dec, 03:38: "push sideways and back and the ride foot straight", "measure eficiency", "try one foot strides", "try less self-learning").
The push goes straight across the pushing foot's own blade: seen from the body, out by cos(turn) and back by sin(turn). All of it then goes into the body and none into sliding.
A blade only slides along itself, so while the skater rolls at v the leg goes out at v*sin(turn), no quicker and no slower. The turn is chosen so that the leg gets to its full reach in the time of a push:
nearly across when slow, less when fast. The riding foot stays straight and under the body. Each leg carries its share of the weight.
HOLD steadies the skater: a turning force on the hips keeps it upright, a sideways one keeps it over its line. Never forward or up, and what work it puts in is counted with the legs'."""
import sys,numpy as np,mujoco as mj;import feet as FE;from feet import m,AI,JQ,IF,IB,C0,Q0,WX,WY,WZ,PEL,CH,P,PV,BG,ST,LQ,LD,SIDE,rot,ik,sm
MASS=float(m.body_subtreemass[0]);W=MASS*9.81;KP=[np.array([m.actuator_gainprm[a][0] for a in x]) for x in (IF,IB)];HOLD=(900.,110.,3000.,500.)
STYLE=dict(h=.72,lean=.50,back=.18,  # hips over the ice; forward lean of the hips, and of the back on top of it
 ride=.03,near=.14,                  # the riding foot, and where the pushing foot starts from, off the middle
 D=.50,most=1.15,push=300.,share=.8, # reach of a push (m), the most a foot turns (rad), how hard it pushes (N), how much weight the pushing foot takes
 tp=.50,tr=.36,tl=.10,lift=.09,felt=120.,plant=.0,
 rise=0.,  # how much taller she stands between strides than in them (Beatrice, 29 Dec, 16:51: a lunge, "like climbing a ladder")
 t=False,open=.45,heel=.15,vmax=9.,Dt=.36,ts=.26,once=False,second=1.05) # once: a T-push to get going, then the other foot nearly across (second), then the ordinary stride. Landing the second one right across too, as it did, braked her from .9 to .2 m/s: "the ice skater gets stuck on the t-pushes after the first 1" (Beatrice, 29 Dec, 18:58). ts: seconds to step into the T # t: the T-push. open: how far the hips open toward the pushing foot. heel: how far behind the riding foot it plants. vmax: rolling faster than this, don't push      # seconds: pushing, coming back in the air, settling next to the riding foot before it goes again
def skate(one=False,v0=1.5,T=10,rec=None,**k):
    g=dict(STYLE,**k);d=mj.MjData(m);d.qpos[:]=Q0;d.qvel[PV+1]=-v0;d.ctrl[:]=C0;mj.mj_forward(m,d);q=[Q0[LQ[0]].copy(),Q0[LQ[1]].copy()];g6=np.zeros(6);n=int(T*62.5);dt=1/62.5
    o={a:[] for a in('sp','load','force','skid','motor','brake','hold','sf','turn','yaw','across')}
    # each foot: what it is doing (ride, push, air, wait), since when, how far out, which way turned
    st=['ride','ride'];s0=[0.,0.];ext=[0.,0.];turn=[0.,0.];at=[g['near'],g['near']];pushes=0;tw=1. if g['t'] else 0.;late=False;Tf=[False,False];oh=[0.,0.]
    beat=g['tp']+g['tr']+g['tl']
    for k_ in range(n):
        t=k_*dt;on=sm(t/.8);mj.mj_subtreeVel(m,d);v=-d.subtree_linvel[PEL][1];R=d.xmat[PEL].reshape(3,3);psi=np.arctan2(-R[0,1],R[1,1]);opn_=tw*g['open']*sm((t-.3)/.5)+(g['open']*(oh[0]-oh[1]));H=rot(psi-opn_,0,0);cr=H.T@(d.subtree_com[PEL]-d.xpos[PEL]);ctr=C0.copy()
        # the T-push only works slowly: past vmax it opens out into the ordinary stride
        if g['t'] and v>g['vmax'] and st[0]=='air':late=True
        T_=g['t'] and not late;oh=[oh[i]+((1. if st[i] in('set','pushT') else 0.)-oh[i])*.13 for i in (0,1)];oo=g['open']*(oh[0]-oh[1]);tw+=((1. if T_ else 0.)-tw)*.16
        # who does what
        for i in (0,1):
            j=1-i;a=t-s0[i]
            if st[i]=='set' and a>=g['ts']+(.12 if pushes==1 else 0):st[i]='pushT';s0[i]=t;ext[i]=0.;a=0.
            elif st[i]=='pushT' and ext[i]>=g['Dt']:st[i]='air';s0[i]=t;a=0.
            if st[i]=='push' and (ext[i]>=g['Dt'] if T_ else a>=g['tp']):st[i]='air';s0[i]=t
            elif st[i]=='air' and a>=g['tr'] and a>0:st[i]='ride';s0[i]=t;ext[i]=0;Tf[i]=False
            elif st[i]=='ride' and t>=(.6 if g['once'] else .9):
                go=(i==0 and st[1]=='ride' and (T_ or a>=g['tl'])) if one else ((st[j]=='ride' and i==pushes%2 and a>=0) or (st[j]=='air' and t-s0[j]>=g['tr']-g['over'])) if 'over' in g else (st[j]=='ride' and i==pushes%2 and (not o['load'] or o['load'][-1][j]>g['felt']))   # the riding foot is planted and carrying before the other one pushes (Beatrice, 29 Dec, 03:55)
                if go and g['once'] and pushes<1:st[i]='set';s0[i]=t;pushes+=1;turn[i]=np.pi/2;Tf[i]=True;at[i]=g['ride'];ext[i]=0.;continue
                if go:st[i]='push';s0[i]=t;pushes+=1;turn[i]=float(np.arcsin(min(np.sin(g['second'] if g['once'] and pushes==2 else g['most']),g['D']/(g['tp']*.82)/max(.2,v+.15)))) if not T_ else np.pi/2
        sink=max([sm((t-s0[i])/g['tp']/.75) if st[i]=='push' else 1. if st[i]=='pushT' else 0. for i in (0,1)]);low=o['low'][-1] if o.setdefault('low',[]) else 1.;low+=(sink-low)*(.16 if sink>low else .09);o['low'].append(low)
        for i in (0,1):
            s=SIDE[i];a=t-s0[i];j=1-i;yaw=0.;b=0.;z=-(.90+(g['h']+g['rise']*(1-low)-.90)*on);f=np.zeros(3);near=(g['near']*(1-tw)+.05*tw if g['t'] else g['near']) if (one and i==0) or t<.9 else g['ride']
            if one and i==1:near=g['near']+(g['ride']-g['near'])*sm((t-.5)/.5)
            at[i]+=(near-at[i])*.15;mine=.5
            if st[i]=='push':
                u=a/g['tp'];yaw=turn[i]*sm(u/.22) if not T_ else turn[i]
                if T_:ext[i]+=max(.25,v)*dt;u=min(.8,.10+a/.12*.2) if ext[i]<g['Dt']*.85 else .93
                elif u>.14:ext[i]=min(g['D']*1.15,ext[i]+max(.25,v)*np.sin(turn[i])*dt)
                nn=np.array([s*np.cos(turn[i]),np.sin(turn[i]),0]);f=f+g['push']*sm((u-.10)/.2)*(1-sm((u-.86)/.14))*nn;mine=g['share']+(1-g['share'])*(1-sm(u/.2))*(0 if one else 1)*0;mine*=1-sm((u-.9)/.1)
            elif st[i]=='set':     # step in behind the other heel, turned across, and land at the speed of the ice
                T0=g['ts']+(.12 if pushes==1 else 0);u=a/T0;L_=.25*T0*max(0,v);yaw=np.pi/2*sm(u/.7);z+=.07*np.sin(np.pi*min(1,u))**.6;mine=0.
                e_T=(g['heel']-L_)*sm(u/.75) if u<.75 else g['heel']-L_+max(0,v)*(a-.75*T0)
            elif st[i]=='pushT':
                ext[i]+=max(.25,v)*dt;yaw=np.pi/2;e_T=g['heel']+ext[i];mine=g['share'];f=f+g['push']*sm(a/.06)*(1 if ext[i]<g['Dt']*.88 else .3)*np.array([0,1.,0])
            elif st[i]=='air':
                u=a/g['tr'];kk=1-sm(u*1.08);yaw=turn[i]*kk;z+=g['lift']*np.sin(np.pi*min(1,u))**.5;mine=0.;ext_=ext[i]*kk
            if not one and st[i]=='ride' and st[j]=='push':z-=g['plant']   # stand on it
            if st[j] in('air','set'):mine=1.
            if st[j]=='pushT':mine=1-g['share']
            if st[j]=='push':uj=(t-s0[j])/g['tp'];mine=1-g['share']*(1-sm((uj-.9)/.1))
            if one and st[0]=='ride' and t>.9:mine=.15 if i==0 else .85
            e=ext[i]*(1-sm(a/g['tr']*1.08)) if st[i]=='air' else ext[i]
            if tw>.01 and i==0 and t>.45:
                yaw=yaw*(1-tw)+tw*np.pi/2*sm((t-.45)/.4)
                if st[i]=='air' and T_:   # swung forward past the heel, then back at the speed of the ice, so that it lands standing still on it
                    ua=a/g['tr'];L_=.25*g['tr']*v;e=ext[i]+(-L_-ext[i])*sm(ua/.75) if ua<.75 else -L_+v*(a-.75*g['tr'])
            
            if Tf[i]:e=0. if st[i]!='air' else (g['heel']+ext[i])*(1-sm(a/g['tr']*1.08))
            x=at[i]+e*np.cos(turn[i])+(.03*sm(a/.2) if st[i]=='set' else .03 if st[i]=='pushT' else 0);b=(e_T if st[i] in('set','pushT') else e*np.sin(turn[i]))+(tw*g['heel']*sm((t-.45)/.4) if i==0 else 0)
            if g['t'] and i==0 and .45<t<.9:z+=.05*np.sin(np.pi*(t-.45)/.45)
            opn=tw*g['open']*sm((t-.3)/.5)+oo;
            q[i]=ik(i,rot(opn,0,g['lean']*on),np.array([s*x+cr[0],b+cr[1]-.01,z]),s*yaw-psi+opn,q[i],3);f[2]-=W*mine;ctr[IF if i==0 else IB]=q[i]+np.clip((FE.jp[:,LD[i]].T@f)/KP[i],-.7,.7)
        # arms: opposite to the pushing leg, eased
        tgt=0.
        for i in (0,1):
            if st[i] in('push','pushT'):tgt=SIDE[i]
        sw=o['across'][-1][2] if o['across'] else 0.;sw+=(tgt-sw)*.10;A=.5
        ctr[WX]=.05+g['back']*on;ctr[AI['neck']]=-.45*on;ctr[WZ]=-.10*sw;ctr[AI['shXF']]=-.3+A*sw;ctr[AI['shXB']]=-.3-A*sw;ctr[AI['shYF']]=-.3-.6*max(0,-sw);ctr[AI['shYB']]=.3+.6*max(0,sw)
        d.ctrl[:]=ctr;row=np.zeros(4);S2=[0.,0.];F=np.zeros((2,2));L=[0.,0.];p0=[d.geom_xpos[b_].copy()-d.subtree_com[PEL] for b_ in BG]
        for sub in range(4):
            R=d.xmat[PEL].reshape(3,3);E=rot(opn_,0,g['lean']*on)@R.T;ax=.5*np.array([E[2,1]-E[1,2],E[0,2]-E[2,0],E[1,0]-E[0,1]]);om=d.cvel[PEL][:3].copy();tq=HOLD[0]*ax-HOLD[1]*om;lv=d.qvel[PV];sf=float(np.clip(-HOLD[2]*d.subtree_com[PEL][0]-HOLD[3]*lv,-400,400))
            d.xfrc_applied[PEL][3:]=tq;d.xfrc_applied[PEL][0]=sf;mj.mj_step(m,d);row[0]+=np.maximum(0,d.actuator_force*d.actuator_velocity).sum()*.004;row[2]+=(max(0,tq@om)+max(0,sf*lv))*.004;row[3]+=abs(sf)/4
            for c in range(d.ncon):
                C=d.contact[c];gg=max(C.geom1,C.geom2)
                if gg in BG:
                    jx=BG.index(gg);mj.mj_contactForce(m,d,c,g6);fr=C.frame.reshape(3,3);f3=(fr[0]*g6[0]+fr[1]*g6[1]+fr[2]*g6[2])*(1 if gg==C.geom2 else -1);L[jx]+=abs(g6[0])/4;F[jx]+=-f3[:2]/4
                    vel=np.zeros(6);mj.mj_objectVelocity(m,d,mj.mjtObj.mjOBJ_GEOM,gg,vel,0);ac=d.geom_xmat[gg].reshape(3,3)[:,2][:2];ac=ac/max(1e-6,np.hypot(*ac));nx=np.array([-ac[1],ac[0]]);S2[jx]+=abs((f3[:2]@nx)*(vel[3:5]@nx))*.004;row[1]+=max(0,f3[1])*max(0,v)*.004
        if rec is not None:rec.append((d.xpos.copy(),d.xquat.copy()))
        # of the pushing foot's movement seen from the body, how much was across its blade, how much along it
        ac_al=[0.,0.]
        for i in (0,1):
            if st[i]=='push' and L[i]>30:
                mv=(d.geom_xpos[BG[i]]-d.subtree_com[PEL]-p0[i])[:2];ac=d.geom_xmat[BG[i]].reshape(3,3)[:,2][:2];ac=ac/max(1e-6,np.hypot(*ac));ac_al=[abs(mv@np.array([-ac[1],ac[0]])),abs(mv@ac)]
        o['sp'].append(v);o['load'].append(L);o['force'].append(F);o['skid'].append(S2);o['motor'].append(row[0]);o['brake'].append(row[1]);o['hold'].append(row[2]);o['sf'].append(row[3]);o['turn'].append([turn[i] if st[i] in('push','pushT') else 0 for i in (0,1)]);o['yaw'].append(psi);o['across'].append(ac_al+[sw])
        if not np.isfinite(d.qpos[2]) or d.xpos[CH][2]<.5:break
    r={a:np.array(b) for a,b in o.items()};r['up']=len(o['sp'])/n;r['beat']=beat;return r
def report(r,skip=56):
    s=r['sp'];gain=.5*MASS*(s[-20:].mean()**2-s[skip]**2);work=r['motor'][skip:].sum()+r['hold'][skip:].sum();a=r['across'][skip:].sum(0)
    return dict(up=round(r['up'],2),speed=f"{s[skip]:.2f}->{s[-20:].mean():.2f}",gained=round(float(gain)),work=round(float(work)),efficiency=round(float(100*gain/max(1,work))),skid=[round(float(v)) for v in r['skid'][skip:].sum(0)],brake=round(float(r['brake'][skip:].sum())),across=round(float(100*a[0]/max(1e-9,a[0]+a[1]))),hold=round(float(r['hold'][skip:].sum())),sideN=round(float(r['sf'][skip:].mean())),turn=round(float(np.degrees(r['turn'][skip:].max()))))
if __name__=='__main__':
    for one in (True,False):
        print('one foot' if one else 'both feet')
        for p in (150,300,450):
            for tp in (.30,.40):print('  push',p,'tp',tp,report(skate(one,push=float(p),tp=tp)))
