/*
 * Manca: a song's chart played on the d-pad, with a skateboard riding the highway (Beatrice, 31 Dec: "maybe we can add support for clonehero charts" / "D-pad support for charts so it shows a skateboard on the highway").
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Only fetched when it is asked for in the pause menu. The song files: charts.js.
 *
 * LANES. Four, in the order the d-pad goes round: left, down, right, up. So the chords charts use most (two frets side by side) are a diagonal, which a thumb can press. A chord that would need two opposite
 *   ways at once is moved over by one, and three or more become two. Medium has exactly four frets; on Hard and Expert the fifth (orange) is played with up, like blue.
 * OPEN NOTES (no fret: a third of a metal chart) are a bar right across the road, strummed with A, so they never get in the way of the four.
 * FROM CHORD TO CHORD the thumb rocks and the direction they share never lets go, so one that is still held counts (Beatrice, 31 Dec: "<V V> >^ chords can be hard").
 * THE ROAD IS TILES (Beatrice, 1 January: "piano tiles!"), leaned back: "it should be an angled highway". It is drawn flat and the whole drawing is tilted (size). Three columns: left, the middle for up and down, right, so the two halves of a chord always touch. A tile fills its column and the time until the next note, edge to edge with
 *   everything round it; its bottom edge is when. Open notes are a tile right across. She chose every number in LOOK on a bench with knobs, after four roads with lanes she could not read. Do not go back to lanes.
 * HOLDS are long tiles. TREES ("for back and forth chords, make them little trees / Have the anchor show up as a grind and the presses split off like branches"): what a run of chords shares is one long tile, and the presses are tiles joined to its side.
 *   "The held notes prepare you only once one has happened": so a hold is announced by a wedge that grows into it, and by its arrow under the line.
 * A STRUMS, as the right hand does on a guitar: with nothing held that is an open note, and with a way or a chord held on the d-pad it plays that again ("it gets hard strumming V> chord over and over with left hand"). Pressing the d-pad again still
 *   works. What comes again quickly has a blue edge: blue is the right hand.
 * SIZE. "the larger notes work, but the smaller ones not so much": how fast the road runs follows the playing (bend), so that quick notes are still big tiles at the line, all through the song.
 * FAST PICKING. Three or more of the same note closer than ROLL seconds are ONE block: press and hold to its end, and its notes play themselves ("I think just pressing the d-pad is better without RS, hold for fast runs / But I want it to show where it should be held not so many lines"). Slipping off loses only what passes until it is pressed again.
 * SOLOS are all bonus: see SOLO.
 * EXPERT is where it starts (Beatrice, 31 Dec: "I think expert is the only real choice most of the time").
 * THE ARROWS do the tricks (arrows.js). There was a skateboard under the line until 1 January ("it doesn't need to be the board right / Then the tiles can have that animation as you press them"). It is back beside the road, for her girlfriend (deck.js).
 * POINTS, since 1 January ("let's do grinds and assign tricks points"; until then her rule was none, and in the house it still is). Every ten notes in a row make them worth one more time, up to four; a miss starts over. Your best for a song stays in this browser. What tells you how it goes is still the song: what you play drops out of it when you miss, or the song goes dull if it has no guitar of its own.
 * Time is the sound's own clock, and nothing else.
 */
const {LEVELS,PARTS,findSongs,readChart,readSound}=await import('./charts.js'+new URL(import.meta.url).search);   /* the page's own ?v=, so never an old copy from the browser's cache beside a new game */
export const PLAY={WIN:.09,CHORD:.1,LET:.14,SPEEDS:[.7,.85,1,1.2,1.45],AGAIN:.32,TRICK:[.17,.46],HIGH:.4,LEAD:2.2,ROLL:.13,TREE:.75}
/* the picture is 1100 high; all of it scales. Hers, 1 January: "Hit punch 0%, Seam lines 100%, Blue bars 100%, Lead-in length 50%, Space between 160%, Tile height 100%, Arrow size 220%, Road width 130%, Dim far notes 100%".
   TALL: how tall every tile is, in seconds at PACE, the slowest the road goes (pixels a second). LEAD: how long before a hold its wedge begins. SEAM: the gap under every tile. RAIL: how wide the rail into a hold is. BAR: how tall the blue bar on a note that is strummed again ("make the strum bars on the notes thicker"). DIM: how much the far ones fade. */
/* SIDE: how much room there has to be from the middle to either side for the board beside the road */
export const LOOK={SIDE:880,HIGH:1100,LINE:880,WIDE:780,LONG:2350,TILT:38,EYE:1100,PACE:900,TALL:.22,LEAD:.31,ARROW:2.05,SEAM:9,RAIL:30,BAR:44,DIM:.85,HOLD:.62,STRIPE:.34};
/* the road over the sandbox: how big, and how much of it you see */
const OVER={SIZE:.72,SEE:.8},LEFT=0,DOWN=1,RIGHT=2,UP=3,OPEN=4,COL=[0xb8a7ff,0xff7a66,0xffc857,0x2ee6a8,0x5cc4ff],KEY={ArrowLeft:0,ArrowDown:1,ArrowRight:2,ArrowUp:3,Space:4},PADS=[[14],[13],[15],[12],[0]],FACE=[[2],[0],[1],[3],[6,7,4,5]];   /* FACE: skating to it (blend.js) the left thumb steers, so the notes are on the face buttons, in the same diamond, and LB or RB strums */   /* the d-pad; A and B are the open notes (Beatrice, 1 January: "make it so open bars are A and B") */
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),soft=x=>x<=0?0:x>=1?1:x*x*(3-2*x),TAU=Math.PI*2;
export const lanes=frets=>{const held=frets.filter(f=>f<7);if(!held.length)return [OPEN];let l=[...new Set(held.map(f=>Math.min(f,3)))].sort();if(l.length>2)l=l.slice(0,2);if(l.length===2&&(l[1]-l[0])===2)l[1]=l[0]+1;return l};

/* UP AND DOWN (Beatrice, 1 January: "are all of the ups and downs correct, some sound off?", and then "it should just match whether the note goes up or down from the last"). Which way a note is does not say which fret it is. From one note to the next: higher on the neck is a higher way (left, down, right, up, from low to high), lower is a lower one, and the same note is the same way.
   Four ways have to do for five frets, so it is worked out for the whole song at once, or it would run out of room at the top: of all the ways to play it, the one that costs least. REV: it goes the other way, FLAT: it changes and the press does not, MOVED: the same note is another press, OFF: for how far it is from where that fret is on the neck, FAR: for how far the thumb goes. After PAUSE seconds the last note is forgotten */
const UD={REV:9,FLAT:5,MOVED:20,OFF:.5,FAR:.08,PAUSE:2},ONES=[[0],[1],[2],[3]],TWOS=[[0,1],[1,2],[2,3],[0,3]],high=a=>a.reduce((x,y)=>x+y,0)/a.length;
export function contour(N){const Q=N.filter(n=>!n.hide&&n.fr.some(f=>f<7)).map(n=>{const f=n.fr.filter(f=>f<7).map(f=>Math.min(f,4)).sort();return {n,k:f.join(),h:high(f),W:f.length>1?TWOS:ONES}});let C=null;const from=[];
 Q.forEach((q,i)=>{const p=Q[i-1],near=p&&q.n.t-p.n.t<UD.PAUSE,go=near?Math.sign(q.h-p.h):0,D=q.W.map(w=>{const own=Math.abs(high(w)-q.h*.75)*UD.OFF;if(!p)return [own,-1];let best=[Infinity,0];p.W.forEach((v,j)=>{let c=C[j];if(near){const d=Math.sign(high(w)-high(v)),one=w.join()===v.join();if(q.k===p.k)c+=one?0:UD.MOVED;else if(go)c+=d===go?0:d?UD.REV:UD.FLAT;else c+=one?UD.FLAT:0;c+=Math.abs(high(w)-high(v))*UD.FAR}if(c<best[0])best=[c,j]});return [best[0]+own,best[1]]});C=D.map(d=>d[0]);from.push(D.map(d=>d[1]))});
 if(Q.length){let j=C.indexOf(Math.min(...C));for(let i=Q.length-1;i>=0;i--){Q[i].n.l=[...Q[i].W[j]].sort();j=from[i][j]}}return N}

/* PULL-OFFS (Beatrice, 1 January: "maybe it should just be open and tap / Rather than tap tap / I think some of the notes are actually hands-free right", "yeah so the unclick counts as a note / Pull-offs"). Among notes the chart calls taps, one on a lower fret than the one before is what rings when the finger lifts: letting go of the way before plays it (pull). If it goes down further still, the rest follow by themselves (fall). They are in the lane of the tap they came from, for the thumb does not go anywhere ("I just want them on one lane"), and they are not on the road at all: "they're invisible until their arrow hops". So the road only has to make room for the taps */
function pulls(A){for(let i=1;i<A.length;i++){const a=A[i-1],b=A[i];if(a.tap&&b.tap&&!a.len&&!b.len&&a.fr.length===1&&b.fr.length===1&&a.fr[0]<5&&b.fr[0]<a.fr[0]&&b.t-a.t<.25){b[a.pull||a.fall?'fall':'pull']=1;b.hide=1}}}

/* FAST STRINGS (Beatrice, 1 January, about Riot of Violence: "I'd say this song isn't playable still actually"). A guitar has four fingers for notes that change twelve times a second, here there is one thumb. So in a string of LEAST or more single notes, each closer than PLAY.ROLL to the last, only the first of every two, four or eight is pressed (so many that there are EVERY seconds between presses, and even, so that it stays on the beat). The others fall out after it by themselves, as after a pull-off. Runs on one fret are held instead (played), and notes the chart calls taps are pulls' */
export const STRING={LEAST:3,EVERY:.24};
function strings(A){const one=n=>n&&n.fr.length===1&&n.fr[0]<7&&!n.tap&&!n.run,near=i=>i+1<A.length&&A[i+1].t-A[i].t<PLAY.ROLL;for(let i=0;i<A.length;){let j=i;while(near(j)&&A[j+1].fr.join()===A[i].fr.join()&&!A[i].tap&&!A[j+1].tap)j++;if(j-i>=2)for(let k=i;k<=j;k++)A[k].run=1;i=j+1}
 for(let i=0;i<A.length;){let j=i;if(one(A[i]))while(near(j)&&!A[j].len&&one(A[j+1]))j++;const n=j-i+1;if(n>=STRING.LEAST){const gap=(A[j].t-A[i].t)/(n-1);let k=2;while(k*gap<STRING.EVERY&&k<8)k*=2;for(let q=1;q<n;q++)if(q%k||q===n-1&&!A[j].len&&A[j+1]&&A[j+1].t-A[j].t<STRING.EVERY){const b=A[i+q];if(!b.len)b.fall=b.hide=b.spill=1}}i=j+1}
 /* a gallop: the same single note twice, as close as that, is one press too */
 for(let i=1;i<A.length;i++){const a=A[i-1],b=A[i];if(one(a)&&one(b)&&near(i-1)&&!a.hide&&!b.hide&&!a.len&&!b.len&&a.fr[0]===b.fr[0])b.fall=b.hide=b.spill=1}}

/* the chart as it is played: lanes, and the fast runs as one note with ticks (when each of its notes is) */
export function played(N,roll){const A=N.map(n=>({t:n.t,len:n.len>.2?n.len:0,l:lanes(n.frets),fr:n.frets,tap:n.tap,got:{},s:0,ticks:null,of:1})),out=[],same=(a,b)=>!a.tap&&!b.tap&&a.fr.join()===b.fr.join();pulls(A);if(roll)strings(A);contour(A);for(let i=1;i<A.length;i++)if(A[i].hide)A[i].l=[...A[i-1].l];for(let i=0;i<A.length;){let j=i;if(roll)while(j+1<A.length&&same(A[i],A[j+1])&&A[j+1].t-A[j].t<PLAY.ROLL)j++;
  if(j-i>=2){const n=A[i],z=A[j];n.ticks=A.slice(i,j+1).map(a=>a.t);n.of=n.ticks.length;n.len=z.t+Math.max(z.len,.02)-n.t;n.k=1;out.push(n);i=j+1}else out.push(A[i++])}
 return trees(out)}
/* rail: {l, to} on a chord whose way l is kept for the next one; anchor: the way a chord did not have to press; add: the one it did */
function trees(N){const C=[];let run=[];const end=()=>{if(run.length>1)C.push(run);run=[]};for(const n of N){if(n.l[0]===OPEN)continue;if(n.l.length<2){end();continue}if(run.length&&n.t-run[run.length-1].t>PLAY.TREE)end();run.push(n)}end();
 const both=(a,b)=>a.l.filter(x=>b.l.includes(x));for(const r of C)for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],s=both(a,b);let l;if(s.length===1)l=s[0];else if(s.length===2){l=a.anchor;if(l===undefined)for(let k=i+1;k<r.length&&l===undefined;k++){const q=both(b,r[k]);if(q.length===1)l=q[0];else if(!q.length)break}}if(l===undefined)continue;a.rail={l,to:b.t};/* the switch of this rail, one for as long as it runs */b.chain=a.rail.chain=a.chain&&a.anchor===l?a.chain:{on:false};b.anchor=l;b.add=b.l.find(x=>x!==l);b.branch=a.l.join()!==b.l.join()}return N}

export default async function makeHighway({THREE,R,PAD,audio}){
const S={on:false,songs:[],song:null,chart:null,sound:null,part:'Single',level:'Expert',speed:2,late:0,roll:false,hold:false,name:'',at:0,notes:[],done:false,run:0,best:0,hit:0,mood:1,over:null,side:2};
try{Object.assign(S,JSON.parse(localStorage.getItem('manca-highway2')||'{}'))}catch(_){}S.roll=true;const save=()=>{try{localStorage.setItem('manca-highway2',JSON.stringify({speed:S.speed,late:S.late,level:S.level,part:S.part,side:S.side}))}catch(_){}};

/* ---------------------------------------------------------------- the picture */
const CSS=COL.map(c=>'#'+c.toString(16).padStart(6,'0'));
/* how many notes in a row for each step of the multiplier */
const STEP=10,MOST=4,times=()=>Math.min(MOST,1+Math.floor(S.run/STEP)),bestKey=()=>'manca-best|'+[S.name,S.part,S.level].join('|').toLowerCase();
const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;overflow:hidden;z-index:19;display:none;pointer-events:none;text-align:center;font-family:Unitblock,monospace;color:#f4f2ec;text-shadow:0 2px 8px #000';
box.innerHTML='<div style="position:absolute;left:3%;top:4%;max-width:26vw;font-size:18px;line-height:1.35;text-align:left;white-space:pre-line"></div><div style="position:absolute;left:0;right:0;top:12%;font-size:30px"></div><div style="position:absolute;left:0;right:0;bottom:4%;font-size:16px;opacity:.8"></div>';const [head,big,foot]=box.children,cv=document.createElement('canvas'),g=cv.getContext('2d');cv.style.cssText='position:absolute;top:0;z-index:-1';box.prepend(cv);document.body.appendChild(box);const pts=document.createElement('div');pts.style.cssText='position:absolute;right:3%;top:4%;text-align:right;font-size:34px;line-height:1.1;white-space:pre-line;font-variant-numeric:tabular-nums';box.append(pts);const so=document.createElement('div');so.style.cssText='position:absolute;right:3%;top:132px;text-align:right;font-size:24px;line-height:1.25;white-space:pre-line;font-variant-numeric:tabular-nums;color:#ffc857';box.append(so);const FX=(await import('./arrows.js'+new URL(import.meta.url).search)),AR=FX.default({K:LOOK,CSS,box,after:cv}),DK=await (await import('./deck.js'+new URL(import.meta.url).search)).default({THREE,K:LOOK,INK:'#101016',box,after:cv});foot.style.cssText='position:absolute;right:3%;bottom:4%;max-width:24vw;font-size:15px;line-height:1.35;text-align:right;opacity:.85';const END='white-space:pre-line;position:absolute;left:0;right:0;top:30%;font-size:40px',SAY='position:absolute;left:3%;bottom:13%;font-size:24px;text-align:left;max-width:24vw;line-height:1.1;opacity:0';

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
/* struck: a key let go and hit again between two pictures is still a new press */
const struck=Array(5).fill(0);let hint=0,cur=Array(5).fill(false),first=0,next=0,down=Array(5).fill(false),let_=Array(5).fill(0),was=[],keysDown=Array(5).fill(false),held=null,raf=0;
/* THE ROAD'S SPEED follows the playing (Beatrice, 1 January: "you can make the speed of the highway dynamic so the size can remain throughout"): where the notes come quickly it runs faster, so that they stay big, and it eases back after.
   "remember there're all supposed to be the same size no small ones": so EVERY block is exactly LOOK.TALL, and from one note to the next is never less than that, however quick it is. The road goes as fast as that takes.
   U(t) is how far along the road a moment is, in seconds at the slowest speed; everything on the road is placed by it, and only the drawing knows about it. It goes exactly through every note, and between them it is a smooth curve that never goes back (Fritsch and Carlson's), so the speed has no jumps */
let road=null;const U=t=>{const {x,y,m}=road,n=x.length;if(t<=x[0])return y[0]+t-x[0];if(t>=x[n-1])return y[n-1]+t-x[n-1];let a=0,b=n-1;while(b-a>1){const c=a+b>>1;if(x[c]<=t)a=c;else b=c}const h=x[b]-x[a],q=(t-x[a])/h,p=1-q;return y[a]*p*p*(1+2*q)+y[b]*q*q*(3-2*q)+h*q*p*(m[a]*p-m[b]*q)};
function bend(){const N=S.notes,x=[(N[0]?N[0].t:0)-3],y=[0];let least=LOOK.TALL;for(const q of N)if(!q.hide&&q.t-x[x.length-1]>.001){y.push(y[y.length-1]+Math.max(q.t-x[x.length-1],least));x.push(q.t);least=LOOK.TALL;if(q.ticks){y.push(y[y.length-1]+Math.max(q.len,LOOK.TALL*1.6));x.push(q.t+q.len);least=.03}}const n0=x.length-1,z=x[n0]+(N.length?N[N.length-1].len:0)+3;y.push(y[n0]+z-x[n0]);x.push(z);
 const n=x.length,d=x.slice(1).map((v,i)=>(y[i+1]-y[i])/(v-x[i])),m=x.map((_,i)=>{if(!i||i===n-1)return 1;const h0=x[i]-x[i-1],h1=x[i+1]-x[i],a=2*h1+h0,b=h1+2*h0;return (a+b)/(a/d[i-1]+b/d[i])});road={x,y,m};
 /* lead: how long the rail into it is, by way. Only as far as its column is open, and none at all in a small gap */
 const end=[-9,-9,-9];for(const q of N){q.u=U(q.t);q.ue=U(q.t+q.len);q.uh=LOOK.TALL;q.lead={};if(q.l[0]===OPEN)continue;for(const l of q.l){const c=COLS[l]+1,a=Math.min((q.u-U(q.t-LOOK.LEAD))*1.15,q.u-end[c]);q.lead[l]=a>LOOK.TALL*.7?a:0;end[c]=Math.max(end[c],q.u+q.uh,q.ue)}}}
function begin(from=-PLAY.LEAD){const N=S.chart.charts[S.part][S.level];S.notes=played(N,S.roll);S.notes.forEach((n,i)=>{const m=S.notes[i+1],e=n.ticks?n.ticks[1]:m?m.t:n.t+1;n.tall=Math.min(LOOK.TALL,Math.max(.03,e-n.t))});
 bend();{let was=null;for(const n of S.notes){if(n.l[0]===OPEN){was=null;continue}n.again=!!was&&!n.tap&&was.l.join()===n.l.join()&&n.t-was.t<=PLAY.AGAIN;was=n}}/* A STRUMMED NOTE COUNTS FOR THE WHOLE BOX (Beatrice, 1 January: "Make the strummable notes strummable for the whole box"): blue bars and notes with a blue strip can be hit for as long as their box is on the line. Everything else has WIN */
 for(const n of S.notes){n.late=PLAY.WIN;if(n.again||n.l[0]===OPEN){let t=n.t;while(t<n.t+.6&&U(t)<n.u+n.uh)t+=.005;n.late=Math.max(PLAY.WIN,t-n.t)}}/* every hold, for the rails on the board's road */S.rails=[];for(const n of S.notes){if(n.l[0]===OPEN||n.ticks||!n.rail&&!n.len)continue;const b=n.rail?Math.max(n.ue,U(n.rail.to)):n.ue,z=S.rails[S.rails.length-1];if(z&&n.u<=z[1]+.02)z[1]=Math.max(z[1],b);else S.rails.push([n.u,b])}S.all=N.length;S.times=N.map(n=>n.t);S.hit=S.run=S.best=0;S.done=false;first=next=0;held=null;S.at=from;AR.reset();
 S.solos=(S.chart.solos?S.chart.solos(S.part,S.level):[]).map(([a,b])=>({a,b,hit:0,all:0,run:0,best:0,paid:0}));for(const n of S.notes){n.solo=S.solos.find(q=>n.t>=q.a-.02&&n.t<=q.b+.02)||null;if(n.solo)n.solo.all+=n.of}S.solos=S.solos.filter(q=>q.all);DK.reset();/* how many of each trick */S.did={};S.score=0;S.slip=null;S.last='';S.tell='';S.toldAt=-9;S.flash=0;S.old=0;try{S.old=+localStorage.getItem(bestKey())||0}catch(_){}big.textContent='';big.style.cssText=SAY;if(S.over)S.over.plan(S.notes);
 const e=S.notes[0]?S.notes[0].t:0;if(from===-PLAY.LEAD&&e>PLAY.LEAD)S.at=from=Math.min(0,e-PLAY.LEAD)}
function trick(n,gap){if(S.over){S.over.hit(n,S.at);return}AR.strike(n,S.at,n.uh*V(),gap,Math.min(.4,n.tall))}
const V=()=>LOOK.PACE*PLAY.SPEEDS[S.speed];
/* a long start with nothing to play (a live recording began with 87 seconds of crowd): A, B or Space goes to just before the first note */
const waiting=t=>S.notes.length&&S.notes[0].t-t>10;
/* letting go of l: the note that is pulled off it, if it is time for one */
function lift(l,t){for(let i=first;i<S.notes.length;i++){const n=S.notes[i],a=S.notes[i-1];if(n.t>t+PLAY.WIN)break;if(n.s||n.t<t-PLAY.WIN||!n.pull)continue;if(a&&a.s===1&&a.l.includes(l)){land(n,i);return}}}
/* THE TREE IS A SWITCH (Beatrice, 1 January: "should tree notes allow you to not hold the tree note once you get the first one?", "So, tree notes are more like a toggle"): the first chord that is played turns its rail on, and it stays on to the end of the tree, held or not. Only the branches have to be pressed. Holding it is as good */
const isOn=(q,n)=>!S.over&&n.anchor===q&&!!n.chain&&n.chain.on,
 /* a way of the note that is held that may be let go */free=(h,l)=>!S.over&&(h.anchor===l&&h.chain.on||!!h.rail&&h.rail.l===l);
function press(l,t){{const h=S.slip;if(h&&t<h.t+h.len&&h.l.every(q=>down[q]&&cur[q]||q===l)){while(h.k<h.of&&h.ticks[h.k]<t)h.k++;S.slip=null;h.s=1;held=h;mood(1);if(!S.over)AR.back(h,t);lit[l]=1;return}}if((l===OPEN||S.over)&&waiting(t)){S.at=S.notes[0].t-4;sound(S.at);return}lit[l]=1;
 for(let i=first;i<S.notes.length;i++){const n=S.notes[i];if(n.t>t+PLAY.WIN)break;if(n.s||n.spill||n.t<t-n.late)continue;if(S.over&&n.l[0]===OPEN)n.got[OPEN]=t;else if(l===OPEN&&n.l[0]!==OPEN){if(!n.l.every(q=>down[q]&&cur[q]||isOn(q,n)))continue;for(const q of n.l)n.got[q]=t}
  else if(!n.l.includes(l)||n.got[l]!==undefined)continue;else n.got[l]=t;for(const q of n.l)if(isOn(q,n)||n.got[q]===undefined&&down[q]&&cur[q])n.got[q]=t;
  const g=n.l.map(q=>n.got[q]);if(g.some(v=>v===undefined))return;if(Math.max(...g)-Math.min(...g)>PLAY.CHORD){for(const q of n.l)if(q!==l)delete n.got[q];return}
  land(n,i);return}}
/* A SOLO IS ALL BONUS (Beatrice, 1 January: "solos can have no sound mute and be like whatever notes you can hit are bonus and rewards for streaks idk"). A miss in one does not mute the song and does not touch the multiplier.
   Every TEN notes in a row inside it pay STREAK more than the ten before, up to MOST; when it is over every note that was hit pays NOTE, and twice that if all of them were */
const SOLO={TEN:10,STREAK:250,MOST:2500,NOTE:100,SHOW:3.5};
const sour=n=>{if(n.solo){n.solo.run=0;return}S.run=0;mood(0)};
function solos(t){for(const q of S.solos){if(t>=q.a-.1&&t<=q.b&&S.mood===0)mood(1);if(!q.paid&&t>q.b+.25&&t>=q.a){q.paid=t;q.won=q.hit*SOLO.NOTE*(q.hit===q.all?2:1);if(!S.over)S.score+=q.won}}
 const q=S.solos.find(q=>t>=q.a-1&&(!q.paid||t<q.paid+SOLO.SHOW));so.textContent=!q||S.done||S.over?'':q.paid?'Solo  '+q.hit+' of '+q.all+'\n+'+q.won.toLocaleString('en-US')+(q.hit===q.all?'\nEvery note':''):'Solo  '+q.hit+' of '+q.all+(q.run>=5?'\n'+q.run+' in a row':'')+(S.tell&&t>=S.toldAt&&t-S.toldAt<1.2?'\n'+S.tell.replace(/^.*?\+/,'+'):'')}
function bonus(n){if(n.solo){const q=n.solo;q.hit++;q.run++;q.best=Math.max(q.best,q.run);if(q.run%SOLO.TEN===0&&!S.over){const w=Math.min(SOLO.MOST,q.run/SOLO.TEN*SOLO.STREAK);S.score+=w;S.tell=q.run+' in a row  +'+w.toLocaleString('en-US');S.toldAt=S.at}}}
function land(n,i){if(n.rail)n.rail.chain.on=true;if(n.chain)n.chain.on=true;bonus(n);S.slip=null;n.s=1;S.hit++;S.run++;S.best=Math.max(S.best,S.run);mood(1);if(held&&held!==n)held=null;const m=S.notes[i+1];trick(n,m?m.t-n.t:1);if(n.len)held=n;if(!S.auto)PAD.rumble(.1,.25,40)}
function miss(n){n.s=2;sour(n);AR.drop(AR.sitting)}
let padWas=null;
/* THE CONTROLS of a song are the d-pad and A, and nothing else (Beatrice, 1 January: "Make A, RS and d-pad the only controls for songs", and then "just pressing the d-pad is better without RS"). On a keyboard the arrows and Space stand in for the d-pad and A. Only skating to a song (FACE) has others, the triggers among them. They travel, so it is the way they move that counts: pulled by TUG from the furthest they were let out is a strum, let out by TUG from the furthest they were pulled is ready for the next. Quick runs need no full pull and no full release */
const TUG=.15,TR={6:{on:false,far:0},7:{on:false,far:0}};
function pull(b,v){const q=TR[b];if(q.on){q.far=Math.max(q.far,v);if(v<q.far-TUG||v<.04){q.on=false;q.far=v}}else{q.far=Math.min(q.far,v);if(v>q.far+TUG){q.on=true;q.far=v}}return q.on}

/* THE WHEEL beside the road only tells the speed (Beatrice, 1 January: "the wheel can stay as an indicator of speed change though"): it turns a tooth for every note of the chart, its rim shows how many a second there are now, and a mark on the rim how many there will be AHEAD seconds from now. It was spun with the right stick for an hour (ROADMAP 1.85 to 1.88) */
/* the meter beside the road: notes a minute, counted over WIDE seconds to either side; the scale ends at MOST */
const NPM={MOST:960,WIDE:.5};S.meter=null;
const pace=t=>{const T=S.times,f=x=>{let a=0,b=T.length;while(a<b){const m=a+b>>1;if(T[m]<x)a=m+1;else b=m}return a};return (f(t+NPM.WIDE)-f(t-NPM.WIDE))/(NPM.WIDE*2)};
function meter(t){S.meter=S.over||S.done?null:{npm:pace(t)*60,most:NPM.MOST,times:times()}}
/* WATCHING (Beatrice, 1 January: "Can you allow me to watch an FC run?"): the song plays itself, every note on time, by the same rules as a hand. Start stops it, A skips a long start, and its score is not kept */
function ghost(t,dt){const p=PAD.pick(),skip=struck[OPEN]||!!p&&p.buttons[0]&&p.buttons[0].pressed;struck.fill(0);if(skip&&waiting(t)){press(OPEN,t);return}let_.fill(0);for(let i=next;i<S.notes.length&&S.notes[i].t<=t;i++)if(!S.notes[i].s){S.notes[i].l.forEach(l=>{lit[l]=1});land(S.notes[i],i)}meter(t);if(p){const st=!!(p.buttons[9]&&p.buttons[9].pressed);if(st&&was[0]===false)api.stop();was=[st]}}
function hands(t,dt){if(S.auto&&!S.over){ghost(t,dt);return}const p=PAD.pick(),on=b=>!!p&&!!p.buttons[b]&&(b===6||b===7?pull(b,p.buttons[b].value||+p.buttons[b].pressed):b>5?p.buttons[b].value>.35:p.buttons[b].pressed),M=S.over?FACE:PADS,pn=M.map(a=>a.map(on)),now=down.map((_,l)=>keysDown[l]||pn[l].some(Boolean)),hits=M.map((a,l)=>struck[l]+(padWas?pn[l].filter((v,i)=>v&&!padWas[l][i]).length:0));struck.fill(0);padWas=pn;cur=now;now.forEach((v,l)=>{for(let i=0;i<hits[l];i++)press(l,t);let_[l]=v?0:let_[l]+dt;if(!v&&down[l]&&l<4)lift(l,t)});down=now;for(let i=first;i<S.notes.length&&S.notes[i].t<=t;i++){const n=S.notes[i];if(n.fall&&!n.s&&t-n.t<PLAY.WIN&&S.notes[i-1].s===1)land(n,i)}meter(t);if(p){const st=!!(p.buttons[9]&&p.buttons[9].pressed);if(st&&was[0]===false)api.stop();was=[st]}}
function tick(){if(!S.on)return;raf=requestAnimationFrame(tick);step(now())}
function step(t){const dt=cl(t-S.at,0,.1);S.at=t;hands(t,dt);if(!S.on)return;
 while(next<S.notes.length&&S.notes[next].t<t-S.notes[next].late){if(!S.notes[next].s)miss(S.notes[next]);next++}
 while(first<S.notes.length&&S.notes[first].t+S.notes[first].len<t-1)first++;
 if(held){if(t>=held.t+held.len&&!(held.ticks&&held.k<held.of&&t<held.t+held.len+.15))held=null;else if(held.ticks){const h=held;while(h.k<h.of&&h.ticks[h.k]<=t&&h.ticks[h.k]<=t-Math.max(...h.l.map(l=>free(h,l)?0:let_[l]))+.02){h.k++;S.hit++;S.run++;bonus(h);if(!S.over){S.score+=25*times();AR.hop(h.l,t)}S.best=Math.max(S.best,S.run);PAD.rumble(.05,.12,25)}if(h.k<h.of&&h.l.some(l=>let_[l]>PLAY.LET&&!free(h,l))){h.s=3;held=null;S.slip=h;sour(h);AR.drop(h.l)}}
  else if(held.l.some(l=>let_[l]>PLAY.LET&&!free(held,l))){held.s=3;AR.drop(held.l);if(!held.solo)mood(0);held=null}}
 const end=S.notes.length?S.notes[S.notes.length-1]:null;if(!S.done&&end&&t>end.t+end.len+1.5){S.done=true;big.style.cssText=END;const sc=Math.round(S.score||0);if(!S.over&&!S.auto&&sc>S.old)try{localStorage.setItem(bestKey(),sc)}catch(_){}big.textContent=(S.over?'':sc.toLocaleString('en-US')+(S.auto?'\nA perfect run':sc>S.old?S.old?'\nYour best yet':'':'\nBest: '+S.old.toLocaleString('en-US'))+'\n')+S.hit+' of '+S.all+' notes';pts.textContent='';foot.textContent='Longest run: '+S.best+' notes. Start or Esc: back'}
 if(S.over)S.over.tick(t,held);size();show(t,dt)}
const INK='#101016',ROAD='#1a1a22',CREAM='#f6ecce';
/* colours are mixed before they are painted, and every piece laps a little under the next: see-through pieces side by side show a line where they meet */
const mixes={},mix=(c,to,f)=>{const q=Math.round(cl(f,0,1)*24),k=c+to+q;if(mixes[k])return mixes[k];const a=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),b=[1,3,5].map(i=>parseInt(to.slice(i,i+2),16));return mixes[k]='rgb('+a.map((v,i)=>Math.round(b[i]+(v-b[i])*q/24))+')'},LIT=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.7+76).toString(16).padStart(2,'0')).join('');
function arrow(x,y,d,c,z,line,flat=1){g.save();g.translate(x,y);g.scale(1,flat);g.rotate([Math.PI,Math.PI/2,0,-Math.PI/2][d]);g.beginPath();FX.SHAPE.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0]*z,q[1]*z));g.closePath();if(line){g.strokeStyle=c;g.lineWidth=5;g.stroke()}else{g.fillStyle=c;g.fill()}g.restore()}
/* the road. d is how many seconds away something is; y(d) where that is */
function drawRoad(t,v){const K=LOOK,ut=U(t),L0=K.LONG,W=K.WIDE,C=W/3,y=d=>L0-d*v,far=L0/v,x=l=>(COLS[l]+1)*C,mid=l=>x(l)+C/2,al=d=>1-K.DIM*cl((d*v-500)/(K.LONG-500),0,1),ah=d=>1-.35*(1-al(d));
 g.globalAlpha=1;g.clearRect(0,0,W,K.LONG+K.HIGH-K.LINE);g.fillStyle=ROAD;g.fillRect(0,0,W,L0);g.save();g.beginPath();g.rect(0,0,W,L0);g.clip();
 /* a piece of a column from a to b seconds away, fading with distance in steps */
 const piece=(c,px,w,a,b,f)=>{a=Math.max(0,a);b=Math.min(b,far);if(b<=a)return;const y1=Math.floor(y(b)),y0=Math.floor(y(a)),q=g.createLinearGradient(0,y(b),0,y(a)),k=Math.max(1,Math.ceil((b-a)/.25));for(let i=0;i<=k;i++)q.addColorStop(i/k,mix(c,ROAD,f(b+(a-b)*i/k)));g.globalAlpha=1;g.fillStyle=q;g.fillRect(px,y1,w,y0-y1)},clear=(px,w,a,b)=>{a=Math.max(0,a);b=Math.min(b,far);if(b>a){g.globalAlpha=1;g.fillStyle=ROAD;const y1=Math.floor(y(b));g.fillRect(px,y1,w,Math.floor(y(a))-y1)}};
 const seam=(px,w,d,f)=>{if(d>=0&&d<far){g.globalAlpha=f;g.fillStyle=ROAD;g.fillRect(px,Math.floor(y(d))-K.SEAM,w,K.SEAM)}},grey=n=>n.s>1;
 const vis=[];for(let i=first;i<S.notes.length;i++){const n=S.notes[i];if(n.u-ut>far+1.5)break;if(!n.hide)vis.push(n)}
 /* holds: {way, from, to, whether it only now begins, whether it was lost} */
 const H=[];for(const n of vis){if(n.l[0]===OPEN)continue;const lost=grey(n);if(n.rail)H.push([n.rail.l,n.u-ut,U(n.rail.to)-ut,n.anchor!==n.rail.l,lost,n.lead[n.rail.l]]);if(n.anchor!==undefined)H.push([n.anchor,n.u-ut,n.u-ut+n.uh,false,lost]);if(n.len)for(const l of n.l)H.push([l,n.u-ut,n.ue-ut,l!==n.anchor,lost,n.lead[l],1])}
 const edge=(px,w,b,c,f)=>{if(b>0&&b<far){g.globalAlpha=1;g.fillStyle=mix(c,ROAD,f);g.fillRect(px,Math.floor(y(b)),w,18)}};
 for(const [l,a,b,fresh,lost,,end] of H){if(b<0)continue;const c=lost?'#4a4a52':CSS[l],px=x(l);
  clear(px,C,a,b);piece(c,px,C,a,b,p=>K.HOLD*ah(p));if(end)edge(px,C,b,c,ah(b))}
 /* an open note goes right across, over the holds too, and the hold runs on through it as a stripe ("I don't like how the held notes cover the blue bar / but it does serve a good purpose") */
 for(const n of vis)if(n.l[0]===OPEN){const d=n.u-ut,c=grey(n)?'#3c4a52':CSS[OPEN];if(n.len>.2||n.ticks){piece(c,0,W,d,n.ue-ut,p=>K.HOLD*al(p));edge(0,W,n.ue-ut,c,al(n.ue-ut))};piece(c,0,W,d,d+n.uh,al);seam(0,W,d,1);}
 for(const [l,a,b,fresh,lost,D] of H){const c=lost?'#4a4a52':CSS[l],px=x(l);if(b>0)for(const n of vis)if(n.l[0]===OPEN){const d=n.u-ut,e=d+Math.max(n.uh,n.ue-n.u);if(e>a&&d<b){const w=C*K.STRIPE;g.globalAlpha=1;for(const [pad,col,f] of [[6,INK,()=>1],[0,c,p=>ah(p)]])piece(col,px+C/2-w/2-pad,w+pad*2,Math.max(a,d),Math.min(b,e),f)}}}
 /* PREP: a hold is announced by a rail that leads into it. It goes over the blue bars ("it can go on top of the strum") and under the notes */
 for(const [l,a,b,fresh,lost,D] of H)if(fresh&&!lost&&D&&a>0&&a-D<far){const s=a-D,m=x(l)+C/2,y0=y(Math.max(0,s)),y1=y(a);for(const [w,c,f] of [[K.RAIL+14,INK,1],[K.RAIL,CSS[l],ah(a)]]){g.globalAlpha=1;g.fillStyle=mix(c,ROAD,f);g.beginPath();g.roundRect(m-w/2,y1,w,y0-y1,s>0?[0,0,w/2,w/2]:0);g.fill()}}
 for(const n of vis){if(n.l[0]===OPEN)continue;const d=n.u-ut,T=n.uh;if(d+Math.max(T,n.ue-n.u)<0||d>far)continue;const zy=Math.min(K.ARROW,T*v/64,C/66),z=Math.min(K.ARROW,C/66,zy*2),lost=grey(n);
  for(const l of n.l){const px=x(l),h=l===n.anchor,c=lost?'#4a4a52':CSS[l];if(!h&&d+T>0){clear(px,C,d,d+T);piece(c,px,C,d,d+T,al);}if(d+T>0&&n.s!==1&&n.s!==3&&!h){g.globalAlpha=h?ah(d):al(d);arrow(mid(l),y(d)-T*v/2-(n.again?K.BAR*.5:0),l,h?CREAM:INK,z,false,zy/z)}if(!h)seam(px,C,d,1);}
  /* A and B: one blue mark for the whole note, however many ways it has */
  if(n.again&&!lost&&n.s!==1&&d+T>0&&d<far){const X=n.l.filter(l=>l!==n.anchor).map(x),x0=Math.min(...X),x1=Math.max(...X)+C,Y=y(d);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(x0,Y-K.SEAM-K.BAR-8,x1-x0,8);g.fillStyle=mix(CSS[OPEN],ROAD,ah(d));g.fillRect(x0,Y-K.SEAM-K.BAR,x1-x0,K.BAR)}}
 {const f=g.createLinearGradient(0,0,0,520);f.addColorStop(0,INK);f.addColorStop(1,'rgba(16,16,22,0)');g.globalAlpha=1;if(S.over){const q=g.createLinearGradient(0,0,0,900);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-out';g.fillStyle=q;g.fillRect(0,0,W,900);g.globalCompositeOperation='source-over'}else{g.fillStyle=f;g.fillRect(0,0,W,520)}}
 /* what the blade is going through is hot there */
 const hot=(px,w,h)=>{const q=g.createLinearGradient(0,L0-h,0,L0);q.addColorStop(0,'rgba(255,244,230,0)');q.addColorStop(1,'rgba(255,244,230,.42)');g.globalAlpha=1;g.fillStyle=q;g.fillRect(px,L0-h,w,h)};
 for(const n of vis)if(n.s===1&&n.u-ut<=0&&n.u-ut+Math.max(n.uh,n.ue-n.u)>0){const h=Math.min(70,(n.u-ut+Math.max(n.uh,n.ue-n.u))*v);if(n.l[0]===OPEN)hot(0,W,h);else for(const l of n.l)hot(x(l),C,h)}
 g.restore();g.globalAlpha=1;
g.globalAlpha=1}
function show(t,dt){const v=V();for(let l=0;l<5;l++)lit[l]=Math.max(down[l]?.85:0,lit[l]-dt*6);drawRoad(t,v);
 if(S.over)pts.textContent='';else if(!S.done){const m=times();for(const e of AR.take()){S.did[e.name]=(S.did[e.name]||0)+1;S.score+=e.p*m;S.last=e.p>0?e.name+'  +'+e.p*m:e.name;if(e.f)DK.trick(e.f,e.f.p||e.p,e.name+(e.p>0?'  +'+e.p*m:''),t)}DK.draw(t,dt,AR.run(t),AR.grind,U(t),v,S.rails);if(AR.grind){S.score+=FX.GRINDS[AR.grind][0]*m*dt}AR.meter=S.meter;pts.textContent=Math.round(S.score).toLocaleString('en-US')}
 AR.draw(t,dt,[lit[0],Math.max(lit[1],lit[3]),lit[2]].map(x=>Math.max(x,lit[4])),!S.over);
 solos(t);if(!S.done){big.textContent='';big.style.opacity=0}const wait=waiting(t);if(wait)big.style.cssText=END;else if(big.style.top)big.style.cssText=SAY;if(wait){big.style.opacity=1;big.textContent='First note in '+Math.ceil(S.notes[0].t-t)+(S.over?' s\nAny note button: skip':' s\nA: skip')}foot.style.opacity=S.done?.9:cl(7-(performance.now()-hint)/1000,0,.85);
 const c=S.chart.sections;let name='';for(const [a,n] of c){if(a>t)break;name=n}head.textContent=S.name.replace(' · ','\n')+(name?'\n'+name:'')}
let sized='';
function size(){const w=innerWidth,h=innerHeight,O=S.over,two=!O&&w>h*1.05,u=Math.min(h/LOOK.HIGH,w/(two?LOOK.SIDE*2:LOOK.WIDE+40))*(O?OVER.SIZE:1),q=Math.min(devicePixelRatio||1,1.5),key=w+'x'+h+'x'+q+(O?'o'+S.side:'');
 if(key!==sized){sized=key;cv.width=Math.round(LOOK.WIDE*u*q);cv.height=Math.round((LOOK.LONG+LOOK.HIGH-LOOK.LINE)*u*q);cv.style.setProperty('width',LOOK.WIDE*u+'px','important');cv.style.setProperty('height',(LOOK.LONG+LOOK.HIGH-LOOK.LINE)*u+'px','important');cv.style.transformOrigin='50% '+LOOK.LONG*u+'px';cv.style.transform='perspective('+LOOK.EYE*u+'px) rotateX('+LOOK.TILT+'deg)';cv.style.opacity=O?OVER.SEE:1;cv.style.left=(O?(w-LOOK.WIDE*u)*[.03,.5,.97][S.side]:(w-LOOK.WIDE*u)/2)+'px';cv.style.top=h-(LOOK.HIGH-LOOK.LINE+LOOK.LONG)*u+'px';g.setTransform(u*q,0,0,u*q,0,0);const aw=AR.size(w,h,q,u);AR.cv.style.left=parseFloat(cv.style.left)+(LOOK.WIDE*u-aw)/2+'px';AR.cv.style.opacity=O?OVER.SEE:1;AR.two=two;DK.hide(!two);DK.size(w,h,u,q)}return [h,u]}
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
 async go(again){await awake();if(again||!S.notes.length||S.done)begin();else S.at=Math.max(S.at-1.5,-PLAY.LEAD);S.on=true;if(S.over)S.over.start();down=Array(5).fill(true);padWas=null;struck.fill(0);was=[];keysDown=Array(5).fill(false);box.style.display='block';box.style.background=S.over?'none':INK;foot.textContent=S.auto&&!S.over?'Watching a perfect run. Start or Esc: back':S.over?'Left stick rides. Notes on X A B Y, LT or RT strums. Keys: WASD, arrows, Space':'D-pad or arrows: notes. Blue: A or Space. Long blocks: hold to the end.';hint=performance.now();sound(S.at);raf=requestAnimationFrame(tick)},
 stop(){if(!S.on)return;S.on=false;cancelAnimationFrame(raf);quiet();if(S.over)S.over.stop();box.style.display='none';api.stopped&&api.stopped()},
 key(e,on){if(on&&(e.code==='Escape')&&!e.repeat){api.stop();return}const l=KEY[e.code];if(l===undefined||S.over&&/^Key[WASD]/.test(e.code))return;e.preventDefault();if(on&&!e.repeat)struck[l]++;keysDown[l]=on},
 now,step,tick:show,press};
addEventListener('keyup',e=>{if(S.on)api.key(e,false)},true);addEventListener('blur',()=>{keysDown.fill(false);if(S.on)api.stop()});
return api}
