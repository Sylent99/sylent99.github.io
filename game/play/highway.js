/*
 * Manca: a song's chart played on the d-pad, with a skateboard riding the highway (Beatrice, 31 Dec: "maybe we can add support for clonehero charts" / "D-pad support for charts so it shows a skateboard on the highway").
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Only fetched when it is asked for in the pause menu. The song files: charts.js.
 *
 * LANES. Four, in the order the d-pad goes round: left, down, right, up. So the chords charts use most (two frets side by side) are a diagonal, which a thumb can press. A chord that would need two opposite
 *   ways at once is moved over by one, and three or more become two. Medium has exactly four frets; on Hard and Expert the fifth (orange) is played with up, like blue.
 * OPEN NOTES (no fret: a third of a metal chart) are a bar right across the road, on A, B or Space, so they never get in the way of the four.
 * FROM CHORD TO CHORD the thumb rocks and the direction they share never lets go, so one that is still held counts (Beatrice, 31 Dec: "<V V> >^ chords can be hard").
 * THE ROAD IS TILES (Beatrice, 1 January: "piano tiles!"), leaned back: "it should be an angled highway". It is drawn flat and the whole drawing is tilted (size). Three columns: left, the middle for up and down, right, so the two halves of a chord always touch. A tile fills its column and the time until the next note, edge to edge with
 *   everything round it; its bottom edge is when. Open notes are a tile right across. She chose every number in LOOK on a bench with knobs, after four roads with lanes she could not read. Do not go back to lanes.
 * HOLDS are long tiles. TREES ("for back and forth chords, make them little trees / Have the anchor show up as a grind and the presses split off like branches"): what a run of chords shares is one long tile, and the presses are tiles joined to its side.
 *   "The held notes prepare you only once one has happened": so a hold is announced by a wedge that grows into it, and by its arrow under the line.
 * A AND B STRUM, as the right hand does on a guitar: with nothing held that is an open note, and with a way or a chord held on the d-pad it plays that again ("it gets hard strumming V> chord over and over with left hand"). Pressing the d-pad again still
 *   works. What comes again quickly has a blue edge: blue is the right hand.
 * SIZE. "the larger notes work, but the smaller ones not so much": how fast the road runs follows the playing (bend), so that quick notes are still big tiles at the line, all through the song.
 * FAST PICKING. Three or more of the same note closer than ROLL seconds is more than a thumb can tap (a real Expert chart asked for 15 a second). They are one press, held: every note in the run still counts, and letting go loses the rest. "Fast runs" in the menu asks for every one instead.
 * EXPERT is where it starts (Beatrice, 31 Dec: "I think expert is the only real choice most of the time").
 * THE BOARD goes to the lane of the next note, and a note you hit is a trick: one way a pop or a shove-it, two ways at once a flip, a held note a manual.
 * NO POINTS (her rule). What tells you how it goes is the song: what you play drops out of it when you miss, or the song goes dull if it has no guitar of its own.
 * Time is the sound's own clock, and nothing else.
 */
import {LEVELS,PARTS,findSongs,readChart,readSound} from './charts.js';
export const PLAY={WIN:.09,CHORD:.1,LET:.14,SPEEDS:[.7,.85,1,1.2,1.45],AGAIN:.32,TRICK:[.17,.46],HIGH:.4,LEAD:2.2,ROLL:.13,TREE:.75}
/* the picture is 1100 high; all of it scales. Hers, 1 January: "Hit punch 0%, Seam lines 100%, Blue bars 100%, Lead-in length 50%, Space between 160%, Tile height 100%, Arrow size 220%, Road width 130%, Dim far notes 100%".
   TALL: the tallest a tile gets, in seconds. LEAD: how long before a hold its wedge begins. SEAM: the dark line at a tile's bottom edge, or two in a row would be one. DIM: how much the far ones fade. BOARD, BIG: how far up the skateboard is, and how big (170 until she asked for "a bigger board") */
export const LOOK={HIGH:1100,LINE:880,WIDE:780,LONG:2350,TILT:38,EYE:1100,QUICK:180,PACE:[900,2800],NEAR:.5,EASE:.2,TALL:.34,LEAD:.31,ARROW:2.2,SEAM:4,DIM:.85,HOLD:.62,STRIPE:.34,BOARD:118,BIG:280};
/* the road over the sandbox: how big, and how much of it you see */
const OVER={SIZE:.72,SEE:.8},LEFT=0,DOWN=1,RIGHT=2,UP=3,OPEN=4,COL=[0xb8a7ff,0xff7a66,0xffc857,0x2ee6a8,0x5cc4ff],KEY={ArrowLeft:0,ArrowDown:1,ArrowRight:2,ArrowUp:3,KeyA:0,KeyS:1,KeyD:2,KeyW:3,Space:4},PADS=[[14],[13],[15],[12],[0,1]],FACE=[[2],[0],[1],[3],[4,5]];   /* FACE: skating to it (blend.js) the left thumb steers, so the notes are on the face buttons, in the same diamond, and LB or RB strums */   /* the d-pad; A and B are the open notes (Beatrice, 1 January: "make it so open bars are A and B") */
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),soft=x=>x<=0?0:x>=1?1:x*x*(3-2*x),TAU=Math.PI*2;
/* what a note looks like in tricks: [name, turns of the flip, turns of the shove-it, tail or nose down first]. Her book has A (down) pop, X (left) and B (right) for the flips */
const TRICKS={'1':['Ollie',0,0,1],'3':['Nollie',0,0,-1],'0':['Shove-it',0,.5,1],'2':['Front shove-it',0,-.5,1],'0,1':['Kickflip',1,0,1],'1,2':['Heelflip',-1,0,1],'2,3':['Varial heelflip',-1,-.5,1],'0,3':['Varial kickflip',1,.5,1],'4':['Pop',0,0,.45]};
export const lanes=frets=>{const held=frets.filter(f=>f<7);if(!held.length)return [OPEN];let l=[...new Set(held.map(f=>Math.min(f,3)))].sort();if(l.length>2)l=l.slice(0,2);if(l.length===2&&(l[1]-l[0])===2)l[1]=l[0]+1;return l};

/* the chart as it is played: lanes, and the fast runs as one note with ticks (when each of its notes is) */
export function played(N,roll){const A=N.map(n=>({t:n.t,len:n.len>.2?n.len:0,l:lanes(n.frets),got:{},s:0,ticks:null,of:1})),out=[],same=(a,b)=>a.l.join()===b.l.join();for(let i=0;i<A.length;){let j=i;if(roll)while(j+1<A.length&&same(A[i],A[j+1])&&A[j+1].t-A[j].t<PLAY.ROLL)j++;
  if(j-i>=2){const n=A[i],z=A[j];n.ticks=A.slice(i,j+1).map(a=>a.t);n.of=n.ticks.length;n.len=z.t+Math.max(z.len,.02)-n.t;n.k=1;out.push(n);i=j+1}else out.push(A[i++])}return trees(out)}
/* rail: {l, to} on a chord whose way l is kept for the next one; anchor: the way a chord did not have to press; add: the one it did */
function trees(N){const C=[];let run=[];const end=()=>{if(run.length>1)C.push(run);run=[]};for(const n of N){if(n.l[0]===OPEN)continue;if(n.l.length<2){end();continue}if(run.length&&n.t-run[run.length-1].t>PLAY.TREE)end();run.push(n)}end();
 const both=(a,b)=>a.l.filter(x=>b.l.includes(x));for(const r of C)for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],s=both(a,b);let l;if(s.length===1)l=s[0];else if(s.length===2){l=a.anchor;if(l===undefined)for(let k=i+1;k<r.length&&l===undefined;k++){const q=both(b,r[k]);if(q.length===1)l=q[0];else if(!q.length)break}}if(l===undefined)continue;a.rail={l,to:b.t};b.anchor=l;b.add=b.l.find(x=>x!==l)}return N}

export default async function makeHighway({THREE,R,PAD,audio}){
const S={on:false,songs:[],song:null,chart:null,sound:null,part:'Single',level:'Expert',speed:2,late:0,roll:true,name:'',at:0,notes:[],done:false,run:0,best:0,hit:0,mood:1,over:null,side:2};
try{Object.assign(S,JSON.parse(localStorage.getItem('manca-highway2')||'{}'))}catch(_){}const save=()=>{try{localStorage.setItem('manca-highway2',JSON.stringify({speed:S.speed,late:S.late,level:S.level,part:S.part,roll:S.roll,side:S.side}))}catch(_){}};

/* ---------------------------------------------------------------- the picture */
const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,-4000,4000);scene.background=new THREE.Color(0x101016);
scene.add(new THREE.HemisphereLight(0xfff3df,0x3a3550,.75));{const d=new THREE.DirectionalLight(0xfff0dd,1.15);d.position.set(-2,3,3);scene.add(d)}
/* the board is the game's own (board.js), so there is one of it */
const src=await fetch(new URL('../physics/board.js'+new URL(import.meta.url).search,import.meta.url)).then(r=>r.text()),a=src.indexOf('function makeBoard(){'),z=src.indexOf('const board=makeBoard()');
const board=new Function('THREE',src.slice(a,z)+'\nreturn makeBoard()')(THREE),ride=new THREE.Group(),spin=new THREE.Group();board.rotation.y=Math.PI/2;board.traverse(o=>{if(o.isMesh&&o.material.metalness>.5){o.material.metalness=.2}});spin.add(board);{const g=board.children[0].children[1].material;g.color.set(0x15151a)}ride.add(spin);
/* only the board is solid: seen from above and a little behind, so a flip still shows its underside. The road is drawn flat, in front of it */
const stage=new THREE.Group();stage.rotation.x=64*Math.PI/180;stage.add(ride);scene.add(stage);
const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;overflow:hidden;z-index:19;display:none;pointer-events:none;text-align:center;font-family:Unitblock,monospace;color:#f4f2ec;text-shadow:0 2px 8px #000';
box.innerHTML='<div style="position:absolute;left:3%;top:4%;max-width:26vw;font-size:18px;line-height:1.35;text-align:left;white-space:pre-line"></div><div style="position:absolute;left:0;right:0;top:12%;font-size:30px"></div><div style="position:absolute;left:0;right:0;bottom:4%;font-size:16px;opacity:.8"></div>';const [head,big,foot]=box.children,cv=document.createElement('canvas'),g=cv.getContext('2d');cv.style.cssText='position:absolute;top:0;z-index:-1';box.prepend(cv);document.body.appendChild(box);foot.style.cssText='position:absolute;right:3%;bottom:4%;max-width:24vw;font-size:15px;line-height:1.35;text-align:right;opacity:.85';const END='white-space:pre-line;position:absolute;left:0;right:0;top:30%;font-size:40px',SAY='position:absolute;left:3%;bottom:13%;font-size:24px;text-align:left;max-width:24vw;line-height:1.1;opacity:0';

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
const lit=[0,0,0,0,0],COLS=[-1,0,1,0],UNIT=.8,X=l=>COLS[l]*UNIT;
const B={x:0,v:0,t:9,len:.4,trick:null,man:0,wob:0,lean:0,rail:null,grind:0,kick:0};/* struck: a key let go and hit again between two pictures is still a new press */
const struck=Array(5).fill(false);let hint=0,cur=Array(5).fill(false),first=0,next=0,down=Array(5).fill(false),let_=Array(5).fill(0),was=[],keysDown=Array(5).fill(false),held=null,raf=0;
/* THE ROAD'S SPEED follows the playing (Beatrice, 1 January: "you can make the speed of the highway dynamic so the size can remain throughout"): where the notes come quickly it runs faster, so that they stay big, and it eases back after.
   U(t) is how far along the road a moment is, in seconds at the slowest speed; everything on the road is placed by it, and only the drawing knows about it. NEAR: how far round itself a quick note speeds the road up, EASE: how softly */
let road=null;const U=t=>{const x=(t-road.a)/road.h,i=cl(Math.floor(x),0,road.u.length-2);return road.u[i]+(road.u[i+1]-road.u[i])*(x-i)};
function bend(){const N=S.notes,h=.05,a=Math.min(0,N[0]?N[0].t:0)-8,end=(N.length?N[N.length-1].t+N[N.length-1].len:0)+8,n=Math.ceil((end-a)/h)+1,[lo,hi]=LOOK.PACE,f=new Float64Array(n).fill(0),near=Math.round(LOOK.NEAR/h),e=Math.round(LOOK.EASE/h);
 const mark=(t,g)=>{const v=Math.log(cl(LOOK.QUICK/g,lo,hi)/lo),c=Math.round((t-a)/h);for(let i=Math.max(0,c-near);i<=Math.min(n-1,c+near+Math.round(g/h));i++)f[i]=Math.max(f[i],v)};
 for(let i=0;i<N.length;i++)if(N[i+1]){const g=Math.max(.03,N[i+1].t-N[i].t);if(g<.5)mark(N[i].t,g)}
 /* three plain averages in a row are a soft curve */
 let g=f;for(let k=0;k<3;k++){const o=new Float64Array(n);let sum=0;for(let i=-e;i<n;i++){sum+=i+e<n?g[i+e]:0;if(i-e-1>=0)sum-=g[i-e-1];if(i>=0)o[i]=sum/(2*e+1)}g=o}
 const u=new Float64Array(n);for(let i=1;i<n;i++)u[i]=u[i-1]+h*Math.exp((g[i]+g[i-1])/2);road={a,h,u};
 for(let i=0;i<N.length;i++){const q=N[i],nx=q.ticks?q.ticks[1]:N[i+1]?N[i+1].t:q.t+1;q.u=U(q.t);q.ue=U(q.t+q.len);q.uh=Math.min(LOOK.TALL,Math.max(.03,U(nx)-q.u));q.lead=q.u-U(q.t-LOOK.LEAD)}}
function begin(from=-PLAY.LEAD){const N=S.chart.charts[S.part][S.level];S.notes=played(N,S.roll);S.notes.forEach((n,i)=>{const m=S.notes[i+1],e=n.ticks?n.ticks[1]:m?m.t:n.t+1;n.tall=Math.min(LOOK.TALL,Math.max(.03,e-n.t))});
 bend();{let was=null;for(const n of S.notes){if(n.l[0]===OPEN)continue;n.again=!!was&&was.l.join()===n.l.join()&&n.t-was.t<=PLAY.AGAIN;was=n}}S.all=N.length;S.hit=S.run=S.best=0;S.done=false;first=next=0;held=null;S.at=from;B.t=9;big.textContent='';big.style.cssText=SAY;if(S.over)S.over.plan(S.notes);
 const e=S.notes[0]?S.notes[0].t:0;if(from===-PLAY.LEAD&&e>PLAY.LEAD)S.at=from=Math.min(0,e-PLAY.LEAD)}
function trick(n,gap){if(S.over){S.over.hit(n,S.at);return}const k=TRICKS[n.l.join(',')]||TRICKS['1'];B.trick=k;B.t=0;B.len=cl(gap*.85,...PLAY.TRICK);B.rail=n.rail||null;if(n.anchor!==undefined){B.t=9;B.kick=Math.sign(X(n.add)-X(n.anchor));B.open=0;big.textContent='Grind';B.say=1;return}B.say=0;if(n.l[0]===OPEN&&!n.len){big.textContent='';B.open=1}else{B.open=0;big.textContent=k[0]+(n.ticks?' and grind':n.len?' to manual':'')}big.style.opacity=1}
/* a long start with nothing to play (a live recording began with 87 seconds of crowd): A, B or Space goes to just before the first note */
const waiting=t=>S.notes.length&&S.notes[0].t-t>10;
function press(l,t){if((l===OPEN||S.over)&&waiting(t)){S.at=S.notes[0].t-4;sound(S.at);return}lit[l]=1;
 for(let i=first;i<S.notes.length;i++){const n=S.notes[i];if(n.t>t+PLAY.WIN)break;if(n.s||n.t<t-PLAY.WIN)continue;if(S.over&&n.l[0]===OPEN)n.got[OPEN]=t;else if(l===OPEN&&n.l[0]!==OPEN){if(!n.l.every(q=>down[q]&&cur[q]))continue;for(const q of n.l)n.got[q]=t}
  else if(!n.l.includes(l)||n.got[l]!==undefined)continue;else n.got[l]=t;for(const q of n.l)if(n.got[q]===undefined&&down[q]&&cur[q])n.got[q]=t;
  const g=n.l.map(q=>n.got[q]);if(g.some(v=>v===undefined))return;if(Math.max(...g)-Math.min(...g)>PLAY.CHORD){for(const q of n.l)if(q!==l)delete n.got[q];return}
  n.s=1;S.hit++;S.run++;S.best=Math.max(S.best,S.run);mood(1);if(held&&held!==n)held=null;const m=S.notes[i+1];trick(n,m?m.t-n.t:1);if(n.len)held=n;PAD.rumble(.1,.25,40);return}}
function miss(n){B.rail=null;n.s=2;S.run=0;mood(0);B.wob=1}
function hands(t,dt){const p=PAD.pick(),now=down.map((_,l)=>keysDown[l]||!!p&&(S.over?FACE:PADS)[l].some(b=>p.buttons[b]&&(b>5?p.buttons[b].value>.35:p.buttons[b].pressed)));cur=now;now.forEach((v,l)=>{if(v&&!down[l]||struck[l])press(l,t);struck[l]=false;let_[l]=v?0:let_[l]+dt});down=now;if(p){const st=!!(p.buttons[9]&&p.buttons[9].pressed);if(st&&was[0]===false)api.stop();was=[st]}}
function tick(){if(!S.on)return;raf=requestAnimationFrame(tick);const t=now(),dt=cl(t-S.at,0,.1);S.at=t;hands(t,dt);if(!S.on)return;
 while(next<S.notes.length&&S.notes[next].t<t-PLAY.WIN){if(!S.notes[next].s)miss(S.notes[next]);next++}
 while(first<S.notes.length&&S.notes[first].t+S.notes[first].len<t-1)first++;
 if(held){if(t>=held.t+held.len&&!(held.ticks&&held.k<held.of&&t<held.t+held.len+.15))held=null;else if(held.ticks){const h=held;while(h.k<h.of&&h.ticks[h.k]<=t&&h.ticks[h.k]<=t-Math.max(...h.l.map(l=>let_[l]))+.02){h.k++;S.hit++;S.run++;S.best=Math.max(S.best,S.run);B.wob=Math.max(B.wob,.28);PAD.rumble(.05,.12,25)}if(h.k<h.of&&h.l.some(l=>let_[l]>PLAY.LET)){h.s=3;held=null;S.run=0;mood(0);B.wob=.8}}
  else if(held.l.some(l=>let_[l]>PLAY.LET)){held.s=3;held=null;mood(0);B.wob=.6}}
 const end=S.notes.length?S.notes[S.notes.length-1]:null;if(!S.done&&end&&t>end.t+end.len+1.5){S.done=true;big.style.cssText=END;big.textContent=S.hit+' of '+S.all+' notes';foot.textContent='Longest run: '+S.best+' notes. Start or Esc: back'}
 if(S.over)S.over.tick(t,held);size();show(t,dt);if(!S.over)paintAll()}
const CSS=COL.map(c=>'#'+c.toString(16).padStart(6,'0')),INK='#101016',ROAD='#1a1a22',CREAM='#f6ecce';
/* colours are mixed before they are painted, and every piece laps a little under the next: see-through pieces side by side show a line where they meet */
const mixes={},mix=(c,to,f)=>{const q=Math.round(cl(f,0,1)*24),k=c+to+q;if(mixes[k])return mixes[k];const a=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),b=[1,3,5].map(i=>parseInt(to.slice(i,i+2),16));return mixes[k]='rgb('+a.map((v,i)=>Math.round(b[i]+(v-b[i])*q/24))+')'},LIT=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.7+76).toString(16).padStart(2,'0')).join('');
function arrow(x,y,d,c,z,line,flat=1){g.save();g.translate(x,y);g.scale(1,flat);g.rotate([Math.PI,Math.PI/2,0,-Math.PI/2][d]);g.beginPath();g.moveTo(30*z,0);g.lineTo(0,-28*z);g.lineTo(0,-11*z);g.lineTo(-28*z,-11*z);g.lineTo(-28*z,11*z);g.lineTo(0,11*z);g.lineTo(0,28*z);g.closePath();if(line){g.strokeStyle=c;g.lineWidth=5;g.stroke()}else{g.fillStyle=c;g.fill()}g.restore()}
/* the road. d is how many seconds away something is; y(d) where that is */
function drawRoad(t,v){const K=LOOK,ut=U(t),L0=K.LONG,W=K.WIDE,C=W/3,y=d=>L0-d*v,far=L0/v,x=l=>(COLS[l]+1)*C,mid=l=>x(l)+C/2,al=d=>1-K.DIM*cl((d*v-500)/(K.LONG-500),0,1),ah=d=>1-.35*(1-al(d));
 g.globalAlpha=1;g.clearRect(0,0,W,K.LONG+K.HIGH-K.LINE);g.fillStyle=ROAD;g.fillRect(0,0,W,L0);g.save();g.beginPath();g.rect(0,0,W,L0);g.clip();
 /* a piece of a column from a to b seconds away, fading with distance in steps */
 const piece=(c,px,w,a,b,f)=>{a=Math.max(0,a);b=Math.min(b,far);g.globalAlpha=1;for(let p=a;p<b;p+=.05){const q=Math.min(b,p+.05),y1=Math.floor(y(q)),y0=Math.floor(y(p));g.fillStyle=mix(c,ROAD,f(p));g.fillRect(px,y1,w,y0-y1+(p>a?2:0))}},clear=(px,w,a,b)=>{a=Math.max(0,a);b=Math.min(b,far);if(b>a){g.globalAlpha=1;g.fillStyle=ROAD;const y1=Math.floor(y(b));g.fillRect(px,y1,w,Math.floor(y(a))-y1)}};
 const seam=(px,w,d,f)=>{if(d>=0&&d<far){g.globalAlpha=f;g.fillStyle=INK;g.fillRect(px,Math.floor(y(d))-K.SEAM,w,K.SEAM)}},grey=n=>n.s>1;
 const vis=[];for(let i=first;i<S.notes.length;i++){const n=S.notes[i];if(n.u-ut>far+1.5)break;vis.push(n)}let soon=null;
 /* holds: {way, from, to, whether it only now begins, whether it was lost} */
 const H=[];for(const n of vis){if(n.l[0]===OPEN)continue;const lost=grey(n);if(n.rail)H.push([n.rail.l,n.u-ut,U(n.rail.to)-ut,n.anchor!==n.rail.l,lost,n.lead]);if(n.anchor!==undefined)H.push([n.anchor,n.u-ut,n.u-ut+n.uh,false,lost]);if(n.len)for(const l of n.l)H.push([l,n.u-ut,n.ue-ut,l!==n.anchor,lost,n.lead])}
 for(const [l,a,b,fresh,lost] of H){if(b<0)continue;const c=lost?'#4a4a52':CSS[l],px=x(l);
  clear(px,C,a,b);piece(c,px,C,a,b,p=>K.HOLD*ah(p))}
 /* an open note goes right across, over the holds too, and the hold runs on through it as a stripe ("I don't like how the held notes cover the blue bar / but it does serve a good purpose") */
 for(const n of vis)if(n.l[0]===OPEN){const d=n.u-ut,c=grey(n)?'#3c4a52':CSS[OPEN];if(n.len>.2||n.ticks)piece(c,0,W,d,n.ue-ut,p=>K.HOLD*al(p));piece(n.s===1?LIT(c):c,0,W,d,d+n.uh,al);seam(0,W,d,1);if(n.ticks)for(const k of n.ticks)seam(0,W,U(k)-ut,1)}
 for(const [l,a,b,fresh,lost,D] of H){const c=lost?'#4a4a52':CSS[l],px=x(l);if(b>0)for(const n of vis)if(n.l[0]===OPEN){const d=n.u-ut,e=d+Math.max(n.uh,n.ue-n.u);if(e>a&&d<b){const w=C*K.STRIPE;g.globalAlpha=1;for(const [pad,col,f] of [[6,INK,()=>1],[0,c,p=>ah(p)]])piece(col,px+C/2-w/2-pad,w+pad*2,Math.max(a,d),Math.min(b,e),f)}}
  if(fresh&&!lost&&a>0){const s=a-D,d0=Math.max(0,s),w=q=>C/2*Math.pow(cl((q-s)/D,0,1),1.3),m=px+C/2;g.globalAlpha=1;g.fillStyle=mix(c,ROAD,.8*ah(d0));g.beginPath();g.moveTo(m-w(d0),y(d0));g.lineTo(m+w(d0),y(d0));for(let i=1;i<=10;i++){const q=d0+(a-d0)*i/10;g.lineTo(m+w(q),y(q)-1)}for(let i=10;i>0;i--){const q=d0+(a-d0)*i/10;g.lineTo(m-w(q),y(q)-1)}g.fill();if(s<=0&&(!soon||a<soon[0]))soon=[a,l,D]}}
 for(const n of vis){if(n.l[0]===OPEN)continue;const d=n.u-ut,T=n.uh;if(d+Math.max(T,n.ue-n.u)<0||d>far)continue;const zy=Math.min(K.ARROW,T*v/64,C/66),z=Math.min(K.ARROW,C/66,zy*2),lost=grey(n);
  for(const l of n.l){const px=x(l),h=l===n.anchor,c=lost?'#4a4a52':CSS[l];if(!h&&d+T>0){clear(px,C,d,d+T);piece(n.s===1?LIT(c):c,px,C,d,d+T,al)}if(d+T>0){g.globalAlpha=h?ah(d):al(d);arrow(mid(l),y(d)-T*v/2,l,h?CREAM:INK,h?z*.85:z,false,zy/z)}if(n.again&&!lost&&d+T>0&&d<far){const e=Math.min(26,T*v*.24);g.globalAlpha=1;g.fillStyle=mix(CSS[OPEN],ROAD,ah(d));g.fillRect(px,Math.floor(y(d)-e),C,e)}if(!h)seam(px,C,d,1);if(n.ticks)for(const k of n.ticks)seam(px,C,U(k)-ut,1)}}
 {const f=g.createLinearGradient(0,0,0,520);f.addColorStop(0,INK);f.addColorStop(1,'rgba(16,16,22,0)');g.globalAlpha=1;if(S.over){const q=g.createLinearGradient(0,0,0,900);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-out';g.fillStyle=q;g.fillRect(0,0,W,900);g.globalCompositeOperation='source-over'}else{g.fillStyle=f;g.fillRect(0,0,W,520)}}
 g.restore();g.globalAlpha=1;g.fillStyle=CREAM;g.fillRect(0,L0,W,12);
 /* what you press lights the line under its column; a hold keeps it lit */
 for(const l of [0,1,2,3])if(lit[l]>.02){g.globalAlpha=lit[l];g.fillStyle=CSS[l];g.fillRect(x(l),L0,C,16)}if(lit[OPEN]>.02){g.globalAlpha=lit[OPEN];g.fillStyle=CSS[OPEN];g.fillRect(0,L0,W,16)}
 if(soon){g.globalAlpha=.35+.65*(1-soon[0]/soon[2]);arrow(mid(soon[1]),L0+62,soon[1],CSS[soon[1]],1.1,true)}g.globalAlpha=1}
function show(t,dt){const v=LOOK.PACE[0]*PLAY.SPEEDS[S.speed],k=r=>1-Math.exp(-dt*r);for(let l=0;l<5;l++)lit[l]=Math.max(down[l]?.85:0,lit[l]-dt*6);drawRoad(t,v);
 /* the board: on its way to the next note, over on its edge as it goes, and the trick on top */
 const nx=held&&held.l[0]!==OPEN?held:S.notes.slice(next,next+16).find(n=>!n.s&&n.l[0]!==OPEN),on=B.rail&&t<B.rail.to+.06,mid=n=>n.rail?X(n.rail.l):n.l.length<2?X(n.l[0]):(X(n.l[0])+X(n.l[1]))/2,to=on?X(B.rail.l):nx&&nx.t-t<2.2?mid(nx):B.x,wn=nx&&!held?cl(5/Math.max(.12,nx.t-t),7,26):14;let left=dt;while(left>1e-5){const h=Math.min(left,1/120);left-=h;B.v+=(wn*wn*(to-B.x)-1.8*wn*B.v)*h;B.x+=B.v*h}
 B.t+=dt;B.wob*=Math.exp(-dt*5);B.man+=((held&&!on?1:0)-B.man)*k(14);B.grind+=((on?1:0)-B.grind)*k(20);B.kick*=Math.exp(-dt*9);B.lean+=(cl(B.v*.09,-.35,.35)-B.lean)*k(18);const u=cl(B.t/B.len,0,1),q=B.trick,fly=u<1&&q,up=fly?4*u*(1-u):0,f=soft(cl((u-.1)/.72,0,1));
 ride.position.set(B.x,.0814+up*PLAY.HIGH*(B.open?.35:1)*Math.sqrt(B.len/PLAY.TRICK[1]),0);ride.rotation.set(0,-cl(B.v*.11,-.5,.5),0);
 spin.rotation.set(0,0,0);spin.rotation.order='YXZ';if(fly){spin.rotation.y=q[2]*TAU*f;spin.rotation.z=q[1]*TAU*f;spin.rotation.x=q[3]*.75*Math.sin(Math.PI*cl(u*1.6,0,1))*(1-u)}
 const m=B.man*(fly?u:1);spin.rotation.x+=.3*m;ride.position.y+=.07*m+.06*B.grind;spin.rotation.y-=.55*B.kick;spin.rotation.z-=.28*B.kick;spin.rotation.z+=(up?0:-B.lean)+Math.sin(t*38)*.16*B.wob;
 for(const o of board.userData.wheels||[])o.rotation.z-=dt*30;if(!S.done)big.style.opacity=S.over?0:B.say?B.grind:cl(1.6-B.t*1.6,0,1);const wait=waiting(t);if(wait)big.style.cssText=END;else if(big.style.top)big.style.cssText=SAY;if(wait){big.style.opacity=1;big.textContent='First note in '+Math.ceil(S.notes[0].t-t)+(S.over?' s\nAny note button: skip':' s\nA, B or Space: skip')}foot.style.opacity=S.done?.9:cl(7-(performance.now()-hint)/1000,0,.85);
 const c=S.chart.sections;let name='';for(const [a,n] of c){if(a>t)break;name=n}head.textContent=S.name.replace(' · ','\n')+(name?'\n'+name:'')}
let sized='';
function size(){const w=innerWidth,h=innerHeight,O=S.over,u=Math.min(h/LOOK.HIGH,w/(LOOK.WIDE+40))*(O?OVER.SIZE:1),q=Math.min(devicePixelRatio||1,1.5),key=w+'x'+h+'x'+q+(O?'o'+S.side:'');
 if(key!==sized){sized=key;cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2;cam.updateProjectionMatrix();cv.width=Math.round(LOOK.WIDE*u*q);cv.height=Math.round((LOOK.LONG+LOOK.HIGH-LOOK.LINE)*u*q);cv.style.setProperty('width',LOOK.WIDE*u+'px','important');cv.style.setProperty('height',(LOOK.LONG+LOOK.HIGH-LOOK.LINE)*u+'px','important');cv.style.transformOrigin='50% '+LOOK.LONG*u+'px';cv.style.transform='perspective('+LOOK.EYE*u+'px) rotateX('+LOOK.TILT+'deg)';cv.style.opacity=O?OVER.SEE:1;cv.style.left=(O?(w-LOOK.WIDE*u)*[.03,.5,.97][S.side]:(w-LOOK.WIDE*u)/2)+'px';cv.style.top=h-(LOOK.HIGH-LOOK.LINE+LOOK.LONG)*u+'px';g.setTransform(u*q,0,0,u*q,0,0)}return [h,u]}
function paintAll(){const [h,u]=size();
 /* the board is posed at the middle and put under its column here */
 const C=LOOK.WIDE/3;ride.position.x=0;stage.scale.setScalar(LOOK.BIG*u);stage.position.set(B.x/UNIT*C*u*1.07,-h/2+(LOOK.HIGH-LOOK.LINE-LOOK.BOARD)*u,0);const old=R.getRenderTarget(),e=R.toneMappingExposure,ac=R.autoClear;R.toneMappingExposure=1;R.autoClear=true;R.setRenderTarget(null);R.render(scene,cam);R.setRenderTarget(old);R.toneMappingExposure=e;R.autoClear=ac}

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
 async go(again){await awake();if(again||!S.notes.length||S.done)begin();else S.at=Math.max(S.at-1.5,-PLAY.LEAD);S.on=true;if(S.over)S.over.start();down=Array(5).fill(true);struck.fill(false);was=[];keysDown=Array(5).fill(false);box.style.display='block';foot.textContent=S.over?'Left stick rides. Notes on X A B Y, LB or RB strums. Keys: WASD, arrows, Space':'D-pad or arrows · blue: A, B or Space. Hold a chord and they strum it';hint=performance.now();sound(S.at);raf=requestAnimationFrame(tick)},
 stop(){if(!S.on)return;S.on=false;cancelAnimationFrame(raf);quiet();if(S.over)S.over.stop();box.style.display='none';api.stopped&&api.stopped()},
 key(e,on){if(on&&(e.code==='Escape')&&!e.repeat){api.stop();return}const l=KEY[e.code];if(l===undefined||S.over&&/^Key/.test(e.code))return;e.preventDefault();if(on&&!e.repeat)struck[l]=true;keysDown[l]=on},
 now,tick:show,press};
addEventListener('keyup',e=>{if(S.on)api.key(e,false)},true);addEventListener('blur',()=>{keysDown.fill(false);if(S.on)api.stop()});
return api}
