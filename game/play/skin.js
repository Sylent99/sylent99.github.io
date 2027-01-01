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

/* THE NECK: what the notes' road is made of (Beatrice, 1 January: "we can use the neck", with a model of a guitar; drawn here from scratch, nothing of the model is in the game).
 * It lies ACROSS the road: "the strings on the play highway don't match design philosophy since they're technically supposed to be turned 90 degrees ... Because it's related to what strings they're on". Left and right are along the neck, so the frets run down the road between the columns; up and down are strings, so the strings go across it. They roll in on the beats of the song, the thick wound one on the first of a bar and thinner ones after it, and shake as they are played at the line.
 * It is all kept darker than the notes. W: how wide, H: how long, px in the flat drawing of the road */
export function neck(W,H){const T=1024,C=W/3,wood=document.createElement('canvas');wood.width=W;wood.height=T;{const g=wood.getContext('2d');g.fillStyle='#2a1a17';g.fillRect(0,0,W,T);
  /* the grain goes along the neck, so across the road; what leaves at the top comes in at the bottom */
  for(let i=0;i<640;i++){const y=rnd()*T,a=rnd()*9,p=rnd()*7,k=.5+rnd()*1.5,c=rnd();g.strokeStyle=c<.55?'#140b0a':c<.85?'#4a2c22':'#6b4030';g.globalAlpha=.06+rnd()*.20;g.lineWidth=.8+rnd()*3.2;for(const o of [0,-T,T]){if(y+o<-20||y+o>T+20)continue;g.beginPath();for(let x=0;x<=W;x+=30){const q=y+o+Math.sin(x/W*Math.PI*2*k+p)*a;x?g.lineTo(x,q):g.moveTo(x,q)}g.stroke()}}
  for(let i=0;i<900;i++){g.globalAlpha=.25+rnd()*.35;g.fillStyle='#0c0605';g.fillRect(rnd()*W,rnd()*T,8+rnd()*34,1.4)}g.globalAlpha=1}
 const GA=[21,16,12.5,10,8.5,7.5];
 /* y(d): where d seconds away is, beats: [when, whether a bar begins], U: the road's clock, hit: how hard is played now, 0 to 1 */
 return (g,t,ut,v,far,y,beats,U,hit,back)=>{const off=(ut*v)%T;g.globalAlpha=1;for(let q=H-T+off;q>-T;q-=T)g.drawImage(wood,0,Math.round(q),W,T+1);if(off>0)g.drawImage(wood,0,Math.round(H+off),W,T);
  /* frets, between the columns and at both edges */
  for(let i=0;i<4;i++){const w=i%3?10:13,x=i===0?0:i===3?W-w:C*i-w/2;g.globalAlpha=.45;g.fillStyle='#000';g.fillRect(x+w,0,7,H);g.globalAlpha=1;g.fillStyle='#6f6a66';g.fillRect(x,0,w,H);g.fillStyle='#b5afa8';g.fillRect(x+w*.3,0,w*.28,H)}
  let a=0,b=beats.length;while(a<b){const m=a+b>>1;if(beats[m][0]<t-3)a=m+1;else b=m}let k=0,bar=0,was=null;const from=Math.max(0,a-8);for(let i=from;i>=0&&!beats[i][1];i--)k++;
  for(let i=from;i<beats.length;i++){if(beats[i][1]){k=0;bar=i}const d=U(beats[i][0])-ut,Y=y(d);
   /* a dot in the middle of every bar, in the middle fret */
   if(k===2&&was!==null&&d>-.3&&was<far){const r=Math.min(26,(d-was)*v*.2);if(r>5){g.globalAlpha=.42;g.fillStyle='#d8cfba';g.beginPath();g.arc(W/2,(Y+y(was))/2,r,0,7);g.fill()}}
   if(d>far)break;was=d;const w=GA[Math.min(5,k++)];if(d<-.06)continue;
   const s=hit*Math.max(0,1-Math.abs(d)*3.2);g.globalAlpha=.5;g.fillStyle='#000';g.fillRect(0,Y+w*.5+3,W,w*.8);if(s>.04){const m=2+s*9*(1+.3*Math.sin(t*70+i));g.globalAlpha=.34*s;g.fillStyle='#f0e0bb';g.fillRect(0,Y-w/2-m,W,w+m*2)}
   const wound=w>9;g.globalAlpha=1;g.fillStyle=wound?'#7d6644':'#85878f';g.fillRect(0,Y-w/2,W,w);g.fillStyle=wound?'#c6a874':'#c9cbd3';g.fillRect(0,Y-w/2+w*.18,W,Math.max(1.5,w*.28));if(wound&&d<far*.45){g.globalAlpha=.35;g.fillStyle='#1d140c';for(let x=0;x<W;x+=7)g.fillRect(x,Y-w/2,2,w)}}
  const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,back);q.addColorStop(.30,back+'b0');q.addColorStop(.75,back+'00');g.globalAlpha=1;g.fillStyle=q;g.fillRect(0,0,W,H)}}

/* A RAIL IS A GUITAR STRING ("we'll make rails guitar strings"): wound bronze. Each has its own copy, so that the windings stay where they are on the road. len: how long it is, at: its far end, go: how far the road has come */
export function strung(THREE,n){const WIND=8,base=paint(THREE,8,32,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#5a4120');q.addColorStop(.25,'#9c7740');q.addColorStop(.5,'#c9a25c');q.addColorStop(.75,'#946f3a');q.addColorStop(1,'#553c1c');g.fillStyle=q;g.fillRect(0,0,w,h)});
 return [...Array(n)].map(()=>{const t=base.clone();t.needsUpdate=true;const m=new THREE.MeshStandardMaterial({map:t,roughness:.45,metalness:.1});m.userData.lay=(len,at,go)=>{t.repeat.set(1,len/WIND);t.offset.y=((at-go)/WIND)%1};return m})}
