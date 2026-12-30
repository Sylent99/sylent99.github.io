/*
 * Manca: skate controls
 * Copyright (c) 2026 Sylent99. All rights reserved.
 *
 * This file is NOT open source. It holds the game's own control scheme: the trick grammar (the order of
 * the face buttons spells the trick; A is the tail pop, Y the nose pop), the triggers as feet (how far you
 * pull is how much weight: manuals part-way, pop prep all the way, the back-foot swing for reverts and
 * powerslides), pace-timed tricks, flip rolls, underflips, late tricks, catches, impossibles, the
 * rapid-combo landing buffer, the grind choice by feet, and the rider animation driven by all of it.
 *
 * You may read it, and play it on the website. You may not copy, modify, reuse or redistribute any of it,
 * in whole or in part, without written permission. See licensing/LICENSING.md of the repository.
 */
   // the wheels sit on the ground (the old hover slider is gone)

/* ---------------------------------------------------------------- the trick book (Beatrice's design)
   tokens: A B X Y, and Xh / Bh when X or B was held before A.
   flip: +1 kickflip roll, -1 heelflip roll. spin: board yaw in degrees, + = backside, - = frontside. */
const BOOK={
 'A':{name:'Ollie'},'AA':{name:'Big ollie',pop:1.35},'AAB':{name:'Big kickflip',pop:1.35,flip:1},'AAX':{name:'Big heelflip',pop:1.35,flip:-1},'AB':{name:'Kickflip',flip:1},'AX':{name:'Heelflip',flip:-1},
 'XA':{name:'Pop shove-it',spin:180},'BA':{name:'Frontside pop shove-it',spin:-180},
 'XB':{name:'Coconut wheelie',coco:1},'BX':{name:'Coconut wheelie',coco:-1},   // no pop: the feet tip the board up onto one edge's wheels (the last button is the edge)
 'BB':{name:'No-comply',pop:.55,style:'nocomply'},'XX':{name:'Fastplant',pop:.85,style:'fastplant'},
 'XAB':{name:'Varial kickflip',spin:180,flip:1},'XAX':{name:'Inward heelflip',spin:180,flip:-1},
 'BAX':{name:'Varial heelflip',spin:-180,flip:-1},'BAB':{name:'Hardflip',spin:-180,flip:1},
 'XhA':{name:'360 pop shove-it',spin:360},'BhA':{name:'Frontside 360 pop shove-it',spin:-360},
 'XhAB':{name:'Tre flip',spin:360,flip:1},'XhAX':{name:'360 inward heelflip',spin:360,flip:-1},
 'BhAX':{name:'Laser flip',spin:-360,flip:-1},'BhAB':{name:'360 hardflip',spin:-360,flip:1},
 'Y':{name:'Crack nollie',pop:.6,nollie:true,needs:'a crack or a lip'}};
const ORDER=Object.keys(BOOK);
let MIR=store.get('mirror',{});   // per trick: {flip:bool, spin:bool}
const tokStr=a=>a.join('');
/* nollies: hold Y to set up (your thumb is on Y), let go, then you have nollieWin (0.5 s) to do any trick from the
   normal book; it comes out as its nollie version (A = nollie, A B = nollie kickflip, X A = nollie shove-it…).
   A quick tap of Y is a Crack nollie, which needs a crack or a lip. */
const activeBook=()=>BOOK;
const prefixTokens=t=>{const s=tokStr(t);return Object.keys(activeBook()).some(k=>k!==s&&k.startsWith(s))};   // this frame's joints (world), for the skinned skater
/* while the board is flipping (or wrapping), the feet's "on the board" spots are worked out on a level board: otherwise a
   foot still half on the board gets carried round with it and wraps. The flip itself always ends level, so nothing jumps. */
const _lvQ=new THREE.Quaternion(),_svQ=new THREE.Quaternion(),_lvE=new THREE.Euler();
function riderPose(dt){const tr=S.trick,lv=!BIKE.on&&S.air&&tr&&!tr.caught&&(tr.flip||tr.imp)&&S.tt<Math.max(tr.flip?tr.ft0+tr.fd:0,tr.imp?tr.imp.t0+tr.imp.d:0);
 if(lv){_svQ.copy(trickRot.quaternion);_lvE.set(0,trickRot.rotation.y,0,'YZX');trickRot.quaternion.setFromEuler(_lvE);trickRot.updateMatrix()}
 riderPose0(dt);
 if(lv){trickRot.quaternion.copy(_svQ);trickRot.updateMatrix()}}
function riderPose0(dt){
 if(BIKE.on&&SKIN.ready){const MM=RIDER.meshes;for(const n in MM)if(MM[n]&&MM[n].isObject3D)MM[n].visible=false;if(SKIN.root)SKIN.root.visible=false;bikeRiderPose(dt);return}
 const M=RIDER.meshes,toe=$('regular').checked?1:-1;   // goofy faces -z (its toe side), regular +z
 trickRot.updateMatrix();pivot.updateMatrixWorld(true);
 const W=v=>v.clone().applyMatrix4(pivot.matrixWorld);                       // pivot frame → world
 const onDeck=(x,z,lift=0)=>W(new THREE.Vector3(x,deckY(x)+.032+lift,z).applyMatrix4(trickRot.matrix));   // board frame → world
 // rider frame (in pivot frame): ex = toward the front foot, ez = toward the heels; turns with reverts, not with shoves
 const toeS=S.manual&&S.manual.toe;
 const rv=(S.wind&&!S.air?-Math.max(-1.1,Math.min(1.1,S.wind.w*.22)):0)+(S.revert?Math.PI*S.revert.dir*ease(S.revert.t/.35):0)+(S.slide?S.slide.off*.55:0)+(toeS?toeS.a:0),ry=RIDER.yawOff+rv;
 const ex=new THREE.Vector3(Math.cos(ry),0,-Math.sin(ry)),ez=new THREE.Vector3(Math.sin(ry),0,Math.cos(ry));
 const rf=(x,y,z)=>new THREE.Vector3().addScaledVector(ex,x).addScaledVector(ez,z).add(new THREE.Vector3(0,y,0));   // rider-frame offset in pivot frame
 const tr=S.trick,tt=S.tt;let kt=0,trEnd=0;
 if(tr){trEnd=Math.max(tr.under?tr.under.t0+tr.under.d:0,tr.flip?tr.ft0+tr.fd:0,tr.spin?tr.st0+tr.sd:0,tr.imp?tr.imp.t0+tr.imp.d:0,tr.hosp?tr.hosp.t0+tr.hosp.d:0)||tr.t0+FEEL.flipT;   // when the whole trick (every extra flip included) is done
  kt=clamp01((tt-tr.t0)/Math.max(.05,trEnd-tr.t0))}   // so the feet stay off through doubles, rolls and re-timing
 // which way the board is turned under the rider right now (spins included): the feet always go to whichever end is
 // under them (front foot to the end that's in front), so they never cross when catching a shove-it
 const spinNow=tr&&S.air?tr.spin*Math.PI/180*(()=>{const k=clamp01((tt-tr.st0)/(tr.sd||FEEL.flipT));return tr.flip||tr.sFrom?spinCurve(k,tr.sFrom||0):ease(k)})():0,sb=Math.cos(spinNow-(GL.ice?0:RIDER.yawOff))>=0?1:-1;
 const toBoardX=x=>x*sb,toBoardZ=z=>z*sb,fromBoardZ=z=>z*sb;
 // where each foot sits on the deck (rider x), with the pop's slide
 let fx=GL.one?.24:/^snake/.test(GL.kind)?.3:.17,bx=GL.one?-.24:-.3;   // on the wigglers: the middle of each deck
 if(tr&&S.air){const sl=ease(clamp01((tt-FEEL.rocketT*.5)/FEEL.levelT));if(tr.nollie){bx-=.1*sl;fx=.3}else{fx+=.12*sl}}
 const fz=(RIDER.press||0)*toe*.032,fs=S.air?0:Math.abs(RIDER.press||0)*.03;
 let aF=onDeck(toBoardX(fx+fs),toBoardZ(fz)),aB=onDeck(toBoardX(bx-fs*.5),toBoardZ(fz*.8));
 const darkS=S.grind&&GPOSE[S.grind.type].dark;
 if(darkS){aF=W(new THREE.Vector3(toBoardX(.2),-.085,0).applyMatrix4(trickRot.matrix));aB=W(new THREE.Vector3(toBoardX(-.2),-.085,0).applyMatrix4(trickRot.matrix))}   // darkslide: on the trucks of the upturned board
 if(S.manual&&S.manual.type==='casper'){aB=W(new THREE.Vector3(toBoardX(-.32),-.06,0).applyMatrix4(trickRot.matrix))}   // back foot on the tail's underside (facing up); front foot stays under the nose
 if(S.manual&&(S.manual.type==='primo'||S.manual.type==='coco')){const sd=S.manual.side;
  if(S.manual.toe){aF=W(new THREE.Vector3(toBoardX(TRUCK.WB/2),-.07,sd*-.1).applyMatrix4(trickRot.matrix));   // on the top front wheel
   aB=aF.clone().add(W(rf(-.3,.18,0)).sub(W(new THREE.Vector3())))}   // back foot off, held up behind you (turns with you)
  else{aF=W(new THREE.Vector3(toBoardX(.15),.006,sd*-.135).applyMatrix4(trickRot.matrix));aB=W(new THREE.Vector3(toBoardX(-.2),.006,sd*-.135).applyMatrix4(trickRot.matrix))}}
 // free targets (world), relative to the hips; and how far each foot is off the board
 const crouch=S.crouch,airT=S.air?Math.sin(Math.PI*clamp01(tt/.75)):0;
 /* the feet: slowly rolling they do the steering. Pressing the toes or the heels tips the deck, so they slide toward that edge, the other end of the foot comes up, and the front foot turns into the curve */
 const press=S.air||S.grind?0:Math.max(-1,Math.min(1,S.lean*RIG.tv/.3))*(ez.z*toe),fm=RIDER.press=(RIDER.press||0)+(press-(RIDER.press||0))*Math.min(1,dt*16);
 const pull=Math.abs(Math.sin(RIG.body)),inT=Math.sin(RIG.body)*(ez.z*toe);   // inT: leaning in over the toes (+) or sitting back over the heels (-)
 let hipH=.87-.33*Math.max(-.05,BODY_L.leg)-.16*airT-(inT>0?.1:.03)*pull;
 const stK=S.stompLeg?1-clamp01(S.stompLeg.t/.25):0;hipH+=.12*stK;   // stomp: the legs kick straight, driving the board down
 const flipping=tr&&(tr.flip||tr.spin||tr.imp||tr.hosp)&&(tr.added||!['BB','XX'].includes(tr.key))&&S.air;
 let wF=0,wB=0;const offF=new THREE.Vector3(),offB=new THREE.Vector3();
 const footUp=SKIN.on&&SKIN.ready?SKIN.ankH:.032,floorY=S.rm?W(new THREE.Vector3(0,-R_OFF+footUp,0)).y:groundAt(S.pos.x,S.pos.z)-R_OFF+footUp;   // a planted foot stands on the real ground (the board doesn't float any more)
 let plantF=null,plantB=null,handF=null,handB=null;
 if(flipping){const k=kt,nol=tr.nollie;   // in a nollie the feet swap jobs: front foot pops, back foot flicks, front foot scoops
  const many=Math.abs(tr.flip||0)>=2||tr.imp,o1=many?.86:.68,o2=many?.97:.95;   // more than one flip: the feet stay off until the last one is nearly round
  const wLead=bump(k,0,.18,o1,o2),wTrail=bump(k,.06,.24,o1+.02,Math.min(.99,o2+.02));wF=nol?wTrail:wLead;wB=nol?wLead:wTrail;hipH-=.12*bump(k,0,.25,.6,1);
  if(tr.flip){const side=fromBoardZ(Math.sign(tr.flip)),f=Math.sin(Math.PI*clamp01(k/.4));
   if(tr.style==='nocomply'){wB=bump(k,0,.1,.82,.97);offB.copy(rf(-.08,.16,side*.3)).multiplyScalar(Math.max(f,.5))}   // no-comply: the back foot flicks and stays clear of the board
   else if(nol)offB.copy(rf(-.1,.08,side*.3)).multiplyScalar(f);else offF.copy(rf(.1,.08,side*.3)).multiplyScalar(f)}
  if(tr.imp){const wrapF=tr.imp.front?!tr.nollie:!!tr.nollie,up=bump(k,0,.12,.85,.97);   // impossible: the wrapping foot rides the board round, the other lifts clear
   if(wrapF){wF=0;wB=up;offB.copy(rf(-.08,.12,0)).multiplyScalar(up)}else{wB=0;wF=up;offF.copy(rf(.08,.12,0)).multiplyScalar(up)}}
  if(tr.hosp){const nolH=!!tr.nollie,off=bump(k,0,.1,.88,.97);   // hospital flip: the scooping foot (front; back in a nollie) rides the board round, the other is off the whole time
   if(nolH){wB=0;wF=off;offF.copy(rf(.12,.16,0)).multiplyScalar(off)}else{wF=0;wB=off;offB.copy(rf(-.12,.16,0)).multiplyScalar(off)}}
  if(tr.spin&&!tr.imp){const sc=Math.sin(Math.PI*clamp01(k/.35));
   // the scoop: the foot slides off its end of the board (back foot back off the tail, front foot forward off the nose)
   // and only drifts a little toward the side the board turns, so the feet never cross
   if(nol){const side=fromBoardZ(-Math.sign(tr.spin));offF.copy(rf(.13,-.02,side*.17)).multiplyScalar(sc)}
   else{const side=fromBoardZ(Math.sign(tr.spin));offB.copy(rf(-.13,-.02,side*.17)).multiplyScalar(sc)}}}   // back and to the side it turns (right on a backside scoop)
 let ncHold=0;
 if(tr&&S.air&&tr.style==='nocomply'){
  // the front (right, goofy) foot stays planted on the ground until the catch: with a trick, as it finishes; without, as you come down
  const drop=S.pos.y-FEEL.hover,turning=tt<trEnd-.03,hold=turning&&!tr.caught?1:tr.added?1-clamp01((kt-.72)/.2):(S.vy<0&&drop<.25?clamp01(drop/.25):1);
  const k=clamp01(tt/.12)*hold;ncHold=k;const p=W(rf(.12,0,toe*-.32));p.y=floorY;plantF=p;wF=k;offF.set(0,0,0)}   // steps off on the heel side
 // no-comply blending: the plant and the body turn ease out over the catch and landing instead of snapping back
 {const tgt=ncHold;RIDER.nc=(RIDER.nc||0)+(tgt-(RIDER.nc||0))*Math.min(1,dt*(tgt>(RIDER.nc||0)?25:6));
  if(tgt>.001&&plantF){pivot.updateMatrixWorld();RIDER.ncPL=pivot.worldToLocal(plantF.clone())}   // remembered on the board's frame, so it travels with you
  ncHold=RIDER.nc;
  if(tr&&S.air&&tr.style==='nocomply')wF=ncHold;
  else if(ncHold>.01&&RIDER.ncPL){plantF=W(RIDER.ncPL);plantF.y=Math.min(plantF.y,floorY+.15);wF=Math.max(wF,ncHold);offF.set(0,0,0)}}
 if(tr&&S.air&&tr.style==='fastplant'){const k=bump(tt,0,.1,.35,.5);wB=Math.max(wB,k);const p=W(rf(-.38,0,toe*-.25));p.y=floorY;plantB=p;handF=onDeck(toBoardX(.33),0,.01)}
 if(S.grab){const g=S.grab;hipH-=.12;
  if(g==='Indy')handB=onDeck(toBoardX(-.04),toBoardZ(toe*.11),-.01);
  else if(g==='Melon')handF=onDeck(toBoardX(.02),toBoardZ(-toe*.11),-.01);
  else if(g==='Tail grab')handB=onDeck(toBoardX(-.36),toBoardZ(0),-.01);
  else if(g==='Nose grab')handF=onDeck(toBoardX(.36),toBoardZ(0),-.01);
  else{handF=onDeck(toBoardX(.12),toBoardZ(toe*.11),-.01);hipH-=.06}}
 // hips over the middle of the board, a bit back; lean with the deck
 const centre=W(new THREE.Vector3(0,0,0).applyMatrix4(trickRot.matrix));
 if(toeS){centre.x=aF.x;centre.z=aF.z;centre.add(W(rf(.05,0,0)).sub(W(new THREE.Vector3())))}   // toe spin: you're over the wheel
 /* a carve pulls you outward, so you lean in over the inside edge, by how hard it pulls (RIG.body): the board tips a little, you tip a lot */
 const lead=(GL.ice?1:Math.cos(RIDER.yawOff))*RIG.tv>=0?1:-1;   // which foot is toward the way you roll
 const tk=inT>0?.62:.8,tip=h=>W(new THREE.Vector3(0,(Math.cos(RIG.body*tk)-1)*h,Math.sin(RIG.body*tk)*h)).sub(W(new THREE.Vector3())).add(W(rf(GL.ice?0:BODY_L.pitch*lead*h*.7,0,toe*(inT<0?.16*inT:.05*inT))).sub(W(new THREE.Vector3())));   // over the heels the hips sit back further than over the toes
 const hips=centre.clone().add(W(rf(-.05,hipH,toe*.02)).sub(W(new THREE.Vector3()))).add(tip(hipH));
 if(!S.air&&S.hip)hips.add(W(new THREE.Vector3(0,0,S.hip*RIG.tv*.8)).sub(W(new THREE.Vector3())));   // the hips go where the pump sends them (ride.js, PUMP)
 /* no-comply: the skater stays down on the planted foot while the board pops up front; the body only rises to the board
    (a hop if it's up high) as the trick comes in to be caught */
 if(ncHold>0){const g=W(new THREE.Vector3(0,FEEL.hover-S.pos.y,0));const low=g.clone().add(W(rf(-.05,.7,toe*.02)).sub(W(new THREE.Vector3())));
  hips.lerp(low,ncHold)}
 /* the skinned rider's feet: its ankle sits ankH above whatever it stands on, and back from the middle of its shoe by halfL
    (the box shoes were placed by their middle). Casper: front foot hooked under the nose, back foot on the tail's
    underside. Primo: both feet on the up-facing rail, over the trucks */
 if(SKIN.on&&SKIN.ready&&!(S.manual&&S.manual.toe)){
  const W0=W(new THREE.Vector3()),dirW=v=>W(v.clone().applyQuaternion(trickRot.quaternion)).sub(W0).normalize();
  const upB=dirW(new THREE.Vector3(0,1,0)),fac0=W(ez).sub(W0).multiplyScalar(toe),ex0=W(ex).sub(W0);
  const place=(c,n,sx,h)=>{const t=fac0.clone().addScaledVector(ex0,sx>0?.45:.15);t.addScaledVector(n,-t.dot(n)).normalize();return c.addScaledVector(n,h).addScaledVector(t,-SKIN.halfL)};
  const B=(x,y,z)=>W(new THREE.Vector3(x,y,z).applyMatrix4(trickRot.matrix));
  const m=S.manual&&S.manual.type;
  if(m==='casper'){aF=place(B(toBoardX(.22),deckY(.22),0),upB,1,.045);aB=place(B(toBoardX(-.33),deckY(-.33)-.026,0),upB.clone().negate(),-1,SKIN.ankH)}
  else if(m==='primo'||m==='coco'){const sd=S.manual.side,n=dirW(new THREE.Vector3(0,0,-sd));
   aF=place(B(toBoardX(TRUCK.WB/2),.006,-sd*.105),n,1,SKIN.ankH);aB=place(B(toBoardX(-TRUCK.WB/2),.006,-sd*.105),n,-1,SKIN.ankH)}
  else if(darkS){const n=upB.clone().negate();aF=place(B(toBoardX(.2),-.06,0),n,1,SKIN.ankH);aB=place(B(toBoardX(-.2),-.06,0),n,-1,SKIN.ankH)}
  else{const lift=v=>v.addScaledVector(upB,-.032);aF=place(lift(aF),upB,1,SKIN.ankH);aB=place(lift(aB),upB,-1,SKIN.ankH)}}
 /* pushing (ride.js, KICK): the foot you stand on turns along the board, the other works on the ground beside it. A foot is placed by the middle of its shoe, so it turns on the spot */
 const kO=GL.kind==='board'?KK.open:0,kW=GL.kind==='board'?KK.w:0,kF=GL.kind==='board'?KK.fold:0,kick={F:null,B:null};
 if(kO>.001||kW>.001||KK.mid>.001&&GL.kind==='board'){const W0=W(new THREE.Vector3()),go=W(ex).sub(W0).multiplyScalar(KK.lead),fc=W(ez).sub(W0).multiplyScalar(toe),ac=q=>fc.clone().addScaledVector(W(ex).sub(W0),q).normalize(),hl=SKIN.on&&SKIN.ready?SKIN.halfL:0;
  const st=KK.lead>0?'F':'B',pu=st==='F'?'B':'F',dS=ac(st==='F'?.45:.15),nS=dS.clone().multiplyScalar(1-ease(kO)).addScaledVector(go,ease(kO)).normalize(),dP=ac(pu==='F'?.45:.15),nP=dP.clone().multiplyScalar(1-ease(KK.turn)).addScaledVector(go,ease(KK.turn)).normalize();
  const swing=(a,d,n)=>a.addScaledVector(d,hl).addScaledVector(n,-hl);swing(st==='F'?aF:aB,dS,nS);const p=pu==='F'?aF:aB;swing(p,dP,nP);if(pu==='B')p.add(W(rf(.18*KK.mid*KK.lead,0,0)).sub(W0));
  /* off the board: the sole at KK's x, z, y; the heel comes up about the toes */
  const lift=KK.heel*.6,g=W(rf(KK.lead*KK.x,0,toe*KK.z));g.y=floorY+KK.y+Math.sin(lift)*hl*2.2;g.addScaledVector(nP,-hl*Math.cos(lift)+hl*KK.heel*.5);p.lerp(g,ease(kW));kick[st]=nS;kick[pu]=nP;nP.y-=Math.tan(lift)*kW;nP.normalize();
  hips.add(W(rf(KK.lead*(.08*kO+.02*kF),-.2*kF,toe*.05*kO)).sub(W0))}
 let iceF=null;if(GL.ice){iceF=glideFeet(W,footUp);aF=iceF.F;aB=iceF.B;hips.add(iceF.hip);
  /* a leg is only so long: near its full reach the foot comes in along the ice, gently, so the knee never snaps straight */
  const side_=W(ex).sub(W(new THREE.Vector3()));for(const [ft,q] of [[aF,1],[aB,-1]]){const h=hips.clone().addScaledVector(side_,q*.09),dy=ft.y-h.y,most=Math.sqrt(Math.max(.01,.725-dy*dy)),dx=ft.x-h.x,dz=ft.z-h.z,d=Math.hypot(dx,dz),e0=most*.72;if(d>e0){const n=(e0+(most-e0)*(1-Math.exp(-(d-e0)/(most-e0))))/d;ft.x=h.x+dx*n;ft.z=h.z+dz*n}}}
 // feet: attached ↔ free
 const freeF=hips.clone().add(W(rf(.2,-.5,toe*.02)).sub(W(new THREE.Vector3()))).add(W(offF).sub(W(new THREE.Vector3())));
 const freeB=hips.clone().add(W(rf(-.22,-.5,toe*.02)).sub(W(new THREE.Vector3()))).add(W(offB).sub(W(new THREE.Vector3())));
 const footF=aF.clone().lerp(plantF||freeF,wF),footB=aB.clone().lerp(plantB||freeB,wB);
 let wex=W(ex).sub(W(new THREE.Vector3()));const wez=W(ez).sub(W(new THREE.Vector3()));
 let facing=wez.clone().multiplyScalar(toe);   // world direction the rider faces (toe side)
 const footEx=wex.clone(),footFacing=facing.clone();
 if(ncHold>0){const a=.7*ncHold,c=Math.cos(a),sn=Math.sin(a);   // no-comply: the body turns to open toward the nose
  const f2=facing.clone().multiplyScalar(c).addScaledVector(wex,sn),x2=wex.clone().multiplyScalar(c).addScaledVector(facing,-sn);facing=f2;wex=x2}
 J.face0=facing.clone();
 if(kO>.001){const a=1.2*ease(kO)*KK.lead,c=Math.cos(a),sn=Math.sin(a),f2=facing.clone().multiplyScalar(c).addScaledVector(wex,sn),x2=wex.clone().multiplyScalar(c).addScaledVector(facing,-sn);facing=f2;wex=x2}   // pushing: the hips and chest come round to face the way you go
 const pole=facing.clone().add(new THREE.Vector3(0,.15,0)).normalize();
 for(const [side,foot,sx] of [['F',footF,1],['B',footB,-1]]){
  const hip=hips.clone().addScaledVector(wex,sx*.09);
  const [knee,ank]=ik2(hip,foot,.44,.44,pole);J['foot'+side]=foot;J.pole=pole;
  limb(M['thigh'+side],hip,knee);limb(M['shin'+side],knee,ank);M['knee'+side].position.copy(knee);J['hip'+side]=hip;J['knee'+side]=knee;J['ank'+side]=ank;
  const f=M['foot'+side];f.position.copy(ank);
  // shoes point toward the toes, the front one angled a little toward the nose
  const on=S.air?0:1-(side==='F'?wF:wB),fwd=footFacing.clone().addScaledVector(footEx,(sx>0?.45:.15)+on*Math.abs(fm)*(sx>0?.4:-.12)).normalize();fwd.y-=on*fm*.42;fwd.normalize();if(iceF){fwd.copy(footFacing).applyAxisAngle(_up,-iceF['y'+side]);fwd.y=0;fwd.normalize()}else if(GL.feet&&!S.air){const [tilt,trn]=GL.feet[side];fwd.applyAxisAngle(_up,-trn);fwd.y-=Math.sin(tilt)*(ez.z*toe);fwd.normalize()}else if(kick[side])fwd.lerp(kick[side],S.air?kW:1).normalize();J['toe'+side]=fwd;   // on the wigglers a foot goes with its own deck or plate
  f.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(),fwd,new THREE.Vector3(0,1,0)));
  if(!S.air||(side==='F'?wF:wB)<.5){f.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(wex,0))}}
 M.pelvis.position.copy(hips);J.hips=hips;J.facing=facing;J.wex=wex;J.nc=ncHold;
 const bt=(RIDER.bodyTurn||0)-(S.air?0:RIG.body*.45+RIDER.press*(ez.z*toe)*.12)+(GL.kind==='snake1'?-Math.sin(GL.ph)*.5*GL.amp:GL.kind==='caster'?Math.sin(GL.ph)*.14*GL.amp:S.air?0:-S.th*(GL.kind==='board'?.55:.8));   // on the wigglers the shoulders wind against the feet   // the shoulders' share of the head's turn: the chest comes round, the hips and legs stay put
 const _q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),bt);
 const cfacing=bt?facing.clone().applyQuaternion(_q):facing,cwex=bt?wex.clone().applyQuaternion(_q):wex;
 const chest0=hips.clone().add(new THREE.Vector3(0,.5-.08*crouch,0)).addScaledVector(facing,.07+.1*crouch).addScaledVector(wex,-.02);
 /* the back follows the lean only part of the way: over the toes the chest stays up, over the heels it folds forward to balance the hips */
 const fold=inT<0?-inT*.2:-inT*.03,spine=W(new THREE.Vector3(0,(Math.cos(RIG.body*.45)-1)*.5,Math.sin(RIG.body*.45)*.5)).sub(W(new THREE.Vector3())).addScaledVector(facing,fold).addScaledVector(wex,GL.ice?0:BODY_L.pitch*lead*.25);
 const chest=hips.clone().add(new THREE.Vector3(0,.5-.08*crouch,0)).addScaledVector(cfacing,.07+.1*crouch).addScaledVector(cwex,-.02).add(spine);
 if(iceF)chest.addScaledVector(facing,.17+(GL.kind==='ice'?SK8.low*1.3:0)).add(new THREE.Vector3(0,-.05,0));
 if(kF>.001)chest.addScaledVector(facing,.38*kF).add(new THREE.Vector3(0,-.2*kF,0));   // folded over the front knee
 limb(M.torso,hips,chest);const neckTop=chest.clone().add(new THREE.Vector3(0,.09,0));limb(M.neck,chest,neckTop);
 const head0=chest0.clone().add(new THREE.Vector3(0,.18,0)).addScaledVector(facing,.02);
 const head=neckTop.clone().add(new THREE.Vector3(0,.09,0)).addScaledVector(cfacing,.02);M.head.position.copy(head);
 /* the eyes come from the chest as it would sit with the shoulders square to the road, never from the turned one: your
    own body fading in or out can't move the camera by a millimetre — turning the chest changes what you see, not where
    you see it from */
 RIDER.eye=head0.clone().addScaledVector(facing,.06).add(new THREE.Vector3(0,.02,0));RIDER.wex=wex.clone();RIDER.facing=facing.clone();M.hair.position.copy(head).add(new THREE.Vector3(0,.035,0)).addScaledVector(facing,-.02);
 const mich=SKIN.on&&SKIN.ready;
 for(const n of ['torso','neck','head','hair','pelvis','thighF','thighB','kneeF','kneeB','uarmF','uarmB','farmF','farmB','handF','handB'])M[n].visible=false;   // the camera is in your head: the box skater never stands in front of it
 for(const n of ['footF','footB','shinF','shinB'])if(M[n])M[n].visible=!mich;   // the box skater is only for when the model is off
 if(SKIN.root){
  SKIN.root.visible=mich;
  /* first person draws your own legs and feet solidly, your chest and arms as a ghost whose weight is RIDER.bodyAlpha
     (so they tint the frame instead of blocking it, and vanish in fakie), and never the head — the head is where the
     camera is. The ghost materials are cloned once each so their opacity is yours to set. */
  if(!SKIN.ghost){SKIN.ghost=[];SKIN.root.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)){const p=o.userData.part||'';
   if(!/leg|head/i.test(p)){o.material=o.material.clone();o.material.transparent=true;o.material.depthWrite=false;SKIN.ghost.push(o.material)}}})}
  const a=RIDER.bodyAlpha,body=a>.01;
  if(SKIN.fpBody!==body){SKIN.fpBody=body;
   SKIN.root.traverse(o=>{if(o.isMesh)o.visible=true})}
  for(const m of SKIN.ghost){m.opacity=a;m.transparent=a<1;m.depthWrite=a>=1}}
 // arms: out for balance, or to the grab
 for(const [side,sx,grab] of [['F',1,handF],['B',-1,handB]]){
  const sh=chest.clone().addScaledVector(cwex,sx*.17).add(new THREE.Vector3(0,-.03,0));
  const idle=sh.clone().addScaledVector(cwex,sx*(.26+.08*airT-.2*kF)).add(new THREE.Vector3(0,-.3+.12*airT+.16*pull-.12*kF,0)).addScaledVector(cfacing,.06-.12*inT+.1*kF+(GL.kind==='board'?.16*KK.late:0));
  const sk=iceF&&!grab&&!S.air?skateArm(side,sh,cfacing,cwex,sx):null,tgt=grab||(sk?sk.hand:idle);
  const [el,wr]=ik2(sh,tgt,.28,.27,sk?sk.pole:new THREE.Vector3(0,-1,0).addScaledVector(cwex,sx).addScaledVector(cfacing,-.3).normalize());
  limb(M['uarm'+side],sh,el);limb(M['farm'+side],el,wr);M['hand'+side].position.copy(wr);J['sh'+side]=sh;J['el'+side]=el;J['wr'+side]=wr}
 /* where to look: along the way you roll, turned ahead by what the turn will do in the next third of a second */
 {const sp=Math.hypot(S.vel.x,S.vel.z),d=sp>.4?new THREE.Vector3(S.vel.x/sp,0,S.vel.z/sp):wex.clone(),w=sp>.4&&!S.air?Math.max(-.7,Math.min(.7,(S.yawV||0)*.35)):0;d.applyAxisAngle(_up,-w);
  const a=Math.atan2(cfacing.z*d.x-cfacing.x*d.z,cfacing.x*d.x+cfacing.z*d.z),want=Math.abs(a)>2.6?0:Math.max(-1.3,Math.min(1.3,a*(sp>.4?.92:.55)));J.look=(J.look||0)+(want-(J.look||0))*Math.min(1,dt*7)}
 J.chest=chest;J.neck=neckTop;J.head=head;skinPose()}

/* which way a trick turns. A flip is named by the key you pressed (A B is a kickflip, A X a heelflip) and a name has to
   describe what the board does, so stance and the mirror-all switch deliberately don't touch flips — they only mirror the
   spins, whose names already come from the direction the board actually turned. The per-trick toggles in the tuning panel
   do still flip one: they exist to correct a trick that rolls the wrong way. */
function dirMul(key,kind){let m=1;if(kind!=='flip'){if($('regular').checked)m=-m;if($('mirrorAll').checked)m=-m}if(MIR[key]&&MIR[key][kind])m=-m;return m}

// is there something to bump up onto just ahead (a step up of 5–70 cm within about a board's length)?
function lipAhead(){if(S.air||S.rm)return null;const v=S.vel.clone();v.y=0;if(v.length()<.5)return null;v.normalize();const h0=groundH(S.pos.x,S.pos.z);
 for(let d=.25;d<=1.1;d+=.05){const h=groundH(S.pos.x+v.x*d,S.pos.z+v.z*d)-h0;if(h>.05&&h<=.7)return{h,what:h<.2?'kerb':h<.35?'step':'ledge'};if(h>.7)return null}return null}
function resolveSeq(){
 const key=tokStr(S.seq);S.seq=[];S.firstDown=null;
 const t=activeBook()[key];
 const lipLate=S.air&&S.lipT!=null&&S.t-S.lipT<=FEEL.lipGrace&&!S.trick&&S.vy>0;   // just rolled over the coping: still a pop
 if(S.air&&!lipLate){if(t&&(t.flip||t.spin))addFlip(key,t);return}
 if(!S.air&&/^[XB]h?$/.test(key))return;   // a lone left / right that nothing followed: it was just a push
 if(!t){showTrick('',keyLabel(key)+' → nothing');return}
 if(t.coco){if(S.manual&&S.manual.type==='coco'&&!S.air){const m=S.manual;S.manual={...m,type:'primo',toe:null,flat:false,bal:0,bv:0};showTrick('Primo',keyLabel(key)+' again: over onto its side');return}   // up on the wheels, the same again tips it the rest of the way: primo
  if(S.air||S.manual||S.grind)return;if(S.vel.length()<.4){showTrick(t.name,'needs to be rolling');return}
  startManual('coco',t.coco);S.manual.flat=true;showTrick(t.name,keyLabel(key));return}
 if(t.needs){const lip=lipAhead();if(!lip){showTrick(t.name,'needs '+t.needs);return}   // on flat it does nothing
  // a ledge, step or kerb just ahead: the nose hits it and the board bumps up onto it, like a wallie
  pop(key,t);S.vy=Math.max(S.vy,Math.sqrt(2*FEEL.grav*(1-FEEL.hang*.5)*(lip.h+.12))+.3);S.trick.name='Crack nollie onto the '+lip.what;showTrick(S.trick.name,'Y into a '+lip.what);return}
 pop(key,t)}
/* any pop (ollie, nollie, no-comply, fastplant) can take a flip or shove chain right after it:
   B B, then X held · A · B = No-comply tre flip. A in the air is the flick, not another pop. */
const POP_NAME={A:'Late',AA:'Late',BB:'No-comply',XX:'Fastplant'};
function canAdd(){const tr=S.trick;return S.air&&tr&&!tr.added&&!tr.flip&&!tr.spin&&S.tt<=(tr.style?FEEL.addWin*2:FEEL.addWin)}   // no-comply / fastplant: room for a held X or B set-up
function addFlip(key,t){
 const tr=S.trick;if(!tr||tr.added)return;
 tr.added=key;tr.t0=S.tt;tr.ft0=S.tt;tr.st0=S.tt;tr.fd=tr.sd=Math.max(FEEL.flipT*.95,Math.min(.6,paceDur(S.tt)));tr.flip=(t.flip||0)*dirMul(key,'flip');tr.spin=(t.spin||0)*dirMul(key,'spin')*(tr.nollie?-1:1);
 const base=tr.nollie?'Nollie':(POP_NAME[tr.key]||'Late');let nm=t.name[0].toLowerCase()+t.name.slice(1);
 if(tr.style)nm=nm.replace(/pop shove-it/,'shove-it');   // no-comply / fastplant variations drop the "pop": No-comply shove-it, No-comply 360 shove-it
 tr.name=base+' '+nm;tr.base=tr.name;S.vy=Math.max(S.vy,tr.style?Math.max(FEEL.pop*.9,2.4):FEEL.pop*.35);   // a no-comply / fastplant trick gets real air so it isn't rushed   // a little lift so the flip has time
 showTrick(tr.name,keyLabel(tr.key)+'  +  '+keyLabel(key));addHist(tr.name,tr.key+'+'+key)}

/* air rotations: in the air the left stick spins you and the board together. Landing snaps to the nearest 180; an odd
   number of 180s rolls you away fakie (backwards, same stance), which the sim already carries (the board keeps rolling
   the way it was going). Names come at the landing: Frontside / Backside 180, Frontside flip, Half-cab, Full cab… */
const fwdOf=y=>new THREE.Vector3(Math.cos(y),0,-Math.sin(y));
const isFakie=()=>S.vel.length()>.3&&S.vel.dot(fwdOf(S.yaw))<0;
const windTurns=()=>{const w=S.wind?Math.abs(S.wind.w):0;return w<Math.PI/2?0:Math.floor((w+Math.PI/2)/Math.PI)};
/* the spin stick: the right stick in the d-pad layout (the left one leans the board), the left stick otherwise */
const SX=i=>i.sx??i.lx,SY=i=>i.sy??i.ly;
function startRot(fk){const fak=fk!=null?fk:isFakie(),f=J.face0||J.facing||new THREE.Vector3(0,0,-1);
 const nose=fwdOf(S.yaw);   // frontside / backside is the turning direction for your stance: the same riding fakie or nollie (goofy: clockwise = frontside)
 /* the spin comes only from the pop: the left stick as you pop picks it (pushed part way = 180, all the way = 360), and it
    leaves at one steady speed timed to the jump, carrying its own momentum. The stick does nothing to it in the air. */
 /* the spin is wound up during the crouch (see the stick circling above); with no wind-up, the stick pushed to a side at the
    pop is an easy 180 that way. It turns at one steady speed timed to the jump, but never faster than FEEL.spinMax: a big
    spin without the air for it comes down short (sketchy). */
 const lx=SX(inp0)||0,n=windTurns();let dir=0,turns=0;
 if(n){dir=-Math.sign(S.wind.w);turns=n}else if(Math.abs(lx)>.6){dir=Math.sign(lx);turns=1}
 S.wind=null;const T=airTime(S.vy)*.94,v=dir?Math.min(turns*Math.PI/T,FEEL.spinMax):0;
 S.rot={a:0,target:dir?turns*Math.PI:0,v:-dir*v,fakie:fak,fsDot:new THREE.Vector3(f.z,0,-f.x).dot(nose)}}
function predictLand(vy){const P=S.pos.clone(),vx=S.vel.x,vz=S.vel.z;let t=0,a=0;const dt=1/240;
 for(;t<5;t+=dt){const g=FEEL.grav*(Math.abs(vy)<1.1?1-FEEL.hang*.6:1);vy-=g*dt;P.x+=vx*dt;P.z+=vz*dt;P.y+=vy*dt;
  if(vy<0&&P.y<=groundAt(P.x,P.z)){a=0;break}
  if(t>.1){const h=rampHit(P);if(h&&(vy<=0||-vx*Math.sin(h.sa)+vy*Math.cos(h.sa)<0)){a=h.sa;break}}}   // same rule as rampCatch: rising into the curve counts
 return{t:Math.max(.1,t),a}}   // a short hop onto the wall can be quick
const airTime=vy=>predictLand(vy).t;   // flies the jump ahead to where it really comes down   // flies the jump ahead to where it really comes down   // +yaw opens the chest toward the nose when fsDot > 0
const low=s=>s[0].toLowerCase()+s.slice(1);
function rotName(base,deg,fs,fakie){
 if(!deg)return fakie&&!/^Nollie/.test(base)?'Fakie '+low(base):base;
 const side=fs?'Frontside':'Backside';
 if(fakie){const r=deg===180?(fs?'Frontside half-cab':'Half-cab'):deg===360?(fs?'Frontside full cab':'Full cab'):`Fakie ${low(side)} ${deg}`;   /* a half-cab is a fakie backside 180, a full cab a fakie backside 360 */return base==='Ollie'?r:r+' '+low(base)}
 if(base==='Ollie')return `${side} ${deg}`;
 if(deg===180&&base==='Kickflip')return side+' flip';
 if(deg===180&&base==='Heelflip')return side+' heelflip';
 if(/^Nollie/.test(base)){const rest=base.slice(6).trim();return `Nollie ${low(side)} ${deg}`+(rest?' '+rest:'')}
 return `${side} ${deg} ${low(base)}`}
function pop(key,t){
 /* popping at the lip: the coping comes fast, so a pop that lands just after you've rolled over it (within FEEL.lipGrace)
    still counts, as if you'd popped off the top of the wall: it adds its pop upward and its spin. */
 let lipLate=false;if(S.air){if(S.lipT!=null&&S.t-S.lipT<=FEEL.lipGrace&&!S.trick&&S.vy>0)lipLate=true;else return}
 S.lipT=null;
 if(S.grind){endGrind('popped out');S.pos.y+=.02}
 const nol=!!t.nollie||!!S.chainNollie;S.nollieUntil=-9;S.chainNollie=false;S.chainInWin=false;
 const name=!nol||t.nollie?t.name:key==='A'?'Nollie':nollieName(t.name);
 let bigName=null;if(S.chainBig&&!t.style&&!(t.pop>1)&&!t.needs){bigName=/^(Nollie )?Big /.test(name)?name:(nol?'Nollie big '+name.replace(/^Nollie /,'').replace(/^./,c=>c.toLowerCase()):'Big '+name[0].toLowerCase()+name.slice(1))}
 const bigMul=bigName?1.35:1;S.chainBig=false;
 const popV=FEEL.pop*(t.pop||1)*bigMul*(nol&&!t.nollie?.92:1)*(t.flip?1.18:1);   // a flip needs air under it to
                                                                               // finish its turn before the wheels are back down

 if(lipLate)S.vy+=popV*.45;else{S.air=true;S.vy=popV+(S.rm?0:Math.max(0,S.vyG||0))}S.tt=0;   // popping going up a bank adds its rise
S.lateSeq=[];const fk0=isFakie();if(S.rm)rampToWorld(S.vy),S.vel.y=0;startRot(fk0);
 const gap=S.firstTokT!=null?(S.popPressT!=null?S.popPressT:S.t)-S.firstTokT:0;S.popPressT=null;const _g=0,sd=t.spin&&gap>0?paceDur(gap):FEEL.flipT;S.firstTokT=null;
 const name2=bigName||name;
 S.trick={key,t0:t.flip?FEEL.rocketT*.75:0,ft0:FEEL.rocketT*.75,st0:0,fd:FEEL.flipT,sd,lastT:0,added:null,name:name2,flip:(t.flip||0)*dirMul(key,'flip'),spin:(t.spin||0)*dirMul(key,'spin')*(nol?-1:1),style:t.style||null,nollie:nol};   // a nollie scoop comes from the nose: the board turns the other way
 const yh=S.chainYHeld&&nol;S.trick.yHeld=yh;S.trick.big=!!bigName;S.trick.rtPrep=nol&&!yh&&S.chainRT;
 showTrick(name2,S.trick.rtPrep?'RT + '+keyLabel(key).replace(/A/g,'Y'):yh?'Y held + '+keyLabel(key):(nol&&!t.nollie?'Y held, then ':'')+keyLabel(key).replace(/A/g,nol&&!t.nollie?'Y':'A'));
 addHist(name2,yh?'Y+'+key:nol&&!t.nollie?'Y~'+key.replace(/A/g,'Y'):key);
 if(S.popFrom){S.trick.from=S.popFrom;S.popFrom=null;fromFix()}}
const nollieReady=now=>now<=S.nollieUntil;

const physKey=k=>$('regular').checked?k.replace(/[XB]/g,c=>c==='X'?'B':'X'):k;   // show the buttons actually pressed
const keyLabel=k=>(physKey(k).match(/[ABXY]h?/g)||[]).map(t=>t.length>1?t[0]+' held':t).join(' · ');
/* in the d-pad layout the trick buttons are d-pad arrows, so labels show arrows (down A, right B, left X, up Y) */
const btnText=t=>typeof DPAD!=='undefined'&&DPAD.on?t.replace(/\b([ABXY])\b/g,c=>({A:'↓',B:'→',X:'←',Y:'↑'}[c])):t;
function showTrick(name,sub){if(S.trick&&sub&&name===S.trick.name&&/^(RT|LT|Y held|[ABXY]( |$))/.test(sub))S.trick.ctl=sub;   // the buttons as they were actually pressed (for the Copy cards)
 $('trick').innerHTML=name+(sub?`<small>${btnText(sub)}</small>`:'');$('trick').style.opacity=1;clearTimeout(showTrick.t);showTrick.t=setTimeout(()=>$('trick').style.opacity=0,1600)}
function addHist(name,key){const d=document.createElement('div');d.textContent=`${btnText(physKey(key).split('').join(' ')).replace(/ /g,'').replace(/h/g,'*')}  ${name}`;$('hist').prepend(d);while($('hist').children.length>12)$('hist').lastChild.remove()}

/* underflips: during a kickflip (or a double), A puts the front foot under the board and the opposite flick (X) kicks it
   back the other way for a full turn: A B A X = Kickflip underflip, A B Y A X = Double kickflip underflip. Heelflips mirror
   it (A X A B). Single or double only. */
const underBase=tr=>{const b=(tr.base||tr.name).replace(/^((No-comply|Fastplant|Late) )?/,'');return b==='Kickflip'?'B':b==='Heelflip'?'X':null};
function underTry(b,now){const tr=S.trick;if(!S.air||!tr||tr.nollie||tr.under||!tr.flip||tr.caught||Math.abs(tr.flip)>2)return false;const fk=underBase(tr);if(!fk)return false;
 if(b==='A'&&S.tt<tr.ft0+tr.fd){tr.underArm=now;if(S.vy<0)S.buf.push({b:'A',t:now,src:'A'});return true}   // the front foot goes under while it's still flipping (kept for the landing too, in case no flick follows)
 if(tr.underArm!=null&&now-tr.underArm<.4&&b===(fk==='B'?'X':'B')){const st=Math.max(S.tt,tr.ft0+tr.fd*.8);
  S.buf=S.buf.filter(e=>!(e.b==='A'&&e.t===tr.underArm));
  tr.under={t0:st,d:Math.max(.22,FEEL.flipT*.8),sign:Math.sign(tr.flip)};tr.rollNext=null;S.vy=Math.max(S.vy,FEEL.pop*.3);
  const n=Math.round(Math.abs(tr.flip));tr.name=(n===2?'Double ':'')+(fk==='B'?(n===2?'kickflip':'Kickflip'):(n===2?'heelflip':'Heelflip'))+' underflip';
  if(tr.added)tr.added+='A'+b;else tr.key+='A'+b;rollLabel(tr);return true}
 return false}
/* late tricks: any time in the air, a back-foot scoop (B A = late frontside shove-it, X A = late shove-it) or a front-foot
   flick (A B = late kickflip, A X = late heelflip) adds onto whatever you popped: A, then B A = Late frontside shove-it;
   A B, then B A = Kickflip late frontside shove-it; A, then A B = Late kickflip. The two presses need to be within 0.3 s.
   Presses that don't make one still count for the landing (rapid combos). */
function lateTry(b,now){const tr=S.trick;if(!S.air||!tr||tr.caught||tr.imp||tr.under)return false;
 S.lateSeq=(S.lateSeq||[]).filter(e=>now-e.t<.3);S.lateSeq.push({b,t:now});if(S.lateSeq.length<2)return false;
 const k=S.lateSeq.slice(-2).map(e=>e.b).join(''),t=BOOK[k];if(!t||!['XA','BA','AB','AX'].includes(k))return false;
 const L=FEEL.flipT*.85;
 if(t.spin){if(tr.spin&&S.tt<tr.st0+tr.sd)return false;const add=t.spin*dirMul(k,'spin')*(tr.nollie?-1:1);if(tr.spin&&Math.sign(tr.spin)!==Math.sign(add))return false;
  const was=tr.spin||0;tr.spin=was+add;tr.sFrom=was/tr.spin;tr.st0=S.tt;tr.sd=L;tr.name=(tr.name==='Ollie'?'Late ':tr.name+' late ')+(k==='BA'?'frontside shove-it':'shove-it')}
 else{if(tr.flip&&S.tt<tr.ft0+tr.fd)return false;const add=t.flip*dirMul(k,'flip');if(tr.flip&&Math.sign(tr.flip)!==Math.sign(add))return false;
  const was=tr.flip||0;tr.flip=was+add;tr.fFrom=was/tr.flip;tr.ft0=S.tt;tr.fd=L;tr.rollNext=null;tr.name=(tr.name==='Ollie'?'Late ':tr.name+' late ')+(k==='AB'?'kickflip':'heelflip')}
 tr.t0=Math.min(tr.t0,S.tt);S.vy=Math.max(S.vy,FEEL.pop*.25);
 const used=S.lateSeq.slice(-2).map(e=>e.t);S.buf=S.buf.filter(e=>!used.includes(e.t));S.lateSeq=[];
 if(tr.added)tr.added+=k;else tr.key+=k;rollLabel(tr);return true}
function airXB(b,now){const tr=S.trick;
 // a hospital flip: a plain kickflip / heelflip still turning, then the other flick: the front foot catches it half way and drags it round and back
 if(!tr.caught&&!tr.hosp&&!tr.spin&&!tr.under&&!tr.imp&&Math.abs(tr.flip||0)===1&&S.tt<tr.ft0+tr.fd*.7&&(tr.flipKey==='B'&&b==='X'||tr.flipKey==='X'&&b==='B')){
  const sg=Math.sign(tr.flip),kd=clamp01((S.tt-tr.ft0)/tr.fd),cur=spinCurve(kd,tr.fFrom||0)*sg*Math.PI*2;
  tr.hosp={t0:S.tt,d:Math.max(.3,FEEL.flipT*1.1),r0:cur,sg};tr.flip=0;tr.rollNext=null;tr.upUndo=null;
  tr.name=(tr.nollie?'Nollie ':'')+(tr.flipKey==='B'?'hospital flip':'heelside hospital flip');tr.name=tr.name[0].toUpperCase()+tr.name.slice(1);
  showTrick(tr.name,tr.flipKey==='B'?'A · B · X':'A · X · B');return true}
 if(turningNow(tr)||tr.caught){S.airCatch=null;return false}
 if(S.airCatch&&S.airCatch.b!==b&&now-S.airCatch.t<.3){const side=S.airCatch.b==='X'?1:-1;S.airCatch=null;S.buf=S.buf.filter(e=>!(now-e.t<.35&&(e.b==='X'||e.b==='B')));sideCatch(side);return true}
 S.airCatch={b,t:now};return false}
function pressTok(b,inp,now,fromY){
 if(b==='A')S.aDownT=now;
 if(b==='A'&&S.air&&S.trick&&S.trick.upUndo&&now-S.trick.upUndo.t<.15&&!S.trick.under){const tr=S.trick,u=tr.upUndo;Object.assign(tr,JSON.parse(u.snap));tr.upUndo=null;tr.rollNext=null;S.lateSeq=[{b:u.b,t:u.t}];if(lateTry('A',now))return}   // B / X then A, quick: a shove-it, not a flip
 if(underTry(b,now))return;
 if(S.air&&S.trick&&(b==='X'||b==='B')&&airXB(b,now))return;
 if(S.air&&S.trick&&S.trick.rollNext&&rollPress(S.trick.nollie&&b==='A'?'Y':b))return;
 if(S.air&&S.trick&&S.trick.caught&&S.trick.land&&(b==='B'||b==='X')){flickOut(b);return}
 if(S.manual&&(S.manual.type==='primo'||S.manual.type==='coco')&&b==='X'&&!S.manual.toe){   // primo (or up on the wheels): X X = toe spin (the back foot comes off, like a fastplant)
  if(now-(S.manual.lastX||-9)<.35){S.seq=[];S.firstTokT=null;startToeSpin(inp);return}S.manual.lastX=now}
 if(manAY()&&b==='A'&&!fromY&&!S.air&&!S.manual&&inp.Y&&S.yDown!==null){S.yDown=null;startManual('nose');return}   // Y held, then A: nose manual
 if(S.air&&b==='A'&&S.trick&&S.trick.nollie){if(!impossible())doubleIt();return}   // nollies swap A and Y, so A doubles them (or wraps a shove-it)
 if(S.aHold&&!S.air){if(b!=='A')S.aHold.q.push(b);return}   // flicks while A is still held: they come out on the release, as a double
 if(S.air&&!S.seq.length&&tryUpgrade(b,inp,now)){const tr=S.trick;if((b==='B'||b==='X')&&tr&&tr.name&&(S.lateSeq||[]).some(e=>e.b==='A'&&now-e.t<.3)&&!/^Late /.test(tr.name)){tr.name='Late '+tr.name[0].toLowerCase()+tr.name.slice(1);tr.upUndo=null;rollLabel(tr)}return}   // continuing the chain in order always counts (an A just before it makes it a late flip)
 if(S.air&&!canAdd()&&!S.seq.length){if(S.vy<0&&(b==='A'||b==='B'||b==='X'))S.buf.push({b,t:now,src:fromY?'Y':'A'});lateTry(b,now);return}   // on the way down: saved for the landing (rapid combos)
 if(!S.seq.length){S.chainInWin=!S.air&&(now<=S.nollieUntil||(!S.manual&&inp.RT>=FEEL.trigFull-.01)||!!(S.manual&&S.manual.type==='nose'));S.chainNollie=false;S.chainBig=!S.air&&!S.manual&&inp.LT>=FEEL.trigFull-.01;S.chainRT=!S.air&&((!S.manual&&inp.RT>=FEEL.trigFull-.01)||!!(S.manual&&S.manual.type==='nose'));if(!S.air)S.firstTokT=now}
 if(fromY||S.yHeldNollie)S.chainNollie=true;
 if(S.yHeldNollie&&!S.seq.length)S.chainYHeld=true;else if(!S.seq.length)S.chainYHeld=false;   // the A came from Y, or Y is being held down: it's a nollie
 if(S.yHeldNollie)S.yUsed=true;
 const first=S.seq[0];
 if(b==='A'&&S.seq.length===1&&(first==='X'||first==='B')&&S.firstDown&&inp[first]&&now-S.firstDown>=FEEL.hold)S.seq[0]+='h';
 if(S.seq.length===0&&(b==='X'||b==='B')){S.firstDown=now;
  /* a tap of left / right on its own is a push: one kick straight away. It still sets up a trick for a moment
     (FEEL.setupWin): left then the pop = a shove-it, left left quickly = fastplant, left right quickly = coconut wheelie.
     Hold it and it waits as long as you like (the 360 / tre set-up). */
  if(!S.air&&!S.manual&&!S.grind&&!S.aHold&&!BIKE.on){S.kickUntil=now+.35;S.kickTap=now}}
 S.seq.push(b);S.seqT=now;S.crouch=1;
 if(!S.air&&b==='A'){S.aHold={t:now,src:fromY?'Y':'A',q:[]};return}   // A crouches; the pop comes when you let go
 if(!prefixTokens(S.seq))resolveSeq()}
/* manuals: balance with the triggers (LT pushes the tail down, RT the nose). The board wants to fall one way or the
   other and gets twitchier the longer you hold it; push back before it tips past the limit. A pops out (an ollie). */
const manAY=()=>{const e=document.getElementById('manSel');return e?e.value==='ay':false};
const BAL_NAME={manual:'Manual',nose:'Nose manual',casper:'Casper',primo:'Primo',coco:'Coconut wheelie'};
const SIDE=t=>t==='casper'||t==='primo'||t==='coco';
function startManual(type,side){S.manual={type,side:side||1,bal:(Math.random()-.5)*.02,bv:(Math.random()<.5?-1:1)*.04,t:0};S.crouch=.6;
 if(SIDE(type)){addHist(BAL_NAME[type],'');return}
 const nm=type==='nose'?'Nose manual':'Manual';const k=manAY()?(type==='nose'?'Y held · A':'A held · Y'):(type==='nose'?'LT + RT, RT heavier':'LT + RT, LT heavier');showTrick(nm,k);addHist(nm,manAY()?(type==='nose'?'Y+A':'A+Y'):(type==='nose'?'RT':'LT'))}
function updateManual(dt,inp){const m=S.manual;m.t+=dt;
 const side=m.type==='primo'||m.type==='coco',instab=FEEL.manTip*(m.type==='coco'?.55:1)*(1+m.t*(m.type==='coco'?.08:.18));
 if(!side&&m.t<.2)m.d0=inp.LT-inp.RT;   // the first moment sets your balance point
 const push=side?-inp.lx*(m.side||1)*.9:(inp.LT-inp.RT-(m.d0||0))*(m.type==='nose'?-1:1)*(m.t<.2?0:1);   // on its side: left stick leans against the tip   // + = more tilt for that manual (the press that started it doesn't count yet)
 if(m.t>.2&&(m.type==='manual'||m.type==='nose')){const opp=m.type==='nose'?inp.LT:inp.RT,own=m.type==='nose'?inp.RT:inp.LT;
  if(opp<.15||own<.15){endBalance('Set down');return}}   // a foot off the board: it sets down
 if(m.type==='primo'&&!m.toe){const sp=S.vel.length();if(sp>0)S.vel.multiplyScalar(Math.max(0,sp-FEEL.primoDrag*dt)/sp)}   // primo slide: sliding on the rail scrubs speed
 if(m.type==='coco'&&!m.flat&&!(inp.LT>.3||inp.RT>.3)){S.manual={...m,type:'primo',toe:null};showTrick('Primo','let go: down onto the rail');return}
 if(m.type==='primo'&&!m.toe&&m.t>.1&&(inp.LT>.5||inp.RT>.5)&&S.vel.length()>.4){   // one trigger (or both) held in primo: rock up onto the wheels
m.type='coco';showTrick('Coconut wheelie','hold the trigger');addHist('Coconut wheelie','')}   // one trigger held in primo: rock up onto the wheels
 if(m.toe){stepToe(dt,inp);if(!S.manual||!m.toe)return;m.bal*=Math.exp(-dt*3)}   // balanced on the wheel: much steadier
 if(m.type==='manual'||m.type==='nose'){const on=Math.abs(inp.rx)>.6;
  /* the pivot: the board swings round on the wheels that stay down while you keep your line (the velocity is left alone,
     and there's no grip while it turns — see pivT in step), so it whips under you like a shuv-it instead of steering */
  if(on){if(!m.spin)m.spin={a:0};const w=-Math.sign(inp.rx)*FEEL.pivotSpin*Math.min(1,(Math.abs(inp.rx)-.6)/.3+.4)*dt,L=(m.type==='nose'?1:-1)*.33;
   const P=new THREE.Vector3(Math.cos(S.yaw)*L,0,-Math.sin(S.yaw)*L).add(S.pos);S.yaw+=w;m.spin.a+=w;
   S.pos.set(P.x-Math.cos(S.yaw)*L,S.pos.y,P.z+Math.sin(S.yaw)*L);S.vel.multiplyScalar(Math.exp(-dt*1.2));
   const deg=Math.floor(Math.abs(m.spin.a)*180/Math.PI/180)*180;if(deg>=180&&deg!==m.spin.shown){m.spin.shown=deg;showTrick((m.type==='nose'?'Nose pivot ':'Pivot ')+deg,'right stick')}}
  else if(m.spin){const deg=Math.round(Math.abs(m.spin.a)*180/Math.PI/180)*180;if(deg>=180)addHist((m.type==='nose'?'Nose pivot ':'Pivot ')+deg,'RS');m.spin=null}}
 m.bv+=(m.bal*instab+(Math.random()-.5)*.6*FEEL.manTip+push*FEEL.manPush)*dt;m.bv*=Math.exp(-dt*1.2);m.bal+=m.bv*dt;
 if(Math.abs(m.bal)>FEEL.manLimit*(m.type==='coco'?1.7:1)){const nm=BAL_NAME[m.type];
  showTrick(nm+' '+m.t.toFixed(1)+' s',SIDE(m.type)?'fell off':m.bal>0?'tipped too far':'set it down');S.manual=null;S.crouch=.8}}
/* toe spin: in primo the axles stand vertical. You stand on the top front wheel and spin on it (around the axle's line);
   the board stays where it is. It spins the way the stick leans (or your natural way), the stick keeps it going, and it winds down back into primo */
function startToeSpin(inp){const m=S.manual,sx=SX(inp),dir=Math.abs(sx)>.3?-Math.sign(sx):-m.side;
 m.toe={a:0,w:dir*FEEL.toeSpin,shown:0};m.bv*=.3;showTrick('Toe spin','X · X')}
function stepToe(dt,inp){const m=S.manual,T=m.toe;
 T.w*=Math.exp(-dt*.45);{const sx=SX(inp);if(Math.abs(sx)>.3)T.w+=-sx*FEEL.toeSpin*.9*dt}
 T.w=Math.max(-FEEL.toeSpin*1.6,Math.min(FEEL.toeSpin*1.6,T.w));
 T.a+=T.w*dt;   // the board doesn't turn: only you do, on the wheel (and you keep rolling)
 const deg=Math.floor(Math.abs(T.a)*180/Math.PI/180)*180;if(deg>=180&&deg!==T.shown){T.shown=deg;showTrick('Toe spin '+deg,'X · X')}
 if(Math.abs(T.w)<1.2){const d=Math.round(Math.abs(T.a)*180/Math.PI/180)*180;addHist('Toe spin '+(d||''),'XX');m.toe=null;m.bal*=.3;m.bv=0}}
function endBalance(how){const m=S.manual;if(!m)return;const nm=BAL_NAME[m.type]+' '+m.t.toFixed(1)+' s';
 showTrick(nm,how);addHist(nm+' · '+how.toLowerCase(),'');S.manual=null;S.crouch=.7;
 if(SIDE(m.type))S.flipOut={t:0,from:m.type==='coco'?'primo':m.type,side:m.side,amt:m.type==='coco'?.78:1};
 else S.slap={t:0,pitch:(m.type==='nose'?-1:1)*Math.max(0,.24+m.bal)}}
function releaseA(now){const h=S.aHold;S.aHold=null;if(!h)return;
 S.popFrom=null;
 if(S.manual){const m=S.manual,nm=BAL_NAME[m.type];addHist(nm+' '+m.t.toFixed(1)+' s','');if(SIDE(m.type))S.popFrom={type:m.type==='coco'?'primo':m.type,side:m.side};S.manual=null}   // popping out of a manual (or a casper / primo)
 if(S.grind&&GPOSE[S.grind.type].dark)S.popFrom={type:'casper',side:1,dark:1};
 S.popPressT=h.t;resolveSeq();   // the pop (the spin's pace is from your presses, not how long you crouched)
 if(S.air)for(const b of h.q)tryUpgrade(b,null,now)}   // flicks pressed during the crouch just come out with the pop
/* after the pop, buttons that continue the chain in order upgrade the trick (A → A B kickflip, X A → X A B varial,
   X held A → X held A B tre, A → A A big ollie → A A B big kickflip), however they're spaced, inside the add window */
/* how long a flip or spin takes = how long you took to press it (since the pop or the last button), so slow presses
   give slow, floaty tricks and quick presses snap */
function paceDur(gap){return Math.min(1.1,Math.max(.24,FEEL.flipT*.6+gap*FEEL.pace))}
const TIMES=['','','Double ','Triple '];
/* nollie names: a nollie kickflip is usually just a "nollie flip" */
function nollieName(n){return 'Nollie '+n[0].toLowerCase()+n.slice(1)}
const curveOut=k=>1-Math.pow(1-k,2.2);
/* a flip turns at an even rate, unlike a spin: a strong ease-out puts 70% of the rotation in the first third of the
   pop and then crawls, which reads as the board stalling three-quarters of the way round. Smoothstep is close to even
   and still starts and stops gently. */
function spinCurve(k,from){return from+(1-from)*curveOut(k)}   // progress 0..1, continuing from an earlier part
/* doubles spell out what's flipping, no nicknames: Double kickflip, Varial double kickflip, Hard double kickflip,
   360 double flip (as Beatrice put it), Inward double heelflip, Laser double heelflip */
const DOUBLE={'Kickflip':'Double kickflip','Heelflip':'Double heelflip','Varial kickflip':'Varial double kickflip','Varial heelflip':'Varial double heelflip',
 'Tre flip':'360 double flip','Inward heelflip':'Inward double heelflip','360 inward heelflip':'360 inward double heelflip','Hardflip':'Hard double kickflip',
 'Laser flip':'Laser double heelflip','360 hardflip':'360 hard double kickflip','Big kickflip':'Big double kickflip','Big heelflip':'Big double heelflip'};
function flipName(tr,base){const n=Math.round(Math.abs(tr.flip));if(n<2)return base;
 const pm=base.match(/^((?:No-comply|Fastplant|Late|Big) )?(Nollie )?/),pre=(pm[1]||'')+(pm[2]||''),b=base.slice(pre.length),cap=b[0].toUpperCase()+b.slice(1);
 let d=DOUBLE[cap]||('Double '+b[0].toLowerCase()+b.slice(1));
 if(n>2){const w=['','','double','triple','quadruple','quintuple'][Math.min(n,5)];d=d.replace(/double/,w).replace(/Double/,w[0].toUpperCase()+w.slice(1))}
 return pre?pre+d[0].toLowerCase()+d.slice(1):d}   // keeps a No-comply / Nollie in front: No-comply varial double kickflip
/* the flick / scoop window is the way up: from the pop until the board tops out (plus a small grace) */
const canFlick=()=>S.air&&(S.vy>0||S.t-S.apexT<=FEEL.apexGrace);
function tryUpgrade(b,inp,now){const tr=S.trick;if(!tr||tr.added||!canFlick())return false;
 if(b==='A'&&S.vy<=0)return false;   // an A on the way down is the next trick's pop (rapid combos), not a big ollie
 const nk=tr.key+b,t=BOOK[nk];if(!t||t.needs||t.style)return false;
 const nol=tr.nollie,mul=k=>dirMul(nk,k);
 if(t.flip&&!tr.flip&&(b==='B'||b==='X'))tr.upUndo={t:now,b,snap:JSON.stringify({key:tr.key,name:tr.name,flip:tr.flip||0,ft0:tr.ft0,fd:tr.fd,fFrom:tr.fFrom,base:tr.base,flipKey:tr.flipKey,lastT:tr.lastT})};
 const d=paceDur(S.tt-(tr.lastT||0));tr.lastT=S.tt;
 if(t.flip&&!tr.flip){tr.flipWasLater=!!tr.spin;tr.flip=t.flip*mul('flip');tr.ft0=Math.max(S.tt,FEEL.rocketT*.75);tr.fd=d;tr.flipKey=b;
  // A still held from the pop when the flick comes: a double
  if(S.forceDouble){tr.flip*=2;tr.fd=FEEL.flipT*1.45}}   // a double: the hold isn't pace, so it gets a set time
 if(t.spin&&!tr.spin){tr.spin=t.spin*mul('spin')*(nol?-1:1);tr.st0=S.tt;tr.sd=d}
 // a flip added to a board that's already spinning (or the other way round) finishes together with it, like one trick
 if(tr.flip&&tr.spin){const endF=tr.ft0+tr.fd,endS=tr.st0+tr.sd,end=Math.max(endF,endS,S.tt+.2);
  // re-time whichever part was already turning: it carries on from where it is and finishes with the new part
  const retime=(t0k,dk,fk)=>{if(tr[t0k]<S.tt-1e-6){const k=clamp01((S.tt-tr[t0k])/tr[dk]),done=(fk==='sFrom'&&!tr.sFrom&&tr.flipWasLater)?ease(k):spinCurve(k,tr[fk]||0);tr[fk]=done;tr[t0k]=S.tt;tr[dk]=end-S.tt}else tr[dk]=end-tr[t0k]};
  retime('st0','sd','sFrom');retime('ft0','fd','fFrom')}
 const p0=(BOOK[tr.key]&&BOOK[tr.key].pop)||1;if(t.pop&&t.pop>p0&&S.vy>0)S.vy+=FEEL.pop*(t.pop-p0)*Math.max(0,1-S.tt/FEEL.upWin);   // a second A: bigger pop
 if(S.tt>.15)S.vy=Math.max(S.vy,FEEL.pop*.3);   // a late addition gets a little float so it can finish
 tr.t0=tr.flip?tr.ft0:tr.st0;tr.key=nk;
 tr.base=nol&&!t.nollie?nollieName(t.name):t.name;if(tr.big&&!/Big /i.test(tr.base))tr.base=nol?tr.base.replace(/^Nollie /,'Nollie big '):'Big '+tr.base[0].toLowerCase()+tr.base.slice(1);tr.name=tr.flip?flipName(tr,tr.base):tr.base;
 const lbl=tr.rtPrep?'RT + '+keyLabel(nk).replace(/A/g,'Y'):tr.yHeld?'Y held + '+keyLabel(nk):nol?'Y held, then '+keyLabel(nk).replace(/A/g,'Y'):keyLabel(nk);showTrick(tr.name,lbl);
 const top=$('hist').firstChild;if(top)top.textContent=`${physKey(tr.yHeld?'Y+'+nk:nol?'Y~'+nk.replace(/A/g,'Y'):nk).replace(/h/g,'*')}  ${tr.name}`;
 S.crouch=Math.max(S.crouch,.4);fromFix();return true}
function buttons(inp,now){
 // the chain: each face press adds a token; X or B held long enough before A makes the 360 versions
 // Y: after a Y hold (the nollie set-up), Y does A's job for nollieWin; otherwise a quick tap is a Crack nollie
 const noseDown=!S.air&&((!S.manual&&inp.RT>=FEEL.trigFull-.01)||(S.manual&&S.manual.type==='nose'));   // RT all the way / a nose manual: the nose is your pop
 const win=!S.air&&(now<=S.nollieUntil||noseDown||(S.seq.length>0&&S.chainInWin));
 /* Y held down = nollie stance: while you keep holding it, the normal book works with A popping, all as nollies
    (Y held, X held, A, X = nollie 360 inward heelflip). Letting go of Y afterwards does nothing extra. */
 S.yHeldNollie=!S.air&&inp.Y&&S.yDown!==null&&now-S.yDown>.06;
 /* winding up a spin: while you're crouched for the pop (A held, or Y held for a nollie), circle the left stick. Every half
    circle stores another 180 (a quarter circle is enough for the first), the way you circle is the way you'll turn. */
 if(!S.air&&(S.aHold||S.yHeldNollie)&&!S.manual){const W=S.wind||(S.wind={w:0,a:null}),wx=SX(inp),wy=SY(inp),m=Math.hypot(wx,wy);
  if(m>.5){const a=Math.atan2(wy,wx);if(W.a!=null){let d=a-W.a;d=Math.atan2(Math.sin(d),Math.cos(d));W.w+=d}W.a=a}else W.a=null;
  const n=windTurns();if(n!==W.shown){W.shown=n;if(n)showTrick('Wound up: '+n*180,'circle the stick · let go to pop')}}
 else if(!S.air)S.wind=null;
 if(manAY()&&inp.Y&&!prev.Y&&!S.air&&S.aHold&&S.aHold.src==='A'&&!S.manual){S.aHold=null;S.seq=[];startManual('manual')}   // A held, then Y: manual
 else if(inp.Y&&!prev.Y){if(S.air){if(S.trick&&S.trick.rollNext&&rollPress(S.trick.nollie?'A':'Y')){}else if(S.vy<0&&!canAdd()&&!S.seq.length){S.buf.push({b:'A',t:now,src:'Y'})}   // on the way down, past adding: the next trick's nollie pop (rapid combos)
  else{if(S.seq.length&&S.trick&&S.trick.style&&!S.trick.added&&!S.aHold)resolveSeq();   // a no-comply add still waiting: take it now so Y can wrap it
  if(!(S.trick&&S.trick.nollie)&&!impossible())doubleIt()}}else if(win)pressTok('A',inp,now,true);else S.yDown=now}
 if(!inp.Y&&prev.Y&&S.yDown!==null){const held=now-S.yDown;S.yDown=null;
  if(S.yUsed){S.yUsed=false}else if(held>=FEEL.hold){S.nollieUntil=now+FEEL.nollieWin}else{S.seq=['Y'];S.seqT=now;resolveSeq()}}
 for(const b of ['A','B','X'])if(inp[b]&&!prev[b])pressTok(b,inp,now,false);
 if(S.aHold){const src=S.aHold.src;
  if(!inp[src]&&prev[src])releaseA(now);
  else S.crouch=1}   // hold the crouch as long as you like: letting go pops
 // the window runs out: take what's there (but wait while a first X/B is still held, it may become a 360)
 if(S.seq.length===1&&(S.seq[0]==='X'||S.seq[0]==='B')&&!inp[S.seq[0]]&&prev[S.seq[0]]&&S.firstDown){
  if(now-S.firstDown>=FEEL.hold)S.seq[0]+='h';S.seqT=now}
 if(S.seq.length&&!S.aHold){const first=S.seq[0],key=tokStr(S.seq);const holding=S.seq.length===1&&(first==='X'||first==='B')&&inp[first];
  const win=activeBook()[key]?FEEL.seq:/h$/.test(key)?3:FEEL.setupWin;   // a lone tap waits a moment for the next press; a held set-up (X held …) has no rush
  if(!holding&&now-S.seqT>win)resolveSeq()}
 // revert: LT pressed near the landing
 triggers(inp,now);
}
/* doubling: Y after the flick, while the board is still on the way up or still flipping. One extra turn, once. */
/* tricks out of a casper / primo: same controls. The board starts upside down (casper) or on its rail (primo), so every flip
   picks up the extra half / quarter turn it needs to come back onto its wheels. A pop on its own just rolls it back over.
   A shove-it on its own keeps it where it is: in primo that's a rail whip, in casper a casper shove-it. */
const fromRoll=tr=>!tr.from?0:tr.from.type==='casper'?Math.PI:tr.from.side*Math.PI/2;
function fromTurns(tr){const f=tr.flip;if(!tr.from)return f;
 if(!f)return tr.spin?0:tr.from.type==='casper'?.5:-tr.from.side/4;   // pure shove-it: stays put · pop: rolls back over the short way
 if(tr.from.type==='casper')return f+.5*Math.sign(f);
 const b=tr.from.side/4;return Math.round(b+f)-b}   // primo: the flip's own direction decides whether it's ¾ or 1¼ turns
const flipEase=k=>k*k*(3-2*k);
const boardRoll=(tr,k)=>fromRoll(tr)+fromTurns(tr)*Math.PI*2*k;
const boardRollNow=tr=>boardRoll(tr,tr.fFrom?spinCurve(clamp01((S.tt-tr.ft0)/tr.fd),tr.fFrom||0):flipEase(clamp01((S.tt-tr.ft0)/tr.fd)));
function fromFix(){const tr=S.trick;if(!tr||!tr.from)return;const F=tr.from.dark?'Darkslide':tr.from.type==='casper'?'Casper':'Primo';
 const plain=tr.name.replace(/^Nollie /,''),low=plain[0].toLowerCase()+plain.slice(1);
 let nm;if(!tr.flip&&!tr.spin)nm=F+' pop out';
 else if(!tr.flip){const deg=Math.abs(tr.spin);nm=F==='Primo'?(deg>=360?deg+' rail whip':'Rail whip'):F+' '+low;tr.land=tr.from.type;tr.landSide=tr.from.side}
 else nm=F+' '+low;
 tr.name=(tr.nollie?'Nollie ':'')+nm;showTrick(tr.name,$('trick').querySelector('small')?$('trick').querySelector('small').textContent:'');
 const top=$('hist').firstChild;if(top)top.textContent=top.textContent.replace(/  .*$/,'  '+tr.name)}
/* impossibles: the shove-it's scoop keeps going and wraps the board end over end around a foot.
   X A Y: back foot impossible (wraps around the popping foot) · B A Y: front foot impossible (around the other foot).
   Nollies: Y held, then X Y A / B Y A (A and Y swapped as always). The shove it had started is taken back as it wraps. */
function impossible(){const tr=S.trick;if(!tr||tr.imp||tr.flip||!S.air)return false;
 const added=tr.added&&tr.added.replace(/h/g,''),base=added||tr.key.replace(/h/g,'');if(base!=='XA'&&base!=='BA')return false;
 if(tr.added){if(!tr.style||S.tt>tr.st0+tr.sd)return false}else if(!canFlick())return false;
 const front=base==='BA',ks=clamp01((S.tt-tr.st0)/tr.sd),y0=tr.spin*Math.PI/180*ease(ks);
 const d=Math.max(.36,FEEL.flipT*1.2);tr.imp={t0:S.tt,d,front,y0};tr.spin=0;tr.t0=S.tt;tr.sd=d;if(tr.added)tr.added=base+'Y';else tr.key=base+'Y';
const pre=tr.added?(POP_NAME[tr.key]||'Late')+' ':'';
 let iname=(tr.nollie?'Nollie ':'')+(front?(tr.nollie?'front foot impossible':'Front foot impossible'):(tr.nollie?'impossible':'Impossible'));
 tr.name=pre?pre+iname[0].toLowerCase()+iname.slice(1):iname;
 S.vy=Math.max(S.vy,FEEL.pop*.3);S.crouch=Math.max(S.crouch,.4);
 const keys=tr.nollie?base[0]+'YA':base+'Y';showTrick(tr.name,(tr.nollie?'Y held, then ':'')+keyLabel(keys));
 const top=$('hist').firstChild;if(top)top.textContent=`${physKey(keys)}  ${tr.name}`;return true}
/* flip rolls (Beatrice's "kickflip rotations"): after a double, keep rolling your thumb around the face buttons and every
   next button adds a flip. Kickflips roll B → Y → X → A → B (A B Y double, A B Y X triple, A B Y X A quad, A B Y X A B
   quintuple); heelflips roll the other way X → Y → B → A → X. Nollies swap A and Y like always. Up to five. */
const ROLL={B:['B','Y','X','A'],X:['X','Y','B','A']};
function rollAfter(tr,b){const ks=(tr.added||tr.key).replace(/h/g,'');let fk=null;for(const c of ks)if(c==='B'||c==='X')fk=c;
 const flick=tr.flipKey||fk||'B',cyc=ROLL[flick]||ROLL.B;return cyc[(cyc.indexOf(b)+1)%4]}
function fitToAir(){const tr=S.trick;if(!FEEL.fit||!S.air||!tr||tr.caught)return;
 S.airT=S.tt+predictLand(S.vy).t;   // every step: a no-comply add, a double or a roll can give more air at any moment   // when it'll land (refreshed every few steps)
 const end=S.airT-.03,now=S.tt;
 if((tr.flip||tr.from)&&now<tr.ft0+tr.fd&&tr.ft0+tr.fd>end){   // (out of primo / casper the board's roll back counts too)
 const k=clamp01((now-tr.ft0)/tr.fd);tr.fFrom=spinCurve(k,tr.fFrom||0);tr.ft0=now;tr.fd=Math.max(.06,end-now)}
 if(tr.spin&&now<tr.st0+tr.sd&&tr.st0+tr.sd>end){const k=clamp01((now-tr.st0)/tr.sd),f=tr.flip||tr.sFrom;tr.sFrom=f?spinCurve(k,tr.sFrom||0):ease(k);tr.st0=now;tr.sd=Math.max(.06,end-now)}
 if(tr.hosp&&now<tr.hosp.t0+tr.hosp.d&&tr.hosp.t0+tr.hosp.d>end)tr.hosp.d=Math.max(.12,end-tr.hosp.t0);
 if(tr.imp&&now<tr.imp.t0+tr.imp.d&&tr.imp.t0+tr.imp.d>end){tr.imp.d=Math.max(.06,end-tr.imp.t0)}
 if(tr.under&&tr.under.t0+tr.under.d>end){const U=tr.under;if(now<U.t0){U.t0=Math.max(now,end-U.d);if(U.t0+U.d>end)U.d=Math.max(.08,end-U.t0)}else{const u=clamp01((now-U.t0)/U.d),left=1-ease(u);if(left>0){U.d=Math.max(.06,(end-U.t0))}}}}
/* how many flips a trick can realistically take: plain kick / heelflips go to five, varials and inwards to three,
   hardflips and the 360 family to two. Off a no-comply, fastplant, darkslide or primo, three at most. */
const FLIP_CAP={'Kickflip':5,'Heelflip':5,'Big kickflip':3,'Big heelflip':3,'Varial kickflip':3,'Varial heelflip':3,'Inward heelflip':3,'Hardflip':2,'Tre flip':2,'360 inward heelflip':2,'Laser flip':2,'360 hardflip':2};
function flipCap(tr){const b=(tr.base||tr.name).replace(/^((No-comply|Fastplant|Late|Darkslide|Primo) )?(Nollie )?/,''),cap=FLIP_CAP[b[0].toUpperCase()+b.slice(1)]||2;
 return /^(No-comply|Fastplant|Darkslide|Primo)/.test(tr.base||tr.name)||tr.from?Math.min(cap,3):cap}
function rollPress(lb){const tr=S.trick;if(!S.air||!tr||!tr.flip||!tr.rollNext||lb!==tr.rollNext)return false;tr.upUndo=null;
 const n=Math.round(Math.abs(tr.flip));if(n>=flipCap(tr))return false;   // that's as many as this trick realistically takes
 const k=clamp01((S.tt-tr.ft0)/tr.fd);if(!(canFlick()||k<1))return false;
 const doneTurns=spinCurve(k,tr.fFrom||0)*n,nn=n+1;
 tr.flip=Math.sign(tr.flip)*nn;tr.fFrom=doneTurns/nn;tr.ft0=S.tt;tr.fd=Math.max(.24,(nn-doneTurns)*FEEL.flipT*.62);
 if(tr.spin){const ks=clamp01((S.tt-tr.st0)/tr.sd),ds=spinCurve(ks,tr.sFrom||0);tr.sFrom=ds;tr.st0=S.tt;tr.sd=tr.fd}
 S.vy=Math.max(S.vy,FEEL.pop*(.26+.07*nn));
 if(tr.added)tr.added+=lb;else tr.key+=lb;tr.rollNext=rollAfter(tr,lb);tr.name=flipName(tr,tr.base||tr.name);setTimeout(fromFix,0);
 rollLabel(tr);return true}
const swapAY=k=>k.replace(/[AY]/g,c=>c==='A'?'Y':'A');
function rollLabel(tr){const kk=tr.added?tr.key+'+'+tr.added:tr.key,nl=tr.nollie&&!tr.added;
 showTrick(tr.name,tr.added?keyLabel(tr.key)+'  +  '+keyLabel(tr.added):nl?'Y held, then '+keyLabel(swapAY(tr.key)):keyLabel(tr.key));
 const top=$('hist').firstChild;if(top)top.textContent=`${physKey(nl?'Y~'+swapAY(kk):kk).replace(/h/g,'*')}  ${tr.name}`}
function doubleIt(){const tr=S.trick;if(tr)tr.upUndo=null;if(!tr||!tr.flip||tr.doubled||Math.abs(tr.flip)>=2||flipCap(tr)<2)return;
 const k=clamp01((S.tt-tr.ft0)/tr.fd),done=spinCurve(k,tr.fFrom||0);   // fraction of the single turn so far
 if(!(canFlick()||k<1))return;
 tr.doubled=true;tr.flip*=2;setTimeout(fromFix,0);tr.fFrom=done/2;tr.ft0=S.tt;tr.fd=Math.max(.26,(1-tr.fFrom)*FEEL.flipT*1.8);
 if(tr.spin){const ks=clamp01((S.tt-tr.st0)/tr.sd),ds=tr.flip||tr.sFrom?spinCurve(ks,tr.sFrom||0):ease(ks);tr.sFrom=ds;tr.st0=S.tt;tr.sd=tr.fd}   // the spin finishes with it
 S.vy=Math.max(S.vy,FEEL.pop*.3);if(tr.added)tr.added+='Y';else tr.key+='Y';tr.rollNext=rollAfter(tr,'Y');tr.name=flipName(tr,tr.base||tr.name);
 rollLabel(tr)}
/* the triggers are your feet: RT front foot, LT back foot (goofy; regular swaps them).
   ground: LT = manual (or a revert right after landing) · RT = nose manual, or RT + stick left/right = powerslide
   air: LT or RT = catch the board where it is (upright = clean, upside down = casper, on its side = primo) · both = stomp
   casper / primo: a flick (B / X) flips it back over, both triggers stomp it back */
function triggers(inp,now){
 if(S.air||S.grind||S.aHold||S.seq.length||S.manual)S.turnArm=false;   // the right stick was a spin, a grab or a pivot: back to the middle first, or landing with it still out would throw a slide
 else if(Math.abs(SX(inp))<.3)S.turnArm=true;
 if(S.grind)return;
 const eL=inp.LT>.5&&!(prev.LT>.5),eR=inp.RT>.5&&!(prev.RT>.5),eL3=inp.LT>.3&&!(prev.LT>.3),eR3=inp.RT>.3&&!(prev.RT>.3);   // eL3/eR3: a foot going down at all (a light pull counts)
 if(S.air){
  /* the triggers don't catch the board in the air any more (X B / B X does). A STOMP is a fast slam of both triggers to
     100%: from either one starting down to both all the way within FEEL.stompWin. It waits for the board to finish turning,
     then the legs drive it down. A slow squeeze does nothing here (it's for grinds / prep). */
  if((inp.LT>.1&&!(prev.LT>.1)||inp.RT>.1&&!(prev.RT>.1))&&!S.stompPend)S.stompPend={t:now};
  if(S.stompPend){if(inp.LT>=.95&&inp.RT>=.95){if(now-S.stompPend.t<=FEEL.stompWin)queueStomp();S.stompPend=null}
   else if(inp.LT<.2&&inp.RT<.2)S.stompPend=null}
  stepStomp();
  return}
 S.stompPend=null;S.stompQ=false;
 const bal=S.manual&&SIDE(S.manual.type);
 if(bal&&inp.LT>.5&&inp.RT>.5&&(eL||eR)){endBalance('Stomp out');return}
 /* the triggers are your feet, and how far you pull says what that foot's doing:
    BOTH feet down (both triggers) = a manual: whichever is pulled harder picks the end (LT tail = Manual, RT nose = Nose manual),
    and from then on the difference between them is the balance. Let go of either and the board sets down.
    One trigger alone all the way = that end's pop prep: LT full = big pop prep (A pops big), RT full = nollie prep (Y pops off the nose).
    LT alone + the stick = the tail swing (revert / powerslide). */
 if(eL&&!S.manual&&now-S.landT<.3&&!(inp.RT>.3))startRevert();
 if(!S.manual&&inp.LT>.3&&inp.RT>.3&&(eL3||eR3)&&!manAY()&&!S.aHold&&!S.seq.length&&!S.revert){
  S.swing=null;if(S.slide)S.slide=null;startManual(inp.LT>=inp.RT?'manual':'nose')}
 // pop prep you can see: a trigger all the way down on the ground says so and the rider crouches onto that foot
 {const prep=S.air||S.manual||S.grind||S.seq.length||BIKE.on?null:inp.RT>=FEEL.trigFull-.01&&inp.LT>=FEEL.trigFull-.01?null:inp.RT>=FEEL.trigFull-.01?'nollie':inp.LT>=FEEL.trigFull-.01?'big':null;
  if(prep&&prep!==S.prepShown)showTrick(prep==='nollie'?'Nollie prep':'Big prep',prep==='nollie'?'RT all the way · Y pops':'LT all the way · A pops big');
  S.prepShown=prep;if(prep)S.crouch=Math.max(S.crouch,.45)}
 // the back foot (LT, any depth) + a shoulder turn (the stick pushed out from the middle) swings the tail, any time. It lives on LT
 // because plain tricks don't use it, so it never gets in the way of nollies on RT.
 /* the tail swing (LT = back foot, and the stick pushed out to a side). It starts however you get there — stick first, LT
    first, both together, thrown fast or eased out slow — because all that matters is that both are happening: only the
    "both just became true" moment counts, not which one moved. Flick the stick back in quickly = a revert; keep it out
    = a powerslide. RT pulled down is nollie prep and never swings; a trick starting cancels it.
    In the d-pad layout the right stick does it ALONE while you stand and roll (Beatrice, 29 Dec: no move should need the right stick and a
    trigger together). It takes a firmer push, more to the side than up or down. LT + the stick still works. */
 {const sx=SX(inp),ax=Math.abs(sx),solo=inp.body&&!S.manual&&S.turnArm&&!(inp.LT>.2)&&S.vel.length()>.8;
  const lt=(solo||inp.LT>.25)&&!(inp.RT>.3)&&!S.slide&&!S.revert&&!S.aHold&&!S.seq.length&&!S.grind&&!(S.manual&&SIDE(S.manual.type));
  const out=solo?ax>.75&&ax>Math.abs(SY(inp))*1.2:ax>.55,both=lt&&out;
  if(both&&!S.bothWas&&!S.swing)S.swing={t:now,dir:Math.sign(sx),lost:0,solo};S.bothWas=both;
  if(S.swing&&(inp.A||inp.B||inp.X||inp.Y||S.aHold||S.seq.length))S.swing=null;   // a trick's coming (a spin wound up for a nollie): no swing
  if(S.swing){const w=S.swing,still=(w.solo||inp.LT>.2)&&ax>.35&&Math.sign(sx)===w.dir;
   w.relT=still?0:(w.relT||now);w.lost=w.relT?now-w.relT:0;   // the stick can wobble around the middle without calling it off
   if(w.lost>.06){S.swing=null;S.ffPend=null;
    if(now-w.t<SLIDE_HOLD&&!S.revert&&!S.slide){if(S.manual)S.manual=null;startRevert(w.solo?'right stick flick':'LT · stick flick');S.revert.dir=-w.dir}}
   else if(now-w.t>=SLIDE_HOLD){S.swing=null;S.ffPend=null;
    if(S.vel.length()>.8&&!S.slide){if(S.manual)S.manual=null;startSlide(-w.dir,w.solo)}}}}
 if(S.slide&&((S.slide.solo?Math.abs(SX(inp))<.35:inp.LT<.3)||S.vel.length()<.5))endSlide()}
/* powerslide: front foot (RT) then the stick: the board kicks sideways and scrubs speed; let go to come back straight */
const SLIDE_HOLD=.22;   // how long the stick has to stay out before the swing is a powerslide (a quicker flick back is a revert)
function startSlide(dir,solo){S.slide={dir,t:0,off:0,on:true,solo};showTrick('Powerslide',solo?'right stick held':dir>0?'LT · stick right':'LT · stick left');addHist('Powerslide',solo?'RS':'LT')}
function endSlide(){if(S.slide)S.slide.on=false}
function stepSlide(dt){const sl=S.slide;if(!sl)return;sl.t+=dt;
 const target=sl.on?sl.dir*Math.PI/2*.92:0;sl.off+=(target-sl.off)*Math.min(1,dt*(sl.on?14:9));
 if(sl.on){const sp=S.vel.length();if(sp>0)S.vel.multiplyScalar(Math.max(0,sp-(GRIP.BOARDS===1?GRIP.skid(FEEL.hard)*Math.abs(Math.sin(sl.off)):FEEL.slideDecel)*dt)/sp)}   // the drag is the wheels', skidding (grip.js): the further across, the harder it stops you
 else if(Math.abs(sl.off)<.01)S.slide=null}
/* catching: freeze the flip where it is, snapped to the nearest quarter turn, and the spin to the nearest half */
function turningNow(tr){return !!tr&&!tr.caught&&((tr.flip&&S.tt<tr.ft0+tr.fd)||(tr.spin&&S.tt<tr.st0+tr.sd)||(tr.imp&&S.tt<tr.imp.t0+tr.imp.d)||(tr.under&&S.tt<tr.under.t0+tr.under.d)||(tr.hosp&&S.tt<tr.hosp.t0+tr.hosp.d)||(S.rot&&S.rot.target&&Math.abs(S.rot.a)<S.rot.target-.05))}
function queueStomp(){const tr=S.trick;if(!tr||!turningNow(tr))return;S.stompQ=true}   // only while it's turning (a slam on a plain ollie is a 50-50 lock, not a stomp); it lands when the turn ends
function stepStomp(){if(!S.stompQ)return;const tr=S.trick;if(!tr){S.stompQ=false;return}if(turningNow(tr))return;
 S.stompQ=false;S.vy=Math.min(S.vy,-4.5);S.stompLeg={t:0};   // the legs drive it down; the body stays
 if(tr.caught&&tr.land){const c=tr.caught,k=ease(clamp01((S.tt-c.t)/(c.dur||.08))),cur=c.roll0+(c.roll-c.roll0)*k,q=Math.round(cur/(Math.PI*2))*4;
  tr.caught={t:S.tt,roll0:cur,yaw0:c.yaw,roll:q*Math.PI/2,yaw:c.yaw,q,dur:.1};tr.land=null}   // a caught board gets stamped flat too
 if(!/ \+ stomp$/.test(tr.name)){tr.name+=' + stomp';showTrick(tr.name,'both triggers slammed');const top=$('hist').firstChild;if(top)top.textContent=`${physKey(tr.key)}  ${tr.name}`}}
/* catching the board onto its side in the air: X B / B X once it's done turning (side +1 / −1, the same edges as the
   coconut wheelie), so you land in a primo. */
function sideCatch(side){const tr=S.trick;if(!tr||tr.caught)return;
 const roll=boardRoll(tr,spinCurve(clamp01((S.tt-tr.ft0)/tr.fd),tr.fFrom||0)),yaw=tr.spin?tr.spin*Math.PI/180:0;
 let q=Math.round(roll/(Math.PI/2));const want=side>0?1:3;while((((q%4)+4)%4)!==want)q++;
 tr.caught={t:S.tt,roll0:roll,yaw0:yaw,roll:q*Math.PI/2,yaw,q,dur:.12};tr.land='primo';tr.landSide=side;
 tr.name=tr.name+' rail catch';showTrick(tr.name,(side>0?'X · B':'B · X')+': land it for a primo, or flick it back over');const top=$('hist').firstChild;if(top)top.textContent=`${physKey(tr.key)}  ${tr.name}`}
function catchBoard(stomp,at){const tr=S.trick;if(!tr||tr.caught)return;const T=at!=null?at:S.tt;
 const kf=clamp01((T-tr.ft0)/tr.fd),roll=boardRoll(tr,spinCurve(kf,tr.fFrom||0));
 const ks=clamp01((T-tr.st0)/tr.sd),yaw=tr.spin?tr.spin*Math.PI/180*(tr.flip||tr.sFrom?spinCurve(ks,tr.sFrom||0):ease(ks)):0;
 let q=Math.round(roll/(Math.PI/2));if(stomp)q=Math.round(q/4)*4;   // a stomp always lands it upright
 const h=Math.round(yaw/Math.PI);
 tr.caught={t:S.tt,roll0:roll,yaw0:yaw,roll:q*Math.PI/2,yaw:h*Math.PI,q};tr.spin=h*180;
 const m=((q%4)+4)%4;
 const turning=(tr.flip&&T<tr.ft0+tr.fd)||(tr.spin&&T<tr.st0+tr.sd);   // holding LT + RT for a 50-50 on a plain ollie mustn't slam you down
 if(stomp&&turning){S.vy=Math.min(S.vy,-4.5);tr.name+=' + stomp'}
 tr.land=m===2?'casper':m%2?'primo':null;tr.landSide=m===1?1:-1;
 tr.caughtName=tr.name+(m===2?' dark catch':m%2?' rail catch':'');tr.name=tr.caughtName;
 showTrick(tr.name,stomp?'LT + RT':m===2?'flick it back over (B / X) before you land':m%2?'land it for a primo, or flick it back over':'catch');
 const top=$('hist').firstChild;if(top)top.textContent=`${physKey(tr.key)}  ${tr.name}`}
/* flicking a dark / rail catch back over in the air: B = kickflip way, X = heelflip way (the board turns the short way for primo) */
function flickOut(b){const tr=S.trick,c=tr.caught,k=ease(clamp01((S.tt-c.t)/(c.dur||.08))),cur=c.roll0+(c.roll-c.roll0)*k;
 const dir=b==='B'?1:-1,half=tr.land==='casper';let to=cur+dir*(half?Math.PI:Math.PI/2);
 if(!half){to=Math.round(to/(Math.PI*2))*Math.PI*2;if(Math.abs(to-cur)>Math.PI*.75)to=cur+(cur-to>0?-1:1)*Math.PI/2}
 Object.assign(c,{t:S.tt,roll0:cur,roll:to,dur:.18});const how=b==='B'?'kickflip':'heelflip';tr.land=null;
 tr.name=tr.caughtName+' to '+how;S.vy=Math.max(S.vy,FEEL.pop*.2);showTrick(tr.name,keyLabel(b)+' in the air');
 const top=$('hist').firstChild;if(top)top.textContent=`${physKey(tr.key+b)}  ${tr.name}`}
function startRevert(how){if(S.revert)return;S.revert={t:0,dir:dirMul('revert','spin')};addHist('Revert',how||'LT');showTrick('Revert',how?how:'')}


/* ---------------------------------------------------------------- grinds
   Same rule as manuals: the triggers are your feet, they pick which wheels carry you. LT + RT = 50-50, LT (back foot) = 5-0,
   RT (front foot) = nosegrind. X / B held as you lock on tip the board to the heel / toe side, the same sides they mean in
   flips: on the back truck that's a smith (front truck down the outside) or a feeble (front truck over the obstacle), on the
   front truck a crooked (angled to the outside) or an overcrook (angled over it). A board that comes down sideways slides:
   boardslide (nose over the far side) or lipslide (tail over); with LT / RT the tail / nose takes it: tailslide / noseslide.
   Once locked the face buttons are back to normal (A pops out, X A pops a shove-it out…); changing triggers changes the grind. */
const GR={contact:-.046,deck:.003};
function grindType(kind,lt,rt,mod,toward){   // toward: +1 = the tip goes over the obstacle, -1 = to the outside
 if(kind==='slide'){return lt&&!rt?'Tailslide':rt&&!lt?'Noseslide':toward>0?'Boardslide':'Lipslide'}
 if(lt&&rt)return'50-50';
 if(lt)return!mod?'5-0':toward>0?'Feeble':'Smith';
 return!mod?'Nosegrind':toward>0?'Overcrook':'Crooked'}
const GPOSE={ '50-50':{cx:0,p:0,yo:0},'5-0':{cx:-TRUCK.WB/2,p:.2,yo:0},'Nosegrind':{cx:TRUCK.WB/2,p:-.2,yo:0},
 'Smith':{cx:-TRUCK.WB/2,p:-.28,yo:.28},'Feeble':{cx:-TRUCK.WB/2,p:-.14,yo:.32},'Crooked':{cx:TRUCK.WB/2,p:-.1,yo:.3},'Overcrook':{cx:TRUCK.WB/2,p:-.08,yo:.34},
 'Boardslide':{cx:0,p:0,yo:0,slide:1},'Lipslide':{cx:0,p:0,yo:0,slide:1},'Noseslide':{cx:.3,p:-.05,yo:0,slide:1},'Darkslide':{cx:0,p:0,yo:0,slide:1,dark:1},'Tailslide':{cx:-.3,p:.05,yo:0,slide:1}};
function tryLock(prevPos,inp){const tr=S.trick;
 if(tr&&!tr.caught&&((tr.flip&&S.tt<tr.ft0+tr.fd)||(tr.spin&&S.tt<tr.st0+tr.sd)||(tr.imp&&S.tt<tr.imp.t0+tr.imp.d)))return false;   // still turning: not on its wheels yet
 const dark=tr&&tr.caught&&tr.land==='casper';if(tr&&tr.caught&&tr.land&&!dark)return false;   // on its side: no; upside down: only a darkslide
 for(const l of LINES){
  const rel=S.pos.clone().sub(l.a),t=rel.dot(l.dir);if(t<.1||t>l.len-.1)continue;
  const off=rel.dot(l.perp),off0=prevPos.clone().sub(l.a).dot(l.perp);
  if(Math.abs(off)>.2&&Math.sign(off)===Math.sign(off0))continue;   // not over it (and didn't cross it this step)
  const lineYaw=Math.atan2(-l.dir.z,l.dir.x);let d=S.yaw-lineYaw;d=Math.atan2(Math.sin(d),Math.cos(d));const ad=Math.abs(d),across=Math.min(ad,Math.PI-ad);
  const sideways=across>1.0,aligned=across<.6;if(!sideways&&!aligned)continue;
  {const hv=Math.hypot(S.vel.x,S.vel.z);if(hv>.3&&Math.abs(S.vel.x*l.hd.x+S.vel.z*l.hd.z)/hv<.45)continue}   // you have to be travelling along it: straight at a ledge you just land on top
  const lt=inp.LT>.5,rt=inp.RT>.5;if(dark&&!aligned)continue;if(aligned&&!lt&&!rt&&!dark)continue;   // grinds take your feet (triggers); a dark-caught board just slides
  const contactY=dark?-.0146:sideways?GR.deck:GR.contact,yNow=S.pos.y+contactY,yPrev=prevPos.y+contactY;
  const ly=l.a.y+l.dir.y*t;if(!(yPrev>=ly-.03&&yNow<=ly+.06))continue;
  // lock on
  const approach=Math.sign(off0)||Math.sign(off)||1,obs=l.obs?l.obs.clone():l.perp.clone().multiplyScalar(-approach);   // a rail: "over it" = the far side
  const fac=J.facing?J.facing.clone():new THREE.Vector3(0,0,-1),mod=sideways?null:(inp.X?'X':inp.B?'B':null);
  let toward=0,base;
  if(sideways){base=lineYaw+Math.sign(d)*Math.PI/2;const nose=fwdOf(base);toward=Math.sign(nose.dot(obs))||1}
  else{base=ad<Math.PI/2?lineYaw:lineYaw+Math.PI;if(mod){const drop=mod==='X'?fac.clone().negate():fac;toward=Math.sign(drop.dot(obs))||1}}
  const type=dark?'Darkslide':grindType(sideways?'slide':'grind',lt,rt,mod,toward);
  const v=S.vel.dot(l.dir);
  S.grind={l,t,v,base,type,mod,toward,bal:(Math.random()-.5)*.03,bv:(Math.random()<.5?-1:1)*.05,time:0,
   fs:fac.dot(obs)>0,drop:mod?(mod==='X'?fac.clone().negate():fac.clone()):null,lt,rt};
  S.air=false;S.vy=0;S.rot=null;S.manual=null;S.crouch=Math.max(S.crouch,.7);
  if(tr){if(tr.name!=='Ollie')addHist(tr.name,'');S.trick=null}
  grindName();return true}
 return false}
function grindName(){const g=S.grind,nm=g.type==='Darkslide'?'Darkslide':(g.fs?'Frontside ':'Backside ')+g.type;g.name=nm;
 showTrick(nm,g.type==='Darkslide'?'A pops it back over, A B / A X flips it out':g.type==='50-50'?'LT + RT':g.lt&&!g.rt?'LT'+(g.mod?' + '+g.mod:''):g.rt&&!g.lt?'RT'+(g.mod?' + '+g.mod:''):'board sideways')}
function grindSwitch(inp){const g=S.grind;if(GPOSE[g.type].slide)return;const lt=inp.LT>.5,rt=inp.RT>.5;if(!lt&&!rt)return;   // let go of both: keep the grind you're in
 if(lt===g.lt&&rt===g.rt)return;g.lt=lt;g.rt=rt;g.mod=null;g.type=grindType('grind',lt,rt,null,0);addHist(g.name+' '+g.time.toFixed(1)+' s','');g.time=0;grindName()}
function endGrind(how){const g=S.grind;if(!g)return;addHist(g.name+' '+g.time.toFixed(1)+' s',how||'');S.grind=null}
function stepGrind(dt,inp){const g=S.grind,P=GPOSE[g.type];g.time+=dt;
 g.v-=Math.sign(g.v)*(P.slide?FEEL.slideFric:FEEL.grindFric)*dt;if(Math.abs(g.v)<.25)g.v=.25*(Math.sign(g.v)||1);
 g.t+=g.v*dt;
 // balance: tips over on its own, the left stick leans back against it
 g.bv+=(g.bal*3.2+(Math.random()-.5)*.6*dt*60*.05-inp.lx*1.4)*dt;g.bv*=Math.exp(-dt*.6);g.bal+=g.bv*dt;
 const l=g.l;g.v-=FEEL.grav*l.dir.y*dt;S.vel.copy(l.hd).multiplyScalar(g.v*Math.hypot(l.dir.x,l.dir.z));   // sloped rails pull you down them
 if(g.t<0||g.t>l.len||Math.abs(g.bal)>.32){   // off the end, or leaned too far
  const fell=Math.abs(g.bal)>.32;if(fell){S.vel.addScaledVector(l.perp,Math.sign(g.bal)*.8);showTrick(g.name,'leaned off')}
  if(P.dark)S.darkFall=true;   // still upside down: comes down a bail
  endGrind(fell?'leaned off':'');S.air=true;S.vy=(fell?0:.4)+l.dir.y*g.v;S.tt=0;S.trick=null;S.rot=null;return}
 // put the contact point on the line
 S.yaw=g.base+(P.yo*(g.toward||1)*(P.slide?0:1));
 const p=P.p,cy=P.dark?-.0146:P.slide?GR.deck:GR.contact,cx=P.cx,c2x=cx*Math.cos(p)-cy*Math.sin(p),c2y=cx*Math.sin(p)+cy*Math.cos(p);
 const pt=l.a.clone().addScaledVector(l.dir,g.t);
 S.pos.set(pt.x-c2x*Math.cos(S.yaw),pt.y-c2y,pt.z+c2x*Math.sin(S.yaw))}