/* the foot push: launch speed with and without it, does the planted foot stay put on the ground, do joints pop, does a trick cancel it; and pictures from the side (PIC=1) */
import {page,ready} from './srv.mjs';import fs from 'fs';const {b,p}=await page(8351,'?embed&gfx=3',{width:480,height:360});p.on('pageerror',e=>console.log('ERR',e.message));await ready(p);await p.evaluate(()=>postMessage('manca-go','*'));await p.waitForTimeout(3500);
console.log(await p.evaluate(()=>{const K=__dbg.SKATE;K.spawn('board');K.tick=()=>{};const G=K.G,S=G.S,KK=G.KK,out=[],I={lx:0,ly:0,rx:0,ry:0,sx:0,sy:0,motor:0,brake:0,LT:0,RT:0,A:false,B:false,X:false,Y:false};const home=S.pos.clone();
 /* the game leaves the group shrunk to toy size: back to real size for measuring */
 {let r=G.pivot;while(r.parent&&r.parent.type!=='Scene')r=r.parent;r.scale.setScalar(1);r.updateMatrixWorld(true)}
 const run=(name,sec,f,v=0,o={})=>{K.reset();S.pos.copy(home);S.vel.set(Math.cos(S.yaw)*v,0,-Math.sin(S.yaw)*v);KK.st='on';KK.w=KK.open=KK.mid=KK.fold=0;KK.last=-9;KK.ask=-9;KK.st='on';let dl=0,last='on',was=null,vel={},ev=[],slip=0,pj=0,pjn='',reach=0,far=0,at={},gp=null;
  for(let k=0;k<sec*60;k++){for(let q=0;q<2;q++){if(!S.air){far+=Math.hypot(S.vel.x,S.vel.z)/120;S.pos.x=home.x;S.pos.z=home.z}const i={...I,...f((k*2+q)/120)};G.step(1/120,i);G.prev=i}
   if(o.noKick){}const v=Math.hypot(S.vel.x,S.vel.z);for(const m of [.25,.5,1,1.5])if(!at[m]&&k/60>=m)at[m]=v.toFixed(1);
   if(KK.st!==last){ev.push(KK.st+' '+(k/60).toFixed(2));last=KK.st}G.pose();G.riderPose(1/60);
   const leg=(a,b)=>G.J[a].distanceTo(G.J[b]);if(KK.st==='down')dl=Math.max(dl,leg('hipB','footB'));reach=Math.max(reach,leg('hipB','footB'),leg('hipF','footF'));
   const c0=Math.cos(S.yaw),s0=Math.sin(S.yaw);
   for(const j of ['elF','elB','wrF','wrB','kneeF','kneeB','footF','footB','chest']){const d=G.J[j].clone().sub(G.J.hips),q=[d.x*c0-d.z*s0,d.y,d.x*s0+d.z*c0];if(was&&was[j]&&k>3){const u=q.map((x,m)=>(x-was[j][m])*60);if(vel[j]){const z=Math.hypot(...u.map((x,m)=>x-vel[j][m]));if(z>pj){pj=z;pjn=j+' '+(k/60).toFixed(2)+' '+KK.st}}vel[j]=u}was=was||{};was[j]=q}}
  out.push(name.padEnd(26)+`speed ${JSON.stringify(at)} | ${ev.join(', ')||'foot stays on'} | sharpest ${pj.toFixed(1)} m/s (${pjn}) | longest leg while down ${dl.toFixed(2)} of .88`)};
 const w=(t,a,b)=>t>=a&&t<b;
 run('stick held from standing',2.5,t=>({motor:1}));run('one tap from standing',2.5,t=>({X:w(t,.1,.18)}));run('taps every .9 s',4,t=>({X:t%.9>.1&&t%.9<.18}));run('tap at 5',2,t=>({X:w(t,.1,.18)}),5);run('tap at 12',1.5,t=>({X:w(t,.1,.18)}),12);
 run('push then ollie at once',2,t=>({motor:1,A:w(t,.15,.4)}));run('tap, tap = trick',2,t=>({X:w(t,.1,.16),A:w(t,.22,.3)}),3);run('push, brake',2,t=>({motor:w(t,0,.25)?1:0,brake:w(t,.25,1)?1:0}));run('rolling backwards, held',2,t=>({motor:1}),-2);run('carving while pushing',2.5,t=>({motor:1,lx:1}));
 G.KICK.UNDER=0;out.push('--- no foot, as it was');run('stick held from standing',2.5,t=>({motor:1}));run('one tap from standing',2.5,t=>({X:w(t,.1,.18)}));run('push then ollie at once',2,t=>({motor:1,A:w(t,.15,.4)}));run('tap, tap = trick',2,t=>({X:w(t,.1,.16),A:w(t,.22,.3)}),3);run('push, brake',2,t=>({motor:w(t,0,.25)?1:0,brake:w(t,.25,1)?1:0}));G.KICK.UNDER=8;
 return out.join('\n')}));
if(process.env.PIC){const dir='/home/claude/work/k/';fs.mkdirSync(dir,{recursive:true});
 await p.evaluate(()=>{const G0=__dbg,K=G0.SKATE,G=K.G;K.tick=()=>{};window.__set=t=>{const S=G.S,KK=G.KK;K.reset();KK.st='on';KK.w=KK.open=KK.mid=KK.fold=KK.foldV=KK.turn=KK.late=KK.heel=0;KK.last=KK.ask=-9;const h=S.pos.clone(),I={lx:0,ly:0,rx:0,ry:0,sx:0,sy:0,motor:0,brake:0,LT:0,RT:0,A:false,B:false,X:false,Y:false};for(let k=0;k<t*120;k++){S.pos.x=h.x;S.pos.z=h.z;const i={...I,X:k/120>.1&&k/120<.18};G.step(1/120,i);G.prev=i;if(k%2){G.pose();G.riderPose(1/60)}}S.pos.x=h.x;S.pos.z=h.z;G.pose();G.riderPose(1/60);
   const J=G.J,o={};for(const j of ['hipF','kneeF','ankF','hipB','kneeB','ankB','hips','chest','neck','head','shF','elF','wrF','shB','elB','wrB','toeF','toeB'])if(J[j])o[j]=(/toe/.test(j)?J['ank'+j[3]].clone().addScaledVector(J[j],.2):J[j].clone()).sub(h);const c=Math.cos(S.yaw),q=Math.sin(S.yaw);for(const j in o){const v=o[j];o[j]=[v.x*c-v.z*q,v.y,v.x*q+v.z*c]}return {o,st:KK.st,v:S.vel.length()}}});
 const T=[0,.16,.22,.28,.34,.4,.46,.52,.6,.7,.8,.9,1,1.2],F=[];for(const t of T)F.push({t,...await p.evaluate(t=>__set(t),t)});fs.writeFileSync(dir+'f.json',JSON.stringify(F))}
await b.close();process.exit()
