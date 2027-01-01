/*
 * Manca: skating to a song. The chart lies over the sandbox, its notes are on the face buttons, and the notes are the tricks.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE). The pop, the landing and the trick names' rules it leans on are in game/physics/controls.js, which is not: see that file.
 *
 * Beatrice, 1 January 2027: "I thought of the most cancerous game ever / Imagine that highway as an overlay while still skating around with ls to move, and y to grind etc",
 * "Maybe tricks can be blendable / Maybe you can do a kickflip and then a treflip, / And it equals a 360 double flip".
 *
 * BLENDING. A trick is two numbers, turns of the flip and half turns of the spin, and every note adds to them. FEET ON THE BOARD, A POP; FEET OFF, A SPIN ("oh so you were saying they act like they've already been popped in the air / Yes that's perfect"):
 *   B (right) a kickflip, X (left) a heelflip, always. A (down) on the ground an ollie, in the air 180 backside. Y (up) on the ground a nollie, in the air 180 frontside. B or X on the ground pops off the tail by itself.
 *   The other way round does not cancel: the board whips back, and the name says so ("Kickflip to heelflip").
 * THE JUMPS ARE PLANNED. The whole chart is known, so a pop is exactly as high as it has to be for the notes that belong to it, and comes down before the one after (plan). Repeats of the same note on the ground are a pump, or the wheels would never touch it.
 * SIZE. Three notes to a jump, three flips and a 540 at most (the first try made "540 quadruple flip" of an ordinary riff). Solos are where it may get bigger: not made yet.
 * HOLDS are a manual: there is nothing to grind in the sandbox yet (HOST in skate.js has no LINES).
 */
export const BLEND={SPAN:.8,GAP:.42,MOST:3,TURN:.4,AIR:[.42,1.3],PUMPS:4,REST:.4,PUMP:.45,FAST:5,FLIPS:3,SPINS:3,LATE:.13};
const LEFT=0,DOWN=1,RIGHT=2,UP=3,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),W=['','','double ','triple ','quadruple ','quintuple '],cap=s=>s[0].toUpperCase()+s.slice(1);

/* f: flips (+ kick, - heel), p: half turns (+ backside, - frontside) */
export function nameOf(f,p){const n=Math.abs(f),q=Math.abs(p),d=q*180,w=W[Math.min(n,5)],k=f>0?'kickflip':'heelflip';if(!n)return !q?'ollie':(p<0?'frontside ':'')+(q>1?d+' ':'')+'pop shove-it';if(!q)return w+k;
 if(f>0&&p>0)return q===1?'varial '+w+k:n===1?(q===2?'tre flip':d+' flip'):d+' '+w+'flip';if(f>0)return (q>1?d+' ':'')+(n===1?'hardflip':'hard '+w+k);
 if(p<0)return q===1?'varial '+w+k:(q>2?d+' ':'')+(n===1?'laser flip':'laser '+w+k);return (q>1?d+' ':'')+'inward '+w+k}
/* a trick as the pieces it was made of: a new piece begins where the board turns back */
export function say(parts,nollie){const s=parts.map(a=>nameOf(a[0],a[1])).join(' to ');return nollie?(s==='ollie'?'Nollie':'Nollie '+s):cap(s)}
export function blend(parts,f,p){let a=parts[parts.length-1];if(a[0]*f<0||a[1]*p<0){a=[0,0];parts.push(a)}a[0]+=f;a[1]+=p;return parts}

/* which notes pop, which add to the one before, which are only a pump; land: when the wheels should be down again */
export function plan(N){const B=BLEND;let pumps=0,was=-9,down=-9;for(let i=0;i<N.length;){const n=N[i];if(n.len>.2){n.does='hold';pumps=0;was=n.t;i++;continue}if(n.run){n.does='pump';was=n.t;i++;continue}
  /* time on the wheels after every trick, or fast metal never touches the ground and cannot be steered */
  if(n.t<down+B.REST||n.again&&pumps<B.PUMPS&&n.t-was<1){n.does='pump';pumps++;was=n.t;i++;continue}
  let j=i;while(N[j+1]&&N[j+1].t-n.t<=B.SPAN&&N[j+1].t-N[j].t<=B.GAP&&!(N[j+1].len>.2)&&j-i+1<B.MOST)j++;const z=N[j],m=N[j+1];let land=z.t+B.TURN;if(m&&m.t<land+.05)land=Math.max(z.t+.2,m.t-.05);
  for(let k=i;k<=j;k++){N[k].does=k===i?'pop':'add';N[k].land=land}pumps=0;was=z.t;down=land;i=j+1}return N}

export default function makeBlend({SKATE,PAD}){const G=SKATE.G,S=G.S,F=G.FEEL;let cur=null,held=null,late=null;
/* how fast to leave the ground to be back on it T seconds later: gravity lets go near the top (ride.js) */
const upFor=T=>{const g=F.grav,lo=g*(1-F.hang*.6),t=T/2,a=1.1/lo;return t<a?t*lo:1.1+(t-a)*g};
function add(f,p){const tr=S.trick,A=cur.parts,sumF=A.reduce((s,a)=>s+a[0],0),sumP=A.reduce((s,a)=>s+a[1],0);if(f&&Math.abs(sumF+f)>BLEND.FLIPS)f=0;if(p&&Math.abs(sumP+p)>BLEND.SPINS)p=0;if(!f&&!p)return;
 const left=Math.max(.12,cur.down-S.t-.05),f0=tr.flip?tr.flip*(tr.fFrom?G.spinCurve(cl((S.tt-tr.ft0)/tr.fd,0,1),tr.fFrom):G.flipEase(cl((S.tt-tr.ft0)/tr.fd,0,1))):0,p0=tr.spin?tr.spin*(tr.flip||tr.sFrom?G.spinCurve(cl((S.tt-tr.st0)/tr.sd,0,1),tr.sFrom||0):G.ease(cl((S.tt-tr.st0)/tr.sd,0,1))):0;
 blend(A,f,p);const TF=(sumF+f),TP=(sumP+p)*180*cur.side,t0=Math.max(S.tt,F.rocketT*.75);
 /* the board goes on from where it is now to the new total. A total of nothing (there and back) still has to get back, hence not quite 0 */
 const need=cl(Math.max(Math.abs(TF-f0)*.3,Math.abs(TP-p0)/360*.42),.2,left);
 if(TF||f0){tr.flip=TF||1e-6;tr.fFrom=f0/tr.flip;tr.ft0=t0;tr.fd=need}if(TP||p0){tr.spin=TP||1e-6;tr.sFrom=p0/tr.spin;tr.st0=t0;tr.sd=need}
 tr.t0=Math.min(tr.t0||t0,t0);tr.name=tr.base=say(A,cur.nollie)}
function pop(ways,land,t){const nollie=ways.includes(UP),T=cl(land-t,...BLEND.AIR);S.manual=S.slide=S.revert=null;S.chainBig=S.chainNollie=false;S.air=false;
 G.pop('A',{name:nollie?'Nollie':'Ollie',pop:upFor(T)/F.pop,nollie});S.airT=T;
 cur={tr:S.trick,parts:[[0,0]],nollie,down:S.t+T,side:G.dirMul('XA','spin')*(nollie?-1:1)};S.trick.t0=0}
const flips=w=>(w.includes(RIGHT)?1:0)-(w.includes(LEFT)?1:0),spins=w=>(w.includes(DOWN)?1:0)-(w.includes(UP)?1:0);
function tell(){if(!cur)return;G.say(say(cur.parts,cur.nollie))}
function hit(n,t){if(!SKATE.on)return;const w=n.l,open=w[0]>3;held=n.len>.2?n:null;if(S.air&&(!cur||S.trick!==cur.tr)){if(!S.trick){late={w,n,t};return}cur=null;return}
 if(S.air){if(cur.down-S.t<BLEND.LATE){late={w,n,t};return}/* nearly down: it is the next one's pop */ if(!open)add(flips(w),n.again&&w.length>1?0:spins(w));tell();return}   /* the same chord again is only its flip again, or a riff is a blur */
 if(n.does==='hold')return;
 if(n.does==='pump'){const v=S.vel.length();S.crouch=1;if(v>.3&&v<BLEND.FAST)S.vel.multiplyScalar(1+BLEND.PUMP/v);else if(v<=.3)S.kickTap=S.t;return}
 pop(open?[DOWN]:w,n.land,t);if(!open)add(flips(w),0);tell()}
/* every frame: what is held, and a note that came just before the wheels were down */
function tick(t,now){held=now&&now.len>.2?now:null;if(cur&&(!S.air||S.trick!==cur.tr))cur=null;if(late&&!S.air){const l=late;late=null;if(t-l.t<.3)hit({...l.n,does:l.n.len>.2?'hold':l.n.does==='pop'?'pop':'pump',land:Math.max(l.n.land||0,t+.45)},t)}
 if(S.manual&&S.manual.ours){if(!held&&!S.air)S.manual=null;else{S.manual.bal=.02*Math.sin(t*5);S.manual.bv=0;S.manual.d0=0}}
 if(held&&!S.air&&!S.manual&&S.vel.length()>.2){G.startManual(held.l.includes(UP)?'nose':'manual');S.manual.ours=true}}
/* the skating's own buttons are the song's now; the sticks stay hers */
const input=i=>({...i,A:false,B:false,X:false,Y:false,fA:false,fB:false,fX:false,fY:false,LB:false,RB:false,LT:0,RT:0,V:false,stepBtn:false,rx:i.pad?i.rx:0,ry:i.pad?i.ry:0,...(S.manual&&S.manual.ours?{LT:.6,RT:.6}:{})});
return {hit,tick,plan,start(){cur=held=late=null;SKATE.song=input},stop(){SKATE.song=null;cur=held=late=null},get trick(){return cur&&{parts:cur.parts,name:say(cur.parts,cur.nollie)}}}}
