# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""All of them on one page: skates, skateboard (pushing, carving), snakeboard, caster board. Same skater, same weight, same ground."""
import json,numpy as np,mujoco as mj,hand as H,cast as C,boards as B;from opt import snk;from view4 import geoms,pack
runs=[];sets=[geoms(H.m,H.BG,1)];tab=[]
def add(name,note,rig,r,rec,feet,F):
    sets.append(geoms(rig.m,feet,2));runs.append(pack(name,note,rig.m,rec,r['v'],F,.012,True,len(sets)-1,rig.PEL-1))
def eff(r,M,dt,a=1):
    v=r['v'] if 'v' in r else r['sp'];w=r['motor'][a:].sum()+r['hold'][a:].sum();n=int(1/dt);return v[a:a+n//4].mean(),v[-n:].mean(),100*.5*M*(v[-n:].mean()**2-v[a:a+n//4].mean()**2)/w
rec=[];r=H.skate(False,v0=0.,T=12,rec=rec,once=True,heel=.12,open=.6,second=1.05,tp=.54,tr=.28,D=.62,h=.64,rise=.18,lift=.16,lean=.38,back=.4,push=300.,share=.6);runs.append(pack('Ice skates','one T-push, then lunges: up between strides, down into each one',H.m,rec,r['sp'],r['force'],.016,False,0,H.PEL-1));tab.append(('ice skates',*eff(r,H.MASS,.016),r['up']))
k=json.load(open('push_k.json'));g=B.Rig('skate',shoe=True);rec=[];r=B.ride(g,B.lunge(**k),.8,12,h=.8,lean=k['lean'],ft=1.35,op=1.15,rec=rec);F=np.stack([r['F'][:,0]+r['F'][:,1],r['F'][:,2]],1);add('Skateboard push','a lunge, ball of the front foot on the bolts, feet held by weight and grip tape only',g,r,rec,[g.TY[0],g.SH[0]],F);tab.append(('skateboard push',*eff(r,g.M,.012),r['up']))
x=np.array([1.4,0,.121,-2.233,.83,-2.443]);g=B.Rig('skate',strap=True)
for nm,br in(('carving',B.carve(*x)),('rolling, body still',B.carve(A=0,hip=0,twist=0))):
    rec=[];r=B.ride(g,br,3.,12,rec=rec);tab.append(('skateboard '+nm,*eff(r,g.M,.012),r['up']))
    if nm=='carving':add('Carving (feet strapped)','not yet with loose feet: shoulders and hips throw side to side',g,r,rec,[g.TY[0],g.TY[2]],r['F'][:,:2])
for mu,nm,nt in((.7,'Powerslide (feet strapped)','not yet with loose feet: carve in, throw it across, lean back against the skid'),):
    g=B.Rig('skate',strap=True);B.grip(g,mu);rec=[];r=B.ride(g,B.slide(**dict(json.load(open('slide_k.json'))[str(mu)],hold=.5)),5.,5.,rec=rec);add(nm,nt,g,r,rec,[g.TY[0],g.TY[2]],r['F'][:,:2]);v=r['vx'];tab.append(('powerslide (speed along the way)',v[60],v[-30:].mean(),0.,r['up']))
g=B.Rig('speed');rec=[];r=B.ride(g,B.surf(),4.,14,rec=rec,h=.70);add('Speedboard','two wheels in a line; her hips go over to a side, the spring-held front wheel turns that way',g,r,rec,[g.TY[0],g.TY[1]],r['F'][:,:2]);tab.append(('speedboard (motor)',4.,r['v'][-1],0.,r['up']));print('speedboard heading swings',np.degrees(np.ptp(r['yaw'][300:])).round(),'steer',np.degrees(np.abs(r['steer'][300:]).max()).round(),'ends',np.degrees(r['yaw'][-1]).round())
x=np.load('snake_x.npy');g=B.Rig('snake')
for nm,gap,show in(('Snakeboard',x[6],1),('Snakeboard, front foot first',-x[6],1),('Snakeboard, feet together',0.,0)):
    y=x.copy();y[6]=gap;rec=[];r=B.ride(g,snk(y),.7,12,rec=rec);tab.append((nm.lower(),*eff(r,g.M,.012),r['up']))
    if show:add(nm,'back foot, then front foot' if gap>0 else 'the wrong order: it slows down and goes backwards',g,r,rec,[g.TY[0],g.TY[2]],r['F'][:,:2])
C.build();rec=[];r=C.ride(v0=.7,T=12,rec=rec,hz=1.6,shove=150.,back_m=.18,front_m=.04,front_shove=.8);sets.append(geoms(C.m,C.TY,2));runs.append(pack('Caster board','the front foot pivots, the back foot wiggles',C.m,rec,r['v'],r['F'],.012,True,len(sets)-1,C.PEL-1));tab.append(('caster board',*eff(r,C.M,.012),r['up']))
print('start -> after 12 s (m/s) | work into speed | stayed up');[print(f'{a.ljust(32)} {b:.2f} -> {c:.2f} | {d:.0f}% | {u*100:.0f}%') for a,b,c,d,u in tab]
s=open('view.html').read().replace('/*DATA*/',json.dumps(dict(sets=sets,runs=runs,dt=.032),separators=(',',':')))
a=s.index('content="A 3D page');b=s.index('">',a);s=s[:a]+'content="A 3D page with one simulated skater, made of jointed body parts, on ice skates, a skateboard (pushing, carving, powerslide), a two-wheeled speedboard, a snakeboard and a caster board. Orange arrows show which way each foot or wheel pushes on the ground, blue lines are the tracks. Drag to look around, scrub the time, or watch in slow motion. Also: physics skater, skateboard push simulation, snakeboard simulation, MuJoCo skater.'+s[b:]
open('skater.html','w').write(s)
