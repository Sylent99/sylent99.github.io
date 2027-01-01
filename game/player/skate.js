/*
 * Manca: the desk-toy skateboard. An action figure on a fingerboard: put it on a worktop or the floor, take control of it, let it go again.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE). The controls it loads (game/physics/controls.js) are not: see that file.
 *
 * The board, the skater, the trick book and the riding are the skate practice page's own files (board.js, controls.js, ride.js), so there is one copy of each.
 * They expect a page around them: a ground, walls, a ramp, a bike. HOST below is that page, made of the house. All of it runs at real size in a world 1/K
 * as big, the way the cars do, and only the picture is shrunk (SC).
 */
await import('../physics/grip.js'+new URL(import.meta.url).search);   /* the grip every ride shares; the page's own ?v=, so never an old copy */
await import('./plastic.js'+new URL(import.meta.url).search);   /* the skater as a moulded toy, moved in stop motion */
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
SKIN.ghost=[];SKIN.dressLater=true;RIDER.bodyAlpha=1;
/* THE SKATER ON THE LITTLE CAR (Beatrice, 30 Dec: "laying on top really Like belly on, head first"; 31 Dec: "The placement of the player on the car, and third and first person as the character / and an animation to get on the car").
   He lies on the car's own shape: o.top(f,l) is how high the car is under a point, o.edge the front edge of its roof. His hands hold the lip at the foot of the windscreen, his chest is on the front of the roof, and his legs follow the back glass down to the boot. A van's front is too steep for that: there he holds the edge of the roof.
   Everything is in the car's frame: f forward, l left, u up from the road, metres for a 1.75 m person.
   REACH: how far in front of the roof that lip is held, DROP: the furthest down he can reach for it; SHO: shoulders behind the edge, holding the lip and holding the roof; IN: half how far apart the hands are; HIP, CHEST, LIMB: how thick he is there; LEGS: half how far apart the knees are */
const LIE={REACH:.3,DROP:.27,SHO:[.03,.27],IN:.21,HIP:.085,CHEST:.105,LIMB:.07,LEGS:.12};
const mixP=(a,b,t)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((v,i)=>v+(b[k][i]-v)*t):a[k]+(b[k]-a[k])*t;return o};
function lying(o){const T=o.top,E=o.edge,lip=T(E-.05,0)-T(E+LIE.REACH,0)<LIE.DROP,gf=lip?E+LIE.REACH:E+.015,gu=T(lip?gf:E-.05,LIE.IN)+.03,sh=E-LIE.SHO[lip?0:1],tl=SKIN.torso,hf=sh-tl*.97,hu=T(hf,0)+LIE.HIP+o.up,cu=T(E-.05,0)+LIE.CHEST+o.up,a=Math.atan2(cu-hu,sh-hf),lat=o.lat,P={hip:[hf,lat*.16,hu],up:[Math.cos(a),lat*.12,Math.sin(a)],face:[Math.sin(a),Math.sin(lat*.5)*.6,-Math.cos(a)],up2:[Math.cos(a+.1+o.pitch),lat*.05,Math.sin(a+.1+o.pitch)],face2:[Math.sin(a+.1+o.pitch),Math.sin(lat*.5),-Math.cos(a+.1+o.pitch)],
  hl:[gf,LIE.IN,gu],hr:[gf,-LIE.IN,gu],pl:[-.35,1,.25],pr:[-.35,-1,.25],headUp:1.12,look:o.look};
 for(const [n,k] of [['l',1],['r',-1]]){const l0=lat*.16+k*.09,sw=lat*.5+Math.sin(o.t*7+k)*.012*o.fast,kf=hf-SKIN.l1*.96,ku=Math.max(T(kf,k*LIE.LEGS)+LIE.LIMB,hu-.3)+o.up*.8,af=kf-SKIN.l2*.95,au=Math.max(T(Math.max(af,o.back+.03),k*LIE.LEGS)+LIE.LIMB+.01,ku-.24)+o.up*1.1+Math.max(0,k*Math.sin(o.t*5))*.02*o.fast;
  P['t'+n]=[kf-hf,k*LIE.LEGS+sw-l0*.4,ku-hu];P['s'+n]=[af-kf,k*.03+sw*.8,au-ku];P['f'+n]=[-1,k*.15,-.25]}
 return P}
/* sitting on the front edge of the roof, where a roof is too short to lie on and the windscreen too steep to reach over (Beatrice, 31 Dec, of the thirties car: "a seaated position rather than a belly position would be better"). Feet on the bonnet, hands on the edge beside him.
   BACK: how far behind the edge he sits, UP: hip over the roof, FEET: how far in front of the edge they stand, SHORT: a roof under this length is sat on */
const SIT={BACK:.13,UP:.1,FEET:.4,LEAN:.12,SHORT:1.2};
const sits=o=>o.edge-o.tail<SIT.SHORT&&o.top(o.edge-.05,0)-o.top(o.edge+LIE.REACH,0)>=LIE.DROP;
function sitting(o){const T=o.top,E=o.edge,h=[E-SIT.BACK,o.lat*.05,T(E-.1,0)+SIT.UP+o.up],a=SIT.LEAN+o.pitch*.8,l=o.lat*.55,up=[a,l,1],face=[1,0,-a],up2=[a*1.3,l*1.25,1],P={hip:h,up,face,up2,face2:[1,0,-a*1.3],headUp:.06,look:o.look};
 for(const [n,k] of [['l',1],['r',-1]]){P['h'+n]=[E-.04,k*Math.min(.36,o.half[0]*.95),T(E-.05,.25)+.03];P['p'+n]=[-.9,k*.7,.2];
  const hj=new THREE.Vector3(k*.09+h[1],h[2]-.02,h[0]),ft=new THREE.Vector3(k*.13,T(E+SIT.FEET,.13)+SKIN.ankH+.02,E+SIT.FEET),[kn,an]=ik2(hj,ft,SKIN.l1,SKIN.l2,new THREE.Vector3(k*.25,1,.6));P['t'+n]=[kn.z-hj.z,kn.x-hj.x,kn.y-hj.y];P['s'+n]=[an.z-kn.z,an.x-kn.x,an.y-kn.y];P['f'+n]=[1,k*.12,-.3]}
 return P}
const rest=o=>sits(o)?sitting(o):lying(o);
/* how far in front of his neck his eyes are, so his own chest is behind the picture: sitting up it is under him, lying it is behind */
const eyeOut=o=>sits(o)?.2:.05;
/* on his feet: g is where he is in his stride (-1 standing), h the way he goes, low how far he is crouched, arms -1 back to 1 forward */
function upright(f,l,u,h,g,low,arms){const run=g>=0?1:0,s=run?Math.sin(g*Math.PI*2):0,ln=.12*run+.55*low,H=.93-.3*low+run*.03*Math.abs(s),up=[h[0]*ln,h[1]*ln,1],face=[h[0],h[1],-ln],side=[-h[1],h[0]],P={hip:[f,l,u+H],up,face,up2:[h[0]*ln*1.2,h[1]*ln*1.2,1],face2:face,headUp:.35*low,look:0};
 const at=(fw,sd,v)=>[f+h[0]*fw+side[0]*sd,l+h[1]*fw+side[1]*sd,u+v],dir=(fw,sd,v)=>[h[0]*fw+side[0]*sd,h[1]*fw+side[1]*sd,v];
 for(const [n,k] of [['l',1],['r',-1]]){const w=s*k,a=arms+(run?-w*.8:0);P['h'+n]=at(.05+.42*a+ln*.3,k*.26,H+.12+.2*Math.abs(a)-low*.05);P['p'+n]=dir(-1,k*.4,-.3);
  P['t'+n]=dir(.05+.75*w*run+.95*low,k*.05,-1);P['s'+n]=dir(-.05-run*(.45-.45*w)-.95*low,0,-1);P['f'+n]=dir(1,k*.15,-.35)}
 return P}
function wear(o,P){const b=SKIN.b,R0=SKIN.rest,root=SKIN.root,V=(x,y,z)=>new THREE.Vector3(x,y,z),F=V(Math.sin(o.yaw),0,Math.cos(o.yaw)),L=V(F.z,0,-F.x),dir=a=>V(0,0,0).addScaledVector(F,a[0]).addScaledVector(L,a[1]).add(V(0,a[2],0)),at=a=>dir(a).add(o.r),qh=bodyQ(dir(P.up),dir(P.face)),qc=bodyQ(dir(P.up2),dir(P.face2));
 root.visible=true;root.position.set(0,0,0);root.quaternion.identity();root.updateMatrixWorld(true);setWorldQ(b.Hips,qh.clone().multiply(R0.Hips.q));const hp=b.Hips.getWorldPosition(V(0,0,0));root.position.add(at(P.hip).sub(hp));root.updateMatrixWorld(true);
 for(const [n,t] of [['Spine',.35],['Spine1',.7],['Spine2',1]])if(b[n])setWorldQ(b[n],qh.clone().slerp(qc,t).multiply(R0[n].q));
 /* the neck bends back from the chest, so the eyes are on the road, and turns into a corner */
 const U=dir(P.up2).normalize(),X=dir(P.face2).addScaledVector(U,-dir(P.face2).dot(U)).normalize(),S=V(0,0,0).crossVectors(U,X);
 for(const [n,t] of [['Neck',.45],['Head',1]])if(b[n]){const q=new THREE.Quaternion().setFromAxisAngle(S,-P.headUp*t),k=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),-P.look*t);setWorldQ(b[n],k.multiply(q).multiply(qc).multiply(R0[n].q))}
 for(const [s,n] of [['Left','l'],['Right','r']]){if(b[s+'Shoulder'])setWorldQ(b[s+'Shoulder'],qc.clone().multiply(R0[s+'Shoulder'].q));
  const sh=b[s+'Arm'].getWorldPosition(V(0,0,0)),[el,wr]=ik2(sh,at(P['h'+n]),SKIN.a1,SKIN.a2,dir(P['p'+n]));aimBone(s+'Arm',el.clone().sub(sh),qc);aimBone(s+'ForeArm',wr.clone().sub(el),qc);
  if(b[s+'Hand']){const fa=b[s+'ForeArm'].getWorldQuaternion(new THREE.Quaternion());setWorldQ(b[s+'Hand'],fa.multiply(R0[s+'ForeArm'].q.clone().invert()).multiply(R0[s+'Hand'].q))}
  aimBone(s+'UpLeg',dir(P['t'+n]),qh);aimBone(s+'Leg',dir(P['s'+n]),qh);aimBone(s+'Foot',dir(P['f'+n]),qh)}
 root.updateMatrixWorld(true)}
/* GETTING ON. o.mount: t seconds since, from: where he stood [f,l,u]. He runs to beside the car, sinks, jumps and comes down on his chest with his hands already out for the roof. RUN: m/s; DIP, FLY, SETTLE: seconds; ARC: how high the jump clears; GAP: how far from the car he jumps */
const MOUNT={RUN:4.4,DIP:.13,FLY:.4,SETTLE:.28,ARC:.3,GAP:.42};
const soft01=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function mountPlan(o){const m=o.mount,[f,l,u]=m.from,W=o.half[0]+MOUNT.GAP,B=o.back-MOUNT.GAP,Fm=o.half[1]+MOUNT.GAP;
 /* the jump is from the nearest spot beside or behind the car; already close, from where he stands */
 let j;if(l>-W&&l<W&&f>B&&f<Fm)j=[f,l];else j=[Math.max(B,Math.min(.15,f)),Math.max(-W,Math.min(W,l))];const d=Math.hypot(j[0]-f,j[1]-l);m.j=j;m.run=d<.12?0:Math.min(.8,d/MOUNT.RUN);if(d<.12)m.j=[f,l];m.end=m.run+MOUNT.DIP+MOUNT.FLY+MOUNT.SETTLE;m.hit=m.run+MOUNT.DIP+MOUNT.FLY;
 const n=(x,y)=>{const q=Math.hypot(x,y)||1;return [x/q,y/q]};m.h0=m.run?n(m.j[0]-f,m.j[1]-l):n(-.15-m.j[0],-m.j[1]);m.h1=n(-.15-m.j[0],-m.j[1])}
function mounting(o){const m=o.mount;if(!m.j)mountPlan(o);const t=m.t,u=m.from[2],J=m.j,Z=rest(o),lie=sits(o)?0:1;
 if(t<m.run){const k=t/m.run;return upright(m.from[0]+(J[0]-m.from[0])*k,m.from[1]+(J[1]-m.from[1])*k,u,m.h0,t*2.6,.06,0)}
 const low=upright(J[0],J[1],u,m.h1,-1,.85,-.9),t1=t-m.run;if(t1<MOUNT.DIP)return mixP(m.run?upright(J[0],J[1],u,m.h0,m.run*2.6,.06,0):upright(J[0],J[1],u,m.h1,-1,0,-.1),low,soft01(t1/MOUNT.DIP));
 const t2=(t1-MOUNT.DIP)/MOUNT.FLY;
 if(t2<1){const P=mixP(low,Z,soft01(t2)),a=soft01(Math.min(1,t2*1.7)),q=4*t2*(1-t2);for(let i=0;i<3;i++)P.hip[i]=low.hip[i]+(Z.hip[i]-low.hip[i])*t2;P.hip[2]+=MOUNT.ARC*q+.05*t2;
  for(const n of ['l','r']){for(let i=0;i<3;i++)P['h'+n][i]=low['h'+n][i]+(Z['h'+n][i]-low['h'+n][i])*a;P['h'+n][2]+=.12*q;P['t'+n][2]-=.25*q*lie;P['s'+n][2]+=.35*soft01(t2)*(1-t2*.3)*lie}return P}
 /* down: the chest first, then the legs drop after it */
 const k=soft01((t1-MOUNT.DIP-MOUNT.FLY)/MOUNT.SETTLE),P=mixP(Z,Z,0);P.hip[2]+=.05*(1-k);P.up2[2]-=.1*Math.sin(Math.PI*k);for(const n of ['l','r'])P['s'+n][2]+=.245*(1-k)*lie;return P}
function belly(o){if(!SKIN.ready)return;if(!SKIN.torso){const b=SKIN.b;SKIN.root.updateMatrixWorld(true);const g=n=>b[n].getWorldPosition(new THREE.Vector3()),m=g('LeftArm').add(g('RightArm')).multiplyScalar(.5);SKIN.torso=m.distanceTo(g('Hips'));SKIN.a1=g('LeftArm').distanceTo(g('LeftForeArm'));SKIN.a2=b.LeftHand?g('LeftForeArm').distanceTo(g('LeftHand')):SKIN.a1}
 wear(o,o.mount&&!(o.mount.j&&o.mount.t>=o.mount.end)?mounting(o):rest(o))}
return {pop,dirMul,spinCurve,flipEase,ease,startManual,say:n=>{showTrick(n,'');const d=$('hist').firstChild;if(d)d.textContent=n},belly,eyeOut,GL,SK8,KK,KICK,SNK,WHEEL,J,setGlide,glideShoes,calm(){Object.assign(BODY_L,{lean:0,leanV:0,roll:0,pitch:0,pitchV:0,leg:.1,legV:0,was:0,air:false})},BODY_L,S,SKIN,RIDER,RIG,FEEL,step,pose,riderPose,rigTrucks,readInput,DPAD,store,clear(){prev={};_was=null},get prev(){return prev},set prev(v){prev=v},board,pivot};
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
function dress(){SC.traverse(o=>{o.layers.set(LAYER);if(o.isMesh){o.frustumCulled=false;if(o.material.isMeshStandardMaterial&&!o.material.userData.dressed)X.dress(o.material)}});if(G.SKIN.shine)G.SKIN.shine();dressedAt=G.SKIN.ready?2:1}

/* ---------------------------------------------------------------- sound: wheels on the ground, nothing at all in the air */
let W=null;
function roll(dt){const A=X.audio();if(!A.AC||A.muted){if(W)W.g.gain.value=0;return}
 if(!W){const n=A.AC.sampleRate*2,b=A.AC.createBuffer(1,n,A.AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.82+(Math.random()*2-1)*.18;d[i]=l*2.2}const s=A.AC.createBufferSource(),f=A.AC.createBiquadFilter(),g=A.AC.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.Q.value=.7;g.gain.value=0;s.connect(f).connect(g).connect(A.master);s.start();W={s,f,g}}
 const v=SK.on&&!S.air?S.vel.length():0,t=A.AC.currentTime;W.g.gain.setTargetAtTime(v<.15?0:Math.min(.34,.05+v*.035),t,S.air?.012:.05);W.f.frequency.setTargetAtTime(380+v*170,t,.06)}
function knock(freq,vol,len){const A=X.audio();if(!A.AC||A.muted)return;const t=A.AC.currentTime,o=A.AC.createOscillator(),g=A.AC.createGain();o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.35,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(A.master);o.start();o.stop(t+len+.02)}

/* ---------------------------------------------------------------- putting it down, taking it, letting it go */
const SK={group:SC,on:false,out:false,get stop(){return G.store.get('stopMotion',true)},set stop(v){G.store.set('stopMotion',!!v)},get oldGrip(){return globalThis.GRIP.BOARDS!==1},set oldGrip(v){grip(v);G.store.set('oldGrip',!!v)},get S(){return S},G,indoors:()=>SK.out};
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
 const P=new THREE.Vector3(r.x,r.y,r.z),b=G.SKIN.b;S.pos.set(r.x/K,r.y/K+G.FEEL.hover,r.z/K);if(b.Head)b.Head.scale.setScalar(1);
 G.belly({r:P.clone().divideScalar(K),yaw:r.yaw,lat:LB.lat,up:LB.up,pitch:LB.pitch,look:LB.look,fast,t:LB.t,top:r.top,edge:r.edge,tail:r.tail,back:r.back,half:r.half,mount:r.mount});G.board.visible=false;blob.visible=false;SC.visible=!r.hide;
 SC.scale.setScalar(K);SC.quaternion.copy(r.tilt);SC.position.copy(P).sub(P.clone().applyQuaternion(r.tilt));SC.updateMatrixWorld(true);
 /* where his eyes are, for the view from them: up in his head. His own head is not drawn then, only his arms and what he lies on */
 if(b.Head&&G.SKIN.rest.Head){SK.eye=b.Head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(Math.sin(r.yaw)*G.eyeOut(r),.09,Math.cos(r.yaw)*G.eyeOut(r)).multiplyScalar(K).applyQuaternion(r.tilt));SK.eyeLook=LB.look;if(r.inside){b.Head.scale.setScalar(.001);b.Head.updateMatrixWorld(true)}}
 if(G.SKIN.hold){G.SKIN.hold.tick(dt,S.pos,r.yaw,SK.stop&&!r.inside&&!r.mount);SC.updateMatrixWorld(true)}};   /* never out of his eyes, nor while he climbs on */

/* ---------------------------------------------------------------- keys. The skating has the whole keyboard while you ride, except what opens a menu */
const MINE=/^(Key[WASDJKLIGHTUQEF]|Space|Arrow(Up|Down|Left|Right))$/;
addEventListener('keydown',e=>{if(!SK.on||!X.playing()||e.target.tagName==='INPUT')return;const k=e.code;if(SK.song&&!/^Key[WASD]$/.test(k))return;const eat=()=>{e.preventDefault();e.stopImmediatePropagation()};
 if(k==='Enter'||k==='KeyF'){eat();if(!e.repeat)SK.leave()}else if(k==='KeyR'){eat();if(!e.repeat)SK.reset()}else if(k==='KeyZ')eat();else if(MINE.test(k)){eat();if(!e.repeat)LATCH[k]=true;KEYS[k]=true}},true);
addEventListener('keyup',e=>{KEYS[e.code]=false},true);addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=false});

/* ---------------------------------------------------------------- the frame */
let padWas=[];
SK.tick=dt=>{if(!SK.out)return;
 const p=SK.on?PAD.pick():null;
 if(SK.on&&p){const now=p.buttons.map(b=>b.pressed),hit=i=>now[i]&&!padWas[i];if(!SK.song&&padWas.length&&(hit(3)&&G.DPAD.on||hit(2)&&G.DPAD.on))SK.leave();padWas=now}else padWas=[];
 if(K!==size()&&!SK.on){const w=[S.pos.x*K,(S.pos.y-G.FEEL.hover)*K,S.pos.z*K];K=size();put(...w,S.yaw)}
 const moving=S.air||S.vel.length()>.05||S.trick||S.revert||S.manual;still=SK.on||moving?0:still+dt;if(still>1.5)return;   /* put down and settled: it stands there and costs nothing */
 /* everything in here is worked out at real size, so the group stands at real size while it runs and is shrunk again for the picture */
 SC.scale.setScalar(1);SC.updateMatrixWorld();
 let inp=G.readInput();if(!SK.on)inp={...inp,lx:0,ly:0,rx:0,ry:0,sx:0,sy:0,motor:0,brake:0,A:false,B:false,X:false,Y:false,LT:0,RT:0,LB:false,RB:false};inp.stepBtn=false;inp.V=false;if(SK.song)inp=SK.song(inp);
 const li=DOM.regular.checked?{...inp,X:inp.B,B:inp.X,LT:inp.RT,RT:inp.LT}:inp;if(SK.hold){SK.hold=false;G.prev={...li}}
 acc=Math.min(acc+dt,.1);let ran=false;const hits=G.KK.hits;while(acc>=1/120){const air=S.air,vy=S.vy;S.bump=0;G.step(1/120,li);G.prev={...li};acc-=1/120;ran=true;
  if(S.air&&!air&&S.vy>1){knock(210,.5,.07);PAD.rumble(.25,.5,60)}else if(!S.air&&air){const k=cl(-vy/9,.15,1);knock(95,.55*k+.12,.13);PAD.rumble(k*.7,k*.4,90+80*k)}if(S.bump>1.5){knock(140,.35,.09);PAD.rumble(.4,.3,90)}}
 if(G.KK.hits!==hits){knock(120,.16,.05);PAD.rumble(.12,.18,50)}   /* the pushing foot lands */
 if(ran)for(const k in LATCH)delete LATCH[k];
 if(S.pos.y*K<home[1]-40||!isFinite(S.pos.x+S.pos.y+S.pos.z))SK.reset();
 if(G.GL.kind==='board')G.rigTrucks(dt);G.pose();G.riderPose(dt);G.glideShoes();if(G.SKIN.hold)G.SKIN.hold.tick(dt,S.pos,S.yaw,SK.stop&&!G.GL.ice);if(dressedAt<(G.SKIN.ready?2:1))dress();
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
