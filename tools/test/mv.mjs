import {chromium} from '/home/claude/work/node_modules/playwright-core/index.mjs';import fs from 'fs';
// reuse drive.mjs's server
const src=fs.readFileSync('drive.mjs','utf8');fs.writeFileSync('_srv.mjs',src.split('/* stills of the house')[0].replace(/8125/g,'8127'));await import('./_srv.mjs');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:320,height:200}});p.on('console',m=>{const t=m.text();if(/rror/.test(t)&&!/404|ERR_FAILED/.test(t))console.log('[page]',t.slice(0,600))});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,300)));
await p.route(u=>u.hostname!=='localhost',r=>r.abort());await p.goto('http://localhost:8127/game/world/?embed&dbgtick&gfx=3');
await p.waitForFunction('window.__dbg&&__dbg.EYES||document.getElementById("msg")?.textContent.startsWith("Could")',null,{timeout:200000});await p.waitForTimeout(3000);
const out=await p.evaluate(()=>{const G=__dbg,M=G.MOVER,F=M.F,me=G.me,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY,L=[];
 const set=(k,x,y,z,yaw)=>{G.BODY.k=G.BODY.want=k;me.x=H.x+x;me.z=H.z+z;me.y=G.HOUSE_COLL.floor(me.x,me.z,B+y+.3)??B+y;me.yaw=yaw;M.reset()};
 const run=(sec,f)=>{const log=[];let was='';let hi=-1e9;for(let i=0;i<sec*60;i++){M.tick(1/60,{f:0,s:0,run:false,jump:false,duck:false,...f(i/60)});G.EYES.tick(1/60);hi=Math.max(hi,me.y-B);const m=F.mv?F.mv.k:F.air?'air':'ground';if(m!==was){was=m;log.push((i/60).toFixed(2)+' '+m+'@'+(me.y-B).toFixed(2))}}return log.join(', ')+` | end ${(me.x-H.x).toFixed(2)},${(me.y-B).toFixed(2)},${(me.z-H.z).toFixed(2)} high ${hi.toFixed(2)}`};
 for(const k of [.25,1]){L.push('--- size '+k);
  set(k,0,0,3,0);L.push('stand jump held: '+run(2,t=>({jump:t<1})));set(k,0,0,3,0);L.push('tap: '+run(2,t=>({jump:t<.03})));
  set(k,0,0,3,0);L.push('walk 1s: '+run(1,t=>({f:1})));set(k,0,0,2.6,0);L.push('run 1.5s: '+run(1.5,t=>({f:1,run:true})));
  set(k,-1.3,.62,-1.9,0);L.push('stairs walk: '+run(8,t=>({f:1})));
  set(k,-1.3,.62,-1.9,0);L.push('stairs run: '+run(4,t=>({f:1,run:true})));
  for(const [n,y] of [['N',0],['E',-Math.PI/2],['S',Math.PI],['W',Math.PI/2]]){set(k,.8,0,2,y);L.push('jump at wall '+n+': '+run(5,t=>({f:1,run:true,jump:t>.4&&(t%.8<.4)})))}
  set(k,0,0,2.6,.35);L.push('wallrun: '+run(4,t=>({f:1,run:true,jump:t>.5&&t<.75})));
  set(k,0,0,2.6,0);L.push('slide: '+run(3,t=>({f:1,run:true,duck:t>.5&&t<1.5})));
  set(k,-1.3,3,-6.2,Math.PI);L.push('off upstairs: '+run(4,t=>({f:1,run:true,jump:t>.3&&t<.6})));}
 return L.join('\n')});console.log(out);
const fz=await p.evaluate(()=>{const G=__dbg,M=G.MOVER,F=M.F,me=G.me,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY,L=[],moves={};let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};let bad=0,t0=performance.now(),worst=0,n=0;
 for(const k of [.25,1]){for(let g=0;g<40;g++){G.BODY.k=G.BODY.want=k;const up=g%2;me.x=H.x+(up?-1.3:0);me.z=H.z+(up?-6.4:2);me.y=G.HOUSE_COLL.floor(me.x,me.z,B+(up?3.3:.3));me.yaw=rnd()*6.28;M.reset();G.EYES.reset();let inp={},last=[me.x,me.y,me.z],lm='';
  for(let i=0;i<1500;i++){if(i%25===0){inp={f:rnd()<.8?1:-1+rnd()*2,s:rnd()<.3?rnd()*2-1:0,run:rnd()<.7,jump:rnd()<.5,duck:rnd()<.12};if(rnd()<.4)me.yaw+=(rnd()-.5)*4}else if(i%25===12&&rnd()<.5)inp.jump=!inp.jump;
   const a=performance.now();M.tick(1/60,inp);const c=performance.now()-a;if(c>worst)worst=c;n++;G.EYES.tick(1/60);const m=F.mv?F.mv.k:F.lastMove;if(m!==lm){lm=m;moves[k+m]=(moves[k+m]||0)+1}
   const jump=Math.hypot(me.x-last[0],me.y-last[1],me.z-last[2]),inside=G.HOUSE_COLL.solid(me.x,me.z,me.y,{r:.06,step:.3,top:1.6*k,hs:[Math.max(.32,1.5*k)]}),ground=G.BODY_WORLD.floor(me.x,me.z,me.y+.02,.3),nan=!isFinite(me.x+me.y+me.z+G.cam.position.x+G.cam.position.y),cam=Math.abs(G.cam.position.y-me.y-1.62*k);
   if((jump>.35||inside||nan||me.y<G.hgt(me.x,me.z)-.05)&&bad++<25)L.push(`k${k} g${g} i${i} ${F.mv?F.mv.k:F.air?'air':'ground'} last ${F.lastMove} jump ${jump.toFixed(2)} inside ${inside} at ${(me.x-H.x).toFixed(2)},${(me.y-B).toFixed(2)},${(me.z-H.z).toFixed(2)}`);
   if(nan)break;last=[me.x,me.y,me.z]}}}
 return L.join('\n')+'\nbad '+bad+' of '+n+' worst ms '+worst.toFixed(1)+' mean '+((performance.now()-t0)/n).toFixed(3)+' '+JSON.stringify(moves)});console.log(fz);await b.close();process.exit()
