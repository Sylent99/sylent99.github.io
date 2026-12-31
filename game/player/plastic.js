/*
 * Manca: the skater as a moulded plastic toy, moved by hand
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * Two things, done to the model that is already there (assets/models/rider.glb), so a new model gets them too. His flat faces stay flat: he was rounded for an hour and "its joints look like bent rubber hoses" (Beatrice, 31 Dec)
 *   shine   satin plastic: one wide soft highlight, one small sharp one, and thin edges that let a little warm light through
 *   hold    stop motion, ported from her Ironclad (crates/skate_app/src/stop_motion.rs): only the pose steps. The board, the car, the camera and the physics stay smooth, and "that contrast is what reads as stop motion rather than lag"
 * A plain script that leaves one name behind (PLASTIC), as grip.js does.
 */
(function(){
const P={ROUGH:.42,WIDE:.2,SHARP:.42,GLOW:.34,FPS:12,WOBBLE:.5};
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
   FPS: 12 poses a second is "on twos", the classic rate. WOBBLE: each new pose turns every bone by up to this many degrees about a line of its own, so a held figure is never perfectly still from pose to pose: the "boil" of something moved by hand.
   Turning only, never moving, or the limbs would stretch; and always from the clean pose, or it would add up and tip him over */
function holder(T,root,bones){const F=new T.Matrix4(),R=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),Q=bones.map(()=>new T.Quaternion()),sc=new T.Vector3(),ax=new T.Vector3(),step=1/P.FPS;let t=9,n=0;
 const rnd=()=>Math.random()*2-1;
 return {again(){t=9},tick(dt,p,yaw,on){t+=dt;F.compose(p,q.setFromAxisAngle(up,yaw),one);if(!on){t=9;return true}
  if(t>=step){t=t>8?0:Math.min(t-step,step);n++;root.updateMatrix();R.copy(F).invert().multiply(root.matrix);bones.forEach((b,i)=>{ax.set(rnd(),rnd(),rnd());if(ax.lengthSq()<1e-6)ax.set(0,1,0);Q[i].copy(b.quaternion).multiply(q.setFromAxisAngle(ax.normalize(),rnd()*P.WOBBLE*Math.PI/180));b.quaternion.copy(Q[i])});root.updateMatrixWorld(true);return true}
  F.multiply(R).decompose(root.position,root.quaternion,sc);bones.forEach((b,i)=>b.quaternion.copy(Q[i]));root.updateMatrixWorld(true);return false}}}
globalThis.PLASTIC={P,shine,holder};
})();
