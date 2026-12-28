import {chromium} from '/home/claude/work/node_modules/playwright-core/index.mjs';import fs from 'fs';
const src=fs.readFileSync('_srv.mjs','utf8').replace(/8127/g,'8131').replace("'/__t/build/')","'/__t/build/').replace('three.min.js','three.js')").replace("{fwd:1,","{fwd:1,get PORTAL(){return PORTAL},get PRB(){return PRB},fn:()=>frameN,cap:n=>{FPS_CAP=n},tier:n=>setTier(n,false),gfx:()=>GFX.level,");fs.writeFileSync('_srv3.mjs',src);await import('./_srv3.mjs');
const [W,HH]=(process.env.SZ||'320x180').split('x').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:W,height:HH}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(u=>u.hostname!=='localhost',r=>r.abort());await p.goto('http://localhost:8131/game/world/?embed&gfx='+(process.env.GFX||0));
await p.waitForFunction('window.__dbg&&__dbg.EYES&&document.readyState==="complete"&&(()=>{try{return __dbg.fn()>0}catch(e){return false}})()',null,{timeout:200000});await p.evaluate(()=>{postMessage('manca-go','*')});await p.waitForTimeout(8000);
const cdp=await p.context().newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});
for(const [n,x,y,z,car,go] of [['hall foot still',0,0,2.6,0,0],['hall foot walk',0,0,2.6,0,1],['hall car parked in view',0,0,2.6,1,0],['hall in car still',0,0,2.6,2,0],['hall in car driving',0,0,2.6,2,1],['back room driving',-3,0,-7,2,1]]){
 await p.evaluate(async([x,y,z,car])=>{const G=__dbg,A=__cars,me=G.me,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY;G.cap(0);G.BODY.k=G.BODY.want=.25;A.scale(.25);if(A.on){A.on=false;A.car=null}A.clear();me.x=H.x+x;me.z=H.z+z;me.y=G.BODY_WORLD.floor(me.x,me.z,B+y+.05,.1);me.yaw=0;me.pitch=-.05;G.MOVER.reset();
  if(car){const q=A.spawn('cruiser');for(let i=0;i<400&&!q.ready;i++)await new Promise(r=>setTimeout(r,50));if(car===2){A.car=q;A.on=true;q.engine=true}}
  if(!window._S){window._S=[];const f=G.R.render.bind(G.R);window._acc={};G.R.render=(s,c)=>{const a=performance.now();f(s,c);const k=s===G.scene?(c===G.cam?'eye':c.layers.mask===4?'mirror car':'scene other '+c.layers.mask):'other';window._acc[k]=(window._acc[k]||0)+performance.now()-a;window._acc['n '+k]=(window._acc['n '+k]||0)+1}}},[x,y,z,car]);
 await p.waitForTimeout(W>400?20000:9000);
 if(go)await p.evaluate(()=>dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'})));
 await p.evaluate(()=>{window._acc={};window._f=__dbg.fn();window._t=performance.now();window._c=[];window._i=setInterval(()=>{const q=__dbg.PORTAL;window._c.push(q.none?0:q.crop?(q.crop[2]-q.crop[0])*(q.crop[3]-q.crop[1])/4:1)},100)});
 await cdp.send('Profiler.start');await p.waitForTimeout(W>400?25000:8000);const {profile}=await cdp.send('Profiler.stop');
 const r=await p.evaluate(()=>{clearInterval(_i);const n=__dbg.fn()-_f;dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));const o={};for(const k in _acc)o[k]=+(_acc[k]/n).toFixed(1);return {frames:n,ms:+((performance.now()-_t)/n).toFixed(1),lvl:__dbg.gfx(),crop:+(_c.reduce((a,b)=>a+b,0)/_c.length).toFixed(2),render:o}});
 const self={},id={};profile.nodes.forEach(q=>id[q.id]=q);profile.samples.forEach((q,i)=>{const f=id[q].callFrame,k=f.functionName+':'+(f.lineNumber+1);self[k]=(self[k]||0)+profile.timeDeltas[i]});
 console.log(n,JSON.stringify(r));console.log('    ',Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([a,v])=>a+' '+(v/1000/r.frames).toFixed(1)).join(', '))}
await b.close();process.exit()
