/* ---------------------------------------------------------------- the car, on a kitchen floor */
/* It is the game's cruiser, the size of a toy: the kitchen is 24 times as big to it. With every slider at 1 it is the game's own car. `pace` is how much sooner its weight, grip and pull act:
   1 is a big car, 4.9 is what real gravity does to something 22 cm long. What hands do (how fast the wheels turn) stays in ordinary time.
   No tap: the held drift, which had to be started by hand, is switched off (Beatrice, 30 Dec: "I didn't want tap to drift"). Slides come from the tyres. */
const K=1/24,OF={},keep=(o,...k)=>{for(const n of k)OF[n]=o[n]};
keep(FEEL,'COUNTER','CATCH','LEVER','LOCK','LOCK_FAST','STEER_IN','STEER_OUT');keep(SWAY,'PITCH','ROLL','HZ');keep(WT,'BRAKE','LAUNCH');
const DEFAULTS={pace:1,weight:1,lean:1,front:1,rear:1,torque:1,split:1,assist:1,lock:1,servo:1,throw:0,settle:0,swap:0,carve:0,flow:0,shell:1,axle:0,bite:0,ease:0,low:0,even:0,turbo:0,flick:0,lift:0,smooth:0,boost:0,tyre:0,hard:55,tw:8,td:24,pure:0,swing:0,com:0,sway:1};
DR.MIN=1e9;HK.JT=1e9;HK.LOW=-1;   /* no scripted spins: not from a brake tap, not from reversing with the wheel turned */
const SPEC=()=>({wf:.55,lift0:1.5,mass:1650,half:[.90,2.66],axle:[1.652,-1.323],track:.76,r:.373,top:1.46,torque:345,gears:[2.75,1.57,1],final:3.08,red:4800,vmax:185,split:1,gf:1,gr:1});
/* the weight throwing the back out: the body as it is drawn, so what you see is what the tyres feel. Nose down (letting off, braking) lifts the back; rolling over from one side to the other shoves it.
   NOSE: grip lost for each degree the nose is down; ROLL: for each degree a second the body is swinging; MOST: never more than this */
const THROW={NOSE:.09,ROLL:.006,MOST:.38};
function loosen(c,p){if(!p.throw)return 0;const v=c.sw.v,vel=(v[1]+v[3]-v[0]-v[2])/4/(c.s.track*1.745),back=Math.sign(vel)!==Math.sign(c.sw.roll)&&Math.abs(c.st)<.12,rate=Math.abs(vel)*(back?1-p.settle:1);   /* rocking back upright is not a throw */
 return Math.min(THROW.MOST,p.throw*(THROW.NOSE*Math.max(0,c.sw.pitch)+THROW.ROLL*rate))*cl(Math.abs(c.v.dot(c.fwd))/6-.5,0,1)}
/* THE SIDE TO SIDE. A slide ends when the back tyres grip again, and all at once they whip the car past straight and out the other way. `settle` slows only that: how fast a slide may close, less and
   less the nearer it is to straight, so it runs out where the car points. It never slows a slide going out, and does not steer. CLOSE: share of the slide it may lose in a second, EASE: rad/s on top */
const SETTLE={FROM:2.5*D,CLOSE:3.2,EASE:.12,HOLD:.7};
/* SWAPPING SIDES. Steering hard against a slide first puts the weight back on the outside tyres (BITE), so the back starts coming at once. If the stick is still held over as the car passes straight, that is not a
   catch, it is a swap: settling lets go, the weight goes over and the back is let loose the other way (LOOSE), out to about AIM degrees for a full stick and no quicker than it can be met there */
const SWAP={STICK:.6,BITE:.5,WAIT:.07,LOOSE:.24,AIM:26*D,RATE:5,LAST:1.6};
/* LETTING OFF IN A DRIFT ("when I let go of throttle while drifting and hard steer, the way the car moves is wonky"). The front pointed itself and ignored the stick, and the back's grip lurched. HOLD: how much more the back holds
   off the gas; EVEN: how much of the swap's sudden bite is taken out; CALM: how much less a flick loosens; TIME: seconds for it to come on, so nothing jumps */
const LIFT={HOLD:.12,EVEN:.7,CALM:.6,TIME:.12,CLOSE:2.2,EASE:.35};
/* SMOOTH, and boost by its curve (Beatrice, with a graph of torque against revs: "Can we make the throttle and turbo throttle response smoother"). ON, OFF: seconds the engine takes to follow the trigger; CURVE: the shape of the trigger, 1 is even all
   the way; LEAST, SHARE: how the boost itself goes by the trigger, so with A held the gas sets how far the back comes out. BOOST: what A gives, by kind. UP, DOWN: seconds to build and to go; LOW: its share at low revs, TOP: at high, and the revs (share of the red line) it climbs between */
const SMOOTH={ON:.11,OFF:.07,CURVE:1,LEAST:.25,SHARE:1.15};
/* A only ever turns the wheels harder; the tyres decide what comes of it. Nothing pushes the car (Beatrice, 31 Dec: "I never asked for boost to push the whole car"). PULL: how much harder, with the smooth throttle */
const BOOSTG={PULL:1};
const BOOST=[{name:'turbo',UP:.42,DOWN:.3,LOW:.25,TOP:1.12,FROM:.3,TO:.72},{name:'twin screw',UP:.16,DOWN:.2,LOW:.78,TOP:1,FROM:.2,TO:1},{name:'centrifugal',UP:.2,DOWN:.22,LOW:.2,TOP:1.05,FROM:.4,TO:1},{name:'none',UP:.2,DOWN:.2,LOW:0,TOP:0,FROM:0,TO:1}];
/* TURBO (Beatrice: "maybe A can be a turbo button, allowing that extra spin to break loose"). Held, the back axle locks and the motor pulls PULL harder, and the spinning tyres hold LOOSE less; let go, it is the gripping car again.
   IN, OUT: seconds to come on and to go */
const TURBO={PULL:.6,LOOSE:.12,IN:.06,OUT:.18};
/* FROM SIDE TO SIDE, THE RIGHT WAY ROUND. Thrown across, the slide used to grow for half a second and then collapse ("It's like they're backwards"). Now it starts to close at once and closes slower the
   nearer it is to straight. GO: how much of the slide it loses in a second; PUSH: how hard the car may be turned to do that; only while the steering is held against the slide */
const EVEN={GO:1.6,EASE:.15,PUSH:3.2,FROM:6*D};
function even(c,p,dt){if(!p.even||c.smoke||c.in.hand||c.contacts<3)return;const u=c.v.dot(c.fwd),x=c.raw;if(u<3)return;const b=Math.atan2(c.v.dot(c.left)-c.w.y*(c.cz-c.s.axle[1]),u),o=Math.sign(b),A=Math.abs(b);
 if(A<EVEN.FROM*.3||x*o>-.25){return}const vv=Math.max(4,c.v.x*c.v.x+c.v.z*c.v.z),path=cl((c.v.z*c.acc.x-c.v.x*c.acc.z)/vv,-3,3),want=path+o*(EVEN.GO*A+EVEN.EASE),k=p.even*Math.min(1,-x*o)*cl(A/EVEN.FROM,0,1);
 c.w.y+=cl((want-c.w.y)*Math.min(1,dt*14),-EVEN.PUSH*dt,EVEN.PUSH*dt)*k}
/* THE SCANDINAVIAN FLICK (Beatrice: "Switching sides has a middle part where it grips and feels like it's on rails"). Turn one way and the weight loads up on that side (LOAD: it fills in FILL seconds). Throw the stick
   hard over (STICK) and that weight comes across: while it does, the back tyres hold LOOSE less, and nothing settles or grips the car as it passes straight. The harder it was loaded, the more. It lasts LAST seconds with the
   stick held over and is gone in DROP seconds when the stick comes back, so a catch is still a catch. Small steering never does it: MIN is the least load that counts, and MPH the least speed */
const FLICK={LOAD:.85,FILL:.12,MIN:.35,STICK:.7,LOOSE:.3,NEAR:3*D,LAST:.55,DROP:.07,MPH:20,AIM:32*D,RATE:4,STOP:30,MORE:14*D};
function flick(c,p,dt){const q=p.pace,x=c.raw;if((c.stop||0)>0){c.stop-=dt/q;if(Math.abs(x)<.4&&!(c.tb>.3)){const vv=Math.max(4,c.v.x*c.v.x+c.v.z*c.v.z),path=cl((c.v.z*c.acc.x-c.v.x*c.acc.z)/vv,-3,3),u=Math.max(3,c.v.dot(c.fwd)),b=Math.atan2(c.v.dot(c.left)-c.w.y*(c.cz-c.s.axle[1]),u);c.w.y+=(path+b*3-c.w.y)*p.flick*Math.min(1,dt*FLICK.STOP)}else c.stop=0}if(!p.flick||c.smoke||c.contacts<3){c.fl=0;c.load=0;c.fdir=0;return}
 const u=c.v.dot(c.fwd),side=cl(-c.acc.dot(c.left)/(G*FLICK.LOAD),-1,1);
 if(!c.fdir&&Math.abs(c.load||0)>FLICK.MIN&&x*Math.sign(c.load)<-FLICK.STICK&&u*2.237>FLICK.MPH){c.fw=0;c.fdir=Math.sign(x);c.fl=p.flick*Math.min(1,Math.abs(c.load)*1.1);c.ft=0}
 /* thrown straight back over in the middle of one: the next starts there and then, off what this one had */
 if(c.fdir&&x*c.fdir<-FLICK.STICK&&u*2.237>FLICK.MPH){const b0=Math.atan2(c.v.dot(c.left)-c.w.y*(c.cz-c.s.axle[1]),u)*c.fdir,had=Math.max(b0/(15*D),side*c.fdir);if(had>FLICK.MIN){c.fdir=-c.fdir;c.fl=p.flick*Math.min(1,had);c.ft=0;c.fw=0;c.fs=0}}
 if(c.fdir){const at=u>2?Math.atan2(c.v.dot(c.left)-c.w.y*(c.cz-c.s.axle[1]),u)*c.fdir:0;c.fo=ss((at+FLICK.NEAR+4*D)/(8*D));if(c.fo>.5||c.ft>0)c.ft+=dt/q;else c.fw=(c.fw||0)+dt/q;   /* still out on the old side: the tyres hold, until it is nearly straight */
  const held=x*c.fdir>.45;
  /* let go and it stops turning there: that is a catch. Held, it comes out quickly and slows as it nears AIM; the turbo is allowed MORE */
  const vv=Math.max(4,c.v.x*c.v.x+c.v.z*c.v.z),path=cl((c.v.z*c.acc.x-c.v.x*c.acc.z)/vv,-3,3);if(!held&&c.fo>.2)c.fs=.3;
  if(held&&at>-FLICK.NEAR){const out=(path-c.w.y)*c.fdir,most=FLICK.RATE*Math.max(0,FLICK.AIM+FLICK.MORE*(c.tb||0)-at),k=(1-.5*(c.tb||0))*Math.min(1,dt*18);if(out>most)c.w.y+=c.fdir*(out-most)*k}if(!held)c.fl*=Math.exp(-dt/(q*FLICK.DROP));else if(c.ft>FLICK.LAST)c.fl*=Math.exp(-dt/(q*.12));if(c.fl<.03){if(c.fs)c.stop=c.fs;c.fs=0;c.fl=0;const was=c.fdir;c.fdir=0;c.load=Math.abs(at)>6*D&&at>0?was*Math.min(1,at/(15*D)):side}}
/* already sliding on that side counts as loaded */
 else{const b=u>2?Math.atan2(c.v.dot(c.left)-c.w.y*(c.cz-c.s.axle[1]),u):0,to=Math.abs(b)>10*D?Math.sign(b)*Math.max(Math.abs(side),Math.min(1,Math.abs(b)/(18*D))):side;c.load=(c.load||0)+(to-(c.load||0))*Math.min(1,dt/(q*FLICK.FILL))}}
/* PURE: nothing turns the body or changes its grip by itself. Settling, swapping and flicks are at 0 on that button, and this takes out the off-gas hold; the tyres, the weight and the front wheels do it. Off the gas the front wheels still steer from where the car is going */
function settle(c,p,dt){const st=c.raw;c.give=0;
 /* off the gas a slide may only close so fast, slower as it nears straight: CLOSE of it a second and EASE on top */
 if(p.lift&&!p.pure&&(c.off||0)>.05&&!c.smoke&&c.contacts>2){const u=c.v.dot(c.fwd);if(u>3){const b=Math.atan2(c.v.dot(c.left)-c.w.y*(c.cz-c.s.axle[1]),u),o=Math.sign(b),A=Math.abs(b);if(A>3*D){const vv=Math.max(4,c.v.x*c.v.x+c.v.z*c.v.z),path=cl((c.v.z*c.acc.x-c.v.x*c.acc.z)/vv,-3,3),shut=(c.w.y-path)*o,most=LIFT.CLOSE*A+LIFT.EASE;if(shut>most)c.w.y-=o*(shut-most)*p.lift*c.off*Math.min(1,dt*20)}}}if(c.fl>.15&&c.fo>.3){c.b0=null;c.b1=undefined;c.sw2=null;c.held=0;return}
 if(p.swap&&!c.smoke&&c.contacts>2&&c.v.dot(c.fwd)>5){const o=c.sside||0,b=Math.atan2(c.v.dot(c.left)-c.w.y*(c.cz-c.s.axle[1]),c.v.dot(c.fwd)),was=c.b1===undefined?b:c.b1;c.b1=b;
  if(c.sw2){c.sw2.t+=dt;const n=c.sw2.n,x=b*n;if(st*n<.35||c.in.gas<.2||c.sw2.t>SWAP.LAST*p.pace||x>SWAP.AIM*.9){c.sside=n;c.slid=SETTLE.HOLD;c.sw2=null;c.b0=null}
   else{c.give=-SWAP.LOOSE*p.swap*cl(1-x/SWAP.AIM,0,1);const out=(b-was)*n/dt,most=SWAP.RATE*Math.max(.02,SWAP.AIM*Math.abs(st)-x);if(out>most)c.w.y+=n*(out-most)*p.swap*Math.min(1,dt*22);c.slid=0;c.b0=null;return}}
  else if((c.slid||0)>0&&o&&st*o<-SWAP.STICK){if(b*o>4*D)c.give=SWAP.BITE*p.swap;if(b*o<1.5*D){c.held=(c.held||0)+dt;if(c.held>SWAP.WAIT*p.pace&&c.in.gas>.25){c.sw2={n:-o,t:0};c.held=0}}else c.held=0}else c.held=0}
 else{c.sw2=null;c.b1=undefined}const u=c.v.dot(c.fwd);if(!(p.settle||p.swap)||u<3||c.contacts<3||c.smoke){c.b0=null;return}const b=Math.atan2(c.v.dot(c.left)-c.w.y*(c.cz-c.s.axle[1]),u),was=c.b0;c.b0=b;if(was===null||was===undefined)return;
 if(Math.abs(b)>9*D){c.slid=SETTLE.HOLD;c.sside=Math.sign(b)}else c.slid=Math.max(0,(c.slid||0)-dt);if(!(c.slid>0))return;
 const o=c.sside,x=b*o,closing=-(b-was)*o/dt,over=closing-((p.ease?lerp(SETTLE.CLOSE,2,p.ease):SETTLE.CLOSE)*Math.max(0,x)+SETTLE.EASE);if(over>0)c.w.y-=o*over*p.settle*Math.min(1,dt*22)}
/* CARVING, the way the skateboard does it (truckSteer and pumpBody in ride.js). The stick does not turn the wheels, it moves the weight: that takes a moment, and to go from one side to the other it has to come up and over.
   The wheels then turn just as far as that lean needs, so they roll through the corner instead of scrubbing. The weight going across shoves the car the other way, against wheels that are turned, and part of that
   shove points forwards: in time with the turns it keeps or makes speed, out of time it costs some. Nothing here adds speed by itself. Hold one side longer than HOLD seconds and it is a corner like any other, and can slide.
   HZ: how quick the weight comes over; OVER: how much of the grip a full lean uses; THROW: how far the weight goes, metres at full size */
const CARVE={HZ:1.5,OVER:.9,HOLD:.4,OPEN:.35,THROW:.9};
function carve(c,p,dt){const x=c.raw,q=p.pace,v=Math.max(1,c.v.dot(c.fwd));let k=p.carve;
 if(!k||c.smoke||c.in.hand||c.gear===0||c.contacts<3){c.lean=x;c.leanV=0;c.hipA=0;c.in.steer=x;c.held1=0;return}
 const side=Math.abs(x)>.3?Math.sign(x):0;if(side&&side===c.side1)c.held1+=dt/q;else c.held1=0;c.side1=side;
 if((c.slid||0)>0||c.sw2)k=0;else k*=1-cl((c.held1-CARVE.HOLD)/CARVE.OPEN,0,1);
 const w=2*Math.PI*CARVE.HZ/q;c.leanA=w*w*(x-(c.lean||0))-2*w*(c.leanV||0);c.leanV=(c.leanV||0)+c.leanA*dt;c.lean=(c.lean||0)+c.leanV*dt;
 const lock=lerp(FEEL.LOCK,FEEL.LOCK_FAST,Math.pow(cl(v/FEEL.FAST,0,1),.55)),ay=Math.abs(c.lean)*CARVE.OVER*FEEL.GRIP*Math.min(p.front,p.rear)*G,need=Math.min(lock,Math.atan((c.s.axle[0]-c.s.axle[1])*ay/(v*v))+.02*Math.abs(c.lean));
 c.kk=(c.kk||0)+(k-(c.kk||0))*Math.min(1,dt*8/q);c.in.steer=lerp(x,Math.sign(c.lean)*need/lock,c.kk);c.hipA=c.leanA*CARVE.THROW*c.kk*cl(v/8,0,1);}
/* RIDE THE WEIGHT: carve, slide and swap as one thing, with no timers and no switches (Beatrice, 31 Dec: "Yes", to the lean deciding everything).
   LEAN  the stick moves the weight, on a spring that does not overshoot (HZ, DAMP). DIRECT: this share of the steering answers the stick itself at once, the rest follows the lean.
   DEEP  a lean that is kept up sinks in further (SINK seconds, by MORE), so it is one road from a light carve to a slide.
   The wheels turn as far as that needs (OVER), and a little toward where the car is going when it is sideways (CASTER). The back tyres give as the lean gets deep (FROM to TO), more with the gas on or the nose down.
   SWING: the weight wants the car at an angle that goes with its lean, up to AIM; lean the other way and it wants the other side; stand up and it wants straight. RATE and PULL: how soon, how hard.
   KICK and FLING are off. They made a deep lean come back as a throw, and she found it "Squirelly and unpredictable": the same push turned the car anywhere from 18 to 37 degrees depending on what came before.
   THE RULE since then: the same stick does the same thing, whatever you did a second ago (pr.cjs measures it) */
const FLOW={HZ:2,DAMP:1,SINK:.4,MORE:.6,OVER:.9,CASTER:.3,FROM:.72,TO:1.55,KICK:0,FLING:0,DIRECT:.5,GIVE:.22,AIM:32*D,RATE:3.2,PULL:9,THROW:.9};
function flow(c,p,dt){const x=c.raw,q=p.pace,u=c.v.dot(c.fwd),v=Math.max(1,u),k=p.flow;
 if(c.smoke||c.in.hand||c.gear===0||c.contacts<3||u<1){c.lean=x*.5;c.leanV=0;c.deep=0;c.hipA=0;c.give=0;c.in.steer=x;return}
 const w=2*Math.PI*FLOW.HZ/q;const load=c.deep||0,push=load*(load-(c.lean||0))>0?load-(c.lean||0):0;   /* what was sunk in and is now coming back: it pushes past the middle, more the deeper it was */
 c.fling=Math.max((c.fling||0)*Math.exp(-dt/(q*.22)),Math.min(1.3,Math.abs(push)));
 c.leanA=w*w*(x-FLOW.KICK*push-(c.lean||0))-2*FLOW.DAMP*w*(c.leanV||0);c.leanV=(c.leanV||0)+c.leanA*dt;c.lean=cl((c.lean||0)+c.leanV*dt,-1.4,1.4);
 /* sinking in: only toward the side it is on, and gone as the weight crosses over */
 const o=Math.sign(c.lean)||1;c.deep=c.deep||0;c.deep+=(c.lean-c.deep)*Math.min(1,dt/(q*(c.deep*c.lean<0?.09:Math.abs(c.lean)<Math.abs(c.deep)?.18:FLOW.SINK)));
 const L=c.lean*(1+FLOW.MORE*Math.max(0,c.deep*o)),A=Math.abs(L),nose=cl(c.sw.pitch*p.throw/2,0,1),go=cl(Math.max(c.in.gas,nose),0,1),z=ss((A-FLOW.FROM)/(FLOW.TO-FLOW.FROM));
 c.give=-k*FLOW.GIVE*z*(.25+.75*go);
 const b=Math.atan2(c.v.dot(c.left)-c.w.y*(c.cz-c.s.axle[1]),u),vv=Math.max(4,c.v.x*c.v.x+c.v.z*c.v.z),path=cl((c.v.z*c.acc.x-c.v.x*c.acc.z)/vv,-3,3);   /* path: how fast the way it is going is turning */
 const aim=o*FLOW.AIM*z*(.2+.8*go)*cl(u/9-.4,0,1),want=cl(FLOW.RATE*(1+FLOW.FLING*c.fling)*(aim-b),-3.2,3.2),on=cl(Math.max(Math.abs(b),Math.abs(aim))/(9*D),0,1);
 c.w.y+=(path-want-c.w.y)*k*on*Math.min(1,FLOW.PULL*dt);
 const lock=lerp(FEEL.LOCK,FEEL.LOCK_FAST,Math.pow(cl(u/FEEL.FAST,0,1),.55)),wb=c.s.axle[0]-c.s.axle[1],at=lerp(L,x,FLOW.DIRECT),aa=Math.min(1.15,Math.abs(at)),ay=aa*FLOW.OVER*FEEL.GRIP*Math.min(p.front,p.rear)*G;
 const turn=Math.min(lock,Math.atan(wb*ay/(v*v))+.02*aa)*(Math.sign(at)||1)-FLOW.CASTER*cl(b,-.7,.7)*on;
 c.in.steer=lerp(x,cl(turn/lock,-1.6,1.6),k);c.hipA=k*c.leanA*FLOW.THROW*cl(u/8,0,1);c.slid=0;c.sw2=null}
function apply(c,p){const s=c.s,m=1650*p.weight,q=p.pace;if(!c.I0)c.I0=c.I.clone().multiplyScalar(1/s.mass);s.mass=m;c.I.copy(c.I0).multiplyScalar(m);c.I.y*=p.shell;   /* shell: a heavy body hung out over both ends, so it is slow to start turning and slow to stop */
 s.hz=SUS.HZ/Math.sqrt(.5+.5*p.weight);c.sag=G/((2*Math.PI*s.hz)**2);c.bump=SUS.TRAVEL-c.sag;s.gf=p.front;s.gr=p.rear*(1-loosen(c,p))*(1+(c.give||0)*(1-(p.lift||0)*(c.off||0)*(c.give>0?LIFT.EVEN:0)))*(1+LOCKED.HOLD*(p.low||0)*(1-ss((c.v.length()*2.237-LOCKED.MPH[0])/(LOCKED.MPH[1]-LOCKED.MPH[0]))));s.split=p.split;const T=(c.tb||0)*(p.turbo||0);s.lock=lerp(p.axle,1,T);s.bite=p.bite;if(p.tyre){s.ty={hard:p.hard,w:p.tw,d:p.td};s.swing=p.swing>0;s.tq=TYRE.of(s.ty,s.swing)}else s.ty=s.tq=null;s.ease=p.ease;s.calm=p.smooth>0;s.lift=p.lift;s.low=p.low;c.pace=p.pace;s.torque=345*p.torque*(1+(p.smooth?BOOSTG.PULL:TURBO.PULL)*T);s.air=p.smooth?345*p.torque:0;s.loose=p.smooth?TURBO.LOOSE*T:0;if(!p.smooth)s.gr*=1-TURBO.LOOSE*T;const off=(p.lift||0)*(c.off||0);s.gr*=1-FLICK.LOOSE*(c.fl||0)*(c.fdir?c.fo:0)*(1-LIFT.CALM*off);if(!p.pure)s.gr*=1+LIFT.HOLD*off;s.lift0=1.5/Math.max(1,p.torque);BURN.HOLD=.15*q;
 FEEL.LOCK=OF.LOCK*p.lock;FEEL.LOCK_FAST=OF.LOCK_FAST*p.lock;FEEL.STEER_IN=OF.STEER_IN*p.servo/q;FEEL.STEER_OUT=OF.STEER_OUT*p.servo/q;FEEL.COUNTER=OF.COUNTER*p.assist;FEEL.CATCH=OF.CATCH*p.assist;
 FEEL.LEVER=1-(1-OF.LEVER)*p.lean;SWAY.PITCH=OF.PITCH*p.lean;SWAY.ROLL=OF.ROLL*p.lean;SWAY.HZ=OF.HZ/Math.sqrt(q*p.weight);WT.BRAKE=OF.BRAKE*p.lean;WT.LAUNCH=OF.LAUNCH*p.lean;seat(c,p)}
/* HOW HIGH THE WEIGHT SITS (Beatrice, 31 Dec: "weight distribution is usually low about bumper level"). com: metres over the road at full size; 0 is the old 54 cm. The body leans by how far that is above the line it leans about (AXIS) */
const AXIS=.2,comOf=(c,p)=>p.com||c.s.r+.17;
function seat(c,p){const h=comOf(c,p);if(h!==c.h){c.p.y+=h-c.h;c.h=h;for(const w of c.wh)w.P.y=c.s.r-h}const k=p.com?(h-AXIS)/(c.s.r+.17-AXIS):1;SWAY.PITCH*=k;SWAY.ROLL*=k;SWAY.HZ*=p.sway||1}
/* the page's side of it: metres in the room, seconds as they pass */
class RCCar{constructor(p){this.p=Object.assign({},DEFAULTS,p);this.c=new Car(SPEC(),0,0,0);this.c.engine=true;this.n=0;this.acc=0;this.hit=0;apply(this.c,this.p);this.read()}
 put(x,z,yaw){const c=this.c;c.place(x/K,z/K,yaw);c.p.y=c.h;c.burn=false;c.spent=false;c.free=false;c.flick=[0,9];c.rpm=800;this.read()}
 set u(v){const c=this.c;c.v.copy(c.fwd).multiplyScalar(v/K/this.p.pace);for(const w of c.wh)w.om=v/K/this.p.pace/c.s.r}get u(){return this._u}
 run(I0,sec){let I=I0;if(this.p.smooth){const c=this.c,k=this.p.smooth,g=cl(I0.gas,0,1),want=lerp(g,Math.pow(g,SMOOTH.CURVE),k);c.gs=c.gs===undefined?0:c.gs;const up=want>c.gs;c.gs+=(want-c.gs)*Math.min(1,sec/Math.max(.004,k*(up?SMOOTH.ON:SMOOTH.OFF)));if(Math.abs(want-c.gs)<.004)c.gs=want;I=Object.assign({},I0,{gas:c.gs,turbo:!!I0.turbo&&g>.05,raw:g})}else this.c.gs=undefined;return this.go(I,sec)}
 go(I,sec){this.c.off=(this.c.off||0)+((I.gas<.15&&I.brake<.15?1-I.gas/.15:0)-(this.c.off||0))*Math.min(1,sec/LIFT.TIME);const c=this.c,on=I.turbo&&I.gas>.05?1:0;if(this.p.smooth){const B=BOOST[Math.round(this.p.boost)]||BOOST[0],x=cl(c.rpm/c.s.red,0,1);c.bd=cl((c.bd||0)+(on?sec/B.UP:-sec/B.DOWN),0,1);const at=B.LOW+(B.TOP-B.LOW)*ss((x-B.FROM)/(B.TO-B.FROM)),go=ss(c.bd)*at*lerp(SMOOTH.LEAST,1,Math.pow(cl(I.gas,0,1),SMOOTH.SHARE));c.tb=lerp(on?1:0,(c.tb||0)+(go-(c.tb||0))*Math.min(1,sec/.05),1)}else{c.bd=0;c.tb=cl((c.tb||0)+(on?sec/TURBO.IN:-sec/TURBO.OUT),0,1)}apply(c,this.p);
  Object.assign(c.in,{gas:I.gas,steer:I.steer,hand:!!I.hand,brake:I.brake});c.raw=I.steer;this.acc+=sec*this.p.pace;const h=1/240;c.hit=0;
  while(this.acc>=h){this.acc-=h;if(this.n%4===0){c.in.brake=I.brake;if(this.p.flow){flow(c,this.p,1/60);c.moves(1/60)}else{flick(c,this.p,1/60);carve(c,this.p,1/60);c.moves(1/60);settle(c,this.p,1/60);even(c,this.p,1/60)}}c.step(h);if(c.hipA)c.v.addScaledVector(c.left,c.hipA*h);if(++this.n%4===0)c.solid()}
  this.hit=c.hit*K*this.p.pace;this.read()}
 read(){const c=this.c,f=c.fwd,l=c.left,k=K*this.p.pace;this.x=c.p.x*K;this.z=c.p.z*K;this.yaw=c.yaw;this._u=c.v.dot(f)*k;this.v=c.v.dot(l)*k;this.w=c.w.y*this.p.pace;this.st=c.st;this.mph=Math.hypot(c.v.x,c.v.z)*2.237;this.back=c.v.dot(f)>2?Math.atan2(c.v.dot(l)-c.w.y*(c.cz-c.s.axle[1]),c.v.dot(f)):0;this.drift=!!c.drift;this.hook=!!(c.hook&&c.hook.k!=='set');this.burn=!!c.smoke;
  const sp=Math.max(1.6,Math.hypot(c.v.x,c.v.z));this.wh=c.wh.map(w=>({f:w.f,l:w.sd>0,N:w.N/(c.s.mass*G),slip:w.on?w.slip/(sp*.125):0,spin:w.spin,x:w.x,on:w.on}))}}
root.RC={make:p=>new RCCar(p),DEFAULTS,K,X,Car,BURN,LOCKED,BITE,EVEN,TURBO,FLICK,LIFT,SMOOTH,BOOST,BOOSTG,TYRE,THROW,SETTLE,CARVE,FLOW,SWAP,FEEL,DR,HK,SWAY,wall(f){X.wall=(x,z)=>f(x*K,z*K)}};
})(typeof window==='undefined'?globalThis:window);
