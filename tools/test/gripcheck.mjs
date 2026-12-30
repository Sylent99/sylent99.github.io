/* the shared grip: skates turning and stopping, a car's drift, a powerslide at speed, and the setting that puts the old board grip back. Run with ROOT= an older copy to compare */
import {page,ready} from './srv.mjs';const {b,p}=await page(8373,'?embed&gfx=3',{width:320,height:180});p.on('pageerror',e=>console.log('ERR',e.message));await ready(p);await p.evaluate(()=>postMessage('manca-go','*'));await p.waitForTimeout(3500);
console.log(await p.evaluate(async()=>{const K=__dbg.SKATE,o=[];K.spawn('ice');const G=K.G,S=G.S,I={body:true,lx:0,ly:0,rx:0,ry:0,sx:0,sy:0,motor:0,brake:0,LT:0,RT:0,A:false,B:false,X:false,Y:false},p0=S.pos.clone(),t=K.tick;K.tick=()=>{};
 const go=(kind,name,v,sec,f)=>{K.reset();G.setGlide(kind);G.calm();S.pos.copy(p0);S.slide=S.swing=S.revert=S.manual=null;S.yawV=0;S.vel.set(Math.cos(S.yaw)*v,0,-Math.sin(S.yaw)*v);G.clear();let y=S.yaw,tot=0,d=0,h=Math.atan2(-S.vel.z,S.vel.x),bend=0;for(let k=0;k<sec*120;k++){S.pos.copy(p0);S.air=false;const i={...I,...f(k/120)};if(i.rx)i.sx=i.rx;G.step(1/120,i);G.prev=i;tot-=Math.atan2(Math.sin(S.yaw-y),Math.cos(S.yaw-y));y=S.yaw;const s=S.vel.length();d+=s/120;if(s>.2){const q=Math.atan2(-S.vel.z,S.vel.x);bend-=Math.atan2(Math.sin(q-h),Math.cos(q-h));h=q}}
  o.push(`${kind} ${name}: speed ${v} -> ${S.vel.length().toFixed(1)}, turned ${(tot*57.3).toFixed(0)}, path bent ${(bend*57.3).toFixed(0)}, went ${d.toFixed(1)} m`)};
 for(const v of [3,6,10])go('ice','full turn 1 s',v,1,()=>({lx:1}));go('ice','stop 1 s',8,1,()=>({brake:1}));go('ice','stride 6 s',0,6,()=>({motor:1}));
 for(const v of [6,14]){go('board','slide 1 s',v,1,x=>({rx:x>.1?1:0}));go('board','slide and steer',v,1,x=>({rx:x>.1?1:0,lx:1}))}
 if('oldGrip' in K){K.oldGrip=true;go('board','old grip: turn 1 s',6,1,()=>({lx:1}));go('snake','old grip: W 6 s',0,6,()=>({motor:1}));K.oldGrip=false;go('board','new grip: turn 1 s',6,1,()=>({lx:1}))}
 K.tick=t;return o.join('\n')}));
await b.close();process.exit()
