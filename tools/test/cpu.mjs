import {chromium} from '/home/claude/work/node_modules/playwright-core/index.mjs';import fs from 'fs';
// reuse drive.mjs's server
const src=fs.readFileSync('drive.mjs','utf8');fs.writeFileSync('_srv.mjs',src.split('/* stills of the house')[0].replace(/8125/g,'8127'));await import('./_srv.mjs');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:320,height:200}});p.on('console',m=>{const t=m.text();if(/rror/.test(t)&&!/404|ERR_FAILED/.test(t))console.log('[page]',t.slice(0,600))});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,300)));
await p.route(u=>u.hostname!=='localhost',r=>r.abort());await p.goto('http://localhost:8127/game/world/?embed&dbgtick&gfx=3');
await p.waitForFunction('window.__dbg&&__dbg.EYES||document.getElementById("msg")?.textContent.startsWith("Could")',null,{timeout:200000});await p.waitForTimeout(3000);

const cdp=await p.context().newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:300});
for(const [k,x,y,z,n] of [[1,0,0,60,'outdoors full'],[.25,0,-.3,60,'outdoors toy'],[.25,0,0,2.6,'hall'],[.25,-3,0,-7,'room'],[.25,-1.3,3.2,-7,'upstairs']]){
 await p.evaluate(async([k,x,y,z])=>{const G=__dbg,A=__cars,me=G.me,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY;G.BODY.k=G.BODY.want=k;A.scale(k);A.list.length=0;A.on=false;A.car=null;me.x=H.x+x;me.z=H.z+z;me.y=G.BODY_WORLD.floor(me.x,me.z,z<20?B+y+.05:1e5,.1);me.yaw=0;const q=A.spawn('cruiser');for(let i=0;i<200&&!q.ready;i++)await new Promise(r=>setTimeout(r,50));A.car=q;A.on=true;q.engine=true;window.TT=0},[k,x,y,z]);
 await cdp.send('Profiler.start');
 const r=await p.evaluate(()=>{const A=__cars,t=[],key=(e,c)=>dispatchEvent(new KeyboardEvent(e,{code:c}));key('keydown','KeyW');for(let i=0;i<240;i++){if(i===60)key('keydown','KeyA');if(i===180){key('keyup','KeyA')}const a=performance.now();A.tick(1/60,TT+=1/60);A.after();t.push(performance.now()-a)}key('keyup','KeyW');t.sort((a,b)=>a-b);return `mean ${(t.reduce((a,b)=>a+b)/t.length).toFixed(2)} median ${t[120].toFixed(2)} p95 ${t[228].toFixed(2)} max ${t[239].toFixed(1)} ms`});
 const {profile}=await cdp.send('Profiler.stop');const self={};const dt=profile.timeDeltas,id={};profile.nodes.forEach(n=>id[n.id]=n);profile.samples.forEach((q,i)=>{const f=id[q].callFrame,kk=f.functionName+':'+(f.lineNumber+1);self[kk]=(self[kk]||0)+dt[i]});
 console.log(n,r,Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([a,v])=>a+' '+(v/1000).toFixed(0)).join(', '))}
await b.close();process.exit()
