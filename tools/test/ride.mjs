import {page,ready} from './srv.mjs';const {b,p}=await page(+process.argv[2],'?embed&gfx=3',{width:560,height:380});await ready(p);await p.evaluate(()=>postMessage('manca-go','*'));await p.waitForTimeout(6000);
const id=process.argv[3]||'cruiser',want=(process.argv[4]||'side,top,back,front').split(',');
await p.evaluate(async(id)=>{const A=__cars,G=__dbg,H=G.HOUSES.find(h=>h.id==='victorian'),B=H.baseY,me=G.me;const T0=A.tick,AF=A.after;G.KITCHEN.tick=()=>{};A.clear();for(const d of document.querySelectorAll('body>div'))if(/Unitblock/.test(d.style.fontFamily||d.style.font))d.style.visibility='hidden';
 const c=window.__c=A.little(id,H.x+1.0,H.z-6.4,Math.PI/2,B-.3);for(let i=0;i<300&&!c.ready;i++)await new Promise(r=>setTimeout(r,20));for(let i=0;i<60;i++)T0(1/60,0);
 let sc=c.root;while(sc.parent)sc=sc.parent;await new Promise(r=>{sc.onBeforeRender=(a,s,cam)=>{if(cam.isPerspectiveCamera&&!window.__cam&&cam.getWorldPosition(cam.position.clone()).distanceTo(G.U.cam.value)<1e-6&&cam.fov>50&&cam.fov<89){window.__cam=cam;r()}}});
 window.__n=0;window.__v=null;window.__in=null;A.tick=(dt,T)=>{while(window.__n>0){window.__n--;T0(1/60,T);if(window.__in)Object.assign(c.in,window.__in)}};
 A.after=()=>{AF();const v=window.__v;if(!v)return;const cam=window.__cam,q=c.p.clone().multiplyScalar(.1),f=c.fwd,l=c.left;cam.position.copy(q).addScaledVector(f,v[0]).addScaledVector(l,v[1]);cam.position.y+=v[2];const d=q.clone().addScaledVector(f,v[3]||0);d.y+=v[4]===undefined?.03:v[4];cam.lookAt(d);cam.fov=v[5]||34;cam.updateProjectionMatrix();cam.updateMatrixWorld()};
 const f=c.fwd,l=c.left;me.x=c.p.x*.1-f.x*.12+l.x*.34;me.z=c.p.z*.1-f.z*.12+l.z*.34;me.y=B-.34;me.yaw=Math.atan2(-(c.p.x*.1-me.x),-(c.p.z*.1-me.z));me.pitch=-.2},id);await p.waitForTimeout(1200);
const V={side:[.02,-.42,.1,0,.03],top:[0,-.02,.5,0,0],back:[-.42,.14,.16,0,.03],front:[.42,.16,.12,0,.04],chase:null};
const shot=async(n,v,k=0)=>{await p.evaluate(([v,k])=>{window.__v=v;window.__n=k},[v,k]);await p.waitForTimeout(1100);await p.screenshot({path:'/tmp/r_'+n+'.png'})};
await p.evaluate(()=>{__cars.enter(__c)});await p.waitForTimeout(400);
if(want.includes('mount')){for(let i=0;i<8;i++){await shot('m'+i,[-.35,.42,.2,0,.04,40],i?4:52);console.log(i,await p.evaluate(()=>__c.mount?__c.mount.t.toFixed(2)+' of '+(__c.mount.end||0).toFixed(2):'on'))}}
await p.evaluate(()=>{window.__n=150});await p.waitForTimeout(1200);console.log('mounted',await p.evaluate(()=>!__c.mount+' edge '+__c.shape.edge.toFixed(2)+' tail '+__c.shape.tail.toFixed(2)+' top '+__c.shape.top.toFixed(2)));
for(const n of want)if(V[n]!==undefined&&n!=='mount')await shot(n,V[n],1);
if(want.includes('turn')){await p.evaluate(()=>{window.__in={gas:1,steer:1}});await shot('turn',[-.42,-.1,.2,0,.03],70);await p.evaluate(()=>{window.__in=null})}
if(want.includes('eyes')){await p.evaluate(()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'KeyX'}))});await shot('eyes',null,30)}
await b.close();process.exit()
