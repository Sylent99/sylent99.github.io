/*
 * Manca: the skateboard beside the road in a song. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by highway.js.
 *
 * Beatrice, 1 January 2027: "my girlfriend says she misses the skateboard / Do we put one next to the highway angled the same way that does the tricks named? / And the named tricks can go above it".
 * It lies in the road's own plane, seen by the same eye (the numbers of the CSS that leans the road), so the two belong together.
 * ONE TRICK AT A TIME. The one it had before did a trick for every note and only twitched. This one finishes what it is doing (TIME seconds); of what was played meanwhile it does the one that is worth the most next. The name under it is always what IT is doing ("put the names underneath it").
 * WHICH WAY IT TURNS ("make it rotate the correct way"): the nose points away up the road and the skater is goofy, as in the game, so he stands facing left. A kickflip rolls to the right, its left edge coming up; a heelflip the other way. Backside is against the clock seen from above, frontside with it: a tre flip goes round backside, a laser flip frontside, a down after a flip backside, an up frontside.
 * A fast run that is held it flips through to the end, a hold it grinds on a rail.
 */
const TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),st=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
export const DECK={X:235,Z:-175,SIZE:470,TIME:.44,HIGH:.42,WAIT:.5};
/* on the rail: [nose up, turned, how far along the board the rail is] */
const RAIL={'50-50':[0,0,0],'5-0':[.3,0,0],Smith:[-.16,.34,0],Nosegrind:[-.3,0,0],Crooked:[-.16,-.36,0],Tailslide:[0,Math.PI/2,-.28],Noseslide:[0,Math.PI/2,.28]};
export default async function makeDeck({THREE,K,box,after}){
const src=await fetch(new URL('../physics/board.js'+new URL(import.meta.url).search,import.meta.url)).then(r=>r.text()),a=src.indexOf('function makeBoard(){'),z=src.indexOf('const board=makeBoard()'),board=new Function('THREE',src.slice(a,z)+'\nreturn makeBoard()')(THREE);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,10,6000),stage=new THREE.Group(),ride=new THREE.Group(),spin=new THREE.Group();scene.add(new THREE.HemisphereLight(0xfff3df,0x3a3550,.85));{const d=new THREE.DirectionalLight(0xfff0dd,1.1);d.position.set(-2,3,3);scene.add(d)}
board.rotation.y=Math.PI/2;board.traverse(o=>{if(o.isMesh&&o.material.metalness>.5)o.material.metalness=.2});spin.add(board);ride.add(spin);stage.add(ride);scene.add(stage);stage.rotation.x=(90-K.TILT)*Math.PI/180;
const rail=new THREE.Mesh(new THREE.BoxGeometry(.045,.045,1.25),new THREE.MeshStandardMaterial({color:0xb8b4c8,roughness:.5}));rail.position.set(0,.0225,-.24);stage.add(rail);
const R=new THREE.WebGLRenderer({alpha:true,antialias:true});R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.setClearColor(0,0);R.domElement.style.cssText='position:absolute;left:0;top:0;z-index:-1;width:100%!important;height:100%!important';after.after(R.domElement);
const word=document.createElement('div');word.style.cssText='position:absolute;transform:translateX(-50%);text-align:center;font-size:26px;line-height:1.15;white-space:pre-line;width:24vw';box.append(word);
let now=null,next=null,t0=0,on=0,pose=[0,0,0],sway=0,shown='',since=-9;
return {reset(){now=next=null;on=0;shown='';word.textContent=''},
 hide(v){R.domElement.style.display=word.style.display=v?'none':'block'},
 size(w,h,u,q){const line=h-(K.HIGH-K.LINE)*u;R.setPixelRatio(q);R.setSize(w,h,false);cam.aspect=w/(2*line);cam.fov=2*Math.atan(line/(K.EYE*u))*180/Math.PI;cam.position.z=K.EYE*u;cam.setViewOffset(w,2*line,0,0,w,h);cam.updateProjectionMatrix();
  const x=Math.max(-(K.WIDE/2+DECK.X)*u,-w/2+120*u);stage.position.set(x,-DECK.Z*u*Math.cos(K.TILT*Math.PI/180),DECK.Z*u*Math.sin(K.TILT*Math.PI/180));stage.scale.setScalar(DECK.SIZE*u);const s=K.EYE*u/(K.EYE*u-stage.position.z);word.style.left=w/2+x*s+'px';word.style.top=line+34*u+'px'},
 /* f: what the trick is (arrows.js), p: what it is worth, text: how it is written */
 trick(f,p,text,t){if(!next||p>=next.p||t-next.t>DECK.WAIT)next={f,p,text,t}},
 /* run: {name, turns so far, kick, nollie} while a fast run is held; grind: its name while there is one */
 draw(t,dt,run,grind){const k=r=>1-Math.exp(-dt*r);if(next&&t-next.t>DECK.WAIT)next=null;if(now&&t-t0>=DECK.TIME)now=null;if(!now&&next&&!run){now=next;next=null;t0=t;shown=now.text;since=t}
  let y=0,rx=0,ry=0,rz=0;const held=!run&&!now&&grind;on+=((held||now&&grind?1:0)-on)*k(16);
  if(run){now=null;shown=run.name;since=t;const a=run.at,up=st(a/.14)*st(run.left/.12);y=DECK.HIGH*.8*up;rz=(run.kick?-1:1)*TAU*run.turns;rx=(run.nollie?-1:1)*.3*(a<.14?st(a/.07)*(1-st((a-.07)/.07)):0)}
  else if(now){const f=now.f,p=cl((t-t0)/DECK.TIME,0,1),e=st((p-.14)/.66),air=cl((p-.06)/.86,0,1);y=DECK.HIGH*4*air*(1-air)*(f.two||f.low?1:.8);rx=(f.nollie?-1:1)*.62*(p<.14?st(p/.14):1-st((p-.14)/.3));const way=f.kick?1:-1;if(f.two)rz=-way*TAU*e;ry=f.two?(f.spin?way*TAU*e:f.half?-f.half*Math.PI*e:0):f.side?(f.l===0?1:-1)*Math.PI*e:0}
  const G=RAIL[grind]||RAIL['50-50'];for(let i=0;i<3;i++)pose[i]+=((held?G[i]:0)-pose[i])*k(18);sway+=dt;if(held){shown=grind;since=t}
  ride.position.set(pose[2]*Math.sin(pose[1]),.0814+y+.075*on+Math.sin(t*120)*.004*(held?1:0),0);spin.rotation.order='YXZ';spin.rotation.set(rx+pose[0],ry+pose[1]+(held?Math.sin(t*23)*.02:0),rz+Math.sin(sway*1.7)*.03*(1-on));rail.visible=on>.03;rail.scale.set(on,on,1);for(const o of board.userData.wheels||[])o.rotation.z-=dt*30*(y>.02||on>.5?.3:1);
  word.textContent=shown;word.style.opacity=cl(1.6-(t-since)*1.6+(now?1:0),0,1);R.render(scene,cam)}}}
