/*
 * Manca: the list of songs and a song's settings, as rows for a menu: [[what it says, what it does], ...]. The start menu's song page (index.html here) and the pause menu in the world both use it.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * Songs you have added or played are remembered by this browser, on this computer (IndexedDB), so they need not be picked again. Nothing is sent anywhere.
 */
const {findSongs}=await import('./charts.js'+new URL(import.meta.url).search);   /* the page's own ?v=, so never an old copy from the browser's cache beside a new game */
const KEEP=30,idb=f=>new Promise((ok,no)=>{const q=indexedDB.open('manca-songs',1);q.onupgradeneeded=()=>q.result.createObjectStore('songs',{keyPath:'id'});q.onerror=()=>no(q.error);q.onsuccess=()=>{const d=q.result,t=d.transaction('songs','readwrite'),r=f(t.objectStore('songs'));t.oncomplete=()=>{d.close();ok(r&&r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}});
const idOf=s=>(s.name+'|'+(s.ini.artist||'')+'|'+(s.ini.charter||'')).toLowerCase();
async function remembered(){try{const l=(await idb(s=>s.getAll())||[]).sort((a,b)=>b.at-a.at),out=[];for(const k of l){try{const s=(await findSongs(k.sng?[k.sng]:k.files.map(([name,f,dir])=>({name,webkitRelativePath:dir+'/'+name,arrayBuffer:()=>f.arrayBuffer()}))))[0];if(s){s.kept=k.id;out.push(s)}}catch(e){console.error('a remembered song',e)}}return out}catch(e){console.error('songs are not remembered here',e);return []}}
async function remember(s){try{const id=idOf(s),k={id,at:Date.now()};if(s.sng)k.sng=s.sng;else if(s.picked)k.files=s.picked;else if(s.kept){await idb(o=>{const q=o.get(s.kept);q.onsuccess=()=>{if(q.result){q.result.at=k.at;o.put(q.result)}}});return}else return;await idb(o=>o.put(k));s.kept=id;
  const all=(await idb(o=>o.getAll())).sort((a,b)=>b.at-a.at).slice(KEEP);if(all.length)await idb(o=>{all.forEach(x=>o.delete(x.id))})}catch(e){console.error('could not remember the song',e)}}

/* HW: the highway. play(again): hide the menu and go. draw(): show the rows again. tell(text): a line to read */
/* alone: the menu has its own way back to the list */
export default function makeSongs({HW,play,draw,tell,alone}){const S=HW.S;let page=0,say='',old=[],asked=false;
const go=f=>async()=>{if(say)return;const s=t=>{say=t;draw()};s('One moment');let m='';try{m=await f(s)||''}catch(e){console.error(e);m=e.message}say='';if(m)tell(m);draw(true)};
const list=found=>{const ids=new Set(found.map(idOf));S.songs=[...found,...old.filter(s=>!ids.has(idOf(s)))]};
const first=go(async()=>{old=await remembered();if(!S.songs.length)S.songs=old});
const choose=(x,s)=>HW.choose(x,s).then(()=>remember(x)).then(()=>{if(x.kept){old=[x,...old.filter(o=>idOf(o)!==idOf(x))];S.songs=[x,...S.songs.filter(o=>idOf(o)!==idOf(x))]}});
const open=dir=>()=>{if(navigator.userActivation&&!navigator.userActivation.isActive){tell('Press Enter or click it: browsers do not let a controller open files');draw();return}return got(()=>HW.open(dir))};
/* new songs: into the list, and if it is one, it is picked */
const got=take=>go(async s=>{const had=S.songs;S.sound=S.chart=null;page=0;const m=await take();if(m)return m;if(S.songs===had)return '';const f=S.songs.filter(x=>x.sng||x.picked);list(f);/* songs added earlier stay in the list, and added ones are kept as played ones are, KEEP of them */old=[...S.songs];if(f.length===1)await choose(f[0],s);else(async()=>{for(const x of f.slice(0,KEEP).reverse())await remember(x)})()})();
const forget=go(async()=>{const id=S.song.kept;await idb(o=>o.delete(id));old=old.filter(x=>x.kept!==id);S.songs=S.songs.filter(x=>x!==S.song&&x.kept!==id);S.sound=S.chart=null;S.notes=[]});
const turn=(l,v)=>l[(l.indexOf(v)+1)%l.length],api={get busy(){return !!say},get saying(){return say},
 /* for the song's own page (index.html): starting it. how: play (from the start), on, section, watch */
 run(how){if(how==='play'||how==='section')S.auto=false;if(how==='watch')S.auto=true;play(how==='play'||how==='watch',false,how==='section'&&HW.section?HW.section[0]:undefined)},
 /* its settings: [name, what it is set to, a step one way or the other]. mid: in the middle of a run only those that do not change the notes */
 set(mid){const step=(l,v,d)=>l[(l.indexOf(v)+d+l.length)%l.length],again=f=>d=>{f(d);S.notes=[];HW.save();draw()},keep=f=>d=>{f(d);HW.save();draw()},n=HW.PLAY.SPEEDS.length;return [
  ...(mid?[]:[...(HW.parts().length>1?[['Part',HW.PARTS[S.part],d=>go(async s=>{S.part=step(HW.parts(),S.part,d);HW.fit();S.notes=[];HW.save();await HW.load(s)})()]]:[]),
   ['Arrows',S.steps?'which way it goes':'a place for each note',again(()=>{S.steps=!S.steps})],['Strumming',S.strum?'with A':'not needed',again(()=>{S.strum=!S.strum})]]),
  ['Note speed',(S.speed+1)+' of '+n,keep(d=>{S.speed=(S.speed+d+n)%n})],['Timing',S.late?'notes '+Math.abs(S.late)+' ms '+(S.late>0?'later':'earlier'):'as it is',keep(d=>{S.late=S.late+d*15>150?-60:S.late+d*15<-60?150:S.late+d*15})]]},
 level(l){if(l===S.level||!HW.levels().includes(l))return;S.level=l;S.notes=[];HW.save();draw()},
 /* all the songs, and the two ways to add more, for the list on the song's page */list(){if(!asked){asked=true;setTimeout(first,0)}return S.songs.map(x=>[x,go(s=>choose(x,s))])},/* "Add Songs supports both SNG and folder formatted songs": .sng files, or the files of a song (notes, song.ini, sound, cover) picked together */add:[['Add Songs',open(false)],['Load Folder',open(true)]],drop:files=>got(()=>HW.take(files)),
 get kept(){return !!(S.song&&S.song.kept)},forget(){return forget()},leave(){S.notes=[];S.at=-1;S.done=false},get title(){return HW.ready?S.song:null},
 back(){if(!HW.ready)return false;S.sound=S.chart=null;S.notes=[];draw(true);return true},
 rows(){if(!asked){asked=true;setTimeout(first,0)}if(say)return [[say,()=>{}]];
  if(HW.ready){const me=(a,k)=>()=>{S.auto=false;play(a,k)},it=()=>{S.auto=true;play(true,false)};return [...(S.notes.length&&!S.done&&S.at>0?[['Go on',()=>play(false,!!S.over)],['From the start',()=>play(true,!!S.over)],...(S.auto||S.over?[['Play it yourself',me(true,false)]]:[]),...(S.auto?[]:[['Watch a perfect run',it]]),...(alone||S.over?[]:[['Skate to it',me(true,true)]])]:[['Play',me(true,false)],['Watch a perfect run',it],...(alone?[]:[['Skate to it',me(true,true)]])]),['Level: '+S.level,()=>{S.level=turn(HW.levels(),S.level);S.notes=[];HW.save();draw()}],
   ...(HW.parts().length>1?[['Part: '+HW.PARTS[S.part],go(async s=>{S.part=turn(HW.parts(),S.part);HW.fit();HW.save();await HW.load(s)})]]:[]),['Arrows: '+(S.steps?'which way it goes':'a place for each note'),()=>{S.steps=!S.steps;S.notes=[];HW.save();draw()}],['Strumming: '+(S.strum?'with A':'not needed'),()=>{S.strum=!S.strum;S.notes=[];HW.save();draw()}],['Note speed: '+(S.speed+1)+' of '+HW.PLAY.SPEEDS.length,()=>{S.speed=(S.speed+1)%HW.PLAY.SPEEDS.length;HW.save();draw()}],
   ['Timing: '+(S.late?'notes '+Math.abs(S.late)+' ms '+(S.late>0?'later':'earlier'):'as it is'),()=>{S.late=S.late>=150?-60:S.late+15;HW.save();draw()}],...(alone?[]:[['Skating: road '+['left','middle','right'][S.side],()=>{S.side=(S.side+1)%3;HW.save();draw()}],['Another song',()=>api.back()]]),
   ...(S.song.kept?[['Forget this song',forget]]:[])];}
  const n=5,l=S.songs,pages=Math.max(1,Math.ceil(l.length/n));page%=pages;return [...l.slice(page*n,page*n+n).map(x=>[x.name.length>24?x.name.slice(0,23)+'…':x.name,go(s=>choose(x,s))]),...(pages>1?[['More ('+(page+1)+' of '+pages+')',()=>{page++;draw(true)}]]:[]),['Open .sng files',open(false)],['Open a song folder',open(true)]]}};
return api}
