/*
 * Manca: cars you can spawn, get into and drive.
 * Copyright (c) 2026 Sylent99
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * The design is Ironclad's (spawn, get in and out, four sprung wheels, a gearbox, doors and lamps that work, a chase
 * camera, the GPS box and the speed / revs / gear column). The code and every number here are written new for this
 * game, in metres, kilograms and seconds: nothing is read from, or copied out of, another game.
 *
 * A car's frame: +z forward, +y up, +x to the car's left. y = 0 is the road under the wheels.
 * The models are GGBot's "PSX Style Cars" (CC0); the Cruiser is that pack's Car 05, reworked.
 */
await import('../physics/grip.js'+new URL(import.meta.url).search);   /* HOLD and LET: the grip every ride shares */
const GRIP=globalThis.GRIP,makeRC=(await import('./rc.js'+new URL(import.meta.url).search)).default,{rise}=await import('./mirror.js'+new URL(import.meta.url).search);   /* rc.js: how the little cars drive */
const BASE=new URL('../../assets/',import.meta.url).href;
/* half = [half width, half length], axle = [front z, rear z], track = half track, r = wheel radius, lamps in the car's frame */
const D=Math.PI/180,G=9.81;
const SEDAN={wf:.55,lift0:1.5,mass:1650,half:[.90,2.66],axle:[1.652,-1.323],track:.76,r:.373,top:1.46,torque:345,gears:[2.75,1.57,1],final:3.08,red:4800,vmax:185,head:[.52,.73,2.62],tail:[.56,.75,-2.56],loop:'loop'};
const CARS=[
 {id:'cruiser',name:'Cruiser',...SEDAN},
 {id:'police',name:'Police cruiser',...SEDAN,hz:2.1,lift0:1.9,boost:1.25,torque:400,vmax:205,skins:['car5_police','car5_police_la']},
 {id:'taxi',name:'Taxi',...SEDAN,torque:310,vmax:170},
 {id:'sedan',wf:0.6,lift0:0,name:'Sedan',mass:1450,half:[.88,2.36],axle:[1.377,-1.312],track:.76,r:.334,top:1.46,torque:220,gears:[3.4,2.0,1.4,1.05,.82],final:3.7,red:6200,vmax:205,front:1,head:[.63,.73,2.32],tail:[.66,.84,-2.34],loop:'loop2',skins:['car2_red','car2_black','car2']},
 {id:'hatch',wf:0.62,lift0:0,hz:2.05,name:'Hatchback',mass:930,half:[.80,1.90],axle:[1.19,-1.24],track:.70,r:.31,top:1.42,torque:140,gears:[3.45,1.95,1.3,.95],final:3.9,red:6400,vmax:175,front:1,head:[.52,.66,1.87],tail:[.46,.70,-1.86],loop:'loop2',skins:['car3_yellow','car3_red','car3']},
 {id:'wagon',wf:0.53,lift0:0.5,name:'Old wagon',mass:1010,half:[.80,2.02],axle:[1.42,-1.02],track:.66,r:.30,top:1.38,torque:104,gears:[3.7,2.1,1.36,1],final:4.1,red:5600,vmax:142,head:[.55,.61,1.93],tail:[.61,.68,-1.93],loop:'loop2',skins:['car_blue','car_red','car_gray','car','car_snow_blue','car_snowcovered']},
 {id:'van',wf:0.56,lift0:0.3,name:'Van',mass:1900,half:[1.0,2.26],axle:[1.61,-1.42],track:.86,r:.374,top:1.94,torque:330,gears:[3.0,1.6,1],final:3.4,red:4600,vmax:160,head:[.67,.84,2.12],tail:[.92,.95,-2.12],loop:'loop',skins:['car4','car4_grey','car4_lightgrey','car4_lightorange']},
 {id:'stepvan',wf:0.52,lift0:0.1,hz:1.7,boost:1.08,name:'Step van',mass:3100,half:[1.15,2.75],axle:[1.58,-1.57],track:.98,r:.44,top:2.55,torque:430,gears:[3.2,1.9,1.2,.95],final:4.1,red:3800,vmax:115,head:[.82,.81,2.42],tail:[.92,.64,-2.86],loop:'loop',skins:['Car8','Car8_grey','Car8_purple','Car8_mail']},
 {id:'vintage',wf:0.5,lift0:0.3,boost:1.06,name:'Thirties car',mass:1150,half:[.80,1.95],axle:[1.56,-1.48],track:.70,r:.435,top:1.96,torque:98,gears:[3.9,2.2,1.35,1],final:4.6,red:3600,vmax:88,lamp:[.394,.995,1.57,.62],head:[.40,1.0,1.68],tail:[.70,.87,-1.85],loop:'loop2',skins:['car7_brown','car7_red','car7_black','car7_green','car7_grey','car7']},
 {id:'rust',wf:0.55,lift0:1,name:'Rust bucket',lift:.2,mass:1150,half:[.84,2.15],axle:[1.366,-1.2075],track:.62,r:.317,top:1.32,torque:180,gears:[3.3,1.9,1.25,.9],final:3.8,red:5200,vmax:150,head:[.52,.55,2.14],tail:[.69,.60,-2.12],loop:'loop'}];
const MINE={wf:.54,lift0:3.4,mass:1450,half:[.98,2.2],axle:[1.24,-1.35],track:.80,r:.34,top:1.15,hz:2.2,boost:1.3,torque:470,gears:[2.5,1.55,1.05],final:3.1,red:6000,vmax:235,head:[.73,.57,1.94],tail:[.45,.63,-2.28],loop:'loop'};
/* the feel, for every car. GRIP and STIFF went up on 28 Dec ("the cars feel too slidey when trying to corner"): it was friction, not weight. LEVER: a corner tips a car by this much less than
   its height says, for all of them alike, or the narrow ones roll over before their tyres let go */
const FEEL={GRIP:GRIP.HOLD,GRASS:.86,STIFF:14,LEVER:.32,SHAPE:1.5,HAND_GRIP:GRIP.LET,SPIN_GRIP:GRIP.LET,LOCK:34*D,LOCK_FAST:5.5*D,FAST:38,COUNTER:.55,STEER_IN:2.6,STEER_OUT:4.2,YAW_DAMP:.55,CATCH:3.4,CLIMB:6,BRAKE:1.05,ROLL:.014,ROLL_GRASS:.045,ANTI:.55};
/* THE SUSPENSION (Beatrice's design, Ironclad): show the weight. Soft going in, so the body drops onto its springs fast and
   heavy; 2.2x harder coming out, so it rises slowly and can't fling the car; hit fast, the shock blows off instead of locking;
   and the last tenth of the travel soaks a landing up (heavy damping, no extra spring) rather than firing it back.
   HZ, how firm the springs are for the weight on them, is this game's own number (a car can carry its own `hz`). */
const SUS={HZ:1.9,TRAVEL:.19,DAMP:.55,BUMP:.6,REBOUND:2.2,BLOW_FROM:1.5,BLOWOFF:.35,STOP_FROM:.9,STOP:6,MAX_G:10};
/* THE BODY (Beatrice's design): drawn corner by corner, each a shock carrying a heavy car. Down, the weight drops; up, it has to be
   lifted. It carries on about a tenth past where it's going and settles. cm and degrees; PITCH and ROLL (degrees per g) are ours */
const SWAY={PITCH:3.2,ROLL:4.4,PMAX:6,RMAX:9,HEAVE:4,HMAX:12,HZ:1.6,DOWN:1.1,UP:.6,DAMP:.59,BOTTOM:22,REAR_BOTTOM:18,FROM:.75,STOP:6,REAR_DIP:1.1};
/* THE HELD DRIFT (Beatrice's design): the throttle picks how far the back is out, the left stick how tight the line is, and
   neither does the other's job. Entry speed and grips are ours */
const DR={MIN:13,ENTRY:[.8,GRIP.LET],HELD:[.75,GRIP.LET],IN:9,OUT:6.5,ENTRY_T:.9,ANGLE:[15,50],GAS:[.25,.5],BRAKE:.25,FLICK:.8,FLICK_T:.5,SWING_HZ:.85,SWING_DAMP:.9,YAW:9,TURN:[15,60],GAIN:9,MAX:24,WHEEL:[6,16],ARM:.6};
/* THE 180s (Beatrice's design). Hook: slam the brake, then throttle and stick, and the back slings round to 180 and stops there.
   Burnout 180: both pedals and the stick, rolling. Burnout: both pedals standing still; the stick walks the back out */
const HK={LOW:4.5,BURN_TOP:17.9,TOP:32,PEDAL:.98,STICK:.5,SLAM:.95,WINDOW:2,GRIP:.35,PACE:[190,250,310],ACC:900,DEC:450,REAR:.6,SCRUB:5,LET:2.5,OUT:300,LOSS:.35,LEAN:2,SWING:8};
/* WEIGHT (Ironclad's design): it really moves, through the springs. On top of that, played up a little: braking lends the front tyres
   grip from the back so the car turns in, power takes it off the front, and a hard launch pushes from low down, so the nose comes
   up (`lift0`: a muscle car can pick its front wheels up, a van barely stirs). The numbers are ours */
const WT={BRAKE:.28,BRAKE_MAX:.32,LAUNCH:.4,LAUNCH_MAX:.6,LOW:[4,17],TIP:[2,5]};
/* A SMALL CAR IS AN RC CAR (Beatrice, 30 Dec: "we tried to simuate tire slip and now half the power and steering isn't even put down on the ground / It's an RC car"). It used to be the full
   size car in a world 1/K times as big, which left it a tenth of the gravity, the grip and the pull the room has. Now the weight on it is the room's own (gv = G/K in its big world), the same as yours
   on foot; time is not touched. An electric motor drives all four wheels, by the weight each carries: POWER in g at a standstill, fading to nothing at TOP (metres a second in the room at 1:10, for a car of 185 km/h).
   No gears, no wheelspin, and pulling never takes grip from steering. LOCK: standing still and flat out. SERVO: how quick the wheels turn, rad/s. COAST: how it slows with no throttle, g.
   FRONT: the front tyres let go this much sooner than the back, so it never swaps ends by itself. TURN: how much tighter the held drift may be than a full size car's */
const RCAR={POWER:.5,TOP:3.6,LOCK:[31*D,17*D],SERVO:9,COAST:.13,FRONT:.96,TURN:2.4,REV:.5,
 /* The back end lets go by itself, with nothing to press (Beatrice, 30 Dec: "making drifts not pull to activate, as they can happen on tight turns like a real RC"). A back tyre past PEAK degrees of slip
    loses up to DROP of its hold by PAST degrees, and the throttle takes up to PULL more while it is working sideways: so a tight turn on the gas steps out, easing off or steering into it brings it back.
    HELP: how much the front wheels turn into a slide by themselves; CALM: how fast a spin dies away by itself. Both are low on purpose: catching it is yours.
    BACK: right across, between these degrees, the tyres scrub and hold again, so a slide settles at an angle instead of always ending backwards.
    The full size cars' held drift, burnout, hook and J-turn are not for these: a small car passes their speeds in a moment, and backing up with the wheel turned set the J-turn off and never let go of the motor */
 DROP:.3,PULL:.42,PEAK:4,PAST:14,BACK:[26,50],HELP:.3,CALM:3.5};
const SHIFT={T:.32,FLOOR:.25,OUT:.3,IN:.35},MPS=2.237;
const ss=x=>x<=0?0:x>=1?1:x*x*(3-2*x);

/* THE LITTLE CAR (Beatrice, 30 Dec: "make it so they ride on top of the desktop sized car and the one they get into (1:10) is an outside car"): 1:24 beside a 1:10 you. The same car, every length MINI times as big;
   its weight and engine stay, so it drives the same for its size. You lie on its roof, head first */
const MINI=10/24,mini=s=>{const m=MINI,x=a=>a.map(v=>v*m);return {...s,of:s,mini:m,half:x(s.half),axle:x(s.axle),track:s.track*m,r:s.r*m,top:s.top*m,head:x(s.head),tail:x(s.tail)}};
/* WHAT A LITTLE CAR ROLLS ON: firm rubber, all of them (Beatrice, 31 Dec: "let's make everything on firm wheels as they feel the best, we'll tuck away the rest for now"). hard: 20 a drag tyre, 55 hobby rubber, 80 firm, 95 hard plastic;
   d, w: size and width in mm. Other tyres still work, by the same rule (TYRE in rc.js): give a car its own here when she wants them back. BOOST: what A does in each. 0 turbo, 1 twin screw, 2 centrifugal, 3 nothing */
const FIRM={hard:80,d:24,w:8},BOOST={cruiser:0,police:2,taxi:2,sedan:0,hatch:0,mine:1};
export default function makeCars(X0){const {THREE,scene,cam,R,me,keys,U,SUN,PAD}=X0;
/* TO SCALE. Cars are as big as you are: K is your size (1 = full, .25 = a toy). All the driving is worked out at real size, in a world 1/K times as big, and only
   the picture is shrunk (SC), so a 1:4 car keeps its weight, its gears and its slides. Everything the car asks of the world goes through here, both ways */
let K=1;const toy=()=>K<.6,gv=()=>K<.6?G/K:G;const SC=new THREE.Group();SC.userData.indoor=true;scene.add(SC);
const hgt=(x,z)=>X0.hgt(x*K,z*K)/K,bodyK=(m=1)=>K>.6?undefined:{r:.2*K*m,step:.3*K*Math.sqrt(m),top:1.7*K*m,hs:[.5*K*Math.sqrt(m),.85*K*Math.sqrt(m),1.2*K*m]};
const X={...X0,inHouse:(x,z,m)=>X0.inHouse(x*K,z*K,m*K),TG:X0.TG,treeAt:(i,j)=>{const t=X0.treeAt(i,j);return t&&{...t,x:t.x/K,z:t.z/K,sc:t.sc/K}},pathAt:(x,z)=>X0.pathAt(x*K,z*K),coverAt:(x,z)=>X0.coverAt(x*K,z*K),
 posts:(x,z,far)=>X0.HOUSE_COLL.posts?X0.HOUSE_COLL.posts(x*K,z*K,far*K).map(q=>({...q,x:q.x/K,z:q.z/K,a:q.a/K,b:q.b/K,y0:q.y0/K,y1:q.y1/K})):null,
 wall:(x,z,feet,m=1)=>X0.wall(x*K,z*K,feet*K,bodyK(m)),eyeWall:(x,z,feet)=>X0.wall(x*K,z*K,feet*K,K>.6?undefined:{r:1.5*Math.max(.04,Math.min(.1,K)),step:.02,top:.3,hs:[.12]}),floor:(x,z,feet)=>{const f=X0.HOUSE_COLL.floor(x*K,z*K,feet*K,K>.6?.45:.3*K);return f===null?null:f/K}};
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const LAYER=2;cam.layers.enable(LAYER);   /* the cars live on their own layer: the baked sun shadows and room mirrors never see them, so a moving car leaves no stale shadow behind */
const list=[],api={on:false,car:null,list,LIST:CARS,mine:null,openMenu:null};window.__cars=api;api.FEEL=FEEL;api.RCAR=RCAR;

/* ---------------------------------------------------------------- light: the sun, and the sky photo to reflect */
const sun=new THREE.DirectionalLight(0xffffff,1);sun.layers.set(LAYER);sun.target.layers.set(LAYER);scene.add(sun,sun.target);
const envS=new THREE.Scene(),pm=new THREE.PMREMGenerator(R);let env=null,envKey='';
const envU={panoT:{value:null},off:{value:0},gain:{value:1}};
envS.add(new THREE.Mesh(new THREE.SphereGeometry(50,40,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:envU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D panoT;uniform float off,gain;varying vec3 d;void main(){vec3 n=normalize(d);vec3 g=vec3(.050,.066,.026);float a=atan(n.z,n.x),v=1.-acos(clamp(n.y,-1.,1.))/3.14159265;
  vec3 s=pow(texture2D(panoT,vec2(fract((a+off)/6.2831853+.5),v)).rgb,vec3(2.2));gl_FragColor=vec4(mix(g,s,smoothstep(-.02,.03,n.y))*gain,1.);
#include <encodings_fragment>
}`})));
const mats=new Set();
/* how clear is the sky photo? A photographed sun stands far above the rest of the sky; under cloud nothing does, and the car gets no hard glint */
let clear=1;function clearness(im){try{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.drawImage(im,0,0,128,64);const d=g.getImageData(0,0,128,30).data;let m=0,mx=0;for(let i=0;i<d.length;i+=4){const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;m+=l;mx=Math.max(mx,l)}m/=d.length/4;clear=.22+.78*THREE.MathUtils.smoothstep(mx-m,.28,.55)}catch(_){clear=.7}}
function light(){const n=U.night.value,k=(U.panoT.value&&U.panoT.value.uuid)+'|'+Math.round(U.panoOff.value*6)+'|'+Math.round(n*4);
 sun.position.copy(cam.position).addScaledVector(SUN,60);sun.target.position.copy(cam.position);sun.target.updateMatrixWorld();
 const s=U.sunT.value;sun.color.setRGB(s.x,s.y,s.z);const i_=X.indoor?X.indoor():0;sun.intensity=lerp(1.35*clear*THREE.MathUtils.smoothstep(SUN.y,-.02,.18),.24,n)*(1-.93*i_);
 {const e=lerp(1,lerp(.85,2.4,n),i_);if(Math.abs(e-(light.e??-1))>.01){light.e=e;for(const m of mats)m.envMapIntensity=e}}   /* indoors: no sun on the paint, and only the room's share of the sky (lamps, at night) */
 if(k!==envKey&&U.panoT.value&&U.panoT.value.image){envKey=k;envU.panoT.value=U.panoT.value;envU.off.value=U.panoOff.value;envU.gain.value=lerp(.72,.16,n);clearness(U.panoT.value.image);
  const rt=R.getRenderTarget(),old=env;env=pm.fromScene(envS,0,.1,100);R.setRenderTarget(rt);if(old)old.dispose();for(const m of mats){m.envMap=env.texture;m.needsUpdate=!m.userData.lit;m.userData.lit=1}}}
/* the world target holds finished (display) colours, so a car's colour is encoded as it leaves the shader */
function dress(m){if(m.userData.dressed)return m;m.userData.dressed=1;m.side=THREE.DoubleSide;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <encodings_fragment>',`vec3 cc=gl_FragColor.rgb;   /* one invalid pixel would spread through the film look's memory of past frames and black out the picture */
 if(isnan(cc.r+cc.g+cc.b)||isinf(cc.r+cc.g+cc.b))cc=vec3(.02);gl_FragColor=LinearTosRGB(vec4(clamp(cc,0.,4.),gl_FragColor.a));`)};
 if(env){m.envMap=env.texture;m.userData.lit=1}mats.add(m);return m}
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.22,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const blob=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.filter='blur(7px)';g.fillStyle='#000';g.fillRect(12,14,40,100);return new THREE.CanvasTexture(c)})();

/* ---------------------------------------------------------------- models */
const loader=new THREE.GLTFLoader(),cache={};
const model=id=>cache[id]||(cache[id]=new Promise((ok,no)=>loader.load(BASE+'models/cars/'+id+'.glb',g=>ok(g.scene),undefined,no)));
const texL=new THREE.TextureLoader();
function soft(t){t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
function setup(c,src){const root=new THREE.Group(),body=new THREE.Group();c.root=root;c.body=body;root.add(body);c.wheels=[];c.doors=[];c.lens={head:[],tail:[]};const own=new Map();
 const s=src.clone(true),kids=[...s.children];
 s.traverse(m=>{if(!m.isMesh)return;const mm=a=>{if(!own.has(a)){const n=a.clone();if(n.map)soft(n.map);if(a.name==='Skin'||a.name==='WheelSkin'){n.roughness=.42;n.metalness=0}if(n.clearcoat)n.clearcoat=.4
   if(/HeadLamp|HEADLIGHT/i.test(a.name)){n.emissive=new THREE.Color(1,.93,.8);n.emissiveMap=n.map;n.emissiveIntensity=0;c.lens.head.push(n)}
   if(/TailLamp|TAILLIGHT/i.test(a.name)){n.emissive=new THREE.Color(1,.12,.06);n.emissiveMap=n.map;n.emissiveIntensity=0;c.lens.tail.push(n)}own.set(a,dress(n))}return own.get(a)};
  m.material=Array.isArray(m.material)?m.material.map(mm):mm(m.material)});
 for(const k of kids){(/^Wheel/.test(k.name)?root:body).add(k);if(c.s.lift&&!/^Wheel/.test(k.name))k.position.y+=c.s.lift;const w=/^Wheel_([FR])([LR])/.exec(k.name),d=/^Door_([LR])/.exec(k.name);
  if(w){const h=new THREE.Group();h.position.copy(k.position);k.position.set(0,0,0);root.add(h);h.add(k);c.wheels.push({h,m:k,front:w[1]==='F',left:w[2]==='L'})}
  if(d)c.doors.push({m:k,left:d[1]==='L',open:0,want:0,at:k.position.clone()})}
 /* a car whose lamps are too big for it (Beatrice, of the thirties car: "we'll also scale down the headlights while we're at it"): everything within reach of each lamp's middle is drawn that much smaller. lamp: x, y, z, how big */
 if(c.of.lamp){const [lx,ly,lz,k]=c.of.lamp;c.body.traverse(o=>{if(!o.isMesh||o.isSprite||/^Wheel|^Door/.test(o.name))return;const g=o.geometry=o.geometry.clone(),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),s=Math.sign(x);if(Math.abs(Math.abs(x)-lx)<.2&&Math.abs(y-ly)<.14&&z>1.5&&z<1.68)a.setXYZ(i,s*lx+(x-s*lx)*k,ly+(y-ly)*k,lz+(z-lz)*k)}a.needsUpdate=true})}
 /* lamps: a glow at each one (and the lens itself, where the model has one) */
 const sp=(p,col,sz)=>[1,-1].map(q=>{const x=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:col,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));x.position.set(p[0]*q,p[1],p[2]+Math.sign(p[2])*.06);x.scale.set(sz,sz,1);body.add(x);return x});
 c.glow={head:sp(c.of.head,0xffedcc,c.of.lamp?.36:.62),tail:sp(c.of.tail,0xff2a14,.46)};
 /* the hazards of a little car: amber at the four corners, with its light on the floor */
 if(c.rc&&c.kind<3){c.haz=[];const L=c.of;for(const l of [L.head,L.tail])for(const q of [1,-1]){const G=new THREE.Group(),z=Math.sign(l[2]),g=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:0xff8a14,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})),p=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:halo,color:0xff7a08,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.3}));
  g.scale.setScalar(.8);g.position.z=z*.1;p.position.set(0,.04-l[1],z*.55);G.add(g,p);G.position.set(q*Math.max(l[0],L.half[0]*.85),l[1],l[2]);G.visible=false;body.add(G);c.haz.push(G)}}
 root.traverse(o=>{o.layers.set(LAYER);o.frustumCulled=true;if(o.isSprite)o.raycast=()=>{}});   /* the glows are light, not something to point at */SC.add(root);
 if(c.skin){for(const [a,n] of own)if(a.name==='Skin'){const t=texL.load(BASE+'models/cars/skins/'+c.s.id+'_'+c.skin+'.png');t.flipY=false;t.encoding=THREE.sRGBEncoding;soft(t);n.map=t}}
 const g=new THREE.PlaneGeometry(1,1,6,12);g.rotateX(-Math.PI/2);c.shade=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,opacity:.75}));c.shade.layers.set(LAYER);c.shade.frustumCulled=false;SC.add(c.shade);
 c.ready=true;c.shadeAt=null;pose(c)}

/* ---------------------------------------------------------------- the ground and what's in the way */
const plotNear=(x,z)=>X.PLOT&&Math.abs(x*K-X.PLOT.x)<X.PLOT.hx+3&&Math.abs(z*K-X.PLOT.z)<X.PLOT.hz+3;
function ground(x,z,feet){const h=hgt(x,z);if(!plotNear(x,z)&&!X.inHouse(x,z,3))return h;const f=X.floor(x,z,feet);return f===null||f<h?h:f}
const hard=(x,z)=>{const p=X.pathAt(x,z);return p[0]>.3||p[1]>.45||(plotNear(x,z)&&X.FOOT.at(x*K,z*K)>0)};

/* ---------------------------------------------------------------- one car */
class Car{constructor(s,x,z,yaw,feet){this.s=s;this.of=s.of||s;this.z=s.mini||1;this.ready=false;this.h=s.r+.17*this.z;   /* centre of mass, above the road */
  this.p=V(x,ground(x,z,feet===undefined?hgt(x,z)+1:feet)+this.h+.05,z);this.q=Q().setFromAxisAngle(V(0,1,0),yaw);this.v=V();this.w=V();
  const m=s.mass,[hx,hz]=s.half,H=s.top*.62;this.I=V(m/12*(4*hz*hz+H*H)*.95,m/12*(4*hx*hx+4*hz*hz)*.92,m/12*(4*hx*hx+H*H)*1.35);
  const wb=s.axle[0]-s.axle[1],wf=s.wf||.54;this.share=[wf,1-wf];this.cz=s.axle[1]+wf*wb;   /* the balance point, ahead of the model's middle toward the engine */
  this.sag=G/((2*Math.PI*(s.hz||SUS.HZ))**2)*this.z;this.travel=SUS.TRAVEL*this.z;this.bump=this.travel-this.sag;this.drift=null;this.hook=null;this.spent=false;this.free=false;this.burn=false;this.arm=0;this.flick=[0,9];this.jt=0;this.stuck=0;this.pv=V();this.acc=V();this.sw={c:[0,0,0,0],v:[0,0,0,0],heave:0,pitch:0,roll:0,yaw:0,yv:0};this.pathA=0;this.pBrake=0;this.spool=0;this.t=0;
  this.wh=[];for(const f of [0,1])for(const sd of [1,-1])this.wh.push({f:f===0,ax:f,sd,P:V(s.track*sd,s.r-this.h,s.axle[f]-this.cz),x:0,on:false,spin:0,om:0,N:0,slip:0});
  this.st=0;this.gear=1;this.rpm=800;this.shift=0;this.asleep=0;this.lights=false;this.brakeOn=false;this.hit=0;this.odo=0;this.in={gas:0,brake:0,steer:0,hand:false};this.air=0;this.dry={x,z,yaw,y:this.p.y-this.h};this.engine=false}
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
 moves(dt){const I=this.in,sp=Math.hypot(this.v.x,this.v.z),vf=this.v.dot(this.fwd),on=this.contacts>1,st=I.steer,sg=Math.abs(st)>.2?Math.sign(st):0,full=I.gas>=HK.PEDAL&&I.brake>=HK.PEDAL;this.t+=dt;
  if(this.free){if(I.brake<.3)this.free=false;else I.brake=0}
  if(vf<-4)this.jt=1.5;else this.jt=Math.max(0,this.jt-dt);
  const slam=I.brake>=HK.SLAM&&this.pBrake<HK.SLAM&&I.gas<.2;this.pBrake=I.brake;if(I.brake<.3||I.gas<.3)this.spent=false;
  /* --- the 180s */
  const spinning=this.hook&&this.hook.k!=='set',side=Math.abs(st)>=HK.STICK?Math.sign(st):0;
  if(!toy()&&this.engine&&on&&!spinning&&!this.drift&&vf>0&&!this.spent){
   if(full&&side&&sp>=HK.LOW&&sp<=HK.BURN_TOP)this.hook={k:'loose',side,spun:0,burn:true,t:0};
   else if(sp>HK.BURN_TOP&&sp<HK.TOP){if(!this.hook&&slam)this.hook={k:'set',side,t:0};
    if(I.gas>.7&&I.brake>.7&&Math.abs(st)>.7)this.hook={k:'loose',side:Math.sign(st),spun:0,burn:false,t:0}}
   if(this.hook&&this.hook.k==='set'){this.hook.t+=dt;if(this.hook.t>HK.WINDOW||sp<HK.LOW)this.hook=null;else if(I.gas>.3&&side)this.hook={k:'loose',side,spun:0,burn:false,t:0}}
   if(this.hook&&this.hook.k==='loose')this.spent=true}
  /* a j-turn: reversing fast, throw the wheel and the nose swings round to lead */
  if(!toy()&&this.engine&&on&&!this.hook&&!this.drift&&vf<-5.5&&Math.abs(st)>.7)this.hook={k:'loose',j:true,side:-Math.sign(st),spun:0,burn:false,t:0};
  const h=this.hook;if(h&&h.k!=='set'){h.t+=dt;const w=-this.w.dot(this.up)*h.side/D;   /* deg/s toward the side */
   if(h.k==='loose'){h.spun+=w*dt;const pace=st*h.side,want=pace>0?lerp(HK.PACE[1],HK.PACE[2],pace):lerp(HK.PACE[1],HK.PACE[0],-pace);
    if(!h.let&&!h.j&&(h.burn?I.gas<.7||I.brake<.7:I.gas<.3))h.let=true;
    if(h.let){const n=Math.max(0,w-HK.DEC*HK.LET*dt);this.yawTo(-n*h.side*D);const b=this.beta,turn=Math.min(Math.abs(b),HK.OUT*D*dt)*Math.sign(b);if(sp>.5){const k=1-HK.LOSS*Math.abs(turn)/(Math.PI/2);this.v.applyAxisAngle(this.up,-turn).multiplyScalar(k)}if((n<5&&Math.abs(b)<.06)||h.t>3||sp<1)this.hook=null}
    else{const left=180-h.spun,n=Math.min(w+HK.ACC*dt,want,Math.sqrt(Math.max(0,2*HK.DEC*left)));this.yawTo(-Math.max(0,n)*h.side*D,HK.REAR);if(left<2&&h.j){this.yawTo(0);this.gear=1;this.hook=null;this.free=I.brake>.3}else if(left<2){this.yawTo(0);h.k='catch';h.t=0;this.free=I.brake>.3}}}
   else{this.yawTo(this.w.dot(this.up)*.8);const k=Math.exp(-HK.SCRUB*dt);this.v.x*=k;this.v.z*=k;if(sp<1.2||h.t>.9)this.hook=null}
   if(!on&&this.air>.4)this.hook=null}
  /* --- a standing burnout */
  const was=this.burn;this.burn=!toy()&&this.engine&&on&&full&&!this.hook&&!this.drift&&sp<HK.LOW&&!this.free;
  if(was&&!this.burn&&Math.abs(this.sw.yaw)>.3){const a=this.sw.yaw*D,f0=this.fwd.multiplyScalar(this.s.axle[0]-this.cz),c=this.p.clone().add(f0);this.q.premultiply(Q().setFromAxisAngle(this.up,a));this.p.copy(c).sub(this.fwd.multiplyScalar(this.s.axle[0]-this.cz));this.sw.yaw=0;this.sw.yv=0}   /* it keeps the heading it swung to */
  /* --- the held drift */
  const thrown=Math.abs(st)>.6?Math.sign(st):0;let go=0;this.flick[1]+=dt;if(thrown){if(thrown===-this.flick[0]&&this.flick[1]<=DR.FLICK_T&&I.brake>=DR.BRAKE)go=thrown;this.flick=[thrown,0]}
  if(I.hand&&sg)go=go||sg;if(I.tap){I.tap=false;this.arm=DR.ARM}if(this.arm>0){this.arm-=dt;if(sg){go=go||sg;this.arm=0}}
  if(go&&!toy()&&!this.drift&&!(this.hook&&this.hook.k!=='set')&&on&&sp>=DR.MIN&&vf>0){this.hook=null;this.drift={side:go,held:false,t:0,aim:Math.max(0,this.beta*go/D),av:0,sp}}
  const d=this.drift;if(d){d.t+=dt;const out=this.beta*d.side/D,lt=I.brake>=DR.BRAKE;
   if(lt&&st*d.side<=-DR.FLICK){this.drift={side:-d.side,held:false,t:0,aim:Math.max(0,-out),av:0,sp};return}
   let end=false;if(!d.held){if(out>=DR.IN){d.held=true;d.t=0}else if(d.t>DR.ENTRY_T)end=true}
   else end=(d.t>.25&&out<DR.OUT&&!lt)||(I.gas<DR.GAS[0]&&!lt&&!I.hand)||sp<2.3;
   if(this.air>.15||this.hook)end=true;if(end){this.drift=null;this.pathA=0;return}
   if(lt)d.sp=Math.min(d.sp,sp);
   /* the throttle's angle, eased through a spring so the back steps out with weight */
   const want=lerp(DR.ANGLE[0],DR.ANGLE[1],ss((I.gas-DR.GAS[1])/(1-DR.GAS[1]))),w0=2*Math.PI*DR.SWING_HZ;d.av+=(w0*w0*(want-d.aim)-2*DR.SWING_DAMP*w0*d.av)*dt;d.aim+=d.av*dt;
   /* the stick's line: into the turn the tightest, full counter-steer the widest */
   const ax=cl(.5-.5*st*d.side,0,1),rate=lerp(DR.TURN[1],DR.TURN[0],ax)*D*(toy()?RCAR.TURN:1),a=V(this.v.x,0,this.v.z),pv=d.pv||a,now=sp>1&&pv.lengthSq()>1?Math.asin(cl((pv.z*a.x-pv.x*a.z)/(pv.length()*sp),-1,1))/dt*-d.side:0;d.pv=a.clone();
   this.pathA=cl(this.pathA+(rate-now)*sp*DR.GAIN*dt,-DR.MAX*(toy()?4:1),DR.MAX*(toy()?4:1));
   const lat=V(-a.z,0,a.x).multiplyScalar(1/Math.max(sp,.1));   /* to the right of the way it's going */
   this.v.addScaledVector(lat,this.pathA*d.side*dt);if(!lt)this.v.addScaledVector(a.normalize(),cl((d.sp-sp)*2,-3,6*I.gas)*dt);
   const yaw=rate+(d.av+DR.YAW*(d.aim-out))*D;this.yawTo(lerp(this.w.dot(this.up),-d.side*cl(yaw,-2.4,toy()?6:3.6),Math.min(1,dt*(toy()?30:12))));
   d.steer=lerp(DR.WHEEL[0],DR.WHEEL[1],ax)*D*d.side}
  /* on its side or roof and still: back on its wheels where it lies */
  this.stuck=this.up.y<.45&&sp<.8?this.stuck+dt:0;if(this.stuck>2){this.place(this.p.x,this.p.z,this.yaw);this.stuck=0}
  this.sway(dt)}
 /* the drawn body, corner by corner */
 sway(dt){const raw=this.v.clone().sub(this.pv).multiplyScalar(1/dt);this.pv.copy(this.v);if(raw.length()>400*gv()/G)raw.set(0,0,0);this.acc.lerp(raw,Math.min(1,dt/.06));const w=this.sw,g=this.acc,af=g.dot(this.fwd)/gv(),al=g.dot(this.left)/gv(),au=g.dot(this.up)/gv(),T=this.t*2*Math.PI;
  let pt=cl(-af*SWAY.PITCH,-SWAY.PMAX,SWAY.PMAX),rt=cl(al*SWAY.ROLL,-SWAY.RMAX,SWAY.RMAX),ht=cl(au*SWAY.HEAVE,-SWAY.HMAX,SWAY.HMAX),yt=0;
  if(this.burn){const rev=cl(this.rpm/this.s.red,0,1),surge=Math.sin(T*.45);pt-=3+.5*surge;rt+=1.2*rev+.3*Math.sin(T*.6);ht+=.3*surge;yt=-cl(this.in.steer,-1,1)*HK.SWING+.6*Math.sin(T*.12)}
  const swing=this.hook&&this.hook.k!=='set';if(swing)rt+=cl(this.w.dot(this.up)/(280*D),-1.2,1.2)*HK.LEAN*-1;
  const wb=(this.s.axle[0]-this.s.axle[1])/2*1.745,tr=this.s.track*1.745;
  for(let i=0;i<4;i++){const fr=i<2?1:-1,ri=i%2?1:-1;let t=ht+pt*wb*fr+rt*tr*ri;const bot=i<2?SWAY.BOTTOM:SWAY.REAR_BOTTOM;if(i>1&&t>0)t/=SWAY.REAR_DIP;
   const x=w.c[i],v=w.v[i],down=Math.abs(v)>1?v>0:t>x,om=2*Math.PI*SWAY.HZ*(down?SWAY.DOWN:SWAY.UP);let z=swing?.59:SWAY.DAMP;const f=bot*SWAY.FROM;if(x>f&&v>0)z+=SWAY.STOP*Math.min(1.5,(x-f)/(bot-f));
   w.v[i]=v+(-om*om*(x-t)-2*z*om*v)*dt;w.c[i]=x+w.v[i]*dt;if(w.c[i]>bot){w.c[i]=bot;w.v[i]=Math.min(0,w.v[i])}}
  const c=w.c;w.heave=(c[0]+c[1]+c[2]+c[3])/4;w.pitch=(c[0]+c[1]-c[2]-c[3])/4/wb;w.roll=(c[1]+c[3]-c[0]-c[2])/4/tr;
  const yf=2*Math.PI*(this.burn?.22:1.5),yz=this.burn?1:.5;w.yv+=(-yf*yf*(w.yaw-yt)-2*yz*yf*w.yv)*dt;w.yaw+=w.yv*dt}
 step(dt){const s=this.s,I=this.in,rc=toy(),G=gv(),vm=rc?s.vmax/185*RCAR.TOP*Math.sqrt(.1/K)/.1*Math.sqrt(this.z):0,up=this.up,fw=this.fwd,F=V(0,-G*s.mass,0),Tq=V(),vf=this.v.dot(fw),sp=Math.abs(vf),flat=Math.hypot(this.v.x,this.v.z);
  /* pedals: the brake is reverse once you've stopped */
  let gas=I.gas,br=I.brake,rev=this.gear===0;if(!rev&&br>.05&&vf<.6&&gas<.05){this.gear=0;rev=true}else if(rev&&gas>.05&&vf>-.8){this.gear=1;rev=false}
  if(rev){const g=gas;gas=br;br=g}this.brakeOn=br>.05;
  /* steering: less lock the faster you go, and a little help into a slide */
  const lock=rc?lerp(RCAR.LOCK[0],RCAR.LOCK[1],cl(sp/vm,0,1)):lerp(FEEL.LOCK,FEEL.LOCK_FAST,Math.pow(cl(sp/FEEL.FAST,0,1),.55)),slide=flat>4&&vf>2?Math.atan2(this.v.dot(this.left),vf):0;
  const want=this.drift&&this.drift.steer!==undefined?this.drift.steer:this.burn?this.sw.yaw*-1.6*D:cl(-I.steer*lock+cl(slide,-.6,.6)*(rc?RCAR.HELP:FEEL.COUNTER),-FEEL.LOCK,FEEL.LOCK),rate=rc?RCAR.SERVO*dt:(Math.abs(want)>Math.abs(this.st)?FEEL.STEER_IN:FEEL.STEER_OUT)*dt*.6;this.st+=cl(want-this.st,-rate,rate);
  /* engine and gearbox */
  const sk=this.shift>0?1-this.shift/SHIFT.T:1,ratio=(rev?s.gears[0]*1.05:lerp(s.gears[(this.from||this.gear)-1],s.gears[this.gear-1],ss(sk/SHIFT.OUT)))*s.final,dr=this.wh.filter(w=>s.front?w.f:!w.f),wo=Math.abs(dr[0].om+dr[1].om)/2;
  const rr=Math.max(wo*ratio*9.549,this.engine?this.burn||(this.hook&&this.hook.k==='loose')?s.red*(.78+.05*Math.sin(this.t*2.8)):750+gas*1500*(wo*ratio*9.549<2200?1:0):0);this.rpm+=(Math.min(rr,s.red*1.03)-this.rpm)*Math.min(1,dt*14);
  if(this.shift>0)this.shift-=dt;else if(!rev&&!dr.some(w=>w.spinning)&&!this.burn&&!this.hook){const r=sp/s.r*ratio*9.549;
   if(r>s.red*(.55+.38*gas)&&this.gear<s.gears.length){this.from=this.gear++;this.shift=SHIFT.T}
   else if(this.gear>1&&sp/s.r*s.gears[this.gear-2]*s.final*9.549<s.red*(.38+.36*gas)){this.from=this.gear--;this.shift=SHIFT.T}}
  /* the blower: nothing at idle, all of it by two thirds of the revs, and nothing to press */
  this.spool=this.engine?ss((this.rpm-750)/(s.red*.66-750)):0;const blow=1+((s.boost||1.15)-1)*this.spool
  let drive=0;if(this.engine){drive=gas*this.torque(this.rpm)*blow*ratio*.88/s.r;if(this.shift>0)drive*=lerp(1,SHIFT.FLOOR,ss(sk/SHIFT.OUT)*(1-ss((sk-SHIFT.IN)/(1-SHIFT.IN))));if(gas<.03&&sp>1)drive=-Math.sign(vf)*s.torque*.14*ratio/s.r*cl(this.rpm/s.red,0,1)*(rev?-1:1);if(rev)drive*=-1;if(rev&&vf<-13)drive=0;if(rc)drive=(gas>.02?gas*RCAR.POWER*Math.max(0,1-(sp/(rev?vm*RCAR.REV:vm))**2)*(rev?-1:1):-cl(vf/2,-1,1)*RCAR.COAST)*G*s.mass*(this.drift?RCAR.SLIDE:1);
   if(this.burn||(this.hook&&this.hook.k!=='set'))drive=0}
  /* wheels */
  const C=[];for(const w of this.wh){const r=w.P.clone().applyQuaternion(this.q),hub=r.clone().add(this.p),gy=ground(hub.x,hub.z,hub.y-s.r);let x=(gy+s.r-hub.y)/Math.max(up.y,.35);w.on=x>-this.sag&&up.y>.2;w.x=cl(x,-Math.max(this.sag,.09*this.z),this.bump);
   if(w.on){const e=.6,t=hgt(hub.x,hub.z);w.fl=gy>t+.02;w.n=w.fl?V(0,1,0):V(t-hgt(hub.x+e,hub.z),e,t-hgt(hub.x,hub.z+e)).normalize();w.c=r.addScaledVector(up,x).addScaledVector(w.n,-s.r)}C.push(x)}
  const af=this.acc.dot(fw)/G,quick=ss((sp-3)/6),lend=af<0?Math.min(WT.BRAKE_MAX,-af*WT.BRAKE)*Math.pow(br,1.5)*quick:0,push=af>0&&!this.drift?Math.min(WT.LAUNCH_MAX,af*WT.LAUNCH)*gas:0;let fxd=0;
  let contacts=0;this.spinning=false;this.skid=0;
  this.wh.forEach((w,i)=>{const mc=s.mass*this.share[w.ax]/2,N0=mc*G,k=N0/this.sag;
   if(!w.on){w.N=0;const free=s.front===1?w.f:!w.f;w.om+=((free?gas*(rev?-1:1)*60:vf/s.r)-w.om)*dt*2;w.spin+=w.om*dt;return}contacts++;
   const vc=this.velAt(w.c),xd=-vc.dot(w.n),other=C[i^1],comp=C[i]+this.sag,from=this.travel*SUS.STOP_FROM,nearS=Math.min(2,Math.max(0,comp-from)/(this.travel-from));
   const sv=xd>=0?Math.min(xd,SUS.BLOW_FROM)+SUS.BLOWOFF*cl(xd-SUS.BLOW_FROM,0,9):xd,dk=xd<0?SUS.REBOUND:SUS.BUMP+SUS.STOP*nearS;
   let N=k*comp+Math.min(2*SUS.DAMP*Math.sqrt(k*mc)*dk,rc?.35*mc/dt:1e12)*sv+FEEL.ANTI*k*(cl(C[i],-this.sag,.2)-cl(other,-this.sag,.2));N=cl(N,0,N0*SUS.MAX_G);w.N=N;const st=w.f?this.st:0,f=V(Math.sin(st),0,Math.cos(st)).applyQuaternion(this.q);f.addScaledVector(w.n,-f.dot(w.n)).normalize();const sd=V().crossVectors(w.n,f);
   const a=vc.dot(f),b=vc.dot(sd),hp=this.p.x+w.c.x,hzz=this.p.z+w.c.z;w.hard=w.fl||hard(hp,hzz);const mu=FEEL.GRIP*(w.hard?1:FEEL.GRASS)*(rc?w.f?RCAR.FRONT:1:w.f?1+lend-(s.front?0:push):1-lend),lim=mu*N,loose=this.hook&&this.hook.k!=='set',gk=loose?(w.f?.25:HK.GRIP):this.drift?(this.drift.held?DR.HELD:DR.ENTRY)[w.f?0:1]*(rc?RCAR.LOOSE:1):1;
   const hold=FEEL.SHAPE*Math.atan(FEEL.STIFF*Math.atan2(b,Math.max(Math.abs(a),1.6))),most=.3*mc/dt;   /* most: no tyre may push harder than stops it dead within a few steps, or a heavy little car shivers standing still */
   const side=rc&&!w.f?Math.atan2(Math.abs(b),Math.max(Math.abs(a),1.6))/D:0,away=rc&&!w.f?1-(RCAR.DROP*ss((side-RCAR.PEAK)/(RCAR.PAST-RCAR.PEAK))+RCAR.PULL*gas*Math.min(1,Math.abs(hold)/1.2)*(rev?0:1))*(1-ss((side-RCAR.BACK[0])/(RCAR.BACK[1]-RCAR.BACK[0]))):1;
   let Fy=away*(rc?cl(-lim*Math.sin(cl(hold,-Math.PI/2,Math.PI/2)),-most*Math.abs(b),most*Math.abs(b))*gk:-lim*Math.sin(hold)*gk);
   /* driven wheels bite harder going up: the land is steep, and spinning on a bank is no fun */
   const bite=1+FEEL.CLIMB*cl(f.y*Math.sign(drive||1)-.08,0,.6);let Fx=rc?drive*this.share[w.ax]/2:(s.front===1?w.f:!w.f)?drive/2:0;w.spinning=!rc&&Math.abs(Fx)>lim*bite*1.02;w.om=a/s.r;
   if(w.spinning){Fx=Math.sign(Fx)*lim*bite*.92;Fy*=FEEL.SPIN_GRIP;w.om+=Math.sign(Fx)*(14+20*gas);this.spinning=true}
   const roll=(w.hard?FEEL.ROLL:FEEL.ROLL_GRASS)*N,stop=(loose?.12:this.drift?br*.35:br*FEEL.BRAKE*(w.f?1:this.burn?1:.72))*lim+roll;Fx-=rc?cl(a*most,-stop,stop):cl(a/.35,-1,1)*stop;
   if((this.burn||(loose&&this.hook.k==='loose'))&&!w.f){w.om=s.red*.105/(s.gears[0]*s.final)*.8;w.spinning=true;this.spinning=true}
   if(I.hand&&!w.f&&!this.drift&&!loose){Fx=-cl(a/.4,-1,1)*lim*.62;Fy*=FEEL.HAND_GRIP;w.om=0}
   const m=Math.hypot(Fx/bite,Fy);if(m>lim&&!rc){Fx*=lim/m;Fy*=lim/m}if(!w.f&&drive*Fx>0)fxd+=Fx;w.slip=Math.abs(b)+(w.spinning?6:0)+(I.hand&&!w.f?Math.abs(a)*.6:0)+(this.burn&&!w.f?7:0);this.skid=Math.max(this.skid,w.slip);
   const f3=w.n.clone().multiplyScalar(N).addScaledVector(f,Fx).addScaledVector(sd,Fy);F.add(f3);Tq.add(V().crossVectors(w.c,f3)).add(V().crossVectors(up,sd).multiplyScalar(Fy*this.h*FEEL.LEVER));w.spin+=w.om*dt});
  /* the launch: the drive pushes from low down, and lets go of the nose once it's up */
  if(!rc&&s.lift0&&!s.front&&fxd>0&&gas>.5&&!this.hook&&!this.drift){const wb=s.axle[0]-s.axle[1],tip=Math.atan(((C[2]+C[3])-(C[0]+C[1]))/2/wb)/D;Tq.addScaledVector(this.left,-fxd*this.h*s.lift0*(1-ss((sp-WT.LOW[0])/(WT.LOW[1]-WT.LOW[0])))*(1-ss((tip-WT.TIP[0])/(WT.TIP[1]-WT.TIP[0]))))}
  this.contacts=contacts;this.air=contacts?0:this.air+dt;
  /* air */
  const drag=rc?0:s.torque*(s.boost||1.15)*s.gears[s.gears.length-1]*s.final*.62/s.r/((s.vmax/3.6)**2);F.addScaledVector(this.v,-drag*this.v.length());
  const y=this.p.y-this.h;if(y<-.45){const d=cl((-.45-y)/1,0,1);F.y+=s.mass*G*1.15*d;F.addScaledVector(this.v,-s.mass*1.6*d);this.w.multiplyScalar(1-dt*2*d);this.wet=(this.wet||0)+dt}else this.wet=0;
  this.v.addScaledVector(F,dt/s.mass);this.w.addScaledVector(this.angAcc(Tq),dt);
  const calm=rc?RCAR.CALM:0,loose=calm?calm:contacts&&!I.hand&&!this.drift&&!this.hook&&!(this.jt>0)&&Math.abs(slide)>.3?FEEL.CATCH*cl((Math.abs(slide)-.3)*3,0,1):0;this.w.addScaledVector(up,-this.w.dot(up)*Math.min(.5,(FEEL.YAW_DAMP+loose)*dt*(contacts?1:.2)));if(!contacts)this.w.multiplyScalar(1-dt*.35);
  /* parked: held where it stands */
  if(contacts>2&&flat<.25&&gas<.03&&(I.brake<.03||!this.engine||I.hand)){this.v.x*=.8;this.v.z*=.8;this.w.y*=.8}
  this.p.addScaledVector(this.v,dt);const wq=new THREE.Quaternion(this.w.x*dt/2,this.w.y*dt/2,this.w.z*dt/2,0).multiply(this.q);this.q.set(this.q.x+wq.x,this.q.y+wq.y,this.q.z+wq.z,this.q.w+wq.w).normalize();
  /* the body on the ground */
  const [hx,hz]=s.half;for(const a of [1,-1])for(const b of [1,-1])for(const yy of [.42*this.z-this.h,s.top-this.h]){const top=yy>0,r=V(a*hx*(top?.72:.95),yy,b*hz*(top?.42:.96)-this.cz).applyQuaternion(this.q),t=hgt(this.p.x+r.x,this.p.z+r.z),g=up.y<.85&&plotNear(this.p.x,this.p.z)?ground(this.p.x+r.x,this.p.z+r.z,this.p.y):t,d=g-(this.p.y+r.y);
   if(d>0){const e=.6,x=this.p.x+r.x,z=this.p.z+r.z,n=g>t+.02?V(0,1,0):V(g-hgt(x+e,z),e,g-hgt(x,z+e)).normalize();const v=this.touch(r,n,.08,top?.5:.22);this.p.addScaledVector(n,d*.35);if(v>2)this.bang(v)}}
  this.odo+=flat*dt;this.frames()}
 bang(v){this.hit=Math.max(this.hit,v);if(api.car===this&&v>1)PAD.rumble(v/9,v/6,60+Math.min(240,v*28));if(v>1.6)thud(Math.min(1,v/12))}
 /* DOOR FRAMES, the whole outline of the body against them, every step (Beatrice, 31 Dec: "door frames still no collision when vehicle"). solid() feels for walls at twelve spots, and a post fits between two of them.
    The two shapes are looked at along the four ways they can be apart; if they are not, the shortest way out is the one it is pushed */
 frames(){if(!X.posts)return;const p=this.p,[hx,hz]=this.s.half,far=Math.hypot(hx,hz);if(!this.pn||Math.abs(p.x-this.pn.x)+Math.abs(p.z-this.pn.z)>1)this.pn={x:p.x,z:p.z,l:X.inHouse(p.x,p.z,hz+1)?X.posts(p.x,p.z,far+2.5)||[]:[]};if(!this.pn.l.length)return;
  const fw=this.fwd,n0=Math.hypot(fw.x,fw.z)||1,fx=fw.x/n0,fz=fw.z/n0,sx=fz,sz=-fx,feet=p.y-this.h;
  for(const q of this.pn.l){if(q.y1<feet+.1||q.y0>feet+this.s.top)continue;const dx=p.x-fx*this.cz-q.x,dz=p.z-fz*this.cz-q.z;if(Math.hypot(dx,dz)>far+q.a+q.b)continue;let best=1e9,nx=0,nz=0;
   for(const [x,z] of [[sx,sz],[fx,fz],[q.dx,q.dz],[-q.dz,q.dx]]){const d=dx*x+dz*z,o=hx*Math.abs(sx*x+sz*z)+hz*Math.abs(fx*x+fz*z)+q.a*Math.abs(q.dx*x+q.dz*z)+q.b*Math.abs(-q.dz*x+q.dx*z)-Math.abs(d);if(o<=0){best=-1;break}if(o<best){best=o;const s=d<0?-1:1;nx=x*s;nz=z*s}}
   if(best<0)continue;const n=V(nx,0,nz),a=cl(-(dx*sx+dz*sz),-hx,hx),b=cl(-(dx*fx+dz*fz),-hz,hz);p.addScaledVector(n,best+.002);const v=this.touch(V(sx*a+fx*(b-this.cz),-.05,sz*a+fz*(b-this.cz)),n,.18,.35);if(v>.5)this.bang(v)}}
 /* walls, trees and other cars: circles and points round the body */
 solid(){const s=this.s,[hx,hz]=s.half,fw=this.fwd,lf=this.left;if(this.v.lengthSq()<.0004)return;
  if(X.inHouse(this.p.x,this.p.z,hz+1)||plotNear(this.p.x,this.p.z)){for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1],[0,1],[0,-1],[1,.45],[-1,.45],[1,-.45],[-1,-.45],[1,0],[-1,0]]){const x=this.p.x+lf.x*a*hx+fw.x*(b*hz-this.cz),z=this.p.z+lf.z*a*hx+fw.z*(b*hz-this.cz),feet=this.p.y-this.h;
   if(!X.wall(x,z,feet,this.z))continue;let nx=0,nz=0;for(let k=0;k<12;k++){const t=k*Math.PI/6,c=Math.cos(t),n=Math.sin(t);if(!X.wall(x+c*.34,z+n*.34,feet,this.z)){nx+=c;nz+=n}}let l=Math.hypot(nx,nz);if(l<.3){nx=this.p.x-x;nz=this.p.z-z;l=Math.hypot(nx,nz)||1}
   const n=V(nx/l,0,nz/l);if(n.x*(this.p.x-x)+n.z*(this.p.z-z)<0)n.negate();const v=this.touch(V(x-this.p.x,-.05,z-this.p.z),n,.18,.35);this.p.addScaledVector(n,.03);if(v>.5)this.bang(v)}}
  const round=(x,z,rad)=>{const dx=x-this.p.x,dz=z-this.p.z;if(dx*dx+dz*dz>(hz+rad+1)**2)return null;const a=dx*lf.x+dz*lf.z,b=dx*fw.x+dz*fw.z+this.cz,ca=cl(a,-hx,hx),cb=cl(b,-hz,hz);let ex=a-ca,ez=b-cb,d=Math.hypot(ex,ez);if(d>=rad)return null;
   if(d<1e-4){if(hx-Math.abs(a)<hz-Math.abs(b)){ex=Math.sign(a)||1;ez=0;d=-(hx-Math.abs(a))}else{ex=0;ez=Math.sign(b)||1;d=-(hz-Math.abs(b))}}else{ex/=d;ez/=d}
   return {n:V(-(lf.x*ex+fw.x*ez),0,-(lf.z*ex+fw.z*ez)),r:V(lf.x*ca+fw.x*(cb-this.cz),-.05,lf.z*ca+fw.z*(cb-this.cz)),d:rad-d}};
  const g=X.TG/K,i0=Math.round(this.p.x/g),j0=Math.round(this.p.z/g);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const t=X.treeAt(i,j);if(!t)continue;const h=round(t.x,t.z,.3*t.sc);if(h){const v=this.touch(h.r,h.n,.12,.3);this.p.addScaledVector(h.n,h.d);if(v>.5)this.bang(v)}}
  for(const o of list){if(o===this)continue;const of=o.fwd,L=o.s.half[1]-o.s.half[0]*.8;for(const k of [-1,-.33,.33,1]){const h=round(o.p.x+of.x*(L*k-o.cz),o.p.z+of.z*(L*k-o.cz),o.s.half[0]*.95);if(!h||Math.abs(o.p.y-this.p.y)>1.6)continue;
    const rel=this.velAt(h.r).sub(o.v).dot(h.n);if(rel<0){const M=this.s.mass*o.s.mass/(this.s.mass+o.s.mass),j=h.n.clone().multiplyScalar(-1.15*rel*M*.8);this.impulse(h.r,j);const ro=this.p.clone().add(h.r).sub(o.p);ro.y=-.05;o.impulse(ro,j.clone().negate());o.asleep=0;if(-rel>.5)this.bang(-rel)}
    this.p.addScaledVector(h.n,h.d*.6);o.p.addScaledVector(h.n,-h.d*.4)}}}
 place(x,z,yaw,feet=this.p.y-this.h+.5){this.drift=this.hook=null;this.pathA=0;this.sw.c.fill(0);this.sw.v.fill(0);this.pv.set(0,0,0);this.acc.set(0,0,0);this.p.set(x,ground(x,z,Math.max(feet,hgt(x,z)+(X.inHouse(x,z,0)?0:1.2)))+this.h+.12,z);this.q.setFromAxisAngle(V(0,1,0),yaw);this.v.set(0,0,0);this.w.set(0,0,0);this.asleep=0;this.st=0;this.gear=1}}

/* a little car: where it is, what it hits and how it is drawn are the game's; how it drives is rc.js, and only that */
const RCX=makeRC({THREE,floorAt:ground,landAt:hgt,near:plotNear,hardAt:hard});api.RC=RCX;
class Little extends Car{constructor(s,...a){super(s,...a);this.I.y*=RCX.P.SHELL;const k=BOOST[s.of.id||'mine'];this.kind=k===undefined?3:k;this.rc=RCX.make(s.of,FIRM,this.kind);const h=this.rc.h*this.z;this.p.y+=h-this.h;this.h=h;RCX.still(this.rc);this.gee=RCX.gee(this.z)}
 get holds(){return RCX.holds(this.rc,this.z,K)}   /* sideways, m/s every second, in the room */
 moves(dt){this.t+=dt;RCX.hands(this.rc,this.in,dt);this.stuck=this.up.y<.45&&this.v.length()<1.2?this.stuck+dt:0;if(this.stuck>2){this.place(this.p.x,this.p.z,this.yaw);this.stuck=0}}
 /* walls are thin, and at speed a little car would be through one between two looks sixty times a second: moving fast (over half a metre a second in the room) it looks at every step */
 step(dt){RCX.step(this,this.rc,dt,K);if(this.v.length()*K>.5)this.solid();this.frames()}
 place(...a){super.place(...a);RCX.still(this.rc)}}
const gees=c=>c.gee||gv();   /* one g of the car's own, for the camera and the one lying on it */

/* ---------------------------------------------------------------- drawing it */
const _q=Q();
function pose(c){if(!c.ready)return;const s=c.s,r=c.root,z=c.z;r.scale.setScalar(z);r.position.copy(c.p).addScaledVector(c.up,-c.h).addScaledVector(c.fwd,-c.cz);r.quaternion.copy(c.q);
 for(const w of c.wheels){const p=c.wh.find(k=>k.f===w.front&&(k.sd>0)===w.left);w.h.position.y=(s.r+p.x)/z;w.h.rotation.set(0,w.front?c.st:0,0);if(w.base)w.m.quaternion.setFromAxisAngle(V(1,0,0),p.spin).multiply(w.base);else w.m.rotation.x=p.spin}
 const n=U.night.value,on=c.lights?1:0;for(const g of c.glow.head){g.material.opacity=on*lerp(.35,.95,n);g.visible=on>0}for(const g of c.glow.tail){const k=c.brakeOn&&c.engine?1:on*.45;g.material.opacity=k*lerp(.7,1,n);g.visible=k>0}
 for(const m of c.lens.head)m.emissiveIntensity=on*1.6;for(const m of c.lens.tail)m.emissiveIntensity=(c.brakeOn&&c.engine?2.2:on*.6);
 {const w=c.sw,b=c.body,a=c.of.axle[0];b.rotation.set(w.pitch*D,w.yaw*D,w.roll*D,'YXZ');b.position.set(-a*Math.sin(w.yaw*D),-w.heave*.01,a*(1-Math.cos(w.yaw*D)))}
 /* the soft shadow under it, laid over the ground */
 const k=c.p.x.toFixed(2)+c.p.z.toFixed(2)+c.q.y.toFixed(3);if(k!==c.shadeAt){c.shadeAt=k;const a=c.shade.geometry.attributes.position,f=c.fwd,l=c.left,fl=Math.hypot(f.x,f.z)||1,ll=Math.hypot(l.x,l.z)||1;let i=0;for(let z=0;z<=12;z++)for(let x=0;x<=6;x++,i++){const u=(x/6-.5)*2*s.half[0]*1.55,w=(z/12-.5)*2*s.half[1]*1.3-c.cz,X0=c.p.x+l.x/ll*u+f.x/fl*w,Z0=c.p.z+l.z/ll*u+f.z/fl*w;a.setXYZ(i,X0,ground(X0,Z0,c.p.y-c.h+.2)+.035,Z0)}a.needsUpdate=true}
 c.shade.material.opacity=.8*cl(1-c.air*3,0,1)}
/* they blink while A is held, because the back has less grip then (Beatrice: "what if the hazards blinked when A is pressed"). At once, never less than one blink, under three a second; steady for anyone who asks for less motion */
const HAZ={on:.19,off:.17},still=matchMedia('(prefers-reduced-motion:reduce)');
function hazards(c,dt){if(!c.haz)return;const want=!!c.in.boost&&c.engine;c.hT=(c.hT||0)-dt;if(c.hT<=0){const on=want&&(!c.hOn||still.matches);if(on||c.hOn){c.hOn=on;c.hT=on?HAZ.on:HAZ.off;for(const g of c.haz)g.visible=on}}}
function swing(c,dt){for(const d of c.doors){if(d.open===d.want)continue;d.open+=cl(d.want-d.open,-dt*3.2,dt*3.2);const e=d.open*d.open*(3-2*d.open);d.m.rotation.y=(d.left?1:-1)*-1.13*e;if(d.open===d.want&&!d.want)sound('door_close',.55)}}
const door=(c,left,to)=>{const d=c.doors.find(d=>d.left===left);if(d&&d.want!==to){d.want=to;if(to)sound('door_open',.5)}return d};

/* ---------------------------------------------------------------- sound (GGBot's CC0 engine, doors and horn) */
const buf={};let eng=null,skidN=null;
function need(n){const A=X.audio();if(!A.AC||buf[n])return buf[n]&&buf[n].duration?buf[n]:null;buf[n]={};fetch(BASE+'audio/cars/'+n+'.ogg').then(r=>r.arrayBuffer()).then(b=>A.AC.decodeAudioData(b)).then(b=>buf[n]=b).catch(()=>{});return null}
function sound(n,vol=.6,rate=1){const A=X.audio(),b=need(n);if(!b||A.muted)return;const s=A.AC.createBufferSource(),g=A.AC.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(A.master);s.start();return s}
let thudAt=0;function thud(k){const A=X.audio();if(!A.AC||A.muted||A.AC.currentTime-thudAt<.12)return;thudAt=A.AC.currentTime;const o=A.AC.createOscillator(),g=A.AC.createGain(),t=thudAt;o.type='triangle';o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.2);g.gain.setValueAtTime(.7*k,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g).connect(A.master);o.start();o.stop(t+.3);sound('door_close',.7*k,.7)}
/* THE BOOST, faint behind the engine (Beatrice: "the sound should be really faint behind the engine sound"; "too high pitch more like a hair dryer"). Made here, no recordings. Turbo: a low whistle that swells and dumps its air when A is let go.
   Twin screw and centrifugal: driven by the engine, so their whine is its speed */
const BEHIND=.3;
function boostSound(A,c){const C=A.AC;if(!eng.bo){const all=[],G=(v,to)=>{const g=C.createGain();g.gain.value=v;g.connect(to);return g},O=(type,to)=>{const o=C.createOscillator();o.type=type;o.connect(to);o.start();all.push(o);return o},F=(type,f,q,to)=>{const x=C.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;x.connect(to);return x},N=()=>{const n=C.createBufferSource();n.buffer=eng.n.buffer;n.loop=true;n.start();all.push(n);return n};
  const out=G(BEHIND,A.master),g=G(0,out),b={out,g,G,F,N,was:false,stop:()=>all.forEach(o=>{try{o.stop()}catch(_){}})};if(c.kind===0){b.w1=O('sine',G(.55,g));b.w2=O('sine',G(.12,g));b.air=F('lowpass',260,.8,G(1.1,g));N().connect(b.air)}
  else{b.f=F('lowpass',500,.8,g);b.s1=O('sawtooth',G(.5,b.f));b.s2=O('sawtooth',G(.4,b.f));b.s3=O('triangle',G(.35,g))}eng.bo=b}
 const b=eng.bo,t=C.currentTime,set=(p,v,k)=>p.setTargetAtTime(v,t,k),on=!!c.in.boost&&c.in.gas>.05,u=cl(c.boosted||0,0,1),rp=cl((c.rpm-750)/(c.s.red-750),0,1);
 if(c.kind===0){const f=210+330*u+60*rp;set(b.g.gain,.13*u*u*(on?1:.2),.02);set(b.w1.frequency,f,.05);set(b.w2.frequency,f*1.5,.05);set(b.air.frequency,170+230*u,.05);
  if(b.was&&!on&&u>.18){const k=cl(u*1.2,0,1),g=b.G(0,b.out),fl=b.G(1,g),f=b.F('lowpass',900,.6,fl),n=b.N(),lf=C.createOscillator(),ld=C.createGain();n.connect(f);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5*k,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.42);f.frequency.setValueAtTime(950,t);f.frequency.exponentialRampToValueAtTime(260,t+.4);
   lf.type='triangle';lf.frequency.setValueAtTime(26,t);lf.frequency.linearRampToValueAtTime(15,t+.4);ld.gain.value=.55*k;lf.connect(ld).connect(fl.gain);lf.start(t);lf.stop(t+.45);n.stop(t+.45)}}
 else{const ce=c.kind===2,f=ce?80+330*rp*rp:95+230*rp;set(b.g.gain,(ce?.03+.11*rp:.08+.04*rp)*u,.04);set(b.s1.frequency,f,.025);set(b.s2.frequency,f*1.007,.025);set(b.s3.frequency,f*2.01,.025);set(b.f.frequency,f*2.2,.03)}b.was=on}
function engineSound(c){const A=X.audio();if(!A.AC)return;for(const n of ['start','stop','horn','door_open','door_close'])need(n);
 if(!c||!c.engine){if(eng){eng.g.gain.setTargetAtTime(0,A.AC.currentTime,.08);const e=eng;if(e.bo)e.bo.out.gain.setTargetAtTime(0,A.AC.currentTime,.05);setTimeout(()=>{try{e.s.stop();e.n.stop();e.bo&&e.bo.stop()}catch(_){}},500);eng=null}return}
 const b=need(c.s.loop);if(!b)return;
 if(!eng||eng.c!==c){if(eng){try{eng.s.stop();eng.n.stop();eng.bo&&eng.bo.stop()}catch(_){}}const s=A.AC.createBufferSource(),g=A.AC.createGain(),f=A.AC.createBiquadFilter();s.buffer=b;s.loop=true;f.type='lowpass';g.gain.value=0;s.connect(f).connect(g).connect(A.master);s.start();
  const len=A.AC.sampleRate,nb=A.AC.createBuffer(1,len,len),d=nb.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;const n=A.AC.createBufferSource(),nf=A.AC.createBiquadFilter(),ng=A.AC.createGain();n.buffer=nb;n.loop=true;nf.type='bandpass';nf.frequency.value=700;nf.Q.value=.6;ng.gain.value=0;n.connect(nf).connect(ng).connect(A.master);n.start();eng={c,s,g,f,n,nf,ng}}
 if(c.rc&&c.kind<3)boostSound(A,c);
 const t=A.AC.currentTime,x=c.rpm/c.s.red;eng.s.playbackRate.setTargetAtTime(.75+1.45*x,t,.05);eng.f.frequency.setTargetAtTime(500+5200*x*(.4+.6*c.in.gas),t,.08);eng.g.gain.setTargetAtTime(.20+.30*x*(.5+.5*c.in.gas),t,.08);
 /* the ground under the tyres, and tyres let go */
 const sp=c.v.length();eng.ng.gain.setTargetAtTime(c.contacts?Math.min(.22,sp*.0045+Math.max(0,c.skid-2)*.02):0,t,.08);eng.nf.frequency.setTargetAtTime(c.wh[2].hard?1100:420+sp*8,t,.1)}

/* ---------------------------------------------------------------- spawning, getting in and out */
const MAX=8;
function add(c,src){list.push(c);while(list.length>MAX){const i=list.findIndex(o=>o!==api.car&&o!==c&&!o.locked);if(i<0)break;drop(list[i])}Promise.resolve(src).then(m=>{if(list.includes(c))setup(c,m)}).catch(e=>{console.warn('car did not load',e);drop(c)});return c}
function drop(c){const i=list.indexOf(c);if(i>=0)list.splice(i,1);if(c.root)SC.remove(c.root);if(c.shade)SC.remove(c.shade)}
let skinN=0;
api.spawnAt=(id,x,z,yaw,skin)=>put0(id,x/K,z/K,yaw,skin);
const put0=(id,x,z,yaw,skin,feet,little)=>{const s0=CARS.find(c=>c.id===id);if(!s0)return;const s=little?mini(s0):s0,c=new (s.mini?Little:Car)(s,x,z,yaw,feet);if(s.skins&&(c.skin=skin||s.skins[skinN++%s.skins.length])===s.skins[0])c.skin=null;return add(c,model(id))};
/* a little car at a spot in the room, on whatever is under `feet` (metres in the room) */
api.little=(id,x,z,yaw,feet,skin)=>put0(id,x/K,z/K,yaw,skin,feet/K,true);api.drop=c=>drop(c);api.size=()=>K;
/* a clear spot ahead of you, side on, so you see the car */
const desk=()=>X.body()>K*2;   /* a desk toy: you're full size and drive it from where you stand */
function spot(s){const on=api.car,y0=on?on.yaw+Math.PI:me.yaw,x0=on?on.p.x:me.x/K,z0=on?on.p.z:me.z/K,f0=on?on.p.y-on.h:ground(x0,z0,me.y/K+.3),L=s.half[1]+.4,W=s.half[0]+.35,home=X.inHouse(x0,z0,0)&&!!X.room(x0*K,f0*K+.3,z0*K);
 const free=(x,z,yaw,feet)=>{const c=Math.cos(yaw),n=Math.sin(yaw);for(const a of [-1,0,1])for(const b of [-1,-.5,0,.5,1])if(X.wall(x+c*a*W+n*b*L,z-n*a*W+c*b*L,feet))return false;return true};
 const flatAt=(x,z,yaw,g)=>{const c=Math.cos(yaw),n=Math.sin(yaw);for(const b of [-1,1])for(const q of [-1,1])if(Math.abs(ground(x+c*q*W+n*b*L,z-n*q*W+c*b*L,g+.3)-g)>.12)return false;return true},gap=!on&&desk()?1.7/K:0;
 /* a desk toy goes where you look: a worktop, a shelf, the floor */
 if(gap){const v=V(0,0,-1).applyQuaternion(cam.quaternion),h={n:V()},t=X.cast(cam.position,v,3.1,h);if(t<3.1-1e-4&&Math.abs(h.n.y)>.9){const q=cam.position.clone().addScaledVector(v,t).multiplyScalar(1/K),g=ground(q.x,q.z,q.y+.3);
  if(Math.abs(g-q.y)<.3)for(let i=0;i<8;i++){const yaw=me.yaw+Math.PI/2+i*Math.PI/8;if(free(q.x,q.z,yaw,g)&&flatAt(q.x,q.z,yaw,g)&&!list.some(o=>Math.hypot(o.p.x-q.x,o.p.z-q.z)<o.s.half[1]+L&&Math.abs(o.p.y-o.h-g)<3))return [q.x,q.z,yaw,g+.2]}}}
 if(home||X.inHouse(x0,z0,2.5/K)){   /* indoors (or on the porch): on your floor, clear of the walls, and nothing between you and it; from the stairs or a landing, the floor below will do */
  for(const drop of [.12,1.4/K])for(const d of gap?[gap,gap*1.3,gap*1.7,gap*2.3,gap*.7]:[s.half[1]+1.6,s.half[1]+2.6,6,8,11,14])for(const a of [0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2,3.1]){const x=x0-Math.sin(y0+a)*d,z=z0-Math.cos(y0+a)*d,g=ground(x,z,f0+.3);if(g>f0+.12||g<f0-drop||list.some(o=>Math.hypot(o.p.x-x,o.p.z-z)<o.s.half[1]+L&&Math.abs(o.p.y-o.h-g)<3))continue;
   let ok=true;for(let u=.15;u<1&&ok;u+=.6/d)if(X.wall(x0+(x-x0)*u,z0+(z-z0)*u,f0))ok=false;if(!ok)continue;
   for(const t of [Math.PI/2,Math.PI/2+.8,Math.PI/2-.8,Math.PI]){const yaw=y0+a+t;if(free(x,z,yaw,g)&&flatAt(x,z,yaw,g))return [x,z,yaw,g+.2]}}
  if(home)return null}
 for(const d of gap?[gap,gap*1.5,gap*2,gap*3]:[6,8,11,14,18,24])for(const a of [0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4,3.1]){const x=x0-Math.sin(y0+a)*d,z=z0-Math.cos(y0+a)*d;
  if(X.inHouse(x,z,L)||hgt(x,z)<.1||list.some(o=>Math.hypot(o.p.x-x,o.p.z-z)<o.s.half[1]+L))continue;let ok=true;for(let i=-1;i<=1&&ok;i++)for(let j=-1;j<=1&&ok;j++){const t=X.treeAt(Math.round(x*K/X.TG)+i,Math.round(z*K/X.TG)+j);if(t&&Math.hypot(t.x-x,t.z-z)<L+.6)ok=false}
  for(let k=0;k<8&&ok;k++)if(X.wall(x+Math.cos(k*.785)*L,z+Math.sin(k*.785)*L,hgt(x,z)))ok=false;if(ok)return [x,z,y0+a+Math.PI/2]}const far=gap||7;return [x0-Math.sin(y0)*far,z0-Math.cos(y0)*far,y0+Math.PI/2]}
api.spawn=id=>{const mine=id==='mine',s1=mine?api.mine.s:CARS.find(c=>c.id===id);if(!s1)return;const little=toy()&&!desk()&&X.inHouse(me.x/K,me.z/K,0),s=little?mini(s1):s1,q=spot(s);   /* in the house the little one, outside the one you get into */if(!q){tip(K>.6?'No room for a car in here. Z changes the size':'No room here, try a clearer bit of floor',3);return}const [x,z,y,f]=q;if(mine)return add(new (s.mini?Little:Car)(s,x,z,y,f),api.mine.model);return put0(id,x,z,y,undefined,f,little)};
/* you changed size: the cars change with you, each staying on the spot it stands on */
api.scale=k=>{if(k===K)return;if(Math.abs(k-.1)>.02&&K<.12)for(const c of [...list])if(c.s.mini){if(api.car===c)leave();drop(c)}   /* the little cars belong to a 1:10 you */
 const q=K/k;for(const c of list){const f=c.p.y-c.h;c.p.multiplyScalar(q);c.p.y=f*q+c.h;c.dry={...c.dry,x:c.dry.x*q,z:c.dry.z*q,y:c.dry.y*q};c.asleep=0;c.pn=null;c.shadeAt=null}K=k;SC.scale.setScalar(K);mpAt=null;if(CAM)CAM=null;
 if(K>.6)for(const c of [...list]){if(c===api.car||!X.inHouse(c.p.x,c.p.z,0))continue;const f=c.fwd,l=c.left,[hx,hz]=c.s.half;if([[0,0],[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0]].some(([u,v])=>X.wall(c.p.x+l.x*u*hx+f.x*v*hz,c.p.z+l.z*u*hx+f.z*v*hz,c.p.y-c.h)))drop(c)}   /* full size again: a car that no longer fits the room it was in is put away */
 for(const c of list)pose(c)};
api.indoors=(m=0)=>list.some(c=>c.ready&&X.inHouse(c.p.x,c.p.z,m));
api.clear=()=>{for(const c of [...list])if(c!==api.car&&!c.locked)drop(c)};
let going=0,CAM=null,KK=1,stood=null;   /* stood: where you were when you took a desk toy's controls */
/* what of a car a line of sight meets: the car, and the front door if that's the part */
const RC=new THREE.Raycaster();RC.layers.set(LAYER);
api.look=(o,v,max0)=>{let best=null;const max=max0/K;SC.updateMatrixWorld();for(const c of list){if(!c.ready)continue;const dx=c.p.x-o.x/K,dy=c.p.y-o.y/K,dz=c.p.z-o.z/K,t=dx*v.x+dy*v.y+dz*v.z,R0=c.s.half[1]+1.3;if(dx*dx+dy*dy+dz*dz>(max+R0)**2||t<-R0||Math.hypot(dx-v.x*t,dy-v.y*t,dz-v.z*t)>R0)continue;
  c.root.updateMatrixWorld(true);RC.set(o,v);RC.near=0;RC.far=max0;const h=RC.intersectObject(c.root,true).find(h=>h.object.isMesh);if(!h||(best&&h.distance>=best.d))continue;
  let d=null;for(let k=h.object;k&&k!==c.root;k=k.parent){d=c.doors.find(q=>q.m===k);if(d)break}best={car:c,d:h.distance,panel:d||null}}return best};
api.door=(c,d)=>door(c,d.left,d.want?0:1);
function enter(c=(X.aim()||{}).car){if(c&&c.locked){tip('It is waiting for you to line up beside it',2.5);return true}if(!c&&!going&&X.ride)return X.ride();if(!c||going)return false;going=1;const top=!!c.s.mini,far=desk(),d=far||top?false:door(c,true,1);stood=far?{x:me.x,y:me.y,z:me.z,yaw:me.yaw,pitch:me.pitch}:null;need('start');setTimeout(()=>{going=0;if(!list.includes(c))return;api.car=c;api.on=true;c.engine=true;c.asleep=0;c.lights=c.lights||U.night.value>.35;CAM=null;if(!top){sound('start',.55);PAD.rumble(.25,.45,260)}if(!far&&!top)door(c,true,0);if(top&&X.perch){c.mount={t:0,world:V(me.x,me.y,me.z),cam:cam.position.clone(),look:V(0,0,-1).applyQuaternion(cam.quaternion)};if(side>1)side=0;X.perch(true)}hud.style.display=top?'none':'block';tip(top?(PAD.used==='pad'?'RT goes, LT brakes, '+(c.kind<3?'A boosts, ':'')+'B handbrake, d-pad left his eyes, Y hops off':'W goes, S brakes, '+(c.kind<3?'Shift boosts, ':'')+'Space handbrake, X his eyes, Enter hops off'):'',top?4:0)},d?420:0);return true}
function leave(){const c=api.car;if(!c||going||c.mount)return;const far=desk();
 if(c.s.mini){   /* off the roof, with the speed you had */
  me.x=c.p.x*K;me.z=c.p.z*K;me.y=(c.p.y-c.h+c.s.top)*K+.01;api.hop=[c.v.x*K,c.v.z*K];api.on=false;api.car=null;c.engine=false;c.in={gas:0,brake:0,steer:0,hand:false};if(X.perch)X.perch(false);sound('stop',.3);engineSound(null);hud.style.display='none';me.pitch=-.05;cam.fov=62;cam.updateProjectionMatrix();return}if(!far&&c.v.length()>7){tip('Slow down to get out',1.5);return}going=1;if(!far)door(c,true,1);setTimeout(()=>{going=0;const l=c.left,f=c.fwd;
  for(const [a,b] of [[1,.1],[-1,.1],[1,-.7],[0,-1.4],[0,1.4]]){const k=c.s.half[0]+.55,x=c.p.x+l.x*a*k+f.x*b*(a?1:c.s.half[1]),z=c.p.z+l.z*a*k+f.z*b*(a?1:c.s.half[1]);me.x=x*K;me.z=z*K;if(!X.wall(x,z,c.p.y-c.h)&&!list.some(o=>o!==c&&Math.hypot(o.p.x-x,o.p.z-z)<1.2))break}
  me.y=ground(me.x/K,me.z/K,c.p.y-c.h+.5)*K;me.yaw=c.yaw+Math.PI;me.pitch=-.05;if(far&&stood)Object.assign(me,stood);stood=null;api.on=false;api.car=null;c.engine=false;c.in={gas:0,brake:0,steer:0,hand:false};sound('stop',.45);engineSound(null);hud.style.display='none';if(!far)setTimeout(()=>door(c,true,0),650);cam.fov=62;cam.updateProjectionMatrix()},far?0:380)}
/* for the mirror (mirror.js): how big this car is in the room, how high it is at a spot along it, and whether you are looking at it from the side */
api.mount=c=>({k:K*c.z});api.height=(c,z)=>shape(c).at(z+0,0);api.sideView=()=>side===2;api.eyes=()=>!!(api.car&&api.car.s.mini&&inside(api.car));api.leave=leave;api.enter=enter;api.dress=dress;api.tip=(t,hold)=>tip(t,hold);
const tipE=document.createElement('div');tipE.style.cssText='position:fixed;left:50%;bottom:9%;transform:translateX(-50%);padding:6px 14px;background:rgba(0,0,0,.6);color:#f4f2ec;font:16px Unitblock,monospace;opacity:0;transition:opacity .25s;pointer-events:none;z-index:6;white-space:nowrap';document.body.appendChild(tipE);
let tipT=0,tipS='';function tip(t,hold=0){if(tipT>0&&!hold&&t)return;if(hold)tipT=hold;if(t!==tipS){tipS=t;if(t)tipE.textContent=t}tipE.style.opacity=t?1:0}

/* ---------------------------------------------------------------- keys, pad, touch */
const typing=()=>document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);let side=0,look0=null,orbit=0,orbP=0,orbT=0;
addEventListener('keydown',e=>{if(!X.playing()||typing()||X.busy&&X.busy()&&e.code!=='KeyC'&&e.code!=='F2')return;const k=e.code,eat=()=>{e.preventDefault();e.stopImmediatePropagation()};
 if((k==='KeyC'||k==='F2')&&!e.repeat){eat();api.openMenu&&api.openMenu();return}
 if(k==='Enter'&&!e.repeat){if(api.on){eat();leave()}else if(enter())eat();return}
 if(!api.on)return;
 const c=api.car;if(k==='KeyL'){eat();if(!e.repeat)c.lights=!c.lights}else if(k==='KeyH'){eat();if(!e.repeat)sound('horn',.6)}else if(k==='KeyR'){eat();if(!e.repeat)right(c)}else if(k==='KeyX'){eat();if(!e.repeat){view(c)}}else if(k==='KeyB'){eat();back=true}else if(k==='KeyE'||k==='KeyG'||k==='Space')e.preventDefault()},true);
addEventListener('keyup',e=>{if(e.code==='KeyB')back=false});addEventListener('blur',()=>{back=false});
function right(c){let {x,z}=c.p;if(hgt(x,z)<-.2){x=c.dry.x;z=c.dry.z}c.place(x,z,c.yaw);CAM=null}
/* on the little car: him from behind, or out of his eyes. In a car: behind, the bonnet, the side */
function view(c){side=(side+1)%(c.s.mini?2:3);CAM=null}
let hush=false,padAt=0,back=false,was=[],rsT=0,runOn=false,rumT=0;
/* on foot: left stick walks, right stick looks, A jumps, B ducks (slides at a run, lets go of a ledge), a click of the left stick or holding LB runs, RB or X opens what's in front of you, Y gets in a car,
   d-pad up the flashlight, down the room's lights, left him from outside or out of his eyes, right the cars. In a car: see drive() below */
function pad(dt){const p=PAD.pick();if(!p){if(was.length){was=[];X.TM.f=X.TM.s=0;X.TM.run=X.TM.jump=X.TM.duck=false}return null}
 const b=i=>PAD.btn(p,i),now=p.buttons.map(x=>x.pressed||x.value>.5),hit=i=>now[i]&&!was[i],[lx,ly]=PAD.stick(p,0),[rx,ry]=PAD.stick(p,1),K=PAD.prefs,t=performance.now();if(t-padAt>250)hush=true;padAt=t;if(hush&&!now[0]&&!now[1])hush=false;   /* back from the menu: the A that closed it is not a jump */
 if(X.busy&&X.busy()){was=now;X.TM.f=X.TM.s=0;X.TM.run=X.TM.jump=X.TM.duck=false;hush=true;return null}   /* on the skateboard: every button is a foot */
 if(hit(15))api.openMenu&&api.openMenu();
 if(api.on){const c=api.car;if(hit(3))leave();if(hit(12))c.lights=!c.lights;if(hit(13))right(c);if(hit(14))view(c);if(hit(10))sound('horn',.6);X.TM.f=X.TM.s=0;X.TM.jump=X.TM.duck=false;runOn=false}
 else if(X.playing()){if(hit(3))enter();if(hit(5)||hit(2))X.use();if(hit(12))X.act.flash();if(hit(13))X.act.lamp();if(hit(14))X.act.view();
  X.TM.f=-ly;X.TM.s=lx;const m=Math.hypot(lx,ly);if(hit(10))runOn=!runOn;if(m<.2)runOn=false;X.TM.run=(now[4]||runOn)&&m>.2;X.TM.jump=now[0]&&!hush;X.TM.duck=now[1]&&!hush;
  const q=Math.hypot(rx,ry),k=q>0?Math.pow(q,1.7)/q:0;me.yaw-=rx*k*2.9*K.look*dt;me.pitch=cl(me.pitch-ry*k*2.0*K.look*(K.invert?-1:1)*dt,-1.3,1.2)}
 /* right stick down: a tap throws the drift, a hold is the handbrake */
 const rd=(p.axes[3]||0)>.6&&Math.abs(p.axes[2]||0)<.5;let tap=false;if(rd)rsT+=dt;else{tap=rsT>0&&rsT<.3;rsT=0}
 was=now;return {tap,back:api.on&&now[4],gas:PAD.dz(b(7),.04),brake:PAD.dz(b(6),.04),steer:PAD.dz(p.axes[0]||0,.08),hand:now[0]||rsT>.15,a:now[0],b:now[1]||rsT>.15,lx:rx,ly:Math.min(0,ry)}}
/* what the car is doing, in your hands */
function feel(c,dt){rumT-=dt;const landed=c.contacts>2&&c._air>.25;if(landed)PAD.rumble(Math.min(1,c._air*1.1),.4,200);c._air=c.air;if(rumT>0)return;rumT=.11;
 const s=c.burn||c.smoke||(c.hook&&c.hook.k==='loose')?.5:c.drift?.32:c.skid>3?Math.min(.35,c.skid*.04):0,g=c.contacts&&!c.wh[2].hard?Math.min(.10,c.v.length()*.0035):0;if(s+g>.03)PAD.rumble(s*.35,Math.max(s,g),130)}
let tch=null,tapAt=null;
function touch(){const t=[...X.TP.values()];if(!t.length){tch=null;return null}if(!tch)tch={x:t[0].x,y:t[0].y};const u=Math.min(innerWidth,innerHeight)*.24,x=(t[0].x-tch.x)/u,y=(tch.y-t[0].y)/u;return {steer:cl(x,-1,1),gas:cl(y*1.3,0,1),brake:cl(-y*1.3,0,1),hand:t.length>1}}
/* touch: tap a car to get in; drag up to go, down to brake, sideways to steer */
R.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')tapAt={x:e.clientX,y:e.clientY,t:performance.now()}});
addEventListener('pointerup',e=>{if(e.pointerType!=='touch'||!tapAt||api.on||!X.playing())return;if(performance.now()-tapAt.t<260&&Math.hypot(e.clientX-tapAt.x,e.clientY-tapAt.y)<12)X.tap(e.clientX,e.clientY)});

/* ---------------------------------------------------------------- the frame */
let acc=0,stk=0,hudT=0,tk=0;
api.sim=(c,sec,f)=>{for(let i=0;i<sec*240;i++){if(i%4===0){f&&f(i/240);c.moves(1/60)}c.step(1/240)}};   /* run one car with nothing drawn (for tests) */
api.tick=(dt,T)=>{light();const P=pad(dt),c=api.car;if(tipT>0)tipT-=dt;
 if(api.on&&c){const K=k=>keys[k]?1:0,t=touch(),ks=K('KeyD')+K('ArrowRight')-K('KeyA')-K('ArrowLeft'),I=c.in;I.gas=Math.max(K('KeyW'),K('ArrowUp'),P?P.gas:0,t?t.gas:0);I.brake=Math.max(K('KeyS'),K('ArrowDown'),P?P.brake:0,t?t.brake:0);
  let s=cl(ks,-1,1);if(!s&&P)s=P.steer;if(!s&&t)s=t.steer;stk+=cl(s-stk,-dt*(toy()?11:5),dt*(toy()?11:5));I.steer=P&&P.steer?P.steer:stk;I.hand=!!(K('Space')||(P&&(c.rc?P.b:P.hand))||(t&&t.hand));I.boost=!!(c.rc&&(K('ShiftLeft')||K('ShiftRight')||P&&P.a));if(P&&P.tap)I.tap=true;if(going)I.gas=0;if(c.mount)Object.assign(I,{gas:0,brake:0,steer:0,hand:true,boost:false});c.asleep=0;
  if(c.wet>2){c.place(c.dry.x,c.dry.z,c.dry.yaw,c.dry.y+.5);CAM=null}else if(c.contacts===4&&hgt(c.p.x,c.p.z)>.5&&Math.hypot(c.p.x-c.dry.x,c.p.z-c.dry.z)>12)c.dry={x:c.p.x,z:c.p.z,yaw:c.yaw,y:c.p.y-c.h};
  if(c.up.y<.35&&c.v.length()<2)tip((PAD.used==='pad'?'D-pad down':'R')+': back on its wheels');else if(tipT<=0)tip('')}
 acc=Math.min(acc+dt,.1);const h=1/240;while(acc>=h){acc-=h;if(tk++%4===0)for(const k of list)if(k.asleep<1&&k.ready)k.moves(1/60);for(const k of list)if(k.asleep<1&&k.ready)k.step(h);if(tk%4===0)for(const k of list)if(k.asleep<1&&k.ready)k.solid()}
 for(const k of list){if(!k.ready)continue;if(k!==c&&k.asleep<1){k.asleep=k.v.lengthSq()+k.w.lengthSq()<.01&&k.contacts>2?k.asleep+dt:0;if(k.asleep>=1){k.v.set(0,0,0);k.w.set(0,0,0)}}
  swing(k,dt);hazards(k,dt);if(k.asleep<1||k===c||k.lights!==k._l){k._l=k.lights;pose(k)}k.hit*=Math.exp(-dt*6)}
 if(api.on&&c){me.x=c.p.x*K;me.z=c.p.z*K;me.y=(c.p.y-c.h)*K;if(c.s.mini&&X.rider)rideTop(c,dt);camera(c,dt,P);engineSound(c);feel(c,dt);hudT-=dt;if(hudT<=0){hudT=.05;drawHud(c)}}
 else{look0=null;if(tipT<=0)tip('')}};
/* the shape of a car from above, measured once from the drawn body: how high it is every 5 cm of its length, down the middle and to each side, and where the front edge of its roof is. Metres at full size, in the car's own frame */
function shape(c){if(c.shape)return c.shape;const [hx,hz]=c.of.half,n=Math.ceil(hz*2/.05)+1,rows=[0,.3,.55].map(q=>q*hx),H=rows.map(()=>new Float32Array(n)),ray=new THREE.Raycaster(),m=[];ray.layers.set(LAYER);c.root.updateMatrixWorld(true);c.body.traverse(o=>{if(o.isMesh&&!(c.haz&&c.haz.some(g=>g===o.parent)))m.push(o)});
 const inv=c.body.matrixWorld.clone(),dn=V(0,-1,0).transformDirection(inv),w=V();rows.forEach((x,k)=>{for(let i=0;i<n;i++){w.set(x,c.of.top+1,-hz+i*.05).applyMatrix4(inv);ray.set(w,dn);const h=ray.intersectObjects(m,false)[0];H[k][i]=h?c.of.top+1-h.distance/(K*c.z):i?H[k][i-1]:c.of.top*.6}});
 let top=0;for(const v of H[0])top=Math.max(top,v);let e=n-1;while(e>0&&H[0][e]<top-.09)e--;let a=e;while(a>0&&H[0][a]>=top-.09)a--;
 const at=(f,l)=>{const i=cl((f+hz)/.05,0,n-1),i0=Math.floor(i),i1=Math.min(n-1,i0+1),t=i-i0,q=Math.abs(l)/hx,k=q<.3?q/.3:1+(q-.3)/.25,k0=Math.min(2,Math.floor(k)),k1=Math.min(2,k0+1),u=Math.min(1,k-k0),g=j=>H[j][i0]*(1-t)+H[j][i1]*t;return g(k0)*(1-u)+g(k1)*u};
 return c.shape={at,edge:-hz+e*.05,tail:-hz+a*.05,top}}
/* the skater, belly down on the roof: he is carried by the body as it is drawn, so he leans and dips with it. What he feels up there is in g */
const RT={q:new THREE.Quaternion(),b:new THREE.Quaternion(),p:new THREE.Vector3()};
const inside=c=>side===1&&!(c.mount&&c.mount.t<c.mount.end*.8);
function rideTop(c,dt){const f=c.fwd,yaw=Math.atan2(f.x,f.z),g=gees(c),q=c.z,s=shape(c);c.body.updateWorldMatrix(true,false);c.body.getWorldPosition(RT.p);c.body.getWorldQuaternion(RT.b);RT.q.copy(RT.b).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),-yaw));
 /* a long flat roof (a van) is held where he can still see over the front of it, a small one where it ends */
 const m=c.mount;if(m&&m.world){const a=m.world.clone().sub(RT.p).divideScalar(K).applyQuaternion(RT.b.clone().invert());m.from=[a.z,a.x,a.y];m.world=null}
 if(m){const was=m.t;m.t+=dt;if(m.end){if(was<m.hit&&m.t>=m.hit){thud(.16);PAD.rumble(.35,.4,120);if(c.rc)for(let i=0;i<4;i++)c.rc.sw.v[i]+=46;sound('start',.55)}if(m.t>=m.end)c.mount=null}}
 X.rider(dt,{x:RT.p.x,y:RT.p.y,z:RT.p.z,yaw,tilt:RT.q,v:c.v.dot(f),lat:c.contacts>1?-c.acc.dot(c.left)/g:0,acc:c.contacts>1?c.acc.dot(f)/g:0,air:c.air>.05,brake:c.in.brake,steer:c.in.steer,
  top:(a,b)=>s.at(a/q,b/q)*q,edge:s.edge*q,tail:s.tail*q,back:-c.of.half[1]*q,half:[c.of.half[0]*q,c.of.half[1]*q],mount:m,inside:inside(c),hide:!!m&&m.t<.2&&!X.act.out()})   /* hide: the view is still inside his own head */}
/* the chase camera. The way it moves is Ironclad's (cars.rs), written new with this game's own numbers: picture a stick off the back of the car with the camera
   hanging from its tip on an elastic rope. The stick follows where the car points; the rope feels what you'd feel sitting in it. Speeding up lets it trail,
   braking swings it in toward the car, a corner swings it to the outside, a landing presses it down, and it always comes to rest without swinging about.
   It looks at a spot ahead of the car, so the view turns and tips with the swing by itself. X or d-pad left: the bonnet, then the side. B or LB: look behind */
const ROPE={HZ:[.95,.85,1.15],DAMP:[1,.95,.6],PER_G:[.42,.55,.06],MOST:[1.3,1.3,.45],POWER:.55,FEEL:1.6,G:1.5,            /* along, sideways, up: how quick, how damped, metres a g holds it out, the furthest */
 HEAD:3.4,LAG:.085,LAG_MOST:.17,LAG_HZ:.6,LAG_DAMP:.65,AHEAD:3.6,DROP:.35,ROLL:.05,ROLL_MOST:.045,TURN:3.6,SHAKE:.0032};
const rope=(c,y)=>({y,h:c.p.y,d:0,o:[0,0,0],v:[0,0,0],feed:[0,0,0],feel:0,lag:0,lagV:0,rev:0,revV:0,back:0,rpm:c.rpm||800,ph:[0,0,0],was:c.v.clone(),at:c.p.clone()});
function camera(c,dt,P){const s=c.s,f=c.fwd,sp=c.v.length(),vf=c.v.dot(f),h=Math.min(dt,.05);if(h<=0)return;
 if(look0){let d=me.yaw-look0.y;if(Math.abs(d)<1&&(d||me.pitch!==look0.p)&&!X.TP.size){orbit+=d;orbP=cl(orbP+(me.pitch-look0.p),-.5,.6);orbT=1.2}}
 if(P&&(P.lx||P.ly<-.15)){orbit+=(-P.lx*2.4-orbit)*Math.min(1,dt*6);orbT=.25}orbT-=dt;if(orbT<0){orbit*=Math.exp(-dt*3);orbP*=Math.exp(-dt*3)}
 const head=Math.atan2(f.x,f.z),go=vf>3?Math.atan2(c.v.x,c.v.z):head,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),k=q=>1-Math.exp(-dt*q),behind=back||P&&P.back,road=c.contacts>1;
 if(!CAM||CAM.at.distanceTo(c.p)>6)CAM=rope(c,side===2?head+Math.PI/2:head);const C=CAM;C.at.copy(c.p);
 /* what you'd feel in the seat, in g, smoothed so a gear change or a seam doesn't kick it; in the air there is nothing to feel */
 const goal=side===2?head+Math.PI/2:head+wrap(go-head)*.5;if(road||side===2)C.y+=wrap(goal-C.y)*k(ROPE.HEAD+sp*.06);
 C.back=vf<-1.5&&side===0?C.back+dt:vf>-.3?0:C.back;C.revV+=(ROPE.TURN**2*((C.back>.5?1:0)-C.rev)-2*ROPE.TURN*C.revV)*h;C.rev+=C.revV*h;   /* backing up for more than a moment: it swings round to look where you're going */
 const y0=C.y+C.lag+Math.PI*C.rev,ax=[Math.sin(y0),Math.cos(y0)],G=gees(c)*h;
 const a=[c.v.x-C.was.x,c.v.y-C.was.y,c.v.z-C.was.z].map(v=>v/G);C.was.copy(c.v);C.feel+=((road?1:0)-C.feel)*k(9);
 const g=[a[0]*ax[0]+a[2]*ax[1],-a[0]*ax[1]+a[2]*ax[0],a[1]].map(v=>cl(v,-ROPE.G,ROPE.G)*C.feel);for(let i=0;i<3;i++)C.feed[i]+=(g[i]-C.feed[i])*k(TWO*ROPE.FEEL);
 /* the stick trails the car a little into a turn, and catches up as the turn lets go */
 const want=road&&side!==2?cl(-c.w.y*ROPE.LAG*cl(sp/8,0,1),-ROPE.LAG_MOST,ROPE.LAG_MOST):0,wl=TWO*ROPE.LAG_HZ;C.lagV+=(wl*wl*(want-C.lag)-2*ROPE.LAG_DAMP*wl*C.lagV)*h;C.lag+=C.lagV*h;
 if(c.hit>2&&!(C.hit>2))C.v[1]+=(c._ram||(Math.random()<.5?-1:1))*Math.min(2.2,c.hit*.22);C.hit=c.hit;
 for(let n=0;n<4;n++)for(let i=0;i<3;i++){const w=TWO*ROPE.HZ[i],hang=-ROPE.PER_G[i]*C.feed[i]*(i===0&&C.feed[0]>0?ROPE.POWER*(1-.6*Math.min(1,Math.abs(C.feed[1]))):1),edge=cl((Math.abs(C.o[i])/ROPE.MOST[i]-.7)/.3,0,1);
  C.v[i]+=(w*w*(hang-C.o[i])-(2*ROPE.DAMP[i]*w+12*edge)*C.v[i])*h/4;C.o[i]=cl(C.o[i]+C.v[i]*h/4,-ROPE.MOST[i],ROPE.MOST[i])}
 C.h+=c.v.y*h*(road?1:.85);C.h+=(c.p.y-C.h)*k(road?5:9);C.h=cl(C.h,c.p.y-1.2,c.p.y+.8);C.d+=(cl(sp/45,0,1)-C.d)*k(2);
 let eye,at,roll=0;
 if(c.s.mini&&inside(c)&&X.eye&&X.eye()){   /* out of his eyes: level with the road as far as a neck can manage, turned a little into a corner */
  /* the mirror's own mount: bolted to the body, looking level with the car and not with its sway, and rising as it dives or leans */
  const y=head+(behind?Math.PI:orbit-X.look()*.35);eye=X.eye().divideScalar(K).addScaledVector(c.up,rise(c.sw)*c.z);at=eye.clone().add(V(Math.sin(y),(behind?-.12:f.y-.34)+orbP,Math.cos(y)).multiplyScalar(10));roll=0}
 else if(side===1&&!c.s.mini||behind&&side!==2&&!c.s.mini){const y=head+(behind?Math.PI:orbit);eye=c.p.clone().addScaledVector(f,s.half[1]*(behind?-.98:.28)).addScaledVector(c.up,(behind?s.top*.72:s.top+.06)-c.h);at=eye.clone().add(V(Math.sin(y),(behind?-f.y-.05:f.y)+orbP,Math.cos(y)).multiplyScalar(10))}
 else{const y=C.y+C.lag+Math.PI*(behind&&c.s.mini?1:C.rev)+orbit,sn=Math.sin(y),cs=Math.cos(y),up_=s.mini?.3:0,D0=s.half[1]+3.5+C.d*.9-C.o[0],H=1.15+s.top*.42-orbP*3+C.o[2]+up_*.75;const ctr=V(c.p.x,C.h+s.top*.42+up_,c.p.z),off=side===2?0:C.o[1],put=u=>[ctr.x-sn*D0*u-cs*off*u,ctr.z-cs*D0*u+sn*off*u];let q=1;
  for(let i=1;i<=8;i++){const u=i/8,[x,z]=put(u);if(K>.6?X.wall(x,z,C.h+.2)&&i>4:X.eyeWall(x,z,C.h+H*u)){q=Math.max(.2,(i-1)/8);break}}q=KK=q<KK?KK+(q-KK)*Math.min(1,dt*18):KK+(q-KK)*Math.min(1,dt*3);
  const [x,z]=put(q);eye=V(x,C.h+H,z);eye.y=Math.max(eye.y,hgt(eye.x,eye.z)+.7);at=ctr.add(V(sn*ROPE.AHEAD,-ROPE.DROP*C.d,cs*ROPE.AHEAD));roll=side===2?0:cl(C.o[1]*ROPE.ROLL,-ROPE.ROLL_MOST,ROPE.ROLL_MOST)}
 /* the engine, through the mount: finer and faster as it revs */
 C.rpm+=((c.rpm||800)-C.rpm)*k(5);const rev=cl(C.rpm/(s.red||5000),0,1),amp=ROPE.SHAKE*rev*rev*(road?1:.3)*(side===1?1.5:1);[7,9.7,6.1].forEach((z,i)=>{C.ph[i]=(C.ph[i]+TWO*z*(.5+rev)*h)%TWO});
 C.shake=[amp*Math.sin(C.ph[0]),amp*.6*Math.sin(C.ph[1]),amp*.8*Math.sin(C.ph[2])+roll];
 if(c.hit>1){const q=Math.min(.08,c.hit*.008);eye.x+=(Math.random()-.5)*q;eye.y+=(Math.random()-.5)*q}
 const d=at.sub(eye).normalize();eye.multiplyScalar(K);if(c.mount&&c.mount.cam){const m=c.mount,k=ss(cl(m.t/((m.end||1)*.75),0,1));eye.lerp(m.cam,1-k);d.lerp(m.look,1-k).normalize()}cam.position.copy(eye);me.yaw=Math.atan2(-d.x,-d.z);me.pitch=Math.asin(d.y);look0={y:me.yaw,p:me.pitch}}
const TWO=Math.PI*2;
/* after the camcorder has had its say: a wider view with speed, and the headlamps (the game's one torch beam, moved to the nose) */
api.after=()=>{const c=api.car;if(!api.on||!c)return;cam.fov=(api.eyes()?74:62)+10*(CAM?CAM.d:0);cam.updateProjectionMatrix();if(CAM&&CAM.shake){cam.rotation.x+=CAM.shake[0];cam.rotation.y+=CAM.shake[1];cam.rotation.z+=CAM.shake[2]}if(side===1&&c.s.mini)cam.rotation.z+=Math.asin(cl(-c.left.y,-1,1));else if(side===1)cam.rotation.z+=Math.asin(cl(-c.left.y,-1,1))*.6;
 if(c.lights){const f=c.fwd,p=c.p.clone().addScaledVector(f,s0(c)).addScaledVector(c.up,.25);U.flash.value.set(p.x*K,p.y*K,p.z*K,3.2*Math.max(.25,U.night.value));U.flashDir.value.copy(f).addScaledVector(c.up,-.1).normalize()}};
const s0=c=>-1.2;

/* ---------------------------------------------------------------- the dash: her GPS box, and the speed / revs / gear column */
const hud=document.createElement('canvas'),HW=272,HH=208,hr=Math.min(2,(devicePixelRatio||1)*1.25);hud.width=HW*hr;hud.height=HH*hr;hud.style.cssText=`position:fixed;left:14px;bottom:14px;width:${HW}px;height:${HH}px;max-width:62vw;height:auto;display:none;pointer-events:none;z-index:5`;document.body.appendChild(hud);
const g=hud.getContext('2d'),FONT='Coustard,Georgia,serif';{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Coustard:wght@400;900&display=swap';document.head.appendChild(l)}
const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
function steel(x,y,w,h){const k=g.createLinearGradient(0,y,0,y+h);k.addColorStop(0,'#6d7078');k.addColorStop(.08,'#4a4c52');k.addColorStop(1,'#2e3035');rr(x,y,w,h,6);g.fillStyle=k;g.fill();g.lineWidth=1;g.strokeStyle='#17171a';g.stroke()}
function win(x,y,w,h){rr(x,y,w,h,3);g.fillStyle='#a8abb2';g.fill();rr(x+2,y+2,w-4,h-4,2);g.fillStyle='#050506';g.fill()}
/* the map picture: heights, water, woods and 10 m contours round you, redrawn as you travel */
const MP=document.createElement('canvas'),MN=200,MM=4;MP.width=MP.height=MN;let mpAt=null;
function mapPic(x,z){if(mpAt&&Math.hypot(mpAt.x-x,mpAt.z-z)<90)return;mpAt={x,z};const c=MP.getContext('2d'),d=c.createImageData(MN,MN),H=new Float32Array((MN+1)*(MN+1));for(let j=0;j<=MN;j++)for(let i=0;i<=MN;i++)H[j*(MN+1)+i]=hgt(x+(i-MN/2)*MM,z+(j-MN/2)*MM);
 for(let j=0;j<MN;j++)for(let i=0;i<MN;i++){const h=H[j*(MN+1)+i],hx=H[j*(MN+1)+i+1],hz=H[(j+1)*(MN+1)+i],k=(j*MN+i)*4,wx=x+(i-MN/2)*MM,wz=z+(j-MN/2)*MM;let r,gg,b;
  if(h<0){r=26;gg=52;b=68}else{const cv=X.coverAt(wx,wz),wood=/conifer|mixed|broadleaf|riparian/.test(cv),sh=cl(1+(h-hx+h-hz)*.09,.6,1.5);[r,gg,b]=wood?[20,38,22]:[34,43,40];r*=sh;gg*=sh;b*=sh;if(Math.floor(h/10)!==Math.floor(hx/10)||Math.floor(h/10)!==Math.floor(hz/10)){r+=34;gg+=42;b+=36}
   if(Math.abs(wx*K)<100&&Math.abs(wz*K)<100){const p=X.pathAt(wx,wz);if(p[1]>.2||p[0]>.2){r=209;gg=189;b=120}}}
  d.data[k]=r;d.data[k+1]=gg;d.data[k+2]=b;d.data[k+3]=255}c.putImageData(d,0,0);
 c.fillStyle='#d8c98a';for(const h of X.HOUSES){const M=MM*K,px=(h.x/K-x)/MM+MN/2,pz=(h.z/K-z)/MM+MN/2;if(px<-40||pz<-40||px>MN+40||pz>MN+40)continue;c.save();c.translate(px,pz);c.rotate(-h.rot);c.fillRect(h.lo[0]/M,h.lo[1]/M,(h.hi[0]-h.lo[0])/M,(h.hi[1]-h.lo[1])/M);c.restore()}}
let gearY=1;
function drawHud(c){const kmh=c.v.length()*3.6,mph=kmh/1.609,s=c.s,yaw=c.yaw;mapPic(c.p.x,c.p.z);g.setTransform(hr,0,0,hr,0,0);g.clearRect(0,0,HW,HH);g.textAlign='center';g.textBaseline='middle';
 steel(1,1,206,204);
 /* compass: a flat disc seen from the front */
 win(12,8,182,26);g.save();g.beginPath();g.rect(14,10,178,22);g.clip();for(let a=0;a<360;a+=15){let d=((a*D-(Math.PI-yaw)+Math.PI*5)%(Math.PI*2))-Math.PI;if(Math.abs(d)>1.45)continue;const x=103+Math.sin(d)*88,o=Math.cos(d);g.globalAlpha=o;const n={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'}[a];if(n){g.fillStyle=n==='N'?'#ff732e':'#ebebe0';g.font=`${n.length>1?10:13}px ${FONT}`;g.fillText(n,x,21)}else{g.fillStyle='#ebebe0';g.fillRect(x-.5,18,1,7)}}g.globalAlpha=1;g.restore();g.fillStyle='#ff732e';g.beginPath();g.moveTo(99,8);g.lineTo(107,8);g.lineTo(103,14);g.fill();
 /* the map: heading up */
 win(12,38,182,132);g.save();rr(14,40,178,128,2);g.clip();g.fillStyle='#0d1214';g.fillRect(14,40,178,128);g.translate(103,122);g.rotate(yaw-Math.PI);const z=1.55;g.scale(z,z);g.imageSmoothingEnabled=true;g.drawImage(MP,(mpAt.x-c.p.x)/MM-MN/2,(mpAt.z-c.p.z)/MM-MN/2);
 g.fillStyle='#8fd0ff';for(const o of list)if(o!==c){g.beginPath();g.arc((o.p.x-c.p.x)/MM,(o.p.z-c.p.z)/MM,1.8,0,7);g.fill()}g.restore();
 g.fillStyle='#ff732e';g.strokeStyle='#120a06';g.lineWidth=1.5;g.beginPath();g.moveTo(103,113);g.lineTo(109.5,129);g.lineTo(103,125);g.lineTo(96.5,129);g.closePath();g.fill();g.stroke();
 /* the trip meter, in miles and tenths */
 const od=(Math.floor(c.odo/160.934)%10000).toString().padStart(4,'0');for(let i=0;i<4;i++){win(68+i*18,175,17,23);g.fillStyle=i===3?'#e9e2cf':'#050506';if(i===3)g.fillRect(70+i*18,177,13,19);g.fillStyle=i===3?'#b3261b':'#ebebe0';g.font=`14px ${FONT}`;g.fillText(od[i],76.5+i*18,187.5)}
 /* the column: speed on top, revs down the left, gear at the foot */
 const x=205;g.beginPath();g.moveTo(x,1);g.lineTo(x+60,1);g.quadraticCurveTo(x+66,1,x+66,7);g.lineTo(x+66,60);g.lineTo(x+52,176);g.lineTo(x+52,199);g.quadraticCurveTo(x+52,205,x+46,205);g.lineTo(x,205);g.closePath();const k=g.createLinearGradient(0,0,0,205);k.addColorStop(0,'#6d7078');k.addColorStop(.08,'#4a4c52');k.addColorStop(1,'#2e3035');g.fillStyle=k;g.fill();g.strokeStyle='#17171a';g.lineWidth=1;g.stroke();
 win(x+3,5,60,42);g.fillStyle='#ebebe0';g.font=`900 25px ${FONT}`;g.fillText(Math.round(mph).toString(),x+33,24);g.fillStyle='#a5a598';g.font=`7px ${FONT}`;g.fillText('MPH',x+33,41);
 win(x+3,52,24,150);const y0=196,y1=58,f=cl(c.rpm/s.red,0,1.02),seg=23;for(let i=0;i<seg;i++){const u=(i+.5)/seg,on=u<=f,hot=u>.86;g.fillStyle=on?(hot?'#f22e1f':'#ffd980'):(hot?'#3a100c':'#26241c');g.fillRect(x+7,y0-(i+1)*(y0-y1)/seg+1,16,(y0-y1)/seg-2)}
 g.beginPath();g.moveTo(x+30,52);g.lineTo(x+62,52);g.lineTo(x+48.5,168);g.lineTo(x+30,168);g.closePath();g.fillStyle='#a8abb2';g.fill();g.beginPath();g.moveTo(x+32,54);g.lineTo(x+59.6,54);g.lineTo(x+46.6,166);g.lineTo(x+32,166);g.closePath();g.fillStyle='#050506';g.fill();
 /* the boost: 12 bars of 2 psi, cool at the short end, hot at the tall one */
 const psi=c.spool*24*cl(((c.s.boost||1.15)-1)/.3,.25,1);g.save();g.clip();for(let i=0;i<12;i++){const y=158-i*9,on=psi>i*2+.6,t=i/11,q=[.2+.8*t,.85-.45*t,.95-.8*t].map(v=>v*255*(on?1:.22)|0);g.fillStyle=`rgb(${q})`;g.fillRect(x+34,y,11+i*1.15,6.5)}g.restore();
 win(x+30,172,20,30);gearY+=(c.gear-gearY)*.45;g.save();g.beginPath();g.rect(x+32,174,16,26);g.clip();g.fillStyle='#ffd980';g.font=`900 18px ${FONT}`;for(let i=0;i<=s.gears.length;i++)g.fillText(i?i:'R',x+40,188+(gearY-i)*24);g.restore();
 /* lamps */
 const L=[['#7fc8ff',c.lights],['#f22e1f',c.in.hand],['#ffb71a',c.skid>3||c.spinning]];L.forEach(([q,on],i)=>{g.beginPath();g.arc(22+i*14,187,4.2,0,7);g.fillStyle=on?q:'#1b1c1f';g.fill();g.strokeStyle='#a8abb2';g.lineWidth=1;g.stroke()})}

/* ---------------------------------------------------------------- your own car, from your own computer: never uploaded, kept in this browser */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('manca-cars',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const put=async v=>{const d=await db();await new Promise((ok,no)=>{const t=d.transaction('files','readwrite');t.objectStore('files').put(v,'mine');t.oncomplete=ok;t.onerror=()=>no(t.error)})};
const get=async()=>{const d=await db();return new Promise(ok=>{const r=d.transaction('files').objectStore('files').get('mine');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})};
const parse=b=>new Promise((ok,no)=>loader.parse(b.slice(0),'',g=>ok(g.scene),no));
async function build(v){const body=await parse(v.body),wheel=v.wheel?await parse(v.wheel):null,box=o=>new THREE.Box3().setFromObject(o),root=new THREE.Group(),B=new THREE.Group();B.name='Body';
 /* which way does it face? toward its headlights if they're named, else along its length */
 body.updateMatrixWorld(true);const b0=box(body),sz=b0.getSize(V()),hl=V();let n=0;body.traverse(m=>{if(m.isMesh&&/head.?l/i.test(m.name+(m.material&&m.material.name||''))){hl.add(box(m).getCenter(V()));n++}});
 let a=sz.x>sz.z?-Math.PI/2:0;if(n){hl.multiplyScalar(1/n).sub(b0.getCenter(V()));a=Math.abs(hl.x)>Math.abs(hl.z)?(hl.x>0?-Math.PI/2:Math.PI/2):(hl.z>0?0:Math.PI)}
 B.rotation.y=a;B.add(body);root.add(B);root.updateMatrixWorld(true);const b=box(B),S=b.getSize(V()),s={...MINE,id:'mine',name:v.name||'Your car'},known=/ironclad_custom/i.test(v.file||'');
 if(!known){const L=S.z;s.half=[S.x/2*.94,L/2*.97];s.top=b.max.y;s.axle=[L*.29,-L*.29];s.track=S.x/2*.82;s.r=cl(S.y*.25,.28,.45);s.head=[S.x*.34,b.min.y+S.y*.42,b.max.z-.05];s.tail=[S.x*.34,b.min.y+S.y*.45,b.min.z+.05]}
 if(wheel){wheel.updateMatrixWorld(true);const w=box(wheel),q=w.getSize(V()),thin=q.x<q.y*.8&&q.x<=q.z?'x':'z',rad=Math.max(q.y,thin==='x'?q.z:q.x)/2;if(!known)s.r=cl(rad,.2,.6);
  for(const f of [0,1])for(const sd of [1,-1]){const h=new THREE.Group();h.name='Wheel_'+(f?'R':'F')+(sd>0?'L':'R');const m=wheel.clone(true);if(thin==='z')m.rotation.y=sd>0?Math.PI/2:-Math.PI/2;else if(sd<0)m.rotation.y=Math.PI;const k=s.r/rad;m.scale.set(1,1,1).multiplyScalar(k);const wide=new THREE.Group();wide.scale.x=f&&known?1.24:1;wide.add(m);h.add(wide);h.position.set((f&&known?.78:s.track+(known?.02:0))*sd,s.r,s.axle[f]);root.add(h)}}
 api.mine={s,model:root}}
api.loadMine=()=>new Promise(ok=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='.glb';i.onchange=async()=>{try{const F=[...i.files],w=F.find(f=>/wheel|tire|tyre|rim/i.test(f.name)),b=F.find(f=>f!==w);if(!b){ok('Pick the car body too');return}
   const v={body:await b.arrayBuffer(),wheel:w?await w.arrayBuffer():null,file:b.name,name:/ironclad_custom/i.test(b.name)?'My muscle car':b.name.replace(/\.glb$/i,'').slice(0,20)};await build(v);put(v).catch(()=>{});ok('')}catch(e){console.warn(e);ok('That file did not open')}};i.oncancel=()=>ok('');i.click()});
get().then(v=>v&&build(v)).catch(()=>{});
return api}
