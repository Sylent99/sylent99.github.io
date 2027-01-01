/*
 * Manca: a song's chart played on the d-pad, with a skateboard riding the highway (Beatrice, 31 Dec: "maybe we can add support for clonehero charts" / "D-pad support for charts so it shows a skateboard on the highway").
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Only fetched when it is asked for in the pause menu. The song files: charts.js.
 *
 * LANES. Four, in the order the d-pad goes round: left, down, right, up. So the chords charts use most (two frets side by side) are a diagonal, which a thumb can press. A chord that would need two opposite
 *   ways at once is moved over by one, and three or more become two. Medium has exactly four frets; on Hard and Expert the fifth (orange) is played with up, like blue.
 * OPEN NOTES (no fret: a third of a metal chart) are a bar right across the road, on a bumper, a trigger or Space, so they never get in the way of the four.
 * FROM CHORD TO CHORD the thumb rocks and the direction they share never lets go, so one that is still held counts (Beatrice, 31 Dec: "<V V> >^ chords can be hard").
 * A CHORD IS ONE THING TO READ: one tile over both lanes with one diagonal arrow on it, the way the thumb goes ("I wish the chart was easier to read").
 * FAST PICKING. Three or more of the same note closer than ROLL seconds is more than a thumb can tap (a real Expert chart asked for 15 a second). They are one press, held: every note in the run still counts, and letting go loses the rest. "Fast runs" in the menu asks for every one instead.
 * EXPERT is where it starts (Beatrice, 31 Dec: "I think expert is the only real choice most of the time").
 * THE BOARD goes to the lane of the next note, and a note you hit is a trick: one way a pop or a shove-it, two ways at once a flip, a held note a manual.
 * NO POINTS (her rule). What tells you how it goes is the song: what you play drops out of it when you miss, or the song goes dull if it has no guitar of its own.
 * Time is the sound's own clock, and nothing else.
 */
import {LEVELS,PARTS,findSongs,readChart,readSound} from './charts.js';
export const PLAY={WIN:.09,CHORD:.1,LET:.14,SPEEDS:[4.5,6,7.5,9.5,12],LANE:.56,FAR:12,BOARD:.97,TRICK:[.17,.46],HIGH:.4,LEAD:2.2,ROLL:.13};
const LEFT=0,DOWN=1,RIGHT=2,UP=3,OPEN=4,COL=[0xb8a7ff,0x2ee6a8,0xffc857,0xff7a66,0x5cc4ff],KEY={ArrowLeft:0,ArrowDown:1,ArrowRight:2,ArrowUp:3,KeyA:0,KeyS:1,KeyD:2,KeyW:3,Space:4},PADS=[[14,2],[13,0],[15,1],[12,3],[4,5,6,7]];   /* the d-pad, or the four face buttons, which sit the same way */
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),soft=x=>x<=0?0:x>=1?1:x*x*(3-2*x),TAU=Math.PI*2;
/* what a note looks like in tricks: [name, turns of the flip, turns of the shove-it, tail or nose down first]. Her book has A (down) pop, X (left) and B (right) for the flips */
const TRICKS={'1':['Ollie',0,0,1],'3':['Nollie',0,0,-1],'0':['Shove-it',0,.5,1],'2':['Front shove-it',0,-.5,1],'0,1':['Kickflip',1,0,1],'1,2':['Heelflip',-1,0,1],'2,3':['Varial heelflip',-1,-.5,1],'0,3':['Varial kickflip',1,.5,1],'4':['Pop',0,0,.45]};
export const lanes=frets=>{const held=frets.filter(f=>f<7);if(!held.length)return [OPEN];let l=[...new Set(held.map(f=>Math.min(f,3)))].sort();if(l.length>2)l=l.slice(0,2);if(l.length===2&&(l[1]-l[0])===2)l[1]=l[0]+1;return l};

/* the chart as it is played: lanes, and the fast runs as one note with ticks (when each of its notes is) */
export function played(N,roll){const A=N.map(n=>({t:n.t,len:n.len>.2?n.len:0,l:lanes(n.frets),got:{},s:0,ticks:null,of:1})),out=[],same=(a,b)=>a.l.join()===b.l.join();for(let i=0;i<A.length;){let j=i;if(roll)while(j+1<A.length&&same(A[i],A[j+1])&&A[j+1].t-A[j].t<PLAY.ROLL)j++;
  if(j-i>=2){const n=A[i],z=A[j];n.ticks=A.slice(i,j+1).map(a=>a.t);n.of=n.ticks.length;n.len=z.t+Math.max(z.len,.02)-n.t;n.k=1;out.push(n);i=j+1}else out.push(A[i++])}return out}

export default async function makeHighway({THREE,R,PAD,audio}){
const S={on:false,songs:[],song:null,chart:null,sound:null,part:'Single',level:'Expert',speed:2,late:0,roll:true,name:'',at:0,notes:[],done:false,run:0,best:0,hit:0,mood:1};
try{Object.assign(S,JSON.parse(localStorage.getItem('manca-highway2')||'{}'))}catch(_){}const save=()=>{try{localStorage.setItem('manca-highway2',JSON.stringify({speed:S.speed,late:S.late,level:S.level,part:S.part,roll:S.roll}))}catch(_){}};

/* ---------------------------------------------------------------- the picture */
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(46,1,.05,40),W=PLAY.LANE*4,X=l=>(l-1.5)*PLAY.LANE;scene.background=new THREE.Color(0x0b0b10);scene.fog=new THREE.Fog(0x0b0b10,PLAY.FAR*.6,PLAY.FAR+1.5);
scene.add(new THREE.HemisphereLight(0xfff3df,0x3a3550,.55));{const d=new THREE.DirectionalLight(0xfff0dd,1.15);d.position.set(-3,3,-2.5);scene.add(d)}
const draw=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
/* the road: dark and grainy like grip tape, a line between the lanes, a seam on every beat (drawn apart, they follow the song) */
const road=new THREE.Mesh(new THREE.PlaneGeometry(W+.16,PLAY.FAR+4).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({roughness:.95,map:draw(256,256,g=>{g.fillStyle='#24242b';g.fillRect(0,0,256,256);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},${Math.random()*.11})`;g.fillRect(Math.random()*256,Math.random()*256,1.5,1.5)}})}));
road.material.map.wrapS=road.material.map.wrapT=THREE.RepeatWrapping;road.material.map.repeat.set(2,(PLAY.FAR+4)/(W/2));road.position.z=-PLAY.FAR/2+1.2;scene.add(road);
const flat=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,toneMapped:false}),strip=(w,l,m)=>new THREE.Mesh(new THREE.PlaneGeometry(w,l).rotateX(-Math.PI/2),m);
for(let i=0;i<5;i++){const e=i===0||i===4,l=strip(e?.035:.012,PLAY.FAR+4,flat(0xf6ecce,e?1:.22));l.position.set((i-2)*PLAY.LANE,.003,road.position.z);scene.add(l)}
const seams=Array.from({length:48},()=>{const m=strip(W,.02,flat(0xf6ecce,.35));m.position.y=.002;m.visible=false;scene.add(m);return m});
const arrow=(c,ring)=>draw(128,128,g=>{const s='#'+c.toString(16).padStart(6,'0');g.translate(64,64);if(ring){g.strokeStyle=s;g.lineWidth=9;g.strokeRect(-52,-52,104,104);g.globalAlpha=.55}else{g.fillStyle=s;g.fillRect(-60,-60,120,120);g.strokeStyle='#0b0b10';g.lineWidth=5;g.strokeRect(-52,-52,104,104)}
 g.rotate([-Math.PI/2,Math.PI,Math.PI/2,0][COL.indexOf(c)]);g.fillStyle=ring?s:'#0b0b10';g.beginPath();g.moveTo(0,-34);g.lineTo(32,4);g.lineTo(12,4);g.lineTo(12,34);g.lineTo(-12,34);g.lineTo(-12,4);g.lineTo(-32,4);g.fill()});
const face=COL.slice(0,4).map(c=>new THREE.MeshBasicMaterial({map:arrow(c),toneMapped:false})),side=COL.map(c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(.45),toneMapped:false})),tile=new THREE.BoxGeometry(PLAY.LANE*.84,.07,PLAY.LANE*.78),tailG=new THREE.PlaneGeometry(.12,1).rotateX(-Math.PI/2);
const pool=Array.from({length:230},()=>{const g=new THREE.Group(),b=new THREE.Mesh(tile,[side[0],side[0],face[0],side[0],side[0],side[0]]),t=new THREE.Mesh(tailG,flat(COL[0],.75));b.position.y=.045;t.position.y=.006;g.add(b,t);g.visible=false;scene.add(g);return {g,b,t,l:-1}});
face.push(new THREE.MeshBasicMaterial({color:COL[OPEN],toneMapped:false}));
const paint=(q,l)=>{if(q.l!==l){q.l=l;q.b.material=[side[l],side[l],face[l],side[l],side[l],side[l]];if(l<5)q.t.material.color.set(COL[l])}};
/* the ticks of a fast run have no arrow on them */
/* chords: lane pairs 0,1 1,2 2,3 joined in one tile, in both lanes' colours; 0,3 are not neighbours, so two tiles with the same arrow and a bar between them. What a tile is: 0 to 4 a lane, 5 to 7 a joined pair, 8 and 9 the halves of 0,3, 10 its bar */
const hex=c=>'#'+c.toString(16).padStart(6,'0'),duo=(a,b,turn)=>draw(b===null?128:256,128,g=>{const w=b===null?128:256;g.fillStyle=hex(a);g.fillRect(4,4,w-8,120);if(b!==null){g.fillStyle=hex(b);g.fillRect(128,4,124,120)}g.strokeStyle='#0b0b10';g.lineWidth=5;g.strokeRect(12,12,w-24,104);g.translate(w/2,64);g.scale(b===null?.9:.66,1.08);g.rotate(turn*Math.PI/180);g.fillStyle='#0b0b10';g.beginPath();g.moveTo(0,-50);g.lineTo(42,0);g.lineTo(16,0);g.lineTo(16,48);g.lineTo(-16,48);g.lineTo(-16,0);g.lineTo(-42,0);g.fill()});
const basic=o=>new THREE.MeshBasicMaterial({toneMapped:false,...o});face.push(basic({map:duo(COL[0],COL[1],-135)}),basic({map:duo(COL[1],COL[2],135)}),basic({map:duo(COL[2],COL[3],45)}),basic({map:duo(COL[0],null,-45)}),basic({map:duo(COL[3],null,-45)}),basic({color:0xb9a0c8}));for(const c of [COL[0],COL[1],COL[2],COL[0],COL[3],0xb9a0c8])side.push(basic({color:new THREE.Color(c).multiplyScalar(.45)}));
const pieces=l=>l.length===1?[[l[0],l[0]===OPEN?0:X(l[0]),l[0]===OPEN?W/PLAY.LANE/.84*.985:1,l[0]===OPEN?.46:1,l[0]===OPEN?.85:1]]:l[1]-l[0]===1?[[5+l[0],(X(l[0])+X(l[1]))/2,2.17,1,1]]:[[8,X(0),1,1,1],[9,X(3),1,1,1],[10,0,2.45,.16,.4]];
const plain=COL.map(c=>new THREE.MeshBasicMaterial({color:c,toneMapped:false})),paintTick=(q,l)=>{q.l=-1;q.b.material=[side[l],side[l],plain[l],side[l],side[l],side[l]];q.t.material.color.set(COL[l])};
const goal=COL.slice(0,4).map((c,l)=>{const m=strip(PLAY.LANE*.84,PLAY.LANE*.66,new THREE.MeshBasicMaterial({map:arrow(c,true),transparent:true,toneMapped:false}));m.position.set(X(l),.008,0);scene.add(m);return m});
/* the board is the game's own (board.js), so there is one of it */
const src=await fetch(new URL('../physics/board.js'+new URL(import.meta.url).search,import.meta.url)).then(r=>r.text()),a=src.indexOf('function makeBoard(){'),z=src.indexOf('const board=makeBoard()');
const board=new Function('THREE',src.slice(a,z)+'\nreturn makeBoard()')(THREE),ride=new THREE.Group(),spin=new THREE.Group();board.rotation.y=Math.PI/2;board.traverse(o=>{if(o.isMesh&&o.material.metalness>.5){o.material.metalness=.2}});spin.add(board);{const g=board.children[0].children[1].material;g.color.set(0x15151a)}ride.scale.setScalar(.8);ride.add(spin);scene.add(ride);
const shade=strip(.5,1,new THREE.MeshBasicMaterial({map:draw(64,64,g=>{const r=g.createRadialGradient(32,32,3,32,32,31);r.addColorStop(0,'rgba(0,0,0,.8)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}),transparent:true,depthWrite:false}));shade.position.y=.009;scene.add(shade);
const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:19;display:none;pointer-events:none;text-align:center;font-family:Unitblock,monospace;color:#f4f2ec;text-shadow:0 2px 8px #000';
box.innerHTML='<div style="position:absolute;left:3%;top:4%;max-width:26vw;font-size:18px;line-height:1.35;text-align:left;white-space:pre-line"></div><div style="position:absolute;left:0;right:0;top:12%;font-size:30px"></div><div style="position:absolute;left:0;right:0;bottom:4%;font-size:16px;opacity:.8"></div>';document.body.appendChild(box);const [head,big,foot]=box.children,END='position:absolute;left:0;right:0;top:30%;font-size:40px',SAY='position:absolute;left:3%;bottom:13%;font-size:24px;text-align:left;max-width:24vw;line-height:1.1;opacity:0';

/* ---------------------------------------------------------------- the sound, and the time it is */
let AC=null,src1=[],gMine=null,fRest=null,t0=0,clock=0,wall=0;
/* the sound card's clock steps; the page's is smooth. The smooth one runs, and is pulled to the other */
function now(){const w=performance.now()/1000,a=AC.currentTime;clock+=w-wall;wall=w;if(AC.state!=='running')clock=a;else{const e=a-clock;clock=Math.abs(e)>.08?a:clock+e*.05}return clock-t0-(AC.outputLatency||AC.baseLatency||0)-S.late/1000}
function sound(from){quiet();t0=AC.currentTime+.06-from;gMine=AC.createGain();fRest=AC.createBiquadFilter();fRest.type='lowpass';fRest.frequency.value=20000;/* always heard, also when the game's own sound is off: a song was asked for. The limiter is for loud files */
 const out=AC.createDynamicsCompressor();out.threshold.value=-3;out.knee.value=3;out.ratio.value=14;out.attack.value=.002;out.release.value=.15;gMine.connect(out);fRest.connect(out);out.connect(AC.destination);
 for(const [b,to] of [[S.sound.mine,gMine],[S.sound.rest,fRest]])if(b){const s=AC.createBufferSource();s.buffer=b;s.connect(to);if(from<0)s.start(AC.currentTime+.06-from,0);else if(from<b.duration)s.start(AC.currentTime+.06,from);src1.push(s)}clock=AC.currentTime;wall=performance.now()/1000;S.mood=1}
function quiet(){for(const s of src1)try{s.stop();s.disconnect()}catch(_){}src1=[]}
/* how the song takes it: 1 you are in it, 0 you are not */
function mood(v){if(S.mood===v)return;S.mood=v;const t=AC.currentTime;if(S.sound.mine)gMine.gain.setTargetAtTime(v?1:0,t,v?.008:.02);else fRest.frequency.setTargetAtTime(v?20000:1800,t,v?.01:.03)}

/* ---------------------------------------------------------------- playing it */
const B={x:0,v:0,t:9,len:.4,trick:null,man:0,wob:0,lean:0};/* struck: a key let go and hit again between two pictures is still a new press */
const struck=Array(5).fill(false);let hint=0,cur=Array(5).fill(false),first=0,next=0,down=Array(5).fill(false),let_=Array(5).fill(0),was=[],keysDown=Array(5).fill(false),held=null,raf=0;
function begin(from=-PLAY.LEAD){const N=S.chart.charts[S.part][S.level];S.notes=played(N,S.roll);S.all=N.length;S.hit=S.run=S.best=0;S.done=false;first=next=0;held=null;S.at=from;B.t=9;big.textContent='';big.style.cssText=SAY;
 const e=S.notes[0]?S.notes[0].t:0;if(from===-PLAY.LEAD&&e>PLAY.LEAD)S.at=from=Math.min(0,e-PLAY.LEAD)}
function trick(n,gap){const k=TRICKS[n.l.join(',')]||TRICKS['1'];B.trick=k;B.t=0;B.len=cl(gap*.85,...PLAY.TRICK);if(n.l[0]===OPEN&&!n.len){big.textContent='';B.open=1}else{B.open=0;big.textContent=k[0]+(n.ticks?' and grind':n.len?' to manual':'')}big.style.opacity=1}
function press(l,t){if(goal[l])goal[l].userData.lit=1;else for(const g of goal)g.userData.lit=.8;
 for(let i=first;i<S.notes.length;i++){const n=S.notes[i];if(n.t>t+PLAY.WIN)break;if(n.s||n.t<t-PLAY.WIN||!n.l.includes(l)||n.got[l]!==undefined)continue;n.got[l]=t;for(const q of n.l)if(n.got[q]===undefined&&down[q]&&cur[q])n.got[q]=t;
  const g=n.l.map(q=>n.got[q]);if(g.some(v=>v===undefined))return;if(Math.max(...g)-Math.min(...g)>PLAY.CHORD){for(const q of n.l)if(q!==l)delete n.got[q];return}
  n.s=1;S.hit++;S.run++;S.best=Math.max(S.best,S.run);mood(1);if(held&&held!==n)held=null;const m=S.notes[i+1];trick(n,m?m.t-n.t:1);if(n.len)held=n;PAD.rumble(.1,.25,40);return}}
function miss(n){n.s=2;S.run=0;mood(0);B.wob=1}
function hands(t,dt){const p=PAD.pick(),now=down.map((_,l)=>keysDown[l]||!!p&&PADS[l].some(b=>p.buttons[b]&&(b>5?p.buttons[b].value>.35:p.buttons[b].pressed)));cur=now;now.forEach((v,l)=>{if(v&&!down[l]||struck[l])press(l,t);struck[l]=false;let_[l]=v?0:let_[l]+dt});down=now;if(p){const st=!!(p.buttons[9]&&p.buttons[9].pressed);if(st&&was[0]===false)api.stop();was=[st]}}
function tick(){if(!S.on)return;raf=requestAnimationFrame(tick);const t=now(),dt=cl(t-S.at,0,.1);S.at=t;hands(t,dt);if(!S.on)return;
 while(next<S.notes.length&&S.notes[next].t<t-PLAY.WIN){if(!S.notes[next].s)miss(S.notes[next]);next++}
 while(first<S.notes.length&&S.notes[first].t+S.notes[first].len<t-1)first++;
 if(held){if(t>=held.t+held.len&&!(held.ticks&&held.k<held.of&&t<held.t+held.len+.15))held=null;else if(held.ticks){const h=held;while(h.k<h.of&&h.ticks[h.k]<=t&&h.ticks[h.k]<=t-Math.max(...h.l.map(l=>let_[l]))+.02){h.k++;S.hit++;S.run++;S.best=Math.max(S.best,S.run);B.wob=Math.max(B.wob,.28);PAD.rumble(.05,.12,25)}if(h.k<h.of&&h.l.some(l=>let_[l]>PLAY.LET)){h.s=3;held=null;S.run=0;mood(0);B.wob=.8}}
  else if(held.l.some(l=>let_[l]>PLAY.LET)){held.s=3;held=null;mood(0);B.wob=.6}}
 const end=S.notes.length?S.notes[S.notes.length-1]:null;if(!S.done&&end&&t>end.t+end.len+1.5){S.done=true;big.style.cssText=END;big.textContent=S.hit+' of '+S.all+' notes';foot.textContent='Longest run: '+S.best+' notes. Start or Esc: back'}
 show(t,dt);paintAll()}
function show(t,dt){const v=PLAY.SPEEDS[S.speed],z=s=>-(s-t)*v,far=t+PLAY.FAR/v,k=r=>1-Math.exp(-dt*r);road.material.map.offset.y=(t*v/(W/2))%1;
 let i=0;{const b=S.chart.beats;let lo=0,hi=b.length;while(lo<hi){const m=lo+hi>>1;if(b[m][0]<t-.3)lo=m+1;else hi=m}for(;lo<b.length&&b[lo][0]<far&&i<seams.length;lo++,i++){seams[i].visible=true;seams[i].position.z=z(b[lo][0]);seams[i].scale.z=b[lo][1]?2.2:1;seams[i].material.opacity=b[lo][1]?.55:.2}}for(;i<seams.length;i++)seams[i].visible=false;
 i=0;for(let n=first;n<S.notes.length&&i<pool.length;n++){const o=S.notes[n];if(o.t>far)break;const gone=o.s===1,a=Math.max(o.t,gone&&held===o?t:o.t),e=o.t+o.len;if(gone&&held!==o||e<t-.35)continue;
  /* what is left of it on the road: a hold's tails first, lane by lane, then its tile */
  const L=o.len?(Math.min(e,far)-a)*v:0;if(L>.05)for(const l of o.l){if(i>=pool.length)break;const q=pool[i++],wide=l===OPEN;paint(q,l);q.g.visible=q.t.visible=true;q.b.visible=false;q.g.position.set(wide?0:X(l),0,0);q.t.scale.set(wide?W/.12*.97:o.ticks?2.4:1,1,L);q.t.position.z=z(a)-L/2;q.t.material.opacity=(o.s>1?.2:gone?1:.6)*(wide||o.ticks?.4:1)}
  if(!gone)for(const [k,x,w,d,h] of pieces(o.l)){if(i>=pool.length)break;const q=pool[i++];paint(q,k);q.g.visible=q.b.visible=true;q.t.visible=false;q.g.position.set(x,0,0);q.b.scale.set(w,o.s>1?.3:h,d);q.b.position.z=z(o.t)}
  if(o.ticks)for(const l of o.l)for(let j=1;j<o.of&&i<pool.length;j++){const c=o.ticks[j];if(c>far)break;if(gone&&c<=t||c<t-.35)continue;const q=pool[i++],wide=l===OPEN;paint(q,l);q.g.visible=q.b.visible=true;q.t.visible=false;q.g.position.set(wide?0:X(l),0,0);q.b.scale.set(wide?W/PLAY.LANE/.84*.985:1,o.s>1?.25:.55,.22);q.b.position.z=z(c);paintTick(q,l)}}
 for(;i<pool.length;i++)pool[i].g.visible=false;
 for(const g of goal){const u=g.userData,l=goal.indexOf(g);u.lit=Math.max(down[l]?.5:0,(u.lit||0)-dt*5);g.material.color.setScalar(.55+u.lit*.9);g.scale.setScalar(1+u.lit*.08)}
 /* the board: on its way to the next note, over on its edge as it goes, and the trick on top */
 const nx=held&&held.l[0]!==OPEN?held:S.notes.slice(next,next+16).find(n=>!n.s&&n.l[0]!==OPEN),to=nx&&nx.t-t<2.2?nx.l.reduce((a,l)=>a+X(l),0)/nx.l.length:B.x,wn=nx&&!held?cl(5/Math.max(.12,nx.t-t),7,26):14;let left=dt;while(left>1e-5){const h=Math.min(left,1/120);left-=h;B.v+=(wn*wn*(to-B.x)-1.8*wn*B.v)*h;B.x+=B.v*h}
 B.t+=dt;B.wob*=Math.exp(-dt*5);B.man+=((held?1:0)-B.man)*k(14);B.lean+=(cl(B.v*.09,-.35,.35)-B.lean)*k(18);const u=cl(B.t/B.len,0,1),q=B.trick,fly=u<1&&q,up=fly?4*u*(1-u):0,f=soft(cl((u-.1)/.72,0,1));
 ride.position.set(B.x,.0814+up*PLAY.HIGH*(B.open?.35:1)*Math.sqrt(B.len/PLAY.TRICK[1]),PLAY.BOARD);ride.rotation.set(0,-cl(B.v*.11,-.5,.5),0);
 spin.rotation.set(0,0,0);spin.rotation.order='YXZ';if(fly){spin.rotation.y=q[2]*TAU*f;spin.rotation.z=q[1]*TAU*f;spin.rotation.x=q[3]*.75*Math.sin(Math.PI*cl(u*1.6,0,1))*(1-u)}
 const m=B.man*(fly?u:1);spin.rotation.x+=.3*m;ride.position.y+=.07*m;spin.rotation.z+=(up?0:-B.lean)+Math.sin(t*38)*.16*B.wob;
 for(const o of board.userData.wheels||[])o.rotation.z-=dt*v*4;shade.position.set(B.x,.009,PLAY.BOARD);shade.material.opacity=1-up*.55;shade.scale.setScalar(1+up*.25);if(!S.done)big.style.opacity=cl(1.6-B.t*1.6,0,1);foot.style.opacity=S.done?.9:cl(7-(performance.now()-hint)/1000,0,.85);
 const c=S.chart.sections;let name='';for(const [a,n] of c){if(a>t)break;name=n}head.textContent=S.name.replace(' · ','\n')+(name?'\n'+name:'')}
function paintAll(){const w=innerWidth,h=innerHeight,as=w/h;if(Math.abs(cam.aspect-as)>1e-3){cam.aspect=as;cam.fov=as<1?64:46;cam.updateProjectionMatrix()}cam.position.set(0,as<1?4.1:3.1,as<1?4.3:3.3);cam.lookAt(0,0,as<1?-1.3:-.97);const old=R.getRenderTarget(),e=R.toneMappingExposure,ac=R.autoClear;R.toneMappingExposure=1;R.autoClear=true;R.setRenderTarget(null);R.render(scene,cam);R.setRenderTarget(old);R.toneMappingExposure=e;R.autoClear=ac}

/* a browser may hold all sound back until there has been a click or a key (a controller's buttons do not count): say so, and wait for one */
async function awake(){const go=()=>Promise.race([AC.resume().catch(()=>{}),new Promise(r=>setTimeout(r,500))]);if(AC.state!=='running')await go();if(AC.state==='running')return;
 box.style.display='block';head.textContent=foot.textContent='';big.style.cssText=END;big.textContent='Click here, or press a key, to hear the song';
 await new Promise(ok=>{const f=async e=>{e.stopImmediatePropagation();await go();if(AC.state==='running'){removeEventListener('pointerdown',f,true);removeEventListener('keydown',f,true);ok()}};addEventListener('pointerdown',f,true);addEventListener('keydown',f,true)});big.textContent='';big.style.cssText=SAY}

/* ---------------------------------------------------------------- what the menu asks for */
const pick=dir=>new Promise(ok=>{const i=document.createElement('input');i.type='file';i.multiple=true;if(dir)i.webkitdirectory=true;i.style.display='none';document.body.appendChild(i);i.onchange=()=>{ok([...i.files]);i.remove()};i.addEventListener('cancel',()=>{ok([]);i.remove()});i.click()});
const api={S,LEVELS,PARTS,PLAY,get on(){return S.on},get ready(){return !!(S.chart&&S.sound)},
 async open(dir){return api.take(await pick(dir))},
 async take(files){if(!files.length)return '';const l=await findSongs(files);if(!l.length)return 'No song found in there';S.songs=l;return ''},
 /* the parts and levels a song has; the ones asked for, or the nearest */
 async choose(song,say){say('Reading');S.sound=null;const c=await readChart(song),ps=Object.keys(c.charts);if(!ps.length)throw new Error('This song has no guitar chart');S.song=song;S.chart=c;S.name=song.name+(song.ini.artist?' · '+song.ini.artist:'');if(!c.charts[S.part])S.part=c.charts.Single?'Single':ps[0];api.fit();await api.load(say)},
 fit(){const c=S.chart.charts[S.part];if(!c[S.level])S.level=['Expert','Hard','Medium','Easy'].find(l=>c[l])},
 async load(say){AC=audio().AC||AC||new (window.AudioContext||window.webkitAudioContext)();S.sound=await readSound(S.song,S.part,AC,say);S.forPart=S.part;S.at=-PLAY.LEAD;S.notes=[]},
 levels:()=>LEVELS.filter(l=>S.chart.charts[S.part][l]),parts:()=>Object.keys(S.chart.charts),save,
 async go(again){await awake();if(again||!S.notes.length||S.done)begin();else S.at=Math.max(S.at-1.5,-PLAY.LEAD);S.on=true;down=Array(5).fill(true);struck.fill(false);was=[];keysDown=Array(5).fill(false);box.style.display='block';foot.textContent='D-pad or arrows · wide bars: a bumper, trigger or Space';hint=performance.now();sound(S.at);raf=requestAnimationFrame(tick)},
 stop(){if(!S.on)return;S.on=false;cancelAnimationFrame(raf);quiet();box.style.display='none';api.stopped&&api.stopped()},
 key(e,on){if(on&&(e.code==='Escape')&&!e.repeat){api.stop();return}const l=KEY[e.code];if(l===undefined)return;e.preventDefault();if(on&&!e.repeat)struck[l]=true;keysDown[l]=on},
 now,tick:show,press};
addEventListener('keyup',e=>{if(S.on)api.key(e,false)},true);addEventListener('blur',()=>{keysDown.fill(false);if(S.on)api.stop()});
return api}
