/*
 * Manca: the skater as a moulded plastic toy, moved by hand
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * Three things, all done to the model that is already there (assets/models/rider.glb), so a new model gets them too:
 *   round   the flat faces are bulged into curves when it loads (PN triangles, Vlachos and others 2001: every corner stays where it was, so nothing shrinks and the joints still fit)
 *   shine   satin plastic: one wide soft highlight, one small sharp one, and thin edges that let a little warm light through
 *   hold    stop motion: a pose is kept for 1/12 s, then the next one. Only the pose. The board, the car, the camera and the physics stay smooth
 * A plain script that leaves one name behind (PLASTIC), as grip.js does.
 */
(function(){
const P={LEVEL:5,BULGE:.8,ROUGH:.42,WIDE:.2,SHARP:.42,GLOW:.34,FPS:12};
/* ---------------------------------------------------------------- round. meshes: every piece of the model, together, so the seams between them stay closed */
function round(T,meshes){const key=(p,i)=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join(),N=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 const tri=(g,f)=>{const I=g.index,n=(I?I.count:g.attributes.position.count);for(let t=0;t<n;t+=3)f(I?I.getX(t):t,I?I.getX(t+1):t+1,I?I.getX(t+2):t+2)};
 for(const m of meshes){const p=m.geometry.attributes.position;tri(m.geometry,(i,j,k)=>{a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j);c.fromBufferAttribute(p,k);const ab=b.clone().sub(a),ac=c.clone().sub(a),bc=c.clone().sub(b),n=ab.clone().cross(ac);if(n.lengthSq()<1e-16)return;n.normalize();
  for(const [q,w] of [[i,ab.angleTo(ac)],[j,ab.clone().negate().angleTo(bc)],[k,ac.angleTo(bc)]]){const h=key(p,q);if(!N.has(h))N.set(h,new T.Vector3());N.get(h).addScaledVector(n,w)}})}   /* weighted by the corner's angle, so how a flat side was cut into triangles does not matter */
 for(const v of N.values())v.normalize();
 for(const m of meshes){const g=m.geometry,A=g.attributes,L=P.LEVEL,pos=[],nor=[],uv=[],si=[],sw=[],idx=[],V=(at,i)=>new T.Vector3().fromBufferAttribute(at,i);
  tri(g,(...q)=>{const p=q.map(i=>V(A.position,i)),n=q.map(i=>N.get(key(A.position,i))||V(A.normal,i)),base=pos.length/3;
   const e=(i,j)=>p[i].clone().multiplyScalar(2).add(p[j]).addScaledVector(n[i],-P.BULGE*p[j].clone().sub(p[i]).dot(n[i])).multiplyScalar(1/3),E={};for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j)E[''+i+j]=e(i,j);
   const mid=p[0].clone().add(p[1]).add(p[2]).multiplyScalar(1/3),av=new T.Vector3();for(const k in E)av.add(E[k]);av.multiplyScalar(1/6);const ctr=av.clone().add(av.clone().sub(mid).multiplyScalar(.5));
   const infl=new Map();if(A.skinIndex)q.forEach((i,k)=>{for(const x of ['X','Y','Z','W']){const w=A.skinWeight['get'+x](i),o=A.skinIndex['get'+x](i);if(w>0){if(!infl.has(o))infl.set(o,[0,0,0]);infl.get(o)[k]+=w}}});
   for(let r=0;r<=L;r++)for(let s=0;s<=L-r;s++){const w=[(L-r-s)/L,s/L,r/L],o=new T.Vector3();
    for(let i=0;i<3;i++){o.addScaledVector(p[i],w[i]**3);for(let j=0;j<3;j++)if(i!==j)o.addScaledVector(E[''+i+j],3*w[i]*w[i]*w[j])}o.addScaledVector(ctr,6*w[0]*w[1]*w[2]);pos.push(o.x,o.y,o.z);
    const nn=new T.Vector3();n.forEach((v,i)=>nn.addScaledVector(v,w[i]));nn.normalize();nor.push(nn.x,nn.y,nn.z);
    if(A.uv){let x=0,y=0;q.forEach((i,k)=>{x+=A.uv.getX(i)*w[k];y+=A.uv.getY(i)*w[k]});uv.push(x,y)}
    if(A.skinIndex){const l=[...infl].map(([b,z])=>[b,z[0]*w[0]+z[1]*w[1]+z[2]*w[2]]).sort((x,y)=>y[1]-x[1]).slice(0,4);while(l.length<4)l.push([0,0]);const sum=l.reduce((s,x)=>s+x[1],0)||1;for(const [b,z] of l){si.push(b);sw.push(z/sum)}}}
   const at=(r,s)=>base+r*(L+1)-r*(r-1)/2+s;for(let r=0;r<L;r++)for(let s=0;s<L-r;s++){idx.push(at(r,s),at(r,s+1),at(r+1,s));if(s<L-r-1)idx.push(at(r,s+1),at(r+1,s+1),at(r+1,s))}});
  const o=new T.BufferGeometry(),F=T.Float32BufferAttribute;o.setAttribute('position',new F(pos,3));o.setAttribute('normal',new F(nor,3));if(uv.length)o.setAttribute('uv',new F(uv,2));if(si.length){o.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));o.setAttribute('skinWeight',new F(sw,4))}o.setIndex(idx);g.dispose();m.geometry=o}}

/* ---------------------------------------------------------------- shine. Call it after anything else that changes the material's shader */
function shine(m){if(m.userData.plastic)return m;m.userData.plastic=1;m.roughness=P.ROUGH;m.metalness=0;const was=m.onBeforeCompile;
 m.onBeforeCompile=(s,r)=>{was.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
 vec4 texelColor=mapTexelToLinear(texture2D(map,vUv,3.5));diffuseColor*=texelColor;   /* read blurred: paint on plastic has no weave */
#endif`).replace('#include <tonemapping_fragment>',`{ /* plastic (game/player/plastic.js): how bright the room is here decides how bright all of it is, so it never shines in the dark */
  vec3 pv=normalize(vViewPosition),ph=normalize(normalize(vec3(-.45,.85,.55))+pv),lu=vec3(.3,.59,.11);float nv=clamp(dot(normal,pv),0.,1.),nh=max(dot(normal,ph),0.);
  float room=min(4.,dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,lu)/max(dot(diffuseColor.rgb,lu),.02));
  gl_FragColor.rgb+=room*(vec3(${P.WIDE.toFixed(3)}*pow(nh,14.)+${P.SHARP.toFixed(3)}*pow(nh,140.))+diffuseColor.rgb*vec3(1.,.5,.34)*${P.GLOW.toFixed(3)}*(1.-nv)*(1.-nv));}
 #include <tonemapping_fragment>`)};m.needsUpdate=true;return m}

/* ---------------------------------------------------------------- hold. root: the model, bones: its bones, p and yaw: what it rides. Between two poses the old one is carried along with the ride, stiff as a toy */
function holder(T,root,bones){const F=new T.Matrix4(),R=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),Q=bones.map(()=>new T.Quaternion()),sc=new T.Vector3();let t=9;
 return {again(){t=9},tick(dt,p,yaw,on){t+=dt;F.compose(p,q.setFromAxisAngle(up,yaw),one);
  if(!on||t>=1/P.FPS){t=on&&t<2/P.FPS?t-1/P.FPS:0;root.updateMatrix();R.copy(F).invert().multiply(root.matrix);bones.forEach((b,i)=>Q[i].copy(b.quaternion));return true}
  F.multiply(R).decompose(root.position,root.quaternion,sc);bones.forEach((b,i)=>b.quaternion.copy(Q[i]));root.updateMatrixWorld(true);return false}}}
globalThis.PLASTIC={P,round,shine,holder};
})();
