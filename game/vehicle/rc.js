/*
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
/* the feel, for every car. GRIP and STIFF went up on 28 Dec ("the cars feel too slidey when trying to corner"): it was friction, not weight. LEVER: a corner tips a car by this much less than
   its height says, for all of them alike, or the narrow ones roll over before their tyres let go */
const FEEL={GRIP:1.3,GRASS:.86,STIFF:14,LEVER:.32,SHAPE:1.5,HAND_GRIP:.42,SPIN_GRIP:.55,LOCK:34*D,LOCK_FAST:5.5*D,FAST:38,COUNTER:.55,STEER_IN:2.6,STEER_OUT:4.2,YAW_DAMP:.55,CATCH:3.4,CLIMB:6,BRAKE:1.05,ROLL:.014,ROLL_GRASS:.045,ANTI:.55};
/* THE SUSPENSION (Beatrice's design, Ironclad): show the weight. Soft going in, so the body drops onto its springs fast and
   heavy; 2.2x harder coming out, so it rises slowly and can't fling the car; hit fast, the shock blows off instead of locking;
   and the last tenth of the travel soaks a landing up (heavy damping, no extra spring) rather than firing it back.
   HZ, how firm the springs are for the weight on them, is this game's own number (a car can carry its own `hz`). */
const SUS={HZ:1.9,TRAVEL:.19,DAMP:.55,BUMP:.6,REBOUND:2.2,BLOW_FROM:1.5,BLOWOFF:.35,STOP_FROM:.9,STOP:6,MAX_G:10};
/* THE BODY (Beatrice's design): drawn corner by corner, each a shock carrying a heavy car. Down, the weight drops; up, it has to be
   lifted. It carries on about a tenth past where it's going and settles. cm and degrees; PITCH and ROLL (degrees per g) are ours */
const SWAY={PITCH:3.2,ROLL:4.4,PMAX:6,RMAX:9,HEAVE:4,HMAX:12,HZ:1.6,DOWN:1.1,UP:.6,DAMP:.59,BOTTOM:22,REAR_BOTTOM:18,FROM:.75,STOP:6,REAR_DIP:1.1};
/* WEIGHT (Ironclad's design): it really moves, through the springs. On top of that, played up a little: braking lends the front tyres
   grip from the back so the car turns in, power takes it off the front, and a hard launch pushes from low down, so the nose comes
   up (`lift0`: a muscle car can pick its front wheels up, a van barely stirs). The numbers are ours */
const WT={BRAKE:.28,BRAKE_MAX:.32,LAUNCH:.4,LAUNCH_MAX:.6,LOW:[4,17],TIP:[2,5]};
const SHIFT={T:.32,FLOOR:.25,OUT:.3,IN:.35},MPS=2.237;
const ss=x=>x<=0?0:x>=1?1:x*x*(3-2*x);


/* THE FRONT BITES. In a drift the front wheels point where the car is going, however far round its back is. FAR: the most they turn into a slide; FROM, FULL: slides between which that opens up;
   CASTER: how much of the way they swing there by themselves with the stick let go, as real front wheels do; OVER: how far past where the front is going the stick may turn them in a corner, about where a tyre holds best.
   CATCHING one: a key held to catch a slide would be a full turn the other way the moment the car is straight. So the front pulls by CATCH while the slide is big, less and less as it closes (from TAPER down to LEAST),
   and the turn the other way then builds up from there over BUILD seconds. */
const BITE={FAR:52*D,FROM:7*D,FULL:20*D,CASTER:0,OVER:9*D,CATCH:5*D,LEAST:3*D,TAPER:14*D,BUILD:.8};
/* THE BURNOUT: hold the gas and the brake together. The brake holds the front wheels, the engine spins the back ones, and a spinning tyre hardly holds sideways, so the back goes where the front wheels are
   steered. PEDAL: how far down both must be; HOLD: for how long; OFF: it ends as soon as either comes up past this. PUSH, LOOSE: what a spinning back tyre still pushes and holds; FRONT: how hard the front brakes hold; WALK: standing still, how hard the stick walks the back round */
/* A LOCKED BACK AXLE, as in RC drift cars. Hers has each back wheel on its own: in a corner the inside one goes light, spins and burns the gas off while the outside one holds, so the gas can never break the back loose.
   Locked, the pull goes where the weight is, and both wheels let go together. PULL: how hard it pulls; GEAR: how much of first gear's pull it keeps in the others (an electric motor has no gears to lose it in);
   Below MPH it is held back, down to SLOW of its pull, with HOLD more grip: gripping when slow and sliding when fast, not the other way round (`low`);
   from FROM to TO times what the tyres can pull, they give up holding sideways, down to SLIP */
const LOCKED={PULL:1.1,GEAR:.8,FROM:.55,TO:1.05,SLIP:.35,SCRUB:.7,SLOW:.35,MPH:[18,44],HOLD:.2};
const BURN={PEDAL:.6,OFF:.35,HOLD:.12,PUSH:.3,LOOSE:.12,FRONT:.45,WALK:.35};
/* TYRES (Beatrice, 31 Dec: "we haven't simulated tire size, compound softness, etc"). One rule for anything that rolls: how much rubber touches the floor, for the weight on it, decides the grip.
   hard: Shore A, the number printed on skate wheels (20 a drag tyre, 55 a hobby tyre, 95 hard plastic); d, w: size and width in mm; F: the weight on it in newtons.
   patch: a soft round thing pressed on a flat floor (Hertz, for a roller), with rubber's stiffness from its hardness (Gent). Bigger, wider, softer: more floor touched. More weight: more floor too, but not in step, so grip per
   kilo falls, and a hard flat-spotted street wheel under a person slides where a soft cruiser wheel holds.
   PLASTIC: past FROM it stops being rubber: too stiff to press into the floor and hold on, so by TO this much of the grip is gone (Beatrice: "if they're hard plastic, then we don't need A to drift").
   mu: grip against the reference tyre. peak: the slip angle it lets go at (soft and tall squirm further first). shape: how much is left once it slides (soft lets go with a snap, hard keeps nearly all, which is why drift
   cars run plastic). kin: what a spinning one still pulls. roll: how much it drags rolling. drive: a small wheel pulls harder */
const TYRE={REF:{hard:55,d:24,w:8,F:.55},POW:.25,PLASTIC:.3,FROM:82,TO:95,PEAK:Math.sqrt(3)/14,
 E(h){h=Math.min(98,Math.max(10,h));return .0981*(56+7.62336*h)/(.137505*(254-2.54*h))*1e6},
 patch(t,F){return 2*Math.sqrt(4*F*(t.d/2000)*(t.w/1000)/(Math.PI*this.E(t.hard)))},
 mu(t,F){const r=this.REF;F=Math.max(F,r.F*.05);return Math.pow(this.patch(t,F)/F/(this.patch(r,r.F)/r.F),this.POW)*(1-this.PLASTIC*ss((t.hard-this.FROM)/(this.TO-this.FROM)))},
 of(t){const r=this.REF,e=this.E(t.hard)/this.E(r.hard),W=t.w/r.w,S=t.d/r.d,shape=1.5-(t.hard-55)*.0055,peak=this.PEAK*Math.pow(e,-.12)*Math.pow(W,-.25)*Math.pow(S,.25);
  return {shape,stiff:Math.tan(Math.PI/2/shape)/peak,kin:.92+(t.hard-55)*.001,roll:Math.pow(e,-.3)/S,drive:1/S}},
 /* A SPINNING TYRE pushes only against the way it slips (Beatrice: "forward it has no grip but sideways it has all the grip and the back doesn't kick out right"). While it rolls, pull and side hold share one limit. Ask for more than is left and it
    starts to spin: ex is how much faster its tread goes than the floor, m/s, and it grows by the pull the floor does not take. The faster it spins the more of its grip points forwards and the less sideways, so the back steps out as
    far as the gas says; ease off, the spin runs down, and it holds again. MASS: what the wheel, axle and motor weigh at the tread; TOP: the most it can spin past the floor at full gas */
 MASS:70,TOP:30,
 /* DONUTS AND J-TURNS (Beatrice: "now allow me to do donuts and j turns"). Below SLOW, m/s, the front wheels stay where the stick puts them, even far into a slide, so they scrub, hold the speed down and the back walks round; by QUICK they are held
    to what a tyre can use, as in a drift. ROUND, SIDE: turning at least this fast (rad/s) and going at least this much sideways, gas from reverse is first gear. LOCK: how much further the front wheels turn when slow or backing up */
 SLOW:7,QUICK:12,ROUND:.5,SIDE:.35,LOCK:1.3,
 slip(c,w,i,drive,lim,a,b,hold,bite,tq,gas,br,dt){const s=c.s,I=c.in,L=lim*bite,roll=-lim*(w.f&&s.bite?lerp(Math.sin(hold),Math.sin(cl(hold,-Math.PI/2,Math.PI/2)),s.bite):Math.sin(hold));
  const D0=w.want||0,on=gas>.03&&Math.abs(D0)>1&&!c.smoke&&!(I.hand&&!w.f)&&!(br>.1);if(!on){w.ex=0;w.spinning=false;w.om=a/s.r;return [D0,roll]}
  const o=Math.sign(D0),left=Math.sqrt(Math.max(0,L*L-roll*roll*bite*bite));let ex=w.ex||0;
  if(ex<=0&&Math.abs(D0)<=left){w.spinning=false;w.om=a/s.r;return [D0,roll]}
  const F=lim*tq.kin,h=Math.hypot(ex,b)+.25,Fx=F*bite*Math.min(1,(ex+.25)/h),Fy=-F*b/h,top=this.TOP*Math.max(.15,gas);
  ex+=(Math.abs(D0)*(1-ex/top)-Fx)/this.MASS*dt;w.ex=Math.max(0,ex);w.spinning=w.ex>0;w.om=a/s.r+o*w.ex/s.r;if(w.spinning)c.spinning=true;return [o*Fx,Fy]}};
TYRE.N0=1650*9.81/4;

/* ---------------------------------------------------------------- the car */
class Body{constructor(s){this.s=s;this.ready=false;this.h=s.low0;   /* centre of mass, above the road */
  this.p=V();this.q=Q();this.v=V();this.w=V();
  const m=s.mass,[hx,hz]=s.half,H=s.top*.62;this.I=V(m/12*(4*hz*hz+H*H)*.95,m/12*(4*hx*hx+4*hz*hz)*.92,m/12*(4*hx*hx+H*H)*1.35);
  const wb=s.axle[0]-s.axle[1],wf=s.wf||.54;this.share=[wf,1-wf];this.cz=s.axle[1]+wf*wb;   /* the balance point, ahead of the model's middle toward the engine */
  this.sag=G/((2*Math.PI*(s.hz||SUS.HZ))**2);this.bump=SUS.TRAVEL-this.sag;this.drift=null;this.hook=null;this.spent=false;this.free=false;this.burn=false;this.arm=0;this.flick=[0,9];this.jt=0;this.stuck=0;this.pv=V();this.acc=V();this.sw={c:[0,0,0,0],v:[0,0,0,0],heave:0,pitch:0,roll:0,yaw:0,yv:0};this.pathA=0;this.pBrake=0;this.spool=0;this.t=0;
  this.wh=[];for(const f of [0,1])for(const sd of [1,-1])this.wh.push({f:f===0,ax:f,sd,P:V(s.track*sd,s.r-this.h,s.axle[f]-this.cz),x:0,on:false,spin:0,om:0,N:0,slip:0});
  this.st=0;this.gear=1;this.rpm=800;this.shift=0;this.asleep=0;this.lights=false;this.brakeOn=false;this.hit=0;this.odo=0;this.in={gas:0,brake:0,steer:0,hand:false};this.air=0;this.engine=false}
 /* off the gas in a slide the stick steers from where the car is GOING: let go and the front just rolls along and the car straightens; in holds it round; against brings it back */
 lifted(st,want,lock,vf){const L=(this.s.lift||0)*(this.off||0);if(!L||vf<3||this.contacts<3)return st;const u=this.w.dot(this.up),go=Math.atan2(this.v.dot(this.left)+u*(this.s.axle[0]-this.cz),vf),back=Math.atan2(this.v.dot(this.left)-u*(this.cz-this.s.axle[1]),vf),k=ss((Math.abs(back)-6*D)/(12*D)),x=cl(-want/lock,-1,1);return lerp(st,cl(go-x*BITE.OVER,-BITE.FAR,BITE.FAR),L*k)}
 aim(want,lock,vf){if(vf<3||this.contacts<3)return want;const go=Math.atan2(this.v.dot(this.left)+this.w.dot(this.up)*(this.s.axle[0]-this.cz),vf),back=Math.atan2(this.v.dot(this.left)-this.w.dot(this.up)*(this.cz-this.s.axle[1]),vf),k=this.s.bite*ss((Math.abs(back)-BITE.FROM)/(BITE.FULL-BITE.FROM)),x=cl(-want/lock,-1,1);
  /* x: the stick, to the right. A slide with the back out to the left has back > 0, and is steered into with x < 0 */
  let to=want;const into=-x*Math.sign(back);if(into>0)to=-x*lerp(lock,BITE.FAR,k);to+=BITE.CASTER*k*cl(go,-BITE.FAR,BITE.FAR);
  const ov=this.s.tq?lerp(BITE.FAR+BITE.OVER,BITE.OVER,ss((Math.hypot(this.v.x,this.v.z)-TYRE.SLOW)/(TYRE.QUICK-TYRE.SLOW))):BITE.OVER,far=cl(to,go-ov,go+ov);const e=(this.s.ease||0)*this.s.bite;if(Math.abs(back)>12*D){this.caught=Math.sign(back);this.build=0}const after=this.caught&&-x*this.caught>0;if(this.caught&&Math.abs(back)<7*D){this.build+=.0041667/(BITE.BUILD*(this.pace||1));if(this.build>=1||!after&&Math.abs(x)>.3)this.caught=0}const most=after?lerp(BITE.OVER,Math.abs(back)>7*D&&Math.sign(back)===this.caught?lerp(BITE.LEAST,BITE.CATCH,cl(Math.abs(back)/BITE.TAPER,0,1)):lerp(BITE.LEAST+(BITE.CATCH-BITE.LEAST)*.3,BITE.OVER,cl(this.build,0,1)),e):BITE.OVER;
  if(after&&e){const t2=cl(to,go-most,go+most);return cl(t2,-BITE.FAR,BITE.FAR)}
  const near=to;return cl(into>0?lerp(to,near,k*this.s.bite):lerp(to,far,this.s.bite),-BITE.FAR,BITE.FAR)}
 get fwd(){return V(0,0,1).applyQuaternion(this.q)}get up(){return V(0,1,0).applyQuaternion(this.q)}get left(){return V(1,0,0).applyQuaternion(this.q)}
 get yaw(){const f=this.fwd;return Math.atan2(f.x,f.z)}
 velAt(r){return V().crossVectors(this.w,r).add(this.v)}
 angAcc(t){const q=this.q,l=t.clone().applyQuaternion(q.clone().invert());l.set(l.x/this.I.x,l.y/this.I.y,l.z/this.I.z);return l.applyQuaternion(q)}
 impulse(r,j){this.v.addScaledVector(j,1/this.s.mass);this.w.add(this.angAcc(V().crossVectors(r,j)))}
 /* stop the point r from moving into the surface n; returns the closing speed */
 touch(r,n,bounce,fric){const v=this.velAt(r),vn=v.dot(n);if(vn>=0)return 0;const k=d=>1/this.s.mass+V().crossVectors(this.angAcc(V().crossVectors(r,d)),r).dot(d);
  const j=-(1+bounce)*vn/k(n);this.impulse(r,n.clone().multiplyScalar(j));const t=v.addScaledVector(n,-vn),vt=t.length();
  if(vt>.05){t.multiplyScalar(1/vt);this.impulse(r,t.multiplyScalar(-Math.min(vt/k(t),fric*j)))}return -vn}
 torque(rpm){const x=rpm/this.s.red;return this.s.torque*cl(.62+1.35*x-1.32*x*x,.15,1)*(x>1.02?0:1)}
 /* how far the nose is off the way it's going: + when the slide is to the car's left (a right-hand drift) */
 get beta(){return Math.atan2(this.v.dot(this.left),this.v.dot(this.fwd))}
 yawTo(w,rear=0){const up=this.up,d=w-this.w.dot(up);this.w.addScaledVector(up,d);if(rear)this.v.add(V().crossVectors(up.multiplyScalar(d),this.fwd.multiplyScalar(-(this.s.axle[0]-this.cz)*rear)))}
 moves(dt){const I=this.in,both=this.engine&&I.gas>=BURN.PEDAL&&I.brake>=BURN.PEDAL;this.t+=dt;this.both=both?(this.both||0)+dt:0;
  this.smoke=this.smoke?this.engine&&I.gas>BURN.OFF&&I.brake>BURN.OFF:this.both>BURN.HOLD&&this.contacts>1;this.sway(dt)}
 /* the drawn body, corner by corner */
 sway(dt){const raw=this.v.clone().sub(this.pv).multiplyScalar(1/dt);this.pv.copy(this.v);if(raw.length()>400)raw.set(0,0,0);this.acc.lerp(raw,Math.min(1,dt/.06));const w=this.sw,g=this.acc,af=g.dot(this.fwd)/G,al=g.dot(this.left)/G,au=g.dot(this.up)/G,T=this.t*2*Math.PI;
  let pt=cl(-af*SWAY.PITCH,-SWAY.PMAX,SWAY.PMAX),rt=cl(al*SWAY.ROLL,-SWAY.RMAX,SWAY.RMAX),ht=cl(au*SWAY.HEAVE,-SWAY.HMAX,SWAY.HMAX),yt=0;
  if(this.burn){const rev=cl(this.rpm/this.s.red,0,1),surge=Math.sin(T*.45);pt-=3+.5*surge;rt+=1.2*rev+.3*Math.sin(T*.6);ht+=.3*surge;yt=-cl(this.in.steer,-1,1)*HK.SWING+.6*Math.sin(T*.12)}
  const swing=this.hook&&this.hook.k!=='set';if(swing)rt+=cl(this.w.dot(this.up)/(280*D),-1.2,1.2)*HK.LEAN*-1;
  const wb=(this.s.axle[0]-this.s.axle[1])/2*1.745,tr=this.s.track*1.745;
  for(let i=0;i<4;i++){const fr=i<2?1:-1,ri=i%2?1:-1;let t=ht+pt*wb*fr+rt*tr*ri;const bot=i<2?SWAY.BOTTOM:SWAY.REAR_BOTTOM;if(i>1&&t>0)t/=SWAY.REAR_DIP;
   const x=w.c[i],v=w.v[i],down=Math.abs(v)>1?v>0:t>x,om=2*Math.PI*SWAY.HZ*(down?SWAY.DOWN:SWAY.UP);let z=swing?.59:SWAY.DAMP;const f=bot*SWAY.FROM;if(x>f&&v>0)z+=SWAY.STOP*Math.min(1.5,(x-f)/(bot-f));
   w.v[i]=v+(-om*om*(x-t)-2*z*om*v)*dt;w.c[i]=x+w.v[i]*dt;if(w.c[i]>bot){w.c[i]=bot;w.v[i]=Math.min(0,w.v[i])}}
  const c=w.c;w.heave=(c[0]+c[1]+c[2]+c[3])/4;w.pitch=(c[0]+c[1]-c[2]-c[3])/4/wb;w.roll=(c[1]+c[3]-c[0]-c[2])/4/tr;
  const yf=2*Math.PI*(this.burn?.22:1.5),yz=this.burn?1:.5;w.yv+=(-yf*yf*(w.yaw-yt)-2*yz*yf*w.yv)*dt;w.yaw+=w.yv*dt}
 step(dt){const s=this.s,I=this.in,up=this.up,fw=this.fwd,F=V(0,-(this.contacts>1?G:FALL)*s.mass,0),Tq=V(),vf=this.v.dot(fw),sp=Math.abs(vf),flat=Math.hypot(this.v.x,this.v.z);
  /* pedals: the brake is reverse once you've stopped */
  let gas=I.gas,br=I.brake,rev=this.gear===0;if(!rev&&br>.05&&vf<.6&&gas<.05){this.gear=0;rev=true}else if(rev&&gas>.05&&(vf>-.8||s.tq&&Math.abs(this.w.dot(up))>TYRE.ROUND&&Math.abs(this.v.dot(this.left))>-vf*TYRE.SIDE)){this.gear=1;rev=false}
  if(rev){const g=gas;gas=br;br=g}this.brakeOn=br>.05;
  /* steering: less lock the faster you go, and a little help into a slide */
  const lock=lerp(FEEL.LOCK*(s.tq?lerp(TYRE.LOCK,1,ss((vf-TYRE.SLOW)/(TYRE.QUICK-TYRE.SLOW))):1),FEEL.LOCK_FAST,Math.pow(cl((s.tq?Math.max(0,vf):sp)/FEEL.FAST,0,1),.55)),slide=flat>4&&vf>2?Math.atan2(this.v.dot(this.left),vf):0;
  const want0=this.drift&&this.drift.steer!==undefined?this.drift.steer:this.burn?this.sw.yaw*-1.6*D:cl(-I.steer*lock+cl(slide,-.6,.6)*FEEL.COUNTER,-FEEL.LOCK*(s.tq?TYRE.LOCK:1),FEEL.LOCK*(s.tq?TYRE.LOCK:1)),aimed=s.bite?this.lifted(this.aim(want0,lock,vf),want0,lock,vf):want0,rate=(Math.abs(aimed)>Math.abs(this.st)?FEEL.STEER_IN:FEEL.STEER_OUT)*dt*.6;this.st+=cl(aimed-this.st,-rate,rate);
  /* engine and gearbox */
  const sk=this.shift>0?1-this.shift/SHIFT.T:1,ratio=(rev?s.gears[0]*1.05:lerp(s.gears[(this.from||this.gear)-1],s.gears[this.gear-1],ss(sk/SHIFT.OUT)))*s.final,dr=this.wh.filter(w=>s.split<.5?w.f:!w.f),wo=Math.abs(dr[0].om+dr[1].om)/2;
  const rr=Math.max(wo*ratio*9.549,this.engine?this.burn||(this.hook&&this.hook.k==='loose')?s.red*(.78+.05*Math.sin(this.t*2.8)):750+gas*1500*(wo*ratio*9.549<2200?1:0):0);this.rpm+=(Math.min(rr,s.red*1.03)-this.rpm)*Math.min(1,dt*14);
  const ws=s.tq?dr.reduce((m,w)=>m+Math.abs(w.om),0)/dr.length:sp/s.r;if(this.shift>0)this.shift-=dt;else if(!rev&&(s.tq||!dr.some(w=>w.spinning))&&!this.burn&&!this.hook){const r=ws*ratio*9.549;
   if(r>s.red*(.55+.38*(s.calm?.8:gas))&&this.gear<s.gears.length){this.from=this.gear++;this.shift=SHIFT.T}
   else if(this.gear>1&&ws*s.gears[this.gear-2]*s.final*9.549<s.red*(.38+.36*(s.calm?.55:gas))){this.from=this.gear--;this.shift=SHIFT.T}}
  /* the blower: nothing at idle, all of it by two thirds of the revs, and nothing to press */
  this.spool=this.engine?ss((this.rpm-750)/(s.red*.66-750)):0;const blow=1+((s.boost||1.15)-1)*this.spool
  let drive=0;if(this.engine){drive=gas*this.torque(this.rpm)*blow*ratio*.88/s.r;if(this.shift>0)drive*=lerp(1,SHIFT.FLOOR,ss(sk/SHIFT.OUT)*(1-ss((sk-SHIFT.IN)/(1-SHIFT.IN))));if(gas<.03&&sp>1)drive=-Math.sign(vf)*s.torque*.14*ratio/s.r*cl(this.rpm/s.red,0,1)*(rev?-1:1);if(rev)drive*=-1;if(rev&&vf<-13)drive=0;if(this.burn||(this.hook&&this.hook.k!=='set'))drive=0}
  /* wheels */
  const C=[];for(const w of this.wh){const r=w.P.clone().applyQuaternion(this.q),hub=r.clone().add(this.p),gy=ground(hub.x,hub.z,hub.y-s.r);let x=(gy+s.r-hub.y)/Math.max(up.y,.35);w.on=x>-this.sag&&up.y>.2;w.x=cl(x,-Math.max(this.sag,.09),this.bump);
   if(w.on){const e=.6,t=hgt(hub.x,hub.z);w.fl=gy>t+.02;w.n=w.fl?V(0,1,0):V(t-hgt(hub.x+e,hub.z),e,t-hgt(hub.x,hub.z+e)).normalize();w.c=r.addScaledVector(up,x).addScaledVector(w.n,-s.r)}w.deep=x;C.push(x)}
  const af=this.acc.dot(fw)/G,quick=ss((sp-3)/6),lend=af<0?Math.min(WT.BRAKE_MAX,-af*WT.BRAKE)*Math.pow(br,1.5)*quick:0,push=af>0&&!this.drift?Math.min(WT.LAUNCH_MAX,af*WT.LAUNCH)*gas:0;let fxd=0;
  let contacts=0;this.spinning=false;this.skid=0;
  this.wh.forEach((w,i)=>{const mc=s.mass*this.share[w.ax]/2,N0=mc*G,k=N0/this.sag;
   if(!w.on){w.N=0;const free=true;w.om+=((free?gas*(rev?-1:1)*60:vf/s.r)-w.om)*dt*2;w.spin+=w.om*dt;w.ex=0;return}contacts++;
   const vc=this.velAt(w.c),xd=-vc.dot(w.n),other=C[i^1],comp=C[i]+this.sag,from=SUS.TRAVEL*SUS.STOP_FROM,nearS=Math.min(2,Math.max(0,comp-from)/(SUS.TRAVEL-from));
   const sv=xd>=0?Math.min(xd,SUS.BLOW_FROM)+SUS.BLOWOFF*cl(xd-SUS.BLOW_FROM,0,9):xd,dk=xd<0?SUS.REBOUND:SUS.BUMP+SUS.STOP*nearS;
   let N=k*comp+2*SUS.DAMP*Math.sqrt(k*mc)*dk*sv+FEEL.ANTI*k*(cl(C[i],-this.sag,.2)-cl(other,-this.sag,.2));N=cl(N,0,N0*SUS.MAX_G);w.N=N;const st=w.f?this.st:0,f=V(Math.sin(st),0,Math.cos(st)).applyQuaternion(this.q);f.addScaledVector(w.n,-f.dot(w.n)).normalize();const sd=V().crossVectors(w.n,f);
   const a=vc.dot(f),b=vc.dot(sd),hp=this.p.x+w.c.x,hzz=this.p.z+w.c.z;w.hard=w.fl||hard(hp,hzz);const mu=FEEL.GRIP*(w.hard?1:FEEL.GRASS)*(w.f?s.gf:s.gr)*(w.f?1+lend-(s.front?0:push):1-lend)*(s.ty?TYRE.mu(s.ty,TYRE.REF.F*N/TYRE.N0):1),lim=mu*N,loose=this.hook&&this.hook.k!=='set',gk=loose?(w.f?.25:HK.GRIP):this.drift?(this.drift.held?DR.HELD:DR.ENTRY)[w.f?0:1]:1;
   const tq=s.tq,side=w.f?1:1-(s.loose||0);let hold=(tq?tq.shape:FEEL.SHAPE)*Math.atan((tq?tq.stiff:FEEL.STIFF)*Math.atan2(b,Math.max(Math.abs(a),1.6))),Fy=-lim*(w.f&&s.bite?lerp(Math.sin(hold),Math.sin(cl(hold,-Math.PI/2,Math.PI/2)),s.bite):Math.sin(hold))*gk*side;
   /* driven wheels bite harder going up: the land is steep, and spinning on a bank is no fun */
   const bite=1+FEEL.CLIMB*cl(f.y*Math.sign(drive||1)-.08,0,.6);let Fx=(tq?tq.drive:1)*drive/2*(w.f?1-s.split:s.split);if(s.lock&&!w.f){const o=this.wh[i^1],T=w.N+(o.on?o.N:0);Fx*=lerp(1,T>1?2*w.N/T:1,s.lock)*lerp(1,LOCKED.PULL,s.lock)*lerp(1,Math.pow(s.gears[0]/s.gears[Math.max(0,this.gear-1)],LOCKED.GEAR),s.lock)*lerp(1,lerp(LOCKED.SLOW,1,ss((sp-LOCKED.MPH[0]/2.237)/((LOCKED.MPH[1]-LOCKED.MPH[0])/2.237))),s.low||0)}w.want=Fx;w.spinning=Math.abs(Fx)>lim*bite*1.02;w.om=a/s.r;
   const over=lim>1?Math.abs(Fx)/(lim*bite):0;if(s.lock&&!w.f){this.over=Math.max(this.over||0,over);Fy*=lerp(1,LOCKED.SLIP,s.lock*ss((over-LOCKED.FROM)/(LOCKED.TO-LOCKED.FROM)))}
   if(s.bite&&s.lock&&!w.f)Fx*=lerp(1,LOCKED.SCRUB,s.bite*ss((Math.abs(Math.atan2(b,Math.max(Math.abs(a),1.6)))-8*D)/(22*D)));
   if(w.spinning){Fx=Math.sign(Fx)*lim*bite*(tq?tq.kin:.92)*(s.bite&&s.lock&&!w.f?lerp(1,LOCKED.SCRUB,s.bite*ss((Math.abs(Math.atan2(b,Math.max(Math.abs(a),1.6)))-8*D)/(22*D))):1);Fy*=s.lock&&!w.f?1:FEEL.SPIN_GRIP;w.om+=Math.sign(Fx)*(14+20*gas);this.spinning=true}
   if(this.smoke){if(w.f)Fx=0;else{Fx=lim*BURN.PUSH;Fy=Fy*BURN.LOOSE+lim*BURN.WALK*I.steer*cl(1-sp/4,0,1);w.om=s.red*.105/(s.gears[0]*s.final)*.8;w.spinning=true;this.spinning=true}}
   if(tq)[Fx,Fy]=TYRE.slip(this,w,i,drive,lim,a,b,hold,bite,tq,gas,br,dt);
   const roll=(w.hard?FEEL.ROLL:FEEL.ROLL_GRASS)*N*(tq?tq.roll:1),stop=(this.smoke?(w.f?BURN.FRONT:0):loose?.12:this.drift?br*.35:br*FEEL.BRAKE*(w.f?1:this.burn?1:.72))*lim+roll;Fx-=cl(a/.35,-1,1)*stop;
   if((this.burn||(loose&&this.hook.k==='loose'))&&!w.f){w.om=s.red*.105/(s.gears[0]*s.final)*.8;w.spinning=true;this.spinning=true}
   if(I.hand&&!w.f&&!this.drift&&!loose){Fx=-cl(a/.4,-1,1)*lim*.62;Fy*=FEEL.HAND_GRIP;w.om=0}
   const m=Math.hypot(Fx/bite,Fy);if(m>lim){Fx*=lim/m;Fy*=lim/m}if(!w.f&&drive*Fx>0)fxd+=Fx;w.slip=Math.abs(b)+(w.spinning?6:0)+(I.hand&&!w.f?Math.abs(a)*.6:0)+(this.burn&&!w.f?7:0);this.skid=Math.max(this.skid,w.slip);
   const f3=w.n.clone().multiplyScalar(N).addScaledVector(f,Fx).addScaledVector(sd,Fy);F.add(f3);Tq.add(V().crossVectors(w.c,f3)).add(V().crossVectors(up,sd).multiplyScalar(Fy*this.h*FEEL.LEVER));w.spin+=w.om*dt});
  /* the launch: the drive pushes from low down, and lets go of the nose once it's up */
  if(s.lift0&&!s.front&&fxd>0&&gas>.5&&!this.hook&&!this.drift){const wb=s.axle[0]-s.axle[1],tip=Math.atan(((C[2]+C[3])-(C[0]+C[1]))/2/wb)/D;Tq.addScaledVector(this.left,-fxd*this.h*s.lift0*(1-ss((sp-WT.LOW[0])/(WT.LOW[1]-WT.LOW[0])))*(1-ss((tip-WT.TIP[0])/(WT.TIP[1]-WT.TIP[0]))))}
  this.contacts=contacts;this.air=contacts?0:this.air+dt;
  /* air */
  const drag=(s.air||s.torque)*(s.boost||1.15)*s.gears[s.gears.length-1]*s.final*.62/s.r/((s.vmax/3.6)**2);F.addScaledVector(this.v,-drag*this.v.length());
  const y=this.p.y-this.h;if(y<-.45){const d=cl((-.45-y)/1,0,1);F.y+=s.mass*G*1.15*d;F.addScaledVector(this.v,-s.mass*1.6*d);this.w.multiplyScalar(1-dt*2*d);this.wet=(this.wet||0)+dt}else this.wet=0;
  this.v.addScaledVector(F,dt/s.mass);this.w.addScaledVector(this.angAcc(Tq),dt);
  const loose=contacts&&!I.hand&&!this.drift&&!this.hook&&!(this.jt>0)&&Math.abs(slide)>.3?FEEL.CATCH*cl((Math.abs(slide)-.3)*3,0,1):0;this.w.addScaledVector(up,-this.w.dot(up)*Math.min(.5,(FEEL.YAW_DAMP*(s.tq?vf<0?0:ss((flat-TYRE.SLOW)/(TYRE.QUICK-TYRE.SLOW)):1)+loose)*dt*(contacts?1:.2)));if(!contacts)this.w.multiplyScalar(1-dt*.35);
  /* parked: held where it stands */
  if(contacts>2&&flat<.25&&gas<.03&&(I.brake<.03||!this.engine||I.hand)){this.v.x*=.8;this.v.z*=.8;this.w.y*=.8}
  this.p.addScaledVector(this.v,dt);const wq=new THREE.Quaternion(this.w.x*dt/2,this.w.y*dt/2,this.w.z*dt/2,0).multiply(this.q);this.q.set(this.q.x+wq.x,this.q.y+wq.y,this.q.z+wq.z,this.q.w+wq.w).normalize();
  /* the body on the ground */
  const [hx,hz]=s.half;for(const a of [1,-1])for(const b of [1,-1])for(const yy of [.42-this.h,s.top-this.h]){const top=yy>0,r=V(a*hx*(top?.72:.95),yy,b*hz*(top?.42:.96)-this.cz).applyQuaternion(this.q),t=hgt(this.p.x+r.x,this.p.z+r.z),g=up.y<.85&&plotNear(this.p.x,this.p.z)?ground(this.p.x+r.x,this.p.z+r.z,this.p.y):t,d=g-(this.p.y+r.y);
   if(d>0){const e=.6,x=this.p.x+r.x,z=this.p.z+r.z,n=g>t+.02?V(0,1,0):V(g-hgt(x+e,z),e,g-hgt(x,z+e)).normalize();const v=this.touch(r,n,.08,top?.5:.22);this.p.addScaledVector(n,d*.35);if(v>2)this.bang(v)}}
  this.land()}
 bang(v){this.hit=Math.max(this.hit,v)}
 /* a landing: what the springs cannot take in, the floor does, and it does not bounce */
 land(){let deep=0;for(const w of this.wh)if(w.on)deep=Math.max(deep,w.deep-this.bump);if(deep>0){this.p.y+=deep*.6;if(this.v.y<0){const v=-this.v.y;this.v.y*=.25;this.w.x*=.6;this.w.z*=.6;if(v>4)this.bang(v*.35)}}}}

/* the weight throwing the back out: the body as it is drawn, so what you see is what the tyres feel. Nose down (letting off, braking) lifts the back; rolling over from one side to the other shoves it.
   NOSE: grip lost for each degree the nose is down; ROLL: for each degree a second the body is swinging; MOST: never more than this */
const THROW={NOSE:.09,ROLL:.006,MOST:.38};
function loosen(c,p){if(!p.throw)return 0;const v=c.sw.v,vel=(v[1]+v[3]-v[0]-v[2])/4/(c.s.track*1.745),back=Math.sign(vel)!==Math.sign(c.sw.roll)&&Math.abs(c.st)<.12,rate=Math.abs(vel)*(back?1-p.settle:1);   /* rocking back upright is not a throw */
 return Math.min(THROW.MOST,p.throw*(THROW.NOSE*Math.max(0,c.sw.pitch)+THROW.ROLL*rate))*cl(Math.abs(c.v.dot(c.fwd))/6-.5,0,1)}
const LIFT={TIME:.12};   /* seconds for the front wheels to take over a slide once the gas is off */
/* SMOOTH, and boost by its curve (Beatrice, with a graph of torque against revs: "Can we make the throttle and turbo throttle response smoother"). ON, OFF: seconds the engine takes to follow the trigger; CURVE: the shape of the trigger, 1 is even all
   the way; LEAST, SHARE: how the boost itself goes by the trigger, so with A held the gas sets how far the back comes out. BOOST: what A gives, by kind. UP, DOWN: seconds to build and to go; LOW: its share at low revs, TOP: at high, and the revs (share of the red line) it climbs between */
const SMOOTH={ON:.11,OFF:.07,CURVE:1,LEAST:.25,SHARE:1.15};
/* A only ever turns the wheels harder; the tyres decide what comes of it. Nothing pushes the car (Beatrice, 31 Dec: "I never asked for boost to push the whole car"). PULL: how much harder, with the smooth throttle */
const BOOSTG={PULL:1};
const BOOST=[{name:'turbo',UP:.42,DOWN:.3,LOW:.25,TOP:1.12,FROM:.3,TO:.72},{name:'twin screw',UP:.16,DOWN:.2,LOW:.78,TOP:1,FROM:.2,TO:1},{name:'centrifugal',UP:.2,DOWN:.22,LOW:.2,TOP:1.05,FROM:.4,TO:1},{name:'none',UP:.2,DOWN:.2,LOW:0,TOP:0,FROM:0,TO:1}];
/* TURBO (Beatrice: "maybe A can be a turbo button, allowing that extra spin to break loose"). Held, the back axle locks and the motor pulls PULL harder, and the spinning tyres hold LOOSE less; let go, it is the gripping car again.
   IN, OUT: seconds to come on and to go */
const TURBO={PULL:.6,LOOSE:.12,IN:.06,OUT:.18};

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
