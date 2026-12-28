import {chromium} from '/home/claude/work/node_modules/playwright-core/index.mjs';import fs from 'fs';
// reuse drive.mjs's server
const src=fs.readFileSync('drive.mjs','utf8');fs.writeFileSync('_srv.mjs',src.split('/* stills of the house')[0].replace(/8125/g,'8127'));await import('./_srv.mjs');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:320,height:200}});p.on('console',m=>{const t=m.text();if(/rror/.test(t)&&!/404|ERR_FAILED/.test(t))console.log('[page]',t.slice(0,600))});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,300)));
await p.route(u=>u.hostname!=='localhost',r=>r.abort());await p.goto('http://localhost:8127/game/world/?embed&dbgtick&gfx=3');
await p.waitForFunction('window.__dbg&&__dbg.EYES||document.getElementById("msg")?.textContent.startsWith("Could")',null,{timeout:200000});await p.waitForTimeout(3000);

const out=await p.evaluate(async()=>{const G=__dbg,A=__cars,me=G.me,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY,L=[],c=G.cam;const key=(t,k)=>dispatchEvent(new KeyboardEvent(t,{code:k}));
 for(const [k,x,z,yaw] of [[1,0,60,0],[.25,0,3,0]]){G.BODY.k=G.BODY.want=k;A.scale(k);me.x=H.x+x;me.z=H.z+z;me.y=G.BODY_WORLD.floor(me.x,me.z,k<1?B+.3:1e5,0);me.yaw=yaw;A.car=null;A.on=false;
  const q=A.spawn('cruiser');if(!q){L.push('no room');continue}for(let i=0;i<200&&!q.ready;i++)await new Promise(r=>setTimeout(r,50));A.car=q;A.on=true;q.engine=true;let T=0,pj=null,maxj=0;
  const go=(name,keys,sec)=>{for(const a of keys)key('keydown',a);const o=[];for(let i=0;i<sec*60;i++){A.tick(1/60,T+=1/60);const e=[c.position.x/k,c.position.y/k,c.position.z/k],rel=[e[0]-q.p.x,e[1]-q.p.y,e[2]-q.p.z];if(pj){const j=Math.hypot(rel[0]-pj[0],rel[1]-pj[1],rel[2]-pj[2]);maxj=Math.max(maxj,j)}pj=rel;if(i%30===29){const f=q.fwd,h=Math.atan2(f.x,f.z),d=Math.hypot(rel[0],rel[2]),behind=Math.atan2(Math.sin(Math.atan2(-rel[0],-rel[2])-h),Math.cos(Math.atan2(-rel[0],-rel[2])-h));A.after();o.push(`${(q.v.length()*2.24).toFixed(0)}mph d${d.toFixed(2)} h${rel[1].toFixed(2)} off${(behind*57.3).toFixed(0)}° fov${c.fov.toFixed(0)}`)}}for(const a of keys)key('keyup',a);L.push(`k${k} ${name}: `+o.join(' | ')+` maxstep ${maxj.toFixed(2)}`);maxj=0};
  dispatchEvent(new Event('x'));go('rest',[],1);go('gas',['KeyW'],k<1?1:4);if(k===1)go('left',['KeyW','KeyA'],2);go('brake',['KeyS'],k<1?.5:2);go('reverse',['KeyS'],k<1?1:3);go('settle',[],2);A.on=false;A.car=null}
 return L.join('\n')});console.log(out);await b.close();process.exit()
