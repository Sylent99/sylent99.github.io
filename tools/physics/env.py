# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import mujoco as mj,numpy as np
from scipy.optimize import least_squares
from model import xml
m=mj.MjModel.from_xml_string(xml());NU=m.nu;AN=[m.actuator(i).name for i in range(NU)];AI={n:i for i,n in enumerate(AN)}
JQ=np.array([m.joint(n).qposadr[0] for n in AN]);G=9.81
def stance():
    d=mj.MjData(m);P=m.joint('pel').qposadr[0];L=[JQ[AI[j+n]] for n in 'FB' for j in ('hipX','hipY','hipZ','knee','ankX','ankY')]
    d.qpos[:]=m.qpos0
    for n in 'FB':
        d.qpos[JQ[AI['shX'+n]]]=-.35;d.qpos[JQ[AI['shY'+n]]]=-.75 if n=='F' else .75;d.qpos[JQ[AI['elb'+n]]]=-.5
    d.qpos[JQ[AI['waistX']]]=.25
    def f(v):
        d.qpos[P:P+3]=v[:3];d.qpos[L]=v[3:];mj.mj_forward(m,d);e=[]
        for n in 'FB':
            e+=list((d.site('sole'+n).xpos-d.site('grip'+n).xpos)*10);R=d.site('sole'+n).xmat.reshape(3,3);e+=[R[2,0]*5,R[2,1]*5,R[1,0]*5]
        c=d.subtree_com[m.body('pelvis').id];return np.array(e+[c[0]*4,c[1]*10,(v[2]-.80)*3]+list(.02*(v[3:]-np.tile([-.5,0,0,.8,-.3,0],2))))
    v0=np.concatenate([[0,.05,.82],np.tile([-.5,0,0,.8,-.3,0],2)]);v0[4]=-.2;v0[10]=.2
    r=least_squares(f,v0);f(r.x);return d.qpos.copy(),r
Q0,_r=stance()
# settle the height so the wheels just touch
C0=Q0[JQ].copy()
OUT=[('ankXF',1),('ankXB',1),('hips',1),('waistX',1),('waistZ',1),('hipZ',1),('knees',1)]   # what the rider moves
def spread(o):
    c=C0.copy();c[AI['ankXF']]+=o[0];c[AI['ankXB']]+=o[1]
    for n in 'FB':c[AI['hipX'+n]]+=o[2]-.5*o[6];c[AI['knee'+n]]+=o[6];c[AI['ankX'+n]]+=-.5*o[6]
    c[AI['waistX']]+=o[3];c[AI['waistZ']]+=o[4];c[AI['hipZF']]+=o[5];c[AI['hipZB']]+=o[5];return c
NF=6;NO=len(OUT);NP=NF*NO+2*NO+1+NO
S_FB=np.array([1.,.4,.15,.25,.08,.5]);
def unpack(p):
    K=p[:NF*NO].reshape(NO,NF)*S_FB;a=p[NF*NO:NF*NO+2*NO].reshape(NO,2)*.12;f=1.6*np.exp(.25*p[NF*NO+2*NO]);b=p[-NO:]*.03;return K,a,f,b
ID={n:m.body(n).id for n in ('front','back','pelvis','chest','wheelF','wheelB')}
def rollout(p,v0=2.5,T=6,wig=1,rec=None,push=0,seed=0,noise=.0,cmd=None):
    K,a,f,b=unpack(p);d=mj.MjData(m);d.qpos[:]=Q0;r=np.random.RandomState(seed)
    # put it down: lowest point of the tyres on the ground
    mj.mj_forward(m,d);z=min(d.xpos[ID['wheelF']][2],d.xpos[ID['wheelB']][2])-.036;d.qpos[2]-=z;P=m.joint('pel').qposadr[0];d.qpos[P+2]-=z
    d.qvel[0]=v0;PV=m.joint('pel').dofadr[0];d.qvel[PV]=v0
    for n in 'FB':d.qvel[m.joint('roll'+n).dofadr[0]]=v0/.036
    d.qvel[PV+1]+=noise*r.randn();d.qvel[1]+=noise*.3*r.randn();d.ctrl[:]=C0;mj.mj_forward(m,d)
    n=int(T*100);ph=0;lp=None;eff=0;vs=[];lat=[];yaws=[];tips=[];psi0=0;yawr=0;yl=None;alive=n
    for k in range(n):
        wf,wb=d.xpos[ID['wheelF']],d.xpos[ID['wheelB']];h=wf-wb;psi=np.arctan2(h[1],h[0])
        if yl is not None:psi=yl+(psi-yl+np.pi)%(2*np.pi)-np.pi
        cx,sy=np.cos(psi),np.sin(psi);mid=(wf+wb)/2;c=d.subtree_com[ID['pelvis']];lean=(-(c[0]-mid[0])*sy+(c[1]-mid[1])*cx)
        if yl is not None:yawr=.6*yawr+.4*(psi-yl)*100
        lv=0 if lp is None else (lean-lp)*100;lp=lean;yl=psi
        am=wig*min(1,k/60);want=0 if cmd is None else cmd(k/100)
        F=np.array([lean*8,lv*2,yawr,psi-want,mid[1]-0,np.sin(d.qpos[P+3]) if 0 else lean*0]) 
        o=K@F+b+am*(a[:,0]*np.sin(ph)+a[:,1]*np.cos(ph));ph+=2*np.pi*f/100
        d.ctrl[:]=spread(np.clip(o,-.6,.6));mj.mj_step(m,d,4)
        hgt=d.xpos[ID['chest']][2]
        if rec is not None:rec.append((d.xpos.copy(),d.xquat.copy()))
        if hgt<.65 or abs(lean)>.45 or not np.isfinite(hgt):alive=k;break
        eff+=np.sum(np.abs(d.actuator_force))*1e-5;vs.append((d.qvel[PV]*cx+d.qvel[PV+1]*sy));lat.append((wf[1],wb[1]));yaws.append(psi)
    return dict(alive=alive/n,v=np.mean(vs[-60:]) if len(vs)>60 else 0,lat=np.array(lat),yaw=np.array(yaws),eff=eff/max(alive,1),d=d)
if __name__=='__main__':
    print('cost',_r.cost,'stance',dict(zip(AN,np.round(C0,2))),'pelvis',Q0[m.joint('pel').qposadr[0]:][:3]);import time
    t=time.time();q=rollout(np.zeros(NP));print('params',NP,'stands',q['alive']*6,'s','time',time.time()-t)
