/* the kitchen's challenges: six races driven by the game's own driver, and the way round the counters on foot. node challenges.mjs PORT */
import {page,ready} from './srv.mjs';const {b,p}=await page(+process.argv[2],'?embed&gfx=3',{width:200,height:112});p.on('pageerror',e=>console.log('ERR',e.message));await ready(p);await p.evaluate(()=>postMessage('manca-go','*'));await p.waitForTimeout(6000);
console.log(await p.evaluate(async()=>{const A=__cars,G=__dbg,K=G.KITCHEN,o=[],H=G.HOUSES.find(h=>h.id==='victorian'),me=G.me,B=H.baseY,D=.1;if(!K)return 'no kitchen';
 o.push('cars '+A.list.map(c=>c.of.id+(c.s.mini?' little':'')+(c.locked?' locked':'')+' '+K.at(c).map(v=>v.toFixed(2))).join(' | ')+' race '+K.race.st);
 const T=K.tick,CT=A.tick;K.tick=()=>{};A.tick=()=>{};   /* we run them here, at 60 a second */
 const words=()=>[...document.querySelectorAll('body>div')].filter(d=>d.style.fontSize==='30px'&&d.style.whiteSpace==='pre-line')[0].textContent.replace(/\n/g,' / ');
 const you=A.list.find(c=>c.s.mini&&!c.locked);if(!you)return o.join('\n')+' no car';
 for(const nerve of [.75,.75,.95,1.05,1.12,1.0]){const w0=K.wins;you.place((H.x+1.42)/D,(H.z-5.72)/D,Math.PI/2,(B-.3)/D);A.car=you;A.on=true;you.engine=true;you.nerve=nerve;let t=0,seen='',hits=0,done=false,r0=K.race.st;
  while(t<60){t+=1/60;const st=K.race.st;if(!seen.endsWith(st)){seen+=' '+st}Object.assign(you.in,{gas:0,brake:0,steer:0,hand:false});if(st==='go')K.drive(you,1/60);if(st==='end')done=true;T(1/60);
   for(let i=0;i<4;i++){if(i===0)for(const c of A.list)c.moves(1/60);for(const c of A.list)if(c===you||c.locked)c.step(1/240);if(i===3)for(const c of A.list)if(c===you||c.locked){c.solid();if(c.hit>3){hits++;c.hit=0}}}
   if(done&&K.race.st==='wait')break}
  const R=K.race;o.push(`you ${nerve} against rival no ${w0}:${seen} | ${words()} | t ${t.toFixed(1)} hits ${hits} wins now ${K.wins}`)}
 A.on=false;A.car=null;
 /* on foot, round the counters */
 const M=G.MOVER,F=M.F,P=K.FLOOR.PADS,go=[];const stand=(x,y,z)=>{me.x=H.x+x;me.z=H.z+z;me.y=G.fl?0:G.BODY_WORLD.floor(me.x,me.z,B+y,.05);M.reset();F.held.jump=F.held.duck=false};
 const tick=i=>{M.tick(1/60,{f:0,s:0,run:false,jump:false,duck:false,boost:1,...i});T(1/60)};
 const face=(x,z)=>{const a=Math.atan2(-(x-(me.x-H.x)),-(z-(me.z-H.z)));me.yaw=a;return Math.hypot(x-(me.x-H.x),z-(me.z-H.z))};
 const walk=(x,z,run=false,sec=5)=>{for(let i=0;i<sec*60;i++){if(face(x,z)<.05)return true;tick({f:1,run})}return false};
 /* leap from a to b: run, tap at the edge point j, tap again */
 const leap=(ax,az,j,bx,bz)=>{walk(ax,az);const L=Math.hypot(bx-ax,bz-az);let st=-1,t=0,t0=0;while(t<4){const d=L-face(bx,bz);if(st<0&&d>=j){st=t}const q=st<0?-1:t-st;tick({f:face(bx,bz)>.04?1:0,run:true,jump:st>=0&&(q<.05||q>.12&&q<.4)});t+=1/60;if(st>=0&&q>.5&&!F.air&&!F.mv)break;if(F.mv&&F.mv.k==='hang'&&q>.6){tick({jump:false});tick({jump:true});}}return [(me.x-H.x).toFixed(2),(me.y-B).toFixed(2),(me.z-H.z).toFixed(2)].join()};
 stand(1.8,.9,-3.7);tick({});tick({});o.push('stand on island y '+(me.y-B).toFixed(2)+' run '+!!K.run+' '+words());
 for(let i=0;i<20;i++)tick({});
 o.push('to the east counter: '+leap(1.42,-3.3,.65,3.75,-2.6));walk(3.72,-2.35);o.push('on tape '+[...K.run?K.run.seen:[]]);
 walk(3.75,-3.0);walk(3.8,-2.75);o.push('to the south counter: '+leap(3.9,-3.0,.75,1.9,-.95));walk(1.25,-.98);o.push('on tape '+[...K.run?K.run.seen:[]]);
 walk(.2,-1.15);walk(-.2,-1.5);walk(-.2,-2.35);o.push('west tape '+[...K.run?K.run.seen:[]]);
 o.push('to the island: '+leap(-.42,-2.75,.42,1.75,-3.5));walk(1.8,-3.7);for(let i=0;i<10;i++)tick({});o.push('end: '+words()+' run '+!!K.run);
 return o.join('\n')}));await b.close();process.exit()
