/*
 * Manca: you, seen from outside, on foot. Your figure walks, runs, jumps, lands, crouches and rolls, and a camera follows him.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE). The movement clips are Quaternius' (Universal Animation Library 1 and 2, CC0), packed by tools/ual/bake.py.
 *
 * move.js still decides where he goes: nothing in here moves you. The clips only pose him, put on his own bones, and the stop motion of plastic.js holds the poses.
 * The camera is her Ironclad's on-foot one (holder.rs, drive_walk): it looks over his right shoulder and only you turn it, so the way the stick walks stays put.
 */
await import('./plastic.js'+new URL(import.meta.url).search);
const TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),soft=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
/* Ironclad's own numbers: how far back, how high it aims, how far over the shoulder, how wide it sees (degrees across), how far it tips, how close to a wall (metres for a person 1.75 m tall). In at once against a wall, out slowly */
export const CAMERA={DIST:3,AIM:1.5,SHOULDER:.5,WIDE:80,TALLEST:75,PITCH:-.15,UP:.6,DOWN:.9,GAP:.2,LEAST:.4,OUT:.4};
/* PACES: the speeds (m/s) that are all walk, all jog, all sprint. TURN: how quickly he faces where he goes. POSES: about how many poses a second while his legs go; a stride always gets the same whole number of them, so each one lands on the same poses */
export const GAIT={PACES:[2,4.4,6.9],TURN:13,POSES:12,LEGS:.88};
const BONE={Hips:'Hip',Spine:'Back',Head:'Head',LeftShoulder:'ShoulderLeft',LeftArm:'UpperarmLeft',LeftForeArm:'ForearmLeft',LeftHand:'HandLeft',LeftUpLeg:'ThighLeft',LeftLeg:'ShinLeft',LeftFoot:'FootLeft',LeftToeBase:'ToeLeft'};
for(const k of Object.keys(BONE))if(k.startsWith('Left'))BONE[k.replace('Left','Right')]=BONE[k].replace('Left','Right');

export default async function makeWalk(X){const {THREE,scene,cam,me,BODY,mover,eyes}=X,F=mover.F,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),UP=V(0,1,0);
const url=f=>new URL('../../assets/models/'+f,import.meta.url).href;
const [buf,gl]=await Promise.all([fetch(url('walk.bin')).then(r=>{if(!r.ok)throw new Error('walk.bin '+r.status);return r.arrayBuffer()}),new Promise((a,b)=>new THREE.GLTFLoader().load(url('rider.glb'),a,undefined,b))]);
const hl=new DataView(buf).getUint32(0,true),HEAD=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),DATA=new Int16Array(buf,4+hl),NB=HEAD.bones.length,W=NB*4+3;

/* ---------------------------------------------------------------- the figure, and the clips put on his bones */
const G=new THREE.Group(),root=gl.scene,b={},rest={},all=[],LEG=GAIT.LEGS;G.userData.indoor=true;G.visible=false;root.updateMatrixWorld(true);
root.traverse(o=>{if(o.isBone)all.push(o)});const plain=n=>n.replace(/[^A-Za-z]/g,'');for(const n in BONE)b[n]=all.find(o=>plain(o.name)===BONE[n]);
const P=n=>b[n].getWorldPosition(V());root.scale.multiplyScalar(LEG/(P('LeftUpLeg').distanceTo(P('LeftLeg'))+P('LeftLeg').distanceTo(P('LeftFoot'))));root.updateMatrixWorld(true);
const NEXT={UpLeg:'Leg',Leg:'Foot',Arm:'ForeArm',ForeArm:'Hand'},PARTS=[];
for(const n in BONE){if(!b[n])continue;const m=/^(Left|Right)(.*)$/.exec(n),c=m&&NEXT[m[2]],q=b[n].getWorldQuaternion(Q());
 /* the two do not stand the same way at rest (his arms, theirs): fix turns his limb onto theirs before the clip turns it. A hand goes with its forearm */
 const f=Q();if(c)f.setFromUnitVectors(P(m[1]+c).sub(P(n)).normalize(),V(...HEAD.dir[n]));rest[n]={q,f,y:P(n).y};if(m&&m[2]==='Hand')f.copy(rest[m[1]+'ForeArm'].f);
 PARTS.push({n,bone:b[n],i:HEAD.bones.indexOf(n==='Spine'?'Spine2':n),q:f.clone().multiply(q)})}   /* he has one back bone where the clips have three: it takes the chest's */
const SOLE=Math.min(rest.LeftToeBase.y,rest.RightToeBase.y)-.03,HIP=rest.Hips.y-SOLE,feet=['LeftFoot','RightFoot','LeftToeBase','RightToeBase'].map(n=>({bone:b[n],up:rest[n].y-SOLE}));
root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;X.dress(o.material);PLASTIC.shine(o.material)}});G.add(root);const hold=PLASTIC.holder(THREE,root,all);
const blob=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,4,32,32,31);r.addColorStop(0,'rgba(0,0,0,.85)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));G.add(m);return m})();
G.traverse(o=>o.layers.set(2));scene.add(G);

/* a pose is one flat list, the way the file has it. clip at a time in seconds (or, for a stride, at a share of it), mixed into O */
const O=new Float32Array(W),A=new Float32Array(W);
function read(k,f,out,loop){const c=HEAD.clips[k],n=c.n-1;f=loop?((f%n)+n)%n:cl(f,0,n);const i=Math.floor(f),u=f-i,a=c.at+i*W,z=c.at+Math.min(n,i+1)*W;
 for(let q=0;q<NB*4;q+=4){let d=0;for(let j=0;j<4;j++)d+=DATA[a+q+j]*DATA[z+q+j];const s=d<0?-1:1;for(let j=0;j<4;j++)out[q+j]=(DATA[a+q+j]*(1-u)+DATA[z+q+j]*s*u)/32767}
 for(let j=NB*4;j<W;j++)out[j]=(DATA[a+j]*(1-u)+DATA[z+j]*u)/8192}
function mix(k,f,w,loop){if(w<=.001)return;if(w>=.999){read(k,f,O,loop);return}read(k,f,A,loop);for(let q=0;q<NB*4;q+=4){let d=0;for(let j=0;j<4;j++)d+=O[q+j]*A[q+j];const s=d<0?-1:1;for(let j=0;j<4;j++)O[q+j]+=(A[q+j]*s-O[q+j])*w}for(let j=NB*4;j<W;j++)O[j]+=(A[j]-O[j])*w}
const clip=k=>HEAD.clips[k],fps=HEAD.fps,stride=(k,u)=>clip(k).step+u*(clip(k).n-1);

/* poses set by hand, for what the packs have no clip for: which way each limb points, in his own frame (left, up, forward). lean: how far his back tips forward */
const LIMBS={};for(const n of ['LeftArm','LeftForeArm','LeftUpLeg','LeftLeg'])LIMBS[n]=V(...HEAD.dir[n]);for(const n of ['RightArm','RightForeArm','RightUpLeg','RightLeg'])LIMBS[n]=V(...HEAD.dir[n]);
const H=new Float32Array(W),_a=Q(),_d=V();
function set(p,lean,head=0){const at=(n,q)=>{const i=HEAD.bones.indexOf(n)*4;H[i]=q.x;H[i+1]=q.y;H[i+2]=q.z;H[i+3]=q.w};H.fill(0);_a.setFromAxisAngle(V(1,0,0),lean);for(const n of HEAD.bones)at(n,_a);at('Head',_a.clone().setFromAxisAngle(V(1,0,0),lean-head));
 for(const n in LIMBS){const q=Q().setFromUnitVectors(LIMBS[n],_d.set(...p[n]).normalize());at(n,q);const end={ForeArm:'Hand',Leg:'Foot'}[n.replace(/^(Left|Right)/,'')];if(end){const side=n.startsWith('Left')?'Left':'Right';at(side+end,end==='Foot'?_a.clone().setFromAxisAngle(V(1,0,0),p.toe||0):q);if(end==='Foot')at(side+'ToeBase',_a.clone().setFromAxisAngle(V(1,0,0),p.toe||0))}}}
/* hanging by his hands, legs loose and swinging a little */
const hanging=t=>{const s=Math.sin(t*2.6)*.07;set({LeftArm:[.3,1,.22],LeftForeArm:[-.12,1,.16],RightArm:[-.3,1,.22],RightForeArm:[.12,1,.16],LeftUpLeg:[.1,-1,.28+s],LeftLeg:[.02,-1,-.22+s],RightUpLeg:[-.1,-1,.12+s],RightLeg:[-.02,-1,-.42+s],toe:.5},.06,.25)};
/* up a wall, hand over hand: u is where he is in it, a whole turn for two reaches */
const climbing=u=>{const s=Math.sin(u*TAU),q=[.5+.5*s,.5-.5*s],arm=(k,a)=>[[k*.35,-.15+1.15*a,.55],[-k*.1,1,.35-.1*a]],leg=(k,a)=>[[k*.3,-1+.95*a,.25+.6*a],[0,-1,-.15-.35*a]],[la,lf]=arm(1,q[0]),[ra,rf]=arm(-1,q[1]),[ll,lk]=leg(1,q[1]),[rl,rk]=leg(-1,q[0]);set({LeftArm:la,LeftForeArm:lf,RightArm:ra,RightForeArm:rf,LeftUpLeg:ll,LeftLeg:lk,RightUpLeg:rl,RightLeg:rk,toe:.45},.05,.45)};
/* NEAR: how far his middle is from a wall he is on, metres for his own size: hanging, climbing, running along it. TIP: how far he tips away from a wall he runs along. At 1:10 the game keeps you further from a wall than his arms are long, so he is drawn over to it; where you are does not change */
const WALL={NEAR:{hang:.27,climb:.34,wallrun:.16},TIP:.4,CLIMB:2.6};

/* ---------------------------------------------------------------- what he is doing */
const S={on:false,yaw:0,t:0,air:0,jumped:false,land:9,hit:0,wasAir:false,low:0,go:0,dist:CAMERA.DIST,fresh:true,hid:false,vy:0,off:V(),lift:0,tip:0,run:0,out:9,slid:false};
try{S.on=localStorage.getItem('manca-foot')==='out'}catch(_){}
/* his speed in his own lengths. The smallest size keeps the reach and speed of a 35 cm person (move.js), so at 1:10 he covers twice the ground for his legs: a walk is a jog there, a run is a sprint */
const own=v=>v*mover.K/BODY.k;
/* how much of walk, jog and sprint there is at a speed, and how far a whole stride (two steps) takes him: his feet keep up with the floor */
function mixOf(v){const [w,j,s]=GAIT.PACES,a=soft((v-w)/(j-w)),z=soft((v-j)/(s-j));return {a,z}}
function strideOf(v){if(F.crouch)return clip('creep').go*LEG*1.2;   /* its feet go further back than the pack says it moves */const {a,z}=mixOf(v),g=k=>clip(k).go*LEG;return Math.max(.5,(g('walk')*(1-a)+g('jog')*a)*(1-z)+g('sprint')*z)}
const _q=Q(),_p=Q(),_r=Q();
function pose(pos,top){root.position.set(0,0,0);root.quaternion.setFromAxisAngle(UP,S.yaw).multiply(_r.setFromAxisAngle(V(0,0,1),S.tip));_r.copy(root.quaternion);root.updateMatrixWorld(true);
 for(const p of PARTS){const i=p.i*4;_q.set(O[i],O[i+1],O[i+2],O[i+3]).normalize().multiply(p.q).premultiply(_r);p.bone.parent.getWorldQuaternion(_p);p.bone.quaternion.copy(_p.invert().multiply(_q));p.bone.updateMatrixWorld(true)}
 const h=V(O[NB*4]*LEG,Math.max(.13,HIP+O[NB*4+1]*LEG),O[NB*4+2]*LEG).applyQuaternion(_r).add(pos);root.position.add(h.sub(P('Hips')));root.updateMatrixWorld(true);
 if(top!==undefined)S.lift+=(top-(P('LeftHand').y+P('RightHand').y)/2-S.lift)*S.grab;   /* hanging: his hands are on the edge */
 if(S.lift){root.position.y+=S.lift;root.updateMatrixWorld(true)}
 let dip=0;for(const f of feet)dip=Math.max(dip,pos.y+f.up*.8-f.bone.getWorldPosition(V()).y);if(dip>0&&!F.air){root.position.y+=dip;root.updateMatrixWorld(true)}}   /* never a foot through the floor */
function body(dt){const K=mover.K,k=BODY.k,h=dt*mover.TS,mv=F.mv,m=mv&&mv.k,v=own(F.v.length());S.t+=h;
 const d=mv&&(mv.k==='hang'||mv.k==='climb')?V().copy(mv.n).negate():mv&&mv.dir?mv.dir:v>.25?F.v:null;if(d){const to=Math.atan2(d.x,d.z);S.yaw=S.fresh?to:wrap(S.yaw+wrap(to-S.yaw)*(1-Math.exp(-dt*GAIT.TURN)))}
 const air=F.air||!!m&&m!=='roll'&&m!=='slide'&&m!=='hard',on=m==='hang'||m==='climb'||m==='wallrun';if(air){S.air=S.wasAir?S.air+h:0;if(!S.wasAir)S.jumped=F.vy>1||!!m;S.vy=Math.min(S.vy,F.vy)}else if(S.wasAir){S.land=0;S.hit=cl(-S.vy/12,.15,1);S.vy=0}S.wasAir=air;S.land+=h;
 const low=!air&&F.crouch&&m!=='slide'?1:0;S.low+=(low-S.low)*(1-Math.exp(-h*12));S.go+=((m||air?0:cl(v/.8,0,1))-S.go)*(1-Math.exp(-h*14));
 const f0=eyes.steps/2,cps=v>.2?v*mover.TS/strideOf(v):0,n=cps?cl(2*Math.round(GAIT.POSES/cps/2),4,12):0,stop=X.stop(),u=stop&&n?Math.round(f0*n)/n:f0;let id;
 mix('idle',S.t*fps,1,true);
 if(S.go>.01&&!air){const {a,z}=mixOf(v);read('walk',stride('walk',u),O2,true);const keep=O.slice();O.set(O2);mix('jog',stride('jog',u),a,true);mix('sprint',stride('sprint',u),z,true);if(S.go<.999){const t=O.slice();O.set(keep);blend(t,S.go)}}
 if(S.low>.01){const t0=O.slice();read('low',S.t*fps,O,true);if(S.go>.01){const l=O.slice();read('creep',stride('creep',u),O,true);if(S.go<.999){const t=O.slice();O.set(l);blend(t,S.go)}}if(S.low<.999){const t=O.slice();O.set(t0);blend(t,S.low)}}
 if(air){const s=S.jumped?.12+S.air:9;if(s<1.3){mix('up',s*fps,soft(S.air/.06));mix('fall',S.t*fps,soft((s-1)/.3),true)}else mix('fall',S.t*fps,S.jumped?1:soft(S.air/.2),true)}
 else if(m==='roll')mix('roll',(.3+.75*cl(mv.t/.55,0,1))*fps,1);
 else if(S.land<.75||m==='hard'){const w=(m==='hard'?1:S.hit*(1-cl(v/5,0,.85)))*soft((.75-(m==='hard'?mv.t:S.land))/.4);mix('land',(.08+(m==='hard'?mv.t:S.land))*fps,w)}
 /* on a wall, over something, along the floor */
 if(m==='hang'){hanging(S.t);blend(H,soft(mv.t/.12))}else if(m==='climb'){climbing(mv.t*WALL.CLIMB);blend(H,soft(mv.t/.08))}
 else if(m==='wallrun'){S.run+=h*own(mv.speed)/(clip('sprint').go*LEG);mix('sprint',stride('sprint',S.run),soft(mv.t/.08),true)}
 else if(m==='vault'||m==='mantle')mix('over',cl(mv.t/mv.time,0,1)*(clip('over').n-1),soft(mv.t/.06));
 if(m==='slide'){const s=.08+mv.t*1.6,e=(clip('slideIn').n-1)/fps;if(s<e)mix('slideIn',s*fps,soft(mv.t/.06));else mix('slide',(s-e)*fps,1,true);S.slid=true}else if(S.slid){S.slid=false;S.out=air?9:0}
 S.out+=h;if(S.out<.36&&!air&&!m&&!low)mix('slideOut',(.14+S.out)*fps,soft((.36-S.out)/.16));
 S.tip+=((m==='wallrun'?mv.right?-WALL.TIP:WALL.TIP:0)-S.tip)*(1-Math.exp(-dt*14));
 {const to=V();if(on){const l=m==='hang'?V(me.x,0,me.z).sub(mv.l.p).setY(0).dot(mv.n):X.cast(V(me.x,me.y+1.05*K,me.z),V().copy(mv.n).negate(),K*1.5,{n:V()});if(l<K*1.5-1e-4)to.copy(mv.n).multiplyScalar(-(l-WALL.NEAR[m]*k))}S.off.lerp(to,1-Math.exp(-dt*16))}
 S.grab=1-Math.exp(-dt*20);if(m!=='hang')S.lift=Math.abs(S.lift)<.005?0:S.lift*Math.exp(-dt*11);
 if(n&&S.go>.9&&!air&&!m&&S.out>.36)id=Math.round(f0*n)+n*1e6;
 const pos=V(me.x,Math.max(-.3,air||eyes.feet===null?me.y:eyes.feet),me.z).add(S.off).divideScalar(k);G.scale.setScalar(1);G.updateMatrixWorld();pose(pos,m==='hang'?mv.l.top/k:undefined);
 hold.tick(dt,pos,S.yaw,stop,id);G.scale.setScalar(k);G.updateMatrixWorld(true);
 const g=X.floor(me.x,me.z,me.y+.01,.1*K)/k,up=Math.max(0,pos.y-g);blob.position.set(pos.x,g+.012,pos.z);blob.scale.setScalar(1+up*.5);blob.material.opacity=.7/(1+up*1.6);S.fresh=false}
const O2=new Float32Array(W);function blend(t,w){for(let q=0;q<NB*4;q+=4){let d=0;for(let j=0;j<4;j++)d+=O[q+j]*t[q+j];const s=d<0?-1:1;for(let j=0;j<4;j++)O[q+j]+=(t[q+j]*s-O[q+j])*w}for(let j=NB*4;j<W;j++)O[j]+=(t[j]-O[j])*w}

/* ---------------------------------------------------------------- the camera */
function camera(dt){const k=BODY.k,C=CAMERA;me.pitch=cl(me.pitch,-C.DOWN,C.UP);const r=Q().setFromEuler(new THREE.Euler(me.pitch,me.yaw,0,'YXZ')),hit={n:V()},head=V(me.x,(eyes.feet===null?me.y:eyes.feet)+C.AIM*k,me.z),side=V(1,0,0).applyQuaternion(r),back=V(0,0,1).applyQuaternion(r);
 const out=Math.min(C.SHOULDER*k,Math.max(0,X.cast(head,side,(C.SHOULDER+C.GAP)*k,hit)-C.GAP*k)),aim=head.addScaledVector(side,out),t=X.cast(aim,back,C.DIST*k,hit)/k,want=t<C.DIST-1e-4?Math.max(C.LEAST,t-C.GAP):C.DIST;
 S.dist=want<S.dist?want:S.dist+(want-S.dist)*(1-Math.exp(-dt/C.OUT));cam.position.copy(aim).addScaledVector(back,Math.min(S.dist,Math.max(.05,t-.05))*k)}
const api={S,G,cam,get on(){return S.on&&!X.riding()},get reach(){return api.on?S.dist*BODY.k:0},
 set(v){S.on=!!v;S.fresh=true;S.dist=CAMERA.DIST;hold.again();if(S.on)me.pitch=CAMERA.PITCH;try{localStorage.setItem('manca-foot',v?'out':'eyes')}catch(_){}},toggle(){api.set(!S.on)},
 /* the steps you hear are the ones he takes */
 pace:v=>api.on?2*own(v)/strideOf(own(v)):0,
 tick(dt){if(!api.on){api.away();return}if(S.fresh)S.yaw=me.yaw+Math.PI;camera(dt);body(dt);G.visible=cam.position.distanceTo(V(me.x,me.y+BODY.k,me.z))>.55*BODY.k;},
 away(){if(G.visible){G.visible=false;hold.again()}S.fresh=true;if(S.hid){S.hid=false;const s=X.toy();if(s)s.visible=true}},
 after(){if(!api.on)return;const s=X.toy();if(s&&BODY.k<.6&&s.visible){s.visible=false;S.hid=true}   /* small, the skater on the board you left is you */
  const v=2*Math.atan(Math.tan(CAMERA.WIDE*Math.PI/360)/Math.max(.1,cam.aspect))*180/Math.PI;cam.fov*=Math.min(CAMERA.TALLEST,v)/62;cam.updateProjectionMatrix()}};
return api}
