/*
 * Manca: moving about on foot. Walking, running, jumping and free running through the real house.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * The free running is Beatrice's own design from Ironclad (docs/ironclad/specs/free_run.md): vaults and mantles, ledge hangs, wallruns, wall climbs and wall
 * jumps, slides, rolls and hard landings. Written new here against the house's own triangles; every number below is this game's own, set for this house.
 *
 * SIZE. Lengths are in metres for a person 1.75 m tall and are multiplied by your size K. Time runs a little faster the smaller you are (K^-0.35), so a toy is
 * quick and light instead of moving through treacle, and the ledges it can reach are the ones a person could reach in a house four times as big.
 * The smallest size keeps the reach and speed of a 35 cm one, or a stair would be a cliff.
 * The time you are given to press something (HIT) is real time at every size: your thumbs don't shrink.
 */
export const MOVE={
 WALK:2,RUN:4.7,SPRINT:6.9,CROUCH:1.15,              /* m/s */
 ACC:30,STOP:26,SPRINT_AFTER:.9,SPRINT_OVER:1.6,          /* how hard you start and stop (m/s2); a straight run builds into a sprint after, and over, this long (s) */
 GRAV:15.5,FALL:1.35,JUMP:4.75,HOLD:.46,HOLD_T:.25,CUT:2.4,TERMINAL:28,     /* held, the jump floats up (HOLD x gravity for HOLD_T); let go, it is cut to CUT */
 AIR_ACC:9.5,AIR_MIN:2.8,
 TALL:1.75,LOW:.95,HOLD_DOWN:.35};
export const HIT={COYOTE:.11,BUFFER:.14,ROLL:.42};
export const RUNS={                                          /* the free running; reaches are from your body, not its middle */
 REACH:.65,LOW:.3,VAULT:1.35,MANTLE:1.55,DEPTH:.95,OVER:.28,VAULT_T:.42,VAULT_KEEP:.94,MANTLE_T:.24,MANTLE_PER:.26,IN:.42,
 HANG_LOW:1.25,HANG_HIGH:2.45,HANG_REACH:.34,HANG_DROP:1.98,PULL_T:.62,LEAP:5.4,
 WALL_SPEED:3.1,WALL_REACH:.55,WALL_ANGLE:52*Math.PI/180,WALL_LIFT:3.5,WALL_GRAV:.4,WALL_T:1.35,WALL_KEEP:4.6,
 CLIMB:5.3,CLIMB_T:.8,CLIMB_ANGLE:38*Math.PI/180,OUT:4.1,UP:4.7,COOL:.42,
 SLIDE_FROM:3.4,SLIDE_PUSH:.9,SLIDE_DRAG:3.4,SLIDE_T:1.1,SLIDE_TURN:1.2,
 ROLL_FALL:2.6,ROLL_T:.55,ROLL_KEEP:.92,HARD_FALL:4.4,HARD_T:.65,LONG_FALL:9.5,LONG_T:1.2};

/* the loaded jump (Beatrice, 30 Dec: "this is also an environment where crazy jump heights and stuff also make sense"). A small animal can clear many times its own height, so
   small, you push off much harder; gravity and time are what they were. Duck and wait: the legs load up in T seconds, and a jump in that crouch, or within KEEP of letting go
   of it, uses what is loaded. Running, jump and press jump again inside TWICE seconds: the highest of all, the way a second A pops the skateboard higher (Beatrice: "it should be double tap A, like skating"). Speeds are for the smallest size; full size gets a small share.
   TOUGH: how much further than a person you can fall, small, before it stops you */
export const LOAD={T:.45,KEEP:.25,LEAST:.25,V:9,BEST:12.8,TWICE:.32,FAST:4.3,TOUGH:1.9};

/* W: the world. floor(x,z,feet,step) the ground or floor there, no higher than feet+step · cast(o,v,max,hit) how far a ray goes, hit.n the face it met ·
   touch(x,y,z,r,out) the wall nearest a ball, if any: out.n away from it, out.d how far · wet(x,z) too deep to walk */
export default function makeMover({THREE,W,BODY,me,on={}}){
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),UP=V(0,1,0),DOWN=V(0,-1,0),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const F={v:V(),vy:0,air:false,mv:null,sprint:0,crouch:false,peak:0,now:0,jumpAt:-9,bufAt:-9,duckAt:-9,offAt:-9,groundAt:-9,rising:false,noHang:null,held:{jump:false,duck:false},wish:V(),stick:0,speed:0,steps:0,land:0,lastMove:'',load:0,loadAt:-9,big:0,from:0,y0:0,again:false};
let K=1,TS=1;const hit={n:V()},near={n:V(),d:0},tmp=V();
const dirOf=a=>V(-Math.sin(a),0,-Math.cos(a)),step=()=>BODY.step(),rad=()=>BODY.r();
const flat=v=>{const o=V(v.x,0,v.z),l=o.length();return l>1e-6?o.multiplyScalar(1/l):o.set(0,0,0)};
const at=(x,y,z)=>V(x,y,z);
/* a wall ahead: face point and the flat way out of it */
function wall(o,d,len){const t=W.cast(o,d,len,hit);if(t>=len-1e-6)return null;const n=flat(hit.n);if(n.lengthSq()<.5||Math.abs(hit.n.y)>.72)return null;if(n.dot(d)>0)n.negate();return {p:o.clone().addScaledVector(d,t),n,d:t}}
const down=(x,y,z,len)=>{const t=W.cast(at(x,y,z),DOWN,len,hit);return t<len-1e-6&&Math.abs(hit.n.y)>.72?y-t:null};
const room=(x,y,z,h)=>W.cast(at(x,y+.06*K,z),UP,h*K,hit)>=h*K-1e-6;
/* the top edge of what is in front of you, between lo and hi above your feet */
function ledge(d,reach,lo,hi){const feet=me.y,far=rad()+reach*K;let face=null;for(let h=lo*.75;h<=hi+.01;h+=.28){const w=wall(at(me.x,feet+h*K,me.z),d,far);if(w&&(!face||w.d<face.d-.02*K))face=w}
 if(!face)return null;const into=face.n.clone().negate();let top=null;for(const q of [.05,.12,.22]){const y=down(face.p.x+into.x*q*K,feet+(hi+.12)*K,face.p.z+into.z*q*K,(hi-lo+.14)*K);if(y!==null){top=y;break}}
 if(top===null||top-feet<Math.max(lo*K,step()+.02)||top-feet>hi*K)return null;
 if(W.cast(at(me.x,top+.16*K,me.z),d,far+.12*K,hit)<Math.min(far,face.d+.05*K))return null;   /* the wall carries on above it: a line in the wall, not a ledge */
 const chest=feet+.9*K;if(top+.16*K>chest&&W.cast(at(me.x,chest,me.z),UP,top+.16*K-chest,hit)<top+.16*K-chest-1e-6)return null;   /* there's a ceiling between you and it */
 return {n:face.n,p:face.p,top,into}}
function depth(l,most){for(let q=.12;q<=most;q+=.12){const y=down(l.p.x+l.into.x*q*K,l.top+.2*K,l.p.z+l.into.z*q*K,.45*K);if(y===null)return q}return most+.01}
/* somewhere to stand on it */
function stand(l){for(let q=RUNS.IN;q>=.1;q-=.08){const x=l.p.x+l.into.x*q*K,z=l.p.z+l.into.z*q*K,y=down(x,l.top+.25*K,z,.5*K);if(y!==null&&Math.abs(y-l.top)<.12*K&&room(x,y,z,1.1)&&free(x,y,z,.95))return at(x,y,z)}return null}
/* no wall within your body there */
function free(x,feet,z,tall){const r=rad();for(let h=Math.max(step()+r,r);h<=Math.max(tall*K-r,step()+r)+1e-6;h+=r*1.6)if(W.touch(x,feet+h,z,r*.8,near))return false;return true}

/* ---------------------------------------------------------------- the body against the walls */
function shift(dx,dz){const r=rad(),L=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(L/(r*.5)));let hitWall=null;const tall=(F.crouch||F.mv&&F.mv.k==='slide'?MOVE.LOW:MOVE.TALL)*K,lo=F.air||F.mv?r+.03*K:step()+r,hi=Math.max(lo,tall-r);
 for(let i=0;i<n;i++){const ox=me.x,oz=me.z;me.x+=dx/n;me.z+=dz/n;if(W.wet(me.x,me.z)){me.x=ox;me.z=oz;F.v.set(0,0,0);return null}
  for(let k=0;k<3;k++){let moved=false;for(let h=lo;;h=Math.min(hi,h+r*1.5)){if(W.touch(me.x,me.y+h,me.z,r,near)){const m=flat(near.n);if(m.lengthSq()>.5){me.x+=m.x*(r-near.d+1e-4);me.z+=m.z*(r-near.d+1e-4);const q=F.v.dot(m);if(q<0)F.v.addScaledVector(m,-q);hitWall=m;moved=true}}if(h>=hi)break}if(!moved)break}}
 return hitWall}

/* ---------------------------------------------------------------- starting something */
const start=(k,o)=>{F.mv={k,t:0,...o};F.bufAt=-9;F.sprint=0;F.lastMove=k;on.move&&on.move(k)};
const small=()=>cl((1-K)/.8,0,1);
/* p: how much is loaded, 0 to 1. best: the running one, timed right */
function jump(p=0){const s=small();F.from=F.v.length();F.y0=me.y;F.again=p<LOAD.LEAST;F.air=true;F.jumpAt=F.now;F.bufAt=-9;F.peak=me.y;F.load=0;F.loadAt=-9;F.big=0;
 if(p<LOAD.LEAST){F.rising=true;F.vy=MOVE.JUMP}
 else{const top=MOVE.JUMP+(LOAD.V-MOVE.JUMP)*(.4+.6*s);F.rising=false;F.vy=MOVE.JUMP+(top-MOVE.JUMP)*p;F.big=p;F.crouch=false;F.lastMove='loaded'}
 on.jump&&on.jump(F.big)}
/* the second tap: enough push to top out where a BEST jump from the floor would, however early or late in the window it comes */
function twice(){const s=small(),v=MOVE.JUMP+((s>.5?LOAD.BEST:LOAD.V)-MOVE.JUMP)*(.4+.6*s),up=v*v/(2*MOVE.GRAV)-(me.y-F.y0)/K;F.again=false;F.bufAt=-9;F.rising=false;F.vy=Math.max(F.vy,Math.sqrt(2*MOVE.GRAV*Math.max(0,up)));F.big=1.4;F.lastMove='twice';on.jump&&on.jump(F.big)}
function over(l){const h=(l.top-me.y)/K,q=depth(l,RUNS.DEPTH),from=at(me.x,me.y,me.z);
 if(q<=RUNS.DEPTH&&h<=RUNS.VAULT&&F.speed>MOVE.WALK*.9){const far=q*K+rad()+.2*K,x=l.p.x+l.into.x*far,z=l.p.z+l.into.z*far;
  if(W.cast(at(me.x,l.top+.3*K,me.z),l.into,((me.x-x)**2+(me.z-z)**2)**.5+.3*K,hit)>=((me.x-x)**2+(me.z-z)**2)**.5+.29*K&&!W.wet(x,z)){const g=W.floor(x,z,l.top,.05*K),drop=(l.top-g)/K;
   const to=at(x,drop>1.7?l.top-.25*K:g,z),mid=l.p.clone().addScaledVector(l.into,q*.5*K);mid.y=l.top+(RUNS.OVER+h*.3)*K;
   start('vault',{from,mid,to,time:RUNS.VAULT_T,speed:F.speed*RUNS.VAULT_KEEP,dir:l.into.clone(),fall:drop>1.7});return true}}
 const to=stand(l);if(!to)return false;const mid=l.p.clone().addScaledVector(l.n,.08*K);mid.y=l.top+.3*K;
 start('mantle',{from,mid,to,time:RUNS.MANTLE_T+h*RUNS.MANTLE_PER,dir:l.into.clone(),speed:F.speed*.5});return true}
function wallrun(){const sp=F.v.length();if(sp<RUNS.WALL_SPEED)return false;const d=flat(F.v),side=V(-d.z,0,d.x);let best=null;
 for(const s of [1,-1]){const w=wall(at(me.x,me.y+1.05*K,me.z),side.clone().multiplyScalar(s),rad()+RUNS.WALL_REACH*K);if(w&&(!best||w.d<best.d))best={...w,right:s>0}}
 if(!best||Math.asin(cl(-d.dot(best.n),-1,1))>RUNS.WALL_ANGLE)return false;const along=d.clone().addScaledVector(best.n,-d.dot(best.n));if(along.lengthSq()<.05)return false;along.normalize();
 F.air=true;start('wallrun',{n:best.n,dir:along,speed:cl(sp,RUNS.WALL_KEEP,MOVE.SPRINT),vy:Math.max(RUNS.WALL_LIFT,F.vy),right:best.right});return true}
function climb(d){const w=wall(at(me.x,me.y+1.05*K,me.z),d,rad()+.55*K);if(!w||Math.acos(cl(-d.dot(w.n),-1,1))>RUNS.CLIMB_ANGLE)return false;F.air=true;F.v.set(0,0,0);start('climb',{n:w.n});return true}
function hang(l){F.v.set(0,0,0);F.vy=0;F.air=true;const x=l.p.x+l.n.x*(rad()+.02*K),z=l.p.z+l.n.z*(rad()+.02*K),y=l.top-RUNS.HANG_DROP*K,g=W.floor(x,z,l.top-.3*K,0);
 if(y<g+.05*K){const to=stand(l);if(to){const mid=l.p.clone().addScaledVector(l.n,.08*K);mid.y=l.top+.3*K;start('mantle',{from:at(me.x,me.y,me.z),mid,to,time:RUNS.MANTLE_T+(l.top-me.y)/K*RUNS.MANTLE_PER,dir:l.into.clone(),speed:0});return true}return false}
 start('hang',{l,n:l.n,to:at(x,y,z)});return true}
function off(n,carry,up=RUNS.UP){F.v.copy(carry).addScaledVector(n,RUNS.OUT);F.vy=up;F.mv=null;F.air=true;F.rising=false;F.bufAt=-9;F.jumpAt=F.now;F.offAt=F.now;F.peak=me.y;F.lastMove='walljump';on.jump&&on.jump()}
const leave=(d,sp,air)=>{F.mv=null;F.air=air;F.v.copy(d).multiplyScalar(sp);if(!air){F.vy=0;F.peak=me.y}};

/* ---------------------------------------------------------------- one frame */
/* inp: f forward, s sideways (-1..1), run, jump, duck (held). free: seen from outside, every way he runs is forward */
function tick(dt,inp){K=Math.max(BODY.k,.2);TS=Math.pow(K,-.35);F.now+=dt;if(me.y===null||me.y===undefined){me.y=W.floor(me.x,me.z,1e5,0);F.peak=me.y}
 const jumped=inp.jump&&!F.held.jump,ducked=inp.duck&&!F.held.duck;F.held.jump=!!inp.jump;F.held.duck=!!inp.duck;if(jumped)F.bufAt=F.now;if(ducked)F.duckAt=F.now;
 const fw=dirOf(me.yaw),rt=V(-fw.z,0,fw.x);F.wish.copy(fw).multiplyScalar(inp.f).addScaledVector(rt,inp.s);F.stick=Math.min(1,F.wish.length());if(F.stick>.12)F.wish.normalize();else{F.wish.set(0,0,0);F.stick=0}
 let left=Math.min(dt,.1);while(left>1e-6){const h=Math.min(left,1/90);left-=h;sub(h,h*TS,inp,fw,left<=1e-6||true)}
 F.speed=F.v.length();F.land*=Math.exp(-dt*7)}
function sub(dt,db,inp,fw){const want=F.now-F.bufAt<=HIT.BUFFER,face=F.stick>0?F.wish:fw;F.speed=F.v.length();
 if(F.mv){F.load=0;moving(dt,db,inp,want);return}
 if(!F.air){
  F.crouch=!!inp.duck||(F.crouch&&!room(me.x,me.y,me.z,MOVE.TALL*.95));
  if(F.now-F.duckAt<=.05&&F.speed>=RUNS.SLIDE_FROM){start('slide',{dir:flat(F.v),speed:F.speed+RUNS.SLIDE_PUSH});F.duckAt=-9;return}
  if(inp.duck&&F.speed<=MOVE.WALK){F.load=Math.min(1,F.load+dt/LOAD.T);F.loadAt=F.now}else if(F.now-F.loadAt>LOAD.KEEP)F.load=0;
  if(want){if(F.load>=LOAD.LEAST){jump(F.load);return}const l=F.stick>0||F.speed>.4?ledge(face,RUNS.REACH,RUNS.LOW,RUNS.MANTLE):null;if(l&&over(l))return;if(F.speed>=RUNS.WALL_SPEED&&F.stick>0&&wallrun())return;jump()}
  else{   /* walking */
   const straight=F.stick>.9&&inp.run&&(F.speed<.5||flat(F.v).dot(F.wish)>.86)&&(inp.free||F.wish.dot(fw)>.5);F.sprint=straight&&!F.crouch?Math.min(MOVE.SPRINT_AFTER+MOVE.SPRINT_OVER,F.sprint+dt):0;
   const sp=F.stick*(F.crouch?MOVE.CROUCH:inp.run?MOVE.RUN+(MOVE.SPRINT-MOVE.RUN)*ease((F.sprint-MOVE.SPRINT_AFTER)/MOVE.SPRINT_OVER):MOVE.WALK)*(inp.boost||1);
   tmp.copy(F.wish).multiplyScalar(sp).sub(F.v);const d=tmp.length(),a=(F.stick>0?MOVE.ACC:MOVE.STOP)*(inp.boost||1)*db;F.v.addScaledVector(tmp,d>a?a/d:1)}}
 else{const g=me.y;
  if(want&&F.again&&F.from>=LOAD.FAST&&F.bufAt>F.jumpAt&&F.now-F.jumpAt<=LOAD.TWICE)twice();
  /* in the air: a ledge is caught if you're heading for it, a wall can be climbed or run along */
  const push=F.stick>0&&(inp.free||F.wish.dot(fw)>.35),cool=F.now-F.offAt>RUNS.COOL;
  if(push&&F.vy<2.1&&(cool||F.noHang!==null)){const l=ledge(face,RUNS.HANG_REACH,RUNS.HANG_LOW,RUNS.HANG_HIGH);if(l&&(cool&&F.noHang===null||F.noHang!==null&&l.top>F.noHang+.12*K)&&hang(l)){F.noHang=null;return}}
  if(cool){if(want&&F.now-F.groundAt<=HIT.COYOTE&&F.vy<=0){jump(F.load)}
   else if(want||F.now-F.jumpAt<.55&&push&&inp.jump&&F.vy>-1.2){if(want&&wallrun())return;const l=want&&push?ledge(face,RUNS.REACH,RUNS.LOW,RUNS.HANG_LOW):null;if(l&&over(l))return;if(push&&F.vy>-6&&!(F.big&&F.vy>RUNS.CLIMB)&&climb(face))return}}   /* a big jump goes past the wall before the hands take over */
  if(F.rising&&(!inp.jump&&F.now-F.jumpAt>.07||F.vy<=0)){if(F.vy>MOVE.CUT)F.vy=MOVE.CUT;F.rising=false}
  F.vy=Math.max(-MOVE.TERMINAL,F.vy-MOVE.GRAV*(F.vy>0?(F.rising&&(F.now-F.jumpAt)*TS<=MOVE.HOLD_T?MOVE.HOLD:1):MOVE.FALL)*db);
  if(F.stick>0){const sp=F.v.length(),top=Math.max(sp,MOVE.AIR_MIN);F.v.addScaledVector(F.wish,MOVE.AIR_ACC*db);const n=F.v.length();if(n>top)F.v.multiplyScalar(top/n)}}
 shift(F.v.x*K*db,F.v.z*K*db);settle(db,inp)}
/* feet and floor */
function settle(db,inp){if(F.air){let dy=F.vy*K*db;if(dy>0){const head=W.cast(at(me.x,me.y+.5*MOVE.TALL*K,me.z),UP,.52*MOVE.TALL*K+dy,hit);if(head<.5*MOVE.TALL*K+dy){dy=Math.max(0,head-.5*MOVE.TALL*K);F.vy=Math.min(F.vy,0);F.rising=false}}
  const g=W.floor(me.x,me.z,me.y,Math.max(.12*K,-dy*.5));me.y+=dy;F.peak=Math.max(F.peak,me.y);if(F.vy<=0&&me.y<=g){me.y=g;landed(inp)}return}
 const g=W.floor(me.x,me.z,me.y,step());if(g<me.y-Math.max(MOVE.HOLD_DOWN*K,F.speed>MOVE.RUN*1.1?0:step())){F.air=true;F.vy=0;F.rising=false;F.groundAt=F.now;F.peak=me.y;F.noHang=null}else me.y=g}
function landed(inp){const fall=(F.peak-me.y)/K,vy=-F.vy;F.air=false;F.vy=0;F.peak=me.y;F.noHang=null;F.land=Math.min(1,fall/3.2);on.land&&on.land(vy,fall);
 if(fall>=RUNS.ROLL_FALL&&F.now-F.duckAt<=HIT.ROLL){start('roll',{dir:F.speed>.4?flat(F.v):dirOf(me.yaw),speed:Math.max(F.speed,MOVE.WALK*1.4)*RUNS.ROLL_KEEP});return}
 const tough=1+(LOAD.TOUGH-1)*small();F.big=0;
 if(fall>=RUNS.HARD_FALL*tough){F.v.set(0,0,0);start('hard',{time:fall>=RUNS.LONG_FALL*tough?RUNS.LONG_T:RUNS.HARD_T})}}
const curve=(a,b,c,t)=>a.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(b,2*t*(1-t)).addScaledVector(c,t*t);
function moving(dt,db,inp,want){const m=F.mv;m.t+=db;
 switch(m.k){
 case 'vault':case 'mantle':{const u=Math.min(1,m.t/m.time),k=m.k==='vault'?u:ease(u),p=curve(m.from,m.mid,m.to,k);me.x=p.x;me.y=p.y;me.z=p.z;F.peak=me.y;F.v.copy(m.dir).multiplyScalar(m.speed);
  if(u>=1){const g=W.floor(me.x,me.z,me.y,.3*K);const air=!!m.fall||me.y-g>.4*K;if(!air)me.y=g;F.vy=0;leave(m.dir,m.k==='vault'||F.stick>0?m.speed:0,air);if(air)F.groundAt=F.now}break}
 case 'wallrun':{if(want){off(m.n,m.dir.clone().multiplyScalar(m.speed*.85));break}
  m.vy-=MOVE.GRAV*RUNS.WALL_GRAV*db;F.v.copy(m.dir).multiplyScalar(m.speed);const c=at(me.x,me.y+1.05*K,me.z),w=wall(c,m.n.clone().negate(),rad()+(RUNS.WALL_REACH+.15)*K),stop=W.cast(c,m.dir,rad()+m.speed*K*db*2,hit)<rad()+m.speed*K*db*2-1e-6;
  if(!w||stop||m.t>RUNS.WALL_T||(F.stick>0&&F.wish.dot(m.dir)<-.3)||F.stick===0){F.vy=Math.min(m.vy,.5);F.offAt=F.now;leave(m.dir,stop?0:m.speed,true);break}
  m.n.copy(w.n);m.dir.addScaledVector(w.n,-m.dir.dot(w.n)).normalize();const want_=rad()+.04*K,gap=w.d-want_;me.x+=m.dir.x*m.speed*K*db-w.n.x*gap*Math.min(1,db*14);me.z+=m.dir.z*m.speed*K*db-w.n.z*gap*Math.min(1,db*14);
  const dy=m.vy*K*db;if(dy<=0||W.cast(at(me.x,me.y+K,me.z),UP,.8*K+dy,hit)>=.8*K+dy-1e-6)me.y+=dy;else m.vy=0;shift(0,0);F.peak=me.y;const g=W.floor(me.x,me.z,me.y,.12*K);if(m.vy<=0&&me.y<=g){me.y=g;leave(m.dir,m.speed,false)}break}
 case 'climb':{const into=m.n.clone().negate();if(want&&m.t>.12){off(m.n,V());break}
  if(m.t>.05){const l=ledge(into,.45,RUNS.HANG_LOW-.15,RUNS.HANG_HIGH);if(l&&(F.noHang===null||l.top>F.noHang+.12*K)&&hang(l)){F.noHang=null;break}}
  const w=wall(at(me.x,me.y+1.05*K,me.z),into,rad()+.5*K),vy=RUNS.CLIMB*Math.max(0,1-m.t/RUNS.CLIMB_T),dy=vy*K*db,cap=W.cast(at(me.x,me.y+K,me.z),UP,.8*K+dy,hit)<.8*K+dy-1e-6;
  if(!w||m.t>=RUNS.CLIMB_T||cap||F.stick===0||F.wish.dot(into)<.2){F.vy=Math.min(vy*.4,1);F.offAt=F.now;leave(m.n,.5,true);if(!w){F.v.copy(into).multiplyScalar(1.6);F.vy=1.6}break}
  const gap=w.d-rad()-.02*K;me.x+=into.x*gap*Math.min(1,db*14);me.z+=into.z*gap*Math.min(1,db*14);me.y+=dy;shift(0,0);F.peak=me.y;break}
 case 'hang':{const k=Math.min(1,db*16);me.x+=(m.to.x-me.x)*k;me.y+=(m.to.y-me.y)*k;me.z+=(m.to.z-me.z)*k;shift(0,0);F.v.set(0,0,0);F.peak=me.y;if(m.t<.14)break;
  if(want){if(F.stick>0&&F.wish.dot(m.n)>.4){off(m.n,V());break}
   const to=stand(m.l);if(to){const mid=m.l.p.clone().addScaledVector(m.l.n,.05*K);mid.y=m.l.top+.3*K;start('mantle',{from:at(me.x,me.y,me.z),mid,to,time:RUNS.PULL_T,dir:m.l.into.clone(),speed:0})}
   else{F.noHang=m.l.top;F.mv=null;F.air=true;F.vy=RUNS.LEAP;F.rising=false;F.bufAt=-9;F.jumpAt=F.now;F.offAt=F.now;F.lastMove='leap';on.jump&&on.jump()}   /* a lip too thin to stand on (a chair rail): spring up off it for the next one */
   break}
  if(F.now-F.duckAt<.06){F.offAt=F.now;F.noHang=null;leave(m.n,.4,true);F.vy=0}break}
 case 'slide':{F.crouch=true;if(F.stick>0){const c=m.dir.x*F.wish.z-m.dir.z*F.wish.x,a=cl(-c*3,-1,1)*RUNS.SLIDE_TURN*db;m.dir.applyAxisAngle(UP,a)}
  m.speed-=RUNS.SLIDE_DRAG*db;F.v.copy(m.dir).multiplyScalar(m.speed);if(want){F.mv=null;jump();break}const h=shift(F.v.x*K*db,F.v.z*K*db);if(h)m.speed=Math.min(m.speed,F.v.length());
  const g=W.floor(me.x,me.z,me.y,step());if(g<me.y-step()){leave(m.dir,m.speed,true);F.vy=0;F.groundAt=F.now;break}me.y=g;F.peak=g;
  if(m.speed<MOVE.CROUCH||m.t>RUNS.SLIDE_T||(!inp.duck&&m.t>.3)){const low=!room(me.x,me.y,me.z,MOVE.TALL*.95);leave(m.dir,Math.max(m.speed,low?MOVE.CROUCH:0),false);F.crouch=low||!!inp.duck}break}
 case 'roll':{F.v.copy(m.dir).multiplyScalar(m.speed);shift(F.v.x*K*db,F.v.z*K*db);const g=W.floor(me.x,me.z,me.y,step());if(g<me.y-step()){leave(m.dir,m.speed,true);F.vy=0;break}me.y=g;F.peak=g;if(m.t>=RUNS.ROLL_T)leave(m.dir,m.speed,false);break}
 case 'hard':F.v.set(0,0,0);if(m.t>=m.time)F.mv=null;break}}
/* put down somewhere else (out of a car, a jump of the map): nothing carried over */
const reset=()=>{F.v.set(0,0,0);F.vy=0;F.air=false;F.mv=null;F.sprint=0;F.crouch=false;F.noHang=null;F.load=0;F.loadAt=-9;F.big=0;F.peak=me.y||0};
return {F,tick,reset,get K(){return K},get TS(){return TS}}}
