/*
 * Manca: the speed test
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 */
/* The speed test (Settings > Speed test in the pause menu). It answers three questions about the computer it runs on:
   where a load spends its time, what one picture costs in each place and which part of the world that goes to, and which jobs
   that only run now and then are long enough to be seen as a stutter.
   How a picture is timed: whole frames are made one after another without waiting for the screen, and every few frames one pixel is read back,
   which makes the browser wait until the graphics card has really finished. So the numbers are processor plus card, and can be below the
   screen's 16.7 ms. (Browsers don't let a page time the card by itself, and Firefox rounds its clock to a millisecond, so runs are long.) */
export default function(G){
 const {THREE,R,scene,cam,me,BODY,CARS,U,GFX,TIER,ADAPT,PASS}=G,gl=R.getContext(),px=new Uint8Array(4);
 const H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY||0,wait=ms=>new Promise(r=>setTimeout(r,ms)),raf=()=>new Promise(r=>requestAnimationFrame(r));
 const sync=()=>{R.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)},med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],f1=v=>v.toFixed(1);
 const pad=(s,n)=>String(s).padEnd(n),num=(v,n=6)=>f1(v).padStart(n);
 /* average ms per frame, and how much of it is the page's own work */
 function cost(ms){let n=0,own=0;G.frame(G.last()+16.667);sync();const t0=performance.now();let t=t0;do{for(let i=0;i<3;i++){const a=performance.now();G.frame(G.last()+16.667);own+=performance.now()-a;n++}sync();t=performance.now()}while(t-t0<ms);return {ms:(t-t0)/n,own:own/n}}
 /* one job that normally runs now and then, made to run in one frame: how much longer that frame is */
 function once(force){const run=f=>{f&&f();sync();const t=performance.now();for(let i=0;i<(f?1:4);i++)G.frame(G.last()+16.667);sync();return (performance.now()-t)/(f?1:4)};run();const base=med([run(),run(),run()]);return Math.max(0,med([run(force),run(force),run(force)])-base)}
 function stand(k,x,z,y,yaw,pitch=-.05){const i=BODY.list.findIndex(l=>l[3]===(k<1?'toy':'full'));BODY.i=i;BODY.k=BODY.want=k;BODY.c=BODY.list[i][2];me.x=H.x+x;me.z=H.z+z;me.y=G.floor(me.x,me.z,B+y+.3,.35);if(!isFinite(me.y))me.y=G.hgt(me.x,me.z);me.yaw=yaw;me.pitch=pitch;G.mover.reset();G.eyes.reset()}
 /* parts of the world, put away by their layer: the game itself switches "visible" on and off all the time */
 const kids=scene.children,first=kids.indexOf(G.poolB[0]),trees=new Set([...G.poolB,...G.poolP]);for(const f of Object.values(G.farTrees)){if(f&&f.cells)f.cells.forEach(m=>trees.add(m));else if(f&&f.g)for(const m of kids)if(m.geometry===f.g)trees.add(m)}
 const grass=kids.filter((o,i)=>o===G.fur||o===G.nearFur||i>kids.indexOf(G.nearFur)&&i<first),land=[G.far,G.sea,G.surf];
 const put=list=>()=>{const was=[];for(const o of list)o.traverse(m=>{was.push([m,m.layers.mask]);m.layers.mask=0});return()=>{for(const [m,v] of was)m.layers.mask=v}};
 const flag=(o,k,v)=>()=>{const was=o[k];o[k]=v;return()=>{o[k]=was}};
 const PARTS=[['grass and flowers',put(grass)],['trees',put([...trees])],['far land and sea',put(land)],['everything outdoors',put([...grass,...trees,...land,G.ground,G.sky])],['the house',put(G.house)],
  ['floor mirror',()=>{TIER.noMirror=true;G.wood.mirOn.value=0;return()=>{delete TIER.noMirror}}],['air, light, lens passes',()=>{const w={...PASS};PASS.air=PASS.panini=PASS.light=false;return()=>Object.assign(PASS,w)}],
  ['edge smoothing (MSAA)',()=>{const w=TIER.ms;TIER.ms=0;G.retarget();return()=>{TIER.ms=w;G.retarget()}}],['3 in 4 of the pixels',()=>{const w=ADAPT.k;ADAPT.k=w*.5;G.resize();return()=>{ADAPT.k=w;G.resize()}}]];
 const SPOTS=[['hall, toy size',.1,0,2.6,0,0,'parts'],['front room, at the windows',1,-3,2,0,Math.PI,'parts'],['porch',1,-5,4.5,0,Math.PI],['lawn, towards the house',.1,-1.55,13,-1,0],['lawn, towards the woods, toy size',.1,-1.55,13,-1,Math.PI,'parts'],['lawn, full size',1,-1.55,13,-1,Math.PI]];

 function loading(){const M=performance.getEntriesByType('mark').filter(e=>e.name.startsWith('manca:')),out=[],F=performance.getEntriesByType('resource');let was=0;
  const at=n=>(M.find(e=>e.name==='manca:'+n)||{}).startTime,drawn=at('drawn');out.push('LOADING (seconds from New Game)','  first picture '+(drawn?f1(drawn/1000):'?')+' s');
  const L=M.map(e=>{const d=e.startTime-was;was=e.startTime;return [e.name.slice(6),d,e.startTime]}).filter(l=>l[1]>150);for(const [n,d,t] of L)out.push('  '+num(d/1000,5)+' s  up to "'+n+'" ('+f1(t/1000)+')');
  const net=F.filter(e=>e.transferSize>1000),mb=net.reduce((s,e)=>s+e.transferSize,0)/1048576,ends=F.filter(e=>!drawn||e.startTime<drawn);
  out.push('  files '+F.length+', '+net.length+' of them downloaded again ('+f1(mb)+' MB); last one in at '+f1(Math.max(0,...ends.map(e=>e.responseEnd))/1000)+' s');
  F.slice().sort((a,b)=>b.duration-a.duration).slice(0,4).forEach(e=>out.push('  '+num(e.duration/1000,5)+' s  '+e.name.replace(/.*\//,'').replace(/\?.*/,'')+(e.transferSize>1000?' (downloaded)':'')));return out}
 /* late frames, sorted by what ran just before them */
 function late(log,frames,secs,title){const by=new Map();for(const l of log){const k=l.jobs.length?l.jobs.join(' + '):'nothing special',o=by.get(k)||by.set(k,{n:0,w:0,own:0}).get(k);o.n++;o.w=Math.max(o.w,l.gap);o.own=Math.max(o.own,l.own)}
  const out=[title+': '+frames+' frames in '+f1(secs)+' s, '+log.length+' late'+(log.length?', worst '+Math.round(Math.max(...log.map(l=>l.gap)))+' ms':'')];
  [...by].sort((a,b)=>b[1].n*b[1].w-a[1].n*a[1].w).slice(0,9).forEach(([k,o])=>out.push('  '+String(o.n).padStart(4)+' x  worst '+String(Math.round(o.w)).padStart(4)+' ms (page '+Math.round(o.own)+')  '+k));return out}
 /* let the game run by itself for a while and look at the screen's own rhythm */
 async function play(secs,title,each){const F=G.frames;F.log.length=0;const n0=F.n,t0=performance.now();G.test.hold=false;await raf();F.log.length=0;while(performance.now()-t0<secs*1000){each&&each((performance.now()-t0)/1000);await raf()}G.test.hold=true;const r=late(F.log.slice(),F.n-n0,(performance.now()-t0)/1000,title);F.log.length=0;return r}

 return async function run(say){const out=[],F=G.frames,before={x:me.x,y:me.y,z:me.z,yaw:me.yaw,pitch:me.pitch,i:BODY.i,k:BODY.k,c:BODY.c,want:BODY.want,hour:G.hour(),day:G.time.run},keys=G.keys,ws=new THREE.Vector2();
  const played=late(F.log.slice(),F.n,F.ms/1000,'WHILE YOU PLAYED, before this test');G.test.on=true;G.test.hold=true;let car=null;
  try{
   R.getDrawingBufferSize(ws);const ua=/Firefox\/[\d.]+|Edg\/[\d.]+|Chrome\/[\d.]+|Version\/[\d.]+/.exec(navigator.userAgent);
   out.push('MANCA SPEED TEST  '+new Date().toLocaleString(),(ua?ua[0]:navigator.userAgent)+'  '+GFX.card,'graphics '+G.tiers[GFX.level].name+(GFX.auto?' (auto)':'')+(ADAPT.k<1?' shrunk to '+ADAPT.k.toFixed(2):'')+'  world '+G.WT.width+'x'+G.WT.height+'  window '+ws.x+'x'+ws.y+'  cores '+(navigator.hardwareConcurrency||'?'));
   {const t=[];await raf();let a=await raf();for(let i=0;i<40;i++){const b=await raf();t.push(b-a);a=b}out.push('screen: one picture every '+f1(t.reduce((x,y)=>x+y,0)/t.length)+' ms','')}
   out.push(...loading(),'',...played,'');
   G.time.run=false;G.setHour(13);
   out.push('ONE PICTURE, ms (page + card; 16.7 is 60 a second)');
   for(const [name,k,x,z,y,yaw,parts] of SPOTS){say('Measuring: '+name);stand(k,x,z,Math.max(0,y),yaw);if(y<0){me.y=G.hgt(me.x,me.z);G.mover.reset();G.eyes.reset()}G.test.hold=false;await wait(1300);G.test.hold=true;await raf();
    const c=cost(500);out.push('  '+num(c.ms)+'  (page '+f1(c.own)+')  '+name+'  '+G.draws()+' draws');
    if(parts)for(const [n,off] of PARTS){await raf();const back=off();let q;try{q=cost(280)}finally{back()}out.push('            without '+pad(n,24)+num(q.ms)+'   saves '+num(c.ms-q.ms))}
    if(parts){await raf();out.push('            everything on again           '+num(cost(280).ms)+'   (should match the first number)')}
    await raf()}
   out.push('','JOBS THAT RUN NOW AND THEN, extra ms in the frame they land in');stand(.1,0,2.6,0,0);G.test.hold=false;await wait(900);G.test.hold=true;
   for(const [n,f] of Object.entries(G.jobs)){say('Measuring: '+n);await raf();out.push('  '+num(once(f))+'  '+n)}
   say('Walking through the hall');G.time.run=before.day;stand(.1,0,2.6,0,0);out.push('',...await play(7,'WALKING in the hall, toy size',t=>{keys.KeyW=Math.floor(t)%2===0;keys.KeyS=!keys.KeyW;me.yaw=t*.9}));keys.KeyW=keys.KeyS=false;
   say('Walking on the lawn');stand(.1,-1.55,13,0,Math.PI);me.y=G.hgt(me.x,me.z);G.mover.reset();out.push(...await play(7,'WALKING on the lawn, toy size',t=>{keys.KeyW=true;keys.ShiftLeft=true;me.yaw=Math.PI+t*.9}));keys.KeyW=keys.ShiftLeft=false;
   if(CARS.spawn&&!CARS.on){say('Driving the toy car');stand(.1,0,2.6,0,0);if(CARS.scale)CARS.scale(BODY.c);car=CARS.spawn('cruiser');G.test.hold=false;for(let i=0;i<80&&car&&!car.ready;i++)await wait(50);
    if(car&&car.ready){CARS.car=car;CARS.on=true;car.engine=true;await wait(500);out.push(...await play(7,'DRIVING the toy car in the hall',t=>{keys.KeyW=t%2.4<1.7;keys.KeyS=!keys.KeyW;keys.KeyA=t%5<2.5;keys.KeyD=!keys.KeyA}))}else out.push('DRIVING: the car could not be set down')}
  }catch(e){console.error('speed test',e);out.push('','the test stopped early: '+e.message)}
  finally{for(const k of ['KeyW','KeyA','KeyS','KeyD','ShiftLeft'])keys[k]=false;if(car){CARS.on=false;CARS.car=null;CARS.clear()}
   BODY.i=before.i;BODY.k=before.k;BODY.c=before.c;BODY.want=before.want;Object.assign(me,{x:before.x,y:before.y,z:before.z,yaw:before.yaw,pitch:before.pitch});if(CARS.scale)CARS.scale(BODY.c);G.mover.reset();G.eyes.reset();G.time.run=before.day;G.setHour(before.hour);F.log.length=0;F.n=0;F.ms=0;G.test.on=G.test.hold=false}
  return out.join('\n')}}
