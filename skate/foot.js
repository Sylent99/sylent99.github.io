/*
 * Forbidden Fields: on foot (walking, running and free running)
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * Step off the board (X in the d-pad layout, F on the keyboard) and you're on foot, carrying the board in your hand:
 * walk, run, sprint, jump, and free run over the park — vaults and mantles, ledge hangs and pull-ups, wallruns, wall
 * climbs and wall jumps, slides, landing rolls and hard landings. The same button puts the board down and you step on
 * rolling at your speed.
 *
 * The free running is Ironclad's own design (Ironclad `docs/specs/free_run.md`, `crates/skate_sim/src/freerun.rs`,
 * written from scratch, no other project's code, data or numbers), ported here in metres. The walking numbers are new
 * (Ironclad's were another game's), set by feel. Everything is a placeholder until tuned by feel.
 *
 * The world is the park as a height field: solidH(x, z) is the top of whatever is there (ground, boxes, ledges, banks,
 * the vert ramp), and walls are where it steps up.
 */

/* ---------------------------------------------------------------- tuning (metres, seconds) */
const WK={WALK:1.7,RUN:5.2,WALK_POINT:.5,ACC_WALK:3,ACC_RUN:7,DECEL:2.5,TURN:12.5,RUN_TURN:.5,SKID:14,SKID_MIN:2,
 SNAP_UP:.35,SNAP_DOWN:.35,STEEP:1.3,GRAV:16};
const JP={UP:4.7,STAND:.9,HOLD_G:.45,HOLD_T:.24,MIN_HOLD:.1,CUT:2.6,FALL_G:1.4,MAX_FALL:26,COYOTE:.1,BUFFER:.12,
 AIR_TURN:200*Math.PI/180,AIR_MIN:2.6,AIR_ACC:7,AIR_BRAKE:4.5,AUTO_CLIMB:.6,CLIMB_PUSH:45*Math.PI/180};
const FR={SPRINT:7.6,SPRINT_DELAY:1,SPRINT_BUILD:2,SPRINT_STRAIGHT:30*Math.PI/180,SPRINT_ACC:1.8,
 BODY:.35,HANG_DROP:1.95,
 VAULT_REACH:.9,VAULT_MIN:.3,VAULT_MAX:1.4,VAULT_DEPTH:.9,VAULT_CLEAR:.25,VAULT_TIME:.45,VAULT_KEEP:.9,VAULT_LAND:.7,
 MANTLE_TIME:.3,MANTLE_PER_M:.3,MANTLE_IN:.45,
 WALLRUN_MIN:3.3,WALLRUN_REACH:.8,WALLRUN_H:1,WALLRUN_MAX_ANGLE:50*Math.PI/180,WALLRUN_LIFT:3.8,WALLRUN_G:.45,WALLRUN_TIME:1.2,WALLRUN_SPEED:4.5,
 CLIMB_MAX_ANGLE:35*Math.PI/180,CLIMB_SPEED:5.6,CLIMB_TIME:.75,
 WJ_OUT:4.2,WJ_UP:4.6,WALL_COOL:.5,
 LEDGE_MIN:1.2,LEDGE_MAX:2.35,LEDGE_REACH:.6,LEDGE_MAX_VY:2,PULL_UP:1.1,HANG_SETTLE:.15,
 SLIDE_MIN:3.5,SLIDE_BOOST:.6,SLIDE_FRIC:3.2,SLIDE_TIME:1,SLIDE_TURN:60*Math.PI/180,
 ROLL_FALL:2.8,ROLL_WINDOW:.4,ROLL_TIME:.6,ROLL_KEEP:.9,HARD_FALL:4.2,HARD_TIME:.7,BIG_FALL:9,BIG_TIME:1.4};

const FOOT={on:false,p:new THREE.Vector3(),v:new THREE.Vector3(),yaw:0,speed:0,air:false,vy:0,mv:null,sprint:0,peakY:0,
 jumpAt:-9,bufAt:-9,crouchAt:-9,rising:false,wallLeft:-9,groundAt:0,keepAir:false,phase:0,camYaw:0,camPitch:-.28,camPos:null,
 stick:0,land:0};

/* ---------------------------------------------------------------- the world as a height field */
function rampH(x,z){if(!inRampZ(z))return 0;const R=RAMP.R;
 for(const s of [1,-1]){const d=(x-(s>0?RAMP.xr0:RAMP.xl0))*s;if(d<=0)continue;
  if(d<R)return R-Math.sqrt(Math.max(0,R*R-d*d));if(d<=R+RAMP.deck)return R+RAMP.V;return 0}
 return 0}
function solidH(x,z){return Math.max(groundH(x,z),rampH(x,z))}
const _f=a=>new THREE.Vector3(Math.cos(a),0,-Math.sin(a)),_r=a=>new THREE.Vector3(Math.sin(a),0,Math.cos(a)),_UP=new THREE.Vector3(0,1,0);
const headingOf=v=>Math.atan2(-v.z,v.x);
function flatN(v){const o=new THREE.Vector3(v.x,0,v.z);const l=o.length();return l>1e-6?o.multiplyScalar(1/l):o.set(0,0,0)}
// a wall on the way from `from` along `dir` (flat, unit) within `reach`: the first spot that's solid at from.y
function wallHit(from,dir,reach){const st=.04;let px=from.x,pz=from.z;
 for(let s=st;s<=reach+1e-6;s+=st){const x=from.x+dir.x*s,z=from.z+dir.z*s;
  if(solidH(x,z)>from.y){let n;
   if(rampH(x,z)>groundH(x,z)+.01){const e=.03,gx=(solidH(x+e,z)-solidH(x-e,z)),gz=(solidH(x,z+e)-solidH(x,z-e));n=flatN(new THREE.Vector3(-gx,0,-gz));}
   if(!n||n.lengthSq()<.5){const ex=solidH(x,pz)>from.y,ez=solidH(px,z)>from.y;
    n=ex&&!ez?new THREE.Vector3(-Math.sign(dir.x),0,0):ez&&!ex?new THREE.Vector3(0,0,-Math.sign(dir.z)):
     Math.abs(dir.x)>Math.abs(dir.z)?new THREE.Vector3(-Math.sign(dir.x),0,0):new THREE.Vector3(0,0,-Math.sign(dir.z))}
   return{pos:new THREE.Vector3(px,from.y,pz),n,t:s}}
  px=x;pz=z}
 return null}
const clearAlong=(from,dir,len)=>!wallHit(from,dir,len);
function findLedge(feet,dir,probe,reach,min,max){
 const from=feet.clone().addScaledVector(_UP,probe),h=wallHit(from,dir,reach);if(!h)return null;
 const x=h.pos.clone().addScaledVector(h.n,-.15),top=solidH(x.x,x.z);
 if(top-feet.y<min||top-feet.y>max)return null;
 if(!clearAlong(new THREE.Vector3(feet.x,top+.2,feet.z),dir,reach+.3))return null;   // the face ends there (not a wall with a shelf in it)
 return{wall:h.n,face:h.pos,top}}
function topDepth(face,into,top,max){for(let d=.15;d<=max;d+=.15){const x=face.clone().addScaledVector(into,d);if(solidH(x.x,x.z)<top-.2)return d}return max+.01}
function standSpot(base,into,near,far){for(let d=far;d>=near+.1-1e-6;d-=.1){const p=base.clone().addScaledVector(into,d),h=solidH(p.x,p.z);
 if(Math.abs(h-base.y)<.3)return new THREE.Vector3(p.x,h,p.z)}return null}
const qcurve=(a,b,c,t)=>{const u=1-t;return a.clone().multiplyScalar(u*u).addScaledVector(b,2*u*t).addScaledVector(c,t*t)};
const sstep=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};

/* ---------------------------------------------------------------- getting off and on */
function footCanStepOff(){return !S.air&&!S.grind&&!S.manual&&!BIKE.on&&!S.rm}
function footOff(){const F=FOOT;F.on=true;
 F.p.set(S.pos.x,solidH(S.pos.x,S.pos.z),S.pos.z);const sp=Math.hypot(S.vel.x,S.vel.z);
 F.yaw=sp>.5?headingOf(S.vel):(RIDER.facing?headingOf(RIDER.facing):S.yaw);F.speed=Math.min(sp,WK.RUN);
 F.v.copy(_f(F.yaw)).multiplyScalar(F.speed);F.air=false;F.vy=0;F.mv=null;F.sprint=0;F.peakY=F.p.y;F.groundAt=S.t;
 F.camYaw=F.yaw;F.camPos=null;
 Object.assign(S,{trick:null,manual:null,slide:null,revert:null,grind:null,rot:null,aHold:null,swing:null,wind:null,stompQ:false});S.seq=[];S.buf=[];
 showTrick('On foot',(DPAD.on?'X':'F')+': back on the board')}
function footOn(){const F=FOOT;
 if(F.air||F.mv){showTrick('','land first');return}
 if(rampH(F.p.x,F.p.z)>.05&&rampH(F.p.x,F.p.z)<RAMP.R+RAMP.V-.01){showTrick('','find somewhere flat');return}
 F.on=false;S.pos.set(F.p.x,groundAt(F.p.x,F.p.z),F.p.z);S.yaw=F.yaw;S.vel.copy(_f(F.yaw)).multiplyScalar(Math.min(F.speed,FEEL.push));
 S.air=false;S.rm=false;S.vy=0;S.crouch=.6;RIDER.yawOff=0;showTrick('On the board','')}

/* ---------------------------------------------------------------- one step on foot */
function footStep(dt,inp,now){const F=FOOT;
 const jumpBtn=!!(inp.fA||inp.A),crouchBtn=!!(inp.fB||inp.B);
 const jumpEdge=jumpBtn&&!(prev.fA||prev.A),crouchEdge=crouchBtn&&!(prev.fB||prev.B);
 if(inp.stepBtn&&!prev.stepBtn){footOn();if(!F.on)return}
 if(jumpEdge)F.bufAt=now;if(crouchEdge)F.crouchAt=now;
 // the stick, relative to the camera
 const cf=_f(F.camYaw),cr=_r(F.camYaw);let wish=cf.clone().multiplyScalar(inp.ly||0).addScaledVector(cr,inp.lx||0);
 F.stick=Math.min(1,wish.length());if(F.stick>.15)wish.normalize();else{wish.set(0,0,0);F.stick=0}
 if(F.mv){footMove(dt,inp,now,wish,crouchBtn,crouchEdge);return}
 if(!F.air){
  if(crouchEdge&&F.speed>=FR.SLIDE_MIN){F.mv={k:'slide',dir:_f(F.yaw),speed:F.speed+FR.SLIDE_BOOST,t:0};return}
  if(now-F.bufAt<=JP.BUFFER&&footFromGround(now,wish))return;
  if(now-F.bufAt<=JP.BUFFER){footJump(now);F.bufAt=-9}
 }else if(footFromAir(now,wish,jumpEdge))return;
 if(F.air)footAir(dt,inp,now,wish,jumpBtn);else footWalk(dt,now,wish);
 footMoveBody(dt,now,inp)}

function footWalk(dt,now,wish){const F=FOOT;
 let target=0,acc=WK.ACC_WALK;
 if(F.stick>0){target=F.stick<WK.WALK_POINT?WK.WALK*F.stick/WK.WALK_POINT:WK.RUN;if(F.stick>=WK.WALK_POINT)acc=WK.ACC_RUN}
 // turn toward the stick (wider arcs at a run); turning hard at a run is a skid
 if(F.stick>0){const want=headingOf(wish);let d=Math.atan2(Math.sin(want-F.yaw),Math.cos(want-F.yaw));
  if(Math.abs(d)>2.1&&F.speed>WK.SKID_MIN){F.speed=Math.max(0,F.speed-WK.SKID*dt)}
  const rate=WK.TURN*(F.speed>WK.WALK+.3?WK.RUN_TURN:1),turned=Math.min(Math.abs(d),rate*dt);F.yaw+=Math.sign(d)*turned;F.turn=(F.turn||0)+turned/dt}
 // sprint: running straight at full tilt builds past the run
 const straight=F.stick>.9&&Math.abs(Math.atan2(Math.sin(headingOf(wish)-F.yaw),Math.cos(headingOf(wish)-F.yaw)))<=FR.SPRINT_STRAIGHT;
 if(straight&&F.speed>=WK.RUN-.05)F.sprint=Math.min(FR.SPRINT_DELAY+FR.SPRINT_BUILD,F.sprint+dt);else if(!straight)F.sprint=0;
 if(F.sprint>FR.SPRINT_DELAY){const x=(F.sprint-FR.SPRINT_DELAY)/FR.SPRINT_BUILD;target=WK.RUN+(FR.SPRINT-WK.RUN)*x;if(F.speed>=WK.RUN)acc=FR.SPRINT_ACC}
 if(F.speed<target)F.speed=Math.min(target,F.speed+acc*dt);else F.speed=Math.max(target,F.speed-acc*WK.DECEL*dt);
 F.v.copy(_f(F.yaw)).multiplyScalar(F.speed);F.vy=0}

function footJump(now){const F=FOOT;F.air=true;F.jumpAt=now;F.bufAt=-9;F.rising=true;F.vy=JP.UP*(F.speed>.1?1:JP.STAND);F.keepAir=true;F.peakY=F.p.y}

function footAir(dt,inp,now,wish,held){const F=FOOT;
 if(F.rising&&((!held&&now-F.jumpAt>=JP.MIN_HOLD)||F.vy<=0)){if(F.vy>0)F.vy=Math.min(F.vy,JP.CUT);F.rising=false}
 const g=F.vy>0?(F.rising&&now-F.jumpAt<=JP.HOLD_T?WK.GRAV*JP.HOLD_G:WK.GRAV):WK.GRAV*JP.FALL_G;
 F.vy=Math.max(-JP.MAX_FALL,F.vy-g*dt);
 let sp=Math.hypot(F.v.x,F.v.z),dir=sp>1e-4?flatN(F.v):_f(F.yaw);
 if(F.stick>0){const along=dir.dot(wish);
  if(along<-.5)sp=Math.max(0,sp-JP.AIR_BRAKE*dt);
  else{const cross=dir.x*wish.z-dir.z*wish.x,ang=Math.acos(Math.max(-1,Math.min(1,along))),stp=Math.min(ang,JP.AIR_TURN*dt)*(cross>0?-1:1);
   dir=_f(headingOf(dir)+stp);if(sp<JP.AIR_MIN)sp=Math.min(JP.AIR_MIN,sp+JP.AIR_ACC*dt)}}
 F.v.copy(dir).multiplyScalar(sp);F.speed=sp;if(sp>.3)F.yaw=headingOf(dir)}

/* moves the body by F.v / F.vy: walls stop it (sliding along them), steps up to SNAP_UP are climbed, edges are walked off */
function footMoveBody(dt,now,inp){const F=FOOT,p=F.p;
 const nx=p.x+F.v.x*dt,nz=p.z+F.v.z*dt,ny=p.y+(F.air?F.vy*dt:0);
 const ok=(x,z,y)=>{const h=solidH(x,z);if(F.air)return h<=y+.02;return h-p.y<=WK.SNAP_UP&&(h-p.y)/Math.max(1e-3,Math.hypot(x-p.x,z-p.z))<=WK.STEEP*1.5||h<=p.y+.02};
 let x=nx,z=nz;
 if(!ok(x,z,ny)){if(ok(nx,p.z,ny)){z=p.z;F.v.z=0}else if(ok(p.x,nz,ny)){x=p.x;F.v.x=0}else{x=p.x;z=p.z;F.v.x=F.v.z=0;if(!F.air)F.speed=0}}
 const h=solidH(x,z);
 if(F.air){p.set(x,ny,z);if(F.vy<=0&&p.y<=h){p.y=h;footLanded(now,inp)}}
 else{if(h<p.y-WK.SNAP_DOWN){p.set(x,p.y,z);F.air=true;F.vy=0;F.rising=false;F.groundAt=now;F.peakY=p.y}   // walked off an edge
  else p.set(x,h,z)}
 F.peakY=Math.max(F.peakY,p.y)}

function footLanded(now,inp){const F=FOOT;F.air=false;F.vy=0;const fall=F.peakY-F.p.y;F.peakY=F.p.y;F.land=Math.min(1,fall/3);
 if(fall<FR.ROLL_FALL)return;
 if((inp.fB||inp.B)&&now-F.crouchAt<=FR.ROLL_WINDOW){F.mv={k:'roll',dir:_f(F.yaw),speed:Math.max(F.speed,WK.WALK)*FR.ROLL_KEEP,t:0};showTrick('Roll','crouch as you land');return}
 if(fall>=FR.HARD_FALL){F.mv={k:'hard',t:0,time:fall>=FR.BIG_FALL?FR.BIG_TIME:FR.HARD_TIME};F.speed=0;F.v.set(0,0,0);showTrick('Hard landing','crouch just before landing to roll')}}

/* ---------------------------------------------------------------- free running: starting moves */
function footFromGround(now,wish){const F=FOOT,facing=_f(F.yaw);
 if(F.speed>.1||F.stick>.2){const l=findLedge(F.p,facing,Math.min(FR.VAULT_MIN,WK.SNAP_UP+.06),FR.VAULT_REACH,FR.VAULT_MIN,FR.VAULT_MAX);if(l&&startOver(l,facing))return true}
 if(F.speed>=FR.WALLRUN_MIN&&startWallrun())return true;
 return startWallclimb()}
function footFromAir(now,wish,jumpEdge){const F=FOOT,facing=_f(F.yaw);
 if(F.vy<=FR.LEDGE_MAX_VY&&now-F.wallLeft>FR.WALL_COOL){const l=findLedge(F.p,facing,FR.LEDGE_MIN-.1,FR.LEDGE_REACH,FR.LEDGE_MIN,FR.LEDGE_MAX);if(l){startHang(l);return true}}
 const pushing=F.stick>0&&Math.acos(Math.max(-1,Math.min(1,facing.dot(wish))))<=JP.CLIMB_PUSH;
 if(pushing&&now-F.jumpAt<=JP.AUTO_CLIMB&&F.vy>-1.5&&now-F.wallLeft>FR.WALL_COOL&&startWallclimb())return true;
 if(jumpEdge&&now-F.wallLeft>FR.WALL_COOL){if(Math.hypot(F.v.x,F.v.z)>=FR.WALLRUN_MIN&&startWallrun())return true;if(startWallclimb())return true}
 // coyote: jump just after running off an edge
 if(jumpEdge&&!F.rising&&now-F.groundAt<=JP.COYOTE&&F.vy<=0){F.air=false;footJump(now);return false}
 return false}
function startOver(l,facing){const F=FOOT,into=l.wall.clone().negate(),height=l.top-F.p.y,depth=topDepth(l.face,into,l.top,FR.VAULT_DEPTH),from=F.p.clone();
 if(depth<=FR.VAULT_DEPTH&&F.speed>WK.WALK){
  const far=l.face.clone().addScaledVector(into,depth+FR.VAULT_LAND),to=new THREE.Vector3(far.x,solidH(far.x,far.z),far.z);
  const mid=l.face.clone().addScaledVector(into,depth*.5),over=new THREE.Vector3(mid.x,l.top+FR.VAULT_CLEAR+height*.3,mid.z);
  F.yaw=headingOf(facing);F.mv={k:'vault',from,over,to,t:0,time:FR.VAULT_TIME,speed:F.speed*FR.VAULT_KEEP,hand:new THREE.Vector3(l.face.x,l.top,l.face.z).addScaledVector(into,.1)};showTrick('Vault','');return true}
 const to=standSpot(new THREE.Vector3(l.face.x,l.top,l.face.z),into,0,FR.MANTLE_IN);if(!to)return false;
 const over=new THREE.Vector3(l.face.x,l.top+.2,l.face.z).addScaledVector(l.wall,.1);
 F.yaw=headingOf(into);F.mv={k:'mantle',from,over,to,t:0,time:FR.MANTLE_TIME+height*FR.MANTLE_PER_M,hand:new THREE.Vector3(l.face.x,l.top,l.face.z).addScaledVector(into,.1)};showTrick('Mantle','');return true}
function startWallrun(){const F=FOOT,sp=Math.hypot(F.v.x,F.v.z);if(sp<.1)return false;const dir=flatN(F.v),left=_r(headingOf(dir)).negate();
 const chest=F.p.clone().addScaledVector(_UP,FR.WALLRUN_H);let best=null;
 for(const [side,right] of [[left,false],[left.clone().negate(),true]]){const h=wallHit(chest,side,FR.WALLRUN_REACH);if(h&&(!best||h.t<best.h.t))best={h,right}}
 if(!best)return false;const n=best.h.n;if(Math.asin(Math.max(-1,Math.min(1,dir.dot(n.clone().negate()))))>FR.WALLRUN_MAX_ANGLE)return false;
 const along=dir.clone().addScaledVector(n,-dir.dot(n));if(along.lengthSq()<1e-4)return false;along.normalize();
 const speed=Math.max(FR.WALLRUN_SPEED,Math.min(FR.SPRINT,sp)),at=best.h.pos.clone().addScaledVector(n,FR.BODY-.04);
 F.p.set(at.x,F.p.y+.01,at.z);F.yaw=headingOf(along);F.air=true;F.bufAt=-9;
 F.mv={k:'wallrun',wall:n,dir:along,speed,vy:Math.max(FR.WALLRUN_LIFT,F.vy),t:0,right:best.right};showTrick('Wallrun','A again to jump off');return true}
function startWallclimb(){const F=FOOT,facing=_f(F.yaw),chest=F.p.clone().addScaledVector(_UP,FR.WALLRUN_H),h=wallHit(chest,facing,FR.BODY+.5);if(!h)return false;
 const n=h.n;if(Math.acos(Math.max(-1,Math.min(1,facing.dot(n.clone().negate()))))>FR.CLIMB_MAX_ANGLE)return false;
 const at=h.pos.clone().addScaledVector(n,FR.BODY-.04);F.p.set(at.x,F.p.y+.01,at.z);F.yaw=headingOf(n.clone().negate());F.air=true;F.speed=0;F.bufAt=-9;
 F.mv={k:'climb',wall:n,vy:FR.CLIMB_SPEED,t:0};showTrick('Wall climb','');return true}
function startHang(l){const F=FOOT,at=l.face.clone().addScaledVector(l.wall,FR.BODY-.04);
 // too low to hang from (your feet would be on the ground): go straight up onto it instead
 if(l.top-solidH(at.x,at.z)<FR.HANG_DROP+.05){const into=l.wall.clone().negate(),to=standSpot(new THREE.Vector3(l.face.x,l.top,l.face.z),into,0,FR.MANTLE_IN);
  if(to){const from=F.p.clone(),over=new THREE.Vector3(l.face.x,l.top+.2,l.face.z).addScaledVector(l.wall,.1);F.yaw=headingOf(into);F.air=true;F.bufAt=-9;
   F.mv={k:'mantle',from,over,to,t:0,time:FR.MANTLE_TIME+(l.top-F.p.y)*FR.MANTLE_PER_M,hand:new THREE.Vector3(l.face.x,l.top,l.face.z).addScaledVector(into,.1)};showTrick('Mantle','');return}}
 F.p.set(at.x,l.top-FR.HANG_DROP,at.z);F.yaw=headingOf(l.wall.clone().negate());F.v.set(0,0,0);F.vy=0;F.speed=0;F.air=true;F.bufAt=-9;
 F.mv={k:'hang',wall:l.wall,top:l.top,face:l.face.clone(),t:0};showTrick('Hanging','A: pull up · stick back + A: jump off · B: let go')}

/* ---------------------------------------------------------------- free running: moves in progress */
function wallJump(wall,carry){const F=FOOT,now=S.t,v=carry.clone().addScaledVector(wall,FR.WJ_OUT);
 F.yaw=headingOf(v.lengthSq()>1e-4?v:wall);F.p.addScaledVector(wall,.02);F.mv=null;F.air=true;F.vy=FR.WJ_UP;F.v.set(v.x,0,v.z);F.speed=Math.hypot(v.x,v.z);
 F.jumpAt=now;F.wallLeft=now;F.rising=false;F.bufAt=-9;F.peakY=F.p.y;showTrick('Wall jump','')}
function leaveMove(dir,speed,air){const F=FOOT;F.mv=null;F.speed=speed;F.air=air;if(dir&&dir.lengthSq()>1e-4)F.yaw=headingOf(dir);
 F.v.copy(_f(F.yaw)).multiplyScalar(speed);if(!air){F.vy=0;F.peakY=F.p.y}}
function endOnto(dir,speed){const F=FOOT,h=solidH(F.p.x,F.p.z);if(Math.abs(h-F.p.y)<.35){F.p.y=h;leaveMove(dir,speed,false)}else{F.vy=0;leaveMove(dir,speed,true)}}
function footMove(dt,inp,now,wish,crouchBtn,crouchEdge){const F=FOOT,m=F.mv;m.t+=dt;
 const jump=now-F.bufAt<=JP.BUFFER;
 switch(m.k){
 case 'vault':case 'mantle':{const k=sstep(m.t/m.time);F.p.copy(qcurve(m.from,m.over,m.to,k));F.peakY=F.p.y;
  if(m.t>=m.time){F.p.copy(m.to);endOnto(flatN(m.to.clone().sub(m.from)),m.k==='vault'?m.speed:0)}break}
 case 'wallrun':{if(jump){wallJump(m.wall,m.dir.clone().multiplyScalar(m.speed*.8));break}
  m.vy-=WK.GRAV*FR.WALLRUN_G*dt;const next=F.p.clone().addScaledVector(m.dir,m.speed*dt);next.y+=m.vy*dt;
  const g=solidH(next.x,next.z);
  if(m.vy<=0&&next.y<=g){F.p.set(next.x,g,next.z);leaveMove(m.dir,Math.min(m.speed,Math.max(WK.RUN,F.speed)),false);break}
  const side=next.clone().addScaledVector(_UP,FR.WALLRUN_H),beside=wallHit(side,m.wall.clone().negate(),FR.WALLRUN_REACH),
   blocked=!!wallHit(side,m.dir,FR.BODY+m.speed*dt);
  if(beside&&!blocked&&m.t<FR.WALLRUN_TIME){const n=beside.n,along=m.dir.clone().addScaledVector(n,-m.dir.dot(n)).normalize(),at=beside.pos.clone().addScaledVector(n,FR.BODY-.04);
   F.p.set(at.x,next.y,at.z);m.wall=n;m.dir=along;F.yaw=headingOf(along);F.peakY=F.p.y}
  else{F.p.copy(next);F.vy=Math.min(0,m.vy);leaveMove(m.dir,m.speed,true);F.vy=Math.min(0,m.vy);F.wallLeft=now}
  break}
 case 'climb':{if(jump){wallJump(m.wall,new THREE.Vector3());break}
  const into=m.wall.clone().negate(),l=findLedge(F.p,into,FR.LEDGE_MIN-.1,FR.BODY+.4,FR.LEDGE_MIN,FR.LEDGE_MAX);if(l){startHang(l);break}
  m.vy=FR.CLIMB_SPEED*Math.max(0,1-m.t/FR.CLIMB_TIME);const ny=F.p.y+m.vy*dt,chest=new THREE.Vector3(F.p.x,ny+FR.WALLRUN_H,F.p.z),face=wallHit(chest,into,FR.BODY+.4);
  if(face&&m.t<FR.CLIMB_TIME){const at=face.pos.clone().addScaledVector(m.wall,FR.BODY-.04);F.p.set(at.x,ny,at.z);F.peakY=F.p.y}
  else{F.p.y=ny;leaveMove(into,0,true);F.vy=0;F.v.copy(m.wall).multiplyScalar(.6);F.wallLeft=now}
  break}
 case 'hang':{const settled=m.t>=FR.HANG_SETTLE,into=m.wall.clone().negate();F.v.set(0,0,0);F.peakY=F.p.y;
  if(settled&&now-F.bufAt<=JP.BUFFER+FR.HANG_SETTLE){
   if((inp.ly||0)<-.5){wallJump(m.wall,new THREE.Vector3());break}   // stick away from the wall: jump off backwards
   const on=standSpot(new THREE.Vector3(F.p.x,m.top,F.p.z),into,FR.BODY,FR.BODY+FR.MANTLE_IN);
   if(on){const from=F.p.clone(),over=new THREE.Vector3(from.x,m.top+.2,from.z).addScaledVector(into,FR.BODY);F.bufAt=-9;
    F.mv={k:'mantle',from,over,to:on,t:0,time:FR.PULL_UP,hand:new THREE.Vector3(m.face.x,m.top,m.face.z).addScaledVector(into,.1)};showTrick('Pull up','');break}}
  if(settled&&crouchEdge){leaveMove(into,0,true);F.v.copy(m.wall).multiplyScalar(.3);F.wallLeft=now;break}
  break}
 case 'slide':{let dir=m.dir;if(Math.abs(inp.lx||0)>.3)dir=_f(headingOf(dir)-(inp.lx)*FR.SLIDE_TURN*dt);m.dir=dir;
  m.speed=Math.max(0,m.speed-FR.SLIDE_FRIC*dt);F.yaw=headingOf(dir);
  if(jump){leaveMove(dir,m.speed,false);footJump(now);break}
  if(!slideAlong(dt,dir,m.speed))break;
  if(m.t>=FR.SLIDE_TIME||m.speed<WK.WALK||(!crouchBtn&&m.t>.35))leaveMove(dir,m.speed,false);break}
 case 'roll':{F.yaw=headingOf(m.dir);if(!slideAlong(dt,m.dir,m.speed))break;if(m.t>=FR.ROLL_TIME)leaveMove(m.dir,m.speed,false);break}
 case 'hard':{F.v.set(0,0,0);F.speed=0;if(m.t>=m.time)F.mv=null;break}}}
function slideAlong(dt,dir,speed){const F=FOOT;let v=dir.clone().multiplyScalar(speed);
 const h=wallHit(F.p.clone().addScaledVector(_UP,.4),dir,.3+speed*dt);if(h){const into=v.dot(h.n);if(into<0)v.addScaledVector(h.n,-into)}
 F.v.copy(v);F.speed=v.length();const next=F.p.clone().addScaledVector(v,dt),g=solidH(next.x,next.z);
 if(g-F.p.y<=WK.SNAP_UP&&g>=F.p.y-WK.SNAP_DOWN){F.p.set(next.x,g,next.z);F.peakY=F.p.y;return true}
 if(g>F.p.y+WK.SNAP_UP){F.v.set(0,0,0);return true}
 F.p.copy(next);F.vy=0;leaveMove(dir,F.speed,true);return false}

/* ---------------------------------------------------------------- the body on foot (drives the same skeleton as skating) */
function footPose(dt){const F=FOOT,m=F.mv,k=m&&m.k,P=F.p.clone();
 let yaw=F.yaw,up=_UP.clone();
 if(k==='wallrun'){const a=.38;up=_UP.clone().multiplyScalar(Math.cos(a)).addScaledVector(m.wall,Math.sin(a)).normalize()}   // leaning away from the wall
 const f=_f(yaw),r=new THREE.Vector3().crossVectors(f,up).normalize(),fw=new THREE.Vector3().crossVectors(up,r).normalize();
 const sp=k==='hang'||k==='climb'?0:Math.hypot(F.v.x,F.v.z),s=Math.min(1.4,sp/WK.RUN);
 // the stride: a full step cycle every two strides, stride lengthens with speed
 const stride=.55+.55*Math.min(1,sp/WK.RUN);if(!F.air||k==='wallrun')F.phase+=sp*dt/stride*Math.PI;
 if(!F.air&&!m&&sp<.3&&F.turn)F.phase+=Math.min(6,F.turn)*dt*1.2;   // turning on the spot: small steps round
 F.turn=0;
 F.land=Math.max(0,F.land-dt*3);
 let crouch=F.land*.6,hipsUp=.95-.06*s,lean=.04+.14*s,legs=1,armUp=0;
 if(k==='slide'){hipsUp=.42;lean=-.25;legs=0}else if(k==='roll'){hipsUp=.38;lean=.45;legs=0}else if(k==='hard'){hipsUp=.55;lean=.35;legs=0}
 else if(F.air&&!m){hipsUp=.9;legs=0;armUp=.4}
 else if(k==='climb'||k==='hang'){armUp=1}
 const bob=(!F.air&&!m)?.035*s*Math.abs(Math.sin(F.phase)):0,still=!F.air&&!m&&sp<.15,breathe=still?.008*Math.sin(S.t*2):0,shift=still?.025*Math.sin(S.t*.6):0;
 const hips=P.clone().addScaledVector(up,hipsUp-.2*crouch+bob).addScaledVector(fw,.02*s).addScaledVector(r,shift);
 const chest=hips.clone().addScaledVector(up,.5-.05*crouch+breathe).addScaledVector(fw,lean*.5).addScaledVector(r,-shift*.5);
 const neck=chest.clone().addScaledVector(up,.09),head=neck.clone().addScaledVector(up,.09).addScaledVector(fw,.02);
 J.hips=hips;J.chest=chest;J.neck=neck;J.head=head;J.facing=fw;J.wex=r;J.nc=0;J.pole=fw.clone().addScaledVector(up,.15).normalize();
 // feet
 for(const [side,sx,ph] of [['F',1,0],['B',-1,Math.PI]]){const lp=F.phase+ph;let foot;
  if(k==='hang'){foot=hips.clone().addScaledVector(up,-.9).addScaledVector(r,sx*.12).addScaledVector(fw,.05+.05*Math.sin(S.t*2+ph))}
  else if(k==='climb'){foot=P.clone().addScaledVector(r,sx*.12).addScaledVector(fw,.18).addScaledVector(up,.25+.25*Math.max(0,Math.sin(lp+S.t*9)))}
  else if(k==='vault'||k==='mantle'){const q=sstep(m.t/m.time);foot=hips.clone().addScaledVector(up,-.55+.25*Math.sin(Math.PI*q)).addScaledVector(r,sx*(k==='vault'?.25:.12)).addScaledVector(fw,k==='vault'?.25:.05)}
  else if(k==='slide'){foot=P.clone().addScaledVector(r,sx*.12).addScaledVector(fw,sx>0?.75:.45).addScaledVector(up,sx>0?.08:.02)}
  else if(k==='roll'||k==='hard'){foot=P.clone().addScaledVector(r,sx*.13).addScaledVector(fw,sx*.12)}
  else if(F.air&&!m){foot=hips.clone().addScaledVector(up,-.6).addScaledVector(r,sx*.12).addScaledVector(fw,sx*.18)}
  else{const A=stride*.45*Math.min(1,.25+sp/WK.WALK*.6),swing=Math.sin(lp),lift=Math.max(0,Math.cos(lp))*(.06+.16*Math.min(1,s));
   foot=P.clone().addScaledVector(r,sx*.1).addScaledVector(fw,swing*A+.05*s).addScaledVector(up,lift+.02)}
  J['foot'+side]=foot;J['toe'+side]=fw.clone()}
 // arms: swing against the legs; up for climbing / hanging; to the top for vaults and mantles
 for(const [side,sx,ph] of [['F',1,Math.PI],['B',-1,0]]){const sh=chest.clone().addScaledVector(r,sx*.17).addScaledVector(up,-.03);let wr;
  if(k==='hang'||(k==='mantle'&&m.hand)||(k==='vault'&&m.hand&&m.t<m.time*.6)){const top=k==='hang'?new THREE.Vector3(m.face.x,m.top,m.face.z).addScaledVector(fw,.06):m.hand;wr=top.clone().addScaledVector(r,sx*.2)}
  else if(k==='climb'){wr=chest.clone().addScaledVector(up,.45+.15*Math.sin(S.t*9+ph)).addScaledVector(r,sx*.2).addScaledVector(fw,.25)}
  else if(armUp>0){wr=sh.clone().addScaledVector(up,-.25+.4*armUp).addScaledVector(r,sx*.28).addScaledVector(fw,.1)}
  else{// walking: arms hang and swing by the thighs; running: elbows bent, hands coming up to the chest on the forward
   // swing and back past the hip, always out at the sides (never across the front)
   const sw=Math.sin(F.phase+ph),run=Math.min(1,Math.max(0,(sp-WK.WALK)/(WK.RUN-WK.WALK))),idle=sp<.15?1:0;
   const fwd=sw*(.16+.14*run)+.04*run,upd=-.56+.22*run+.14*run*Math.max(0,sw)+idle*.02*Math.sin(S.t*2),out=.07-.04*run;
   wr=sh.clone().addScaledVector(up,upd).addScaledVector(fw,fwd).addScaledVector(r,sx*out)}
  if(side==='B'&&!k&&!F.air)wr=sh.clone().addScaledVector(up,-.5+.02*Math.sin(F.phase)).addScaledVector(r,-.13).addScaledVector(fw,.02+.03*Math.sin(F.phase));   // the board hand hangs at your side, carrying it
  const [el]=ik2(sh,wr,.28,.27,up.clone().negate().addScaledVector(r,sx).addScaledVector(fw,-.3).normalize());
  J['sh'+side]=sh;J['el'+side]=el;J['wr'+side]=wr}
 const mich=SKIN.on&&SKIN.ready,M=RIDER.meshes;
 if(SKIN.root)SKIN.root.visible=mich;
 for(const n in M)M[n].visible=!mich;
 if(!mich){for(const [side] of [['F'],['B']]){const hip=hips.clone().addScaledVector(r,(side==='F'?1:-1)*.09),[kn,an]=ik2(hip,J['foot'+side],.44,.44,J.pole);
   limb(M['thigh'+side],hip,kn);limb(M['shin'+side],kn,an);M['knee'+side].position.copy(kn);M['foot'+side].position.copy(an);
   M['foot'+side].quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(),fw,up));
   limb(M['uarm'+side],J['sh'+side],J['el'+side]);limb(M['farm'+side],J['el'+side],J['wr'+side]);M['hand'+side].position.copy(J['wr'+side])}
  M.pelvis.position.copy(hips);limb(M.torso,hips,chest);limb(M.neck,chest,neck);M.head.position.copy(head);M.hair.position.copy(head).addScaledVector(up,.035)}
 RIDER.bodyAlpha=1;skinPose()}

/* the board rides in your hand on foot (held by its edge at your side, nose up) */
function footBoard(){const F=FOOT,wr=J.wrB;if(!wr)return;const f=_f(F.yaw),r=_r(F.yaw);
 pivot.position.copy(wr).addScaledVector(r,-.06);WPOS.copy(F.p);
 pivot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(_UP,r.clone().negate(),f.clone().negate()));   // nose up, grip facing out, a right-handed frame
 trickRot.rotation.set(0,0,0);trickRot.position.set(0,0,0)}

/* the camera on foot: behind and a little above, the right stick turns it, and it drifts round behind you as you run */
function footCam(dt,inp){const F=FOOT;
 const rx=-(inp.rx||0),ry=inp.ry||0;F.camYaw+=rx*2.6*dt;F.camPitch=Math.max(-.9,Math.min(.35,F.camPitch+ry*1.6*dt));
 if(Math.abs(rx)<.1&&F.speed>.8&&!F.mv){const d=Math.atan2(Math.sin(F.yaw-F.camYaw),Math.cos(F.yaw-F.camYaw));F.camYaw+=d*Math.min(1,dt*1.4)}
 if(F.mv&&(F.mv.k==='hang'||F.mv.k==='climb')){const d=Math.atan2(Math.sin(F.yaw-F.camYaw),Math.cos(F.yaw-F.camYaw));F.camYaw+=d*Math.min(1,dt*2.5)}
 const tgt=F.p.clone().add(new THREE.Vector3(0,1.5,0)),cp=Math.cos(F.camPitch),dir=new THREE.Vector3(Math.cos(F.camYaw)*cp,Math.sin(F.camPitch),-Math.sin(F.camYaw)*cp);
 let dist=2.8;for(let d=.3;d<=2.8;d+=.1){const q=tgt.clone().addScaledVector(dir,-d);if(solidH(q.x,q.z)>q.y-.2){dist=Math.max(.6,d-.25);break}}   // something in the way: come in in front of it
 const want=tgt.clone().addScaledVector(dir,-dist);want.y=Math.max(want.y,solidH(want.x,want.z)+.3);
 if(!F.camPos)F.camPos=want.clone();F.camPos.lerp(want,Math.min(1,dt*10));
 cam.position.copy(F.camPos);cam.lookAt(tgt);if(cam.fov!==72){cam.fov=72;cam.updateProjectionMatrix()}
 sun.position.set(F.p.x+1,F.p.y+10,F.p.z+.6);sun.target.position.copy(F.p)}
