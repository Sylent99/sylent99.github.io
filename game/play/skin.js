/*
 * Manca: what the skateboard in a song looks like. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by deck.js.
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

/* a soft dark spot under the board, wider and fainter the higher it is */
export function shade(THREE){const t=paint(THREE,128,128,(g,w,h)=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(.55,'rgba(0,0,0,.38)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});return new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}))}
