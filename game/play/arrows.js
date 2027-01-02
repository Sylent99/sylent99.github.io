/*
 * Manca: what happens when a note is hit in a song: the line is a blade of light, the blocks are cut away on it, and their arrows jump it, each doing a trick.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by highway.js, which draws the road; this is drawn over it, standing up out of it.
 *
 * Every rule here is Beatrice's, 1 January 2027 (docs/ROADMAP.md 1.80 has all of her words):
 * THE ARROW IS THE BOARD. Its flat end is the tail, its point the nose: "ollie should be based on the flat part not pointy part and vice versa". An ollie slaps the flat end down, a nollie the point.
 * A CHORD IS TWO FEET: "the down one bobs down then the yellow one does the trick". Up or down pops (down off the tail, up off the nose), left or right does the flip: right a kickflip, left a heelflip.
 * BY ITSELF an arrow is a CARVE, whichever it is (Beatrice, 1 January: "Make < > / and > < just a carve", then "or should all single presses be a carve? that'd be cleanr"). Until then a down was an ollie, an up a nollie, a left or right a shove-it. An up or down still is the pop that a quick left or right is flicked from.
 * THE HELD TREE picks the big ones ("make it based on the held tree I think"): a way that is held from chord to chord stays down on the blade and grinds; the same chord again beside it is a kick or heel, and a branch to another chord a tre flip or laser flip.
 * RIGHT AFTER: "I know how to make varials, hards, inwards / those are based on the following note pressed right after idk up/down". A down or up by itself while the flip is still in the air gives it half a turn: down backside, up frontside.
 * GRINDS are on the blade, and the same rule as her triggers (controls.js): the back foot is the tail, the front foot the nose. Down is the tail: 5-0 with right, smith with left, tailslide by itself. Up is the nose: nosegrind, crooked, noseslide. Left or right by itself is a 50-50.
 *   In a tree a branch switches the grind, because the chord is another one.
 * FAST RUNS float: "for those held super fast notes need to continue the animation (single, double, triple, kickflip etc)" (Beatrice, 1 January). While the run is held its arrow stays up over the blade and goes on flipping, the name counts the flips, and it lands when the run is over (`float`). FLIPS is the most turns a second that can still be seen; quicker runs give a flip for every two notes.
 * POINTS ("let's do grinds and assign tricks points", which ended her rule of no points, for songs): what a trick is worth is in POINTS, a grind pays by the second. highway.js multiplies them by the streak.
 * THE BLADE: "Like the white bar is a light saber", "not so bright". No sand, no shadow under the arrows ("remove the shadow under the arrow").
 */
/* SEEN: whether the arrows are drawn. They are not (Beatrice, 1 January: "I tink we were able to use the flying arrows to get the logic right"): what they do is still worked out here, for the names, the points and the skateboard, which has their black and cream now */
export const ARROWS={SEEN:false,AIR:.46,HIGH:200,FOOT:85,SHUV:160,POP:185,TILT:.62,SLAP:.06,LATE:.24,CUT:.85,GLOW:1,RIM:5};
export const FLOAT={HIGH:105,UP:.14,PAY:100},TIMES=['','','Double ','Triple ','Quadruple ','Quintuple '];
export const POINTS={Pop:25,Carve:50,Ollie:50,Nollie:75,'Shove-it':100,'Front shove-it':100,Kickflip:200,Heelflip:200,'Nollie kickflip':250,'Nollie heelflip':250,'Varial kickflip':300,'Varial heelflip':300,Hardflip:400,'Inward heelflip':400,'Nollie varial kickflip':350,'Nollie varial heelflip':350,'Nollie hardflip':450,'Nollie inward heelflip':450,'Tre flip':500,'Laser flip':500,'Nollie tre flip':600,'Nollie laser flip':700,'Flip out':150};
/* THE GRINDS (Beatrice, 1 January: "I need you to totally revamp the grinds to match the design philosphy as they aren't properly labeled or have proper animations etc"). What is held says which one it is, and each has its real name: the way that stays down is the RAIL, the one pressed beside it says how the board leans on it.
 *   up is the front truck: by itself a nosegrind, with right a crooked grind, with left an overcrook. Down is the back truck: 5-0, with right a smith, with left a feeble. Left or right by itself is a 50-50, with up beside it a nosegrind, with down a 5-0. Two ways held down together are two rails, and the board lies across them: a boardslide.
 * How each looks is deck.js's (POSE there has the same names). [points a second] */
export const GRINDS={'50-50':[100],'5-0':[200],Nosegrind:[200],Crooked:[300],Overcrook:[300],Smith:[300],Feeble:[300],Boardslide:[200]};
export const grindOf=(rail,b)=>rail===3?(b===2?'Crooked':b===0?'Overcrook':'Nosegrind'):rail===1?(b===2?'Smith':b===0?'Feeble':'5-0'):b===3?'Nosegrind':b===1?'5-0':'50-50';
/* ROOM: a flip needs this many seconds to look like one ("the board flip speeds are too fast to look good"). Two arrows with less than that until the next ones are not a flip but a grind, and each of them switches it; the last of such a row has room again and is the flip out. SWITCH: what a switch pays. TURN: how long one flip of a held run takes */
export const ROOM=.4,SWITCH=100,TURN=.45;
export const SHAPE=[[32,0],[2,-32],[2,-15],[-28,-15],[-28,15],[2,15],[2,32]];   /* pointing right */
const R=[Math.PI,-Math.PI/2,0,Math.PI/2],COLS=[0,1,2,1],TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),st=x=>{x=cl(x,0,1);return x*x*(3-2*x)},rgb=c=>c[0]==='#'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):c.match(/\d+/g).map(Number),mix=(a,b,f)=>{const A=rgb(a),B=rgb(b);f=cl(f,0,1);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*f)).join()+')'};
export const nameOf=f=>{const n=f.two?(f.spin?(f.kick?'tre flip':'laser flip'):f.half?(f.kick?(f.half<0?'varial kickflip':'hardflip'):(f.half<0?'inward heelflip':'varial heelflip')):f.kick?'kickflip':'heelflip'):f.side?(f.l===0?'shove-it':'front shove-it'):f.nollie?'':'ollie',s=f.nollie?(n?'nollie '+n:'nollie'):n;return s[0].toUpperCase()+s.slice(1)};

export default function makeArrows({K,CSS,box,after}){const A=ARROWS,W=K.WIDE,C=W/3,TH=K.TILT*Math.PI/180,sT=Math.sin(TH),cT=Math.cos(TH),cv=document.createElement('canvas'),g=cv.getContext('2d');cv.style.cssText='position:absolute;z-index:-1';after.after(cv);
let line=null,hopT=-9,lean=1,u=1,cw=0,ch=0,won=[],grind='',pose=[0,0,0],fly=[],sit={},cut=[0,0,0].map(()=>({on:0,to:-9,c:'#ffffff'})),name='',said=-9;
/* x: across the road from its middle, y: how high over it, z: toward you from the line. The same lean and eye as the road's own (CSS) */
const pr=([x,y,z])=>{const d=K.EYE/(K.EYE-(y*cT+z*sT));return [cw/2+x*u*d,ch-(K.HIGH-K.LINE)*u+(z*cT-y*sT)*u*d]},deep=([x,y,z])=>y*cT+z*sT,see=n=>n[1]*cT+n[2]*sT;
const path=p=>{g.beginPath();p.map(pr).forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath()},face=(p,c)=>{g.fillStyle=c;path(p);g.fill();g.strokeStyle=c;g.lineWidth=.7;g.stroke()},mid=l=>(COLS[l]-1)*C;
/* a solid arrow: black on top, light underneath, with an edge. roll about its own shaft, tilt its point up (+) or down (-), yaw round */
function solid(x,y,z,l,s,roll,yaw,tilt){if(!A.SEEN)return;const cy=Math.cos(R[l]+yaw),sy=Math.sin(R[l]+yaw),cr=Math.cos(roll),sr=Math.sin(roll),ct=Math.cos(tilt),sn=Math.sin(tilt),h=7,P=SHAPE,tn=(a,k,b)=>{const Y=k*cr-b*sr,Z=k*sr+b*cr,x1=a*ct-Y*sn;return [x1*cy+Z*sy,a*sn+Y*ct,-x1*sy+Z*cy]},at=(a,k,b)=>{const q=tn(a*s,k*s,b*s);return [q[0]+x,q[1]+y+h*s,q[2]+z]},top=P.map(([a,b])=>at(a,h,b)),bot=P.map(([a,b])=>at(a,-h,b));
 g.lineJoin='round';g.strokeStyle='#f6ecce';g.lineWidth=A.RIM*2*u;for(const f of [top,bot]){path(f);g.stroke()}for(let i=0;i<P.length;i++){const j=(i+1)%P.length;path([top[i],top[j],bot[j],bot[i]]);g.stroke()}
 P.map((p,i)=>{const q=P[(i+1)%P.length],w=Math.hypot(q[0]-p[0],q[1]-p[1]);return [i,(i+1)%P.length,tn(-(q[1]-p[1])/w,0,(q[0]-p[0])/w)]}).filter(e=>see(e[2])>0).sort((a,b)=>deep(top[a[0]])-deep(top[b[0]])).forEach(([i,j,n])=>face([top[i],top[j],bot[j],bot[i]],mix('#8f8468','#e9dcc0',n[1]*.6+n[2]*.6+.1)));
 const n=tn(0,1,0);if(see(n)>0)face(top,mix('#0c0c12','#2a2a36',1-n[1]));else face(bot,mix('#f6ecce','#b9ad8e',1+n[1]))}
/* the blade: how hard each third of it is cutting, and in what color */
function blade(t){const L=(a,b,w,c,al)=>{const p=pr([a,2,5]),q=pr([b,2,5]);g.globalAlpha=Math.min(1,al);g.strokeStyle=c;g.lineWidth=w*u;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()},hum=.9+.1*Math.sin(t*140),H=W/2;g.lineCap='round';g.globalCompositeOperation='lighter';
 for(let i=0;i<12;i++){const w=14+i*4.2,al=(.055*Math.pow(1-i/12,1.5)+.004)*A.GLOW;L(-H,H,w*.8*hum,'#cfd6ff',al);cut.forEach((k,c)=>{if(k.on>.01)L((c-1.5)*C+14,(c-.5)*C-14,w*(1+.9*k.on)*hum,k.c,al*1.6*k.on)})}
 g.globalCompositeOperation='source-over';L(-H,H,8,'#d9d6e4',1);cut.forEach((k,c)=>{if(k.on>.01)L((c-1.5)*C+9,(c-.5)*C-9,8+5*k.on,mix(k.c,'#fff4e6',.45*A.GLOW),k.on)});g.globalAlpha=1;g.lineCap='butt'}
const glow=(l,t,to,c)=>{for(const i of l>3?[0,1,2]:[COLS[l]])Object.assign(cut[i],{on:1,to:Math.max(to,t+.08),c:c||CSS[l]})};
const earn=(n,p,f)=>{won.push({name:n,p,f})},go=(f,t)=>{fly.push({t,z0:0,...f});if(!f.foot){f=fly[fly.length-1];name=f.low?'Flip out':nameOf(f);said=t;f.p=POINTS[name]||0;if(f.out)name+=' out';earn(name,f.p,f)}};
/* off the blade when it is over: flipped out of it */
/* without a name or points: every hold that ended gave a "Flip out", whatever came next */function release(l,t,quiet){const q=sit[l];if(!q)return;delete sit[l];if(!quiet&&A.SEEN)go({l,foot:q.foot,two:!q.foot,kick:l===2||l===1,nollie:l===3,side:true,roll:true,s:q.s,k:.85,low:true},t)}
/* a run in the air */
let air=null;
const flipsAt=t=>cl(Math.ceil(air.F*(t-air.t)/Math.max(.01,air.to-air.t)),1,air.F),runName=c=>{const b=(air.nollie?'nollie ':'')+(air.kick?'kickflip':'heelflip'),w=c<6?TIMES[c]:c+'x ';return w?w+b:b[0].toUpperCase()+b.slice(1)};
function float(n,t,z0,s){const up=n.l.find(x=>x%2),side=n.l.find(x=>!(x%2));air={l:side===undefined?up:side,foot:side===undefined||up===undefined?null:up,t,to:n.t+n.len,F:Math.max(1,Math.round((n.t+n.len-t)/TURN)),kick:side!==0,nollie:false,z0,s};said=t}
/* a held run is a rail since 2 January: "what about FAST repetitive riffs?", the thumb stays down and leans. Until then it flipped for as long as it was held */const long_=()=>false;
function land(t,paid){if(!air)return;if(paid){name=runName(air.F);said=t;earn(name,FLOAT.PAY*air.F)}go({l:air.l,foot:true,nollie:air.nollie,s:air.s,k:.8},t);if(air.foot!==null)go({l:air.foot,foot:true,nollie:air.nollie,s:air.s,k:.8},t);air=null}
function drawAir(t){const a=t-air.t,r=Math.min(FLOAT.UP,(air.to-air.t)/3),up=st(a/r)*st((air.to-t)/r),z=air.z0*(1-st(a/r)),p=cl(a/(air.to-air.t),0,1),way=air.kick?1:-1,k=cut[COLS[air.l]];k.on=Math.max(k.on,.6);k.to=t;k.c=CSS[air.l];if(air.foot!==null)solid(mid(air.foot)+Math.sin(t*97)*2,8,0,air.foot,air.s*.92,0,0,air.nollie?.16:-.16);
 solid(mid(air.l),20+FLOAT.HIGH*up+Math.sin(t*9)*7*up,z,air.l,air.s*(1+.12*up),way*TAU*air.F*p,Math.sin(t*5)*.14*up,(air.nollie?-1:1)*.25*(1-up)*(a<r?1:0));name=runName(flipsAt(t))}
/* something is held: which grind */
function hold(n,t){const two=n.l.length>1,g=two?'Boardslide':grindOf(n.l[0]);lean=n.l.includes(0)?-1:1;if(!line)paid=0;grind=g;hopT=t;name=g;said=t}
let paid=0;
const api={cv,/* a flip, as lines.js spelled it. out: it is the end of a row that was ground */
 flip(w,t,out){paid=0;won.push({name:w.name+(out?' out':''),base:w.name,ghost:w.ghost,p:w.p,f:{two:true,kick:w.kick,nollie:w.nollie,half:w.half,spin:w.spin,size:w.size}})},
 /* leaning on a held note, without letting go of it ("vibrato?"): the other arrow says which grind it is for as long as it is down; l less than 0: none */
 rock(l,b,t){const g=b<0?(l.length>1?'Boardslide':grindOf(l[0])):l.length>1?(b===1?'Feeble':'Nosegrind'):grindOf(l[0],b);if(g===grind)return false;grind=g;hopT=t;name=g;said=t;return b>=0&&g},
 /* the rail of a quick row, where there is no hold on the road to grind on */rail(t){return line&&t<line.to?line.l:-1},get hop(){return hopT},get lean(){return lean},/* what the grind that is going on has paid */pay(v){paid+=v;return paid},get paid(){return paid},get live(){return air?name:''},/* the run in the air, for the board beside the road */run(t){return air&&{name,at:t-air.t,left:air.to-t,turns:air.F*cl((t-air.t)/(air.to-air.t),0,1),kick:air.kick,nollie:air.nollie}},
 /* a note of a run going by, and a run that is taken up again */
 hop(l,t){for(const x of l)if(sit[x])sit[x].hop=t},back(n,t){if(long_(n,t)&&n.l[0]<4){float(n,t,-60,2);return}for(const x of n.l)if(x<4)sit[x]={t,to:n.t+n.len,hop:-9,z0:-90,s:2,foot:n.l.length>1&&x%2===1};if(n.l[0]<4){hold(n,t)}else glow(4,t,n.t+n.len)},get name(){return name},get said(){return said},/* the tricks since the last time it was asked, and the grind that is going on */
 take(){const w=won;won=[];return w},get grind(){return Object.keys(sit).length||line?grind:''},get sitting(){return Object.keys(sit).map(Number)},
 reset(){line=null;hopT=-9;air=null;won=[];grind='';fly=[];sit={};cut.forEach(k=>{k.on=0;k.to=-9});name='';said=-9},
 size(w,h,q,s){u=s;cw=Math.round(W*1.7*u);ch=Math.round(760*u);cv.width=cw*q;cv.height=ch*q;cv.style.setProperty('width',cw+'px','important');cv.style.setProperty('height',ch+'px','important');cv.style.top=h-ch+'px';g.setTransform(q,0,0,q,0,0);return cw},
 /* n: the note that was hit, T: how tall its block is on the road, gap: until the next one, cutFor: how long the block takes to go through */
 /* w: the flip that it is (lines.js), or nothing; row: whether others with two arrows are right behind it */strike(n,t,T,gap,cutFor,w,row,room=1){const l=n.l,two=l.length>1,s=cl(T/64,1.75,2.1),z0=n.hide?-30:-T/2,k=cl(gap*1.5/A.AIR,.55,1);if(l[0]>3){if(air)land(t,t>air.to-.12);glow(4,t,t+cutFor);won.push({name:'',p:POINTS.Pop});for(const q in sit)if(!n.keep)release(+q,t);return}
  if(air)land(t,t>air.to-.12);
  l.forEach(x=>glow(x,t,t+cutFor));
  /* what stays on the blade: a hold, every note of a fast run, and the way a tree holds */
  const stay=x=>n.len?n.t+n.len:n.rail&&n.rail.l===x?n.rail.to+.1:0;
  for(const q of Object.keys(sit).map(Number))if(!l.includes(q)||!stay(q)&&n.anchor!==q)release(q,t);
  const up=l.find(x=>x%2),nollie=false,out=[];
  for(const x of l){const to=stay(x);if(to){const q=sit[x];if(q){q.to=to;q.hop=t}else{sit[x]={t,to,hop:-9,z0,s,foot:two&&x===up&&!!n.len}}}else if(sit[x])release(x,t);else out.push(x)}
  /* ONE RULE FOR EVERY NOTE (Beatrice, 1 January: "make the tricks more consistent", and to the table of it "looks great"). What a note is says what the trick is, and the multiplier how big it is: an arrow by itself is a carve; two with right in them a kickflip, varial kickflip, hardflip or tre flip at 1x to 4x; two with left a heelflip, varial heelflip, inward heelflip or laser flip; what is held is a grind. No nollies, no flicks out of a pop, no half turns from the next note any more: those made the same arrow three different tricks.
     Then "the board flip speeds are too fast to look good", and of three ways out "lets do number 1": two arrows that are followed by others sooner than ROOM are a grind, switched with each of them, and the last of the row flips out of it.
     Since 2 January which flip it is comes from lines.js: the notes and the presses between them spell it, and speed pays for it; every ten in a row is no flip any more. An arrow by itself that flicks nothing only leans the board, without a name: "how often do what tricks repeat in rsk", too often. */
  if(n.len){line=null;hold(n,t)}
  else if(two){const rail=n.anchor!==undefined?n.anchor:n.rail?n.rail.l:up!==undefined?up:l[0],b=l.find(x=>x!==rail),was=!!line;if(row){if(!was)paid=0;line={l:rail,to:t+room+.08};grind=grindOf(rail,b);hopT=t;name=grind;said=t;won.push({name:grind,p:SWITCH,grind:true});return false}
   line=null;grind=grindOf(rail,b);if(w)api.flip(w,t,was);return}
  else if(out.length){if(w){line=null;api.flip(w,t);return}
   won.push({name:'',p:POINTS.Carve,carve:true})}},
 /* a hold that was let go, or a note missed: nothing to ride on */
 drop(l){line=null;if(l.length){air=null}for(const x of l)delete sit[x]},
 draw(t,dt,lit,fx){if(line&&t>line.to)line=null;g.clearRect(0,0,cw,ch);for(const q in sit)if(t>sit[q].to)release(+q,t);for(const q in sit){const k=cut[COLS[q]];k.on=Math.max(k.on,.62+.1*Math.sin(t*90));k.to=t;k.c=CSS[q]}
  cut.forEach((k,i)=>{if(t>k.to)k.on*=Math.exp(-dt*13);else k.on=Math.max(.72,k.on-dt*2);if(k.on<.2&&lit[i]>.05){k.on=.2;k.c='#d9d6e4'}});if(air&&t>air.to)land(t,true);blade(t);if(!fx)return;if(air)drawAir(t);
  
  for(const q in sit){const S=sit[q],l=+q,a=t-S.t,s=S.s*.92;if(a<.13){const e=a/.13;solid(mid(l),20*e+70*4*e*(1-e),S.z0*(1-e),l,s,0,0,.3*(1-e));continue}
   const h=(t-S.hop)/.11,j=h>=0&&h<1?4*h*(1-h):0,r=1-j,y=S.foot?8:20+Math.abs(Math.sin(pose[0]))*30*s,end=pose[2]*(l===1?1:l===3?1:0)*24*s;solid(mid(l)+Math.sin(t*97)*3.5*r,y+62*j+Math.sin(t*131)*3*r,end,l,s,S.foot?0:.1*Math.sin(t*23)*r,S.foot?0:pose[1]*(l===0?-1:1)+.05*Math.sin(t*31)*r+.16*j,S.foot?-.16:pose[0]+.04*Math.sin(t*41)*r+.25*j)}
  fly=fly.filter(f=>{const a=t-f.t,sl=f.low?0:f.foot?A.SLAP*1.5:A.SLAP*Math.max(.6,f.k),D=(f.foot?.3:A.AIR-.1)*f.k+(f.more||0),p=cl((a-sl)/D,0,1),e=st((p-.04)/.74),top=(f.foot?A.FOOT:f.two?A.HIGH:f.side?A.SHUV:A.POP)*(f.low?.7:.55+.45*f.k),y=p<1?top*Math.pow(4*p*(1-p),.8):0,z=f.z0+(45-f.z0)*p;/* it is gone as it lands, so that it does not lie on the lights under the line */if(p>=1||a<-.5)return false;g.globalAlpha=cl((1-p)/.24,0,1);
   const way=f.kick||!f.two&&f.l===2?1:-1,turn=way*TAU*e,tilt=(f.nollie?-1:1)*A.TILT*(f.low?0:a<sl?st(a/sl):1-st(p/.42)),yaw=(f.two?(f.spin?turn:0):f.side&&!f.foot?-turn:0)+(f.half?-f.half*Math.PI*st((t-f.ht)/f.hd):0);solid(mid(f.l),y+Math.abs(Math.sin(tilt))*28*f.s,z,f.l,f.s*(1+.1*y/A.HIGH),f.two?turn:0,yaw,tilt);g.globalAlpha=1;return true})}};
return api}
