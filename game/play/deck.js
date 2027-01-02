/*
 * Manca: the skateboard at the line in a song. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by highway.js.
 *
 * Beatrice, 1 January 2027: "my girlfriend says she misses the skateboard / Do we put one next to the highway angled the same way that does the tricks named? / And the named tricks can go above it".
 * For a day it had a road of its own beside the notes. Then, the same evening: "I think the skateboard can be the press indicator / if it's on a tree, then it's grinding / then we don't need the wooden fretboard there". So it rides at the line, under the arrows that are pressed, grinds while a hold is on, and rolls over open notes on its back wheels. The road and the notes stay as they were: a first try with a wooden road, standing rails and boxes was "WAY too busy and changed the whole look".
 * ONE TRICK AT A TIME. The one it had before did a trick for every note and only twitched. This one finishes what it is doing (TIME seconds, SMALL for one without a flip; a flip that is flicked out of an ollie or nollie goes on from that pop); of what was played meanwhile it does the one that is worth the most next. The name under it is always what IT is doing ("put the names underneath it").
 * WHICH WAY IT TURNS ("make it rotate the correct way"): the nose points away up the road and the skater is goofy, as in the game, so he stands facing left. A kickflip rolls to the right, its left edge coming up; a heelflip the other way. Backside is against the clock seen from above, frontside with it: a tre flip goes round backside, a laser flip frontside, a down after a flip backside, an up frontside.
 * A fast run that is held it flips through to the end, a hold it grinds on a rail.
 */
const TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),st=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
/* Z: where the board is (0 is the line, more is nearer): so that its front truck is seen on the strum line ("have the skateboard line up so the trucks are the strum"), SIZE: how big, LIFT: how high a grind is, MANNY: how far the nose is up in a manual, TIME: a flip, SMALL: a trick without one */
export const DECK={Z:122,SIZE:330,LIFT:.05,MANNY:.5,TIME:.46,SMALL:.4,HIGH:.42,WAIT:.5,LEAST:.38};
/* THE GRINDS, by the names of arrows.js (Beatrice: "totally revamp the grinds ... they aren't properly labeled or have proper animations"). at: which part of the board is on the rail, along it: the front truck, the back one, or the middle; up: how far the nose is up; turn: nose to the left (+) or right (-); roll: right side up (+); high: how high the rail is, so that what hangs beside it has room; spark: whether metal is on it.
   Crooked and overcrook lock the front truck and swing the tail up and out, the nose to where the other arrow is; smith and feeble lock the back truck and let the front hang beside the rail, the smith lower. It is the truck that is held to the middle of the rail, and the board moves round it */
const T_=.241,POSE={'50-50':{at:0,up:0,turn:0,roll:0,high:.07,spark:1},'5-0':{at:T_,up:.46,turn:0,roll:0,high:.07,spark:1},Nosegrind:{at:-T_,up:-.46,turn:0,roll:0,high:.1,spark:1},
 Crooked:{at:-T_,up:-.36,turn:-.62,roll:-.2,high:.12,spark:1},Overcrook:{at:-T_,up:-.36,turn:.62,roll:.2,high:.12,spark:1},Smith:{at:T_,up:-.3,turn:-.46,roll:-.26,high:.17,spark:1},Feeble:{at:T_,up:-.1,turn:.46,roll:.24,high:.12,spark:1},
 Boardslide:{at:0,up:0,turn:Math.PI/2,roll:0,high:.1,spark:0,side:1}};
/* HOP: how high and how long it pops up to lock on, or to switch to another grind */
const HOP=[.13,.17],BAR=.056;
/* SPARKS: slivers that fly back from the truck, white, then orange, as on the cover */
function makeSparks(THREE,stage){const N=44,m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false,fog:false,transparent:true,depthWrite:false}),N),P=[],M=new THREE.Matrix4(),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),eye=new THREE.Vector3(0,.79,.61),C=['#fffbe6','#ffd75a','#ff9a2e','#e8501c'].map(c=>new THREE.Color(c).convertSRGBToLinear()),col=new THREE.Color();m.frustumCulled=false;m.renderOrder=5;stage.add(m);for(let i=0;i<N;i++){P.push({a:9,l:1,p:new THREE.Vector3(),v:new THREE.Vector3()});m.setColorAt(i,C[0])}let due=0,k=0;
 return {clear(){for(const q of P)q.a=9},tick(dt,at){if(at){due+=dt*85;while(due>1){due--;const q=P[k++%N];q.a=0;q.l=.16+Math.random()*.2;q.p.copy(at);q.p.x+=(Math.random()-.5)*26;q.v.set((Math.random()-.5)*560,70+Math.random()*250,330+Math.random()*430)}}else due=0;
  P.forEach((q,i)=>{q.a+=dt;if(q.a>=q.l){M.makeScale(0,0,0);m.setMatrixAt(i,M);return}q.v.y-=900*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<2){q.p.y=2;q.v.y*=-.3}const f=q.a/q.l,len=Math.max(9,q.v.length()*.045*(1-f*.5)),w=6.5*(1-f*.75);X.copy(q.v).normalize();Y.crossVectors(eye,X).normalize();Z.crossVectors(X,Y);M.makeBasis(X.multiplyScalar(len),Y.multiplyScalar(w),Z);M.setPosition(q.p);m.setMatrixAt(i,M);const c=f*(C.length-1),j=Math.min(C.length-2,c|0);m.setColorAt(i,col.copy(C[j]).lerp(C[j+1],c-j))});m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}}
export default async function makeDeck({THREE,K,INK,box,after}){
const src=await fetch(new URL('../physics/board.js'+new URL(import.meta.url).search,import.meta.url)).then(r=>r.text()),a=src.indexOf('function makeBoard(){'),z=src.indexOf('const board=makeBoard()'),board=new Function('THREE',src.slice(a,z)+'\nreturn makeBoard()')(THREE);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,10,6000),stage=new THREE.Group(),ride=new THREE.Group(),spin=new THREE.Group();scene.add(new THREE.HemisphereLight(0xfff3df,0x5a5278,1.15));{const d=new THREE.DirectionalLight(0xfff0dd,1.9);d.position.set(-2,3,3);scene.add(d)}
const SKIN=await import('./skin.js'+new URL(import.meta.url).search);await SKIN.dress(THREE,board);board.rotation.y=Math.PI/2;spin.add(board);ride.add(spin);ride.scale.setScalar(DECK.SIZE);stage.add(ride);scene.add(stage);scene.fog=new THREE.Fog(INK,1,2);stage.rotation.x=(90-K.TILT)*Math.PI/180;
const dim=SKIN.shade(THREE);stage.add(dim);const sparks=makeSparks(THREE,stage),spot=new THREE.Vector3(),turned=new THREE.Euler(0,0,0,'YXZ');
/* the meter stands beside the road in the same scene (gauge.js) */
const dial=(await import('./gauge.js'+new URL(import.meta.url).search)).default({THREE,stage,K});let room=true;
const R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true/* or it would be gone from a video once the song is over and it is not drawn any more */});R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.setClearColor(0,0);R.domElement.style.cssText='position:absolute;left:0;top:0;z-index:-1;width:100%!important;height:100%!important';after.after(R.domElement);
const word=document.createElement('div');word.style.cssText='position:absolute;text-align:left;line-height:1.1;white-space:pre';box.append(word);
let flick=0,long=.44,now=null,next=null,t0=0,on=0,pose=[0,0,0,0,0],sway=0,shown='',since=-9,at=0,lean=0,box_=0,bump=0,turn=null;
return {word,cv:R.domElement,reset(){now=next=turn=null;on=0;pose=[0,0,0,0,0];sparks.clear();shown='';word.textContent=''},
 hide(v){R.domElement.style.display=v?'none':'block'},
 size(w,h,u,q,two){const line=h-(K.HIGH-K.LINE)*u;R.setPixelRatio(q);R.setSize(w,h,false);cam.aspect=w/(2*line);cam.fov=2*Math.atan(line/(K.EYE*u))*180/Math.PI;cam.position.z=K.EYE*u;cam.setViewOffset(w,2*line,0,0,w,h);cam.updateProjectionMatrix();
  stage.scale.setScalar(u);scene.fog.near=(K.EYE+K.LONG*.45)*u;scene.fog.far=(K.EYE+K.LONG*.615)*u;room=two;word.style.display=two?'block':'none';/* "put it to the right of the 3x multiplier": under the score, beside the meter; what it paid is on a line of its own, for the room is narrow */word.style.left=w/2+478*u+'px';word.style.top=line-252*u+'px';word.style.fontSize=42*u+'px'},
 /* f: what the trick is (arrows.js), p: what it is worth, text: how it is written, room: how long until the next one. EVERY FLIP IS SEEN: it is done in the time there is, at most TIME and not under LEAST, so that it has landed when the next one comes; a quick one stays lower. (Until 1 January it finished what it was doing and left out what came meanwhile: of 628 tricks in 100 seconds of Master of Puppets it showed 181) */
 trick(f,p,text,t,room=1){now={f,p,text,t};next=null;t0=flick=t;long=cl(room*.94,DECK.LEAST,f.two||f.low?DECK.TIME:DECK.SMALL);shown=text;since=t},
 /* it swings over to where the arrow is, leaning into it. While a trick is being done it only goes there */
 carve(text,t){turn={t,dir:0};if(!now&&text){shown=text;since=t;next=null}},
 /* A, or a chug on the pad: the board gives a little under it */
 bump(){bump=1},
 /* run: {name, turns so far, kick, nollie} while a fast run is held; grind: its name while there is one; w: {rails: the middle of every lane whose hold is on, pad: on an open note, x: where the pressed arrows are, lean: -1 up, 1 down} */
 draw(t,dt,run,grind,w,meter){dial.draw(room?meter:null,t,dt);const k=r=>1-Math.exp(-dt*r),R_=w.rails,two=R_.length>1,rail=R_.length>0,pad=w.pad;
  if(next&&t-next.t>DECK.WAIT)next=null;if(now&&t-t0>=long)now=null;if(!now&&next&&!run){now=next;next=null;t0=flick=t;long=now.f.two||now.f.low?DECK.TIME:DECK.SMALL;shown=now.text;since=t}
  /* a rail holds it; otherwise it is where the thumb is. Two at once: across both */
  const to=rail?R_.reduce((a,x)=>a+x,0)/R_.length:w.x;if(turn&&!turn.dir)turn.dir=cl((w.x-w.from)/260,-1,1)||.001;const cp=turn?cl((t-turn.t)/.38,0,1):1,swing=cp<1&&!now&&!run&&!rail?turn.dir*Math.sin(cp*Math.PI):0;at+=(to-at)*k(rail?20:swing?15:26);lean+=(w.lean-lean)*k(22);box_+=((pad?1:0)-box_)*k(pad?34:16);bump*=1-k(14);
  let y=0,rx=0,ry=0,rz=0;const held=!run&&!now&&rail&&!pad;on+=((rail&&!pad?1:0)-on)*k(18);
  if(run){now=null;shown=run.name;since=t;const a=run.at,up=st(a/.14)*st(run.left/.12);y=DECK.HIGH*.8*up;rz=(run.kick?-1:1)*TAU*run.turns;rx=(run.nollie?-1:1)*.3*(a<.14?st(a/.07)*(1-st((a-.07)/.07)):0)}
  else if(now){const f=now.f,p=cl((t-t0)/long,0,1),q=flick>t0?cl((t-flick)/(t0+long-flick),0,1)*.86+.14:p,e=st((q-.14)/.66),air=cl((p-.06)/.86,0,1);y=DECK.HIGH*4*air*(1-air)*(f.two||f.low?1:.8)*(.35+.65*Math.min(1,long/DECK.TIME))*(f.high||1);rx=(f.nollie?-1:1)*.62*(p<.14?st(p/.14):1-st((p-.14)/.3));const way=f.kick?1:-1;if(f.two)rz=-way*TAU*e;ry=f.two?(f.spin?way*f.spin*TAU*e:f.half?-f.half*Math.PI*e:0):f.side?(f.l===0?1:-1)*Math.PI*e:0}
  /* the grind: pose goes to what it looks like, [nose up, turned, rolled, which part is on the rail, how high]; a flip or a run lets go of it */
  const G=held&&grind?POSE[grind.name]||POSE['50-50']:null,aim=G?[G.up,G.side?-G.turn*grind.lean:G.turn,G.roll,G.at,G.high]:[0,0,0,0,rail&&!pad?.07:0];for(let i=0;i<5;i++)pose[i]+=(aim[i]-pose[i])*k(21);sway+=dt;if(G){shown=grind.name+(grind.paid>=1?'  +'+Math.round(grind.paid).toLocaleString('en-US'):'');since=t;const p=(t-grind.hop)/HOP[1];if(p>=0&&p<1)y=HOP[0]*4*p*(1-p)}
  /* a manual: on the back wheels, and only while nothing else is done */
  const man=box_*(now||run?0:1)*(DECK.MANNY+.05*Math.sin(sway*5)-bump*.1),z=DECK.Z,S_=DECK.SIZE,slide=(to-at)*.0016*(1-on);
  const shake=G&&G.spark&&!y;spin.rotation.order='YXZ';spin.rotation.set(rx+pose[0]+man+lean*.1*(1-on)*(1-box_)+(shake?Math.sin(t*61)*.012:0),ry+pose[1]-slide*(swing?.3:1)-swing*.62+(shake?Math.sin(t*23)*.022:0),rz+pose[2]-slide*(swing?.3:.9)-swing*.42+Math.sin(sway*1.7)*.03*(1-on));
  /* rolling or in the air it is held by its middle; on a rail by the truck that is on it: where that truck is from the middle, as the board is turned now, is taken off */
  turned.set(pose[0],pose[1],pose[2]);spot.set(0,-BAR,pose[3]).applyEuler(turned);
  ride.position.set(at-spot.x*S_*on,((.0814+Math.sin(Math.max(0,man))*.19-bump*.012)*(1-on)+(pose[4]-spot.y)*on+y+(shake?Math.sin(t*120)*.004:0))*S_,z);
  sparks.tick(dt,G&&G.spark&&!y&&on>.6?spot.set(at,pose[4]*S_,z+spot.z*S_):null);
  {const up=ride.position.y/S_-.0814,g=1+up*.9;dim.position.set(at,1.5,z);dim.rotation.y=ry+pose[1];dim.scale.set(S_*.36*g,1,S_*.98*g);dim.material.opacity=cl(1-up*1.5,.25,1)}for(const o of board.userData.wheels||[])o.rotation.z-=dt*30*(y>.02||on>.5?.3:1);
  word.textContent=shown.replace(/  \+/,'\n+');word.style.opacity=cl(1.6-(t-since)*1.6+(now?1:0),0,1);R.render(scene,cam)}}}
