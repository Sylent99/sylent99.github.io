/*
 * Manca: the caster board, the snakeboard and the ice skates
 * Copyright (c) 2026 Sylent99
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * Three more things to ride, sharing the skateboard's body (bodyRide: the gradual lean and the legs as suspension), its wheels (truckSteer) and the skater.
 * A plain script like the others, wrapped by game/player/skate.js. GL (board.js) says which one is on.
 *
 * What sets them apart (Beatrice, 28 Dec): on a skateboard the front truck is turned round, so one lean steers the two ends opposite ways. On a caster board both casters
 * trail the same way: tilting both decks alike only slides it sideways, and twisting them against each other turns it. A snakeboard's deck stays flat:
 * the footplates turn, and the trucks turn with them. On skates each foot is its own blade.
 * The constants are the same for all: gravity, rolling loss, air, and how fast a leg can straighten.
 */
const GLIDE={LEG_V:2.6,PUSH:1.15,STRIDE_HZ:1.25,get EDGE(){return GRIP.BOARDS===1?GRIP.HOLD:1.9},ROCKER:.85,TURN:3.6,get STOP(){return GRIP.BOARDS===1?GRIP.HOLD*GRIP.LET:.75},POP:3.1,BLADE:.075};
/* a leg can only straighten so fast. Pushing sideways off something that rolls or glides, the faster you go the less of that push points forward: the same limit for a wiggle and for a stride */
const legShare=v=>GLIDE.LEG_V/Math.hypot(v,GLIDE.LEG_V);
/* the two that are driven by wiggling. P, A: how a lean steers the wheels, and half the distance between them. back: the back end's share of the steering. HZ: wiggles a second.
   REACH: how far the back end is swung to each side, in metres. MOST: the furthest a wheel is turned. F: how hard the foot pushes sideways, in g. DELAY: how far the front follows behind the back, in seconds
   caster: the front wheel pivots and steers; the back foot does the pushing, off each flip, and the decks only twist a little (TWIST) because the bar between them flexes
   snake: both footplates turn the same way, the front half a second after the back, and the board goes along like a snake */
const WIGGLE={caster:{P:Math.tan(60*Math.PI/180),A:.29,back:.35,HZ:1.7,REACH:.085,MOST:.4,F:2.2,DELAY:0,TWIST:.42},snake1:{P:1.5,A:.33,back:1,HZ:.95,REACH:.2,MOST:.5,F:1.8,DELAY:.5,TWIST:0}};
/* the simulated caster board (Beatrice, 29 Dec: "Are these actually simulated?" ... "I'd like if it was"). Nothing in casterSim pushes it forward and nothing turns its wheels for it.
   What the rider does: each foot tips its deck (F front, B back), the shoulders wind (TH), the hips go across (HIP), HZ times a second, each at its own moment (the q's). That is the only thing that is chosen, like
   knowing how to ride one. What comes of it: a tipped deck pushes sideways through its caster; the caster is free, 30 degrees raked (RAKE) with its wheel TRAIL metres behind the swivel, and swings to
   where it is dragged; the wheel rolls along and holds across up to MU, the same grip as the skateboard; the bar between the decks is a spring (BAR) against the feet (FOOT). Speed, swing and turning are whatever adds up. All per kilo of rider.
   IB: how hard the board, feet and legs are to turn; IT: the upper body. The back foot does the pushing (B) and the back end is the one that swings; the front foot (F) barely tips, and its wheel steers. KNOW: how much the feet correct a turn that comes out more or less than you asked for; LEARN: how quickly they tell their own rhythm from that, so they don't fight it (they did at first, and the front foot ended up doing the pushing). The pushing rhythm was found by trying
   thousands of them outside the game and keeping what rolled best; with the feet still it only rolls to a stop, and in the wrong order it slows you down */
const SIM={A:.29,RAKE:Math.PI/6,TRAIL:.05,get MU(){return WHEEL.GRIP},IB:.014,IT:.016,FOOT:20,BAR:7,KNOW:0.28,LEARN:5,HZ:1.832,F:0.1,qF:5.89,B:0.55,TH:0.309,qTH:2.159,HIP:0.09,qHIP:5.754,START:5.94,LEAN_TH:1,LEAN_HIP:.1,TIGHT:.9,PULL:0.55};
Object.assign(GL,{pf:0,pb:0,df:0,db:0,kk:0,wc:0,ws:0,fx:0,bx:0});
function casterSim(dt,x,sp){const g=9.8,I=SIM,am=GL.amp;if(am<.02)GL.ph=I.START;else GL.ph+=dt*Math.PI*2*I.HZ;const p=GL.ph;
 let c=Math.cos(S.yaw),q=Math.sin(S.yaw),a=c*S.vel.x-q*S.vel.z,b=q*S.vel.x+c*S.vel.z,r=S.yawV||0;
 if(a<-.25&&sp<3){S.yaw+=Math.PI;a=-a;b=-b;[GL.df,GL.db]=[GL.db,GL.df].map(d=>Math.atan2(-Math.sin(d),-Math.cos(d)));[GL.pf,GL.pb]=[-GL.pb,-GL.pf]}   // rolled backwards the casters swing round, and that end is the front
 const v=Math.max(.3,Math.abs(a));GL.kk+=(x*Math.min(I.TIGHT,I.PULL*g/(v*v))-GL.kk)*Math.min(1,dt*7);const G=v*v*GL.kk/g;S.wantG=G;
 /* the feet correct a turn that isn't what you asked for, but not their own wiggle: own is the part of the turning that comes and goes with the rhythm, learnt as you ride */
 const as=u=>Math.asin(Math.max(-.6,Math.min(.6,u))),own=(GL.wc*Math.cos(p)+GL.ws*Math.sin(p))*am,off=r-own-v*GL.kk,e=I.KNOW*off,sk=Math.sin(I.RAKE),ck=Math.cos(I.RAKE),P=as(sk*GL.kk*I.A+ck*G)-e,Q=as(-sk*GL.kk*I.A+ck*G)+e,B=I.BAR/I.FOOT;{const l=dt*I.LEARN*am,u=dt*3*(1-am);GL.wc+=off*Math.cos(p)*l-GL.wc*u;GL.ws+=off*Math.sin(p)*l-GL.ws*u}
 const wf=P+B*(P-Q)+am*I.F*Math.sin(p+I.qF),wb=Q+B*(Q-P)+am*I.B*Math.sin(p),[ta,ha]=pumpBody(dt,am*I.TH*Math.sin(p+I.qTH)+GL.kk*I.LEAN_TH,am*I.HIP*Math.sin(p+I.qHIP)+GL.kk*I.LEAN_HIP);
 const n=Math.max(1,Math.ceil(dt*960)),h=dt/n,N=g/2;let pull=0;
 for(let k=0;k<n;k++){GL.pf+=(I.FOOT*(wf-GL.pf)+I.BAR*(GL.pb-GL.pf))*h;GL.pb+=(I.FOOT*(wb-GL.pb)+I.BAR*(GL.pf-GL.pb))*h;let Fa=0,Fb=0,T=-I.IT*ta;
  for(const s of [1,-1]){const d=s>0?GL.df:GL.db,tip=s>0?GL.pf:GL.pb,cs=Math.cos(d),sn=Math.sin(d),side=-a*sn+(b-S.hipV+r*s*I.A)*cs;
   const F=Math.max(-I.MU*N,Math.min(I.MU*N,N*(Math.sin(tip)-sk*sn)/ck));Fa-=F*sn;Fb+=F*cs;T+=s*I.A*F*cs;const nd=d+(side/I.TRAIL-r)*h;if(s>0)GL.df=nd;else GL.db=nd}
  const a1=a+(Fa+r*b)*h,b1=b+(Fb-r*a)*h;a=a1;b=b1;r+=T/I.IB*h;S.yaw-=r*h;pull+=Fb/n}
 S.yawV=r;S.lat=pull;c=Math.cos(S.yaw);q=Math.sin(S.yaw);S.vel.x=c*a+q*b;S.vel.z=-q*a+c*b;S.lean=S.leanB=0}
/* the snakeboard (Beatrice, 29 Dec: "left stick I want to be the main riding like the ripstick / And the right stick can be the monstertruck steering"). The left stick rides it: side to side wiggles it along, held to a
   side it turns that way. The back foot kicks with the stick at once and comes back (TB), the front foot follows (TF) and stays, because the back end has to go first or it won't roll. The right stick steers the back
   wheels by themselves (REAR): with the left stick it tightens the turn, against it the board goes along at a slant.
   Nothing here pushes forward. The skater's shoulders and hips follow the feet by one fixed rule (C: how far the shoulders wind, C[0] and C[1], and the hips go across, C[2] and C[3], for how far the
   front and the back plate are turned), found by trying thousands outside the game (tools/physics/snake.py). Thrown one way, the hips shove the board the other, against wheels that are turned and hold, and part of
   that shove points along. PM: the most a plate turns; TIGHT, PULL: for steering while the motor does the wiggling (HZ, LAG in turns). BODY: how quickly the shoulders and hips get there */
/* found again for the shared grip (tools/test/snkopt.mjs); SNK_OLD goes with the old board grip. MOST: how far past what the wheels hold a foot may turn its plate */
const SNK={MOST:2.2,TF:.04,TB:.06,KB:1,REAR:.8,BODY:4.21,A:.33,PM:.6,FOOT:20,TM:1,HM:.13,HZ:1.6,LAG:.14,TIGHT:1.1,PULL:.7,C:[5.65,12,4.66,.14]};
const SNK_OLD={MOST:1.15,TF:.04,TB:.08,KB:1,REAR:.8,BODY:4.27,A:.33,PM:.6,FOOT:20,TM:1,HM:.13,HZ:1.4,LAG:.15,TIGHT:1.1,PULL:.7,C:[4.672,8.731,2.634,2.492]};
const flick=p=>Math.max(-1,Math.min(1,3*Math.sin(p)));
function snakeSim(dt,inp,sp){const g=9.8,I=GRIP.BOARDS===1?SNK:SNK_OLD,mu=WHEEL.GRIP/FEEL.hard,x=inp.lx||0,go=inp.motor>.3;let c=Math.cos(S.yaw),q=Math.sin(S.yaw),a=c*S.vel.x-q*S.vel.z,b=q*S.vel.x+c*S.vel.z,r=S.yawV||0;
 const v=Math.max(.3,Math.abs(a)),pm=Math.min(I.PM,Math.atan(I.MOST*mu*g*I.A/(v*v)));   // fast, a small turn of the foot is all the wheels can hold
 if(GL.amp<.02)GL.ph=0;else GL.ph+=dt*Math.PI*2*I.HZ;const two=!go,rs=inp.rx||0,want=two?0:x*Math.min(I.TIGHT,I.PULL*g/(v*v));GL.kk+=(want-GL.kk)*Math.min(1,dt*8);
 GL.fx+=(x-GL.fx)*Math.min(1,dt/I.TF);GL.bx+=(x-GL.bx)*Math.min(1,dt/I.TB);const kick=Math.max(-1,Math.min(1,(x-GL.bx)*I.KB));   // the left stick: the back foot kicks that way at once and comes back, the front foot follows and stays
 const on=GL.amp,st=Math.atan(GL.kk*I.A),lim=u=>Math.max(-I.PM,Math.min(I.PM,u)),wf=lim((two?GL.fx*pm:0)+st+on*pm*flick(GL.ph-Math.PI*2*I.LAG)),wb=lim((two?kick*pm:0)-rs*pm*I.REAR-st+on*pm*flick(GL.ph));
 const k=I.PM/pm,f0=(GL.pf-st)*k,b0=(GL.pb+st)*k,C=I.C,[ta,ha]=pumpBody(dt,I.TM*Math.tanh((C[0]*f0+C[1]*b0)/I.TM)+GL.kk*.5,I.HM*Math.tanh((C[2]*f0+C[3]*b0)/I.HM),I.BODY);
 const n=Math.max(1,Math.ceil(dt*960)),h=dt/n,N=g/2;let pull=0;
 for(let i=0;i<n;i++){GL.pf+=(wf-GL.pf)*I.FOOT*h;GL.pb+=(wb-GL.pb)*I.FOOT*h;let Fa=0,Fb=0,T=-SIM.IT*ta;
  for(const s of [1,-1]){const d=s>0?GL.pf:GL.pb,cs=Math.cos(d),sn=Math.sin(d),vy=b-S.hipV+r*s*I.A,al=a*cs+vy*sn,ac=-a*sn+vy*cs,F=-mu*N*Math.sin(WHEEL.SHAPE*Math.atan(WHEEL.STIFF*Math.atan2(ac,Math.max(Math.abs(al),1.2))));Fa-=F*sn;Fb+=F*cs;T+=s*I.A*F*cs}
  const a1=a+(Fa+r*b)*h,b1=b+(Fb-r*a)*h;a=a1;b=b1;r+=T/SIM.IB*h;S.yaw-=r*h;pull+=Fb/n}
 S.wantG=Math.max(-2.2,Math.min(2.2,v*v*(Math.tan(GL.pf)-Math.tan(GL.pb))/(2*I.A)/g))*(two?.6:0)+(two?0:v*v*GL.kk/g);S.yawV=r;S.lat=pull;c=Math.cos(S.yaw);q=Math.sin(S.yaw);S.vel.x=c*a+q*b;S.vel.z=-q*a+c*b;S.lean=S.leanB=0;GL.st=[GL.pf,-GL.pb]}
Object.assign(GL,{f:0,b:0,ph:0,amp:0,stop:0,crouch:0,spin:0,lp:0,work:0,wasX:0,yawLP:0,swing:0});

/* ---------------------------------------------------------------- how they look */
const CAST=(()=>{const g=new THREE.Group(),deckM=new THREE.MeshStandardMaterial({color:0x2f6f8f,roughness:.55}),grip=new THREE.MeshStandardMaterial({color:0x1d1d20,roughness:.95}),
  metal=new THREE.MeshStandardMaterial({color:0xb9bcc2,metalness:.85,roughness:.35}),ure=new THREE.MeshStandardMaterial({color:0xf1ead8,roughness:.55}),ends=[];
 for(const e of [1,-1]){const d=new THREE.Group();g.add(d);const s=new THREE.Shape(),N=28;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,x=Math.cos(a),y=Math.sin(a);s[i?'lineTo':'moveTo'](.155*Math.sign(x)*Math.pow(Math.abs(x),.7),.115*Math.sign(y)*Math.pow(Math.abs(y),.8))}
  const top=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2}),deckM),gr=new THREE.Mesh(new THREE.ShapeGeometry(s),grip);for(const m of [top,gr]){m.rotation.x=-Math.PI/2;m.position.x=e*.24}gr.position.y=.0195;gr.scale.set(.9,.86,1);d.add(top,gr);
  /* the caster sits on a plate facing 30 degrees to the rear, so its swivel runs down and back, and the fork is raked like a bicycle's: the wheel trails and finds its own way. Both ends the same way round */
  const c=new THREE.Group();c.position.set(e*.24+.03,-.002,0);c.rotation.z=-Math.PI/6;d.add(c);
  const plate=new THREE.Mesh(new THREE.BoxGeometry(.075,.006,.06),metal),stem=new THREE.Mesh(new THREE.CylinderGeometry(.014,.016,.014,14),metal);plate.position.y=-.004;stem.position.y=-.012;c.add(plate,stem);
  const wedge=new THREE.Mesh(new THREE.BoxGeometry(.05,.022,.05),deckM);wedge.position.set(e*.24+.012,-.002,0);d.add(wedge);
  const sw=new THREE.Group();sw.position.y=-.018;c.add(sw);for(const z of [-.019,.019]){const f=new THREE.Mesh(new THREE.BoxGeometry(.011,.046,.004),metal);f.position.set(-.009,-.019,z);f.rotation.z=-.38;sw.add(f)}
  const w=new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,.026,24),ure);w.rotation.x=Math.PI/2;w.position.set(-.02,-.04,0);const hub=new THREE.Mesh(new THREE.BoxGeometry(.02,.008,.028),metal);w.add(hub);sw.add(w);ends.push({d,sw,w})}
 const bar=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.2,14),metal);bar.rotation.z=Math.PI/2;bar.position.y=.002;g.add(bar);g.visible=false;trickRot.add(g);return {g,ends}})();
/* the snakeboard: two footplates on a bar, each with its truck fixed under it, so plate and wheels turn together */
const SNAKE=(()=>{const g=new THREE.Group(),pl=new THREE.MeshStandardMaterial({color:0x7a3fa0,roughness:.5}),grip=new THREE.MeshStandardMaterial({color:0x1d1d20,roughness:.95}),metal=new THREE.MeshStandardMaterial({color:0xb9bcc2,metalness:.85,roughness:.35}),
  strap=new THREE.MeshStandardMaterial({color:0x26262c,roughness:.8}),ure=new THREE.MeshStandardMaterial({color:0xd9f06a,roughness:.5}),ends=[];
 const bar=new THREE.Mesh(new THREE.BoxGeometry(.56,.022,.07),pl);bar.position.y=-.006;g.add(bar);
 for(const e of [1,-1]){const d=new THREE.Group();d.position.x=e*.3;g.add(d);const p=new THREE.Mesh(new THREE.CylinderGeometry(.135,.13,.016,28),pl);p.scale.z=1.12;p.position.y=.012;const gr=new THREE.Mesh(new THREE.CylinderGeometry(.125,.125,.002,28),grip);gr.scale.z=1.12;gr.position.y=.0215;d.add(p,gr);
  const st=new THREE.Mesh(new THREE.TorusGeometry(.062,.009,8,18,Math.PI),strap);st.position.set(0,.022,-.045);d.add(st);
  const base=new THREE.Mesh(new THREE.BoxGeometry(.07,.024,.05),metal);base.position.y=-.014;const ax=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.19,10),metal);ax.rotation.x=Math.PI/2;ax.position.y=-.046;const hg=new THREE.Mesh(new THREE.BoxGeometry(.03,.026,.13),metal);hg.position.y=-.036;d.add(base,hg,ax);const ws=[];
  for(const z of [-.092,.092]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.032,.032,.034,22),ure);w.rotation.x=Math.PI/2;w.position.set(0,-.046,z);const hub=new THREE.Mesh(new THREE.BoxGeometry(.018,.036,.007),metal);w.add(hub);d.add(w);ws.push(w)}ends.push({d,ws})}
 g.visible=false;trickRot.add(g);return {g,ends}})();
const BLADES=[0,1].map(()=>{const g=new THREE.Group(),steel=new THREE.MeshStandardMaterial({color:0xd8dde2,metalness:.9,roughness:.2}),white=new THREE.MeshStandardMaterial({color:0xe9e6df,roughness:.5});
 const s=new THREE.Shape();s.moveTo(-.15,.022);s.quadraticCurveTo(-.16,.003,-.13,.001);s.quadraticCurveTo(0,-.003,.13,.001);s.quadraticCurveTo(.175,.006,.17,.026);s.lineTo(-.15,.022);
 const bl=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.004,bevelEnabled:false}),steel);bl.position.z=-.002;g.add(bl);for(const x of [-.085,.085]){const h=new THREE.Mesh(new THREE.CylinderGeometry(.018,.012,.05,10),white);h.position.set(x,.045,0);g.add(h)}
 const sole=new THREE.Mesh(new THREE.BoxGeometry(.27,.012,.075),white);sole.position.set(.005,.072,0);g.add(sole);g.visible=false;scene.add(g);return g});
function setGlide(kind){const V=WIGGLE[kind];GL.kind=kind;GL.ice=kind==='ice'||kind==='ice1';iceRest();board.visible=kind==='board';CAST.g.visible=kind==='caster'||kind==='caster2';SNAKE.g.visible=/^snake/.test(kind);for(const b of BLADES)b.visible=kind==='ice'||kind==='ice1';RIDER.yawOff=0;
 Object.assign(GL,{f:0,b:0,ph:0,amp:0,stop:0,crouch:0,lp:0,work:0,wasX:0,swing:0,yawLP:S.yaw,P:V?V.P:0,A:V?V.A:0,back:V?V.back:1,one:kind==='caster'||kind==='caster2',st:[0,0],fx:0,bx:0,pf:0,pb:0,df:0,db:0,kk:0,wc:0,ws:0})}

/* ---------------------------------------------------------------- how they move */
function glideStep(dt,inp){const now=S.t+=dt;inp0=inp;const g=FEEL.grav,cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),prevPos=S.pos.clone();let sp=Math.hypot(S.vel.x,S.vel.z);
 S.trick=S.manual=S.slide=S.grind=S.revert=null;S.rm=false;S.tt+=dt;
 /* a jump: hold to sink, let go to spring */
 if(!S.air){if(inp.A)GL.crouch=Math.min(1,GL.crouch+dt*5);else if(GL.crouch>0){if(prev.A){S.air=true;S.vy=GLIDE.POP*(.6+.4*GL.crouch);S.tt=0;GL.spin=(inp.sx??inp.lx)||0}GL.crouch=0;if(GL.ice)iceRest()}S.crouch=GL.crouch}
 const go=!S.air&&inp.motor>.3&&!inp.A,stop=!S.air&&inp.brake>.3?Math.min(1,inp.brake):0;GL.amp+=((go?1:0)-GL.amp)*Math.min(1,dt*7);GL.stop+=((stop&&sp>.4?1:0)-GL.stop)*Math.min(1,dt*9);
 S.trucked=!S.air;
 if(S.air){S.yaw-=((inp.sx??inp.lx)||0)*5.5*dt;S.lean*=Math.exp(-dt*8);S.leanB=S.lean;S.lat=S.yawV=S.wantG=0;S.th*=Math.exp(-dt*8);S.hip*=Math.exp(-dt*8);S.thV=S.hipV=0;S.vy-=g*dt;S.pos.y+=S.vy*dt;S.pos.addScaledVector(S.vel,dt);
  const gy=groundAt(S.pos.x,S.pos.z);if(S.pos.y<=gy&&S.vy<0){S.pos.y=gy;BODY_L.legV+=Math.min(14,-S.vy*2.2);S.air=false;S.vy=0;S.landT=now}}
 else{
  let push=0;
  if(GL.kind==='caster2')casterSim(dt,inp.lx||0,sp);
  else if(GL.kind==='snake')snakeSim(dt,inp,sp);
  else if(WIGGLE[GL.kind]){const V=WIGGLE[GL.kind],w=Math.PI*2*V.HZ;GL.ph=GL.amp>.02?GL.ph+dt*w:Math.PI*.27;   // it starts mid-swing, or the first flip would send you off to one side
   /* how far to turn the wheels so the back end swings REACH to each side: less the faster you roll, and never so much that it would throw you */
   const v=Math.max(sp,.8),rate=Math.min(V.REACH/V.A*w,.9*9.8/v),turn=Math.min(V.MOST,rate*V.A*(GL.one?2:1)/v)*GL.amp;
   GL.st=GL.one?[0,Math.sin(GL.ph)*turn]:[-Math.sin(GL.ph-V.DELAY*w)*turn,Math.sin(GL.ph)*turn];
   /* the push. A foot shoving the back end sideways off a wheel that holds: the part of that shove that points forward is how fast the end is swinging against how fast you roll. Holding a turn is
      not swinging, so only the back and forth counts (what is left after the slow part, lp). Your own flicks of the stick swing it just the same */
   const u=(S.yawV||0)*V.A;GL.lp+=(u-GL.lp)*Math.min(1,dt*3);const swing=u-GL.lp;GL.swing=swing;GL.work=Math.min(1,Math.max(0,GL.work-dt*1.6)+Math.abs((inp.lx||0)-GL.wasX)*.6);GL.wasX=inp.lx||0;
   const on=Math.max(GL.amp,GL.work),s1=Math.abs(swing)+(sp<1?.55*GL.amp*(1-sp):0);if(sp<FEEL.push)push=V.F*9.8*on*s1/Math.hypot(sp,s1,.05);
   S.vel.x+=cy*push*dt;S.vel.z-=sy*push*dt;sp=Math.hypot(S.vel.x,S.vel.z);
   if(GL.one&&Math.cos(S.yaw)*S.vel.x-Math.sin(S.yaw)*S.vel.z<-.2)S.yaw+=Math.PI;   // casters only trail one way: rolled backwards, they flip round and that end is the front
   truckSteer(dt,inp.lx,sp)}
  else{iceSteer(dt,inp,sp,GL.kind==='ice1'&&go);if(GL.kind==='ice')icePush(dt,inp,go)}
  sp=Math.hypot(S.vel.x,S.vel.z);
  if(stop&&sp>0)S.vel.multiplyScalar(Math.max(0,sp-GLIDE.STOP*9.8*stop*dt)/sp);
  sp=Math.hypot(S.vel.x,S.vel.z);if(sp>0){const loss=FEEL.coast*dt+.0012*sp*sp*dt;S.vel.multiplyScalar(Math.max(0,sp-loss)/sp)}
  const G=groundGrad(S.pos.x,S.pos.z);S.vel.x-=g*G.x*dt;S.vel.z-=g*G.z*dt;const gy=groundAt(S.pos.x,S.pos.z);
  if(S.pos.y>gy+.08){S.air=true;S.vy=0;S.tt=0;GL.spin=0}else S.pos.y+=(gy-S.pos.y)*Math.min(1,Math.abs(gy-S.pos.y)<.08?1:dt*10);S.pos.addScaledVector(S.vel,dt)}
 if(GL.kind==='ice')strideFollow(dt);collide();S.crouch=S.air?0:Math.max(GL.crouch,S.crouch-dt*4);bodyRide(dt,inp)}

/* the stride (worked out with Beatrice, 29 Dec, on a skater made of real parts: tools/physics/hand.py, docs/ROADMAP.md 1.16 to 1.21).
   The riding foot stays straight, planted and under you. The other turns out on the ice and pushes sideways and back, straight across its own blade; it lifts, comes in next to the riding foot and plants,
   and only then does the riding foot turn out and push. A blade only slides along itself, so rolling at v the leg goes out at v x sin(turn): nearly across when slow, a little when fast, and you get
   the same work out of every push however fast you go. From a standstill the first push of each foot is a T-push: turned right across, behind the other heel, pushing straight back.
   PUSH: how hard a leg pushes, in g (PUSH_T: in a T-push): far more than a person can, to keep up with the skateboard. D, DT: how far, in metres. TP, TR, TS: seconds to push, to come back in, to step into the T */
const STRIDE={PUSH:6,PUSH_T:2.4,D:.52,DT:.36,TP:.34,TR:.18,TS:.16,MOST:1.15,HEEL:.16,NEAR:.075,LIFT:.09,OPEN:.45,LOW:.13};
const SK8={f:[],n:0,open:0,arm:0,sway:0,low:0,go:false};
function iceRest(){const old=SK8.f;SK8.f=[1,-1].map((sd,i)=>({sd,p:old[i]&&old[i].p,v:old[i]&&old[i].v,st:'ride',t:0,e:0,turn:0,T:false,x:0,z:STRIDE.NEAR,y:0,yaw:0}));SK8.n=0;SK8.go=false}
function icePush(dt,inp,go){const K=STRIDE,c=Math.cos(S.yaw),q=Math.sin(S.yaw),v=Math.max(0,c*S.vel.x-q*S.vel.z),F=SK8.f;let push=0;
 if(go&&!SK8.go&&F.every(f=>f.st==='ride'))SK8.n=v<1?0:v>2.2?2:SK8.n<2?2:SK8.n&1?3:2;SK8.go=go;   // from a standstill it starts with the T-pushes
 F.forEach((f,i)=>{const o=F[1-i];f.t+=dt;
  if(f.st==='ride'&&go&&o.st==='ride'&&o.t>=.02&&i===(SK8.n&1)){f.t=0;f.e=0;if(SK8.n<2){f.st='step';f.T=true;f.turn=Math.PI/2}else{f.st='push';f.T=false;f.turn=Math.asin(Math.min(Math.sin(K.MOST),K.D/(K.TP*.82)/Math.max(.2,v+.2)))}SK8.n=SK8.n<5?SK8.n+1:SK8.n-1}
  else if(f.st==='step'&&f.t>=K.TS){f.st='push';f.t=0;f.e=0}
  else if(f.st==='push'&&(f.T?f.e>=K.DT||f.t>.9:f.t>=K.TP)||f.st==='push'&&!go&&f.t>.12){f.st='air';f.t=0}
  else if(f.st==='air'&&f.t>=K.TR){f.st='ride';f.t=0;f.T=false;f.e=0}
  const s=Math.sin(f.turn),k=Math.cos(f.turn);let x=0,z=K.NEAR,y=0,yaw=0;
  if(f.st==='step'){const u=f.t/K.TS;yaw=f.turn*SM(u,0,.8);x=-K.HEEL*SM(u,0,1);y=.07*Math.sin(Math.PI*Math.min(1,u))}
  else if(f.st==='push'){f.e+=Math.max(.25,v)*s*dt;if(!f.T)f.e=Math.min(K.D*1.1,f.e);const u=f.T?.5:f.t/K.TP;yaw=f.turn*(f.T?1:SM(u,0,.22));x=-(f.T?K.HEEL+f.e:f.e*s);z=K.NEAR+(f.T?0:f.e*k);
   if(go&&v<FEEL.push)push+=(f.T?K.PUSH_T:K.PUSH)*9.8*s*(f.T?SM(f.t,0,.06):SM(u,.06,.24)*(1-SM(u,.88,1)))}
  else if(f.st==='air'){const u=1-SM(f.t/K.TR,0,.96);yaw=f.turn*u;x=-(f.T?K.HEEL+f.e:f.e*s)*u;z=K.NEAR+(f.T?0:f.e*k)*u;y=K.LIFT*Math.sqrt(Math.max(0,Math.sin(Math.PI*Math.min(1,f.t/K.TR))))}
  f.x=x;f.z=z;f.y=y;f.yaw=yaw});
 S.vel.x+=c*push*dt;S.vel.z-=q*push*dt;
 /* weight over the riding foot, the hips open toward a T-push, the arm on the other side swings out, and the whole of you sits low */
 const w=F.map(f=>f.st==='push'||f.st==='step'?1:0),T=F.map((f,i)=>f.T&&f.st!=='ride'?w[i]:0);const to=(n,g,w)=>{const V=n+'V';SK8[V]=(SK8[V]||0)+(w*w*(g-SK8[n])-2*w*(SK8[V]||0))*dt;SK8[n]+=SK8[V]*dt};to('arm',(w[0]-w[1])*(go?1:.5),8);to('open',K.OPEN*(T[0]-T[1]),13);to('sway',(w[1]-w[0])*K.NEAR*.9,13);to('low',go||F.some(f=>f.st!=='ride')?K.LOW:.03,8)}
/* an arm on skates. When a leg pushes, the arm on that side swings forward and across, bent, and the other goes back and out, nearly straight. The hand goes along an arc from the shoulder,
   and the elbow always bends the way an elbow does for where the arm points (back when it hangs, down when it reaches forward, up when it is behind), so it can never flip over */
function skateArm(side,sh,f,ex,sx){const right=(side==='F')!==$('regular').checked,m=GL.kind==='ice'?SK8.arm:Math.sin(GL.ph*Math.PI*2)*GL.amp*.8,a=Math.max(-1,Math.min(1,right?m:-m)),out=.17-.14*a-.01*a*a,down=.40-.05*a-.15*a*a,fwd=.12+.33*a-.13*a*a,d=new THREE.Vector3(0,-down,0).addScaledVector(ex,sx*out).addScaledVector(f,fwd),u=d.clone().normalize();
 return {hand:sh.clone().add(d),pole:new THREE.Vector3(0,-u.dot(f),0).addScaledVector(f,u.y).addScaledVector(ex,sx*.4).normalize()}}
/* where the feet are drawn: the stride, the scissor of a turn, the hockey stop or a jump, and from any of these to any other without a jump (each foot follows on a stiff, dead spring) */
function strideFollow(dt){const turn=Math.max(-1,Math.min(1,RIG.body/.45)),st=GL.stop,w=52;
 for(const f of SK8.f){const in_=f.sd*turn>0?1:-1,t=Math.abs(turn)*(f.st==='ride'?1:.35);let x=f.x+(in_>0?.17:-.14)*t,z=f.sd*(f.z+.05*t+.04*st),y=f.y,yaw=f.sd*f.yaw;
  if(st>.02){yaw=yaw*(1-st)+1.15*st;x+=f.sd*-.13*st;z=z*(1-st)+f.sd*.06*st+.05*st}
  if(S.air){x=f.sd*.05;z=f.sd*.09;y=.06+.05*(f.sd>0?1:0);yaw=0}
  const g=[x,z,y,yaw];if(!f.p){f.p=g.slice();f.v=[0,0,0,0]}for(let i=0;i<4;i++){const k=i===2?w*1.3:f.st==='ride'?w*.55:w,n=2,h=dt/n;for(let m=0;m<n;m++){f.v[i]+=(k*k*(g[i]-f.p[i])-2*k*f.v[i])*h;f.p[i]+=f.v[i]*h}}}}
function strideFeet(){const L=SK8.f.map(f=>({x:f.p?f.p[0]:0,z:f.p?f.p[1]:f.sd*STRIDE.NEAR,y:Math.max(0,f.p?f.p[2]:0),yaw:f.p?f.p[3]:0,sd:f.sd}));return {R:L[0],L:L[1],sway:SK8.sway,low:SK8.low}}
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
 pivot.quaternion.setFromUnitVectors(YAX,S.gN).multiply(_qy.setFromAxisAngle(YAX,S.yaw));const a=Math.cos(S.yaw)*S.vel.x-Math.sin(S.yaw)*S.vel.z;RIG.tv=a<-.05&&GL.kind!=='snake'?-1:1;RIG.lean=0;RIG.body=BODY_L.roll*RIG.tv;
 trickRot.rotation.set(0,0,0);trickRot.position.set(0,0,0);
 const V=GL.kind==='snake'?WIGGLE.snake1:WIGGLE[GL.kind];GL.feet=null;let off=0;
 const face=()=>{GL.yawLP+=Math.atan2(Math.sin(S.yaw-GL.yawLP),Math.cos(S.yaw-GL.yawLP))*.07;return -Math.max(-.6,Math.min(.6,Math.atan2(Math.sin(S.yaw-GL.yawLP),Math.cos(S.yaw-GL.yawLP))))*.75};
 if(GL.kind==='caster2'){off=face();[[GL.pf,GL.df],[GL.pb,GL.db]].forEach(([t,d],i)=>{const e=CAST.ends[i];e.d.rotation.x=t;e.sw.rotation.y=-d;e.w.children[0].rotation.y-=a/.036*.016});CAST.g.position.y=.008;GL.feet={F:[GL.pf,0],B:[GL.pb,0]}}
 if(V){const tv=RIG.tv,e0=[S.lean,-S.leanB*V.back],turn=[0,1].map(i=>Math.atan(Math.sin(e0[i])*V.P)*tv+(i?-1:1)*GL.st[i]);   // where each end's wheels point, + = right
  /* you stay facing the way you go while the board works from side to side under you */
  off=face();
  if(GL.one){turn.forEach((t,i)=>{const e=CAST.ends[i],q=i?'b':'f';GL[q]+=(t*V.TWIST-GL[q])*.3;e.d.rotation.x=GL[q];e.sw.rotation.y=-t*1.1;e.w.children[0].rotation.y-=a/.036*.016});CAST.g.position.y=.008;GL.feet={F:[GL.f,0],B:[GL.b,0]}}
  else{turn.forEach((t,i)=>{const e=SNAKE.ends[i];e.d.rotation.y=-t;for(const w of e.ws)w.children[0].rotation.y-=a/.032*.016});SNAKE.g.position.y=.006;GL.feet={F:[0,turn[0]],B:[0,turn[1]]}}}
 RIDER.yawOff=GL.ice?($('regular').checked?Math.PI/2:-Math.PI/2)-(GL.kind==='ice'?SK8.open:0):off;RIDER.press=0}
/* skates: where each foot is, in the board's own frame (x ahead, z right), its height over the ice, and how far it points out */
function iceFeet(){if(GL.kind==='ice')return strideFeet();const L=[],amp=GL.amp,turn=Math.max(-1,Math.min(1,RIG.body/.45)),st=GL.stop;
 for(const sd of [1,-1]){const q=((GL.ph*2+(sd>0?0:1))%2),out=q<.6?ease(q/.6):q<1.1?1-ease((q-.6)/.5):0,up=q>=.6&&q<1.1?Math.sin(Math.PI*(q-.6)/.5):0,in_=sd*turn>0?1:-1,t=Math.abs(turn);
  const o={x:-.2*out*amp+(in_>0?.17:-.14)*t*(1-amp*.5),z:sd*(.1+.4*out*amp+.05*t+.04*st),y:.13*up*amp,yaw:sd*.5*out*amp+(q<1.1?0:0),sd};
  if(st>.02){o.yaw=o.yaw*(1-st)+1.15*st;o.x+=sd*-.13*st;o.z=o.z*(1-st)+sd*.06*st+.05*st}   // the hockey stop: both blades turned across
  if(S.air){o.x=sd*.05;o.z=sd*.09;o.y=.06+.05*(sd>0?1:0);o.yaw=0}L.push(o)}
 const sway=Math.sin(GL.ph*Math.PI*2)*-.13*amp;return {R:L[0],L:L[1],sway}}
function glideFeet(W,sole){const I=iceFeet(),right=$('regular').checked?'B':'F',out={hip:null,F:null,B:null,yF:0,yB:0},base=S.air?-FEEL.hover:-FEEL.hover;
 for(const [o,s] of [[I.R,right],[I.L,right==='F'?'B':'F']]){out[s]=W(new THREE.Vector3(o.x-SKIN.halfL*.5||0,base+GLIDE.BLADE+sole+o.y,o.z));out['y'+s]=o.yaw}
 out.hip=W(new THREE.Vector3(-.03-.05*GL.stop,-(I.low||0),I.sway)).sub(W(new THREE.Vector3()));return out}
/* the blades hang under the boots */
function glideShoes(){if(!GL.ice||!J.footF)return;for(const [i,s] of [[0,'F'],[1,'B']]){const g=BLADES[i],t=J['toe'+s].clone();t.y=0;t.normalize();const up=new THREE.Vector3(0,1,0).applyAxisAngle(new THREE.Vector3(Math.cos(S.yaw),0,-Math.sin(S.yaw)),RIG.body*.55),r=new THREE.Vector3().crossVectors(t,up).normalize(),u=new THREE.Vector3().crossVectors(r,t);
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(t,u,r));g.position.copy(J['foot'+s]).addScaledVector(u,-(SKIN.ready?SKIN.ankH:.032)-GLIDE.BLADE).addScaledVector(t,(SKIN.halfL||.1)*.6)}}
