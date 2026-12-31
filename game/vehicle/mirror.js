/*
 * Manca: the rear mirror.
 * Copyright (c) 2026 Sylent99
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * Beatrice's, from Ironclad (rear_mirror.rs), with its own numbers: a black shell, a bevel lit by the glass, flat on top and round below. It slides in from the right while you go forwards and hangs on a spring, so it sways as the body rolls.
 * THE MOUNT is the part that matters, and the view out of the skater's eyes uses it too: the eye is bolted to the body as it is drawn, so it takes every dip and lean; it LOOKS level with the car, never with the sway; and it RISES as the body
 * dives, squats or leans, so it does not sink into what it is bolted to.
 */
export const MIRROR={W:390,H:100,TOP:8,SIDE:24,EDGE:4,BEVEL:[3,3,5],SHELL:[16,64],GREY:[12,60],GLASS:[9,55],DARK:.06,LIT:.24,IN:.18,OUT:.15,FOV:70,BACK:.72,UP:.62,HZ:2.5,ZETA:.65,SWING:.55,PX:240,
 RISE:{DIVE:.03,SQUAT:.04,LEAN:.04}};   /* metres at full size, for each degree */
export const rise=sw=>Math.max(0,sw.pitch)*MIRROR.RISE.DIVE+Math.max(0,-sw.pitch)*MIRROR.RISE.SQUAT+Math.abs(sw.roll)*MIRROR.RISE.LEAN;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));

export default function makeMirror({THREE,R,cam,cars,shoot,float}){const M=MIRROR,gw=M.W-2*(M.EDGE+M.BEVEL[0]),gh=M.H-2*M.EDGE-M.BEVEL[1]-M.BEVEL[2];
 const rt=new THREE.WebGLRenderTarget(Math.round(gw/gh*M.PX),M.PX,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,type:float?THREE.HalfFloatType:THREE.UnsignedByteType}),eye=new THREE.PerspectiveCamera(M.FOV,gw/gh,.05,cam.far),S={out:0,x:0,v:0,n:0,on:true,have:false,car:null};
 try{S.on=localStorage.getItem('manca-mirror')!=='0'}catch(_){}
 eye.layers.disableAll();for(const l of [1,2,3,5])eye.layers.enable(l);   /* the house, the cars, bare depth first, the sky and the ground: what a room's photograph takes, and the cars */
 const U={tex:{value:rt.texture},at:{value:new THREE.Vector4()},win:{value:new THREE.Vector2()},px:{value:1}};
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,uniforms:U,
  vertexShader:'uniform vec4 at;uniform vec2 win;varying vec2 p;void main(){p=vec2(uv.x,1.-uv.y)*vec2('+M.W+'.,'+M.H+'.);vec2 q=at.xy+p*at.z;gl_Position=vec4(q.x/win.x*2.-1.,1.-q.y/win.y*2.,0.,1.);}',
  fragmentShader:`uniform sampler2D tex;uniform float px;varying vec2 p;
/* a box with one roundness above and another below */
float box(vec2 a,vec2 b,vec2 r){vec2 h=(b-a)*.5,q=p-(a+b)*.5;q.x=abs(q.x);vec2 lo=vec2(h.x-r.y,h.y-r.y),up=vec2(h.x-r.x,h.y-r.x);
 if(q.y>lo.y&&q.x>lo.x)return length(q-lo)-r.y;if(-q.y>up.y&&q.x>up.x)return length(vec2(q.x,-q.y)-up)-r.x;return max(q.x-h.x,abs(q.y)-h.y);}
float in_(float d){return clamp(.5-d/px,0.,1.);}
void main(){vec2 W=vec2(${M.W}.,${M.H}.);float e=${M.EDGE}.;vec4 c=vec4(.04,.04,.05,in_(box(vec2(0.),W,vec2(${M.SHELL.map(v=>v+'.').join()}))));
 for(int k=0;k<3;k++){float f=float(k)/3.,v=mix(${M.DARK},${M.LIT},(float(k)+.5)/3.);vec2 a=vec2(e+${M.BEVEL[0]}.*f,e+${M.BEVEL[1]}.*f),b=W-vec2(e+${M.BEVEL[0]}.*f,e+${M.BEVEL[2]}.*f);c.rgb=mix(c.rgb,vec3(v,v,v*1.14),in_(box(a,b,mix(vec2(${M.GREY.map(v=>v+'.').join()}),vec2(${M.GLASS.map(v=>v+'.').join()}),f))));}
 vec2 a=vec2(e+${M.BEVEL[0]}.,e+${M.BEVEL[1]}.),b=W-vec2(e+${M.BEVEL[0]}.,e+${M.BEVEL[2]}.);vec2 u=(p-a)/(b-a);vec3 g=texture2D(tex,vec2(1.-u.x,1.-u.y)).rgb;g=clamp(g,0.,1.);g*=mix(vec3(1.),vec3(1.,.9,.74),.8);g*=.94;c.rgb=mix(c.rgb,g,in_(box(a,b,vec2(${M.GLASS.map(v=>v+'.').join()}))));gl_FragColor=c;}`}));
 quad.frustumCulled=false;const sc=new THREE.Scene();sc.add(quad);const flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1),_v=new THREE.Vector3(),_p=new THREE.Vector3(),_q=new THREE.Quaternion();
 return {S,set(on){S.on=on;try{localStorage.setItem('manca-mirror',on?'1':'0')}catch(_){}},
  /* before the frame is drawn: where it hangs, and every other frame its picture */
  tick(dt){const c=S.on&&cars.on?cars.car:null,h=Math.min(dt,.05),want=c&&c.gear!==0&&!c.mount&&!cars.sideView()?1:0,r=1/(want>S.out?M.IN:M.OUT);S.out=cl(S.out+cl(want-S.out,-r*h,r*h),0,1);if(!c||S.out<=0){S.have=S.have&&S.out>0;return}
   const w=2*Math.PI*M.HZ;S.v+=(-w*w*(S.x-c.sw.roll)-2*M.ZETA*w*S.v)*h;S.x+=S.v*h;if(S.have&&S.n++%2)return;S.have=true;
   const m=cars.mount(c),k=m.k,z=-c.of.half[1]*M.BACK,y=Math.max(c.of.top*M.UP,cars.height(c,z)+.1)+rise(c.sw);c.body.updateWorldMatrix(true,false);eye.position.set(0,y,z).applyMatrix4(c.body.matrixWorld);
   _p.copy(eye.position).addScaledVector(c.fwd,-1);eye.up.copy(c.up);eye.lookAt(_p);eye.near=.06*k;eye.far=cam.far;eye.updateProjectionMatrix();eye.updateMatrixWorld(true);shoot(eye,rt,c)},
  /* after it: over the finished picture */
  draw(){if(S.out<=0||!S.have)return;const s=cl(innerWidth/1100,.55,1),e=1-Math.pow(1-S.out,3);U.win.value.set(innerWidth,innerHeight);U.px.value=innerWidth/R.domElement.width/s;
   U.at.value.set(innerWidth-(M.SIDE-(M.W+40)*(1-e)+S.x*M.SWING+M.W)*s,M.TOP,s,0);const a=R.autoClear;R.autoClear=false;R.setRenderTarget(null);R.render(sc,flat);R.autoClear=a}}}
