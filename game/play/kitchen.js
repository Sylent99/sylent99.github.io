/*
 * Manca: the kitchen's challenges. The first level is the house, and this is where it starts.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * Nobody hands them out and nothing keeps score (Beatrice, 30 Dec: not "a kids game with an adult premise"; 28 Dec: no points). Each is a thing you can see in the room, starts because of
 * what you do there, has one plain end, and can be done better.
 *
 * THE RACE. A car waits at a tape line by the island. Pull up in the bay beside it on the little car and stop: it blinks its lamps three times and goes. Three laps round the island. Beat it and
 *   a quicker one is there next time. It drives the same car physics you do; only its nerve (how much of the grip it dares to use) changes.
 * OFF THE FLOOR. Tape on the island, the east counter, the south counter, the west counter. Stand on one and go round all four and back to where you began without touching the floor.
 *   Either way round, starting anywhere. Your best time is kept, and beating it is the next challenge.
 *
 * Lengths are house metres (the Victorian's own), seconds, metres a second.
 */
export const RACE={LAPS:3,
 HOLD:1.0,LOOK:[.16,.2],TURN:2.2,SLOW:.75,EVEN:.8,   /* the driver: how hard a corner it takes at nerve 1 (m/s every second), how far ahead it looks, how hard it steers, how early it brakes, its gas on the way out */
 MID:[1.82,-3.47],
 /* the line it drives: the middle of the way round the island, corner by corner, with how far each corner is rounded */
 ROUTE:[[.72,-5.35,.55],[2.93,-5.35,.55],[2.93,-1.9,.42],[.72,-1.9,.42]],
 LINE:1.45,SLOTS:[-5.22,-5.72],                   /* the start line's x; the rival's bay and yours (z). You face +x */
 STOPPED:.06,NEAR:.17,AIM:28*Math.PI/180,          /* how still, how close and how straight you have to be */
 BLINK:.55,
 RIVALS:[['rust','The rust bucket',.62],['hatch','The hatchback',.74],['taxi','The taxi',.86],['police','The police cruiser',.96]],MORE:.03,
 GONE:4.2};
export const FLOOR={PADS:[['island',1.8,-3.7],['east counter',3.72,-2.35],['south counter',1.25,-.98],['west counter',-.2,-2.35]],R:.24,DOWN:.25};
const TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

/* the route as points every 4 cm */
export function lap(R=RACE.ROUTE,step=.04){const out=[],n=R.length;for(let i=0;i<n;i++){const [x,z,r]=R[i],p=R[(i+n-1)%n],q=R[(i+1)%n],a=[x-p[0],z-p[1]],b=[q[0]-x,q[1]-z],la=Math.hypot(...a),lb=Math.hypot(...b);
  const s=[x-a[0]/la*r,z-a[1]/la*r],e=[x+b[0]/lb*r,z+b[1]/lb*r],m=Math.ceil(r*1.6/step);for(let k=0;k<=m;k++){const t=k/m,u=1-t;out.push([u*u*s[0]+2*u*t*x+t*t*e[0],u*u*s[1]+2*u*t*z+t*t*e[1]])}
  const nx=R[(i+1)%n],f=[nx[0]-b[0]/lb*nx[2],nx[1]-b[1]/lb*nx[2]],L=Math.hypot(f[0]-e[0],f[1]-e[1]),c=Math.floor(L/step);for(let k=1;k<c;k++)out.push([e[0]+(f[0]-e[0])*k/c,e[1]+(f[1]-e[1])*k/c])}return out}

export default function makeKitchen({THREE,scene,me,BODY,CARS,SKATE,MOVER,house,floor,dress,PAD,knock}){
const HX=house.x,HZ=house.z,B=()=>house.baseY,LAYER=2,toy=()=>BODY.k<.13&&BODY.want<.13&&CARS.size&&Math.abs(CARS.size()-.1)<.01;
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('manca-kitchen-'+k));localStorage.setItem('manca-kitchen-'+k,JSON.stringify(v))}catch(_){}return null};

/* ---------------------------------------------------------------- tape on the floor and the counters */
const grp=new THREE.Group();grp.userData.indoor=true;scene.add(grp);
const tape=c=>dress(new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
const WHITE=tape(0xe9e4d6),BLUE=tape(0x1d6a8c),LIT=tape(0xe0a13a);
function strip(x,z,len,wide,turn,mat=WHITE){const m=new THREE.Mesh(new THREE.PlaneGeometry(len,wide).rotateX(-Math.PI/2),mat);m.position.set(HX+x,0,HZ+z);m.rotation.y=turn;m.layers.set(LAYER);grp.add(m);return m}
const lay=(m,feet)=>{m.position.y=floor(m.position.x,m.position.z,B()+feet,.03)+.0015};
let laid=false;const pads=[];
function build(){laid=true;const F=-.3,[z0,z1]=RACE.SLOTS;
 lay(strip(RACE.LINE+.155,(z0+z1)/2,1.02,.03,Math.PI/2),F);                                                     /* the start line */
 for(const z of [z0-.25+.5,z1+.25,z1-.25])lay(strip(RACE.LINE-.03,z,.34,.012,0),F);                               /* the bays */
 for(const [n,x,z] of FLOOR.PADS){const a=.13,g=[[0,-a,2*a+.02,0],[0,a,2*a+.02,0],[-a,0,2*a+.02,Math.PI/2],[a,0,2*a+.02,Math.PI/2]].map(([dx,dz,l,t])=>{const m=strip(x+dx,z+dz,l,.018,t,BLUE);lay(m,.75);return m});pads.push({n,x,z,m:g,on:false})}}
const light=(p,on)=>{if(p.on!==on){p.on=on;for(const m of p.m)m.material=on?LIT:BLUE}};

/* ---------------------------------------------------------------- the few words there are */
const big=document.createElement('div'),clock=document.createElement('div');const css='position:fixed;left:50%;transform:translateX(-50%);text-align:center;font-family:Unitblock,monospace;color:#f4f2ec;text-shadow:0 2px 10px rgba(0,0,0,.75);pointer-events:none;z-index:6;white-space:pre-line;transition:opacity .25s;opacity:0;';
big.style.cssText=css+'top:16%;font-size:30px;line-height:1.3;max-width:90vw';clock.style.cssText=css+'top:4%;font-size:22px';document.body.append(big,clock);
let bigT=0,clockT=0;const say=(t,s=3.5)=>{big.textContent=t;big.style.opacity=1;bigT=s},time=t=>{clockT=0;clock.style.opacity=t?1:0;if(t)clock.textContent=t},sec=t=>t.toFixed(1)+' s';

/* ---------------------------------------------------------------- the race */
const W=lap(),LEN=W.length,D=.1;let race={st:'wait',t:0,n:0},rival=null,mine=null,wins=store('wins')||0;
const at=c=>[c.p.x*D-HX,c.p.z*D-HZ],near=(x,z)=>{let b=0,d=1e9;for(let i=0;i<LEN;i++){const q=(W[i][0]-x)**2+(W[i][1]-z)**2;if(q<d){d=q;b=i}}return b};
const startI=near(RACE.LINE,RACE.ROUTE[0][1]);
const who=()=>{const R=RACE.RIVALS,i=Math.min(wins,R.length-1);return {id:R[i][0],name:R[i][1],nerve:Math.min(1.12,R[i][2]+Math.max(0,wins-R.length+1)*RACE.MORE)}};
const bay=i=>[HX+RACE.LINE-.03,HZ+RACE.SLOTS[i],Math.PI/2,B()-.3];
function park(){const w=who(),[x,z,y,f]=bay(0);if(rival&&(rival.of.id!==w.id||!CARS.list.includes(rival))){if(CARS.list.includes(rival))CARS.drop(rival);rival=null}
 if(!rival)rival=CARS.little(w.id,x,z,y,f);else rival.place(x/D,z/D,y,f/D);rival.locked=true;rival.engine=false;rival.lights=false;rival.nerve=w.nerve;rival.lapI=null;Object.assign(rival.in,{gas:0,brake:1,steer:0,hand:false});rival.asleep=0}
/* it follows the line with the wheel and the pedals, as you would: looks a little ahead, and slows for what it sees coming */
function drive(c,dt){c.asleep=0;const [x,z]=at(c),v=c.v.length()*D,i=near(x,z),f=c.fwd,see=k=>W[(i+Math.round(k/.04))%LEN],[ax,az]=see(RACE.LOOK[0]+v*RACE.LOOK[1]),e=wrap(Math.atan2(ax-x,az-z)-Math.atan2(f.x,f.z));
 let top=9;for(const k of [.15,.35,.6,.9]){const a=see(k-.12),b=see(k),q=see(k+.12),h=Math.abs(wrap(Math.atan2(q[0]-b[0],q[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1])))/.12;if(h>.4)top=Math.min(top,Math.sqrt((RACE.HOLD*c.nerve*c.nerve)/h+2*RACE.SLOW*Math.max(0,k-.2)*c.nerve))}
 const want=Math.min(top,2.35*c.nerve+.1);c.stuck2=v<.12?(c.stuck2||0)+dt:0;if(c.stuck2>1.1){c.back=.55;c.stuck2=0}
 if(c.back>0){c.back-=dt;Object.assign(c.in,{gas:0,brake:1,steer:cl(e*2,-1,1),hand:false});return i}
 Object.assign(c.in,{steer:cl(-e*RACE.TURN,-1,1),gas:v<want?cl((want-v)*4,.15,RACE.EVEN):0,brake:v>want+.08?cl((v-want)*3,0,.8):0,hand:false});return i}
/* how far round, in laps, counted by the angle about the island */
const turn=(c,o)=>{const [x,z]=at(c),a=Math.atan2(z-RACE.MID[1],x-RACE.MID[0]);if(o.a===undefined)o.a=a;o.sum+=wrap(a-o.a);o.a=a;return o.sum/TAU};
function stopRace(){race={st:'wait',t:0,n:0};time('');park()}
function raceTick(dt){race.t+=dt;const c=CARS.on&&CARS.car&&CARS.car.s.mini?CARS.car:null;
 if(!rival||!CARS.list.includes(rival)){rival=null;if(race.st!=='wait')race={st:'wait',t:0,n:0};if(race.t>1||!rival)park();return}
 if(race.st==='wait'){Object.assign(rival.in,{gas:0,brake:1,steer:0});rival.engine=false;if(!c||c===rival||!c.ready)return;
  const [x,z]=at(c),f=c.fwd,ok=Math.abs(x-(RACE.LINE-.03))<RACE.NEAR&&Math.abs(z-RACE.SLOTS[1])<RACE.NEAR&&Math.abs(wrap(Math.atan2(f.x,f.z)-Math.PI/2))<RACE.AIM&&c.v.length()*D<RACE.STOPPED;
  race.hold=ok?(race.hold||0)+dt:0;if(race.hold>.35){race={st:'lights',t:0,n:0,x,z};rival.engine=true;say(who().name+'\nThree laps round the island',2.2);time('')}return}
 if(race.st==='lights'){const k=race.t/RACE.BLINK,n=Math.floor(k);rival.lights=k%1<.5&&n<3;if(n!==race.n){race.n=n;if(n<=3)knock(n===3?620:330,.35,n===3?.25:.09)}
  if(!c||Math.hypot(at(c)[0]-race.x,at(c)[1]-race.z)>.12){rival.lights=false;say('Too soon',1.5);stopRace();return}
  if(n>=3){race={st:'go',t:0,n:0,me:{sum:0},it:{sum:0},car:c};rival.lights=true;PAD.rumble(.5,.6,140)}return}
 if(race.st==='go'){const it=turn(rival,race.it),my=c?turn(c,race.me):0;drive(rival,dt);
  if(!c||c!==race.car){race.off=(race.off||0)+dt;if(race.off>2.5){say('It went on without you',2.5);stopRace()}return}race.off=0;
  if(Math.hypot(at(c)[0]-RACE.MID[0],at(c)[1]-RACE.MID[1])>RACE.GONE){say('It went on without you',2.5);stopRace();return}
  time('Lap '+cl(Math.floor(my)+1,1,RACE.LAPS)+' of '+RACE.LAPS+'   '+sec(race.t));
  if(my>=RACE.LAPS-.0||it>=RACE.LAPS){const won=my>=RACE.LAPS,gap=won?RACE.LAPS-it:RACE.LAPS-my,pace=race.t/RACE.LAPS;race={...race,st:'end',t2:0,won,gap:gap*pace,took:race.t};
   if(won){const b=store('race'),n=wins;store('wins',++wins);if(!b||race.took<b)store('race',race.took);say('You took it by '+sec(race.gap)+(n+1<RACE.RIVALS.length?'\n'+RACE.RIVALS[n+1][1]+' wants a go':'\nIt will be quicker next time'),5);PAD.rumble(.7,.7,350)}
   else say('It beat you by '+sec(race.gap)+'\nLine up again',4)}return}
 if(race.st==='end'){race.t2+=dt;if(race.t2<1.2)drive(rival,dt);else Object.assign(rival.in,{gas:0,brake:rival.v.length()>1?1:0,steer:0});if(race.t2>1.4)time('');if(race.t2>2.4)stopRace()}}

/* ---------------------------------------------------------------- off the floor */
let run=null,best=store('floor');
function feet(){   /* where you are and whether you are standing on something: on foot, or on the board */
 if(CARS.on)return null;if(SKATE&&SKATE.on){const S=SKATE.S,K=.1;return {x:me.x-HX,z:me.z-HZ,y:me.y-B(),down:!S.air}}
 return {x:me.x-HX,z:me.z-HZ,y:me.y-B(),down:!MOVER.F.air&&(!MOVER.F.mv||MOVER.F.mv.k!=='hang'&&MOVER.F.mv.k!=='climb')}}
function floorTick(dt){const f=feet();if(!f||race.st==='go'||race.st==='lights'){if(run){run=null;for(const p of pads)light(p,false);time('')}return}
 const on=f.down&&f.y>.4?pads.findIndex(p=>Math.hypot(f.x-p.x,f.z-p.z)<FLOOR.R):-1;
 if(!run){if(on>=0){run={from:on,seen:new Set([on]),t:0,go:false};light(pads[on],true);knock(300,.18,.06);if(!floorTick.told){floorTick.told=true;say('All four, and back here\nwithout touching the floor',3.5)}}return}
 if(!run.go){if(on===run.from)return;run.go=true}                 /* the clock starts as you leave */
 run.t+=dt;time(sec(run.t)+(best?'   best '+sec(best):''));
 if(f.y<-.1){const n=run.seen.size;if(n>1){say('The floor',1.4);knock(90,.3,.16)}run=null;for(const p of pads)light(p,false);time('');return}
 if(on>=0){if(!run.seen.has(on)){run.seen.add(on);light(pads[on],true);knock(300+run.seen.size*60,.22,.07);PAD.rumble(.2,.3,70)}
  else if(on===run.from){if(run.seen.size===pads.length){const t=run.t,b=best;if(!b||t<b){best=t;store('floor',t)}say(sec(t)+(b?t<b?'\n'+sec(b-t)+' better':'\n'+sec(t-b)+' off your best':'\nAll the way round'),5);knock(640,.35,.3);PAD.rumble(.6,.6,300);run=null;for(const p of pads)light(p,false);clockT=3.5}
   else if(run.seen.size===1){run.t=0;run.go=false}}}}

const api={RACE,FLOOR,W,get race(){return race},get rival(){return rival},get run(){return run},get wins(){return wins},drive,at,
 tick(dt){if(bigT>0){bigT-=dt;if(bigT<=0)big.style.opacity=0}if(clockT>0){clockT-=dt;if(clockT<=0)time('')}
  if(!toy()){if(grp.visible){grp.visible=false;time('');run=null;rival=null;race={st:'wait',t:0,n:0}}return}
  grp.visible=true;if(!laid)build();
  if(!mine&&Math.hypot(me.x-HX-RACE.MID[0],me.z-HZ-RACE.MID[1])<8){const a=[HX+1.45,HZ-6.75,Math.PI/2,B()-.3];mine=CARS.little('cruiser',...a)}   /* one for you, by where you begin */
  raceTick(dt);floorTick(dt)}};
return api}
