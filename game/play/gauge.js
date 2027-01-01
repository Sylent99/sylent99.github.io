/*
 * Manca: the meter beside the road in a song. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by deck.js, and stands in its scene.
 *
 * Beatrice, 1 January 2027: "Have the meter less busy on the left / Just more like notes per minute scale with a multiplier idk use the right side of the GPS gauge cluster". The column beside the GPS box of her cars (vehicle/cars.js).
 * Then: "switch the bar on the left to the right side and angle it with the highwat", "angle the multiplier upward", and "Give it a 3d housing or make it more aesticically pleasing idk / or maybe fix the bottom box too so it looks like it's angled more downward toward the screen, like stairs".
 * So it is one solid case with three steps: at the far end the multiplier, folded up to the player; the bars, nearly flat along the road; at the near end the notes a minute, going down toward the player.
 */
/* X: its left side, from the middle of the road, Z: its near end (0 is the line, less is further), WIDE: [near, far], the steps from near to far: [how long, how steep in degrees; 38 is flat to the screen], EDGE: how round */
export const GAUGE={X:442,Z:-4,WIDE:[176,176],STEPS:[[104,36],[290,3],[136,38]],BACK:26,EDGE:7};
export default function makeGauge({THREE,stage}){
const G=GAUGE,E=G.EDGE,lin=c=>new THREE.Color(c).convertSRGBToLinear(),all=new THREE.Group();all.position.set(G.X,0,G.Z);all.visible=false;stage.add(all);
/* the steps, seen from the side: how far up the road, how high */
const P=[[0,0]];for(const [l,d] of G.STEPS){const a=d*Math.PI/180,p=P[P.length-1];P.push([p[0]+l*Math.cos(a),p[1]+l*Math.sin(a)])}const far=P[3][0]+G.BACK,wide=z=>G.WIDE[0]+(G.WIDE[1]-G.WIDE[0])*Math.min(1,Math.max(0,z/P[3][0]));
{const s=new THREE.Shape();P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.lineTo(far,0);const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:true,bevelThickness:E/100,bevelSize:E,bevelSegments:3,curveSegments:1}),v=g.attributes.position;
 /* turned so that it lies along the road, and wider at the far end, its left side straight */
 for(let i=0;i<v.count;i++){const z=v.getX(i),y=v.getY(i),x=v.getZ(i);v.setXYZ(i,x<0?x*100:x>1?wide(z)+(x-1)*100:x*wide(z),y,-z)}
 g.computeVertexNormals();all.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:lin('#3b3d45'),roughness:.55,metalness:.15,side:THREE.DoubleSide})))}
/* a face lies on each step. Drawn flat, four points to a unit of the road */
const Q=3,faces=G.STEPS.map(([l,d],i)=>{const c=document.createElement('canvas'),a=wide(P[i][0]),b=wide(P[i+1][0]),w=Math.max(a,b);c.width=w*Q;c.height=l*Q;const g=c.getContext('2d');g.scale(Q,Q);g.textAlign='center';g.textBaseline='middle';const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,fog:false})),r=d*Math.PI/180,[z,y]=[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2],o=E+1.2;m.rotation.x=r-Math.PI/2;m.position.set(w/2,y+Math.cos(r)*o,-(z-Math.sin(r)*o));all.add(m);return {g,t,w,l,a,b,was:''}});
const shape=(g,p,c,r)=>{g.beginPath();p.forEach((b,i)=>{const a=p[(i+p.length-1)%p.length],n=p[(i+1)%p.length];if(!i)g.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);g.arcTo(b[0],b[1],n[0],n[1],r)});g.closePath();if(c){g.fillStyle=c;g.fill()}};
/* a dark window with a light rim, as wide as its step is at either end; f: how far in from the edge */
const pane=(F,f,c,r)=>shape(F.g,[[f,f],[F.b-f,f],[F.a-f,F.l-f],[f,F.l-f]],c,r),say=(g,w,x,y,z,c)=>{g.fillStyle=c;g.font=z+'px Unitblock,monospace';g.fillText(w,x,y)};
const face=(i,key,f)=>{const F=faces[i];if(F.was===key)return;F.was=key;F.g.clearRect(0,0,F.w,F.l);pane(F,7,'#b3b6bd',11);pane(F,11.5,'#070709',8);f(F.g,F);F.t.needsUpdate=true};
let fill=0,mult=1,at=-9,n=0;
return {hide(){all.visible=false},
 /* q: {npm, most: the top of the scale, times: the multiplier} or nothing */
 draw(q,t,dt){all.visible=!!q;if(!q)return;fill+=(q.npm-fill)*(1-Math.exp(-dt*6));mult+=(q.times-mult)*(1-Math.exp(-dt*14));if(Math.abs(mult-q.times)<.004)mult=q.times;if(t-at>.12||t<at){at=t;n=Math.round(fill/10)*10}
  face(0,''+n,(g,F)=>{const x=F.a/2+1;say(g,n,x,F.l*.41,44,'#ebebe0');say(g,'NPM',x,F.l*.74,20,'#a5a598')});
  const N=11,on=[...Array(N)].map((_,i)=>fill>(i+.35)*q.most/N);face(1,on.join(),(g,F)=>{const a=18,z=F.l-18,h=(z-a)/N;for(let i=0;i<N;i++){const y=z-(i+1)*h+3,k=1-(y+h/2)/F.l,hot=i>8;g.fillStyle=on[i]?(hot?'#f22e1f':'#ffd980'):(hot?'#3a100c':'#26241c');g.fillRect(18,y,F.a+(F.b-F.a)*k-36,h-6)}});
  face(2,mult.toFixed(3),(g,F)=>{g.save();pane(F,13,null,7);g.clip();for(let i=1;i<=4;i++)say(g,i+'x',F.b/2,F.l/2+3+(mult-i)*F.l*.84,86,'#ffd980');g.restore()})}}}
