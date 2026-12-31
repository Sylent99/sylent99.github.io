src=open('/tmp/og.js').read()
a=src.index("/* the feel, for every car.");b=src.index("export default function makeCars");consts=src[a:b]
c0=src.index("/* ---------------------------------------------------------------- one car */");c1=src.index("/* ---------------------------------------------------------------- drawing it */");cls=src[c0:c1]
def r(x,y):
  global cls
  assert cls.count(x)==1,(cls.count(x),x[:80]);cls=cls.replace(x,y)
# the only lines changed in the car itself: all four wheels can be driven, and each end can have its own grip
r("let Fx=(s.front===1?w.f:!w.f)?drive/2:0;","let Fx=drive/2*(w.f?1-s.split:s.split);if(s.lock&&!w.f){const o=this.wh[i^1],T=w.N+(o.on?o.N:0);Fx*=lerp(1,T>1?2*w.N/T:1,s.lock)*lerp(1,LOCKED.PULL,s.lock)*lerp(1,Math.pow(s.gears[0]/s.gears[Math.max(0,this.gear-1)],LOCKED.GEAR),s.lock)*lerp(1,lerp(LOCKED.SLOW,1,ss((sp-LOCKED.MPH[0]/2.237)/((LOCKED.MPH[1]-LOCKED.MPH[0])/2.237))),s.low||0)}")
r("if(w.spinning){Fx=Math.sign(Fx)*lim*bite*.92;Fy*=FEEL.SPIN_GRIP;","const over=lim>1?Math.abs(Fx)/(lim*bite):0;if(s.lock&&!w.f){this.over=Math.max(this.over||0,over);Fy*=lerp(1,LOCKED.SLIP,s.lock*ss((over-LOCKED.FROM)/(LOCKED.TO-LOCKED.FROM)))}\n   if(s.bite&&s.lock&&!w.f)Fx*=lerp(1,LOCKED.SCRUB,s.bite*ss((Math.abs(Math.atan2(b,Math.max(Math.abs(a),1.6)))-8*D)/(22*D)));\n   if(w.spinning){Fx=Math.sign(Fx)*lim*bite*.92*(s.bite&&s.lock&&!w.f?lerp(1,LOCKED.SCRUB,s.bite*ss((Math.abs(Math.atan2(b,Math.max(Math.abs(a),1.6)))-8*D)/(22*D))):1);Fy*=s.lock&&!w.f?1:FEEL.SPIN_GRIP;")
r("const free=s.front===1?w.f:!w.f;","const free=true;")
r("*(w.f?1+lend-(s.front?0:push):1-lend)","*(w.f?s.gf:s.gr)*(w.f?1+lend-(s.front?0:push):1-lend)")
r("dr=this.wh.filter(w=>s.front?w.f:!w.f)","dr=this.wh.filter(w=>s.split<.5?w.f:!w.f)")
r("vf<-5.5&&","vf<-HK.JT&&")
# a drift needs the front to bite: far more lock when steering into a slide than the speed would allow, and front tyres that do not fall off their grip when turned too far
r("FEEL.COUNTER,-FEEL.LOCK,FEEL.LOCK)","FEEL.COUNTER,-FEEL.LOCK*(s.tq?TYRE.LOCK:1),FEEL.LOCK*(s.tq?TYRE.LOCK:1)),aimed=s.bite?this.lifted(this.aim(want0,lock,vf),want0,lock,vf):want0")
r("const want=this.drift&&","const want0=this.drift&&")
r("(Math.abs(want)>Math.abs(this.st)?","(Math.abs(aimed)>Math.abs(this.st)?");r("this.st+=cl(want-this.st,-rate,rate);","this.st+=cl(aimed-this.st,-rate,rate);")
r("Fy=-lim*Math.sin(FEEL.SHAPE*Math.atan(FEEL.STIFF*Math.atan2(b,Math.max(Math.abs(a),1.6))))*gk;","hold=FEEL.SHAPE*Math.atan(FEEL.STIFF*Math.atan2(b,Math.max(Math.abs(a),1.6))),Fy=-lim*(w.f&&s.bite?lerp(Math.sin(hold),Math.sin(cl(hold,-Math.PI/2,Math.PI/2)),s.bite):Math.sin(hold))*gk;")
# with the smooth throttle the gearbox does not go by the trigger, so there is no sudden drop of a gear near the end of it
r("s.red*(.55+.38*gas)","s.red*(.55+.38*(s.calm?.8:gas))")
r("s.red*(.38+.36*gas)","s.red*(.38+.36*(s.calm?.55:gas))")
# the burnout: no scripted 180s, only LT and RT held together, and only through the tyres
r("if(this.engine&&on&&!spinning&&!this.drift&&vf>0&&!this.spent){","const both=this.engine&&I.gas>=BURN.PEDAL&&I.brake>=BURN.PEDAL;this.both=both?(this.both||0)+dt:0;this.smoke=this.smoke?this.engine&&I.gas>BURN.OFF&&I.brake>BURN.OFF:this.both>BURN.HOLD&&on;\n  if(false){")
r("const roll=(w.hard?FEEL.ROLL:FEEL.ROLL_GRASS)*N,","if(this.smoke){if(w.f)Fx=0;else{Fx=lim*BURN.PUSH;Fy=Fy*BURN.LOOSE+lim*BURN.WALK*I.steer*cl(1-sp/4,0,1);w.om=s.red*.105/(s.gears[0]*s.final)*.8;w.spinning=true;this.spinning=true}}\n   const roll=(w.hard?FEEL.ROLL:FEEL.ROLL_GRASS)*N,")
r("stop=(loose?.12:","stop=(this.smoke?(w.f?BURN.FRONT:0):loose?.12:")
head='''/*
 * Beatrice's car, on the kitchen floor.
 * Copyright (c) 2026 Sylent99. Mozilla Public License 2.0 (https://mozilla.org/MPL/2.0/).
 *
 * The class Car below is the game's own driving physics as it was on 29 December (cars.js at 33beb5d), before any of the RC changes: four sprung wheels, the body drawn corner by corner,
 * the held drift, the hooks and the burnouts. A few lines in it are changed, so that all four wheels can be driven, each end can have its own grip, and a burnout is made by the tyres instead of a scripted 180. How it sits on
 * the kitchen floor is at the end.
 */
(function(root){
const THREE=root.THREE,D=Math.PI/180,G=9.81;
'''
mid='''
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
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
/* a flat floor, and walls handed in by the page */
const list=[],api={car:null},PAD={rumble(){}},thud=()=>{},hgt=()=>0,ground=()=>0,hard=()=>true,plotNear=()=>false,X={TG:1e6,treeAt:()=>null,inHouse:()=>true,floor:()=>0,wall:()=>false};
'''
tail=open('tail.js').read()
# tyres: hardness, width, size
r("*(w.f?1+lend-(s.front?0:push):1-lend),lim=","*(w.f?1+lend-(s.front?0:push):1-lend)*(s.ty?TYRE.mu(s.ty,TYRE.REF.F*N/TYRE.N0):1),lim=")
r("let hold=FEEL.SHAPE*Math.atan(FEEL.STIFF*","const tq=s.tq;let hold=(tq?tq.shape:FEEL.SHAPE)*Math.atan((tq?tq.stiff:FEEL.STIFF)*")
r("let Fx=drive/2*(","let Fx=(tq?tq.drive:1)*drive/2*(")
r("*lim*bite*.92*(s.bite","*lim*bite*(tq?tq.kin:.92)*(s.bite")
r("FEEL.ROLL_GRASS)*N,","FEEL.ROLL_GRASS)*N*(tq?tq.roll:1),")
# with the smooth throttle: boost adds pull, not air drag, and a spinning tyre loses its hold sideways, not its pull
r("const drag=s.torque*","const drag=(s.air||s.torque)*")
r("const tq=s.tq;let hold=","const tq=s.tq,side=w.f?1:1-(s.loose||0);let hold=")
r("Math.sin(hold))*gk;","Math.sin(hold))*gk*side;")
# real tyres: the gearbox goes by how fast the wheels turn, spinning or not, so it no longer sits on the limiter in first
r("if(this.shift>0)this.shift-=dt;else if(!rev&&!dr.some(w=>w.spinning)&&","const ws=s.tq?dr.reduce((m,w)=>m+Math.abs(w.om),0)/dr.length:sp/s.r;if(this.shift>0)this.shift-=dt;else if(!rev&&(s.tq||!dr.some(w=>w.spinning))&&")
r("const r=sp/s.r*ratio*9.549;","const r=ws*ratio*9.549;")
r("else if(this.gear>1&&sp/s.r*s.gears","else if(this.gear>1&&ws*s.gears")
# donuts and J-turns: nothing scripted, only out of the way. Backing up, the wheels turn as far as they go whatever the speed; and gas while it is coming round from reverse is first gear, not the brake
r("const lock=lerp(FEEL.LOCK,FEEL.LOCK_FAST,Math.pow(cl(sp/FEEL.FAST,0,1),.55)),slide=","const lock=lerp(FEEL.LOCK*(s.tq?lerp(TYRE.LOCK,1,ss((vf-TYRE.SLOW)/(TYRE.QUICK-TYRE.SLOW))):1),FEEL.LOCK_FAST,Math.pow(cl((s.tq?Math.max(0,vf):sp)/FEEL.FAST,0,1),.55)),slide=")
r("else if(rev&&gas>.05&&vf>-.8)","else if(rev&&gas>.05&&(vf>-.8||s.tq&&Math.abs(this.w.dot(up))>TYRE.ROUND&&Math.abs(this.v.dot(this.left))>-vf*TYRE.SIDE))")
r("(FEEL.YAW_DAMP+loose)*dt","(FEEL.YAW_DAMP*(s.tq?vf<0?0:TYRE.BRAKE*lerp(s.swing?TYRE.LOWB:0,1,ss((flat-TYRE.SLOW)/(TYRE.QUICK-TYRE.SLOW))):1)+loose)*dt")
# the sidewall: the tyre's hold sideways follows the car through a bending wall, and does not click on
r("(tq?tq.stiff:FEEL.STIFF)*Math.atan2(b,Math.max(Math.abs(a),1.6)))","(tq?tq.stiff:FEEL.STIFF)*Math.atan2(tq&&s.swing?TYRE.bend(w,a,b,tq,dt):b,Math.max(Math.abs(a),1.6)))")
r("let z=swing?.59:SWAY.DAMP;","let z=swing?.59:this.s.tq&&this.s.swing?TYRE.ROCK:SWAY.DAMP;")
# a spinning tyre pushes only against the way it slips
r("const roll=(w.hard?FEEL.ROLL:FEEL.ROLL_GRASS)*N","if(tq)[Fx,Fy]=TYRE.slip(this,w,i,drive,lim,a,s.swing?w.bb||0:b,hold,bite,tq,gas,br,dt);\n   const roll=(w.hard?FEEL.ROLL:FEEL.ROLL_GRASS)*N")
r("w.spinning=Math.abs(Fx)>lim*bite*1.02;","w.want=Fx;w.spinning=Math.abs(Fx)>lim*bite*1.02;")
r("w.spin+=w.om*dt;return}contacts++;","w.spin+=w.om*dt;w.ex=0;w.bb=0;return}contacts++;")
a=cls.index(" get fwd(){");cls=cls[:a]+''' /* off the gas in a slide the stick steers from where the car is GOING: let go and the front just rolls along and the car straightens; in holds it round; against brings it back */
 lifted(st,want,lock,vf){const L=(this.s.lift||0)*(this.off||0);if(!L||vf<3||this.contacts<3)return st;const u=this.w.dot(this.up),go=Math.atan2(this.v.dot(this.left)+u*(this.s.axle[0]-this.cz),vf),back=Math.atan2(this.v.dot(this.left)-u*(this.cz-this.s.axle[1]),vf),k=ss((Math.abs(back)-6*D)/(12*D)),x=cl(-want/lock,-1,1);return lerp(st,cl(go-x*BITE.OVER,-BITE.FAR,BITE.FAR),L*k)}
'''+''' aim(want,lock,vf){if(vf<3||this.contacts<3)return want;const go=Math.atan2(this.v.dot(this.left)+this.w.dot(this.up)*(this.s.axle[0]-this.cz),vf),back=Math.atan2(this.v.dot(this.left)-this.w.dot(this.up)*(this.cz-this.s.axle[1]),vf),k=this.s.bite*ss((Math.abs(back)-BITE.FROM)/(BITE.FULL-BITE.FROM)),x=cl(-want/lock,-1,1);
  /* x: the stick, to the right. A slide with the back out to the left has back > 0, and is steered into with x < 0 */
  let to=want;const into=-x*Math.sign(back);if(into>0)to=-x*lerp(lock,BITE.FAR,k);to+=BITE.CASTER*k*cl(go,-BITE.FAR,BITE.FAR);
  const ov=this.s.tq?lerp(BITE.FAR+BITE.OVER,BITE.OVER,ss((Math.hypot(this.v.x,this.v.z)-TYRE.SLOW)/(TYRE.QUICK-TYRE.SLOW))):BITE.OVER,far=cl(to,go-ov,go+ov);const e=(this.s.ease||0)*this.s.bite;if(Math.abs(back)>12*D){this.caught=Math.sign(back);this.build=0}const after=this.caught&&-x*this.caught>0;if(this.caught&&Math.abs(back)<7*D){this.build+=.0041667/(BITE.BUILD*(this.pace||1));if(this.build>=1||!after&&Math.abs(x)>.3)this.caught=0}const most=after?lerp(BITE.OVER,Math.abs(back)>7*D&&Math.sign(back)===this.caught?lerp(BITE.LEAST,BITE.CATCH,cl(Math.abs(back)/BITE.TAPER,0,1)):lerp(BITE.LEAST+(BITE.CATCH-BITE.LEAST)*.3,BITE.OVER,cl(this.build,0,1)),e):BITE.OVER;
  if(after&&e){const t2=cl(to,go-most,go+most);return cl(t2,-BITE.FAR,BITE.FAR)}
  const near=to;return cl(into>0?lerp(to,near,k*this.s.bite):lerp(to,far,this.s.bite),-BITE.FAR,BITE.FAR)}
'''+cls[a:]
open('og.js','w').write(head+consts+mid+open('tyre.js').read()+'TYRE.N0=1650*9.81/4;\n'+cls+tail)
