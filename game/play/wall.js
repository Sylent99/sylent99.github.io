/*
 * Manca: the wallpaper of the home page, for the menus and the highway. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by play/index.html and highway.js.
 *
 * Beatrice, 1 January 2027: "the red wallpaper will be repurposed for the menus and in-game". The same diamonds and colors as on the home page (index.html, .bgw); the colors are in the page's --bg and --dia. Without them it is the red one.
 * makeWall(el, strong, move): puts it behind what is in el. strong: how clear the diamonds are, move: whether it drifts
 */
const SEEN=document.createElement('style');SEEN.textContent='@keyframes wall{to{transform:translate3d(120px,120px,0)}}@media (prefers-reduced-motion:reduce){.wall i{animation:none!important}}';document.head.appendChild(SEEN);
/* THE THEME: the wallpaper's color and the accent, chosen in the song menu ("we'll move the theme settings to the play a song menu"), kept in this browser for every page of the game */
export const BG=[['Red','#2b070b'],['Purple','#1c0f38'],['Blue','#07183a'],['Green','#06291f'],['Gray','#23252b']],AC=[['Silver','#c9ced6'],['Lavender','#b8a7ff'],['Red','#e0525c'],['Mint','#6fe0b0'],['Gold','#e8c15a']];
export const theme={get(){try{const c=JSON.parse(localStorage.getItem('manca-theme')||'[0,0]');return [BG[c[0]]?c[0]:0,AC[c[1]]?c[1]:0]}catch(_){return [0,0]}},
 use(){const [i,j]=theme.get(),r=document.documentElement.style;r.setProperty('--bg',BG[i][1]);r.setProperty('--dia',AC[j][1])},
 next(k){const c=theme.get();c[k]=(c[k]+1)%5;try{localStorage.setItem('manca-theme',JSON.stringify(c))}catch(_){}theme.use()}};
export default function makeWall(el,strong=.3,move=true){const css=getComputedStyle(document.documentElement),col=(n,d)=>css.getPropertyValue(n).trim()||d,bg=col('--bg','#2b070b'),c='%23'+col('--dia','#c9ced6').replace('#','');
 const w=document.createElement('div'),t=document.createElement('i');w.className='wall';w.setAttribute('aria-hidden','true');w.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-2;background:'+bg;
 t.style.cssText='position:absolute;inset:-120px;opacity:'+strong+';background:url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'120\' height=\'120\'><g stroke=\''+c+'\' stroke-width=\'3\' fill=\'%23000\' fill-opacity=\'.35\'><path d=\'M30 8L52 30L30 52L8 30Z\'/><path d=\'M90 68L112 90L90 112L68 90Z\'/></g><g fill=\''+c+'\'><path d=\'M90 24L96 30L90 36L84 30Z\'/><path d=\'M30 84L36 90L30 96L24 90Z\'/></g></svg>") 0 0/120px 120px repeat'+(move?';animation:wall 40s linear infinite;will-change:transform':'');
 const v=document.createElement('b');v.style.cssText='position:absolute;inset:0;background:radial-gradient(closest-side,rgba(0,0,0,.5),rgba(0,0,0,.12) 75%)';w.append(t,v);el.prepend(w);return w}
