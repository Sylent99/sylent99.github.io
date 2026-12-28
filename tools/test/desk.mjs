import {chromium} from '/home/claude/work/node_modules/playwright-core/index.mjs';import fs from 'fs';
const src=fs.readFileSync('_srv.mjs','utf8').replace(/8127/g,'8138').replace("'/__t/build/')","'/__t/build/').replace('three.min.js','three.js')").replace("{fwd:1,","{fwd:1,pz2:v=>{PAUSED=v},eyeH:()=>{portalTick();patchTick();eyeHide()},eyeS:()=>eyeShow(),get PORTAL(){return PORTAL},get PRB(){return PRB},fn:()=>frameN,cap:n=>{FPS_CAP=n},tier:n=>setTier(n,false),gfx:()=>GFX.level,");fs.writeFileSync('_srv8.mjs',src);await import('./_srv8.mjs');
const [W,HH]=(process.env.SZ||'320x180').split('x').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:W,height:HH}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(u=>u.hostname!=='localhost',r=>r.abort());await p.goto('http://localhost:8138/game/world/?embed&gfx='+(process.env.GFX||0));
await p.waitForFunction('window.__dbg&&__dbg.EYES&&document.readyState==="complete"&&(()=>{try{return __dbg.fn()>0}catch(e){return false}})()',null,{timeout:200000});await p.evaluate(()=>{postMessage('manca-go','*')});await p.waitForTimeout(8000);



await p.evaluate(()=>{__dbg.cap(0)});
console.log(await p.evaluate(()=>{const G=__dbg,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY,o=[],h={n:new G.T3.Vector3()},D=new G.T3.Vector3(0,-1,0);for(let x=-8;x<9;x+=.2)for(let z=-10;z<4;z+=.2){const P=new G.T3.Vector3(H.x+x,B+1.5,H.z+z),t=G.BODY_WORLD.cast(P,D,3,h),y=1.5-t;if(Math.abs(h.n.y)>.9&&y>.4&&y<1.2)o.push([x.toFixed(1),y.toFixed(2),z.toFixed(1)].join('/'))}return o.length+' raised spots: '+o.filter((_,i)=>i%Math.ceil(o.length/40)===0).join('  ')}));
const st=()=>p.evaluate(()=>{const G=__dbg,A=__cars,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY,k=G.BODY.c,f=v=>v.toFixed(2),c=A.car||A.list[0];return `body ${f(G.BODY.k)} cars ${f(k)} me ${f(G.me.x-H.x)},${f(G.me.y-B)},${f(G.me.z-H.z)} on ${A.on} car ${c?[c.p.x*k-H.x,(c.p.y-c.h)*k-B,c.p.z*k-H.z].map(f)+' len '+f(c.s.half[1]*2*k):'none'} near ${f(G.cam.near)} tier ${G.gfx()}`});
const at=(x,y,z,yaw,pit)=>p.evaluate(([x,y,z,yaw,pit])=>{const G=__dbg,me=G.me,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY;__cars.clear();me.x=H.x+x;me.z=H.z+z;me.y=G.BODY_WORLD.floor(me.x,me.z,B+y+.05,.1);me.yaw=yaw;me.pitch=pit;G.MOVER.reset();G.EYES.reset()},[x,y,z,yaw,pit]);
await p.evaluate(()=>{const G=__dbg;G.BODY.set(2);G.BODY.k=1;G.BODY.c=1/24});await at(0,0,2.6,0,-.5);await p.waitForTimeout(6000);
await p.evaluate(()=>{__cars.spawn('police')});await p.waitForTimeout(6000);console.log('desk floor',await st());await p.screenshot({path:'st/d1.png'});
console.log('enter',await p.evaluate(()=>__cars.enter(__cars.list[0])));await p.evaluate(()=>dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'})));await p.waitForTimeout(12000);console.log('driving',await st());await p.screenshot({path:'st/d2.png'});await p.evaluate(()=>{dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));__cars.leave()});await p.waitForTimeout(4000);console.log('left',await st());await p.screenshot({path:'st/d3.png'});
await p.evaluate(()=>{__dbg.BODY.set(1);});await p.waitForTimeout(14000);await at(0,0,2.6,0,0);await p.evaluate(()=>{__cars.spawn('police')});await p.waitForTimeout(5000);console.log('toy',await st());
await p.evaluate(()=>{__dbg.BODY.set(0)});await p.waitForTimeout(14000);console.log('full',await st());
if(process.env.TOP){const [x,z,yaw,pit]=process.env.TOP.split(',').map(Number);await p.evaluate(()=>{const G=__dbg;G.BODY.set(2);G.BODY.k=1;G.BODY.c=1/24});await at(x,0,z,yaw,pit);await p.waitForTimeout(5000);await p.evaluate(()=>{__cars.spawn('police')});await p.waitForTimeout(6000);console.log('worktop',await st());await p.screenshot({path:'st/d4.png'});await p.evaluate(()=>{__cars.enter(__cars.list[0])});await p.waitForTimeout(8000);await p.screenshot({path:'st/d5.png'});console.log('worktop drive',await st())}
await b.close();process.exit()
