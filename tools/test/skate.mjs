import {chromium} from '/home/claude/work/node_modules/playwright-core/index.mjs';import fs from 'fs';
const src=fs.readFileSync('_srv.mjs','utf8').replace(/8127/g,'8139').replace("'/__t/build/')","'/__t/build/').replace('three.min.js','three.js')").replace("{fwd:1,","{fwd:1,pz2:v=>{PAUSED=v},eyeH:()=>{portalTick();patchTick();eyeHide()},eyeS:()=>eyeShow(),get PORTAL(){return PORTAL},get PRB(){return PRB},fn:()=>frameN,cap:n=>{FPS_CAP=n},tier:n=>setTier(n,false),gfx:()=>GFX.level,");fs.writeFileSync('_srv9.mjs',src);await import('./_srv9.mjs');
const [W,HH]=(process.env.SZ||'320x180').split('x').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:W,height:HH}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(u=>u.hostname!=='localhost',r=>r.abort());await p.goto('http://localhost:8139/game/world/?embed&gfx='+(process.env.GFX||0));
await p.waitForFunction('window.__dbg&&__dbg.EYES&&document.readyState==="complete"&&(()=>{try{return __dbg.fn()>0}catch(e){return false}})()',null,{timeout:200000});await p.evaluate(()=>{postMessage('manca-go','*')});await p.waitForTimeout(8000);




p.on('console',m=>{if(/rror|not load/.test(m.text())&&!/404|ERR_FAILED/.test(m.text()))console.log('[page]',m.text().slice(0,500))});
console.log('skate loaded',await p.evaluate(()=>!!__dbg.SKATE));
/* the riding, stepped by hand at a steady rate: this machine draws too slowly to feel anything */
await p.evaluate(()=>{const G=__dbg;G.pz2(true);G.BODY.set(2);G.BODY.k=1;G.BODY.c=1/24});
const at=(x,y,z,yaw,pit)=>p.evaluate(([x,y,z,yaw,pit])=>{const G=__dbg,me=G.me,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY;me.x=H.x+x;me.z=H.z+z;me.y=G.BODY_WORLD.floor(me.x,me.z,B+y+.05,.1);me.yaw=yaw;me.pitch=pit;G.cam.position.set(me.x,me.y+1.6,me.z);G.cam.rotation.set(pit,yaw,0,'YXZ');G.cam.updateMatrixWorld()},[x,y,z,yaw,pit]);
const run=(sec,keys)=>p.evaluate(([sec,keys])=>{const G=__dbg,K=G.SKATE,S=K.S,H=G.HOUSES.find(h=>h.id==='victorian'),k=1/8,B=H.baseY,log=[];let was=S.air,top=-9,nm='';const t=document.querySelector('.sk8');
 G.pz2(false);const N=sec*60;for(let i=0;i<N;i++){const now=i/60;for(const [c,a,b] of keys){if(Math.abs(now-a)<.0084)dispatchEvent(new KeyboardEvent('keydown',{code:c}));if(Math.abs(now-b)<.0084)dispatchEvent(new KeyboardEvent('keyup',{code:c}))}K.tick(1/60);top=Math.max(top,S.pos.y*k-B);if(S.air!==was){was=S.air;log.push(now.toFixed(2)+(was?' up':' down'))}if(t.firstChild&&t.firstChild.textContent!==nm){nm=t.firstChild.textContent;log.push(now.toFixed(2)+' "'+t.textContent+'"')}}G.pz2(true);
 return `at ${(S.pos.x*k-H.x).toFixed(2)},${((S.pos.y-.0814)*k-B).toFixed(3)},${(S.pos.z*k-H.z).toFixed(2)} v ${S.vel.length().toFixed(2)} top ${top.toFixed(2)} | ${log.join(', ')}`},[sec,keys]);
const shot=async n=>{await p.evaluate(()=>{__dbg.pz2(false)});await p.waitForTimeout(+process.env.WAIT||5000);await p.screenshot({path:'st/'+n+'.png'});await p.evaluate(()=>{__dbg.pz2(true)})};
const shot0=async n=>{await p.evaluate(()=>{const K=__dbg.SKATE;K._t=K.tick;K.tick=()=>K._t(0)});await shot(n);await p.evaluate(()=>{const K=__dbg.SKATE;K.tick=K._t})};
await at(0,0,2.6,0,-.5);console.log('spawn floor',await p.evaluate(()=>{__dbg.pz2(false);const r=__dbg.SKATE.spawn();__dbg.pz2(true);return r}));
console.log('stand',await run(.5,[]));await p.waitForTimeout(1500);console.log('skater',await p.evaluate(()=>__dbg.SKATE.G.SKIN.ready));await shot('k1');
console.log('roll',await run(1.5,[['KeyW',.1,1.2]]));
console.log('ollie',await run(1.6,[['Space',.1,.2]]));
await run(.6,[['KeyR',.1,.15]]);console.log('kickflip',await run(2.4,[['KeyW',.0,.8],['Space',.8,.86],['KeyL',.9,.96]]));
await run(.6,[['KeyR',.1,.15]]);await run(.96,[['KeyW',.0,.7],['Space',.7,.76],['KeyL',.8,.86]]);await shot0('k2');
console.log('wall',await run(6,[['KeyW',.1,5]]));console.log('cost ms/frame',await p.evaluate(()=>{const K=__dbg.SKATE;__dbg.pz2(false);const t=performance.now();for(let i=0;i<300;i++)K.tick(1/60);__dbg.pz2(true);return ((performance.now()-t)/300).toFixed(2)}));console.log('leave',await p.evaluate(()=>{const K=__dbg.SKATE;K.leave();return K.on+' '+K.near()}));
await at(2.9,0,-3.6,1.5708,-.62);console.log('spawn island',await p.evaluate(()=>{__dbg.pz2(false);const r=__dbg.SKATE.spawn();__dbg.pz2(true);return r}));console.log('stand',await run(.5,[]));await shot('k3');
console.log('off the edge',await run(5,[['KeyW',.1,3]]));await shot('k4');
await b.close();process.exit()