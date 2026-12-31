/* walks and drives into both sides of every doorway in the house, from both rooms, and counts what gets through the frame. node frames.mjs PORT */
import {page,ready} from './srv.mjs';const {b,p}=await page(+process.argv[2],'?embed&gfx=3',{width:200,height:112});await ready(p);await p.evaluate(()=>postMessage('manca-go','*'));await p.waitForTimeout(5000);
console.log(await p.evaluate(async()=>{const G=__dbg,A=__cars,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY,me=G.me,M=G.MOVER,W=G.BODY_WORLD,o=[],c0=Math.cos(H.rot),s0=Math.sin(H.rot),D=.1;A.tick=()=>{};G.KITCHEN.tick=()=>{};
 const world=(x,z)=>[H.x+c0*x+s0*z,H.z-s0*x+c0*z],c=A.list.find(c=>c.s.mini&&!c.locked);c.engine=true;const res={walk:[0,0],car:[0,0]},bad=[];let k0=0;
 for(const d of G.HOUSE_DOORS){if(d.H!==H||d.garage)continue;if(++k0%6===0)await new Promise(r=>setTimeout(r,0));d.open0=d.open;d.open=1.6;const n=[-d.dir[1],d.dir[0]];
  for(const e of [0,1])for(const side of [1,-1])for(const off of [.03,.06]){const t=e?d.w+off:-off,cx=d.hinge[0]+d.dir[0]*t,cz=d.hinge[1]+d.dir[1]*t,a=[cx+n[0]*side*.5,cz+n[1]*side*.5],q=[cx-n[0]*side*.5,cz-n[1]*side*.5],[ax,az]=world(...a),[bx,bz]=world(...q),fl=B+d.y0;
   const past=(x,z)=>{const [ux,uz]=[x-H.x,z-H.z],lx=c0*ux-s0*uz,lz=s0*ux+c0*uz,u=(lx-cx)*n[0]+(lz-cz)*n[1],al=(lx-d.hinge[0])*d.dir[0]+(lz-d.hinge[1])*d.dir[1];return {u:u*-side,al}};
   /* through: it got to the other side while still in line with the frame, not by the opening */
   {me.x=ax;me.z=az;me.y=W.floor(ax,az,fl+.1,.3);M.reset();me.yaw=Math.atan2(-(bx-ax),-(bz-az));let thru=false;for(let i=0;i<120&&!thru;i++){M.tick(1/60,{f:1,s:0,run:true,jump:false,duck:false,boost:1});const r=past(me.x,me.z);if(r.u>.02&&(r.al<-.005||r.al>d.w+.005)&&Math.abs(r.al-t)<.12)thru=true}res.walk[0]++;if(thru){res.walk[1]++;if(bad.length<14)bad.push('walk '+d.name+' '+e+' '+side+' '+off)}}
   {c.place(ax/D,az/D,Math.atan2(bx-ax,bz-az),(fl)/D);let thru=false;Object.assign(c.in,{gas:1,brake:0,steer:0});for(let i=0;i<110&&!thru;i++){c.moves(1/60);for(let j=0;j<4;j++)c.step(1/240);c.solid();const r=past(c.p.x*D,c.p.z*D);if(r.u>.03&&(r.al<-.005||r.al>d.w+.005)&&Math.abs(r.al-t)<.06)thru=true}res.car[0]++;if(thru){res.car[1]++;if(bad.length<14)bad.push('car '+d.name+' '+e+' '+side+' '+off)}}}
  d.open=d.open0}
 return JSON.stringify(res)+'\n'+bad.join('\n')}));await b.close();process.exit()
