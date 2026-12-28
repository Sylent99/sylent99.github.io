import {chromium} from '/home/claude/work/node_modules/playwright-core/index.mjs';import fs from 'fs';
const src=fs.readFileSync('_srv.mjs','utf8').replace(/8127/g,'8133').replace("'/__t/build/')","'/__t/build/').replace('three.min.js','three.js')").replace("{fwd:1,","{fwd:1,pz2:v=>{PAUSED=v},eyeH:()=>{portalTick();patchTick();eyeHide()},eyeS:()=>eyeShow(),get PORTAL(){return PORTAL},get PRB(){return PRB},fn:()=>frameN,cap:n=>{FPS_CAP=n},tier:n=>setTier(n,false),gfx:()=>GFX.level,");fs.writeFileSync('_srv4.mjs',src);await import('./_srv4.mjs');
const [W,HH]=(process.env.SZ||'320x180').split('x').map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:W,height:HH}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(u=>u.hostname!=='localhost',r=>r.abort());await p.goto('http://localhost:8133/game/world/?embed&gfx='+(process.env.GFX||0));
await p.waitForFunction('window.__dbg&&__dbg.EYES&&document.readyState==="complete"&&(()=>{try{return __dbg.fn()>0}catch(e){return false}})()',null,{timeout:200000});await p.evaluate(()=>{postMessage('manca-go','*')});await p.waitForTimeout(8000);

for(const [n,x,y,z,car,yaw] of [['hall car',0,0,2.6,2,0],['front room car',-3,0,2,2,1.6],['fire car',2.5,0,-3,2,0]]){
 await p.evaluate(async([x,y,z,car,yaw])=>{const G=__dbg,A=__cars,me=G.me,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY;G.pz2(false);G.cap(0);G.BODY.k=G.BODY.want=.25;A.scale(.25);if(A.on){A.on=false;A.car=null}A.clear();me.x=H.x+x;me.z=H.z+z;me.y=G.BODY_WORLD.floor(me.x,me.z,B+y+.05,.1);me.yaw=yaw;me.pitch=-.05;G.MOVER.reset();
  if(car){const q=A.spawn('cruiser');for(let i=0;i<400&&!q.ready;i++)await new Promise(r=>setTimeout(r,50));A.car=q;A.on=true;q.engine=true}},[x,y,z,car,yaw]);
 await p.waitForTimeout(12000);await p.screenshot({path:'st/lag_'+n.replace(/ /g,'_')+'.png'});
 const r=await p.evaluate(()=>{const G=__dbg,R=G.R,c=G.cam,gl=R.getContext(),px=new Uint8Array(4);G.pz2(true);const S=G.scene;const fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);R.info.autoReset=true;const T=f=>{fin();const t=performance.now();f();fin();return +(performance.now()-t).toFixed(0)};
  const mir=T(()=>G.mirrorPass()),comp=0;G.eyeH();const W=()=>T(()=>{R.setRenderTarget(G.WT);R.clear();R.render(S,c)});W();const full=Math.min(W(),W(),W(),W(),W()),calls=R.info.render.calls,tris=R.info.render.triangles;const out=[];const M=n=>{const a=[];for(let i=0;i<n;i++)a.push(W());return Math.min(...a)};const res={all:M(4)};c.layers.mask;const sc=(x,y,w,h)=>{G.WT.scissorTest=!!w;if(w)G.WT.scissor.set(x,y,w,h)};sc(0,0,1,1);res.verticesOnly=M(4);sc();
  const o=[];S.traverse(m=>{if((m.isMesh||m.isPoints)&&m.material&&m.visible&&m.renderOrder>=900)o.push(m)});const ms=o.map(m=>m.layers.mask);o.forEach(m=>m.layers.mask=0);res.noOutdoors=M(4);sc(0,0,1,1);res.noOutdoorsVertices=M(4);sc();o.forEach((m,i)=>m.layers.mask=ms[i]);out.push([JSON.stringify(res)]);G.eyeS();const q=G.PORTAL;
  return {mir,comp,full,calls,tris,crop:q.none?'none':q.crop,pos:c.position.toArray().map(v=>+v.toFixed(2)),out:out.sort((a,b)=>b[0]-a[0]).slice(0,9)}});const {out,...q}=r;console.log(n,JSON.stringify(q));for(const o of out)console.log('    ',o.join(' | '))}
await b.close();process.exit()
