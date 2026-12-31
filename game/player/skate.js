/*
 * Manca: the desk-toy skateboard. An action figure on a fingerboard: put it on a worktop or the floor, take control of it, let it go again.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE). The controls it loads (game/physics/controls.js) are not: see that file.
 *
 * The board, the skater, the trick book and the riding are the skate practice page's own files (board.js, controls.js, ride.js), so there is one copy of each.
 * They expect a page around them: a ground, walls, a ramp, a bike. HOST below is that page, made of the house. All of it runs at real size in a world 1/K
 * as big, the way the cars do, and only the picture is shrunk (SC).
 */
await import('../physics/grip.js'+new URL(import.meta.url).search);   /* the grip every ride shares; the page's own ?v=, so never an old copy */
const DIR=new URL('../physics/',import.meta.url).href,V8=new URL(import.meta.url).search;
/* what the skating files ask of their page. A plain string, because it has to share one scope with them */
const HOST=`
const WL=0,R_OFF=.0814,RAILS=[],BOXES=[],BANKS=[],LINES=[];
const FOOT={on:false},footCanStepOff=()=>false,footOff=()=>{},footStep=()=>{};
const BIKE={on:false},toggleBike=()=>{},bikeButtons=()=>{},bikeAir=()=>{},bikeDrive=()=>{},bikeLand=()=>{},bikeRiderPose=()=>{};
const rampAt=()=>({a:0,p:S.pos}),rampDeckAt=()=>null,rampHit=()=>null,rampCatch=()=>false,rampGround=()=>{},rampToWorld=()=>{};
const copyOnLand=()=>{},pickPad=H.pickPad,KEYS=H.KEYS,LATCH=H.LATCH;
function groundH(x,z){return H.floor(x,z,S.pos.y-FEEL.hover)}
function groundGrad(x,z){const e=.05,d=(a,b)=>Math.abs(a-b)>.06?0:(a-b)/(2*e);return{x:d(groundH(x+e,z),groundH(x-e,z)),z:d(groundH(x,z+e),groundH(x,z-e))}}   /* a worktop's edge is a drop, not a slope */
function groundAt(x,z){return FEEL.hover+groundH(x,z)}
let _was=null;
function collide(){const p=S.pos,f=p.y-FEEL.hover;if(_was&&H.wall(p.x,p.z,f)){
  if(!H.wall(_was.x,_was.z,f)){const x=H.wall(p.x,_was.z,f),z=H.wall(_was.x,p.z,f);S.bump=S.vel.length();if(x||!x&&!z){p.x=_was.x;S.vel.x*=-.25}if(z||!x&&!z){p.z=_was.z;S.vel.z*=-.25}}}
 _was={x:p.x,z:p.z}}
`;
const TAIL=`
SKIN.ghost=[];RIDER.bodyAlpha=1;
/* lying on the roof of the little car, belly down, head first (Beatrice, 30 Dec: "The skater should be laying on top really Like belly on, head first"). r: the middle of the roof, yaw: where the car points,
   lat and up: how far the weight is thrown to the left and off the roof, pitch: how far the chest is raised, look: the head's turn into a corner */
const BELLY={HIPS:-.34,HIGH:.13,SIT:.16,GRIP:[.66,.34,-.06],LEGS:.13};
function belly(o){if(!SKIN.ready)return;const b=SKIN.b,R0=SKIN.rest,root=SKIN.root,V=(x,y,z)=>new THREE.Vector3(x,y,z),U=V(0,1,0),F=V(Math.sin(o.yaw),0,Math.cos(o.yaw)),L=V(F.z,0,-F.x),at=(f,l,u)=>o.r.clone().addScaledVector(F,f).addScaledVector(L,l).addScaledVector(U,u);
 const a=BELLY.SIT+o.pitch,roll=o.lat*.5,along=(f,l,u)=>V(0,0,0).addScaledVector(F,f).addScaledVector(L,l).addScaledVector(U,u),face=k=>along(0,Math.sin(roll*k),-Math.cos(roll*k)),qh=bodyQ(along(1,o.lat*.12,a*.4),face(.6)),qc=bodyQ(along(1,o.lat*.05,a+.1),face(1));
 root.visible=true;root.position.set(0,0,0);root.updateMatrixWorld(true);setWorldQ(b.Hips,qh.clone().multiply(R0.Hips.q));
 const hp=b.Hips.getWorldPosition(V(0,0,0));root.position.add(at(BELLY.HIPS,o.lat*.16,BELLY.HIGH+o.up).sub(hp));root.updateMatrixWorld(true);
 for(const [n,t] of [['Spine',.35],['Spine1',.7],['Spine2',1]])if(b[n])setWorldQ(b[n],qh.clone().slerp(qc,t).multiply(R0[n].q));
 for(const [n,t] of [['Neck',.45],['Head',1]])if(b[n]){const up_=1.15*t,d=along(Math.cos(up_)*Math.cos(o.look*t),-Math.sin(o.look*t)*Math.cos(up_),Math.sin(up_)),g=along(Math.sin(up_)*Math.cos(o.look*t),-Math.sin(o.look*t),-Math.cos(up_));setWorldQ(b[n],bodyQ(d,g).multiply(R0[n].q))}   /* chin up, eyes on the road */
 for(const [s,k] of [['Left',1],['Right',-1]]){if(b[s+'Shoulder'])setWorldQ(b[s+'Shoulder'],qc.clone().multiply(R0[s+'Shoulder'].q));
  const sh=b[s+'Arm'].getWorldPosition(V(0,0,0)),l1=sh.distanceTo(b[s+'ForeArm'].getWorldPosition(V(0,0,0))),l2=b[s+'Hand']?b[s+'ForeArm'].getWorldPosition(V(0,0,0)).distanceTo(b[s+'Hand'].getWorldPosition(V(0,0,0))):l1,[el,wr]=ik2(sh,at(BELLY.GRIP[0],k*BELLY.GRIP[1],BELLY.GRIP[2]),l1,l2,along(-.2,k*1,.35));   /* both hands on the front edge of the roof, elbows out */
  aimBone(s+'Arm',el.clone().sub(sh),qc);aimBone(s+'ForeArm',wr.clone().sub(el),qc);if(b[s+'Hand']){const fa=b[s+'ForeArm'].getWorldQuaternion(new THREE.Quaternion());setWorldQ(b[s+'Hand'],fa.multiply(R0[s+'ForeArm'].q.clone().invert()).multiply(R0[s+'Hand'].q))}
  const sw=o.lat*.55+Math.sin(o.t*7+k)*.02*o.fast,lift=o.up*1.6;   /* the legs trail, and swing out in a corner */
  aimBone(s+'UpLeg',along(-1,k*BELLY.LEGS+sw,-.1+lift),qh);aimBone(s+'Leg',along(-1,k*.05+sw*1.5,.34+lift*1.3+k*.05*Math.sin(o.t*5)*o.fast),qh);aimBone(s+'Foot',along(-1,k*.12+sw,.12),qh)}
 root.updateMatrixWorld(true)}
return {belly,GL,SK8,KK,KICK,SNK,WHEEL,J,setGlide,glideShoes,calm(){Object.assign(BODY_L,{lean:0,leanV:0,roll:0,pitch:0,pitchV:0,leg:.1,legV:0,was:0,air:false})},BODY_L,S,SKIN,RIDER,RIG,FEEL,step,pose,riderPose,rigTrucks,readInput,DPAD,store,clear(){prev={};_was=null},get prev(){return prev},set prev(v){prev=v},board,pivot};
`;
export default async function makeSkate(X){const {THREE,scene,cam,me,PAD,BODY}=X;
const src=await Promise.all(['board.js','controls.js','ride.js','glide.js'].map(f=>fetch(DIR+f+V8).then(r=>{if(!r.ok)throw new Error(f+' '+r.status);return r.text()})));
const LAYER=2,SC=new THREE.Group();SC.userData.indoor=true;SC.visible=false;scene.add(SC);
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* a real fingerboard is about an eighth of a board, and the skater comes out 20 cm tall. When you are the toy, it is your own size */
const size=()=>BODY.want>.6?1/8:BODY.want;let K=1/8;

/* ---------------------------------------------------------------- the words on screen */
const trick=document.createElement('div'),hist=document.createElement('div');trick.style.cssText='position:fixed;left:50%;top:5%;transform:translateX(-50%);text-align:center;font:30px Unitblock,monospace;color:#f4f2ec;text-shadow:0 2px 10px rgba(0,0,0,.75);opacity:0;transition:opacity .25s;pointer-events:none;z-index:6;white-space:nowrap';
{const s=document.createElement('style');s.textContent='.sk8 small{display:block;font-size:14px;opacity:.8;margin-top:4px}';document.head.appendChild(s);trick.className='sk8'}document.body.appendChild(trick);
const box=k=>{const e=document.createElement('input');e.type='checkbox';try{e.checked=JSON.parse(localStorage.getItem('skate.'+k)||'false')}catch(_){}return e};
const DOM={trick,hist,regular:box('regular'),mirrorAll:box('mirrorAll')};

/* ---------------------------------------------------------------- the skating itself */
const KEYS={},LATCH={},H={KEYS,LATCH,pickPad:()=>PAD.pick(),
 floor:(x,z,feet)=>X.floor(x*K,z*K,feet*K+.002,.15*K)/K,
 wall:(x,z,feet)=>X.wall(x*K,z*K,feet*K,{r:.22*K,step:.18*K,top:1.6*K,hs:[.24*K,.8*K,1.4*K]})};
const G=new Function('THREE','scene','$','H',src[0]+'\n'+HOST+'\n'+src[1]+'\n'+src[2]+'\n'+src[3]+'\n'+TAIL+'\n//# sourceURL=skate-in-the-house.js')(THREE,SC,id=>DOM[id],H);
const S=G.S;G.DPAD.on=G.store.get('dpadLay',true);G.DPAD.body=G.store.get('bodyStick',true);
const grip=v=>{globalThis.GRIP.BOARDS=v?globalThis.GRIP.OLD:1};grip(G.store.get('oldGrip',true));   /* 30 Dec: "things don't drive or skate right anymore": the boards' own grip is the normal one again */
/* the soft shadow under it: how high you are is read from it */
const blob=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,4,32,32,31);r.addColorStop(0,'rgba(0,0,0,.85)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.75).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));SC.add(m);return m})();
let dressedAt=0;
function dress(){SC.traverse(o=>{o.layers.set(LAYER);if(o.isMesh){o.frustumCulled=false;if(o.material.isMeshStandardMaterial&&!o.material.userData.dressed)X.dress(o.material)}});dressedAt=G.SKIN.ready?2:1}

/* ---------------------------------------------------------------- sound: wheels on the ground, nothing at all in the air */
let W=null;
function roll(dt){const A=X.audio();if(!A.AC||A.muted){if(W)W.g.gain.value=0;return}
 if(!W){const n=A.AC.sampleRate*2,b=A.AC.createBuffer(1,n,A.AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.82+(Math.random()*2-1)*.18;d[i]=l*2.2}const s=A.AC.createBufferSource(),f=A.AC.createBiquadFilter(),g=A.AC.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.Q.value=.7;g.gain.value=0;s.connect(f).connect(g).connect(A.master);s.start();W={s,f,g}}
 const v=SK.on&&!S.air?S.vel.length():0,t=A.AC.currentTime;W.g.gain.setTargetAtTime(v<.15?0:Math.min(.34,.05+v*.035),t,S.air?.012:.05);W.f.frequency.setTargetAtTime(380+v*170,t,.06)}
function knock(freq,vol,len){const A=X.audio();if(!A.AC||A.muted)return;const t=A.AC.currentTime,o=A.AC.createOscillator(),g=A.AC.createGain();o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.35,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(A.master);o.start();o.stop(t+len+.02)}

/* ---------------------------------------------------------------- putting it down, taking it, letting it go */
const SK={on:false,out:false,get oldGrip(){return globalThis.GRIP.BOARDS!==1},set oldGrip(v){grip(v);G.store.set('oldGrip',!!v)},get S(){return S},G,indoors:()=>SK.out};
let home=null,stood=null,acc=0,cy=null,orb=0,orbP=0,orbT=0,look0=null,pull=1,still=0;
const free=(x,y,z)=>!H.wall(x/K,z/K,y/K)&&[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>Math.abs(X.floor(x+a*.35*K,z+b*.35*K,y+.01,.1*K)-y)<.02*K+.004);
/* where you look, if that is flat; or else the floor ahead of you */
function spot(){const v=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),h={n:new THREE.Vector3()},t=X.cast(cam.position,v,3.1,h),big=BODY.k>.6;
 if(t<3.1-1e-4&&Math.abs(h.n.y)>.9){const q=cam.position.clone().addScaledVector(v,t),y=X.floor(q.x,q.z,q.y+.02,.02);if(Math.abs(y-q.y)<.05&&free(q.x,y,q.z))return [q.x,y,q.z]}
 for(const d of big?[1.3,1,1.7,.7]:[.45,.3,.7,1])for(const a of [0,.4,-.4,.8,-.8,1.4,-1.4,2.2,-2.2,3.1]){const x=me.x-Math.sin(me.yaw+a)*d,z=me.z-Math.cos(me.yaw+a)*d,y=X.floor(x,z,me.y+.05,.05);if(Math.abs(y-me.y)>.2||!free(x,y,z))continue;
  let ok=true;for(let u=.2;u<1&&ok;u+=.1)if(H.wall((me.x+(x-me.x)*u)/K,(me.z+(z-me.z)*u)/K,me.y/K))ok=false;if(ok)return [x,y,z]}
 return null}
function put(x,y,z,yaw){Object.assign(S,{yaw,vy:0,air:false,trick:null,rot:null,grind:null,manual:null,slide:null,grab:null,revert:null,seq:[],buf:[],aHold:null,pending:null,tilt:0,crouch:0,stumble:0,gN:null,lean:0,leanV:0,leanB:0,yawV:0,lat:0,wantG:0,th:0,thV:0,hip:0,hipV:0});G.calm();S.vel.set(0,0,0);S.pos.set(x/K,y/K+G.FEEL.hover,z/K);G.clear();G.RIG.lastYaw=yaw;home=[x,y,z,yaw];cy=null;C=null}
SK.spawn=(kind='board')=>{if(perch)SK.perch(false);if(SK.on)SK.leave();G.setGlide(kind);K=size();const q=spot();if(!q){SC.visible=SK.out=false;X.tip('No flat spot here. Look at a worktop or a clear bit of floor',3);return false}
 SK.out=true;SC.visible=true;put(q[0],q[1],q[2],me.yaw+Math.PI/2);SK.enter();return true};   /* facing the way you look: the board's nose is +x at yaw 0 */
SK.near=()=>SK.out&&!SK.on&&Math.hypot(S.pos.x*K-me.x,S.pos.z*K-me.z)<3.2&&Math.abs(S.pos.y*K-me.y)<2.2;
SK.enter=()=>{if(SK.on||!SK.out)return false;stood={x:me.x,y:me.y,z:me.z,yaw:me.yaw,pitch:me.pitch};SK.on=true;cy=null;C=null;orb=orbP=0;look0=null;for(const k in KEYS)delete KEYS[k];for(const k in LATCH)delete LATCH[k];SK.hold=true;
 X.tip(G.GL.kind!=='board'?(G.GL.ice?(PAD.used==='pad'?'Stick strides and leans · d-pad down jumps · Y lets go':'W strides · A D lean · S stops · Space jumps · Enter lets go'):(PAD.used==='pad'?G.GL.kind==='snake'?'Left stick side to side rides and turns · right stick steers the back wheels · d-pad down hops · Y lets go':'Stick wiggles and turns · d-pad down hops · Y lets go':'W wiggles · A D turn · S stops · Space hops · Enter lets go')):PAD.used==='pad'?'Stick rolls and leans · d-pad down pops · Y lets go':'W rolls · A D lean · Space pops · J L flip · Enter lets go',6);return true};
SK.leave=()=>{if(!SK.on)return;SK.on=false;if(BODY.k>.6||stood&&Math.hypot(stood.x-S.pos.x*K,stood.z-S.pos.z*K)<.3)Object.assign(me,stood);else{me.x=S.pos.x*K;me.z=S.pos.z*K;me.y=(S.pos.y-G.FEEL.hover)*K;me.pitch=-.1}S.vel.multiplyScalar(.2);cam.fov=62;cam.updateProjectionMatrix();X.tip('')};
SK.reset=()=>{if(home)put(...home)};
SK.clear=()=>{SK.leave();SK.out=false;SC.visible=false};
SK.isMine=o=>o===SC;SK.knock=knock;

/* the same skater, lying on the roof of the little car (game/vehicle/cars.js): the board is put away. LB: the body on two springs, thrown out of corners and off the roof, and brought back by the arms */
let perch=false,LB={lat:0,latV:0,up:0,upV:0,pitch:0,look:0,t:0};
SK.perch=on=>{if(on){if(SK.on)SK.leave();SK.out=false;K=size();G.setGlide('board');put(me.x,me.y,me.z,0)}perch=on;SK.posed=false;G.board.visible=!on;blob.visible=!on;SC.visible=on;SC.position.set(0,0,0);SC.quaternion.identity()};
SK.rider=(dt,r)=>{if(!perch)return;SC.position.set(0,0,0);SC.quaternion.identity();SC.scale.setScalar(1);SC.updateMatrixWorld();
 if(!SK.posed){G.pose();G.riderPose(dt);SK.posed=true}if(dressedAt<(G.SKIN.ready?2:1))dress();   /* once the usual way, which also puts away what belongs to a board */
 const h=Math.min(dt,.05),go=(k,to,w,z)=>{LB[k+'V']+=(w*w*(to-LB[k])-2*z*w*LB[k+'V'])*h;LB[k]+=LB[k+'V']*h},fast=cl(Math.abs(r.v)*K/2,0,1);
 go('lat',cl(r.lat*.42,-.5,.5),13,.6);go('up',r.air?.1:0,r.air?9:16,.55);LB.up=cl(LB.up,-.02,.3);LB.pitch+=(cl(r.brake*.12*fast-r.acc*.12+(r.air?.12:0),-.1,.3)-LB.pitch)*(1-Math.exp(-h*8));LB.look+=(cl(r.steer*.6,-.6,.6)-LB.look)*(1-Math.exp(-h*9));LB.t+=h*(.4+fast);
 S.pos.set(r.x/K,r.y/K+G.FEEL.hover,r.z/K);G.belly({r:new THREE.Vector3(r.x/K,r.y/K,r.z/K),yaw:r.yaw,lat:LB.lat,up:LB.up,pitch:LB.pitch,look:LB.look,fast,t:LB.t});G.board.visible=false;blob.visible=false;
 const P=new THREE.Vector3(r.x,r.y,r.z);SC.scale.setScalar(K);SC.quaternion.copy(r.tilt);SC.position.copy(P).sub(P.clone().applyQuaternion(r.tilt));SC.updateMatrixWorld(true)};

/* ---------------------------------------------------------------- keys. The skating has the whole keyboard while you ride, except what opens a menu */
const MINE=/^(Key[WASDJKLIGHTUQEF]|Space|Arrow(Up|Down|Left|Right))$/;
addEventListener('keydown',e=>{if(!SK.on||!X.playing()||e.target.tagName==='INPUT')return;const k=e.code,eat=()=>{e.preventDefault();e.stopImmediatePropagation()};
 if(k==='Enter'||k==='KeyF'){eat();if(!e.repeat)SK.leave()}else if(k==='KeyR'){eat();if(!e.repeat)SK.reset()}else if(k==='KeyZ')eat();else if(MINE.test(k)){eat();if(!e.repeat)LATCH[k]=true;KEYS[k]=true}},true);
addEventListener('keyup',e=>{KEYS[e.code]=false},true);addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=false});

/* ---------------------------------------------------------------- the frame */
let padWas=[];
SK.tick=dt=>{if(!SK.out)return;
 const p=SK.on?PAD.pick():null;
 if(SK.on&&p){const now=p.buttons.map(b=>b.pressed),hit=i=>now[i]&&!padWas[i];if(padWas.length&&(hit(3)&&G.DPAD.on||hit(2)&&G.DPAD.on))SK.leave();padWas=now}else padWas=[];
 if(K!==size()&&!SK.on){const w=[S.pos.x*K,(S.pos.y-G.FEEL.hover)*K,S.pos.z*K];K=size();put(...w,S.yaw)}
 const moving=S.air||S.vel.length()>.05||S.trick||S.revert||S.manual;still=SK.on||moving?0:still+dt;if(still>1.5)return;   /* put down and settled: it stands there and costs nothing */
 /* everything in here is worked out at real size, so the group stands at real size while it runs and is shrunk again for the picture */
 SC.scale.setScalar(1);SC.updateMatrixWorld();
 let inp=G.readInput();if(!SK.on)inp={...inp,lx:0,ly:0,rx:0,ry:0,sx:0,sy:0,motor:0,brake:0,A:false,B:false,X:false,Y:false,LT:0,RT:0,LB:false,RB:false};inp.stepBtn=false;inp.V=false;
 const li=DOM.regular.checked?{...inp,X:inp.B,B:inp.X,LT:inp.RT,RT:inp.LT}:inp;if(SK.hold){SK.hold=false;G.prev={...li}}
 acc=Math.min(acc+dt,.1);let ran=false;const hits=G.KK.hits;while(acc>=1/120){const air=S.air,vy=S.vy;S.bump=0;G.step(1/120,li);G.prev={...li};acc-=1/120;ran=true;
  if(S.air&&!air&&S.vy>1){knock(210,.5,.07);PAD.rumble(.25,.5,60)}else if(!S.air&&air){const k=cl(-vy/9,.15,1);knock(95,.55*k+.12,.13);PAD.rumble(k*.7,k*.4,90+80*k)}if(S.bump>1.5){knock(140,.35,.09);PAD.rumble(.4,.3,90)}}
 if(G.KK.hits!==hits){knock(120,.16,.05);PAD.rumble(.12,.18,50)}   /* the pushing foot lands */
 if(ran)for(const k in LATCH)delete LATCH[k];
 if(S.pos.y*K<home[1]-40||!isFinite(S.pos.x+S.pos.y+S.pos.z))SK.reset();
 if(G.GL.kind==='board')G.rigTrucks(dt);G.pose();G.riderPose(dt);G.glideShoes();if(dressedAt<(G.SKIN.ready?2:1))dress();
 {const g=H.floor(S.pos.x,S.pos.z,S.pos.y-G.FEEL.hover),h=Math.max(0,S.pos.y-G.FEEL.hover-g),q=1+h*.5;blob.position.set(S.pos.x,g+.012,S.pos.z);blob.rotation.y=S.yaw;blob.scale.set(q,1,q);blob.material.opacity=.75/(1+h*1.6)}
 SC.scale.setScalar(K);SC.updateMatrixWorld(true);roll(dt);
 if(SK.on)camera(dt)};
/* the car's chase camera (game/vehicle/cars.js, ROPE), on the board: the camera hangs from the tip of a stick behind you on an elastic rope. Speeding up lets it trail, braking brings it in,
   a corner swings it to the outside, a landing presses it down, and it comes to rest without swinging about. It follows the way you roll, never the deck, so spins stay the skater's.
   Sizes are a skater's instead of a car's, and full speed is 19 m/s instead of 45 */
const ROPE={HZ:[.95,.85,1.15],DAMP:[1,.95,.6],PER_G:[.3,.3,.06],MOST:[.8,.7,.35],POWER:.55,FEEL:1.6,G:1.8,HEAD:3.6,LAG:.06,LAG_MOST:.17,LAG_HZ:.6,LAG_DAMP:.65,AHEAD:1.3,DROP:.15,ROLL:.08,ROLL_MOST:.05},TWO=Math.PI*2;
let C=null;
function camera(dt){const h=Math.min(dt,.05);if(h<=0)return;const sp=Math.hypot(S.vel.x,S.vel.z),k=r=>1-Math.exp(-h*r),P=S.pos,fl=P.y-G.FEEL.hover,road=!S.air,vy=S.air?S.vy:0;
 if(look0){const d=wrap(me.yaw-look0.y),e=me.pitch-look0.p;if(Math.abs(d)<1&&(d||e)){orb+=d;orbP=cl(orbP+e,-.5,.5);orbT=1.4}}orbT-=dt;if(orbT<0){orb*=Math.exp(-dt*3);orbP*=Math.exp(-dt*3)}
 const go=sp>.7?Math.atan2(-S.vel.z,S.vel.x):cy===null?S.yaw:cy;if(cy===null||!C){cy=go;pull=1;C={h:fl,d:0,o:[0,0,0],v:[0,0,0],feed:[0,0,0],feel:0,lag:0,lagV:0,was:[S.vel.x,vy,S.vel.z],go}}
 cy+=wrap(go-cy)*k(sp>.7?ROPE.HEAD+sp*.2:0);
 const y0=cy+C.lag,ax=[Math.cos(y0),-Math.sin(y0)],now=[S.vel.x,vy,S.vel.z],a=now.map((v,i)=>(v-C.was[i])/(9.81*h));C.was=now;C.feel+=((road?1:0)-C.feel)*k(9);
 const g=[a[0]*ax[0]+a[2]*ax[1],-a[0]*ax[1]+a[2]*ax[0],a[1]].map(v=>cl(v,-ROPE.G,ROPE.G)*C.feel);for(let i=0;i<3;i++)C.feed[i]+=(g[i]-C.feed[i])*k(TWO*ROPE.FEEL);   /* along, to the right, up */
 const turn=wrap(go-C.go)/h;C.go=go;const want=road?cl(-turn*ROPE.LAG*cl(sp/4,0,1),-ROPE.LAG_MOST,ROPE.LAG_MOST):0,wl=TWO*ROPE.LAG_HZ;C.lagV+=(wl*wl*(want-C.lag)-2*ROPE.LAG_DAMP*wl*C.lagV)*h;C.lag+=C.lagV*h;
 for(let n=0;n<4;n++)for(let i=0;i<3;i++){const w=TWO*ROPE.HZ[i],hang=-ROPE.PER_G[i]*C.feed[i]*(i===0&&C.feed[0]>0?ROPE.POWER:1),edge=cl((Math.abs(C.o[i])/ROPE.MOST[i]-.7)/.3,0,1);
  C.v[i]+=(w*w*(hang-C.o[i])-(2*ROPE.DAMP[i]*w+12*edge)*C.v[i])*h/4;C.o[i]=cl(C.o[i]+C.v[i]*h/4,-ROPE.MOST[i],ROPE.MOST[i])}
 C.h+=(fl-C.h)*k(road?7:2.2);C.h=cl(C.h,fl-1.6,fl+1.2);C.d+=(cl(sp/19,0,1)-C.d)*k(2);   /* it climbs slowly in the air, so a pop goes up in the picture */
 const y=cy+C.lag+orb,fx=Math.cos(y),fz=-Math.sin(y),D=2.35+C.d*.7-C.o[0],up=1.7-orbP*3.2+C.o[2],off=C.o[1],ex=u=>[P.x-fx*D*u-fz*off*u,P.z-fz*D*u+fx*off*u];
 let q=1;for(let i=1;i<=8;i++){const u=i/8,[x,z]=ex(u);if(X.wall(x*K,z*K,(C.h+.55+(up-.55)*u)*K,{r:.05,step:.01,top:.1,hs:[.02]})){q=Math.max(.3,(i-1)/8);break}}pull=q<pull?pull+(q-pull)*Math.min(1,dt*16):pull+(q-pull)*Math.min(1,dt*2.5);
 const [x,z]=ex(pull),eye=new THREE.Vector3(x,C.h+.55+(up-.55)*pull+(1-pull)*.7,z),at=new THREE.Vector3(P.x+fx*ROPE.AHEAD,C.h+.6-ROPE.DROP*C.d,P.z+fz*ROPE.AHEAD),d=at.sub(eye).normalize();
 C.roll=cl(C.o[1]*ROPE.ROLL,-ROPE.ROLL_MOST,ROPE.ROLL_MOST);cam.position.copy(eye).multiplyScalar(K);me.x=P.x*K;me.z=P.z*K;me.y=fl*K;me.yaw=Math.atan2(-d.x,-d.z);me.pitch=Math.asin(cl(d.y,-1,1));look0={y:me.yaw,p:me.pitch}}
/* after the camcorder has had its say, as with the cars: a wider view with speed, and the tilt of the rope */
SK.after=()=>{if(!SK.on||!C)return;const f=62+10*C.d;if(Math.abs(cam.fov-f)>.02){cam.fov=f;cam.updateProjectionMatrix()}cam.rotation.z+=C.roll||0};
return SK}
