/*
 * Manca: what the skateboard beside the road in a song and its road look like. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by deck.js.
 *
 * Beatrice, 1 January 2027: "Can we make the skateboard and road look better". Everything is drawn here, no picture is loaded. The shape of the board is physics/board.js as it is; only this copy of it is dressed.
 * The graphic under the board is the four colors of the arrows, as rays from the tail to the nose, so that it can be told how far a flip has come.
 */
const INKS=['#8e80d8','#d9604c','#e0a83e','#2bb389'],CREAM='#efe3c6',NIGHT='#16161d';
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
function paint(THREE,w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const specks=(g,w,h,n,a,b,z)=>{for(let i=0;i<n;i++){g.globalAlpha=rnd()*a;g.fillStyle=rnd()<.5?'#000':b;const s=z*(.5+rnd());g.fillRect(rnd()*w,rnd()*h,s,s)}g.globalAlpha=1};

export async function dress(THREE,board){try{await document.fonts.load('40px Unitblock')}catch(_){}
 const L=.8,W=.205,lin=c=>new THREE.Color(c).convertSRGBToLinear(),fit=t=>{t.repeat.set(1/L,1/W);t.offset.set(.5,.5);return t},X=x=>(x/L+.5)*1600,Y=y=>(.5-y/W)*410;
 const grip=fit(paint(THREE,1600,410,(g,w,h)=>{g.fillStyle='#1b1b20';g.fillRect(0,0,w,h);specks(g,w,h,26000,.5,'#6c6c7c',2.2);
  /* worn where the feet are, and a cut in the tape that shows the wood: that end is the tail */
  for(const [x,r] of [[-.29,190],[.2,170]]){const q=g.createRadialGradient(X(x),h/2,10,X(x),h/2,r);q.addColorStop(0,'rgba(150,146,160,.20)');q.addColorStop(1,'rgba(150,146,160,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}
  g.save();g.translate(X(-.155),h/2);g.rotate(.32);g.fillStyle='#c79a66';g.fillRect(-9,-300,18,600);g.fillStyle=INKS[1];g.fillRect(16,-300,6,600);g.restore();
  for(const s of [-1,1])for(const dx of [-.026,.026])for(const y of [-.021,.021]){const x=X(s*.235+dx),z=Y(y);g.fillStyle='#0a0a0c';g.beginPath();g.arc(x,z,13,0,7);g.fill();g.fillStyle='#b9bac4';g.beginPath();g.arc(x,z,9,0,7);g.fill();g.fillStyle='#33333a';g.fillRect(x-6,z-1.5,12,3);g.fillRect(x-1.5,z-6,3,12)}}));
 const under=fit(paint(THREE,1600,410,(g,w,h)=>{g.translate(w,0);g.scale(-1,1);g.fillStyle=CREAM;g.fillRect(0,0,w,h);const o=[w*.13,h/2];
  const N=26;for(let i=0;i<N;i++){const a=(i-N/2)/N*Math.PI*2,b=a+Math.PI/N*1.1;g.fillStyle=INKS[i%4];g.beginPath();g.moveTo(...o);g.lineTo(o[0]+Math.cos(a)*2400,o[1]+Math.sin(a)*2400);g.lineTo(o[0]+Math.cos(b)*2400,o[1]+Math.sin(b)*2400);g.fill()}
  for(const [r,c] of [[128,NIGHT],[112,CREAM],[84,INKS[1]]]){g.fillStyle=c;g.beginPath();g.arc(...o,r,0,7);g.fill()}
  g.fillStyle=NIGHT;g.fillRect(w*.34,h*.2,w*.5,h*.6);g.fillStyle=CREAM;g.fillRect(w*.34+10,h*.2+10,w*.5-20,h*.6-20);g.fillStyle=NIGHT;g.fillRect(w*.34+18,h*.2+18,w*.5-36,h*.6-36);g.fillStyle=CREAM;g.font='190px Unitblock, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('MANCA',w*.59,h*.52);
  /* slid on */g.setTransform(1,0,0,1,0,0);for(let i=0;i<90;i++){g.globalAlpha=.10+rnd()*.25;g.fillStyle=rnd()<.5?'#c79a66':CREAM;g.fillRect(w*.42+rnd()*w*.16,rnd()*h,2+rnd()*3,40+rnd()*130)}}));
 const ply=paint(THREE,8,64,(g,w,h)=>{const C=['#d9b27c','#b98a55',INKS[1],'#d9b27c','#a87a48','#d9b27c',INKS[3],'#c79a66'];C.forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*8,w,8)})});ply.repeat.set(1,1/.016);ply.offset.set(0,.12);
 const M=(o)=>new THREE.MeshStandardMaterial(o),cap=M({map:under,color:lin('#c4c4c4'),roughness:.6}),edge=M({map:ply,roughness:.7}),tape=M({map:grip,roughness:.95}),steel=M({color:lin('#b4b7c2'),roughness:.38,metalness:.15}),ure=M({color:lin('#d9cfb8'),roughness:.5}),core=M({color:lin(INKS[0]),roughness:.5}),bush=M({color:lin(INKS[1]),roughness:.7});
 const gone=[];board.traverse(o=>{if(!o.isMesh)return;const t=o.geometry.type;if(t==='PlaneGeometry')gone.push(o);else if(t==='ExtrudeGeometry'||t==='ExtrudeBufferGeometry')o.material=[cap,edge];else if(t.startsWith('Shape'))o.material=tape;else{const c=o.material.color.getHex();o.material=c===0xb9bcc2?steel:c===0xf1ead8?ure:c===0xd8a24a?bush:core}});gone.forEach(o=>o.parent.remove(o))}

/* the road: slabs of old concrete between two curbs. WIDE across, SLAB long. go(d): how far it has come */
export function street(THREE,stage,WIDE,LONG,SLAB,near){const B=18,basic=t=>new THREE.MeshBasicMaterial({map:t,toneMapped:false});
 const slab=paint(THREE,512,512,(g,w,h)=>{g.fillStyle='#34343d';g.fillRect(0,0,w,h);for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*h,r=40+rnd()*120,a=rnd()<.5?'0,0,0':'150,146,170';for(const dx of [-w,0,w])for(const dy of [-h,0,h]){const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,`rgba(${a},.10)`);q.addColorStop(1,`rgba(${a},0)`);g.fillStyle=q;g.fillRect(0,0,w,h)}}
  specks(g,w,h,15000,.28,'#a8a4ba',2);
  /* cracks, and the black lines wheels leave */g.lineCap='round';for(let k=0;k<3;k++){let x=rnd()*w,y=rnd()*h,a=rnd()*7;g.strokeStyle='rgba(12,12,16,.55)';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);for(let i=0;i<16;i++){a+=(rnd()-.5)*1.1;x+=Math.cos(a)*13;y+=Math.sin(a)*13;g.lineTo(x,y)}g.stroke()}
  for(const x of [.42,.58]){g.fillStyle='rgba(8,8,12,.16)';g.fillRect(w*x-7,0,14,h)}
  /* the joint, with light on its edge */g.fillStyle='#121218';g.fillRect(0,0,w,9);g.fillStyle='rgba(190,186,206,.30)';g.fillRect(0,9,w,3)});
 const stone=paint(THREE,64,512,(g,w,h)=>{g.fillStyle='#6b6876';g.fillRect(0,0,w,h);specks(g,w,h,3000,.3,'#d8d4e6',2);for(let i=0;i<2;i++){g.fillStyle=i?INKS[2]:CREAM;g.globalAlpha=.5;g.fillRect(0,i*h/2+6,w,h/2-6);g.globalAlpha=1}specks(g,w,h,1500,.5,'#6b6876',4);g.fillStyle='#1a1a20';g.fillRect(0,0,w,6);g.fillRect(0,h/2,w,6)});
 const dark=new THREE.MeshBasicMaterial({color:new THREE.Color('#25242d').convertSRGBToLinear(),toneMapped:false}),maps=[slab,stone];
 const top=new THREE.Mesh(new THREE.PlaneGeometry(WIDE-B*2,LONG).rotateX(-Math.PI/2),basic(slab));top.position.set(0,0,-LONG/2);stage.add(top);slab.repeat.set(1,LONG/SLAB);stone.repeat.set(1,LONG/SLAB);
 const box=new THREE.BoxGeometry(B,20,LONG);for(const s of [-1,1]){const c=new THREE.Mesh(box,[dark,dark,basic(stone),dark,dark,dark]);c.position.set(s*(WIDE-B)/2,0,-LONG/2);stage.add(c)}
 return {go(d){for(const t of maps)t.offset.y=(d/SLAB)%1}}}

/* a soft dark spot under the board, wider and fainter the higher it is */
export function shade(THREE){const t=paint(THREE,128,128,(g,w,h)=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(.55,'rgba(0,0,0,.38)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});return new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}))}
