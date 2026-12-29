/*
 * Manca: the caster board and the ice skates
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * Two more things to ride, sharing the skateboard's body (bodyRide: the gradual lean and the legs as suspension), its wheels (truckSteer) and the skater.
 * A plain script like the others, wrapped by game/player/skate.js. GL (board.js) says which one is on.
 *
 * What sets the three apart (Beatrice, 28 Dec): on a skateboard the front truck is turned round, so one lean steers the two ends opposite ways. On a caster board both casters
 * trail the same way: tilting both decks alike only slides it sideways, and twisting them against each other turns it. On skates each foot is its own blade.
 * The constants are the same for all: gravity, rolling loss, air, and how fast a leg can straighten.
 */
const GLIDE={AXIS:60*Math.PI/180,   // a caster's swivel axis from the deck (30 degrees back from upright)
 HALF:.29,TILT:.36,WIG_HZ:1.75,WIG:.3,WIG_PUSH:9,LEG_V:2.6,PUSH:1.15,STRIDE_HZ:1.25,EDGE:1.9,ROCKER:.85,TURN:3.6,STOP:.75,POP:3.1,BLADE:.075};
/* a leg can only straighten so fast. Pushing sideways off something that rolls or glides, the faster you go the less of that push points forward: the same limit for a wiggle and for a stride */
const legShare=v=>GLIDE.LEG_V/Math.hypot(v,GLIDE.LEG_V);
Object.assign(GL,{f:0,b:0,wasB:0,wasF:0,ph:0,amp:0,stop:0,crouch:0,spin:0});

/* ---------------------------------------------------------------- how they look */
const CAST=(()=>{const g=new THREE.Group(),deckM=new THREE.MeshStandardMaterial({color:0x2f6f8f,roughness:.55}),grip=new THREE.MeshStandardMaterial({color:0x1d1d20,roughness:.95}),
  metal=new THREE.MeshStandardMaterial({color:0xb9bcc2,metalness:.85,roughness:.35}),ure=new THREE.MeshStandardMaterial({color:0xf1ead8,roughness:.55}),ends=[];
 for(const e of [1,-1]){const d=new THREE.Group();g.add(d);const s=new THREE.Shape(),N=28;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,x=Math.cos(a),y=Math.sin(a);s[i?'lineTo':'moveTo'](.155*Math.sign(x)*Math.pow(Math.abs(x),.7),.115*Math.sign(y)*Math.pow(Math.abs(y),.8))}
  const top=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2}),deckM),gr=new THREE.Mesh(new THREE.ShapeGeometry(s),grip);for(const m of [top,gr]){m.rotation.x=-Math.PI/2;m.position.x=e*.24}gr.position.y=.0195;gr.scale.set(.9,.86,1);d.add(top,gr);
  const c=new THREE.Group();c.position.set(e*.24+.02,-.004,0);d.add(c);   // both casters trail the same way: behind their swivel
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.03,12),metal);stem.rotation.z=.52;c.add(stem);
  const sw=new THREE.Group();c.add(sw);const fork=new THREE.Mesh(new THREE.BoxGeometry(.012,.05,.046),metal);fork.position.set(-.02,-.03,0);fork.rotation.z=-.5;const w=new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,.026,24),ure);w.rotation.x=Math.PI/2;w.position.set(-.032,-.042,0);const hub=new THREE.Mesh(new THREE.BoxGeometry(.02,.008,.028),metal);w.add(hub);sw.add(fork,w);ends.push({d,sw,w})}
 const bar=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.2,14),metal);bar.rotation.z=Math.PI/2;bar.position.y=.002;g.add(bar);g.visible=false;trickRot.add(g);return {g,ends}})();
const BLADES=[0,1].map(()=>{const g=new THREE.Group(),steel=new THREE.MeshStandardMaterial({color:0xd8dde2,metalness:.9,roughness:.2}),white=new THREE.MeshStandardMaterial({color:0xe9e6df,roughness:.5});
 const s=new THREE.Shape();s.moveTo(-.15,.022);s.quadraticCurveTo(-.16,.003,-.13,.001);s.quadraticCurveTo(0,-.003,.13,.001);s.quadraticCurveTo(.175,.006,.17,.026);s.lineTo(-.15,.022);
 const bl=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.004,bevelEnabled:false}),steel);bl.position.z=-.002;g.add(bl);for(const x of [-.085,.085]){const h=new THREE.Mesh(new THREE.CylinderGeometry(.018,.012,.05,10),white);h.position.set(x,.045,0);g.add(h)}
 const sole=new THREE.Mesh(new THREE.BoxGeometry(.27,.012,.075),white);sole.position.set(.005,.072,0);g.add(sole);g.visible=false;scene.add(g);return g});
function setGlide(kind){GL.kind=kind;board.visible=kind==='board';CAST.g.visible=kind==='caster';for(const b of BLADES)b.visible=kind==='ice';RIDER.yawOff=0;
 Object.assign(GL,{f:0,b:0,wasB:0,wasF:0,ph:0,amp:0,stop:0,crouch:0,P:kind==='caster'?Math.tan(GLIDE.AXIS):0,A:kind==='caster'?GLIDE.HALF:0,wig:[0,0]})}

/* ---------------------------------------------------------------- how they move */
function glideStep(dt,inp){const now=S.t+=dt;inp0=inp;const g=FEEL.grav,cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),prevPos=S.pos.clone();let sp=Math.hypot(S.vel.x,S.vel.z);
 S.trick=S.manual=S.slide=S.grind=S.revert=null;S.rm=false;S.tt+=dt;
 /* a jump: hold to sink, let go to spring */
 if(!S.air){if(inp.A)GL.crouch=Math.min(1,GL.crouch+dt*5);else if(GL.crouch>0){if(prev.A){S.air=true;S.vy=GLIDE.POP*(.6+.4*GL.crouch);S.tt=0;GL.spin=(inp.sx??inp.lx)||0}GL.crouch=0}S.crouch=GL.crouch}
 const go=!S.air&&inp.motor>.3&&!inp.A,stop=!S.air&&inp.brake>.3?Math.min(1,inp.brake):0;GL.amp+=((go?1:0)-GL.amp)*Math.min(1,dt*7);GL.stop+=((stop&&sp>.4?1:0)-GL.stop)*Math.min(1,dt*9);
 S.trucked=!S.air;
 if(S.air){S.yaw-=((inp.sx??inp.lx)||0)*5.5*dt;S.lean*=Math.exp(-dt*8);S.leanB=S.lean;S.lat=S.yawV=S.wantG=0;S.vy-=g*dt;S.pos.y+=S.vy*dt;S.pos.addScaledVector(S.vel,dt);
  const gy=groundAt(S.pos.x,S.pos.z);if(S.pos.y<=gy&&S.vy<0){S.pos.y=gy;BODY_L.legV+=Math.min(14,-S.vy*2.2);S.air=false;S.vy=0;S.landT=now}}
 else{
  let push=0;
  if(GL.kind==='caster'){GL.ph=GL.amp>.02?GL.ph+dt*GLIDE.WIG_HZ*Math.PI*2:0;
   /* the feet twist the decks: the back one does most of the wiggling. Speed comes from the twisting itself, yours on the stick or the skater's own when you push */
   const w=Math.sin(GL.ph)*GLIDE.WIG*GL.amp;GL.wig=[-w*.35,w];
   const lim=GLIDE.TILT,f=Math.max(-lim,Math.min(lim,S.lean+GL.wig[0])),b=Math.max(-lim,Math.min(lim,-S.leanB+GL.wig[1])),df=(f-GL.f)/dt,db=(b-GL.b)/dt;GL.f=f;GL.b=b;   // turning: front deck into it, back deck against it
   if(sp<FEEL.push)push=GLIDE.WIG_PUSH*(Math.abs(db)*Math.abs(Math.sin(b))+Math.abs(df)*Math.abs(Math.sin(f)))*legShare(sp);
   S.vel.x+=cy*push*dt;S.vel.z-=sy*push*dt;sp=Math.hypot(S.vel.x,S.vel.z);
   if(Math.cos(S.yaw)*S.vel.x-Math.sin(S.yaw)*S.vel.z<-.2){S.yaw+=Math.PI;const q=GL.f;GL.f=GL.b;GL.b=q}   // casters only trail one way: rolled backwards, they flip round and that end is the front
   truckSteer(dt,inp.lx,sp)}
  else iceSteer(dt,inp,sp,go);
  sp=Math.hypot(S.vel.x,S.vel.z);
  if(stop&&sp>0)S.vel.multiplyScalar(Math.max(0,sp-GLIDE.STOP*9.8*stop*dt)/sp);
  sp=Math.hypot(S.vel.x,S.vel.z);if(sp>0){const loss=FEEL.coast*dt+.0012*sp*sp*dt;S.vel.multiplyScalar(Math.max(0,sp-loss)/sp)}
  const G=groundGrad(S.pos.x,S.pos.z);S.vel.x-=g*G.x*dt;S.vel.z-=g*G.z*dt;const gy=groundAt(S.pos.x,S.pos.z);
  if(S.pos.y>gy+.08){S.air=true;S.vy=0;S.tt=0;GL.spin=0}else S.pos.y+=(gy-S.pos.y)*Math.min(1,Math.abs(gy-S.pos.y)<.08?1:dt*10);S.pos.addScaledVector(S.vel,dt)}
 collide();S.crouch=S.air?0:Math.max(GL.crouch,S.crouch-dt*4);bodyRide(dt,inp)}

/* two blades. An edge holds hard across and lets go along, so you go where your feet point; how tightly depends on how far you're in on the edge, and that takes your body with it.
   A stride pushes straight out from the blade while the leg straightens: right, left, right */
function iceSteer(dt,inp,sp,go){const g=9.8,v=Math.max(sp,.01),mu=GLIDE.EDGE/FEEL.hard,x=inp.lx||0,rate=Math.min(GLIDE.TURN,v/GLIDE.ROCKER+2.2*(1-SM(v,.4,2)),mu*g*.92/v);
 S.wantG=x*rate*v/g;const hold=Math.tan(BODY_L.lean),got=Math.max(hold-WHEEL.AHEAD,Math.min(hold+WHEEL.AHEAD,S.wantG)),want=v<.6?x*rate:got*g/v;
 S.yawV+=(want-S.yawV)*Math.min(1,dt*14);S.yaw-=S.yawV*dt;S.lean=S.leanB=Math.max(-.31,Math.min(.31,got*.3));
 let c=Math.cos(S.yaw),q=Math.sin(S.yaw),a=c*S.vel.x-q*S.vel.z,b=q*S.vel.x+c*S.vel.z;
 if(go||GL.amp>.05)GL.ph=(GL.ph+dt*GLIDE.STRIDE_HZ*(1+.25*SM(sp,3,12)))%1;else GL.ph=0;
 if(go&&sp<FEEL.push){const u=(GL.ph*2)%1;if(u<.6)a+=GLIDE.PUSH*g*Math.sin(Math.PI*u/.6)*legShare(Math.max(0,a))*GL.amp*dt}
 /* the edges, in small steps: sideways speed is taken up as fast as they can hold, and goes into the way you glide */
 const was=Math.hypot(a,b),n=6,h=dt/n;let pull=0;for(let k=0;k<n;k++){const F=-mu*g*Math.sin(WHEEL.SHAPE*Math.atan(26*Math.atan2(b,Math.max(Math.abs(a),1.2))));b+=F*h;pull+=F/n}
 const v1=Math.hypot(a,b);if(v1<was&&v1>.01){const k=(v1+WHEEL.KEEP*(was-v1))/v1;a*=k;b*=k}
 S.vel.x=c*a+q*b;S.vel.z=-q*a+c*b;S.lat=pull*(a<-.05?-1:1)}

/* ---------------------------------------------------------------- the pose. Called from pose() and from the skater's own pose (controls.js) */
function glidePose(){pivot.position.copy(S.pos);S.gN=S.gN||new THREE.Vector3(0,1,0);{const G=S.air?{x:0,z:0}:groundGrad(S.pos.x,S.pos.z);S.gN.lerp(_gn.set(-G.x,1,-G.z).normalize(),.2).normalize()}
 pivot.quaternion.setFromUnitVectors(YAX,S.gN).multiply(_qy.setFromAxisAngle(YAX,S.yaw));const a=Math.cos(S.yaw)*S.vel.x-Math.sin(S.yaw)*S.vel.z;RIG.tv=a<-.05?-1:1;RIG.lean=0;RIG.body=BODY_L.roll*RIG.tv;
 trickRot.rotation.set(0,0,0);trickRot.position.set(0,0,0);
 if(GL.kind==='caster'){const P=Math.tan(GLIDE.AXIS);[GL.f,GL.b].forEach((t,i)=>{const e=CAST.ends[i];e.d.rotation.x=t;e.sw.rotation.y=-Math.atan(Math.sin(t)*P);e.w.children[0].rotation.y-=a/.036*.016});CAST.g.position.y=.004;
  CAST.g.rotation.y=-GL.wig[1]*.22}   // the whole board snakes as it goes
 RIDER.yawOff=GL.kind==='ice'?($('regular').checked?Math.PI/2:-Math.PI/2):0;RIDER.press=0}
/* skates: where each foot is, in the board's own frame (x ahead, z right), its height over the ice, and how far it points out */
function iceFeet(){const L=[],amp=GL.amp,turn=Math.max(-1,Math.min(1,RIG.body/.45)),st=GL.stop;
 for(const sd of [1,-1]){const q=((GL.ph*2+(sd>0?0:1))%2),out=q<.6?ease(q/.6):q<1.1?1-ease((q-.6)/.5):0,up=q>=.6&&q<1.1?Math.sin(Math.PI*(q-.6)/.5):0,in_=sd*turn>0?1:-1,t=Math.abs(turn);
  const o={x:-.2*out*amp+(in_>0?.17:-.14)*t*(1-amp*.5),z:sd*(.1+.4*out*amp+.05*t+.04*st),y:.13*up*amp,yaw:sd*.5*out*amp+(q<1.1?0:0),sd};
  if(st>.02){o.yaw=o.yaw*(1-st)+1.15*st;o.x+=sd*-.13*st;o.z=o.z*(1-st)+sd*.06*st+.05*st}   // the hockey stop: both blades turned across
  if(S.air){o.x=sd*.05;o.z=sd*.09;o.y=.06+.05*(sd>0?1:0);o.yaw=0}L.push(o)}
 const sway=Math.sin(GL.ph*Math.PI*2)*-.13*amp;return {R:L[0],L:L[1],sway}}
function glideFeet(W,sole){const I=iceFeet(),right=RIDER.yawOff<0?'F':'B',out={hip:null,F:null,B:null,yF:0,yB:0},base=S.air?-FEEL.hover:-FEEL.hover;
 for(const [o,s] of [[I.R,right],[I.L,right==='F'?'B':'F']]){out[s]=W(new THREE.Vector3(o.x-SKIN.halfL*.5||0,base+GLIDE.BLADE+sole+o.y,o.z));out['y'+s]=o.yaw}
 out.hip=W(new THREE.Vector3(-.03-.05*GL.stop,0,I.sway)).sub(W(new THREE.Vector3()));return out}
/* the blades hang under the boots */
function glideShoes(){if(GL.kind!=='ice'||!J.footF)return;for(const [i,s] of [[0,'F'],[1,'B']]){const g=BLADES[i],t=J['toe'+s].clone();t.y=0;t.normalize();const up=new THREE.Vector3(0,1,0).applyAxisAngle(new THREE.Vector3(Math.cos(S.yaw),0,-Math.sin(S.yaw)),RIG.body*.55),r=new THREE.Vector3().crossVectors(t,up).normalize(),u=new THREE.Vector3().crossVectors(r,t);
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(t,u,r));g.position.copy(J['foot'+s]).addScaledVector(u,-(SKIN.ready?SKIN.ankH:.032)-GLIDE.BLADE).addScaledVector(t,(SKIN.halfL||.1)*.6)}}
