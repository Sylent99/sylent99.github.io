/*
 * Manca: the first-person camera. The body under it, and the hand that holds it.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * The design is Beatrice's from Ironclad (holder.rs): the picture is a camera someone is carrying, on springs, never a wave laid over the view. Heel strikes
 * knock it, stairs are climbed and not jumped, landings press it down, running gets you out of breath. Written new, with this game's own numbers.
 * Where you point it is never delayed: the springs carry only what your body does to it.
 */
const TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
export const EYES={HEIGHT:1.62,LOW:.86,SLIDE:.62,ROLL:.5,
 STEP:[1.65,.36,3.2],BOB:.02,SWAY:.018,NOD:.004,STRIKE:[.075,.42,.1,.36],          /* steps a second: at a stand-still, more per m/s, most · metres · rad · each heel strike: down m/s, nod, turn and tilt rad/s */
 BODY_Y:[2.6,.72],BODY_X:[2.9,.6],HEAD:[4.4,.45],STAIRS:[4.2,.95],                  /* springs: how quick (Hz), how damped */
 BREATH:[.0035,.0028],BREATH_HZ:[.27,.6],WINDED:[5,8],
 LAND:[.17,.26,9],LEAN:.011,TILT:.13,FOV:7,RISE:.22,                                                    /* RISE: metres the eye lifts for each radian it tips, as the rear mirror's mount does (vehicle/mirror.js), so leaning never dips it into something */
 LOADED:[.22,5,6]};                                                                 /* legs loaded for a jump: how much lower you sink, how much the view draws in, how much it opens as you go up */
/* a damped spring, solved exactly enough at any frame rate */
const spring=()=>({x:0,v:0});const go=(s,to,[hz,z],dt)=>{const w=TAU*hz;s.v+=(w*w*(to-s.x)-2*z*w*s.v)*dt;s.x+=s.v*dt};

export default function makeEyes({cam,me,BODY,mover,step}){const F=mover.F,E={steps:0,gait:0,run:0,winded:0,breath:0,y:spring(),x:spring(),pitch:spring(),yaw:spring(),roll:spring(),feet:null,feetV:0,eye:EYES.HEIGHT,tilt:0,fov:0,dive:0,yaw0:0,pan:0,amount:1,last:''};
 try{const v=localStorage.getItem('manca-motion');E.amount=v===null?(matchMedia('(prefers-reduced-motion:reduce)').matches?.35:1):+v}catch(_){}
 const kick=(y,n,t,r)=>{E.y.v-=y;E.pitch.v-=n;E.yaw.v+=t;E.roll.v+=r};
 E.setAmount=v=>{E.amount=v;try{localStorage.setItem('manca-motion',v)}catch(_){}};
 E.land=v=>{const h=cl(v-1.2,0,EYES.LAND[2]);kick(h*EYES.LAND[0],h*EYES.LAND[1],0,0);if(v>1.5)step(cl(v/8,.4,1.2))};
 E.jump=(p=0)=>{kick(-.1-.5*p,-.12-.5*p,0,0);step(.6+.4*Math.min(1,p))};
 E.move=k=>{const s=F.mv&&F.mv.right?1:-1;if(k==='vault')kick(-.25,.75,.15,.55);else if(k==='mantle')kick(-.1,.6,-.1,-.4);else if(k==='hang')kick(.5,.35,0,.25);else if(k==='wallrun')kick(.15,.1,0,-.5*s);else if(k==='climb')kick(.2,-.4,0,.2);else if(k==='slide')kick(.35,.3,0,.3);if(k!=='roll'&&k!=='hard')step(.8)};
 E.reset=()=>{E.feet=null;for(const k of ['y','x','pitch','yaw','roll']){E[k].x=0;E[k].v=0}E.tilt=0;E.gait=0};
 /* puts the camera where your eyes are; the pointing (me.yaw, me.pitch) is set before this and only added to */
 E.tick=dt=>{const K=mover.K,k=t=>1-Math.exp(-dt/t),mv=F.mv&&F.mv.k,ground=!F.air&&(!mv||mv==='roll'),v=ground&&!mv?F.v.length():0,A=E.amount;
  E.gait+=(cl(v/1.3,0,1)-E.gait)*k(.12);E.run+=(cl((v-2.2)/3,0,1)-E.run)*k(.3);E.winded+=(E.run-E.winded)*k(E.run>E.winded?EYES.WINDED[0]:EYES.WINDED[1]);
  /* feet: on foot the body rides a spring after them, so a stair is climbed; everywhere else it is where they are */
  if(E.feet===null||Math.abs(me.y-E.feet)>1.1*Math.max(K,.3)){E.feet=me.y;E.feetV=0}
  let left=Math.min(dt,.1);const n0=Math.floor(E.steps);
  if(ground&&v>.15)E.steps+=(E.pace&&E.pace(v)||Math.min(EYES.STEP[2],EYES.STEP[0]+EYES.STEP[1]*v))*mover.TS*dt*(E.pace&&E.pace(v)?1:Math.min(1,v/.8+.3));   /* pace: steps a second of the figure, when he is seen from outside (walk.js) */
  if(Math.floor(E.steps)>n0&&E.gait>.08){const f=n0%2?1:-1,h=E.gait*(1-.35*E.run);kick(EYES.STRIKE[0]*h,EYES.STRIKE[1]*h,EYES.STRIKE[2]*f*h,EYES.STRIKE[3]*f*h);step(.45+.55*E.run)}
  const u=E.steps%1,up=-Math.cos(TAU*u),bob=E.gait*(1-.2*E.run),by=EYES.BOB*bob*up,bx=EYES.SWAY*E.gait*Math.sin(Math.PI*E.steps);
  while(left>1e-6){const h=Math.min(left,1/240);left-=h;go(E.y,by,EYES.BODY_Y,h);go(E.x,bx,EYES.BODY_X,h);go(E.pitch,0,EYES.HEAD,h);go(E.yaw,0,EYES.HEAD,h);go(E.roll,0,EYES.HEAD,h);
   if(ground||mv==='slide'){const s={x:E.feet,v:E.feetV};go(s,me.y,[EYES.STAIRS[0]*Math.min(1.4,mover.TS),EYES.STAIRS[1]],h);E.feet=s.x;E.feetV=s.v}
   else{E.feet+=(me.y-E.feet)*(1-Math.exp(-h/.018));E.feetV=F.vy*K*mover.TS}}
  E.breath+=TAU*(EYES.BREATH_HZ[0]+(EYES.BREATH_HZ[1]-EYES.BREATH_HZ[0])*E.winded)*dt;const br=Math.sin(E.breath)*(1+1.6*E.winded);
  const low=mv==='slide'?EYES.SLIDE:mv==='roll'?EYES.ROLL:mv==='hard'?EYES.LOW:F.crouch?EYES.LOW-EYES.LOADED[0]*F.load:EYES.HEIGHT;E.eye+=(low-E.eye)*k(mv==='slide'||mv==='roll'?.07:.11);
  /* leaning: into a turn, away from the wall you run along; a roll tips the view down and back up */
  let dy=me.yaw-E.yaw0;E.yaw0=me.yaw;if(Math.abs(dy)>1)dy=0;E.pan+=(cl(dy/Math.max(dt,1e-3),-5,5)-E.pan)*k(.09);
  const t=mv==='wallrun'?(F.mv.right?1:-1)*EYES.TILT:mv==='slide'?.045:0;E.tilt+=(t-E.tilt)*k(.12);
  E.dive=mv==='roll'?-.62*Math.sin(Math.PI*cl(F.mv.t/.55,0,1)):E.dive*Math.exp(-dt*12);
  const fast=cl((F.v.length()-4.9)/2.2,0,1);E.fov+=((fast*EYES.FOV-EYES.LOADED[1]*(F.crouch?F.load:0)+(F.air&&F.big&&F.vy>0?EYES.LOADED[2]*F.big:0))-E.fov)*k(F.air&&F.big?.12:.35);
  const eye=E.eye*BODY.k,side=E.x.x*BODY.k*A,c=Math.cos(me.yaw),s=Math.sin(me.yaw);
  cam.position.set(me.x+c*side,Math.max(E.feet,-.3)+eye+(E.y.x*A+EYES.BREATH[1]*br*A+EYES.RISE*(Math.abs(E.tilt)+Math.abs(E.roll.x)+Math.abs(E.pitch.x))*A)*BODY.k,me.z-s*side);
  E.add=[(E.pitch.x+EYES.NOD*bob*up+EYES.BREATH[0]*br+E.dive)*A,E.yaw.x*A,(E.roll.x+E.tilt*(A?1:0)+cl(E.pan*EYES.LEAN,-.05,.05))*A]};
 /* on top of where you point it (after the camcorder's own hand) */
 E.after=()=>{if(!E.add)return;cam.rotation.x=cl(cam.rotation.x+E.add[0],-1.5,1.5);cam.rotation.y+=E.add[1];cam.rotation.z+=E.add[2];if(Math.abs(E.fov*E.amount)>.02){cam.fov+=E.fov*E.amount;cam.updateProjectionMatrix()}};
 return E}
