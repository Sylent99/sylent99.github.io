/* THE CURSOR: the star, its arms easing out over anything you can press and in while the mouse is held, and the ring a click leaves. One file for every page: the start menu, the songs, the sandbox, the garage
   ("Make the cursor show up everywhere past the play a song menu", Beatrice, 1 January 2027; until then it was only in the start menu).
   While the sandbox holds the mouse to look around there is no cursor, so no ring either */
{const st=document.createElement('style');st.textContent=`html,html *{cursor:var(--cur),auto!important}
.splash{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border:2px solid #fff;border-radius:50%;pointer-events:none;z-index:2147483647;animation:splash .42s ease-out forwards}
@keyframes splash{from{transform:scale(.15);opacity:.95}to{transform:scale(1);opacity:0}}`;document.head.appendChild(st)}
addEventListener('pointerdown',e=>{if(e.button||document.pointerLockElement)return;const d=document.createElement('i');d.className='splash';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';(document.fullscreenElement||document.body).appendChild(d);setTimeout(()=>d.remove(),450)},true);
/* cursor arms: ease outward over links and buttons, inward while the mouse is held */
(()=>{const red='#9b1c24',p=(d,a)=>'<path d="'+d+'" '+a+'/>';
const art=t=>{const m=t<0?t*.9:t;return '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 32 32">'
+p('M2.7,20.3 L12.7,20.5 L10.7,14.3 Z','fill="'+red+'" transform="translate('+(-1.8*m).toFixed(2)+' '+(.7*m).toFixed(2)+')"')
+p('M16,10.4 L24.2,4.7 L21.3,14.3 Z','fill="'+red+'" transform="translate('+(1.2*m).toFixed(2)+' '+(-1.6*m).toFixed(2)+')"')
+p('M29.3,20.3 L19.3,20.5 L16,30 L12.7,20.5 L2.7,20.3 L10.7,14.3 L7.8,4.7 L16,10.4 L24.2,4.7 L21.3,14.3 Z','fill="none" stroke="'+red+'" stroke-width="0.6" opacity="'+(1-Math.abs(t)).toFixed(2)+'"')
+p('M7.8,4.7 L29.3,20.3 L19.3,20.5 L16,30 L12.7,20.5 L10.7,14.3 Z','fill="#fff" stroke="#000" stroke-width="1"')+'</svg>'};
const root=document.documentElement,still=matchMedia('(prefers-reduced-motion: reduce)');
let over=false,held=false,t=0,from=0,to=0,start=0,raf=0;
const draw=()=>root.style.setProperty('--cur','url("data:image/svg+xml,'+encodeURIComponent(art(t))+'") 11 6');
const step=now=>{const x=still.matches?1:Math.min(1,Math.max(0,(now-start)/160)),c=1.7,y=1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);
t=from+(to-from)*y;draw();raf=x<1?requestAnimationFrame(step):0};
const aim=()=>{const v=held?-1:over?1:0;if(v===to)return;from=t;to=v;start=performance.now();if(!raf)raf=requestAnimationFrame(step)};
const on=(n,f)=>addEventListener(n,f,true),hit=e=>!!(e.target.closest&&e.target.closest('a[href],button,select,input,label,summary,[role=button]'));
on('pointerover',e=>{over=hit(e);aim()});
on('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.button){held=true;aim()}});
const free=()=>{held=false;aim()};
for(const n of ['pointerup','pointercancel','dragend'])on(n,free);
draw();
addEventListener('blur',free);   // window only: element blurs must not let go
})();
