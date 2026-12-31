/*
 * Manca: the controller, read in one place.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * Standard layout: A 0, B 1, X 2, Y 3, LB 4, RB 5, LT 6, RT 7, Select 8, Start 9, L3 10, R3 11, d-pad up 12, down 13, left 14, right 15.
 * A browser only shows a controller to the page once a button has been pressed with the page open.
 */
const KEY='manca-pad',prefs={look:1,invert:false,rumble:true};
try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in prefs)if(typeof v[k]===typeof prefs[k])prefs[k]=v[k]}catch(_){}
const PAD={prefs,used:'keys',seen:false,firstUse:null,
 save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(_){}},
 /* the controller you're holding: phones and some PCs list an empty or stale one first, so take the one that changed last */
 pick(){let b=null;try{for(const p of (navigator.getGamepads?navigator.getGamepads():[]))if(p&&p.connected!==false&&p.buttons&&p.buttons.length&&(!b||(p.timestamp||0)>(b.timestamp||0)))b=p}catch(_){}
  if(b){PAD.seen=true;let on=false;for(const k of b.buttons)if(k.pressed||k.value>.3){on=true;break}if(!on)for(let i=0;i<4;i++)if(Math.abs(b.axes[i]||0)>.35){on=true;break}
   if(on){PAD.used='pad';if(PAD.firstUse){const f=PAD.firstUse;PAD.firstUse=null;f()}}}
  return b},
 /* how far a button or a trigger is down. A browser calls a trigger "pressed" after a light squeeze, so its value counts; "pressed" is only for a button that has no value. Until 31 Dec every trigger was all or nothing */
 btn:(p,i)=>{const b=p.buttons[i];return b?b.value||(b.pressed?1:0):0},
 /* a stick, as one round thing: nothing in the middle, everything at the rim, no notch along the axes */
 stick(p,i,dead=.14){const x=p.axes[i*2]||0,y=p.axes[i*2+1]||0,m=Math.hypot(x,y);if(m<dead)return [0,0];const k=Math.min(1,(m-dead)/(.96-dead))/m;return [x*k,y*k]},
 dz:(v,d=.08)=>Math.abs(v)<d?0:Math.sign(v)*Math.min(1,(Math.abs(v)-d)/(.97-d)),
 rumble(strong,weak,ms=120){if(!prefs.rumble||PAD.used!=='pad')return;const p=PAD.pick(),v=p&&p.vibrationActuator;if(!v||!v.playEffect)return;
  try{const r=v.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:Math.min(1,Math.max(0,strong)),weakMagnitude:Math.min(1,Math.max(0,weak))});if(r&&r.catch)r.catch(()=>{})}catch(_){}}};
/* which one you used last decides which buttons the hints name */
addEventListener('keydown',()=>{PAD.used='keys'},true);addEventListener('pointerdown',()=>{PAD.used='keys'},true);
addEventListener('mousemove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>4)PAD.used='keys'},true);
export default PAD;
