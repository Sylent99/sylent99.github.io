/*
 * Manca: the skater as a moulded plastic toy, moved by hand
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * Two things, done to the model that is already there (assets/models/rider.glb), so a new model gets them too. His flat faces stay flat: he was rounded for an hour and "its joints look like bent rubber hoses" (Beatrice, 31 Dec)
 *   shine   satin plastic: one wide soft highlight, one small sharp one, and thin edges that let a little warm light through
 *   hold    stop motion, as a figure is moved: posed one piece at a time, 12 pictures a second, stiff in between (from her Ironclad's stop_motion.rs, which is the paper kind). Only the pose steps. The board, the car, the camera and the physics
 *           stay smooth, and "that contrast is what reads as stop motion rather than lag"
 * A plain script that leaves one name behind (PLASTIC), as grip.js does.
 */
(function(){
const P={ROUGH:.42,WIDE:.2,SHARP:.42,GLOW:.34,FPS:12,JOINT:5,SLIDE:.025};
/* ---------------------------------------------------------------- shine. Call it after anything else that changes the material's shader */
function shine(m){if(m.userData.plastic)return m;m.userData.plastic=1;m.roughness=P.ROUGH;m.metalness=0;const was=m.onBeforeCompile;
 m.onBeforeCompile=(s,r)=>{was.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
 vec4 texelColor=mapTexelToLinear(texture2D(map,vUv,3.5));diffuseColor*=texelColor;   /* read blurred: paint on plastic has no weave */
#endif`).replace('#include <tonemapping_fragment>',`{ /* plastic (game/player/plastic.js): how bright the room is here decides how bright all of it is, so it never shines in the dark */
  vec3 pv=normalize(vViewPosition),ph=normalize(normalize(vec3(-.45,.85,.55))+pv),lu=vec3(.3,.59,.11);float nv=clamp(dot(normal,pv),0.,1.),nh=max(dot(normal,ph),0.);
  float room=min(4.,dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,lu)/max(dot(diffuseColor.rgb,lu),.02));
  gl_FragColor.rgb+=room*(vec3(${P.WIDE.toFixed(3)}*pow(nh,14.)+${P.SHARP.toFixed(3)}*pow(nh,140.))+diffuseColor.rgb*vec3(1.,.5,.34)*${P.GLOW.toFixed(3)}*(1.-nv)*(1.-nv));}
 #include <tonemapping_fragment>`)};m.needsUpdate=true;return m}

/* ---------------------------------------------------------------- hold. root: the model, bones: its bones, p and yaw: what it rides. Between two poses the old one is carried along with the ride, stiff as a toy.
   Her Ironclad's (stop_motion.rs) is for paper: 12 poses a second and a small random wobble on every one, which reads as drawing him again. This one is for a figure (Beatrice, 31 Dec: "make the stop motion more figure like / It's based more on
   posing per frame rather than re-draws"). FPS: how often there is a picture. At each one somebody may have moved him, one piece at a time: his body, his head, an arm, a leg. JOINT, SLIDE: a piece is only touched when it would have to turn or shift
   more than this, degrees and metres; until then its joints hold exactly where they were left, as stiff joints do. So he is perfectly still when nothing happens, a small move comes in clicks, and a quick one is new at every picture.
   When his body is moved everything on it is set again, so his hands and feet stay on what they hold */
const PIECE=n=>{n=n.toLowerCase();const s=/left/.test(n)?'L':/right/.test(n)?'R':'';return /head|neck|hair|eye|jaw/.test(n)?'head':/arm|hand|finger|thumb|shoulder/.test(n)?'arm'+s:/leg|thigh|shin|calf|foot|toe/.test(n)?'leg'+s:'body'};
function holder(T,root,bones){const F=new T.Matrix4(),R=new T.Matrix4(),M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),Q=bones.map(()=>new T.Quaternion()),sc=new T.Vector3(),was=new T.Vector3(),now=new T.Vector3(),wq=new T.Quaternion(),nq=new T.Quaternion(),step=1/P.FPS,far=P.JOINT*Math.PI/180,G={};let t=9,last;
 bones.forEach((b,i)=>{const g=PIECE(b.name);(G[g]||(G[g]=[])).push(i)});
 return {again(){t=9},tick(dt,p,yaw,on,pose){t+=dt;F.compose(p,q.setFromAxisAngle(up,yaw),one);if(!on){t=9;return true}let moved=false;
  /* pose: which pose of a stride this is, when he walks: he is moved when it changes, all of him, and not by the clock */
  if(pose===undefined?t>=step:pose!==last||t>8){const all=t>8||pose!==undefined;last=pose;t=all?0:Math.min(t-step,step);root.updateMatrix();M.copy(F).invert().multiply(root.matrix);M.decompose(now,nq,sc);R.decompose(was,wq,sc);
   const turned=k=>(G[k]||[]).some(i=>Q[i].angleTo(bones[i].quaternion)>far),set=k=>(G[k]||[]).forEach(i=>Q[i].copy(bones[i].quaternion));
   if(all||now.distanceTo(was)>P.SLIDE||nq.angleTo(wq)>far||turned('body')){R.copy(M);for(const k in G)set(k);moved=true}else for(const k in G)if(k!=='body'&&turned(k)){set(k);moved=true}}
  M.multiplyMatrices(F,R).decompose(root.position,root.quaternion,sc);bones.forEach((b,i)=>b.quaternion.copy(Q[i]));root.updateMatrixWorld(true);return moved}}}
globalThis.PLASTIC={P,shine,holder};
})();
