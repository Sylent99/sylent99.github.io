# builds game/vehicle/rc.js from the artifact's own car (og.js), leaving out every experiment that is not in "Only tyres"
import re
s=open('og.js').read()
def cut(a,b,frm=0):
    i=s.index(a,frm);return s[i:s.index(b,i)]
consts=cut("/* the feel, for every car.","/* THE HELD DRIFT")+cut("/* WEIGHT (Ironclad's design)","const SHIFT=")+cut("const SHIFT=","/* THE FRONT BITES")
bite=cut("/* THE FRONT BITES","const V=")
tyre=cut("/* TYRES (Beatrice","class Car{")
tyre=tyre[:tyre.index("TYRE.N0=")]+"TYRE.N0=1650*9.81/4;\n"
cls=cut("class Car{"," /* walls, trees and other cars")
def r(a,b,n=1):
    global cls
    assert cls.count(a)==n,(cls.count(a),a[:90]);cls=cls.replace(a,b)
r("class Car{constructor(s,x,z,yaw,feet){","class Body{constructor(s){")
i=cls.index("this.p=V(x,ground(");j=cls.index(";",i);cls=cls[:i]+"this.p=V()"+cls[j:]
r(";this.q=Q().setFromAxisAngle(V(0,1,0),yaw)",";this.q=Q()") if ";this.q=Q().setFromAxisAngle(V(0,1,0),yaw)" in cls else None
cls=re.sub(r"this\.dry=\{[^}]*\};","",cls)
# moves: only the burnout's own switch and the body
i=cls.index(" moves(dt){");j=cls.index(" /* the drawn body, corner by corner */")
cls=cls[:i]+""" moves(dt){const I=this.in,both=this.engine&&I.gas>=BURN.PEDAL&&I.brake>=BURN.PEDAL;this.t+=dt;this.both=both?(this.both||0)+dt:0;
  this.smoke=this.smoke?this.engine&&I.gas>BURN.OFF&&I.brake>BURN.OFF:this.both>BURN.HOLD&&this.contacts>1;this.sway(dt)}
"""+cls[j:]
# in the air it falls as fast as anything in the room; on its wheels its weight is the car's own
r("F=V(0,-G*s.mass,0)","F=V(0,-(this.contacts>1?G:FALL)*s.mass,0)")
i=cls.index(" bang(v){");cls=cls[:i]+""" bang(v){this.hit=Math.max(this.hit,v)}
 /* a landing: what the springs cannot take in, the floor does, and it does not bounce */
 land(){let deep=0;for(const w of this.wh)if(w.on)deep=Math.max(deep,w.deep-this.bump);if(deep>0){this.p.y+=deep*.6;if(this.v.y<0){const v=-this.v.y;this.v.y*=.25;this.w.x*=.6;this.w.z*=.6;if(v>4)this.bang(v*.35)}}}}
"""
r("this.h=s.r+.17;","this.h=s.low0;")
r("C.push(x)}","w.deep=x;C.push(x)}")
r("this.odo+=flat*dt}","this.land()}")
throw=cut("/* the weight throwing the back out","/* THE SIDE TO SIDE")
smooth=cut("/* SMOOTH, and boost by its curve","/* A only ever")
aonly=cut("/* A only ever","const BOOST=")
boost=cut("const BOOST=","/* TURBO (Beatrice");turbo=cut("/* TURBO (Beatrice","/* FROM SIDE TO SIDE")
lifttxt="const LIFT={TIME:.12};   /* seconds for the front wheels to take over a slide once the gas is off */\n"
head='''/*
 * Manca: the little cars. Only tyres.
 * Copyright (c) 2026 Sylent99
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * Beatrice's rule (31 Dec 2026): "Only tires is my design philosphy". Nothing turns, pushes, catches or straightens the car but its tyres, its weight and its front wheels. Do not add helpers here.
 * It is the driving of 29 December (four sprung wheels, a gearbox, a body that leans), tuned with her in a page of its own, at 1:24. Each step below was asked for by her; docs/ROADMAP.md 1.60 has her words beside each.
 * It works in the car's own world: metres at full size, and seconds that pass PACE times as quick, which is what makes it handle as something small. cars.js hands it the car before each step and takes it back after.
 */
export default function makeRC({THREE,floorAt,landAt,near,hardAt}){
const D=Math.PI/180,G=9.81;
let S=1,FALL=G;   /* S: this car's size in the game's car world; FALL: the room's own gravity, as the car's world sees it */
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const ground=(x,z,f)=>floorAt(x*S,z*S,f*S)/S,hgt=(x,z)=>landAt(x*S,z*S)/S,plotNear=(x,z)=>near(x*S,z*S),hard=(x,z)=>hardAt(x*S,z*S);
'''
tail='''
/* ---------------------------------------------------------------- her settings, "Only tyres" (31 Dec) */
const P={PACE:2,TORQUE:2,FRONT:1.05,REAR:1,LEAN:1.5,THROW:1.3,SHELL:2,LOCK:1.1,SERVO:1.6,
 /* the weight sits low, about the bumpers (Beatrice: "weight distribution is usually low about bumper level"): this many wheel radii off the road. The body leans by how far that is above the line it leans about (AXIS, metres) */
 LOW:.45/.373,AXIS:.2};
{const q=P.PACE;FEEL.LOCK*=P.LOCK;FEEL.LOCK_FAST*=P.LOCK;FEEL.STEER_IN*=P.SERVO/q;FEEL.STEER_OUT*=P.SERVO/q;FEEL.COUNTER=0;FEEL.CATCH=0;FEEL.LEVER=1-(1-FEEL.LEVER)*P.LEAN;
 const low=(.45-P.AXIS)/(.543-P.AXIS)*P.LEAN;SWAY.PITCH*=low;SWAY.ROLL*=low;SWAY.HZ/=Math.sqrt(q);WT.BRAKE*=P.LEAN;WT.LAUNCH*=P.LEAN;BURN.HOLD=.15*q}
/* a car's body for this: its own weight, gears and shape; ty is its tyres, boost what A does */
function make(of,ty,kind){const s={...of,front:0,split:1,gf:P.FRONT,gr:P.REAR,lift0:(of.lift0||0)/P.TORQUE,bite:1,lift:1,calm:true,low:0,ease:0,lock:0,air:of.torque*P.TORQUE,ty,tq:TYRE.of(ty),low0:of.r*P.LOW},b=new Body(s);b.s0=of;b.pace=P.PACE;b.engine=true;b.I.y*=P.SHELL;b.kind=BOOST[kind]||BOOST[3];b.sub=0;b.tb=b.bd=b.gs=b.off=0;b.contacts=4;return b}
/* the hands, sixty times a second: the gas builds, the boost builds */
function hands(b,I,sec){const s=b.s,g=cl(I.gas,0,1),B=b.kind;b.gs+=(g-b.gs)*Math.min(1,sec/(g>b.gs?SMOOTH.ON:SMOOTH.OFF));if(Math.abs(g-b.gs)<.004)b.gs=g;const gas=b.gs,on=!!I.boost&&g>.05&&gas>.05&&B.TOP>0;
 b.off+=((gas<.15&&I.brake<.15?1-gas/.15:0)-b.off)*Math.min(1,sec/LIFT.TIME);const x=cl(b.rpm/s.red,0,1);b.bd=cl(b.bd+(on?sec/B.UP:-sec/B.DOWN),0,1);
 const at=B.LOW+(B.TOP-B.LOW)*ss((x-B.FROM)/(B.TO-B.FROM)),go=ss(b.bd)*at*lerp(SMOOTH.LEAST,1,Math.pow(gas,SMOOTH.SHARE));b.tb+=(go-b.tb)*Math.min(1,sec/.05);
 s.lock=b.tb;s.torque=b.s0.torque*P.TORQUE*(1+BOOSTG.PULL*b.tb);s.loose=TURBO.LOOSE*b.tb;s.gr=P.REAR*(1-loosen(b,{throw:P.THROW,settle:0}));
 b.raw=I.steer;Object.assign(b.in,{gas,brake:I.brake,steer:I.steer,hand:!!I.hand})}
/* one of the game's steps, as PACE of the car's own. c is the game's car: where it is and how it moves come from it and go back to it, so walls, other cars and being put somewhere all just work */
function step(c,b,dt,K){S=c.z;const q=P.PACE;FALL=G/(K*S*q*q);b.p.copy(c.p).divideScalar(S);b.v.copy(c.v).divideScalar(S*q);b.w.copy(c.w).divideScalar(q);b.q.copy(c.q);b.engine=c.engine;b.hit=0;
 for(let i=0;i<q;i++){if(b.sub++%4===0)b.moves(1/60);b.step(dt)}
 c.p.copy(b.p).multiplyScalar(S);c.v.copy(b.v).multiplyScalar(S*q);c.w.copy(b.w).multiplyScalar(q);c.q.copy(b.q);if(b.hit>1)c.bang(b.hit*S);
 c.st=b.st;c.gear=b.gear;c.rpm=b.rpm;c.contacts=b.contacts;c.air=b.contacts?0:c.air+dt;c.skid=b.skid;c.spinning=b.spinning;c.brakeOn=b.brakeOn;c.wet=b.wet;c.smoke=b.smoke;c.acc.copy(b.acc).multiplyScalar(S*q*q);c.sw=b.sw;c.odo+=Math.hypot(c.v.x,c.v.z)*dt;c.boosted=b.tb;
 b.wh.forEach((w,i)=>{const o=c.wh[i];o.x=w.x*S;o.on=w.on;o.spin=w.spin;o.om=w.om;o.N=w.N;o.slip=w.slip;o.hard=w.hard;o.ex=w.ex})}
/* put down somewhere: everything it was in the middle of is over */
function still(b){b.sw.c.fill(0);b.sw.v.fill(0);b.pv.set(0,0,0);b.acc.set(0,0,0);b.st=0;b.gear=1;b.rpm=800;b.shift=0;b.smoke=false;b.tb=b.bd=b.gs=b.off=0;b.caught=0;for(const w of b.wh)w.ex=0}
/* what it can hold sideways, metres a second every second in the room, and what one g of its own is there */
const holds=(b,z,K)=>1.3*TYRE.mu(b.s.ty,TYRE.REF.F)*G*K*z*P.PACE**2,gee=z=>G*z*P.PACE**2;
return {make,hands,step,still,holds,gee,P,TYRE,FEEL,TURBO,BITE,BOOST,BURN,SMOOTH}}
'''
out=head+consts+bite+tyre+"\n/* ---------------------------------------------------------------- the car */\n"+cls+"\n"+throw+lifttxt+smooth+aonly+boost+turbo+tail
# the sidewall that bends was tried and turned down ("swings actually brings back the weird lock!"): take it out
def o(a,b,n=1):
    global out
    assert out.count(a)==n,(out.count(a),a[:90]);out=out.replace(a,b)
i=out.index(" /* THE SIDEWALL BENDS");j=out.index(" /* A SPINNING TYRE",i);out=out[:i]+out[j:]
o("tq&&s.swing?TYRE.bend(w,a,b,tq,dt):b","b");o("s.swing?w.bb||0:b","b");o("this.s.tq&&this.s.swing?TYRE.ROCK:","");o("lerp(s.swing?TYRE.LOWB:0,1,ss((flat-TYRE.SLOW)/(TYRE.QUICK-TYRE.SLOW)))","ss((flat-TYRE.SLOW)/(TYRE.QUICK-TYRE.SLOW))");o("vf<0?0:TYRE.BRAKE*","vf<0?0:");o("(swing?this.GIVE:1)*","");o(" of(t,swing){"," of(t){");o("w.ex=0;w.bb=0;return","w.ex=0;return")
out=re.sub(r",flex:Math\.pow\(e,-\.1\)\*Math\.pow\(S,\.5\)","",out)
open('rc.js','w').write(out)
