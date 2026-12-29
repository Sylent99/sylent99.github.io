/* speeding up, rolling on, and quick turns from side to side */
import {page,ready} from './srv.mjs';const {b,p}=await page(8291,'?embed&gfx=3',{width:480,height:270});await ready(p);await p.evaluate(()=>postMessage('manca-go','*'));await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>{const G=__dbg.SKATE.G,S=G.S,B=G.BODY_L,o=[],I={lx:0,ly:0,rx:0,ry:0,sx:0,sy:0,motor:0,brake:0,LT:0,RT:0,LB:false,RB:false,A:false,B:false,X:false,Y:false};__dbg.SKATE.spawn();const p0=S.pos.clone();
 const go=(sec,i,f)=>{for(let k=0;k<sec*120;k++){S.pos.x=p0.x;S.pos.z=p0.z;if(!S.air&&!f?.air)S.pos.y=p0.y;G.step(1/120,{...I,...i});G.prev={...I,...i};f&&f.each&&f.each(k/120)}},v=()=>Math.hypot(S.vel.x,S.vel.z);
 let t5=0,t10=0,t18=0;go(4,{motor:1},{each:t=>{if(!t5&&v()>5)t5=t;if(!t10&&v()>10)t10=t;if(!t18&&v()>18)t18=t}});o.push(`push: 5 m/s after ${t5.toFixed(2)} s, 10 after ${t10.toFixed(2)}, 18 after ${t18.toFixed(2)}, top ${v().toFixed(1)}`);
 const a=v();go(5,{});o.push(`rolling free 5 s: ${a.toFixed(1)} to ${v().toFixed(1)}`);S.vel.setLength(8);G.calm();S.lean=S.leanB=0;
 const L=[];let c=0;for(const x of [1,-1,1]){go(.7,{lx:x},{each:t=>{if(c++%14===0)L.push((B.lean*57).toFixed(0)+'/'+(S.lean*57).toFixed(0)+'/'+(S.lat/9.8).toFixed(1))}})}o.push('quick turns at 8 m/s, every 0.12 s: body/deck/pull '+L.join('  '),'speed after '+v().toFixed(2));
 return o.join('\n')}));await b.close();process.exit()
