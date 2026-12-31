/* TYRES (Beatrice, 31 Dec: "we haven't simulated tire size, compound softness, etc"). One rule for anything that rolls: how much rubber touches the floor, for the weight on it, decides the grip.
   hard: Shore A, the number printed on skate wheels (20 a drag tyre, 55 a hobby tyre, 95 hard plastic); d, w: size and width in mm; F: the weight on it in newtons.
   patch: a soft round thing pressed on a flat floor (Hertz, for a roller), with rubber's stiffness from its hardness (Gent). Bigger, wider, softer: more floor touched. More weight: more floor too, but not in step, so grip per
   kilo falls, and a hard flat-spotted street wheel under a person slides where a soft cruiser wheel holds.
   PLASTIC: past FROM it stops being rubber: too stiff to press into the floor and hold on, so by TO this much of the grip is gone (Beatrice: "if they're hard plastic, then we don't need A to drift").
   mu: grip against the reference tyre. peak: the slip angle it lets go at (soft and tall squirm further first). shape: how much is left once it slides (soft lets go with a snap, hard keeps nearly all, which is why drift
   cars run plastic). kin: what a spinning one still pulls. roll: how much it drags rolling. drive: a small wheel pulls harder */
const TYRE={REF:{hard:55,d:24,w:8,F:.55},POW:.25,PLASTIC:.3,FROM:82,TO:95,PEAK:Math.sqrt(3)/14,
 E(h){h=Math.min(98,Math.max(10,h));return .0981*(56+7.62336*h)/(.137505*(254-2.54*h))*1e6},
 patch(t,F){return 2*Math.sqrt(4*F*(t.d/2000)*(t.w/1000)/(Math.PI*this.E(t.hard)))},
 mu(t,F){const r=this.REF;F=Math.max(F,r.F*.05);return Math.pow(this.patch(t,F)/F/(this.patch(r,r.F)/r.F),this.POW)*(1-this.PLASTIC*ss((t.hard-this.FROM)/(this.TO-this.FROM)))},
 of(t,swing){const r=this.REF,e=this.E(t.hard)/this.E(r.hard),W=t.w/r.w,S=t.d/r.d,shape=1.5-(t.hard-55)*.0055,peak=this.PEAK*(swing?this.GIVE:1)*Math.pow(e,-.12)*Math.pow(W,-.25)*Math.pow(S,.25);
  return {shape,stiff:Math.tan(Math.PI/2/shape)/peak,kin:.92+(t.hard-55)*.001,roll:Math.pow(e,-.3)/S,drive:1/S,flex:Math.pow(e,-.1)*Math.pow(S,.5)}},
 /* THE SIDEWALL BENDS (Beatrice, 31 Dec: "it shouldn't be a lock / it's more like / how the camera works, study that / It swings, settles, etc"). The camera hangs on a rope that gives; a car hangs on its tyres' sidewalls, which give too.
    The patch on the floor and the wheel are not the same thing: the wall between them has to bend before the tyre holds, and unbend before it stops, so the push comes late, the car swings past straight, comes back and settles.
    FLEX: how far, in metres at full size, a wheel rolls while its wall bends most of the way: more for a soft or a tall tyre. CREEP: how it unbends standing nearly still, m/s. GIVE: how much further it slips before it holds its most.
    ROCK: how loosely the body rocks on its springs (1 is no rocking), about the camera's. BRAKE: how much of the old hidden brake on the car's turning is left at speed: all of it, or a flick on plastic becomes a spin */
 FLEX:4.5,CREEP:6,BRAKE:1,LOWB:.25,ROCK:.35,GIVE:1.7,
 bend(w,a,b,tq,dt){w.bb=w.bb||0;return w.bb+=(b-w.bb)*Math.min(1,(Math.abs(a)+(w.ex||0)+this.CREEP)*dt/(this.FLEX*tq.flex))},
 /* A SPINNING TYRE pushes only against the way it slips (Beatrice: "forward it has no grip but sideways it has all the grip and the back doesn't kick out right"). While it rolls, pull and side hold share one limit. Ask for more than is left and it
    starts to spin: ex is how much faster its tread goes than the floor, m/s, and it grows by the pull the floor does not take. The faster it spins the more of its grip points forwards and the less sideways, so the back steps out as
    far as the gas says; ease off, the spin runs down, and it holds again. MASS: what the wheel, axle and motor weigh at the tread; TOP: the most it can spin past the floor at full gas */
 MASS:70,TOP:30,
 /* DONUTS AND J-TURNS (Beatrice: "now allow me to do donuts and j turns"). Below SLOW, m/s, the front wheels stay where the stick puts them, even far into a slide, so they scrub, hold the speed down and the back walks round; by QUICK they are held
    to what a tyre can use, as in a drift. ROUND, SIDE: turning at least this fast (rad/s) and going at least this much sideways, gas from reverse is first gear. LOCK: how much further the front wheels turn when slow or backing up */
 SLOW:7,QUICK:12,ROUND:.5,SIDE:.35,LOCK:1.3,
 slip(c,w,i,drive,lim,a,b,hold,bite,tq,gas,br,dt){const s=c.s,I=c.in,L=lim*bite,roll=-lim*(w.f&&s.bite?lerp(Math.sin(hold),Math.sin(cl(hold,-Math.PI/2,Math.PI/2)),s.bite):Math.sin(hold));
  const D0=w.want||0,on=gas>.03&&Math.abs(D0)>1&&!c.smoke&&!(I.hand&&!w.f)&&!(br>.1);if(!on){w.ex=0;w.spinning=false;w.om=a/s.r;return [D0,roll]}
  const o=Math.sign(D0),left=Math.sqrt(Math.max(0,L*L-roll*roll*bite*bite));let ex=w.ex||0;
  if(ex<=0&&Math.abs(D0)<=left){w.spinning=false;w.om=a/s.r;return [D0,roll]}
  const F=lim*tq.kin,h=Math.hypot(ex,b)+.25,Fx=F*bite*Math.min(1,(ex+.25)/h),Fy=-F*b/h,top=this.TOP*Math.max(.15,gas);
  ex+=(Math.abs(D0)*(1-ex/top)-Fx)/this.MASS*dt;w.ex=Math.max(0,ex);w.spinning=w.ex>0;w.om=a/s.r+o*w.ex/s.r;if(w.spinning)c.spinning=true;return [o*Fx,Fy]}};
