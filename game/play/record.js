/*
 * Manca: a video of a run in a song. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by highway.js.
 *
 * Beatrice, 1 January 2027: "make the so people can record their run". Turned on in a song's menu; the video is kept in the browser until it is saved as a file or the next run begins. Nothing is sent anywhere.
 * What is on the screen is several layers (wallpaper, road, line, board, words), and a browser can only record one canvas. So while it records, every picture is put together once more on a canvas of its own (frame), no larger than MOST.
 * The road is tilted by the page's CSS, which a canvas does not know: it is laid down row by row, by the same lean and eye.
 * The sound is taken from behind the limiter, as it is heard, muted guitar and all. It is held back by as long as the picture is (the sound card's delay and her Timing row), so that the two fit in the file whatever the headphones.
 */
export const MOST=[1280,720],RATE=60,BITS=5e6,AFTER=5;
/* mp4 first, which everything opens. VP8 last: Chrome writes it with colors that players outside a browser show too dark. Firefox has only that one, and writes it its own way */
const KINDS=['video/mp4;codecs=avc1.4D4020,mp4a.40.2','video/mp4;codecs=avc1.42E020,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];
const kind=()=>{try{return KINDS.find(k=>MediaRecorder.isTypeSupported(k))}catch(_){return ''}};
export default function makeRecorder({K,box,road,line,words,pics}){
const can=!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&kind()),cv=document.createElement('canvas'),g=cv.getContext('2d',{alpha:false}),TH=K.TILT*Math.PI/180,c=Math.cos(TH),s=Math.sin(TH);
let rec=null,bits=[],dest=null,late=null,blob=null,secs=0,was=0,back=null,backKey='',name='',ended=null;
const dot=document.createElement('div');dot.style.cssText='position:absolute;right:3%;top:1.6%;line-height:2;font-size:calc(1.7*min(1vw,1.81vh));opacity:.85;display:none';dot.innerHTML='<i style="display:inline-block;width:.7em;height:.7em;border-radius:50%;background:#f22e1f;margin-right:.5em"></i>Recording';box.append(dot);
const on=()=>!!rec&&rec.state==='recording',drop=()=>{if(rec&&rec.state!=='inactive'){rec.ondataavailable=rec.onstop=null;try{rec.stop()}catch(_){}}rec=null;bits=[];blob=null;secs=0;dot.style.display='none'};
/* the wallpaper, as wall.js lays it: it holds still, so it is drawn once */
async function paper(w,h,k){const key=[w,h,document.documentElement.style.cssText].join();if(key===backKey)return;backKey=key;const css=getComputedStyle(document.documentElement),bg=css.getPropertyValue('--bg').trim()||'#2b070b',ac=css.getPropertyValue('--dia').trim()||'#c9ced6',b=document.createElement('canvas');b.width=w;b.height=h;const x=b.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);x.save();x.globalAlpha=.16;x.scale(k,k);
 const D=(a,b,r,f)=>{x.beginPath();x.moveTo(a,b-r);x.lineTo(a+r,b);x.lineTo(a,b+r);x.lineTo(a-r,b);x.closePath();if(f){x.fillStyle=ac;x.fill()}else{x.fillStyle='rgba(0,0,0,.35)';x.fill();x.strokeStyle=ac;x.lineWidth=3;x.stroke()}};
 for(let i=-120;i<w/k+120;i+=120)for(let j=-120;j<h/k+120;j+=120){D(i+30,j+30,22);D(i+90,j+90,22);D(i+90,j+30,6,1);D(i+30,j+90,6,1)}x.restore();
 x.save();x.translate(w/2,h/2);x.scale(1,h/w);const q=x.createRadialGradient(0,0,0,0,0,w/2);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(.75,'rgba(0,0,0,.12)');x.fillStyle=q;x.fillRect(-w/2,-w/2,w,w);x.restore();back=b}
/* a piece of the page's text, where the page has it */
const seen=new Map();
function word(e,k){const o=+e.style.opacity;if(!e.textContent||e.style.opacity!==''&&o<.01||e.style.display==='none')return;const key=e.textContent+'|'+e.style.cssText.replace(/opacity:[^;]*;?/,'')+'|'+innerWidth+'x'+innerHeight;let v=seen.get(e);if(!v||v.key!==key){const r=e.getBoundingClientRect(),y=getComputedStyle(e),z=parseFloat(y.fontSize);v={key,r,z,a:y.textAlign,c:y.color,h:parseFloat(y.lineHeight)||z*1.2,L:null};seen.set(e,v)}
 g.font=v.z+'px Unitblock,monospace';g.fillStyle=v.c;g.textAlign=v.a==='right'||v.a==='center'?v.a:'left';g.textBaseline='middle';if(!v.L){v.L=[];for(const p of e.textContent.split('\n')){let l='';for(const t of p.split(' ')){const n=l?l+' '+t:t;if(l&&g.measureText(n).width>v.r.width+2){v.L.push(l);l=t}else l=n}v.L.push(l)}}
 g.globalAlpha=e.style.opacity===''?1:o;g.shadowColor='#000';g.shadowBlur=8*k;g.shadowOffsetY=2*k;const X=v.a==='right'?v.r.right:v.a==='center'?v.r.left+v.r.width/2:v.r.left;/* a line in two colors */if(e.children.length){const C=[...e.children],W=C.map(x=>g.measureText(x.textContent).width);let x=X-W.reduce((a,b)=>a+b,0)/2;g.textAlign='left';C.forEach((y,i)=>{g.fillStyle=y.style.color;g.fillText(y.textContent,x,v.r.top+v.h/2);x+=W[i]})}else v.L.forEach((l,i)=>g.fillText(l,X,v.r.top+v.h*(i+.5)));g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetY=0;g.globalAlpha=1}
return {can,drop,get on(){return on()},/* there is something to save: how many seconds */get secs(){return rec||blob?secs:0},
 /* again: a new run, or the same one goes on */
 start(AC,again,title){if(!can)return;if(!again&&rec&&rec.state==='paused'){rec.resume();was=performance.now();dot.style.display='block';return}if(!again)return;drop();name=title;
  const k=Math.min(MOST[0]/innerWidth,MOST[1]/innerHeight);cv.width=Math.round(innerWidth*k/2)*2;cv.height=Math.round(innerHeight*k/2)*2;dest=AC.createMediaStreamDestination();late=AC.createDelay(1.5);late.connect(dest);
  const st=cv.captureStream(RATE);for(const a of dest.stream.getAudioTracks())st.addTrack(a);rec=new MediaRecorder(st,{mimeType:kind(),videoBitsPerSecond:BITS,audioBitsPerSecond:192000});const mine=rec,got=bits=[];
  ended=new Promise(ok=>{mine.onstop=()=>{blob=new Blob(got,{type:mine.mimeType.split(';')[0]});st.getTracks().forEach(t=>t.stop());ok()}});mine.ondataavailable=e=>{if(e.data.size)got.push(e.data)};g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);mine.start(1000);was=performance.now();dot.style.display='block'},
 /* the song's sound goes into the film too; by: how much later than the sound the picture is */
 hear(out,by){if(rec&&rec.state!=='inactive'){late.delayTime.value=Math.max(0,Math.min(1.5,by));out.connect(late)}},
 pause(){if(on()){rec.pause();secs+=(performance.now()-was)/1000}dot.style.display='none'},
 finish(){if(rec&&rec.state!=='inactive'){if(on())secs+=(performance.now()-was)/1000;rec.stop();dot.style.display='none'}},
 async save(){this.finish();await ended;if(!blob)return;const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='Riff Rat - '+(name.replace(/[^\p{L}\p{N} ._-]+/gu,'').trim()||'run')+(/mp4/.test(blob.type)?'.mp4':'.webm');document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)},
 /* after everything is drawn. u: the size of the road on the page */
 frame(u,deck){if(!on())return;const w=innerWidth,h=innerHeight,W=cv.width,H=cv.height,k=Math.min(W/w,H/h);paper(W,H,k);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(back,0,0);
  g.setTransform(k,0,0,k,(W-w*k)/2,(H-h*k)/2);
  {const L=h-(K.HIGH-K.LINE)*u,E=K.EYE,S=road.width/K.WIDE,far=-K.LONG*c*E/(E+K.LONG*s),step=2/k,top=Math.floor((L+far*u)*k)/k,Z=r=>r*E/(c*E+r*s),hi=road.height;for(let y=top;y<h;y+=step){const a=Z((y-L)/u),b=Z((y+step-L)/u),m=(a+b)/2,d=E/(E-m*s),y0=(a+K.LONG)*S,y1=(b+K.LONG)*S;if(y0<0||y0>=hi)continue;const ww=K.WIDE*u*d;g.drawImage(road,0,y0,road.width,Math.min(y1,hi)-y0,w/2-ww/2,y,ww,step)}}
  {const t=line;g.drawImage(t,parseFloat(t.style.left),parseFloat(t.style.top),parseFloat(t.style.width),parseFloat(t.style.height))}if(deck)g.drawImage(deck,0,0,w,h);for(const e of pics())if(e.style.display!=='none'){g.globalAlpha=e.style.opacity===''?1:+e.style.opacity;g.drawImage(e,parseFloat(e.style.left),parseFloat(e.style.top),parseFloat(e.style.width),parseFloat(e.style.height));g.globalAlpha=1}for(const e of words())word(e,k)}}}
