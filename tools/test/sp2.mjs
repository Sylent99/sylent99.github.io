import {chromium} from '/home/claude/work/node_modules/playwright-core/index.mjs';import fs from 'fs';
// reuse drive.mjs's server
const src=fs.readFileSync('drive.mjs','utf8');fs.writeFileSync('_srv.mjs',src.split('/* stills of the house')[0].replace(/8125/g,'8127'));await import('./_srv.mjs');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:320,height:200}});p.on('console',m=>{const t=m.text();if(/rror/.test(t)&&!/404|ERR_FAILED/.test(t))console.log('[page]',t.slice(0,600))});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,300)));
await p.route(u=>u.hostname!=='localhost',r=>r.abort());await p.goto('http://localhost:8127/game/world/?embed&dbgtick&gfx=3');
await p.waitForFunction('window.__dbg&&__dbg.EYES||document.getElementById("msg")?.textContent.startsWith("Could")',null,{timeout:200000});await p.waitForTimeout(3000);

const out=await p.evaluate(async()=>{const G=__dbg,A=__cars,me=G.me,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY,L=[];
 for(const k of [.25,.1])for(const [n,x,y,z] of [['hall',0,0,2.6],['hall back',0,0,1],['next room',-3,0,2],['fire',2.5,0,-3],['fire2',-3,0,-7],['up',-1.3,3.2,-7],['up2',2,3.2,-3],['porch',0,-.4,5.5],['landing',-1.3,.7,-1.8],['stairs',-1.25,1.6,-3.8]]){const o=[];for(const yaw of [0,1.6,3.1,-1.6]){
  G.BODY.k=G.BODY.want=k;A.scale(k);me.x=H.x+x;me.z=H.z+z;me.y=G.BODY_WORLD.floor(me.x,me.z,B+y+.05,.1);me.yaw=yaw;const t=[];for(const c of A.LIST){A.list.length=0;const q=A.spawn(c.id);t.push(q?(Math.abs((q.p.y-q.h)*k-me.y)<.15&&Math.hypot(q.p.x*k-me.x,q.p.z*k-me.z)<4?'ok':'FAR '+[q.p.x*k-H.x,(q.p.y-q.h)*k-B,q.p.z*k-H.z].map(v=>v.toFixed(1))):'none')}o.push(t.every(v=>v==='ok')?'all ok':t.join(' '))}L.push(`k${k} ${n} floor ${(me.y-B).toFixed(2)} room ${G.LAMPS.roomAt(me.x,me.y+.3*k,me.z)} : ${o.join(' / ')}`)}
 return L.join('\n')});console.log(out);await b.close();process.exit()
