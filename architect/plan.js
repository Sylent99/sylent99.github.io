// plan.js: turns a house plan (Ironclad "house_plan" format 1, centimetres) into House Maker boxes (metres).
// MIT, Sylent99. The house is built by rules, not placed by hand:
//   walls    = each storey's mass minus its rooms (whatever isn't a room is wall: exterior, partitions, chimneys),
//              minus porch cuts and stairwells;
//   openings = holes cut through those walls (side = outside wall of a room; between = the wall between two rooms),
//              then filled: glass for windows, a swinging leaf for doors, columns for a colonnade;
//   floors   = one per room, finished by the room's floor (oak for public rooms, pine for service rooms...);
//   stairs   = one box per riser, plus the half-landing.
// Plan frame: x along the front (left to right facing the house), y from the front face toward the back, z up from
// the first floor. House Maker frame: x right, y up from the ground, z toward the front.
export const PALETTE={
 'cladding.siding':'#d8cdbb','cladding.foundation':'#8d8a92','cladding.brick':'#8a5a4e','plaster':'#e3d9cc',
 'floor.oak':'#a8774f','floor.pine':'#c99a63','floor.wet':'#cfd3d2','floor.concrete':'#8d8a92','floor.slab':'#6f6672',
 'trim.paint':'#efe8da','trim.birch':'#d9b98c','door':'#6a3f4a','stair':'#9b6a45','chimney':'#7c4a42',
 'porch.deck':'#9a8f86','roof.main':'#5a4a52','roof.flashing':'#7d7480','glass':{color:'#9db9d6',opacity:0.45}
};
const M=v=>Math.round(v)/100; // cm -> m, to the cm

export function planToParts(plan){
 const warns=[],parts=[];
 const G=plan.grade_z??-91;
 // a plan-space box (cm) -> a House Maker part
 const add=(id,mat,x0,y0,z0,x1,y1,z1,extra)=>{
  if(x1-x0<0.5||y1-y0<0.5||z1-z0<0.5)return;
  const ex=Object.assign({},extra||{});if(!ex.lv&&z0>=540)ex.lv='attic';   // roof-level pieces hide with the attic in the cutaway
  parts.push(Object.assign({id,mat,from:[M(x0),M(z0-G),M(-y1)],size:[M(x1-x0)||0.01,M(z1-z0)||0.01,M(y1-y0)||0.01]},ex));
 };
 const levels={};(plan.levels||[]).forEach(l=>levels[l.id]=l);
 const lvOrder=(plan.levels||[]).map(l=>l.id);
 const rooms=plan.rooms||[],roomById={};rooms.forEach(r=>roomById[r.id]=r);
 const W=plan.walls||{exterior:16.5,partition:14};

 // 2D rectangle minus rectangle
 const sub2=(a,b)=>{const [ax0,ay0,ax1,ay1]=a,[bx0,by0,bx1,by1]=b;
  if(bx0>=ax1||bx1<=ax0||by0>=ay1||by1<=ay0)return [a];
  const o=[];if(bx0>ax0)o.push([ax0,ay0,bx0,ay1]);if(bx1<ax1)o.push([bx1,ay0,ax1,ay1]);
  const x0=Math.max(ax0,bx0),x1=Math.min(ax1,bx1);if(by0>ay0)o.push([x0,ay0,x1,by0]);if(by1<ay1)o.push([x0,by1,x1,ay1]);return o};
 // 3D box minus box (boxes as [x0,y0,z0,x1,y1,z1])
 const sub3=(a,b)=>{
  if(b[0]>=a[3]||b[3]<=a[0]||b[1]>=a[4]||b[4]<=a[1]||b[2]>=a[5]||b[5]<=a[2])return [a];
  const o=[];let [x0,y0,z0,x1,y1,z1]=a;
  if(b[0]>x0){o.push([x0,y0,z0,b[0],y1,z1]);x0=b[0]}
  if(b[3]<x1){o.push([b[3],y0,z0,x1,y1,z1]);x1=b[3]}
  if(b[1]>y0){o.push([x0,y0,z0,x1,b[1],z1]);y0=b[1]}
  if(b[4]<y1){o.push([x0,b[4],z0,x1,y1,z1]);y1=b[4]}
  if(b[2]>z0)o.push([x0,y0,z0,x1,y1,b[2]]);
  if(b[5]<z1)o.push([x0,y0,b[5],x1,y1,z1]);
  return o};

 // stairwells: the footprint of every flight of a stair, opened in the floors above its foot
 const wells=[];
 (plan.stairs||[]).forEach(s=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,zb=1e9,zt=-1e9;
  (s.flights||[]).forEach(f=>{const len=f.risers*f.run,ya=f.dir==='-y'?f.y_start-len:f.y_start,yb=f.dir==='-y'?f.y_start:f.y_start+len;
   x0=Math.min(x0,f.x0);x1=Math.max(x1,f.x1);y0=Math.min(y0,ya);y1=Math.max(y1,yb);zb=Math.min(zb,f.base_z);zt=Math.max(zt,f.base_z+f.risers*f.rise)});
  wells.push({id:s.id,rect:[x0,y0,x1,y1],zb,zt})});

 // the height a room's floor really sits at (a half-landing sits where its flight ends, not at the storey floor)
 const roomFloor=r=>{const L=levels[r.level];let z=L?L.floor_z:0;
  if(r.kind==='landing')(plan.stairs||[]).forEach(s=>(s.flights||[]).forEach(f=>{if(f.base_z>z-120&&f.base_z<z)z=f.base_z}));
  return z};

 // ---- walls, storey by storey
 const wallBoxes=[]; // {box,mat,lv}
 lvOrder.forEach((lid,li)=>{
  if(lid==='cellar'||lid==='attic')return; // first pass: the two lived-in storeys
  const L=levels[lid],next=levels[lvOrder[li+1]];
  const lvRooms=rooms.filter(r=>r.level===lid);
  (plan.masses||[]).forEach(m=>{
   if(m.z1<=L.floor_z+1)return; // this mass doesn't reach this storey
   const roof=(plan.roofs||[]).find(r=>r.id===m.id);
   const zTop=next&&next.floor_z<m.z1?next.floor_z:(roof?roof.base_z:m.z1);
   let pcs=[m.rect];
   lvRooms.forEach(r=>pcs=pcs.flatMap(p=>sub2(p,r.rect)));
   wells.forEach(w=>{if(w.zb<L.floor_z-1&&w.zt>=L.floor_z-80)pcs=pcs.flatMap(p=>sub2(p,w.rect))});
   // mass faces shared with a bigger mass get no wall of their own (the main block's wall is already there)
   pcs.forEach(p=>{
    const [x0,y0,x1,y1]=p,touch=(r,e)=>x0<=r[2]+e&&x1>=r[0]-e&&y0<=r[3]+e&&y1>=r[1]-e;
    const ext=x0<=m.rect[0]+0.1||y0<=m.rect[1]+0.1||x1>=m.rect[2]-0.1||y1>=m.rect[3]-0.1||(plan.cuts||[]).some(c=>c.z1>L.floor_z&&c.z0<zTop&&touch(c.rect,0.5));
    const chim=(plan.chimneys||[]).some(c=>x0>=c.rect[0]-1&&x1<=c.rect[2]+1&&y0>=c.rect[1]-1&&y1<=c.rect[3]+1);
    wallBoxes.push({box:[x0,y0,L.floor_z,x1,y1,zTop],mat:chim?'chimney':ext?'cladding.siding':'plaster',lv:lid});
   });
  });
 });

 // porch cuts are 3D: a recessed porch takes out the walls only between its floor and its ceiling
 const clear=[];
 (plan.cuts||[]).forEach(c=>clear.push([c.rect[0],c.rect[1],c.z0,c.rect[2],c.rect[3],c.z1]));
 // stairs need room: under each tread down to its underside, and 2.1 m of headroom above it
 const HEAD=210,TREAD=22;
 (plan.stairs||[]).forEach(s=>{if(s.id==='cellar')return;(s.flights||[]).forEach(f=>{
  for(let k=0;k<f.risers;k+=2){const n=Math.min(2,f.risers-k),ya=f.dir==='-y'?f.y_start-(k+n)*f.run:f.y_start+k*f.run;
   clear.push([f.x0,ya,f.base_z+k*f.rise-TREAD,f.x1,ya+n*f.run,f.base_z+(k+n)*f.rise+HEAD])}})});
 // a half-landing is open space from its underside up through the headroom
 rooms.filter(r=>r.kind==='landing').forEach(r=>{const z=roomFloor(r);clear.push([r.rect[0],r.rect[1],z-25,r.rect[2],r.rect[3],z+HEAD])});
 {let out=[];wallBoxes.forEach(w=>{let bs=[w.box];clear.forEach(c=>bs=bs.flatMap(b=>sub3(b,c)));bs.forEach(b=>out.push({...w,box:b}))});wallBoxes.length=0;out.forEach(w=>wallBoxes.push(w))}

 // ---- openings: cut, then fill
 const holes=[],fills=[];
 (plan.openings||[]).forEach((o,i)=>{
  const L=levels[o.level];if(!L||o.level==='cellar')return;
  const base=o.room&&roomById[o.room]?roomFloor(roomById[o.room]):L.floor_z;
  const z0=base+(o.sill||0),z1=z0+Math.min(o.height||200,o.height_cap||1e9),c=o.centre,w=o.width/2;
  let box=null,along=null; // along: 'x' = the wall runs along x
  if(o.between){
   const a=roomById[o.between[0]],b=roomById[o.between[1]];if(!a||!b){warns.push('opening '+i+': unknown room');return}
   const A=a.rect,B=b.rect;
   if(A[2]<=B[0]+1||B[2]<=A[0]+1){const g0=Math.min(A[2],B[2]),g1=Math.max(A[0],B[0]);box=[Math.min(g0,g1)-1,c-w,z0,Math.max(g0,g1)+1,c+w,z1];along='y'}
   else{const g0=Math.min(A[3],B[3]),g1=Math.max(A[1],B[1]);box=[c-w,Math.min(g0,g1)-1,z0,c+w,Math.max(g0,g1)+1,z1];along='x'}
  }else if(o.room&&o.side){
   const r=roomById[o.room];if(!r){warns.push('opening '+i+': unknown room '+o.room);return}
   const R=r.rect,T=40; // reach through the outside wall
   if(o.side==='front'){box=[c-w,R[1]-T,z0,c+w,R[1]+1,z1];along='x'}
   else if(o.side==='back'){box=[c-w,R[3]-1,z0,c+w,R[3]+T,z1];along='x'}
   else if(o.side==='left'){box=[R[0]-T,c-w,z0,R[0]+1,c+w,z1];along='y'}
   else {box=[R[2]-1,c-w,z0,R[2]+T,c+w,z1];along='y'}
  }else return;
  holes.push(box);fills.push({o,box,along,i});
 });
 let walls=wallBoxes.map(w=>({...w}));
 holes.forEach(h=>{const out=[];walls.forEach(w=>sub3(w.box,h).forEach(b=>out.push({...w,box:b})));walls=out});
 walls.forEach((w,i)=>add('wall_'+w.lv+'_'+i,w.mat,...w.box,{lv:w.lv}));


 // ---- fill the holes. The wall the hole went through decides where the pane / leaf sits (mid-thickness).
 // Doors follow house rules: outside doors swing in; between rooms the door swings into the room you're entering
 // (not into a hall, passage or landing), a bath takes the swing, a closet never does (its door swings out into the
 // room); otherwise the bigger room takes it. The hinge goes at the end nearer that room's corner, so the open door
 // folds back against the wall instead of blocking the room.
 const TAKES={hall:0,passage:0,landing:0,closet:-1,bath:4};
 const score=r=>r.kind in TAKES?TAKES[r.kind]:2;
 const area=r=>(r.rect[2]-r.rect[0])*(r.rect[3]-r.rect[1]);
 fills.forEach(({o,box,along,i})=>{
  const lv=o.level,[x0,y0,z0,x1,y1,z1]=box;
  let lo=1e9,hi=-1e9;
  wallBoxes.forEach(w=>{const b=w.box;if(b[0]<x1&&b[3]>x0&&b[1]<y1&&b[4]>y0&&b[2]<z1&&b[5]>z0){
   if(along==='x'){lo=Math.min(lo,Math.max(b[1],y0));hi=Math.max(hi,Math.min(b[4],y1))}else{lo=Math.min(lo,Math.max(b[0],x0));hi=Math.max(hi,Math.min(b[3],x1))}}});
  if(!(lo<hi)){warns.push((o.room||o.between.join('/'))+' '+o.kind+' at '+o.centre+': no wall there');return}
  const m=(lo+hi)/2,span=along==='x'?[x0,x1]:[y0,y1];
  // P: a box given along-wall range [a0,a1], across range [b0,b1] and height
  const P=(id,mat,a0,a1,b0,b1,zz0,zz1,ex)=>along==='x'?add(id,mat,a0,b0,zz0,a1,b1,zz1,ex):add(id,mat,b0,a0,zz0,b1,a1,zz1,ex);
  const kind=o.kind;
  if(/window/.test(kind)){
   // units side by side (a triple window is three), each with an upper and a lower sash: lights [[cols,rows],[cols,rows]]
   const units=o.units||[{width:o.width,lights:o.lights||[[1,1],[1,1]]}];
   const sum=units.reduce((t,u)=>t+u.width,0),gap=Math.max(0,(o.width-sum)/(units.length+1));
   P('casing_'+i+'_l','trim.paint',span[0]-6,span[0],lo-2,hi+2,z0-4,z1+6,{lv});P('casing_'+i+'_r','trim.paint',span[1],span[1]+6,lo-2,hi+2,z0-4,z1+6,{lv});
   P('casing_'+i+'_t','trim.paint',span[0]-6,span[1]+6,lo-2,hi+2,z1,z1+8,{lv});P('sill_'+i,'trim.paint',span[0]-8,span[1]+8,lo-5,hi+5,z0-5,z0,{lv});
   let a=span[0]+gap;
   units.forEach((u,k)=>{
    const b=a+u.width,id='win_'+i+'_'+k;
    P(id,'glass',a,b,m-1,m+1,z0,z1,{lv});
    if(k>0)P(id+'_mullion','trim.paint',a-gap-1,a+1,m-4,m+4,z0,z1,{lv});
    const L2=u.lights||[[1,1],[1,1]],sashes=L2.length===2&&Array.isArray(L2[0])?L2:[L2];
    const zs=sashes.length===2?[[(z0+z1)/2,z1],[z0,(z0+z1)/2]]:[[z0,z1]];
    if(sashes.length===2)P(id+'_rail','trim.paint',a,b,m-3,m+3,(z0+z1)/2-2,(z0+z1)/2+2,{lv});
    sashes.forEach(([cols,rows],q)=>{const [za,zb]=zs[q];
     for(let c2=1;c2<cols;c2++){const xx=a+(b-a)*c2/cols;P(id+'_mv'+q+c2,'trim.paint',xx-1,xx+1,m-2,m+2,za,zb,{lv})}
     for(let r2=1;r2<rows;r2++){const zz=za+(zb-za)*r2/rows;P(id+'_mh'+q+r2,'trim.paint',a,b,m-2,m+2,zz-1,zz+1,{lv})}});
    a=b+gap});
   return;
  }
  if(/door/.test(kind)){
   // which room the door swings into, and which side of the wall that is (u = +1: the side with bigger x / y)
   let tgt;
   if(o.between){const a=roomById[o.between[0]],b=roomById[o.between[1]];tgt=score(a)!==score(b)?(score(a)>score(b)?a:b):(area(a)>=area(b)?a:b)}
   else tgt=roomById[o.room];
   const tc=along==='x'?(tgt.rect[1]+tgt.rect[3])/2:(tgt.rect[0]+tgt.rect[2])/2,u=tc>m?1:-1;
   const ra=along==='x'?[tgt.rect[0],tgt.rect[2]]:[tgt.rect[1],tgt.rect[3]];
   const lowHinge=(span[0]-ra[0])<=(ra[1]-span[1]);
   const glazed=/french|glazed|front/.test(kind+(o.part||''));
   let leaves;
   if(kind==='front_door'){const lw=o.leaf?o.leaf.width:91.4,a=(span[0]+span[1]-lw)/2;leaves=[[a,lw,lowHinge]];
    P('sidelight_'+i+'_l','glass',span[0],a,m-1,m+1,z0,z1,{lv});P('sidelight_'+i+'_r','glass',a+lw,span[1],m-1,m+1,z0,z1,{lv});
    P('sidebar_'+i+'_l','trim.paint',a-4,a,lo-2,hi+2,z0,z1,{lv});P('sidebar_'+i+'_r','trim.paint',a+lw,a+lw+4,lo-2,hi+2,z0,z1,{lv})}
   else if(/pair/.test(kind)){const h=(span[1]-span[0])/2;leaves=[[span[0],h,true],[span[0]+h,h,false]]}
   else leaves=[[span[0],span[1]-span[0],lowHinge]];
   leaves.forEach(([a,len,low],k)=>{
    const ha=low?a:a+len,sdir=low?1:-1;
    const ang=(along==='x'?u*sdir:-u*sdir)*90;
    const hinge=along==='x'?[M(ha),M(-m)]:[M(m),M(-ha)];
    P('door_'+i+'_'+k,glazed?'trim.paint':'door',a+0.5,a+len-0.5,m-2.2,m+2.2,z0,z1-0.5,{lv,door:{hinge,open:ang},into:tgt.id,room:'door into '+(tgt.name||tgt.id)});
   });
   P('head_'+i,'trim.paint',span[0]-6,span[1]+6,lo-2,hi+2,z1,z1+8,{lv});
   return;
  }
  if(kind==='colonnade'&&o.columns)o.columns.forEach((cx,k)=>P('col_'+i+'_'+k,'trim.paint',cx-14,cx+14,m-14,m+14,z0,z1,{lv}));
  if(kind==='cased_opening'||kind==='colonnade')P('head_'+i,'trim.paint',span[0]-6,span[1]+6,lo-2,hi+2,z1,z1+8,{lv});
 });

 // ---- floors: a structural slab under each storey, a finished floor per room
 lvOrder.forEach(lid=>{
  if(lid==='cellar')return;const L=levels[lid];
  (plan.masses||[]).forEach(m=>{
   if(lid==='attic'?m.z1<L.floor_z-1:m.z1<=L.floor_z+1)return;   // the attic floor is the second storey's ceiling
   let pcs=[m.rect];
   (plan.cuts||[]).forEach(c=>{if(L.floor_z>=c.z0-10&&L.floor_z<=c.z1)pcs=pcs.flatMap(p=>sub2(p,c.rect))});
   wells.forEach(w=>{if(w.zb<L.floor_z-1&&w.zt>=L.floor_z-80)pcs=pcs.flatMap(p=>sub2(p,w.rect))});
   rooms.filter(r=>r.level===lid&&r.kind==='landing').forEach(r=>pcs=pcs.flatMap(p=>sub2(p,r.rect)));
   pcs.forEach((p,k)=>add('slab_'+lid+'_'+m.id+'_'+k,'floor.slab',p[0],p[1],L.floor_z-25,p[2],p[3],L.floor_z,{lv:lid}));
  });
 });
 rooms.forEach(r=>{if(r.level==='cellar'||r.level==='attic')return;const z=roomFloor(r),R=r.rect;
  const mat=PALETTE[r.floor]?r.floor:'floor.pine';
  add('floor_'+r.id,mat,R[0],R[1],z-(r.kind==='landing'?25:0),R[2],R[3],z+2,{lv:r.level,room:r.name||r.id});
 });

 // ---- stairs
 (plan.stairs||[]).forEach(s=>{if(s.id==='cellar')return;
  (s.flights||[]).forEach((f,fi)=>{const lv=f.base_z>=300?'second':'first';
   for(let k=0;k<f.risers;k++){const y0=f.dir==='-y'?f.y_start-(k+1)*f.run:f.y_start+k*f.run;
    const top=f.base_z+(k+1)*f.rise; // a tread with its riser and the stringer under it, open below (you can walk under a stair)
    add('step_'+s.id+'_'+fi+'_'+k,'stair',f.x0,y0,Math.max(f.base_z,top-f.rise-TREAD),f.x1,y0+f.run,top,{lv})}
  })});

 // ---- porch and deck floors where a cut takes a corner out of the house
 (plan.cuts||[]).forEach(c=>{if(c.floor)add('cutfloor_'+c.id,PALETTE[c.floor]?c.floor:'porch.deck',c.rect[0],c.rect[1],c.z0-20,c.rect[2],c.rect[3],c.z0,{lv:c.z0>200?'second':'first'})});

 // ---- foundation, from grade to the first floor
 (plan.masses||[]).forEach(m=>{const R=m.rect;add('foundation_'+m.id,'cladding.foundation',R[0],R[1],G,R[2],R[3],-25)});

 // ---- outside: the roof, wings, porches, steps, columns, railings and the rest of the plan's parts
 const tris=[]; // raw triangles in House Maker metres, for shapes that aren't boxes (the hip roof)
 const tri=(mat,a,b,c)=>tris.push({mat,p:[a,b,c].flatMap(([x,y,z])=>[M(x),M(z-G),M(-y)])});
 const quad=(mat,a,b,c,d)=>{tri(mat,a,b,c);tri(mat,a,c,d)};
 // a turned balustrade, as a top rail, a bottom rail and balusters every 12 cm, from (x0,y0) to (x1,y1)
 const rail=(id,x0,y0,x1,y1,z,h)=>{const L=Math.hypot(x1-x0,y1-y0);if(L<1)return;const ax=Math.abs(x1-x0)>=Math.abs(y1-y0);
  const seg=(k,a,b,zz0,zz1,t)=>ax?add(id+k,'trim.paint',Math.min(x0,x1)+a,y0-t,zz0,Math.min(x0,x1)+b,y0+t,zz1):add(id+k,'trim.paint',x0-t,Math.min(y0,y1)+a,zz0,x0+t,Math.min(y0,y1)+b,zz1);
  seg('_top',0,L,z+h-6,z+h,5);seg('_bot',0,L,z+4,z+10,4);
  const n=Math.max(1,Math.round(L/12));for(let k=1;k<n;k++){const c=L*k/n;seg('_b'+k,c-1.8,c+1.8,z+10,z+h-6,1.8)}
  [0,L].forEach((c,k)=>seg('_post'+k,c-5,c+5,z,z+h+8,5))};
 const railRect=(id,r,z,h,sides,skip)=>{const [x0,y0,x1,y1]=r,S=sides||['front','back','left','right'];
  const runs={front:[[x0,y0],[x1,y0]],back:[[x0,y1],[x1,y1]],left:[[x0,y0],[x0,y1]],right:[[x1,y0],[x1,y1]]};
  S.forEach(sd=>{const [[ax,ay],[bx,by]]=runs[sd];
   if(skip&&sd==='front'){let a=ax;skip.slice().sort((p,q)=>p[0]-q[0]).forEach(([s0,s1])=>{rail(id+sd+a,a,ay,s0,ay,z,h);a=s1});rail(id+sd+a,a,ay,bx,by,z,h)}
   else rail(id+sd,ax,ay,bx,by,z,h)})};
 // steps down from a floor to the ground, centred on a rect's side
 const steps=(id,r,st,top)=>{const n=st.risers,rise=(top-st.to_z)/n,run=28,w=st.width,[x0,y0,x1,y1]=r;
  const one=(side)=>{for(let k=0;k<n;k++){const zt=top-(k+1)*rise;
   if(side==='front'){const cx=(x0+x1)/2;add(id+side+k,'porch.deck',cx-w/2,y0-(k+1)*run,st.to_z,cx+w/2,y0-k*run,zt)}
   else if(side==='back'){const cx=(x0+x1)/2;add(id+side+k,'porch.deck',cx-w/2,y1+k*run,st.to_z,cx+w/2,y1+(k+1)*run,zt)}
   else if(side==='endfront')add(id+side+k,'porch.deck',x0,y0-(k+1)*run,st.to_z,x1,y0-k*run,zt);
   else if(side==='endback')add(id+side+k,'porch.deck',x0,y1+k*run,st.to_z,x1,y1+(k+1)*run,zt)}};
  if(st.side==='ends'){one('endfront');one('endback')}else one(st.side)};
 const col=(id,x,y,z0,z1,d,mat)=>{add(id,mat||'trim.paint',x-d/2,y-d/2,z0,x+d/2,y+d/2,z1,{shape:'cyl'});
  add(id+'_base',mat||'trim.paint',x-d*0.65,y-d*0.65,z0,x+d*0.65,y+d*0.65,z0+d*0.4);add(id+'_cap',mat||'trim.paint',x-d*0.7,y-d*0.7,z1-d*0.5,x+d*0.7,y+d*0.7,z1)};

 (plan.roofs||[]).forEach(rf=>{
  if(rf.kind==='hip_deck'){const [x0,y0,x1,y1]=rf.rect,o=rf.overhang||0,pt=(rf.pitch?rf.pitch[0]/rf.pitch[1]:0.6),ze=rf.base_z-o*pt;
   const E=[x0-o,y0-o,x1+o,y1+o],D=rf.deck_rect||[(x0+x1)/2,(y0+y1)/2,(x0+x1)/2,(y0+y1)/2],zd=rf.deck_z||rf.base_z+((D[0]-x0)*pt);
   const e=[[E[0],E[1],ze],[E[2],E[1],ze],[E[2],E[3],ze],[E[0],E[3],ze]],d=[[D[0],D[1],zd],[D[2],D[1],zd],[D[2],D[3],zd],[D[0],D[3],zd]];
   const cov=rf.covering||'roof.main';
   for(let k=0;k<4;k++){const k2=(k+1)%4;quad(cov,e[k],e[k2],d[k2],d[k])}
   quad(rf.deck_floor||'roof.flashing',d[0],d[1],d[2],d[3]);
   quad('trim.paint',e[0],e[1],e[2],e[3]); // the soffit under the eaves
   add('fascia_'+rf.id+'_f','trim.paint',E[0],E[1],ze-15,E[2],E[1]+3,ze);add('fascia_'+rf.id+'_b','trim.paint',E[0],E[3]-3,ze-15,E[2],E[3],ze);
   add('fascia_'+rf.id+'_l','trim.paint',E[0],E[1],ze-15,E[0]+3,E[3],ze);add('fascia_'+rf.id+'_r','trim.paint',E[2]-3,E[1],ze-15,E[2],E[3],ze);
   if(rf.cornice){const c=rf.cornice,t=18;add('cornice_f','trim.paint',x0-t,y0-t,c.z0,x1+t,y0,c.z1);add('cornice_b','trim.paint',x0-t,y1,c.z0,x1+t,y1+t,c.z1);
    add('cornice_l','trim.paint',x0-t,y0,c.z0,x0,y1,c.z1);add('cornice_r','trim.paint',x1,y0,c.z0,x1+t,y1,c.z1)}
   if(rf.rail)railRect('roofrail_',D,zd,rf.rail.height||70);
  }else if(rf.kind==='flat_deck'){const [x0,y0,x1,y1]=rf.rect;if(rf.rail)railRect('deckrail_'+rf.id,rf.rect,rf.top_z,rf.rail.height||80,rf.rail.sides||['back'])}
 });
 (plan.wings||[]).forEach(w=>{const o=w.overhang||0,[x0,y0,x1,y1]=w.rect;
  add('wingroof_'+w.id,'trim.paint',x0-(x0<0?o:0),y0-o,w.z0,x1+(x0<0?0:o),y1+o,w.z1);add('wingdeck_'+w.id,'roof.flashing',x0,y0,w.z1,x1,y1,w.z1+2);
  if(w.rail)railRect('wingrail_'+w.id+'_',w.rect,w.z1,w.rail.height||80,w.rail.sides);
  (w.columns||[]).forEach(([cx,cy],k)=>{const c=w.column||{},z0=c.z0??G;add('wingped_'+w.id+k,'cladding.brick',cx-30,cy-30,z0,cx+30,cy+30,z0+(c.pedestal||0));col('wingcol_'+w.id+k,cx,cy,z0+(c.pedestal||0),w.z0,c.diameter||30)});
 });
 (plan.porches||[]).forEach(pc=>{const r=pc.rect,top=pc.floor_z;
  if(r[2]-r[0]>1&&r[3]-r[1]>1){add('porchbase_'+pc.id,PALETTE[pc.base]?pc.base:'cladding.brick',r[0],r[1],G,r[2],r[3],top-3);add('porchfloor_'+pc.id,'porch.deck',r[0],r[1],top-3,r[2],r[3],top)}
  if(pc.steps)steps('steps_'+pc.id,r,pc.steps,top);
  if(pc.rail){let sk=(pc.rail.skip||[]).slice();if(pc.steps&&pc.steps.side==='front'&&!pc.rail.keep_ends){const cx=(r[0]+r[2])/2;sk.push([cx-pc.steps.width/2,cx+pc.steps.width/2])}
   if(pc.rail.keep_ends){sk=[[r[0]+pc.rail.keep_ends,r[2]-pc.rail.keep_ends]]}
   railRect('porchrail_'+pc.id+'_',r,top,pc.rail.height||80,pc.rail.sides,sk)}
  (pc.cheeks||[]).forEach((c,k)=>add('pier_'+pc.id+k,'cladding.brick',c.at[0]-25,c.at[1]-25,G,c.at[0]+25,c.at[1]+25,top+90));
 });
 (plan.parts||[]).forEach((pt,k)=>{const id=pt.part+'_'+k;
  if(pt.part.startsWith('column_')&&pt.at)col(id,pt.at[0],pt.at[1],pt.z0,pt.z1,pt.diameter||40);
  else if(pt.part==='pilaster'&&pt.side==='front')add(id,'trim.paint',pt.along-pt.width/2,-6,pt.z0,pt.along+pt.width/2,0,pt.z1);
  else if(pt.part==='pilaster_corner'){const [x,y]=pt.at,w=pt.width,sx=x<1?-1:1,sy=y<1?-1:1;add(id,'trim.paint',Math.min(x,x+sx*6),y-(sy<0?0:w)+(sy<0?0:0),pt.z0,Math.max(x,x+sx*6),y+(sy<0?w:0),pt.z1);add(id+'b','trim.paint',x-(sx<0?0:w),Math.min(y,y+sy*6),pt.z0,x+(sx<0?w:0),Math.max(y,y+sy*6),pt.z1)}
  else if(pt.part==='entablature'){const r=pt.rect;add(id,'trim.paint',r[0],r[1],pt.z0,r[2],r[3],pt.z1);add(id+'_deck','roof.flashing',r[0],r[1],pt.z1,r[2],r[3],pt.z1+2);if(pt.rail)railRect(id+'_rail',r,pt.z1,pt.rail.height||76,pt.rail.sides)}
  else if(pt.part==='balcony'){const r=pt.rect;add(id,'trim.paint',r[0],r[1],pt.z-22,r[2],r[3],pt.z);if(pt.rail)railRect(id+'_rail',r,pt.z,pt.rail.height||76,pt.rail.sides)}
  else if(pt.part==='door_hood'&&pt.side==='front')add(id,'trim.paint',pt.along-pt.width/2,-pt.depth,pt.z1-40,pt.along+pt.width/2,0,pt.z1-22);
  else if(pt.part==='belt_course'){const m=(plan.masses||[])[0];if(m){const [x0,y0,x1,y1]=m.rect,t=5;add(id+'f','trim.paint',x0-t,y0-t,pt.z0,x1+t,y0,pt.z1);add(id+'b','trim.paint',x0-t,y1,pt.z0,x1+t,y1+t,pt.z1);add(id+'l','trim.paint',x0-t,y0,pt.z0,x0,y1,pt.z1);add(id+'r','trim.paint',x1,y0,pt.z0,x1+t,y1,pt.z1)}}
  else if(pt.part==='cellar_hatchway'){const r=pt.rect;add(id,'cladding.foundation',r[0],r[1],pt.z0,r[2],r[3],pt.z1)}
  else if(pt.part==='well_rail'&&pt.points){for(let i=1;i<pt.points.length;i++){const [a,b]=[pt.points[i-1],pt.points[i]];rail(id+'_'+i,a[0],a[1],b[0],b[1],pt.z,pt.height||86)}}
 });
 // chimneys up through the roof
 (plan.chimneys||[]).forEach(c=>{const r=c.narrow_above?c.narrow_above.rect:c.rect,z0=c.narrow_above?c.narrow_above.z:c.z0;add('chimney_'+c.id,'chimney',r[0],r[1],Math.max(z0,600),r[2],r[3],c.z1)});

 return {parts,warns,tris};
}
