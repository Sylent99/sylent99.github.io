/* the right stick alone: revert (flick), powerslide (hold), and what must NOT start one. Fed through the real step at 120 Hz */
import {page,ready} from './srv.mjs';const {b,p}=await page(8341,'?embed&gfx=3',{width:480,height:270});await ready(p);await p.evaluate(()=>postMessage('manca-go','*'));await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>{const K=__dbg.SKATE;K.spawn('board');const G=K.G,S=G.S,out=[],I={body:true,lx:0,ly:0,rx:0,ry:0,sx:0,sy:0,motor:0,brake:0,LT:0,RT:0,A:false,B:false,X:false,Y:false};const home=S.pos.clone();
 const run=(name,sec,f,v=5,o={})=>{K.reset();S.trick=S.manual=S.slide=S.revert=S.swing=null;S.seq=[];S.aHold=null;S.wind=null;S.pos.copy(home);S.vel.set(Math.cos(S.yaw)*v,0,-Math.sin(S.yaw)*v);const Y=S.yaw,p0=S.pos.clone(),ev=[];let r=0,s=0,air=0,man=0,spin=0;
  for(let k=0;k<sec*120;k++){if(!S.air){S.pos.x=p0.x;S.pos.z=p0.z}const i={...I,...o,...f(k/120)};G.step(1/120,i);G.prev=i;if(S.revert&&!r){r=1;ev.push('revert '+(k/120).toFixed(2))}if(S.slide&&S.slide.on&&!s){s=1;ev.push('slide '+(k/120).toFixed(2))}if(!(S.slide&&S.slide.on)&&s===1){s=2;ev.push('slide ends '+(k/120).toFixed(2))}if(S.air&&!air){air=1;ev.push('up '+(k/120).toFixed(2))}if(!S.air&&air===1){air=2;ev.push('down '+(k/120).toFixed(2))}if(S.manual&&!man){man=1;ev.push('manual')}if(S.manual&&S.manual.spin&&!spin){spin=1;ev.push('pivot')}}
  out.push(name.padEnd(34)+(ev.join(', ')||'nothing')+` | speed ${S.vel.length().toFixed(2)} turned ${((S.yaw-Y)*57.3).toFixed(0)}`)};
 const w=(t,a,b)=>t>=a&&t<b;
 run('flick right',1.5,t=>({sx:w(t,.2,.32)?1:0,rx:w(t,.2,.32)?1:0}));run('flick left',1.5,t=>({sx:w(t,.2,.32)?-1:0}));
 run('hold right 1 s',2,t=>({sx:w(t,.2,1.2)?1:0}));run('eased out slowly',2,t=>({sx:w(t,.2,1.2)?Math.min(1,(t-.2)*2.5):0}));
 run('half push (a bump)',1.5,t=>({sx:w(t,.2,1)?.6:0}));run('up and diagonal',1.5,t=>({sx:w(t,.2,1)?.76:0,sy:w(t,.2,1)?.76:0}));
 run('standing still, held',1.5,t=>({sx:w(t,.2,1)?1:0}),0);
 run('left stick carve',1.5,t=>({lx:w(t,.2,1.2)?1:0}));
 run('not in this layout',1.5,t=>({sx:w(t,.2,1.2)?1:0}),5,{body:false});
 run('LT + stick, as before',2,t=>({LT:w(t,.1,1.2)?1:0,sx:w(t,.2,1.2)?1:0}));
 run('RT down + stick',1.5,t=>({RT:w(t,.1,1.2)?1:0,sx:w(t,.2,1.2)?1:0}));
 run('ollie, wound up, held in landing',2.5,t=>{const c=w(t,.2,.9),a=(t-.25)*9;return{A:c,sx:c&&t>.25?Math.sin(a):w(t,.9,2.2)?1:0,sy:c&&t>.25?Math.cos(a):0}});
 run('ollie, let go, flick after',2.5,t=>({A:w(t,.2,.4),sx:w(t,1.6,1.72)?1:0}));
 run('manual + pivot',1.5,t=>({LT:w(t,.1,1.4)?.9:0,RT:w(t,.1,1.4)?.8:0,sx:w(t,.6,1.2)?1:0,rx:w(t,.6,1.2)?1:0}));
 return out.join('\n')}));await b.close();process.exit()
