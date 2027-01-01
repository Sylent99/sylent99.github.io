/*
 * Manca: what happens when a note is hit in a song: the line is a blade of light, the blocks are cut away on it, and their arrows jump it, each doing a trick.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by highway.js, which draws the road; this is drawn over it, standing up out of it.
 *
 * Every rule here is Beatrice's, 1 January 2027 (docs/ROADMAP.md 1.80 has all of her words):
 * THE ARROW IS THE BOARD. Its flat end is the tail, its point the nose: "ollie should be based on the flat part not pointy part and vice versa". An ollie slaps the flat end down, a nollie the point.
 * A CHORD IS TWO FEET: "the down one bobs down then the yellow one does the trick". Up or down pops (down off the tail, up off the nose), left or right does the flip: right a kickflip, left a heelflip.
 * BY ITSELF a down is an ollie, an up a nollie, a left or right a shove-it.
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
export const FLOAT={FLIPS:8,HIGH:105,UP:.14,PAY:50},TIMES=['','','Double ','Triple ','Quadruple ','Quintuple '];
export const POINTS={Pop:25,Ollie:50,Nollie:75,'Shove-it':100,'Front shove-it':100,Kickflip:200,Heelflip:200,'Nollie kickflip':250,'Nollie heelflip':250,'Varial kickflip':300,'Varial heelflip':300,Hardflip:400,'Inward heelflip':400,'Nollie varial kickflip':350,'Nollie varial heelflip':350,'Nollie hardflip':450,'Nollie inward heelflip':450,'Tre flip':500,'Laser flip':600,'Nollie tre flip':600,'Nollie laser flip':700,'Flip out':150};
/* name: [points a second, its point up (+) or down (-), turned out, which end is on the blade (1 the flat one, -1 the point)] */
/* FLIPS IN A SINGLE-NOTE RIFF (Beatrice, 1 January, about Rapp Snitch Knishes: "I feel like this song should have tre flips"). Nothing is held there, so the tree can't pick them: the order of the notes does, as feet would.
 * pop, flick: a side right after a down or up (FLICK seconds) is a flip: right a kickflip, left a heelflip, nollie after an up.
 * shove, pop, flick: if the side before that pop was the same one (SAME seconds) it is the big one, a tre flip or laser flip; but not sooner than BIG after the last */
export const RIFF={FLICK:.2,SAME:.45,BIG:.9};
export const GRINDS={'50-50':[100,.06,0,0],'5-0':[200,.42,0,0],Smith:[300,-.3,.3,0],Nosegrind:[200,-.42,0,0],Crooked:[300,-.3,-.38,0],Tailslide:[200,.14,0,1],Noseslide:[200,-.14,0,-1]};
export const grindOf=l=>{const up=l.find(x=>x%2),side=l.find(x=>!(x%2));return side===undefined?(up===1?'Tailslide':'Noseslide'):up===undefined?'50-50':up===1?(side===2?'5-0':'Smith'):side===2?'Nosegrind':'Crooked'};
export const SHAPE=[[32,0],[2,-32],[2,-15],[-28,-15],[-28,15],[2,15],[2,32]];   /* pointing right */
const R=[Math.PI,-Math.PI/2,0,Math.PI/2],COLS=[0,1,2,1],TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),st=x=>{x=cl(x,0,1);return x*x*(3-2*x)},rgb=c=>c[0]==='#'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):c.match(/\d+/g).map(Number),mix=(a,b,f)=>{const A=rgb(a),B=rgb(b);f=cl(f,0,1);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*f)).join()+')'};
export const nameOf=f=>{const n=f.two?(f.spin?(f.kick?'tre flip':'laser flip'):f.half?(f.kick?(f.half<0?'varial kickflip':'hardflip'):(f.half<0?'inward heelflip':'varial heelflip')):f.kick?'kickflip':'heelflip'):f.side?(f.l===0?'shove-it':'front shove-it'):f.nollie?'':'ollie',s=f.nollie?(n?'nollie '+n:'nollie'):n;return s[0].toUpperCase()+s.slice(1)};

export default function makeArrows({K,CSS,box,after}){const A=ARROWS,W=K.WIDE,C=W/3,TH=K.TILT*Math.PI/180,sT=Math.sin(TH),cT=Math.cos(TH),cv=document.createElement('canvas'),g=cv.getContext('2d');cv.style.cssText='position:absolute;z-index:-1';after.after(cv);
let last=null,pop=null,bigAt=-9,u=1,cw=0,ch=0,won=[],grind='',pose=[0,0,0],fly=[],sit={},cut=[0,0,0].map(()=>({on:0,to:-9,c:'#ffffff'})),name='',said=-9;
/* x: across the road from its middle, y: how high over it, z: toward you from the line. The same lean and eye as the road's own (CSS) */
const pr=([x,y,z])=>{const d=K.EYE/(K.EYE-(y*cT+z*sT));return [cw/2+x*u*d,ch-(K.HIGH-K.LINE)*u+(z*cT-y*sT)*u*d]},deep=([x,y,z])=>y*cT+z*sT,see=n=>n[1]*cT+n[2]*sT;
const path=p=>{g.beginPath();p.map(pr).forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath()},face=(p,c)=>{g.fillStyle=c;path(p);g.fill();g.strokeStyle=c;g.lineWidth=.7;g.stroke()},mid=l=>(COLS[l]-1)*C;
/* a solid arrow: black on top, light underneath, with an edge. roll about its own shaft, tilt its point up (+) or down (-), yaw round */
function solid(x,y,z,l,s,roll,yaw,tilt){if(!A.SEEN)return;const cy=Math.cos(R[l]+yaw),sy=Math.sin(R[l]+yaw),cr=Math.cos(roll),sr=Math.sin(roll),ct=Math.cos(tilt),sn=Math.sin(tilt),h=7,P=SHAPE,tn=(a,k,b)=>{const Y=k*cr-b*sr,Z=k*sr+b*cr,x1=a*ct-Y*sn;return [x1*cy+Z*sy,a*sn+Y*ct,-x1*sy+Z*cy]},at=(a,k,b)=>{const q=tn(a*s,k*s,b*s);return [q[0]+x,q[1]+y+h*s,q[2]+z]},top=P.map(([a,b])=>at(a,h,b)),bot=P.map(([a,b])=>at(a,-h,b));
 g.lineJoin='round';g.strokeStyle='#f6ecce';g.lineWidth=A.RIM*2*u;for(const f of [top,bot]){path(f);g.stroke()}for(let i=0;i<P.length;i++){const j=(i+1)%P.length;path([top[i],top[j],bot[j],bot[i]]);g.stroke()}
 P.map((p,i)=>{const q=P[(i+1)%P.length],w=Math.hypot(q[0]-p[0],q[1]-p[1]);return [i,(i+1)%P.length,tn(-(q[1]-p[1])/w,0,(q[0]-p[0])/w)]}).filter(e=>see(e[2])>0).sort((a,b)=>deep(top[a[0]])-deep(top[b[0]])).forEach(([i,j,n])=>face([top[i],top[j],bot[j],bot[i]],mix('#8f8468','#e9dcc0',n[1]*.6+n[2]*.6+.1)));
 const n=tn(0,1,0);if(see(n)>0)face(top,mix('#0c0c12','#2a2a36',1-n[1]));else face(bot,mix('#f6ecce','#b9ad8e',1+n[1]))}
/* THE METER beside the road (Beatrice, 1 January: "Have the meter less busy on the left / Just more like notes per minute scale with a multiplier idk use the right side of the GPS gauge cluster, flip it, and yeah"). The column beside the GPS box of her cars (vehicle/cars.js), the way round it is there: the multiplier where the speed was, one scale of bars for the notes a minute, and their number in the window of the gear ("Swap npm with the multiplier and unmirrpr it") */
/* It lies on the ground at the right of the road with the road's own lean ("switch the bar on the left to the right side and angle it with the highwat"), and its top window, the multiplier, is hinged up to face the player ("top one but angle the multiplier upward"). S: how big, X: how far from the road, UP: how far over the line, HINGE: where it folds, RISE: how far up it is folded, in degrees (the road's TILT is flat to the screen) */
const GAUGE={S:2.75,X:34,UP:10,HINGE:50,RISE:38},sheet=()=>{const c=document.createElement('canvas');c.style.cssText='position:absolute;z-index:-1;display:none';box.append(c);return c},dial=sheet(),flap=sheet(),dg=dial.getContext('2d'),fg=flap.getContext('2d');let fill=0,mult=1,shownAt=-9,shownN=0;
function seat(w,h,q){const G=GAUGE,s=G.S*u,line=h-(K.HIGH-K.LINE)*u,x=w/2+(W/2+G.X)*u,y=line-G.UP*u-205*s,lean='perspective('+K.EYE*u+'px) rotateX('+K.TILT+'deg)',fold=y+G.HINGE*s-line;
 for(const [c,g,a,b,more] of [[dial,dg,G.HINGE,205,''],[flap,fg,0,G.HINGE,' translateY('+fold+'px) rotateX('+-G.RISE+'deg) translateY('+-fold+'px)']]){c.width=Math.ceil(66*s*q);c.height=Math.ceil((b-a)*s*q);c.style.setProperty('width',66*s+'px','important');c.style.setProperty('height',(b-a)*s+'px','important');c.style.left=x+'px';c.style.top=y+a*s+'px';c.style.transformOrigin=(w/2-x)+'px '+(line-y-a*s)+'px';c.style.transform=lean+more;g.setTransform(s*q,0,0,s*q,0,-a*s*q)}}
function meter(t,dt){const q=api.meter;dial.style.display=flap.style.display=q&&api.two?'block':'none';if(!q||!api.two)return;let g=fg;fill+=(q.npm-fill)*(1-Math.exp(-dt*6));mult+=(q.times-mult)*(1-Math.exp(-dt*14));if(t-shownAt>.12||t<shownAt){shownAt=t;shownN=Math.round(fill/10)*10}
 fg.clearRect(0,0,66,GAUGE.HINGE);dg.clearRect(0,GAUGE.HINGE,66,205);
 const shape=(P,c,r=3)=>{g.beginPath();P.forEach((b,i)=>{const a=P[(i+P.length-1)%P.length],n=P[(i+1)%P.length];if(!i)g.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);g.arcTo(b[0],b[1],n[0],n[1],r)});g.closePath();if(c){g.fillStyle=c;g.fill()}},pane=(a,b,c,d)=>{shape([[a,b],[c,b],[c,d],[a,d]],'#a8abb2');shape([[a+2,b+2],[c-2,b+2],[c-2,d-2],[a+2,d-2]],'#050506',2)},say=(w,x,y,z,c)=>{g.fillStyle=c;g.font=z+'px Unitblock,monospace';g.fillText(w,x,y)};
 fg.textAlign=dg.textAlign='center';fg.textBaseline=dg.textBaseline='middle';shape([[0,0],[66,0],[66,49],[0,49]],'#5c5f67',5);
 pane(3,4,63,47);g.save();shape([[5,6],[61,6],[61,45],[5,45]],null,2);g.clip();for(let i=1;i<=4;i++)say(i+'x',33,26.5+(mult-i)*39,32,'#ffd980');g.restore();
 g=dg;{const k=g.createLinearGradient(0,50,0,205);k.addColorStop(0,'#4a4c52');k.addColorStop(1,'#2e3035');shape([[0,50],[66,50],[66,60],[52,176],[52,205],[0,205]],k,3)}
 shape([[3,53],[63,53],[63,62],[49.5,168],[3,168]],'#a8abb2');shape([[5,55],[61,55],[61,62],[47.7,166],[5,166]],'#050506',2);
 for(let i=0;i<11;i++){const y=155.5-i*9.6,r=Math.min(58.5,58.5-(y+3.6-62)/104*13.3),on=fill>(i+.35)*q.most/11,hot=i>8;g.fillStyle=on?(hot?'#f22e1f':'#ffd980'):(hot?'#3a100c':'#26241c');g.fillRect(8,y,r-8,7.2)}
 pane(3,172,49,202);say(shownN,26,182.5,16,'#ebebe0');say('NPM',26,194.5,8,'#a5a598')}
/* the blade: how hard each third of it is cutting, and in what color */
function blade(t){const L=(a,b,w,c,al)=>{const p=pr([a,2,5]),q=pr([b,2,5]);g.globalAlpha=Math.min(1,al);g.strokeStyle=c;g.lineWidth=w*u;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()},hum=.9+.1*Math.sin(t*140),H=W/2;g.lineCap='round';g.globalCompositeOperation='lighter';
 for(let i=0;i<12;i++){const w=14+i*4.2,al=(.055*Math.pow(1-i/12,1.5)+.004)*A.GLOW;L(-H,H,w*.8*hum,'#cfd6ff',al);cut.forEach((k,c)=>{if(k.on>.01)L((c-1.5)*C+14,(c-.5)*C-14,w*(1+.9*k.on)*hum,k.c,al*1.6*k.on)})}
 g.globalCompositeOperation='source-over';L(-H,H,8,'#d9d6e4',1);cut.forEach((k,c)=>{if(k.on>.01)L((c-1.5)*C+9,(c-.5)*C-9,8+5*k.on,mix(k.c,'#fff4e6',.45*A.GLOW),k.on)});g.globalAlpha=1;g.lineCap='butt'}
const glow=(l,t,to,c)=>{for(const i of l>3?[0,1,2]:[COLS[l]])Object.assign(cut[i],{on:1,to:Math.max(to,t+.08),c:c||CSS[l]})};
const earn=(n,p,f)=>{won.push({name:n,p,f})},go=(f,t)=>{fly.push({t,z0:0,...f});if(!f.foot){f=fly[fly.length-1];name=f.low?'Flip out':nameOf(f);said=t;f.p=POINTS[name]||0;earn(name,f.p,f)}};
/* off the blade when it is over: flipped out of it */
function release(l,t,quiet){const q=sit[l];if(!q)return;delete sit[l];if(!quiet)go({l,foot:q.foot,two:!q.foot,kick:l===2||l===1,nollie:l===3,side:true,roll:true,s:q.s,k:.85,low:true},t)}
/* a run in the air */
let air=null;
const flipsAt=t=>cl(Math.ceil(air.F*(t-air.t)/Math.max(.01,air.to-air.t)),1,air.F),runName=c=>{const b=(air.nollie?'nollie ':'')+(air.kick?'kickflip':'heelflip'),w=c<6?TIMES[c]:c+'x ';return w?w+b:b[0].toUpperCase()+b.slice(1)};
function float(n,t,z0,s){const up=n.l.find(x=>x%2),side=n.l.find(x=>!(x%2)),left=n.ticks.filter(k=>k>t-.01).length,len=Math.max(.05,n.t+n.len-t),per=Math.ceil(left/len/FLOAT.FLIPS);air={l:side===undefined?up:side,foot:side===undefined||up===undefined?null:up,t,to:n.t+n.len,F:Math.max(1,Math.round(left/per)),kick:side!==0,nollie:up===3,z0,s};said=t}
function land(t,paid){if(!air)return;if(paid){name=runName(air.F);said=t;earn(name,FLOAT.PAY*air.F)}go({l:air.l,foot:true,nollie:air.nollie,s:air.s,k:.8},t);if(air.foot!==null)go({l:air.foot,foot:true,nollie:air.nollie,s:air.s,k:.8},t);air=null}
function drawAir(t){const a=t-air.t,r=Math.min(FLOAT.UP,(air.to-air.t)/3),up=st(a/r)*st((air.to-t)/r),z=air.z0*(1-st(a/r)),p=cl(a/(air.to-air.t),0,1),way=air.kick?1:-1,k=cut[COLS[air.l]];k.on=Math.max(k.on,.6);k.to=t;k.c=CSS[air.l];if(air.foot!==null)solid(mid(air.foot)+Math.sin(t*97)*2,8,0,air.foot,air.s*.92,0,0,air.nollie?.16:-.16);
 solid(mid(air.l),20+FLOAT.HIGH*up+Math.sin(t*9)*7*up,z,air.l,air.s*(1+.12*up),way*TAU*air.F*p,Math.sin(t*5)*.14*up,(air.nollie?-1:1)*.25*(1-up)*(a<r?1:0));name=runName(flipsAt(t))}
const api={cv,seat,meter:null,two:false,get live(){return air?name:''},/* the run in the air, for the board beside the road */run(t){return air&&{name,at:t-air.t,left:air.to-t,turns:air.F*cl((t-air.t)/(air.to-air.t),0,1),kick:air.kick,nollie:air.nollie}},
 /* a note of a run going by, and a run that is taken up again */
 hop(l,t){for(const x of l)if(sit[x])sit[x].hop=t},back(n,t){if(n.ticks&&n.l[0]<4){float(n,t,-60,2);return}for(const x of n.l)if(x<4)sit[x]={t,to:n.t+n.len,hop:-9,z0:-90,s:2,foot:n.l.length>1&&x%2===1};if(n.l[0]<4){grind=grindOf(n.l);name=grind;said=t}else glow(4,t,n.t+n.len)},get name(){return name},get said(){return said},/* the tricks since the last time it was asked, and the grind that is going on */
 take(){const w=won;won=[];return w},get grind(){return Object.keys(sit).length?grind:''},get sitting(){return Object.keys(sit).map(Number)},
 reset(){last=pop=null;bigAt=-9;air=null;won=[];grind='';fly=[];sit={};cut.forEach(k=>{k.on=0;k.to=-9});name='';said=-9},
 size(w,h,q,s){u=s;cw=Math.round(W*1.7*u);ch=Math.round(760*u);cv.width=cw*q;cv.height=ch*q;cv.style.setProperty('width',cw+'px','important');cv.style.setProperty('height',ch+'px','important');cv.style.top=h-ch+'px';g.setTransform(q,0,0,q,0,0);return cw},
 /* n: the note that was hit, T: how tall its block is on the road, gap: until the next one, cutFor: how long the block takes to go through */
 strike(n,t,T,gap,cutFor){const l=n.l,two=l.length>1,s=cl(T/64,1.75,2.1),z0=n.hide?-30:-T/2,k=cl(gap*1.5/A.AIR,.55,1);if(l[0]>3){if(air)land(t,t>air.to-.12);glow(4,t,t+cutFor);/* where arrows are moves, A is the ollie that the next one is flicked from */if(n.steps)pop=n;name='Pop';said=t;earn(name,POINTS.Pop);for(const q in sit)if(!n.keep)release(+q,t);return}
  if(air)land(t,t>air.to-.12);if(n.ticks){for(const q of Object.keys(sit).map(Number))release(q,t);l.forEach(x=>glow(x,t,n.t+n.len));float(n,t,z0,s);return}
  l.forEach(x=>glow(x,t,t+cutFor));
  /* what stays on the blade: a hold, every note of a fast run, and the way a tree holds */
  const stay=x=>n.len?n.t+n.len:n.rail&&n.rail.l===x?n.rail.to+.1:0;
  for(const q of Object.keys(sit).map(Number))if(!l.includes(q)||!stay(q)&&n.anchor!==q)release(q,t);
  const up=l.find(x=>x%2),nollie=up===3,out=[];
  if(l.some(stay)){const was=grind;grind=grindOf(l);if(grind!==was||!Object.keys(sit).length){name=grind;said=t}}
  for(const x of l){const to=stay(x);if(to){const q=sit[x];if(q){q.to=to;q.hop=t}else{sit[x]={t,to,hop:-9,z0,s,foot:two&&x===up&&!!n.len}}}else if(sit[x])release(x,t);else out.push(x)}
  const big=n.anchor!==undefined&&n.branch;
  if(two)for(const x of out){const other=l.find(q=>q!==x),held=sit[other],trick=held||x!==up;go({l:x,two:trick,foot:!trick,kick:l.includes(2),nollie,side:true,roll:trick,spin:trick&&big?1:0,s,z0,k},t)}
  else if(out.length){const x=out[0];
   /* a down or up right after a flip turns it half way: varial, hard, inward */
   if(x%2){const f=fly.filter(f=>f.two&&f.roll&&!f.spin&&!f.half&&!f.low&&t-f.t<A.LATE+A.AIR*f.k*.35).pop();if(f){f.half=x===1?-1:1;f.ht=t;f.hd=.24;f.more=Math.max(0,t-f.t+.26-A.AIR*f.k);name=nameOf(f);said=t;{const p=POINTS[name]||0;earn(name,p-f.p,f);f.p=p}go({l:x,foot:true,nollie:x===3,s,z0,k},t);return}}
   if(x%2)pop=n;else{const flick=pop&&n.t-pop.t<RIFF.FLICK,big=flick&&last&&last.l[0]===x&&last.t<pop.t&&n.t-last.t<RIFF.SAME&&n.t-bigAt>RIFF.BIG,from=pop;last=n;pop=null;if(big)bigAt=n.t;if(flick){go({l:x,two:true,kick:x===2,nollie:from.l[0]===3,side:true,line:true,spin:big?1:0,s,z0,k},t);return}}
   go({l:x,two:false,nollie:x===3,side:!(x%2),s,z0,k},t)}},
 /* a hold that was let go, or a note missed: nothing to ride on */
 drop(l){if(l.length){air=null}for(const x of l)delete sit[x]},
 draw(t,dt,lit,fx){g.clearRect(0,0,cw,ch);for(const q in sit)if(t>sit[q].to)release(+q,t);for(const q in sit){const k=cut[COLS[q]];k.on=Math.max(k.on,.62+.1*Math.sin(t*90));k.to=t;k.c=CSS[q]}
  cut.forEach((k,i)=>{if(t>k.to)k.on*=Math.exp(-dt*13);else k.on=Math.max(.72,k.on-dt*2);if(k.on<.2&&lit[i]>.05){k.on=.2;k.c='#d9d6e4'}});if(air&&t>air.to)land(t,true);blade(t);if(!fx)return;if(air)drawAir(t);meter(t,dt);
  {const G=GRINDS[grind]||GRINDS['50-50'],k=1-Math.exp(-dt*16);for(let i=0;i<3;i++)pose[i]+=(G[i+1]-pose[i])*k}
  for(const q in sit){const S=sit[q],l=+q,a=t-S.t,s=S.s*.92;if(a<.13){const e=a/.13;solid(mid(l),20*e+70*4*e*(1-e),S.z0*(1-e),l,s,0,0,.3*(1-e));continue}
   const h=(t-S.hop)/.11,j=h>=0&&h<1?4*h*(1-h):0,r=1-j,y=S.foot?8:20+Math.abs(Math.sin(pose[0]))*30*s,end=pose[2]*(l===1?1:l===3?1:0)*24*s;solid(mid(l)+Math.sin(t*97)*3.5*r,y+62*j+Math.sin(t*131)*3*r,end,l,s,S.foot?0:.1*Math.sin(t*23)*r,S.foot?0:pose[1]*(l===0?-1:1)+.05*Math.sin(t*31)*r+.16*j,S.foot?-.16:pose[0]+.04*Math.sin(t*41)*r+.25*j)}
  fly=fly.filter(f=>{const a=t-f.t,sl=f.low?0:f.foot?A.SLAP*1.5:A.SLAP*Math.max(.6,f.k),D=(f.foot?.3:A.AIR-.1)*f.k+(f.more||0),p=cl((a-sl)/D,0,1),e=st((p-.04)/.74),top=(f.foot?A.FOOT:f.two?A.HIGH:f.side?A.SHUV:A.POP)*(f.low?.7:.55+.45*f.k),y=p<1?top*Math.pow(4*p*(1-p),.8):0,z=f.z0+(45-f.z0)*p;/* it is gone as it lands, so that it does not lie on the lights under the line */if(p>=1||a<-.5)return false;g.globalAlpha=cl((1-p)/.24,0,1);
   const way=f.kick||!f.two&&f.l===2?1:-1,turn=way*TAU*e,tilt=(f.nollie?-1:1)*A.TILT*(f.low?0:a<sl?st(a/sl):1-st(p/.42)),yaw=(f.two?(f.spin?turn:0):f.side&&!f.foot?-turn:0)+(f.half?-f.half*Math.PI*st((t-f.ht)/f.hd):0);solid(mid(f.l),y+Math.abs(Math.sin(tilt))*28*f.s,z,f.l,f.s*(1+.1*y/A.HIGH),f.two?turn:0,yaw,tilt);g.globalAlpha=1;return true})}};
return api}
