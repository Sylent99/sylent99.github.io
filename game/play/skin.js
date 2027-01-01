/*
 * Manca: what the skateboard beside the road in a song and its road look like. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by deck.js.
 *
 * Beatrice, 1 January 2027: "Can we make the skateboard and road look better". Everything is drawn here, no picture is loaded. The shape of the board is physics/board.js as it is; only this copy of it is dressed.
 */
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
function paint(THREE,w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const specks=(g,w,h,n,a,b,z)=>{for(let i=0;i<n;i++){g.globalAlpha=rnd()*a;g.fillStyle=rnd()<.5?'#000':b;const s=z*(.5+rnd());g.fillRect(rnd()*w,rnd()*h,s,s)}g.globalAlpha=1};

export async function dress(THREE,board){try{await document.fonts.load('40px Unitblock')}catch(_){}
 const L=.8,W=.205,lin=c=>new THREE.Color(c).convertSRGBToLinear(),fit=t=>{t.repeat.set(1/L,1/W);t.offset.set(.5,.5);return t},X=x=>(x/L+.5)*1600,Y=y=>(.5-y/W)*410;
 /* BLACK AND CREAM, as the flying arrows were ("demonstates colors that are easily visible, you can make the skateboard like that"): black on top, cream underneath and round the edge, and a cream line round all of it. The cut near the tail stays, so that the ends can be told apart */
 const BLACK='#101016',PALE='#f2e8ca',grip=fit(paint(THREE,1600,410,(g,w,h)=>{g.fillStyle=BLACK;g.fillRect(0,0,w,h);specks(g,w,h,9000,.35,'#3a3a46',2);g.save();g.translate(X(-.155),h/2);g.rotate(.32);g.fillStyle=PALE;g.fillRect(-10,-300,20,600);g.restore();
  for(const s of [-1,1])for(const dx of [-.026,.026])for(const y of [-.021,.021]){g.fillStyle='#8d8878';g.beginPath();g.arc(X(s*.235+dx),Y(y),8,0,7);g.fill()}}));
 const under=fit(paint(THREE,1600,410,(g,w,h)=>{g.translate(w,0);g.scale(-1,1);g.fillStyle=PALE;g.fillRect(0,0,w,h);g.fillStyle=BLACK;g.font='230px Unitblock, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('MANCA',w/2,h*.52)}));
 const M=(o)=>new THREE.MeshStandardMaterial(o),cap=M({map:under,roughness:.7}),edge=M({color:lin(PALE),roughness:.7}),tape=M({map:grip,roughness:.95}),steel=M({color:lin('#4a4a55'),roughness:.5}),ure=M({color:lin(PALE),roughness:.6}),core=M({color:lin(BLACK),roughness:.6}),bush=steel;
 /* the line: the board once more, a little larger and inside out */
 const line=new THREE.MeshBasicMaterial({color:lin(PALE),side:THREE.BackSide,toneMapped:false});line.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*.0095;')};
 const gone=[];board.traverse(o=>{if(!o.isMesh)return;const t=o.geometry.type;if(t==='PlaneGeometry')gone.push(o);else if(t==='ExtrudeGeometry'||t==='ExtrudeBufferGeometry')o.material=[cap,edge];else if(t.startsWith('Shape'))o.material=tape;else{const c=o.material.color.getHex();o.material=c===0xb9bcc2?steel:c===0xf1ead8?ure:c===0xd8a24a?bush:core}});gone.forEach(o=>o.parent.remove(o));const all=[];board.traverse(o=>{if(o.isMesh&&o.material instanceof Array)all.push(o)});for(const o of all){const q=new THREE.Mesh(o.geometry,line);o.parent.add(q);q.position.copy(o.position);q.rotation.copy(o.rotation);q.scale.copy(o.scale)}}

/* THE BOARD'S ROAD IS A FRETBOARD (Beatrice, 1 January: "Too much going on, I want the highway how it used to be and make the skateboard on the fretboard"; for an hour the notes had it). Dark wood with cream binding, six strings along it, a fret on every beat of the song, and dots where a guitar has them: 3, 5, 7, 9 and two at 12, counted in beats. Drawn from scratch */
export function fretboard(THREE,stage,WIDE,LONG){const T=512,lin=c=>new THREE.Color(c).convertSRGBToLinear(),flat=(c,o)=>new THREE.MeshBasicMaterial({color:lin(c),toneMapped:false,...o}),unit=new THREE.BoxGeometry(1,1,1),B=11;
 const wood=paint(THREE,512,T,(g,w,h)=>{g.fillStyle='#35201a';g.fillRect(0,0,w,h);for(let i=0;i<520;i++){const x=rnd()*w,a=rnd()*6,p=rnd()*7,k=1+Math.floor(rnd()*2),c=rnd();g.strokeStyle=c<.55?'#180d0a':c<.85?'#5a3628':'#7c4b37';g.globalAlpha=.06+rnd()*.2;g.lineWidth=.8+rnd()*2.6;g.beginPath();for(let y=0;y<=h;y+=16){const q=x+Math.sin(y/h*Math.PI*2*k+p)*a;y?g.lineTo(q,y):g.moveTo(q,y)}g.stroke()}
  for(let i=0;i<700;i++){g.globalAlpha=.2+rnd()*.35;g.fillStyle='#0c0605';g.fillRect(rnd()*w,rnd()*h,1.3,6+rnd()*26)}g.globalAlpha=1;const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(0,0,0,.45)');q.addColorStop(.2,'rgba(0,0,0,.05)');q.addColorStop(.8,'rgba(0,0,0,.05)');q.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=q;g.fillRect(0,0,w,h)});
 const top=new THREE.Mesh(new THREE.PlaneGeometry(WIDE,LONG).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:wood,toneMapped:false}));top.position.set(0,0,-LONG/2);stage.add(top);wood.repeat.set(1,LONG/WIDE);
 const put=(m,x,y,z,a,b,c)=>{const o=new THREE.Mesh(unit,m);o.position.set(x,y,z);o.scale.set(a,b,c);stage.add(o);return o};
 for(const s of [-1,1])put(flat('#b3a485'),s*(WIDE-B)/2,1,-LONG/2,B,4,LONG);
 for(let i=0;i<6;i++){const w=6.5-i*.7,x=WIDE*((i+.5)/6-.5)*.9;put(flat('#0d0706'),x+4,1.2,-LONG/2,w,1,LONG);put(flat(i<3?'#8f7650':'#8f9199'),x,7,-LONG/2,w,3,LONG)}
 const pool=(n,m,f)=>[...Array(n)].map(()=>{const o=f?new THREE.Mesh(f,m):new THREE.Mesh(unit,m);o.visible=false;stage.add(o);return o}),fr=pool(30,flat('#8b8782')),dots=pool(24,flat('#a89f8b'),new THREE.CircleGeometry(1,24).rotateX(-Math.PI/2)),DOT=[0,0,1,0,1,0,1,0,1,0,0,2];let from=0;
 /* go: how far the song has come, z0: where now is on the road, beats: [when, ...], U: the road's clock */
 return {go(ut,v,z0,beats,U){wood.offset.y=(ut*v/WIDE)%1;const Z=i=>z0-(U(beats[i][0])-ut)*v;if(from>=beats.length||from&&Z(from-1)<60)from=0;while(from<beats.length&&Z(from)>60)from++;let k=0,m=0;
  for(let i=Math.max(0,from-1);i<beats.length&&k<fr.length;i++){const z=Z(i);if(i){const was=Z(i-1),c=(z+was)/2,n=DOT[(i-1)%12],r=Math.min(15,(was-z)*.2);if(n&&c<-r&&c>-LONG&&r>3)for(const x of n>1?[-.3,.3]:[0]){const o=dots[m++];if(!o)break;o.visible=true;o.scale.set(r,1,r);o.position.set(x*WIDE,1.6,c)}}if(z<-LONG)break;if(z>-4)continue;const o=fr[k++];o.visible=true;o.scale.set(WIDE-B*2,5,7);o.position.set(0,2,z)}
  for(;k<fr.length;k++)fr[k].visible=false;for(;m<dots.length;m++)dots[m].visible=false}}}

/* a soft dark spot under the board, wider and fainter the higher it is */
export function shade(THREE){const t=paint(THREE,128,128,(g,w,h)=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(.55,'rgba(0,0,0,.38)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});return new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}))}

/* A RAIL IS A GUITAR STRING ("we'll make rails guitar strings"): wound bronze. Each has its own copy, so that the windings stay where they are on the road. len: how long it is, at: its far end, go: how far the road has come */
export function strung(THREE,n){const WIND=8,base=paint(THREE,8,32,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#5a4120');q.addColorStop(.25,'#9c7740');q.addColorStop(.5,'#c9a25c');q.addColorStop(.75,'#946f3a');q.addColorStop(1,'#553c1c');g.fillStyle=q;g.fillRect(0,0,w,h)});
 return [...Array(n)].map(()=>{const t=base.clone();t.needsUpdate=true;const m=new THREE.MeshStandardMaterial({map:t,roughness:.45,metalness:.1});m.userData.lay=(len,at,go)=>{t.repeat.set(1,len/WIND);t.offset.y=((at-go)/WIND)%1};return m})}
