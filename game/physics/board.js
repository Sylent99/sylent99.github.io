/*
 * Manca: the skateboard, the skater on it, and what the controls mean
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * Shared by the skate practice page (game/vehicle/index.html) and the desk-toy skateboard in the house (game/player/skate.js):
 * a plain script, not a module, because it, controls.js and ride.js all use each other's names. The page loads them as scripts; the house
 * wraps them in one function with its own ground, walls and input.
 */
const store={get(k,d){try{const v=localStorage.getItem('skate.'+k);return v===null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem('skate.'+k,JSON.stringify(v))}catch(_){}}};

/* ---------------------------------------------------------------- tuning */
const FEEL_DEF={push:19,accel:13,coast:.12,grip:8,loose:20,pivot:45,hard:1,turn:3,pop:1.5,grav:11.1,hang:1,hover:.0814,flipT:0.45,seq:0.1,hold:0.14,addWin:.3,nollieWin:.5,trigFull:1,setupWin:.35,spinMax:12.6,stompWin:.15,lipGrace:.15,magnet:1,kick:1.6,ticTac:.35,vertDeg:50,sketchyKeep:.6,buffer:.22,fit:1,bikePower:18,bikeTop:25,bikeHop:6,pump:1.3,wobbleAt:19,grindFric:.6,slideFric:1.5,airSpin:7,popSpin:1.3,primoDrag:2.2,toeSpin:18,pivotSpin:9.5,slideDecel:1.5,manTip:1.6,manPush:1.4,manLimit:.2,popWin:.6,upWin:.9,apexGrace:0.12,pace:1.1,rocket:0.65,rocketT:0.15,levelT:0.3};
const FEEL_UI=[['push','Push speed (m/s)',2,30,.5],['accel','Push strength',1,24,.1],['coast','Rolling loss',0,2.5,.01],['grip','Carve grip (low = slidey)',.4,16,.1],
 ['pivot','Truck pivot angle (35-42 street, 50 longboard, 55+ surfskate)',30,65,1],['loose','Loose trucks: how far the deck leans (degrees)',6,30,1],['hard','Wheel hardness (soft grips, hard slides)',.5,2,.05],['turn','Kickturn, powerslide and air turn rate',.5,4,.1],['pop','Pop height',.6,10,.1],['grav','Gravity (low = airy)',2,24,.1],['hang','Float at the top',0,1.5,.05],
 ['kick','Slow-speed kickturn boost',0,4,.1],['magnet','Grind magnet (assist)',0,3,.1],['ticTac','Tic-tac push (m/s per swing)',0,1,.05],['flipT','Flip time (s)',.2,.9,.01],['seq','Button chain window (s)',.08,.4,.01],['rocket','Rocket angle at the pop (rad)',.2,1.4,.05],['rocketT','Pop snap time (s)',.03,.2,.01],['levelT','Level-out time (s)',.08,1,.01],['slideDecel','Powerslide (old board grip only): how fast it scrubs speed',.2,12,.1],['bikePower','e-BMX: power at the top of the powerband',3,40,.5],['bikeTop','e-BMX: top speed (m/s)',6,45,.5],['bikeHop','e-BMX: bunny hop',1.5,10,.1],['pump','Pumping: speed gained standing up through a transition',0,2,.05],['wobbleAt','Speed wobble starts at (m/s)',4,14,.5],['grindFric','Grinds: how fast they slow you (m/s²)',0,3,.1],['slideFric','Slides: how fast they slow you (m/s²)',0,4,.1],['primoDrag','Primo slide: how fast it scrubs speed',0,8,.2],['toeSpin','Toe spin: start speed (rad/s)',3,36,.5],['pivotSpin','Pivot: how fast it turns (rad/s)',3,18,.5],['manTip','Manual: how tippy',.2,4,.1],['manPush','Manual: trigger strength',.3,4,.1],['manLimit','Manual: how far it can tip (rad)',.08,.4,.01],['sketchyKeep','Sketchy landings: how much speed you keep',0,1,.05],['vertDeg','Vert: faces steeper than this (°) launch you straight up and back in',30,89,1],['trigFull','Trigger pulled past this = pop prep (big / nollie) instead of a manual',.6,1,.01],['buffer','Rapid combos: presses this long before landing carry into the next trick (s)',0,.5,.01],['fit','Rapid combos: tricks always finish before you land (1 = on)',0,1,1],['apexGrace','Flick grace after the top of the jump (s)',0,.4,.01],['pace','How much your pace sets the trick speed',0,2.5,.05],['addWin','Add a flip after a no-comply / fastplant (s)',.1,.6,.01],['nollieWin','Nollie window after letting go of Y (s)',.2,1.2,.05],['hold','Hold for 360 (s)',.08,.4,.01]];
let FEEL=Object.assign({},FEEL_DEF,(()=>{const o=store.get('feel',{});if(!store.get('feelV',0)){delete o.grav;delete o.hang;delete o.pop;delete o.flipT;store.set('feelV',2)}if(store.get('feelV',0)<3){for(const k of ['push','accel','coast','wobbleAt'])delete o[k];store.set('feelV',3)}if(store.get('feelV',0)<4){delete o.loose;store.set('feelV',4)}return o})());   // v2: faster landing replaces old saved air settings
FEEL.hover=.0814;

/* ---------------------------------------------------------------- the board (built here, no imported model) */
function makeBoard(){
 const L=.8,W=.205,KICK=.15,KH=.052,TH=.012;
 const half=L/2,r=W/2,s=new THREE.Shape();
 // top-view outline: straight sides, round nose and tail
 // points every ~1.5 cm so the kicks can bend smoothly (the shape's triangles only have its outline points)
 const pts=[],N=40;
 for(let i=0;i<=N;i++)pts.push(new THREE.Vector2(-half+r+(L-2*r)*i/N,-r));
 for(let i=1;i<24;i++){const a=-Math.PI/2+Math.PI*i/24;pts.push(new THREE.Vector2(half-r+r*Math.cos(a),r*Math.sin(a)))}
 for(let i=0;i<=N;i++)pts.push(new THREE.Vector2(half-r-(L-2*r)*i/N,r));
 for(let i=1;i<24;i++){const a=Math.PI/2+Math.PI*i/24;pts.push(new THREE.Vector2(-half+r+r*Math.cos(a),r*Math.sin(a)))}
 s.setFromPoints(pts);
 const bend=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const k=Math.max(0,Math.abs(x)-(half-KICK))/KICK;
  const lift=KH*k*k*(3-2*k)+.004*(y/r)*(y/r)*(1-k);p.setZ(i,p.getZ(i)+lift)}g.computeVertexNormals();return g};
 const deckG=bend(new THREE.ExtrudeGeometry(s,{depth:TH,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:24,steps:1}));
 // more length segments so the kicks bend smoothly: re-tessellate by subdividing the shape points
 const gripG=bend(new THREE.ShapeGeometry(s,24));gripG.translate(0,0,TH+.0026);
 const grp=new THREE.Group();
 const wood=new THREE.MeshStandardMaterial({color:0xc9a57a,roughness:.7});
 const grip=new THREE.MeshStandardMaterial({color:0x1d1d20,roughness:.95});
 const deck=new THREE.Mesh(deckG,wood),top=new THREE.Mesh(gripG,grip);
 const deckRot=new THREE.Group();deckRot.rotation.x=-Math.PI/2;deckRot.add(deck,top);   // shape x→x, shape y→-z, extrude z→y
 deck.castShadow=top.castShadow=true;grp.add(deckRot);
 // a stripe on the bottom so flips read
 const stripe=new THREE.Mesh(new THREE.PlaneGeometry(.5,.06),new THREE.MeshStandardMaterial({color:0xe8b86a,roughness:.6}));stripe.rotation.x=Math.PI/2;stripe.position.y=-.0025;grp.add(stripe);
 const metal=new THREE.MeshStandardMaterial({color:0xb9bcc2,metalness:.85,roughness:.35}),ure=new THREE.MeshStandardMaterial({color:0xf1ead8,roughness:.55});
 // trucks: the baseplate, kingpin and bushings stay with the deck; the hanger (with its axle and wheels) is its own part,
 // so it can turn about the pivot while the deck leans. Wheels are their own parts so they can spin.
 const bush=new THREE.MeshStandardMaterial({color:0xd8a24a,roughness:.8}),core=new THREE.MeshStandardMaterial({color:0x2b2b30,roughness:.6,metalness:.4});
 const hangers=[],wheels=[];
 for(const sx of [-1,1]){const x=sx*.235;
  const base=new THREE.Mesh(new THREE.BoxGeometry(.07,.01,.056),metal);base.position.set(x,-.007,0);
  const king=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.04,8),metal);king.position.set(x-sx*.012,-.026,0);king.rotation.z=sx*.3;
  const b1=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.009,12),bush);b1.position.set(x-sx*.009,-.02,0);b1.rotation.z=sx*.3;
  const b2=b1.clone();b2.position.set(x-sx*.015,-.036,0);
  grp.add(base,king,b1,b2);
  const h=new THREE.Group();h.position.set(x+sx*.006,-.03,0);grp.add(h);   // the hanger: origin near the pivot
  const neck=new THREE.Mesh(new THREE.BoxGeometry(.03,.026,.032),metal);neck.position.set(0,-.004,0);
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.011,.013,.15,12),metal);bar.rotation.x=Math.PI/2;bar.position.set(sx*.004,-.013,0);
  const axle=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.205,8),metal);axle.rotation.x=Math.PI/2;axle.position.set(sx*.004,-.013,0);
  h.add(neck,bar,axle);hangers.push({g:h,front:sx});
  for(const sz of [-1,1]){const w=new THREE.Group();w.position.set(sx*.004,-.013,sz*.088);h.add(w);
   const tire=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.033,24),ure);tire.rotation.x=Math.PI/2;w.add(tire);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.0345,14),core);hub.rotation.x=Math.PI/2;w.add(hub);
   const mark=new THREE.Mesh(new THREE.BoxGeometry(.014,.005,.0348),core);mark.position.set(.017,0,0);w.add(mark);   // so you can see it spin
   wheels.push(w)}}
 grp.traverse(o=>{if(o.isMesh)o.castShadow=true});
 grp.userData={hangers,wheels};
 return grp}
const board=makeBoard();
/* working trucks: they do the steering (ride.js, truckSteer). You lean the deck (S.lean, + = right), each truck turns under it by tan(steer) = sin(lean)·tan(pivot angle, measured from the deck),
   front one way, back the other, and the board follows the circle those two axles point around: radius = wheelbase / (2·tan(steer)). Here the same lean and steer
   are shown: the deck rolls, each hanger stays level on the ground and its axle turns. In the air the bushings push everything back to centre. */
const TRUCK={WB:.47,get PIVOT(){return FEEL.pivot*Math.PI/180},MAX_LEAN:16*Math.PI/180,WHEEL_R:.027};
const RIG={body:0,tv:1,lean:0,steer:0,spin:0,spinV:0,lastYaw:0};
function rigTrucks(dt){
 const yawRate=dt>0?Math.atan2(Math.sin(S.yaw-RIG.lastYaw),Math.cos(S.yaw-RIG.lastYaw))/dt:0;RIG.lastYaw=S.yaw;
 const speed=S.vel.length();let steer=0,lean=0;
 if(S.trucked&&!S.air){const tv=Math.cos(S.yaw)*S.vel.x-Math.sin(S.yaw)*S.vel.z<-.05?-1:1;RIG.tv=tv;lean=(S.lean+S.leanB)/2*tv;RIG.two=[S.lean,S.leanB].map(l=>Math.atan(Math.sin(l*tv)*Math.tan(TRUCK.PIVOT)));steer=Math.atan(Math.sin(lean)*Math.tan(TRUCK.PIVOT))}   // rolling tail first, the inside of the turn is the board's other side
 else if(!S.air&&!S.revert){steer=Math.atan(TRUCK.WB*-yawRate/(2*Math.max(speed,.6)));   // + = turning right
  lean=Math.atan(Math.tan(steer)/Math.tan(TRUCK.PIVOT));lean=Math.max(-TRUCK.MAX_LEAN,Math.min(TRUCK.MAX_LEAN,lean));
  steer=Math.atan(Math.tan(lean)*Math.tan(TRUCK.PIVOT))}   // what the bushings allow
 const k=Math.min(1,dt*(S.air?6:S.trucked?40:12));RIG.body=BODY_L.roll*RIG.tv;RIG.lean+=(lean-RIG.lean)*k;RIG.steer+=(steer-RIG.steer)*k;
 const bc=Math.cos(board.rotation.y)>=0?1:-1;   // the model may be turned round after a shove-it
 for(const h of board.userData.hangers){const own=S.trucked&&!S.air&&RIG.two?RIG.two[h.front*bc*RIG.tv>0?0:1]:RIG.steer;h.g.rotation.set(-RIG.lean*bc,-h.front*bc*own,0,'XYZ')}   // level on the ground, axle turned
 // wheels: roll at the board's speed on the ground; spin down slowly in the air
 if(!S.air){const fwd=Math.cos(S.yaw)*S.vel.x-Math.sin(S.yaw)*S.vel.z;RIG.spinV=-fwd/TRUCK.WHEEL_R}else RIG.spinV*=Math.exp(-dt*.6);
 RIG.spin+=RIG.spinV*dt*bc;for(const w of board.userData.wheels)w.rotation.z=RIG.spin}
const pivot=new THREE.Group();   // heading + position; the board turns inside it for tricks
const trickRot=new THREE.Group();pivot.add(trickRot);trickRot.add(board);scene.add(pivot);

/* ---------------------------------------------------------------- the skater (a simple original figure; feet follow the trick book)
   Every button is a foot: A = back foot pops the tail · B / X after A = front foot flicks (kick / heel side, the side the board turns to)
   · X / B before A = back foot scoops the tail (backside / frontside) · B B = front foot steps off, back foot scoops (no-comply)
   · X X = back foot plants (fastplant) · Y (nollie) = front foot pops the nose. Legs use two-bone IK onto the deck or their free targets. */
const RIDER={yawOff:0,fakie:false,hipH:.84,bodyAlpha:0,meshes:{}};
(function buildRider(){
 const skin=new THREE.MeshStandardMaterial({color:0xe7c3a5,roughness:.8}),shirt=new THREE.MeshStandardMaterial({color:0xb7c9e8,roughness:.9}),
  pants=new THREE.MeshStandardMaterial({color:0x3a3f52,roughness:.95}),shoe=new THREE.MeshStandardMaterial({color:0xf2ede4,roughness:.8}),
  sole=new THREE.MeshStandardMaterial({color:0x2a2a2e,roughness:.9}),hair=new THREE.MeshStandardMaterial({color:0x3b2a22,roughness:.9});
 const cyl=(r,m)=>{const g=new THREE.CylinderGeometry(r,r*.9,1,12);g.translate(0,.5,0);const o=new THREE.Mesh(g,m);o.castShadow=true;scene.add(o);return o};
 const ball=(r,m)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.castShadow=true;scene.add(o);return o};
 const M=RIDER.meshes;
 for(const side of ['F','B']){M['thigh'+side]=cyl(.062,pants);M['shin'+side]=cyl(.05,pants);M['knee'+side]=ball(.058,pants);
  const f=new THREE.Group();const up=new THREE.Mesh(new THREE.BoxGeometry(.105,.05,.27),shoe);up.position.y=.012;
  const so=new THREE.Mesh(new THREE.BoxGeometry(.11,.018,.28),sole);so.position.y=-.02;f.add(up,so);f.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(f);M['foot'+side]=f;
  M['uarm'+side]=cyl(.042,shirt);M['farm'+side]=cyl(.034,skin);M['hand'+side]=ball(.042,skin)}
 M.pelvis=ball(.12,pants);M.torso=cyl(.13,shirt);M.neck=cyl(.04,skin);M.head=ball(.1,skin);M.hair=ball(.104,hair);
 M.hair.scale.set(1,.75,1)})();
const _q=new THREE.Quaternion(),_up=new THREE.Vector3(0,1,0);
function limb(m,a,b){const d=new THREE.Vector3().subVectors(b,a);const L=d.length();m.position.copy(a);m.scale.set(1,Math.max(L,1e-4),1);m.quaternion.setFromUnitVectors(_up,d.normalize())}
// two-bone IK: hip → knee → ankle, knee bends toward pole
function ik2(h,t,l1,l2,pole){const d=new THREE.Vector3().subVectors(t,h);let L=d.length();L=Math.min(L,l1+l2-1e-3);d.normalize();
 const a=(l1*l1-l2*l2+L*L)/(2*L),hh=Math.sqrt(Math.max(0,l1*l1-a*a));
 const pp=pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();
 const knee=h.clone().addScaledVector(d,a).addScaledVector(pp,hh);const end=h.clone().addScaledVector(d,L);return[knee,end]}
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,clamp01=v=>Math.max(0,Math.min(1,v)),bump=(k,a,b,c,d)=>k<a?0:k<b?ease((k-a)/(b-a)):k<c?1:k<d?1-ease((k-c)/(d-c)):0;
function deckY(x){const half=.4,KICK=.15,KH=.052,k=Math.max(0,Math.abs(x)-(half-KICK))/KICK;return .0146+KH*k*k*(3-2*k)}
const J={};

/* ---------------------------------------------------------------- the skinned rider (models/rider.glb)
   Any rigged humanoid glTF will do: the bones are found by name, so a Mixamo rig (Hips, LeftUpLeg, Spine…) and a
   little hand-made one (Hip, Thigh.Left, Shin.Left…) both drive the same IK. Its bones are aimed at the joints the box
   skater uses every frame (hips, knees, ankles, shoulders, elbows, wrists, chest, head), so every pose and trick
   drives it too. Without the file the box skater stays. */
const SKIN={on:store.get('skater',store.get('michelle',true)),ready:false,root:null,b:{},rest:{}};
const BONE={Hips:['Hips','Hip','Pelvis'],Spine:['Spine','Back'],Spine1:['Spine1'],Spine2:['Spine2'],Neck:['Neck'],Head:['Head'],
 LeftUpLeg:['LeftUpLeg','Thigh.Left','UpperLeg.Left'],RightUpLeg:['RightUpLeg','Thigh.Right','UpperLeg.Right'],
 LeftLeg:['LeftLeg','Shin.Left','Calf.Left'],RightLeg:['RightLeg','Shin.Right','Calf.Right'],
 LeftFoot:['LeftFoot','Foot.Left'],RightFoot:['RightFoot','Foot.Right'],
 LeftToeBase:['LeftToeBase','Toe.Left','LeftToe'],RightToeBase:['RightToeBase','Toe.Right','RightToe'],
 LeftArm:['LeftArm','Upperarm.Left','Arm.Left'],RightArm:['RightArm','Upperarm.Right','Arm.Right'],
 LeftForeArm:['LeftForeArm','Forearm.Left'],RightForeArm:['RightForeArm','Forearm.Right'],
 LeftHand:['LeftHand','Hand.Left'],RightHand:['RightHand','Hand.Right'],
 LeftShoulder:['LeftShoulder','Shoulder.Left'],RightShoulder:['RightShoulder','Shoulder.Right']};
(function loadRider(){if(!THREE.GLTFLoader)return;
 new THREE.GLTFLoader().load('../../assets/models/rider.glb',g=>{const root=g.scene;root.updateMatrixWorld(true);
  /* three.js strips the dots out of node names (Thigh.Left → ThighLeft) and a Mixamo rig prefixes its bones, so the
     names are compared with everything but letters and digits taken out: Thigh.Left, ThighLeft and mixamorig:Thigh.Left
     all land on the same bone */
  const norm=n=>n.toLowerCase().replace(/[^a-z0-9]/g,'');
  /* first person draws your legs and your hands; the head and the chest have the camera inside them, so drawing those
     just fills the screen with the back of your own body */
  const by={};root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.userData.part=((o.material&&o.material.name)||'')}if(o.isBone)by[norm(o.name)]=o});
  for(const n in BONE)for(const a of BONE[n])if(by[norm(a)]){SKIN.b[n]=by[norm(a)];break}
  const b=SKIN.b;if(!b.Hips||!b.LeftUpLeg||!b.LeftLeg||!b.LeftFoot||!b.LeftArm||!b.LeftForeArm)return;
  const P=n=>b[n].getWorldPosition(new THREE.Vector3());
  // size it so its legs match the IK legs (0.88 m hip to ankle)
  const leg=P('LeftUpLeg').distanceTo(P('LeftLeg'))+P('LeftLeg').distanceTo(P('LeftFoot'));root.scale.multiplyScalar(.88/leg);root.updateMatrixWorld(true);
  for(const n in b)SKIN.rest[n]={q:b[n].getWorldQuaternion(new THREE.Quaternion())};
  SKIN.l1=P('LeftUpLeg').distanceTo(P('LeftLeg'));SKIN.l2=P('LeftLeg').distanceTo(P('LeftFoot'));
  if(b.LeftFoot&&b.LeftToeBase){const a=P('LeftFoot'),t=P('LeftToeBase');SKIN.ankH=a.y-t.y+.03;SKIN.halfL=Math.hypot(t.x-a.x,t.z-a.z)/2}   // ankle height over the sole; half the ankle-to-ball length
  else{SKIN.ankH=.075;SKIN.halfL=.11}   // no toe bone in the rig: use a foot-sized default
  const aim=(n,c)=>{if(b[n]&&b[c])SKIN.rest[n].dir=P(c).sub(P(n)).normalize()};
  for(const s2 of ['Left','Right']){aim(s2+'UpLeg',s2+'Leg');aim(s2+'Leg',s2+'Foot');aim(s2+'Foot',s2+'ToeBase');aim(s2+'Arm',s2+'ForeArm');aim(s2+'ForeArm',s2+'Hand')}
  if(globalThis.PLASTIC)try{const parts=[],bones=[];root.traverse(o=>{if(o.isMesh)parts.push(o);if(o.isBone)bones.push(o)});PLASTIC.round(THREE,parts);SKIN.shine=()=>parts.forEach(o=>PLASTIC.shine(o.material));SKIN.hold=PLASTIC.holder(THREE,root,bones);if(!SKIN.dressLater)SKIN.shine()}catch(e){console.error('the plastic look did not load',e)}   /* a moulded toy, moved in stop motion (game/player/plastic.js) */
  scene.add(root);SKIN.root=root;SKIN.ready=true},undefined,()=>{})})();
const _mq=new THREE.Quaternion(),_m=new THREE.Matrix4();
function setWorldQ(bone,qw){bone.parent.getWorldQuaternion(_mq);bone.quaternion.copy(_mq.invert().multiply(qw));bone.updateMatrixWorld(true)}
/* aim a limb bone: first turn its rest pose with the body (qb), then swing it onto the target direction. Without the body
   turn, the limb kept its rest twist (facing +z) and the skin around the hips collapsed when she faced other ways */
function aimBone(n,dir,qb){const r=SKIN.rest[n],rd=r.dir.clone().applyQuaternion(qb);
 setWorldQ(SKIN.b[n],new THREE.Quaternion().setFromUnitVectors(rd,dir.clone().normalize()).multiply(qb).multiply(r.q))}
function bodyQ(up,fwd){up=up.clone().normalize();const f=fwd.clone().addScaledVector(up,-fwd.dot(up)).normalize(),l=new THREE.Vector3().crossVectors(up,f);
 return new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(l,up,f))}   // her rest pose faces +z with +y up, so this turns her to face fwd
function skinPose(){if(!SKIN.ready||!SKIN.on||!J.hips)return;const b=SKIN.b,R0=SKIN.rest,root=SKIN.root;
 const tw=.3*(J.nc||0),cf=J.facing.clone().multiplyScalar(Math.cos(tw)).addScaledVector(J.wex,Math.sin(tw));   // no-comply: shoulders open further toward the nose than the hips
 const qh=bodyQ(J.chest.clone().sub(J.hips),J.facing),qc=bodyQ(J.neck.clone().sub(J.chest),cf);
 root.position.set(0,0,0);root.quaternion.identity();root.updateMatrixWorld(true);
 setWorldQ(b.Hips,qh.clone().multiply(R0.Hips.q));
 const hp=b.Hips.getWorldPosition(new THREE.Vector3());root.position.add(J.hips.clone().sub(hp));root.updateMatrixWorld(true);   // her pelvis on the IK hips
 for(const [n,t] of [['Spine',.35],['Spine1',.7],['Spine2',1]])if(b[n])setWorldQ(b[n],qh.clone().slerp(qc,t).multiply(R0[n].q));
 /* the head looks where you're going, and into a turn before you get there; the neck does a third of it. A neck turns about 75 degrees, the shoulders open for the rest */
 for(const [n,t] of [['Neck',.35],['Head',1]])if(b[n])setWorldQ(b[n],new THREE.Quaternion().setFromAxisAngle(_up,(J.look||0)*t).multiply(qc).multiply(R0[n].q));
 // which of her sides is toward the nose: goofy = right foot forward
 const right=new THREE.Vector3().crossVectors(J.facing,new THREE.Vector3(0,1,0)),fr=right.dot(J.wex)>0?'Right':'Left',bk=fr==='Right'?'Left':'Right';
 for(const [s2,k] of [[fr,'F'],[bk,'B']]){
  if(b[s2+'Shoulder'])setWorldQ(b[s2+'Shoulder'],qc.clone().multiply(R0[s2+'Shoulder'].q));
  aimBone(s2+'Arm',J['el'+k].clone().sub(J['sh'+k]),qc);aimBone(s2+'ForeArm',J['wr'+k].clone().sub(J['el'+k]),qc);
  const fa=b[s2+'ForeArm'].getWorldQuaternion(new THREE.Quaternion());
  if(b[s2+'Hand'])setWorldQ(b[s2+'Hand'],fa.multiply(R0[s2+'ForeArm'].q.clone().invert()).multiply(R0[s2+'Hand'].q));
  // her own legs: solve from her real hip joint to the foot target with her bone lengths, so the feet land exactly there
  const hw=b[s2+'UpLeg'].getWorldPosition(new THREE.Vector3()),[kn,an]=ik2(hw,J['foot'+k],SKIN.l1,SKIN.l2,J.pole);
  aimBone(s2+'UpLeg',kn.clone().sub(hw),qh);aimBone(s2+'Leg',an.clone().sub(kn),qh);
  aimBone(s2+'Foot',J['toe'+k].clone().addScaledVector(new THREE.Vector3(0,-1,0),.35),qh)}}

/* a real sneaker, if one is dropped in as models/shoe.glb (one shoe; the other foot gets a mirrored copy). It's sized to
   28 cm long, its longest flat side is turned to point at the toes, and its sole sits where the box shoe's did.
   Without the file the simple box shoes stay. */
(function loadShoe(){
 if(!THREE.GLTFLoader)return;
 new THREE.GLTFLoader().load("../../assets/models/shoe.glb",g=>{
  const src=g.scene;src.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(src),size=box.getSize(new THREE.Vector3()),ctr=box.getCenter(new THREE.Vector3());
  const longX=size.x>size.z,len=Math.max(size.x,size.z),k=.28/len;
  for(const [side,mir] of [['F',1],['B',-1]]){const f=RIDER.meshes['foot'+side];
   while(f.children.length)f.remove(f.children[0]);
   const holder=new THREE.Group(),c=src.clone(true);c.position.set(-ctr.x,-box.min.y,-ctr.z);holder.add(c);
   if(longX)holder.rotation.y=Math.PI/2;holder.scale.set(k*mir,k,k);holder.position.y=-.029;
   holder.traverse(o=>{if(o.isMesh)o.castShadow=true});f.add(holder)}
 },undefined,()=>{});   // no shoe.glb yet: fine
})();

const DPAD={on:false,body:true};   // body: reverts and powerslides on the right stick alone, no trigger (d-pad layout only: there the right stick is nothing but the body)
/* what is being ridden: the skateboard, or one of those in glide.js (only in the house). P, A: how the wheels steer and how far they are from the middle, when it isn't the board's trucks */
const GL={kind:'board',ice:false,P:0,A:0,back:1,one:false,st:[0,0]};   // back: the back end's share of the steering, one: a single wheel at each end, st: wheels turned by the feet on top of that
function readInput(){const K=c=>!!(KEYS[c]||LATCH[c]);
 const g=pickPad();
 const dz=v=>Math.abs(v)<.15?0:v;
 const kx=(KEYS.KeyD?1:0)-(KEYS.KeyA?1:0),ky=(KEYS.KeyW?1:0)-(KEYS.KeyS?1:0),rx=(KEYS.ArrowRight?1:0)-(KEYS.ArrowLeft?1:0),ry=(KEYS.ArrowUp?1:0)-(KEYS.ArrowDown?1:0);
 const b=i=>g&&g.buttons[i]&&g.buttons[i].pressed,bv=i=>g&&g.buttons[i]?g.buttons[i].value:0;
 /* the d-pad does the tricks too, in the face buttons' diamond (down A, right B, left X, up Y); with the d-pad layout on,
    the sticks swap: the right stick is the body (steer, wind-up, balance), the left one the camera (and its other jobs). */
 const sw=g&&DPAD.on,L=[g?dz(g.axes[0]):0,g?-dz(g.axes[1]):0],Rr=[g?dz(g.axes[2]):0,g?-dz(g.axes[3]):0];
 // d-pad layout: left stick leans the board (steer, balance), right stick spins (wind-up, easy 180, revert / powerslide
 // flicks, toe spins, pivots) and looks around when it isn't spinning. Otherwise the left stick does both lean and spin.
 const spin=sw?Rr:[L[0]||kx,L[1]||ky],fy=(L[1]||ky)||0;
 /* the motor follows your stance (normal or fakie): riding normal you push the stick forward to drive off and pull it
    back to brake; rolling fakie it swaps, so the stick drives the way the board is leading either way. The drive itself
    goes toward whichever end leads (see step), so a fakie push never throws you the wrong way. W / S always drive / brake. */
 const fakie=isFakie(),mot=Math.max(fakie?-fy:fy,ky),brk=Math.max(fakie?fy:-fy,-ky);
 return{body:!!(sw&&DPAD.body),lx:L[0]||kx,ly:fy,rx:Rr[0]||rx,ry:Rr[1]||ry,sx:spin[0],sy:spin[1],
  motor:mot,brake:brk,
  stepBtn:!!((b(2)&&(sw||(typeof FOOT!=='undefined'&&FOOT.on)))||K('KeyF')),   // step off / back on the board (X in the d-pad layout, F on the keys)   // a flick of the motor is one kick; holding it keeps kicking
  A:!!((!sw&&b(0))||b(13)||K('KeyK')||K('Space')),B:!!((!sw&&b(1))||b(15)||K('KeyL')),X:!!((!sw&&b(2))||b(14)||K('KeyJ')),Y:!!((!sw&&b(3))||b(12)||K('KeyI')),
  fA:!!(b(0)||K('KeyK')||K('Space')),fB:!!(b(1)||K('KeyL')),fX:!!(b(2)||K('KeyJ')),fY:!!(b(3)||K('KeyI')),dA:!!b(13),dB:!!b(15),dX:!!b(14),dY:!!b(12),   // which was pressed where (for the on-screen pad)
  LT:Math.max(bv(6),K('KeyT')?1:K('KeyG')?.6:0),RT:Math.max(bv(7),K('KeyU')?1:K('KeyH')?.6:0),LB:!!(b(4)||K('KeyQ')),RB:!!(b(5)||K('KeyE')),V:!!(b(8)||K('KeyV')),pad:!!g}}

/* ---------------------------------------------------------------- the board's state */
const S={pos:new THREE.Vector3(0,FEEL.hover,0),vel:new THREE.Vector3(),yaw:0,vy:0,air:false,crouch:0,
 trick:null,rot:null,grind:null,buf:[],rm:false,tilt:0,tt:0,landT:-9,grab:null,revert:null,revertBuf:-9,t:0,apexT:-9,manual:null,slide:null,flipOut:null,slap:null,trigPend:null,ffPend:null,aHold:null,forceDouble:false,yDown:null,nollieUntil:-9,chainNollie:false,chainInWin:false,seq:[],seqT:0,firstDown:null,pending:null,lean:0,leanV:0,leanB:0,yawV:0,lat:0,wantG:0,th:0,thV:0,hip:0,hipV:0,
 roll:0,spin:0,pitch:0,bob:0};
let prev={};
