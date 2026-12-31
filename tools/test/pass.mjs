/* walks and drives into both sides of every doorway in the house, from both rooms, and counts what gets through the frame. node frames.mjs PORT */
import {page,ready} from './srv.mjs';const {b,p}=await page(+process.argv[2],'?embed&gfx=3',{width:200,height:112});await ready(p);await p.evaluate(()=>postMessage('manca-go','*'));await p.waitForTimeout(5000);
console.log(await p.evaluate(async()=>{const G=__dbg,A=__cars,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY,me=G.me,M=G.MOVER,W=G.BODY_WORLD,o=[],c0=Math.cos(H.rot),s0=Math.sin(H.rot),D=.1;A.tick=()=>{};G.KITCHEN.tick=()=>{};
 const world=(x,z)=>[H.x+c0*x+s0*z,H.z-s0*x+c0*z],c=A.list.find(c=>c.s.mini&&!c.locked);c.engine=true;const res={walk:[0,0],car:[0,0]},bad=[];let k0=0;
 for(const d of G.HOUSE_DOORS){if(d.H!==H||d.garage)continue;if(++k0%6===0)await new Promise(r=>setTimeout(r,0));d.open0=d.open;d.open=1.6;const n=[-d.dir[1],d.dir[0]];
  for(const side of [1,-1]){const cx=d.hinge[0]+d.dir[0]*d.w*.55,cz=d.hinge[1]+d.dir[1]*d.w*.55,[ax,az]=world(cx+n[0]*side*.45,cz+n[1]*side*.45),[bx,bz]=world(cx-n[0]*side*.45,cz-n[1]*side*.45),fl=B+d.y0,L=Math.hypot(bx-ax,bz-az),got=(x,z)=>((x-ax)*(bx-ax)+(z-az)*(bz-az))/L>.55;
   me.x=ax;me.z=az;me.y=W.floor(ax,az,fl+.1,.3);M.reset();me.yaw=Math.atan2(-(bx-ax),-(bz-az));let t=false;for(let i=0;i<150&&!t;i++){M.tick(1/60,{f:1,s:0,run:true,jump:false,duck:false,boost:1});t=got(me.x,me.z)}res.walk[0]++;if(!t){res.walk[1]++;bad.push('walk blocked '+d.name+' '+side+' w '+d.w.toFixed(2)+(d.fold?' folding':''))}
   c.place(ax/D,az/D,Math.atan2(bx-ax,bz-az),fl/D);t=false;Object.assign(c.in,{gas:1,brake:0,steer:0});for(let i=0;i<150&&!t;i++){c.moves(1/60);for(let j=0;j<4;j++)c.step(1/240);c.solid();t=got(c.p.x*D,c.p.z*D)}res.car[0]++;if(!t){res.car[1]++;bad.push('car blocked '+d.name+' '+side)}}
  d.open=d.open0}
 return JSON.stringify(res)+'\n'+bad.join('\n')}));await b.close();process.exit()
