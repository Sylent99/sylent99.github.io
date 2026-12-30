/*
 * Manca: riding: how the board moves, lands and is drawn
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * Shared by the skate practice page (game/vehicle/index.html) and the desk-toy skateboard in the house (game/player/skate.js):
 * a plain script, not a module, because it, controls.js and ride.js all use each other's names. The page loads them as scripts; the house
 * wraps them in one function with its own ground, walls and input.
 */
function grindMagnet(dt,inp){if(!S.air)S.mag=null;if(!FEEL.magnet||!(inp.LT>.3||inp.RT>.3)||S.grind)return;
 const hv=Math.hypot(S.vel.x,S.vel.z);if(hv<.5)return;let best=null;
 for(const l of LINES){const rel=S.pos.clone().sub(l.a),t=rel.dot(l.dir);if(t<.2||t>l.len-.2)continue;
  const off=rel.dot(l.perp),range=.35+.25*FEEL.magnet;if(Math.abs(off)>range)continue;
  const along=Math.abs(S.vel.x*l.hd.x+S.vel.z*l.hd.z)/hv;if(along<.55)continue;   // travelling along it, not at it
  const ly=l.a.y+l.dir.y*t,above=S.pos.y+GR.contact-ly;if(above<-.05||above>1.2)continue;   // at or above the edge, coming down onto it
  const lineYaw=Math.atan2(-l.dir.z,l.dir.x);let d=S.yaw-lineYaw;d=Math.atan2(Math.sin(d),Math.cos(d));const ad=Math.abs(d),across=Math.min(ad,Math.PI-ad);
  if(across>.6&&across<1.0)continue;   // neither lined up (grind) nor sideways (slide)
  const score=Math.abs(off)/range+(1-along);if(!best||score<best.score)best={l,off,range,along,d,ad,across,score}}
 if(!best)return;const k=(1-Math.abs(best.off)/best.range)*best.along*FEEL.magnet;
 if(!S.mag||S.mag.l!==best.l)S.mag={l:best.l,side:Math.sign(best.off)||1};   // the side you came from, kept for this edge
 const goal=S.mag.side*.05,f=Math.min(1,dt*8*k);S.pos.addScaledVector(best.l.perp,(goal-best.off)*f);   // slide sideways to just over the edge, still on your side of it (frontside / backside read right)
 S.vel.addScaledVector(best.l.perp,-S.vel.dot(best.l.perp)*f);   // and stop drifting across it
 if(!S.rot||!S.rot.v){let e;   // turn toward lined up (grind) or square across (slide), whichever you're nearest
  if(best.across<.6){e=(best.ad<Math.PI/2?0:Math.sign(best.d)*Math.PI)-best.d}else e=Math.sign(best.d)*Math.PI/2-best.d;
  S.yaw+=e*Math.min(1,dt*4*k)}}
/* steering: trucks and four wheels (Beatrice, 28 Dec: the car's wheel physics, with a grip / hardness multiplier). The stick leans the deck; the lean turns each truck about its
   pivot and kingpin, front one way, back the other; then every wheel is asked, on its own, which way it points and which way it is really being dragged, and pushes
   sideways by the car's tyre curve (game/vehicle/cars.js). Nothing else turns the board: standing still it can't turn, and past its grip it slides.
   FEEL.hard: 1 = middling street wheels; soft (under 1) holds and carves tighter, hard slides sooner */
const SM=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const WHEEL={get GRIP(){return GRIP.boards},NOSE:.05,SHAPE:1.5,STIFF:16,TRACK:.088,TURN2:.06,get DAMP(){return GRIP.BOARDS===1?1.5:6},OVER:1.1,AHEAD:.9,BACK:14,KEEP:.8};   /* Urethane instead of ice blades: rolls freely along, holds hard across, so STIFF is high (full hold at 6 degrees of slip; the cars' tyres want more). GRIP is the one every ride shares (grip.js; it was 2.8 here), the same at every speed (Beatrice: "Weight and friction and speed are constants").
   TURN2: how hard you and the board are to turn (radius squared); OVER: a full lean asks for this much of what the wheels have; NOSE: how much weight a hard, fast carve puts on the front truck;
   AHEAD: how far, in g, the feet may turn the board ahead of the body; BACK: how quickly the back truck follows the front one; DAMP: turning dies away by itself at this rate (it was 6, which ate half of the shared grip); KEEP: the share of speed a carve gives back */
/* pumping on flat ground (Beatrice, 29 Dec). Your shoulders and hips have weight. Throw them one way and the board is shoved the other, against four wheels that hold sideways and are turned,
   and part of that shove points along the board. Carve side to side and it adds up; swing against the turn and it takes speed off. Nothing here adds speed by itself: TWIST and HIP are only how far
   the stick sends your shoulders (radians) and hips (metres), HZ how quickly they get there, and I how hard your upper body is to turn (per kilo of you) */
const PUMP={TWIST:1,HIP:.12,HZ:2.23,I:.016};
function pumpBody(dt,tT,hT,hz=PUMP.HZ){const w=Math.PI*2*hz,ta=w*w*(tT-S.th)-2*w*S.thV,ha=w*w*(hT-S.hip)-2*w*S.hipV;S.thV+=ta*dt;S.th+=S.thV*dt;S.hipV+=ha*dt;S.hip+=S.hipV*dt;return [ta,ha]}
function truckSteer(dt,x,speed){const g=9.8,P=GL.P||Math.tan(TRUCK.PIVOT),mu=WHEEL.GRIP/FEEL.hard,A0=GL.A||TRUCK.WB/2,A=A0*2/(1+GL.back),TW=GL.one?0:WHEEL.TRACK,cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),v2=Math.max(speed*speed,.01);
 const tv=cy*S.vel.x-sy*S.vel.z<-.05?-1:1,most=Math.min(Math.sin(FEEL.loose*Math.PI/180),mu*g*WHEEL.OVER*A/(P*v2));   // you can't lean further than the wheels can hold you
 /* the body goes first and it takes its time; the turn can only be as hard as the body is in to hold it, plus what the feet do by themselves. Slowly rolling that is all of it, so the feet steer.
    Fast, a carve builds as you lean, and to go from one side to the other you have to come up and over, like on a surfboard */
 const ask=x*most*v2*P/(A*g),hold=Math.tan(BODY_L.lean);S.wantG=ask;
 const got=Math.max(hold-WHEEL.AHEAD,Math.min(hold+WHEEL.AHEAD,ask)),want=Math.asin(Math.max(-most,Math.min(most,got*A*g/(P*v2)))),w=24*Math.sqrt(20/FEEL.loose),tight=w/24;   /* loose and tight are the bushings: loose leans further and comes back slowly, tight leans little and snaps back */
 S.leanV=(S.leanV||0)+(w*w*(want-S.lean)-2*w*(S.leanV||0))*dt;S.lean+=S.leanV*dt;S.leanB+=(S.lean-S.leanB)*Math.min(1,dt*WHEEL.BACK*tight);   // two sets of skates: the front one starts the turn and the back one comes after it
 const [twA,hipA]=GL.kind==='board'?pumpBody(dt,x*PUMP.TWIST,x*PUMP.HIP):[0,0];
 const n=8,h=dt/n,on=S.manual?(S.manual.type==='nose'?[1]:[-1]):[1,-1],ST={1:0,'-1':0};let pull=0;for(const e of [1,-1])ST[e]=Math.atan(Math.sin((e*tv>0?S.lean:S.leanB)*tv)*P*(e<0?GL.back:1))+GL.st[e>0?0:1];
 for(let k=0;k<n;k++){const c=Math.cos(S.yaw),q=Math.sin(S.yaw);let a=c*S.vel.x-q*S.vel.z,b=q*S.vel.x+c*S.vel.z,r=S.yawV||0,Fa=0,Fb=0,T=0;const off=Math.max(-.6,Math.min(.6,(Math.tan(BODY_L.lean)-S.lat/g)*2));   // a: along the board, b: to its right, r: turning right
  for(const e of on)for(const sd of [1,-1]){const u=a-r*sd*TW,v=b+r*e*A0,d=e*ST[e],cs=Math.cos(d),sn=Math.sin(d),al=u*cs+v*sn,sl=-u*sn+v*cs;   // how fast this wheel rolls, and is dragged sideways
   const N=g/(on.length*2)*(1+sd*tv*off)*(on.length>1?1+e*tv*BODY_L.nose*.2:1),F=-mu*N*Math.sin(WHEEL.SHAPE*Math.atan(WHEEL.STIFF*Math.atan2(sl,Math.max(Math.abs(al),1.2))));
   const fa=-F*sn,fb=F*cs;Fa+=fa;Fb+=fb;T+=e*A0*fb-sd*TW*fa}
  a+=Fa*h;b+=(Fb-hipA*tv)*h;r=(r+(T-PUMP.I*twA)/WHEEL.TURN2*h)*Math.exp(-WHEEL.DAMP*h);S.yawV=r;S.vel.x=c*a+q*b;S.vel.z=-q*a+c*b;S.yaw-=r*h;pull+=Fb/n}
 S.lat=pull*tv;const v1=Math.hypot(S.vel.x,S.vel.z);if(v1<speed&&v1>.01)S.vel.multiplyScalar((v1+WHEEL.KEEP*(speed-v1))/v1)}
/* the body on the board, on the car's suspension (cars.js: a spring, and a damper that lets it settle without bobbing), turned round: a car's body is thrown out of a corner, a skater leans
   into it to stand against the pull. Slowly rolling you stay upright and your feet steer; fast, the body has to come in (Beatrice, 28 Dec). A car rolls at once; a person takes about half a
   second to get their weight over, so the lean has a slow spring of its own (LEAN_HZ, no overshoot).
   lean: + = in to the right of where you roll, as far as it takes to stand against the pull. roll: what of that is shown. pitch: + = toward the way you roll. nose: the share of weight moved
   onto the leading truck. leg: the legs are the suspension, 0 straight, 1 fully down: they sink under the pull of a turn, take a landing, and push straight for a pop */
const BODY_L={HZ:1.9,DAMP:.6,LEAN_HZ:.95,LEG_HZ:2.3,LEG_DAMP:.5,lean:0,leanV:0,roll:0,pitch:0,pitchV:0,leg:.1,legV:0,nose:0,was:0,air:false};
function bodyRide(dt,inp){const w=Math.PI*2*BODY_L.HZ,g=9.8,sp=Math.hypot(S.vel.x,S.vel.z),G=S.air?0:S.lat/g,acc=dt>0?Math.max(-1,Math.min(1,(sp-BODY_L.was)/dt/g)):0;BODY_L.was=sp;
 const spring=(k,t,f=w,z=BODY_L.DAMP)=>{BODY_L[k+'V']+=(f*f*(t-BODY_L[k])-2*z*f*BODY_L[k+'V'])*dt;BODY_L[k]+=BODY_L[k+'V']*dt};
 const fast=SM(sp,2.5,9),hard=Math.min(1,Math.abs(G)/1.6);
 spring('lean',S.trucked?Math.atan(S.wantG||0):S.air?BODY_L.lean*.6:Math.atan(G)*.5,Math.PI*2*BODY_L.LEAN_HZ,1);BODY_L.roll=.52*Math.tanh(BODY_L.lean/.62)*(.35+.65*SM(sp,1.5,5));spring('pitch',S.air?0:.35*acc+.16*fast*hard-(inp.brake>.3&&sp>.3?.16:0),w*.8);if(S.air&&!BODY_L.air)BODY_L.legV-=5;BODY_L.air=S.air;spring('leg',S.air?0:Math.min(.95,.12+.55*S.crouch+.4*(Math.hypot(1,G)-1)+(inp.brake>.3&&sp>.3?.12:0)),Math.PI*2*BODY_L.LEG_HZ,BODY_L.LEG_DAMP);
 if(BODY_L.leg>1){BODY_L.leg=1;BODY_L.legV=Math.min(0,BODY_L.legV)}else if(BODY_L.leg<-.05){BODY_L.leg=-.05;BODY_L.legV=Math.max(0,BODY_L.legV)}
 BODY_L.nose=Math.max(-.2,Math.min(.2,WHEEL.NOSE*fast*hard+BODY_L.pitch*.15))}
/* landed crooked: until the board is within 20 degrees of where it's going (once the wheels have it, they keep it up to 37), the old easy grip swings it round and keeps your speed */
const lined=v=>{if(v<.05)return true;const a=Math.cos(S.yaw)*S.vel.x-Math.sin(S.yaw)*S.vel.z;return Math.abs(a)>v*(S.yawV?.8:.94)};
/* pushing off with a foot (Beatrice, 29 Dec: the board is motorised, a foot on the ground boosts the launch). Taken from clips of her own pushes: the weight goes onto the leading foot, which already
   points along the board; the other foot reaches down beside it, lands moving with the ground, and shoves back while the body folds over the front knee; it leaves off the toe. Then she gets SET, always in
   this order: the back foot comes on near the middle, the front foot turns across, the back foot slides out to the tail.
   x is along the way you roll, z out to the toe side, y over the ground: the pushing foot's sole, seen from the board. While it is down it stays where it is on the ground, so how long a push
   lasts is how fast you are going: at speed the ground has gone by before the leg can do much, which is why it only helps at the start.
   UNDER: faster than this the foot stays on. AGAIN: holding the motor below this keeps her pushing (uphill, or dragged down). BOOST: the most one push adds, at ACC */
const KICK={UNDER:8,AGAIN:4,BOOST:3,ACC:19,BACK:.34,SIDE:.21,LIFT:.15,NEXT:.34,EVERY:.7},KK={st:'on',t:0,T:1,x:-.3,z:0,y:.09,vx:0,vz:0,vy:0,a:null,b:null,w:0,open:0,turn:0,mid:0,fold:0,foldV:0,late:0,heel:0,lead:1,got:0,last:-9,ask:-9,wait:0,hits:0};
function kickGo(st,T,x,z,y,vx,vy){KK.st=st;KK.t=0;KK.T=T;KK.a=[KK.x,KK.z,KK.y,KK.vx,KK.vz,KK.vy];KK.b=[x,z,y,vx||0,0,vy||0]}
function stepKick(dt,inp,speed,now,edge){const K=KK,to=(k,t,r)=>{const d=t-K[k],m=r*dt;K[k]+=Math.abs(d)<m?d:Math.sign(d)*m};
 const can=!S.air&&!S.manual&&!S.slide&&!S.revert&&!S.grind&&!S.aHold&&!S.yHeldNollie&&!S.rm&&!BIKE.on&&!(inp.brake>.3);
 if(edge)K.ask=now;K.t+=dt;
 const want=can&&speed<KICK.UNDER&&(now-K.ask<.3||inp.motor>.5&&speed<KICK.AGAIN&&now-K.last>KICK.EVERY),reach=v=>.08+Math.min(.24,.035*v);
 if(!can){if(K.st!=='on'){K.st='on';K.t=9;K.mid=0}}
 else if(want&&(K.st==='on'||K.st==='back')){if(K.st==='on'){K.lead=speed>.3?(S.vel.dot(fwdOf(S.yaw))*Math.cos(RIDER.yawOff)<0?-1:1):1;K.x=K.lead>0?-.3+.18*K.mid:-.17;K.z=0;K.y=.09;K.vx=K.vz=K.vy=0}K.ask=-9;K.last=now;K.got=0;kickGo('swing',K.st==='back'?.24:KICK.LIFT,reach(speed),KICK.SIDE,0,-speed)}
 let add=0;
 if(K.st==='swing'||K.st==='off'||K.st==='back'){const u=Math.min(1,K.t/K.T),T=K.T,h=[2*u*u*u-3*u*u+1,(u*u*u-2*u*u+u)*T,3*u*u-2*u*u*u,(u*u*u-u*u)*T],dh=[(6*u*u-6*u)/T,3*u*u-4*u+1,(6*u-6*u*u)/T,3*u*u-2*u],A=K.a,B=K.b;
  ['x','z','y'].forEach((k,i)=>{K[k]=h[0]*A[i]+h[1]*A[i+3]+h[2]*B[i]+h[3]*B[i+3];K['v'+k]=dh[0]*A[i]+dh[1]*A[i+3]+dh[2]*B[i]+dh[3]*B[i+3]});
  if(K.st!=='back')K.z=Math.max(K.z,K.st==='off'?.17:0);if(K.st==='swing'&&u<.5)K.y=Math.max(K.y,.09*(1-u));   // over the edge of the deck, not through it
  if(u>=1){if(K.st==='swing'){K.st='down';K.t=0;K.y=0;K.hits++}
   else if(K.st==='off'){if(want||can&&inp.motor>.5&&speed<KICK.AGAIN){K.ask=-9;K.last=now;K.got=0;kickGo('swing',KICK.NEXT,reach(speed),KICK.SIDE,0,-speed)}else kickGo('back',.26,K.lead>0?-.12:-.17,0,.09)}
   else{K.st='on';K.t=0;K.mid=K.lead>0?1:0}}}
 if(K.st==='down'){K.x-=speed*dt;K.vx=-speed;K.vy=K.vz=0;K.y=0;
  if(K.got<KICK.BOOST){add=Math.min(KICK.BOOST-K.got,KICK.ACC*Math.min(1,K.t/.05)*dt);K.got+=add}
  if(K.x<-KICK.BACK||K.t>.7)kickGo('off',.17,-KICK.BACK-.05,.18,.15,0,0),K.a[3]=Math.max(-2.2,-speed*.5),K.a[5]=1.2}
 const on=K.st==='on',f=S.air?22:1;
 to('w',on?0:1,on?14*f/(f>1?1:1.6):16);to('open',on&&(K.t>.2||!can)?0:on?K.open:1,(on?7:11)*(can?1:1.3));to('turn',on||K.st==='back'?0:1,can?8:16);if(on&&K.open<.25)to('mid',0,can?5:16);
 const far=Math.max(0,Math.min(1,-K.x/KICK.BACK)),aim=!can?0:K.st==='swing'?.45:K.st==='down'?.55+.45*far:K.st==='off'?.8:K.st==='back'?.25:0,w=can?15:18;K.foldV+=(w*w*(aim-K.fold)-2*w*K.foldV)*dt;K.fold+=K.foldV*dt;
 to('late',K.st==='down'?far:K.st==='off'?.7:0,6);to('heel',K.st==='down'?SM(-K.x,.12,KICK.BACK):K.st==='off'?1:0,9);return add}
function step(dt,inp){
 if(GL.kind!=='board'){glideStep(dt,inp);return}
 if(FOOT.on){S.t+=dt;inp0=inp;footStep(dt,inp,S.t);return}   // on foot (foot.js)
 if(inp.stepBtn&&!prev.stepBtn&&footCanStepOff()){footOff();return}
 const now=S.t+=dt;inp0=inp;
 if(inp.V&&!prev.V)toggleBike();
 if(BIKE.on){BIKE.crash=Math.max(0,BIKE.crash-dt);bikeButtons(inp,now)}else buttons(inp,now);
 if(S.grind){grindSwitch(inp);stepGrind(dt,inp);if(S.grind){S.crouch=Math.max(0,S.crouch-dt*4);return}}
 const prevPos=S.pos.clone();
 const fwd=new THREE.Vector3(Math.cos(S.yaw),0,-Math.sin(S.yaw));
 let speed=S.vel.length();
 // steering: carve the heading; in the air the stick turns the board slowly
 /* slow, the board turns like a kickturn: weight on the tail, the nose comes up and swings round, so the slower you go the
    tighter it turns (on the spot when stopped). Fast, it's a carve. A powerslide steers too, a bit slower than a carve. */
 const slowK=S.air?0:Math.sqrt(1-SM(speed,.5,1.5));   // only near a stop: rolling, the trucks steer
 /* a kickturn is a pivot, not a steer: near a stop with the stick pushed, the deck swings round on its tail (the nose up
    like a manual) while your momentum carries straight on, then you peel off the new way as it comes back down — the way
    a revert or a rail whip does. While the deck is coming round the wheels aren't gripping (see pivT below), so the board
    keeps its line instead of arcing. A manual pivot on the right stick is the same. */
 const pivotHold=(!S.air&&!S.manual&&!S.slide&&!S.grind&&!S.grab&&!BIKE.on&&Math.abs(inp.lx)>.3&&speed<1)||!!(S.manual&&S.manual.spin);
 S.pivT=(S.pivT||0)+((pivotHold?1:0)-(S.pivT||0))*Math.min(1,dt*(pivotHold?9:4));
 const turn=(S.manual&&(S.manual.spin||S.manual.toe)||!DPAD.on&&!S.air&&(S.aHold||S.yHeldNollie)?0:inp.lx)*FEEL.turn*(S.air?.6:S.slide&&S.slide.on?.7:1+FEEL.kick*slowK*slowK);
 if(!S.air&&!S.manual&&!S.slide&&!BIKE.on){const k=Math.abs(inp.lx)*slowK*slowK;S.kick=(S.kick||0)+(k-(S.kick||0))*Math.min(1,dt*12);   // how far the nose is lifted for it
  // tic-tac: rock the stick side to side when slow and each swing nudges you forward
  const sd=Math.abs(inp.lx)>.6?Math.sign(inp.lx):0;if(sd&&S.ticSide&&sd!==S.ticSide&&now-S.ticT<.6&&speed<3.5){const d=speed>.3&&S.vel.dot(fwd)<0?-1:1;S.vel.addScaledVector(fwd,d*FEEL.ticTac);if(!S.ticShown||now-S.ticShown>1.5){showTrick('Tic-tac','rock the stick side to side');S.ticShown=now}}
  if(sd){if(sd!==S.ticSide)S.ticT=now;S.ticSide=sd}}else S.kick=0;
 S.trucked=false;
 if(BIKE.on){if(S.air)bikeAir(dt,inp)}
 else if(S.air&&S.rot){const da=S.rot.v*dt;S.yaw+=da;S.rot.a+=da}
 else if(S.trucked=!S.air&&!S.slide&&!S.rm&&!S.revert&&!(S.manual&&(S.manual.spin||S.manual.toe||!/^(manual|nose)$/.test(S.manual.type)))&&lined(speed)){truckSteer(dt,!DPAD.on&&(S.aHold||S.yHeldNollie)?0:inp.lx,speed);if(!S.manual)S.yaw-=turn*slowK*slowK*dt}
 else S.yaw-=turn*dt;
 if(!S.trucked){const q=Math.exp(-dt*14);S.lean*=q;S.leanB=S.lean;S.leanV=0;S.lat=S.yawV=S.wantG=0;S.th*=q;S.hip*=q;S.thV=S.hipV=0}
 bodyRide(dt,inp);
 if(!S.air&&BIKE.on){bikeDrive(dt,inp)}
 else if(!S.air){
  // push up to push speed, slow with the stick back, then coast
  /* pushing adds speed the way you're already rolling, along the board (nose or tail first, whichever leads);
     from a stop it goes toward the rider's front foot. So a 180 never makes a push throw you backwards. */
  const slopeA=S.rm?rampAt(S.pos.x,S.pos.z).a:0,shove=stepKick(dt,inp,speed,now,inp.motor>.5&&!(prev.motor>.5)||S.kickTap===now);
  /* the left stick is the motor: pull it back and the board drives off (a flick is one kick, holding it keeps kicking),
     push it up and you drag a foot to brake. The drive follows whichever end of the board leads, so pulling back goes
     forwards normal or fakie. A lone tap of left / right on the d-pad (X / B) is still one kick, too (pressTok). */
  if(inp.motor>.5&&!(prev.motor>.5))S.kickUntil=now+.35;if(inp.motor>.5)S.kickUntil=Math.max(S.kickUntil||0,now+.05);
  const kick=now<(S.kickUntil||0)&&!S.manual&&!S.aHold?1:0,pushAmt=Math.max(inp.motor,kick),brakeAmt=Math.max(0,inp.brake);
  if(Math.abs(slopeA)<.08&&pushAmt>.3&&speed<FEEL.push){let dir=fwd.clone();
   if(speed>.3){if(S.vel.dot(fwd)<0)dir.negate()}else if(Math.cos(RIDER.yawOff)<0)dir.negate();
   S.vel.addScaledVector(dir,FEEL.accel*pushAmt*dt)}
  if(shove){const d=speed>.3?(S.vel.dot(fwd)<0?-1:1):Math.cos(RIDER.yawOff)<0?-1:1;S.vel.addScaledVector(fwd,d*shove)}
  if(brakeAmt>.3)S.vel.multiplyScalar(Math.max(0,1-2.2*brakeAmt*dt));
  speed=S.vel.length();
  if(speed>0){const loss=FEEL.coast*dt+.0012*speed*speed*dt;S.vel.multiplyScalar(Math.max(0,speed-loss)/speed)}
  // grip: the travel direction swings toward the nose, keeping speed (low grip = slides like it's on air).
  // A pivot has no grip at all while the deck comes round: you keep your line, and pick up the new one as it settles.
  speed=S.vel.length();
  if(speed>.01&&!(S.trucked&&(S.pivT||0)<.05)){const a=Math.atan2(-S.vel.z,S.vel.x);let d=S.yaw-a;d=Math.atan2(Math.sin(d),Math.cos(d));
   const back=Math.abs(d)>Math.PI/2;   // rolling backwards stays backwards
   const target=back?S.yaw+Math.PI:S.yaw;let e=target-a;e=Math.atan2(Math.sin(e),Math.cos(e));
   let de=e*Math.min(1,FEEL.grip*(1-(S.pivT||0))*dt);
   /* in a powerslide the wheels have let go: what little they hold is spread between slowing you (stepSlide) and bending your line, so fast you slide on nearly straight */
   if(S.slide&&GRIP.BOARDS===1){const m=GRIP.skid(FEEL.hard)*Math.max(.25,Math.abs(Math.cos(S.slide.off)))/speed*dt;de=Math.max(-m,Math.min(m,de))}
   const na=a+de;S.vel.set(Math.cos(na)*speed,0,-Math.sin(na)*speed)}
 }
 if(S.air)stepKick(dt,inp,speed,now,false);
 // vertical: airy gravity, extra float near the top
 if(S.air){
  if(S.vy>0&&S.vy-FEEL.grav*dt<=0){S.apexT=now;S.landA=predictLand(S.vy).a}
  if(S.vy<0&&S.landA!=null)S.tilt+=(S.landA-S.tilt)*Math.min(1,dt*3.5);   // line the board up with the landing
  const tr0=S.trick,busy=tr0&&((tr0.under&&S.tt<tr0.under.t0+tr0.under.d)||(tr0.style&&!tr0.added&&(S.seq.length>0||S.aHold))||(tr0.imp&&S.tt<tr0.imp.t0+tr0.imp.d)||(tr0.flip&&S.tt<tr0.ft0+tr0.fd)||(tr0.spin&&S.tt<tr0.st0+tr0.sd));
  if(!BIKE.on)fitToAir();
  const g=FEEL.grav*(Math.abs(S.vy)<1.1?1-FEEL.hang*.6:1)*(busy&&S.vy<0&&!FEEL.fit?.3:1);S.vy-=g*dt;S.pos.y+=S.vy*dt;S.tt+=dt;
  if(!BIKE.on){if(inp.LB)S.grab=inp.ry<-.5||inp.rx<-.5?'Tail grab':'Indy';else if(inp.RB)S.grab=inp.ry<-.5?'Tuck knee':inp.ry>.5||inp.rx>.5?'Nose grab':'Melon';else S.grab=null;
  if(S.grab&&!S.grabShown){S.grabShown=true;addHist(S.grab,inp.LB?'LB':'RB');showTrick(S.trick?S.trick.name+' + '+S.grab:S.grab,'')}}
  S.pos.addScaledVector(S.vel,dt);
  // leaning out over the deck is a fresh push of the stick forward in the air (holding it from pushing up the face doesn't count)
  if(S.vertLip){const L=S.vertLip;if(inp.ly<.3)L.armed=true;else if(L.armed&&inp.ly>.6){S.vertLip=null;S.vel.x+=L.dir*1.6;showTrick((S.trick?S.trick.name+' · ':'')+'leaned out','stick forward in the air')}}
  // held just inside the vertical face, so you come down onto it and roll on (not 15 cm in, onto the curve)
  if(S.vertLip){const L=S.vertLip,clear=R_OFF+.01;if(S.pos.y>L.top){const out=(S.pos.x-(L.wallX-L.dir*clear))*L.dir;if(out>0){S.pos.x-=L.dir*out;if(S.vel.x*L.dir>0)S.vel.x=0}}}   // falls back into the ramp
  if(!BIKE.on)grindMagnet(dt,inp);
  if(!BIKE.on&&S.vy<=0&&tryLock(prevPos,inp))return;
  if(rampCatch()){land(now)}else{
  const gy=groundAt(S.pos.x,S.pos.z);if(S.pos.y<=gy&&S.vy<0){S.pos.y=gy;S.tilt=0;land(now)}}
 }else{if(!S.rm){const G=groundGrad(S.pos.x,S.pos.z);S.vel.x-=FEEL.grav*G.x*dt;S.vel.z-=FEEL.grav*G.z*dt;S.vyG=S.vel.x*G.x+S.vel.z*G.z}else S.vyG=0;   // slopes pull you down them; how fast you're rising
  const gy=groundAt(S.pos.x,S.pos.z);
  if(!S.rm&&S.pos.y>gy+.08){S.air=true;S.vy=Math.max(0,S.vyG||0);S.tt=0;S.trick=null;S.rot=null;S.manual=null;S.vertLip=null}   // rolled off a ledge, a stair or the top of a kicker
  else if(Math.abs(gy-S.pos.y)<.08)S.pos.y=gy;else S.pos.y+=(gy-S.pos.y)*Math.min(1,dt*10);S.grab=null;S.pos.addScaledVector(S.vel,dt);rampGround(dt)}
 collide();
 S.crouch=Math.max(0,S.crouch-dt*4);
 if(S.manual){if(S.air)S.manual=null;else updateManual(dt,inp)}
 stepSlide(dt);if(S.stumble>0)S.stumble=Math.max(0,S.stumble-dt*1.6);if(S.slap){S.slap.t+=dt;if(S.slap.t>.09)S.slap=null}if(S.stompLeg){S.stompLeg.t+=dt;if(S.stompLeg.t>.25)S.stompLeg=null}if(S.flipOut){S.flipOut.t+=dt;if(S.flipOut.t>.3)S.flipOut=null}
 if(S.revert){S.revert.t+=dt;if(S.revert.t>=.35){S.yaw+=Math.PI*S.revert.dir;S.revert=null}}
}
let inp0={LT:0,RT:0};
function land(now){
 if(BIKE.on)bikeLand();
 const buf=S.buf.filter(e=>now-e.t<=FEEL.buffer);S.buf=[];
 BODY_L.legV+=Math.min(14,Math.max(0,-S.vy)*2.2);   // the legs take it
 S.air=false;S.vy=0;S.landT=now;S.grabShown=false;S.landA=null;S.airT=null;S.vertLip=null;
 const tr=S.trick;if(tr){const done=tr.caught||((!tr.under||S.tt>=tr.under.t0+tr.under.d)&&(!tr.imp||S.tt>=tr.imp.t0+tr.imp.d)&&(!tr.hosp||S.tt>=tr.hosp.t0+tr.hosp.d)&&(!(tr.flip||tr.from)||S.tt>=tr.ft0+tr.fd)&&(!tr.spin||S.tt>=tr.st0+tr.sd));
  // a shove-it leaves the board's physical nose at the back. That's not fakie: nothing in the sim changes. Only the
  // model keeps the half turn, so the kicks, stripe and logo end up where the spin left them
  if(tr.spin&&Math.round(Math.abs(tr.spin)/180)%2===1)board.rotation.y+=Math.PI
  if(!done)showTrick(tr.name,'sketchy: landed before it finished')}
 if(S.rot){const R=S.rot,want=R.target?Math.sign(R.v)*R.target:0,short=Math.abs(want-R.a)>.6,n=short?Math.round(want/Math.PI):Math.round(R.a/Math.PI),off=n*Math.PI-R.a;S.yaw+=off;S.rot=null;
  if(short){S.vel.multiplyScalar(FEEL.sketchyKeep);S.stumble=1;S.crouch=1}   // came down before it finished: forced round, sketchy
  const deg=Math.abs(n)*180,fs=Math.sign(R.a)*R.fsDot>0;
  if(tr&&(deg||R.fakie)){const nm=rotName(tr.name,deg,fs,R.fakie);if(nm!==tr.name){tr.name=nm;
   showTrick(nm,short?'sketchy: under-rotated':deg?'wound up':'');const top=$('hist').firstChild;if(top)top.textContent=top.textContent.replace(/  .*$/,'  '+nm)}}
  else if(tr&&short)showTrick(tr.name,'sketchy: under-rotated')}
 const land=tr&&tr.land,side=tr&&tr.landSide;
 if(tr)copyOnLand(tr,now);
 S.trick=null;S.crouch=Math.max(S.crouch,.9);
 /* landing a board that's still upside down isn't a bail: you stomp it back over, but it's sketchy. You lose speed, the
    board kicks over under you and you wobble for a moment. Flicking it back yourself (B / X in the air) is the clean way. */
 const sketchy=why=>{S.vel.multiplyScalar(FEEL.sketchyKeep);S.crouch=1;S.flipOut={t:0,from:'casper',side:1};S.stumble=1;
  const nm=(tr?tr.name:'Darkslide')+' (sketchy)';showTrick(nm,why);const top=$('hist').firstChild;if(top)top.textContent=top.textContent.replace(/  .*$/,'  '+nm)};
 if(S.darkFall){S.darkFall=false;sketchy('came off upside down: flick it back over first for a clean one')}
 else if(land==='casper')sketchy('landed it upside down: flick it back over (B / X) for a clean one')   // no caspers: a dark catch has to be flicked back over before you land
 else if(land){const held=inp0.LT>.5||inp0.RT>.5;startManual(land==='primo'&&held?'coco':land,side)}
 // landing on the wheels with both triggers held from the air: straight into a manual (LT harder) or a nose manual (RT harder). Pressing it fresh just after landing is still a revert.
 else if(!BIKE.on&&!S.grind&&!S.rm&&inp0.LT>.3&&inp0.RT>.3&&!manAY()){const t=inp0.LT>=inp0.RT?'manual':'nose';startManual(t);showTrick((tr?tr.name+' to ':'')+(t==='manual'?'manual':'nose manual'),'both triggers held')}
 if(now-S.revertBuf<.3)startRevert()
 // replay what was pressed just before touching down: the next trick starts the moment you land
 if(buf.length&&!BIKE.on){S.seq=[];S.aHold=null;for(const e of buf){const first=!S.seq.length;pressTok(e.b,inp0,now,e.src==='Y');if(first&&(e.b==='X'||e.b==='B')&&S.seq.length)S.firstDown=e.t;   // a nollie pop stays a nollie; an X / B held since the air counts as held
   if(e.b==='A'&&!inp0[e.src]&&S.aHold)releaseA(now)}}}

/* ---------------------------------------------------------------- how the board looks this frame */
const _gn=new THREE.Vector3(),_qn=new THREE.Quaternion(),_qz=new THREE.Quaternion(),WPOS=new THREE.Vector3(),ZAX=new THREE.Vector3(0,0,1),YAX=new THREE.Vector3(0,1,0),_qy=new THREE.Quaternion();
function pose(){
 if(GL.kind!=='board'){glidePose();return}
 let tiltA=S.air?(S.tilt||0):0;
 if(S.rm&&!S.air){const r=rampAt(S.pos.x,S.pos.z);pivot.position.copy(r.p);tiltA=r.a}else pivot.position.copy(S.pos);
 WPOS.copy(pivot.position);pivot.position.y+=Math.sin(S.t*2.1)*.012*(S.air||S.rm?0:1);
 let roll=0,yaw=0,pitch=0,lift=0,hospX=0,hospZ=0,hospY=0,hospP=0,hospPX=null;
 const tr=S.trick;
 if(tr&&S.air){
  if(tr.caught){const k=ease(clamp01((S.tt-tr.caught.t)/(tr.caught.dur||.08)));roll=tr.caught.roll0+(tr.caught.roll-tr.caught.roll0)*k;yaw=tr.caught.yaw0+(tr.caught.yaw-tr.caught.yaw0)*k}
  else{const k=clamp01((S.tt-tr.ft0)/tr.fd);roll=boardRollNow(tr);
   if(tr.under){const u=clamp01((S.tt-tr.under.t0)/tr.under.d);roll-=tr.under.sign*Math.PI*2*ease(u)}
   /* hospital flip (goofy A B X): it starts as a kickflip and gets caught on its side like a primo; the front foot scoops
      the griptape and the board wraps round that foot the opposite way to a front foot impossible (end over end, pivoting
      on the foot), then rolls back flat, grip up. */
   if(tr.hosp){const H=tr.hosp,k=clamp01((S.tt-H.t0)/H.d),side=H.sg*Math.PI/2;
    if(k<.25)roll=H.r0+(side-H.r0)*ease(k/.25);
    else if(k<.85){roll=side;const q=ease((k-.25)/.6),lead=Math.cos(RIDER.yawOff)*(tr.nollie?-1:1);hospP=lead*Math.PI*2*q;hospPX=tr.nollie?-.3:.17}
    else roll=side*(1-ease((k-.85)/.15));
    lift+=.12*Math.sin(Math.PI*k)}}
 if(tr.imp){const I=tr.imp,k=clamp01((S.tt-I.t0)/I.d),e=ease(k);   // even turn: no hang at the end
   const lead=Math.cos(RIDER.yawOff)*(tr.nollie?-1:1),dir=I.front?-lead:lead;
   // the popping foot is at the back (front for a nollie); a front foot impossible wraps around the other one
   const popX=tr.nollie?.17:-.3,px=I.front?(tr.nollie?-.3:.17):popX,a=dir*Math.PI*2*e;   // exactly under the wrapping foot
   I.a=a;I.px=px;yaw+=I.y0*(1-ease(clamp01(k/.4)))}
 if(!tr.caught&&!tr.imp){const k=clamp01((S.tt-tr.st0)/tr.sd);yaw=tr.spin*Math.PI/180*(tr.flip||tr.sFrom?spinCurve(k,tr.sFrom||0):ease(k))}   // with a flip, the spin follows the same curve so they read as one motion
  yaw+=hospY;   // the hospital flip's swing back
  /* every trick: pop → the board rockets up off the popping end → the sliding / flicking foot levels it out. The flip itself starts
     as the level-out starts, which is what makes kickflips possible. lead = +1 when the end under the front foot rises */
  const lead=Math.cos(RIDER.yawOff)*(tr.nollie?-1:1),R0=FEEL.rocketT,LV=FEEL.rocketT+FEEL.levelT;
  if(tr.style!=='nocomply'&&!(tr.from&&tr.from.type==='primo'&&!tr.flip)){const rk=(tr.spin&&!tr.flip?.5:1)*(tr.style==='fastplant'?.6:1);
   const r=FEEL.rocket*rk*(S.tt<R0?ease(S.tt/R0):1-ease(clamp01((S.tt-R0)/(LV-R0))));pitch=lead*r;lift+=.4*Math.sin(r)}
  if(tr.style==='fastplant')pitch+=.25*Math.sin(Math.min(1,S.tt/.5)*Math.PI);
  if(tr.style==='nocomply'){const up=Math.min(1,S.tt/.1);let hold=1;
   if(tr.added){hold=1-Math.max(0,Math.min(1,(S.tt-tr.t0)/((tr.flip?tr.fd:tr.sd)||FEEL.flipT)))}   // levels out while the trick turns
   else if(S.tt>FEEL.addWin){hold=1-Math.min(1,(S.tt-FEEL.addWin)/.22)}   // no trick: level out after the add window
   const r=1.15*up*(hold*hold*(3-2*hold));pitch+=lead*r;lift+=.4*Math.sin(r)}}
 if(S.grab)pitch+=S.grab==='Tuck knee'?.18:S.grab==='Melon'?-.1:.06;
 if(S.revert){const k=S.revert.t/.35;yaw+=Math.PI*S.revert.dir*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2)}
 if(S.manual&&!S.air){const m=S.manual;
  if(m.type==='casper'){roll+=Math.PI;pitch+=.32+m.bal;lift+=.4*Math.sin(.32+m.bal)+.03}   // upside down, tail on the ground
  else if(m.type==='primo'){roll+=m.side*Math.PI/2+m.bal*.5;lift+=.11+.015*Math.sin(m.t*31)*Math.min(1,S.vel.length()/3)}   // on its side rail, chattering as it slides
  else if(m.type==='coco'){const a=m.side*(Math.PI/2*.78)+m.bal;roll+=a;lift+=.1*Math.sin(Math.abs(a))+.02}   // up on the edge of its wheels, rolling
  else{const a=Math.max(0,.24+m.bal),sg=m.type==='nose'?-1:1;pitch+=sg*a*Math.min(1,m.t/.12);lift+=.235*Math.sin(Math.abs(pitch))}}   // pivot on the wheels that stay down
 if(S.flipOut){const k=1-ease(clamp01(S.flipOut.t/.3));roll+=(S.flipOut.from==='casper'?Math.PI:S.flipOut.side*Math.PI/2*(S.flipOut.amt||1))*k;lift+=.1*Math.sin(Math.PI*k)}   // flipping back over
 if(S.slide)yaw+=S.slide.off;
 if(S.darkFall&&S.air)roll+=Math.PI;
 if(S.stumble>0&&!S.air){roll+=.14*S.stumble*Math.sin(S.t*23);pitch+=.05*S.stumble*Math.sin(S.t*17)}   // sketchy landing wobble
 if(S.grind){const P=GPOSE[S.grind.type];pitch+=P.p;roll+=S.grind.bal*.6+(P.dark?Math.PI:0)}   // grinding: tipped onto the truck, leaning with the balance
 if(S.kick&&!S.air&&!S.manual){const kp=(isFakie()?-1:1)*.34*S.kick;pitch+=kp;lift+=.235*Math.sin(Math.abs(kp))}   // kickturn: the nose comes up
 if(S.slap&&!S.air){const k=1-clamp01(S.slap.t/.09);pitch+=S.slap.pitch*k*k;lift+=.235*Math.sin(Math.abs(S.slap.pitch))*k*k}   // quick slap down
 pitch-=S.crouch*.06;lift-=S.crouch*.03;
 if(!S.air&&!S.grind){const sp=S.vel.length(),amp=clamp01((sp-FEEL.wobbleAt)/4)*(inp0.ly<-.3?.3:1);S.wobP=(S.wobP||0)+(7+sp*.6)*.016;if(amp>0)roll+=amp*.07*Math.sin(S.wobP)}   // speed wobble
 {const tgt=_gn.set(0,1,0);if(!S.air&&!S.rm&&!S.grind){const G=groundGrad(S.pos.x,S.pos.z);tgt.set(-G.x,1,-G.z).normalize()}
  S.gN=S.gN||new THREE.Vector3(0,1,0);S.gN.lerp(tgt,S.air?.05:.35).normalize();_qn.setFromUnitVectors(YAX,S.gN)}   // sloped ground (banks, kickers)
 pivot.quaternion.copy(_qn).multiply(_qz.setFromAxisAngle(ZAX,tiltA)).multiply(_qy.setFromAxisAngle(YAX,S.yaw));   // tilted to the ramp (or the tilt you left it with), then your heading
 if(BIKE.on){const p=BIKE.pitch,P0=p>=0?BK.rear:BK.front,c=Math.cos(p),sn=Math.sin(p),in_=BIKE.inner;   // wheelie about the back axle, stoppie about the front
  in_.rotation.z=p;in_.position.set(P0.x-(P0.x*c-P0.y*sn),P0.y-(P0.x*sn+P0.y*c),0);BIKE.G.rotation.x=BIKE.lean*.45;
  const vF=S.air?0:S.vel.dot(fwdOf(S.yaw));BIKE.wheelA-=vF/.25*.016;BIKE.wR.rotation.z=BIKE.wheelA;if(!(p<0&&!S.air))BIKE.wF.rotation.z=BIKE.wheelA;BIKE.wF.rotation.y=-BIKE.steer*.5}
 let wx=0;if(hospPX!=null){const a=hospP,px=hospPX,py=deckY(px)+.032,c=Math.cos(a),sn=Math.sin(a);pitch+=a;wx=px-(px*c-py*sn);lift+=py-(px*sn+py*c)}   // the hospital flip's wrap: turned about the front foot
 if(tr&&S.air&&tr.imp&&tr.imp.a!=null){const a=tr.imp.a,px=tr.imp.px,py=deckY(px)+.032,c=Math.cos(a),sn=Math.sin(a);pitch+=a;wx=px-(px*c-py*sn);lift+=py-(px*sn+py*c)}   // turn about the foot on the deck: the foot is the axle
 trickRot.rotation.set(RIG.lean+roll,yaw,pitch,'YZX');trickRot.position.set(wx+hospX,lift,hospZ)}

