/*
 * Manca: the skateboard beside the road in a song. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by highway.js.
 *
 * Beatrice, 1 January 2027: "my girlfriend says she misses the skateboard / Do we put one next to the highway angled the same way that does the tricks named? / And the named tricks can go above it".
 * Then: "I have better idea / Make it 2 highways / But the one on the right is the board". So it has a road of its own, as wide and as long as the road of the notes, with the same lean and eye, going by at the same speed. Every hold of the song is a rail on it, as long as the hold, and it is under the board exactly while the hold lasts. Not held: the board rolls past beside the rail.
 * Then: "recenter the highway and put the skateboard next to it, thus making the skateboard slightly angled to the left". One picture, one vanishing point: the notes' road is in the middle and the board's strip, narrower, runs beside it on the right toward the same point.
 * ONE TRICK AT A TIME. The one it had before did a trick for every note and only twitched. This one finishes what it is doing (TIME seconds, SMALL for one without a flip; a flip that is flicked out of an ollie or nollie goes on from that pop); of what was played meanwhile it does the one that is worth the most next. The name under it is always what IT is doing ("put the names underneath it").
 * WHICH WAY IT TURNS ("make it rotate the correct way"): the nose points away up the road and the skater is goofy, as in the game, so he stands facing left. A kickflip rolls to the right, its left edge coming up; a heelflip the other way. Backside is against the clock seen from above, frontside with it: a tre flip goes round backside, a laser flip frontside, a down after a flip backside, an up frontside.
 * A fast run that is held it flips through to the end, a hold it grinds on a rail.
 */
const TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),st=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
/* X: the middle of its strip, from the middle of the notes' road, WIDE: how wide the strip is, Z: where on its road the board is (0 is the near end), SIZE: how big, TUBE: how thick a rail is, RAIL: [_, how high a rail is], BESIDE: how far from a rail it rolls */
export const DECK={X:680,WIDE:360,Z:-410,SIZE:520,TUBE:17,RAIL:[28,54],BESIDE:.3,TIME:.44,SMALL:.3,HIGH:.42,WAIT:.5};
/* on the rail: [nose up, turned, how far along the board the rail is] */
const RAIL={'50-50':[0,0,0],'5-0':[.3,0,0],Smith:[-.16,.34,0],Nosegrind:[-.3,0,0],Crooked:[-.16,-.36,0],Tailslide:[0,Math.PI/2,-.28],Noseslide:[0,Math.PI/2,.28]};
export default async function makeDeck({THREE,K,INK,box,after}){
const src=await fetch(new URL('../physics/board.js'+new URL(import.meta.url).search,import.meta.url)).then(r=>r.text()),a=src.indexOf('function makeBoard(){'),z=src.indexOf('const board=makeBoard()'),board=new Function('THREE',src.slice(a,z)+'\nreturn makeBoard()')(THREE);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,10,6000),stage=new THREE.Group(),ride=new THREE.Group(),spin=new THREE.Group();scene.add(new THREE.HemisphereLight(0xfff3df,0x5a5278,1.15));{const d=new THREE.DirectionalLight(0xfff0dd,1.9);d.position.set(-2,3,3);scene.add(d)}
const SKIN=await import('./skin.js'+new URL(import.meta.url).search);await SKIN.dress(THREE,board);board.rotation.y=Math.PI/2;spin.add(board);ride.add(spin);ride.scale.setScalar(DECK.SIZE);stage.add(ride);scene.add(stage);scene.fog=new THREE.Fog(INK,1,2);stage.rotation.x=(90-K.TILT)*Math.PI/180;
const unit=new THREE.BoxGeometry(1,1,1);
const road=SKIN.fretboard(THREE,stage,DECK.WIDE,K.LONG),dim=SKIN.shade(THREE);stage.add(dim);
/* a rail is a guitar string (skin.js), TUBE thick, stretched over a saddle of bone at each end */
const pipe=new THREE.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2),mat=(c,r)=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:r}),pool=(n,g,m)=>[...Array(n)].map(()=>{const o=new THREE.Mesh(g,m);o.visible=false;stage.add(o);return o}),strings=SKIN.strung(THREE,24),rails=pool(24,pipe,strings[0]),saddles=pool(48,unit,mat('#d9cfb4',.6)),feet=pool(48,unit,mat('#3a2620',.8));rails.forEach((o,i)=>{o.material=strings[i]});
/* lay: what is on the road now. ut: how far the song has come, v: how long a second is */
function lay(ut,v,list,t,hum,beats,U){road.go(ut,v,DECK.Z,beats,U);const T=DECK.TUBE,H=DECK.RAIL[1];let k=0,m=0,here=false;for(const [a,b] of list){const z0=Math.min(0,DECK.Z-(a-ut)*v),z1=Math.max(-K.LONG,DECK.Z-(b-ut)*v);if(z0<-K.LONG)break;if(z1>=0)continue;if(ut-a>.1&&b>ut)here=true;const o=rails[k++];if(!o)break;o.visible=true;o.scale.set(T,T,Math.max(1,z0-z1));o.position.set(here&&ut>=a&&ut<b&&hum?Math.sin(t*95)*hum*3.2:0,H-T/2+(ut>=a&&ut<b?Math.sin(t*131)*hum*1.6:0),(z0+z1)/2);o.material.userData.lay(Math.max(1,z0-z1),z1,ut*v);
  /* the saddles stand where they stand on the road */
  const inn=Math.min(20,(b-a)*v*.2);for(const z of [DECK.Z-(a-ut)*v-inn,DECK.Z-(b-ut)*v+inn]){if(z>-10||z<-K.LONG||m>=saddles.length)continue;const p=saddles[m],q=feet[m++];p.visible=q.visible=true;p.scale.set(64,H-T*.55,13);p.position.set(0,(H-T*.55)/2,z);q.scale.set(104,11,34);q.position.set(0,5,z)}}
 for(;k<rails.length;k++)rails[k].visible=false;for(;m<saddles.length;m++)saddles[m].visible=feet[m].visible=false;return here}
const R=new THREE.WebGLRenderer({alpha:true,antialias:true});R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.setClearColor(0,0);R.domElement.style.cssText='position:absolute;left:0;top:0;z-index:-1;width:100%!important;height:100%!important';after.after(R.domElement);
const word=document.createElement('div');word.style.cssText='position:absolute;transform:translateX(-50%);text-align:center;font-size:26px;line-height:1.15;white-space:nowrap';box.append(word);
let flick=0,long=.44,off=0,now=null,next=null,t0=0,on=0,pose=[0,0,0],sway=0,shown='',since=-9;
return {reset(){now=next=null;on=0;shown='';word.textContent=''},
 hide(v){R.domElement.style.display=word.style.display=v?'none':'block'},
 size(w,h,u,q){const line=h-(K.HIGH-K.LINE)*u;R.setPixelRatio(q);R.setSize(w,h,false);cam.aspect=w/(2*line);cam.fov=2*Math.atan(line/(K.EYE*u))*180/Math.PI;cam.position.z=K.EYE*u;cam.setViewOffset(w,2*line,0,0,w,h);cam.updateProjectionMatrix();
  stage.scale.setScalar(u);stage.position.x=DECK.X*u;scene.fog.near=(K.EYE+K.LONG*.45)*u;scene.fog.far=(K.EYE+K.LONG*.615)*u;word.style.left=w/2+DECK.X*u+'px';word.style.top=line+26*u+'px'},
 /* f: what the trick is (arrows.js), p: what it is worth, text: how it is written */
 trick(f,p,text,t){if(f.line&&now&&!now.f.two&&!now.f.side&&t-t0<.25){now={f,p,text,t};shown=text;since=t;flick=t;long=t-t0+DECK.TIME*.85;if(next&&next.p<=p)next=null;return}if(!next||p>=next.p||t-next.t>DECK.WAIT)next={f,p,text,t}},
 /* run: {name, turns so far, kick, nollie} while a fast run is held; grind: its name while there is one */
 draw(t,dt,run,grind,ut,v,list,beats=[],U=x=>x){const here=lay(ut,v,list,t,on,beats,U);const k=r=>1-Math.exp(-dt*r);if(next&&t-next.t>DECK.WAIT)next=null;if(now&&t-t0>=long)now=null;if(!now&&next&&!run){now=next;next=null;t0=flick=t;long=now.f.two||now.f.low?DECK.TIME:DECK.SMALL;shown=now.text;since=t}
  let y=0,rx=0,ry=0,rz=0;const held=!run&&!now&&grind;/* over a string it comes down on it, not through it */on+=((held||(now||run)&&(grind||here)?1:0)-on)*k(16);
  if(run){now=null;shown=run.name;since=t;const a=run.at,up=st(a/.14)*st(run.left/.12);y=DECK.HIGH*.8*up;rz=(run.kick?-1:1)*TAU*run.turns;rx=(run.nollie?-1:1)*.3*(a<.14?st(a/.07)*(1-st((a-.07)/.07)):0)}
  else if(now){const f=now.f,p=cl((t-t0)/long,0,1),q=flick>t0?cl((t-flick)/(t0+long-flick),0,1)*.86+.14:p,e=st((q-.14)/.66),air=cl((p-.06)/.86,0,1);y=DECK.HIGH*4*air*(1-air)*(f.two||f.low?1:.8);rx=(f.nollie?-1:1)*.62*(p<.14?st(p/.14):1-st((p-.14)/.3));const way=f.kick?1:-1;if(f.two)rz=-way*TAU*e;ry=f.two?(f.spin?way*TAU*e:f.half?-f.half*Math.PI*e:0):f.side?(f.l===0?1:-1)*Math.PI*e:0}
  const G=RAIL[grind]||RAIL['50-50'];for(let i=0;i<3;i++)pose[i]+=((held?G[i]:0)-pose[i])*k(18);sway+=dt;if(held){shown=grind;since=t}
  off+=((here&&!grind&&!now&&!run?-DECK.BESIDE:0)-off)*k(9);ride.position.set((pose[2]*Math.sin(pose[1])+off)*DECK.SIZE,(.0814+y+(.03+DECK.RAIL[1]/DECK.SIZE-.0814+.05)*on+Math.sin(t*120)*.004*(held?1:0))*DECK.SIZE,DECK.Z);spin.rotation.order='YXZ';spin.rotation.set(rx+pose[0],ry+pose[1]+(held?Math.sin(t*23)*.02:0),rz+Math.sin(sway*1.7)*.03*(1-on));{const up=ride.position.y/DECK.SIZE-.0814,g=1+up*.9;dim.position.set(ride.position.x,1.5,DECK.Z);dim.rotation.y=ry+pose[1];dim.scale.set(DECK.SIZE*.36*g,1,DECK.SIZE*.98*g);dim.material.opacity=cl(1-up*1.5,.25,1)}for(const o of board.userData.wheels||[])o.rotation.z-=dt*30*(y>.02||on>.5?.3:1);
  word.textContent=shown;word.style.opacity=cl(1.6-(t-since)*1.6+(now?1:0),0,1);R.render(scene,cam)}}}
