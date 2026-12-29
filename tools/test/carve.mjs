import {page,ready} from './srv.mjs';const {b,p}=await page(8272,'?embed&gfx=2',{width:640,height:400});await ready(p);
console.log(await p.evaluate(()=>{const A=AudioContext.prototype,o=A.createBufferSource;return 'ok'}));
await p.evaluate(()=>postMessage('manca-go','*'));await p.waitForTimeout(3000);
const tick=(sec,keys)=>p.evaluate(([sec,keys])=>{const K=__dbg.SKATE;for(const c of keys)dispatchEvent(new KeyboardEvent('keydown',{code:c}));const t=K._t||K.tick;K._t=t;K.tick=()=>t(0);let nm='';for(let i=0;i<sec*60;i++){t(1/60)}for(const c of keys)dispatchEvent(new KeyboardEvent('keyup',{code:c}));return [K.S.vel.length().toFixed(2),(K.S.lean*57).toFixed(0),(K.G.RIG.body*57).toFixed(0),K.S.air,document.querySelector('.sk8').textContent]},[sec,keys]);
await p.evaluate(()=>{const G=__dbg,H=G.HOUSES.find(h=>h.id==='victorian'),me=G.me;G.setHour(13);G.BODY.set(2);G.BODY.k=1;G.BODY.c=1/24;me.x=H.x;me.z=H.z+2.6;me.y=G.BODY_WORLD.floor(me.x,me.z,(H.baseY||0)+.3,.35);me.yaw=0;me.pitch=-.6;G.MOVER.reset();G.SKATE.spawn()});await p.waitForTimeout(3000);
const G0=()=>p.evaluate(()=>{const K=__dbg.SKATE;K.reset()});
const snap=async n=>{await p.waitForTimeout(5000);await p.screenshot({path:n+'.png',timeout:90000})};
console.log('roll slow',await tick(.22,['KeyW']));console.log('slow right',await tick(.5,['KeyD']));await snap('c1');await G0();
await tick(.22,['KeyW']);console.log('slow left',await tick(.5,['KeyA']));await snap('c2');await G0();
const fast=v=>p.evaluate(v=>{const S=__dbg.SKATE.S,q=Math.hypot(S.vel.x,S.vel.z)||1;const c=Math.cos(S.yaw),n=-Math.sin(S.yaw);S.vel.x=c*v;S.vel.z=n*v},v);
await fast(8);console.log('fast right',await tick(.6,['KeyD']));await snap('c3');await G0();await fast(8);console.log('fast left',await tick(.6,['KeyA']));await snap('c4');await G0();
await fast(4);console.log('pop',await tick(.1,['Space']),await tick(.12,[]),await tick(.05,['KeyL']),await tick(.9,[]));
await b.close();process.exit()
