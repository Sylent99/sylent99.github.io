/*
 * Manca: the meter beside the road in a song. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by deck.js, and stands in its scene.
 *
 * Beatrice, 1 January 2027: "Have the meter less busy on the left / Just more like notes per minute scale with a multiplier idk use the right side of the GPS gauge cluster". The column beside the GPS box of her cars (vehicle/cars.js).
 * Then: "switch the bar on the left to the right side and angle it with the highwat", "angle the multiplier upward", and "Give it a 3d housing or make it more aesticically pleasing idk / or maybe fix the bottom box too so it looks like it's angled more downward toward the screen, like stairs".
 * It was built as a case several times (a gray block, a round black one, a thin sheet, a sharp slim one), and none was it. What she means: "It's not a pinball machine / it's screens facing the viewer attached to the road by the corners with a bar between them". So there is no case:
 * one flat screen, square on to the player, its lower left corner on the edge of the road, with the multiplier; and a strip that lies along that edge from the strum line up to it, like a wall against the highway.
 * "lower so it lines up / and you can see how it's starting to look like a wall against the highway which is good / gotta remove the bottom box and the meter will line up / We'll have a multiplier meter, and an rpm needle, which the gauge cluster had". So the strip begins at the line. Its bars are the MULTIPLIER: one for every note of the ten that the next step takes, all lit at the top one. Beside them a needle on a scale shows the notes a minute, as revs; red at the top.
 */
/* "can you make the multiplier the same width as the rest": the screen is as wide as the strip (it was 196 by 132) */
/* EDGE: the edge of the road, from its middle; FAR: the screen, [where its corner is up the road (0 is the line), how wide, how high]; BAR: how wide the strip is, SCALE: how much of that is the needle's, GAP: between the strip and the screen, DEEP: how thick the screen is */
export const GAUGE={EDGE:393,FAR:[-412,102,92],BAR:102,SCALE:36,GAP:10,DEEP:9};
export default function makeGauge({THREE,stage,K}){
const G=GAUGE,all=new THREE.Group();all.visible=false;stage.add(all);const lean=K.TILT*Math.PI/180;
/* a face: a flat picture, three points to a unit of the road */
const Q=3,make=(w,l)=>{const c=document.createElement('canvas');c.width=w*Q;c.height=l*Q;const g=c.getContext('2d');g.scale(Q,Q);g.textAlign='center';g.textBaseline='middle';const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l).translate(w/2,l/2,0),new THREE.MeshBasicMaterial({map:t,toneMapped:false,fog:false}));return {g,t,w,l,a:w,b:w,m,was:''}};
/* a screen turns on its lower edge until it is flat to the player's eye */
const screen=([z,w,h])=>{const F=make(w,h),o=new THREE.Group(),back=new THREE.Mesh(new THREE.BoxGeometry(w,h,G.DEEP).translate(w/2,h/2,-G.DEEP/2-.6),new THREE.MeshBasicMaterial({color:new THREE.Color('#34353d').convertSRGBToLinear(),toneMapped:false,fog:false}));o.add(back,F.m);o.position.set(G.EDGE,0,z);o.rotation.x=lean-Math.PI/2;all.add(o);return F};
const far=screen(G.FAR),z0=4,bar=make(G.BAR,z0-G.FAR[0]-G.GAP);bar.m.rotation.x=-Math.PI/2;bar.m.position.set(G.EDGE,1,z0);all.add(bar.m);const faces=[bar,far];
const shape=(g,p,c,r)=>{g.beginPath();p.forEach((b,i)=>{const a=p[(i+p.length-1)%p.length],n=p[(i+1)%p.length];if(!i)g.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);g.arcTo(b[0],b[1],n[0],n[1],r)});g.closePath();if(c){g.fillStyle=c;g.fill()}};
/* a dark window with a light rim, as wide as its step is at either end; f: how far in from the edge */
const pane=(F,f,c,r)=>shape(F.g,[[f,f],[F.b-f,f],[F.a-f,F.l-f],[f,F.l-f]],c,r),say=(g,w,x,y,z,c)=>{g.fillStyle=c;g.font=z+'px Unitblock,monospace';g.fillText(w,x,y)};
const face=(i,key,f)=>{const F=faces[i];if(F.was===key)return;F.was=key;F.g.clearRect(0,0,F.w,F.l);pane(F,0,'#b3b6bd',0);pane(F,4,'#070709',0);f(F.g,F);F.t.needsUpdate=true};
let fill=0,mult=1;
return {
 /* q: {npm, most: the top of the scale, times: the multiplier, steps: how many bars the meter has, run: how many of them are lit} or nothing */
 draw(q,t,dt){all.visible=!!q;if(!q)return;fill+=(q.npm-fill)*(1-Math.exp(-dt*6));mult+=(q.times-mult)*(1-Math.exp(-dt*14));if(Math.abs(mult-q.times)<.004)mult=q.times;
  const F_=bar,N=q.steps,lo=F_.l-9,hi=8,rev=Math.min(1,fill/q.most),at=Math.round((lo-6-(lo-hi-12)*rev)*2)/2;face(0,q.run+'|'+at,(g,F)=>{const h=(lo-hi)/N,w=F.w-G.SCALE-12,x=F.w-G.SCALE+2;/* "mirror them": the needle is at the road, the bars outside */g.save();g.translate(F.w,0);g.scale(-1,1);
   for(let i=0;i<N;i++){g.fillStyle=i<q.run?'#ffd980':'#26241c';g.fillRect(9,lo-(i+1)*h+3,w-4,h-6)}
   /* the scale: ten marks, the last two red, and the needle */
   for(let i=0;i<=20;i++){const y=lo-6-(lo-hi-12)*i/20,big=i%2===0;g.fillStyle=i>=17?'#f22e1f':'#8d8f96';g.fillRect(big?x+10:x+18,y-1.2,big?20:12,2.8)}
   g.fillStyle='#ff732e';g.beginPath();g.moveTo(x-5,at);g.lineTo(x+30,at-12);g.lineTo(x+30,at+12);g.closePath();g.fill();g.restore()});
  face(1,mult.toFixed(3),(g,F)=>{g.save();pane(F,6,null,0);g.clip();/* "have it fill the box more": as large as the widest of them fits, each in the middle by what is seen of it */const B=i=>{const m=g.measureText(i+'x');return [m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent]};g.font='100px Unitblock,monospace';const A=[1,2,3,4].map(B),z=100*Math.min((F.b-26)/Math.max(...A.map(a=>a[0]+a[1])),(F.l-26)/Math.max(...A.map(a=>a[2]+a[3])));
   for(let i=1;i<=4;i++){const [l,r,u,d]=A[i-1].map(v=>v*z/100);say(g,i+'x',F.b/2+(l-r)/2,F.l/2+(u-d)/2+(mult-i)*F.l,z,'#ffd980')}g.restore()})}}}
