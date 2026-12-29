/* every car round a circle at full steering: how sideways it goes, how hard it turns, how far it tips */
import {page,ready} from './srv.mjs';const {b,p}=await page(8301,'?embed&gfx=3',{width:320,height:180});await ready(p);await p.evaluate(()=>postMessage('manca-go','*'));await p.waitForTimeout(3000);
const SETS=JSON.parse(process.env.SETS||'[{}]');
console.log(await p.evaluate(async SETS=>{const A=__cars,G=__dbg,out=[],H=G.HOUSES.find(h=>h.id==='victorian'),me=G.me;me.x=H.x;me.z=H.z+2.6;me.y=G.BODY_WORLD.floor(me.x,me.z,(H.baseY||0)+.3,.35);G.BODY.i=1;G.BODY.k=G.BODY.want=G.BODY.c=.1;A.scale(.1);const base={...A.FEEL};
 for(const id of (A.LIST.map(c=>c.id))){A.clear();const c=A.spawn(id);if(!c){out.push(id+' no room');continue}for(let i=0;i<100&&!c.ready;i++)await new Promise(r=>setTimeout(r,50));const p0=c.p.clone(),q0=c.q.clone();
  for(const F of SETS){Object.assign(A.FEEL,base,F);let l='';for(const v of [8,15,25]){c.p.copy(p0);c.q.copy(q0);c.w.set(0,0,0);c.v.copy(c.fwd).multiplyScalar(v);c.st=0;c.engine=true;c.gear=2;c.drift=c.hook=null;let slip=0,tip=1,yaw=0,n=0;
    for(let i=0;i<240*3;i++){c.in.steer=1;c.in.gas=.3;c.in.brake=0;c.in.hand=false;c.p.x=p0.x;c.p.z=p0.z;c.step(1/240);const s=Math.hypot(c.v.x,c.v.z)||1;c.v.x*=v/s;c.v.z*=v/s;tip=Math.min(tip,c.up.y);if(i>480){n++;const f=c.fwd;slip+=Math.abs(Math.atan2(c.v.x*f.z-c.v.z*f.x,c.v.x*f.x+c.v.z*f.z));yaw+=Math.abs(c.w.y)}}
    l+=` | ${v}: slip ${(slip/n*57).toFixed(0)} turn ${(yaw/n*v/9.81).toFixed(2)}g tip ${(Math.acos(Math.min(1,tip))*57).toFixed(0)}`}out.push(id.padEnd(9)+JSON.stringify(F)+l)}}
 return out.join('\n')},SETS));await b.close();process.exit()
