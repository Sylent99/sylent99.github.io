/*
 * Manca: the meter beside the road in a song. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by deck.js, and stands in its scene.
 *
 * Beatrice, 1 January 2027: "Have the meter less busy on the left / Just more like notes per minute scale with a multiplier idk use the right side of the GPS gauge cluster". The column beside the GPS box of her cars (vehicle/cars.js).
 * Then: "switch the bar on the left to the right side and angle it with the highwat", "angle the multiplier upward", and "Give it a 3d housing or make it more aesticically pleasing idk / or maybe fix the bottom box too so it looks like it's angled more downward toward the screen, like stairs".
 * It was built as a case several times (a gray block, a round black one, a thin sheet, a sharp slim one), and none was it. What she means: "It's not a pinball machine / it's screens facing the viewer attached to the road by the corners with a bar between them". So there is no case:
 * two flat screens, square on to the player, each held to the edge of the road by one corner, the far one by its lower left, the near one by its upper left ("just gotta fix the bottom box"); and the bars lying along that edge from the one to the other.
 */
/* "align the bottom with the line for the strum so, move them up": the near screen hangs so far up that its lower edge is level with the line (height / cos of the road's tilt). EDGE: where the meter's left side is, from the middle of the road: a little outside the road (390), so that the near screen's lower corner meets the end of the line and covers no note; NEAR, FAR: the two screens, [where its corner is up the road (0 is the line, more is nearer), how wide, how high]; BAR: how wide the bars are, GAP: between them and the screens, DEEP: how thick a screen is */
export const GAUGE={EDGE:420,NEAR:[-122,166,96],FAR:[-524,196,132],BAR:74,GAP:10,DEEP:9};
export default function makeGauge({THREE,stage,K}){
const G=GAUGE,all=new THREE.Group();all.visible=false;stage.add(all);const lean=K.TILT*Math.PI/180;
/* a face: a flat picture, three points to a unit of the road */
const Q=3,make=(w,l)=>{const c=document.createElement('canvas');c.width=w*Q;c.height=l*Q;const g=c.getContext('2d');g.scale(Q,Q);g.textAlign='center';g.textBaseline='middle';const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l).translate(w/2,l/2,0),new THREE.MeshBasicMaterial({map:t,toneMapped:false,fog:false}));return {g,t,w,l,a:w,b:w,m,was:''}};
/* a screen turns on its lower edge (its upper one if it hangs) until it is flat to the player's eye */
const screen=([z,w,h],hang)=>{const F=make(w,h),o=new THREE.Group(),back=new THREE.Mesh(new THREE.BoxGeometry(w,h,G.DEEP).translate(w/2,h/2,-G.DEEP/2-.6),new THREE.MeshBasicMaterial({color:new THREE.Color('#34353d').convertSRGBToLinear(),toneMapped:false,fog:false}));o.add(back,F.m);if(hang)for(const q of [back,F.m])q.position.y=-h;o.position.set(G.EDGE,0,z);o.rotation.x=lean-Math.PI/2;all.add(o);return F};
const near=screen(G.NEAR,true),far=screen(G.FAR),z0=G.NEAR[0]-G.GAP,bar=make(G.BAR,z0-G.FAR[0]-G.GAP);bar.m.rotation.x=-Math.PI/2;bar.m.position.set(G.EDGE,1,z0);all.add(bar.m);const faces=[near,bar,far];
const shape=(g,p,c,r)=>{g.beginPath();p.forEach((b,i)=>{const a=p[(i+p.length-1)%p.length],n=p[(i+1)%p.length];if(!i)g.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);g.arcTo(b[0],b[1],n[0],n[1],r)});g.closePath();if(c){g.fillStyle=c;g.fill()}};
/* a dark window with a light rim, as wide as its step is at either end; f: how far in from the edge */
const pane=(F,f,c,r)=>shape(F.g,[[f,f],[F.b-f,f],[F.a-f,F.l-f],[f,F.l-f]],c,r),say=(g,w,x,y,z,c)=>{g.fillStyle=c;g.font=z+'px Unitblock,monospace';g.fillText(w,x,y)};
const face=(i,key,f)=>{const F=faces[i];if(F.was===key)return;F.was=key;F.g.clearRect(0,0,F.w,F.l);pane(F,0,'#b3b6bd',0);pane(F,4,'#070709',0);f(F.g,F);F.t.needsUpdate=true};
let fill=0,mult=1,at=-9,n=0;
return {
 /* q: {npm, most: the top of the scale, times: the multiplier} or nothing */
 draw(q,t,dt){all.visible=!!q;if(!q)return;fill+=(q.npm-fill)*(1-Math.exp(-dt*6));mult+=(q.times-mult)*(1-Math.exp(-dt*14));if(Math.abs(mult-q.times)<.004)mult=q.times;if(t-at>.12||t<at){at=t;n=Math.round(fill/10)*10}
  face(0,''+n,(g,F)=>{const x=F.a/2+1;say(g,n,x,F.l*.41,44,'#ebebe0');say(g,'NPM',x,F.l*.74,20,'#a5a598')});
  const N=11,on=[...Array(N)].map((_,i)=>fill>(i+.35)*q.most/N);face(1,on.join(),(g,F)=>{const a=8,z=F.l-9,h=(z-a)/N;for(let i=0;i<N;i++){const y=z-(i+1)*h+3,hot=i>8;g.fillStyle=on[i]?(hot?'#f22e1f':'#ffd980'):(hot?'#3a100c':'#26241c');g.fillRect(9,y,F.w-18,h-6)}});
  face(2,mult.toFixed(3),(g,F)=>{g.save();pane(F,6,null,0);g.clip();for(let i=1;i<=4;i++)say(g,i+'x',F.b/2,F.l/2+3+(mult-i)*F.l*.84,86,'#ffd980');g.restore()})}}}
