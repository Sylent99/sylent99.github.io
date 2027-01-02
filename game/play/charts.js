/*
 * Manca: reads songs made for Clone Hero. Nothing is sent anywhere: the files stay on the player's computer, and none are kept in this repo.
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * A song is a folder (notes.chart or notes.mid, song.ini, and the sound, often one file an instrument) or the same in one file, .sng (layout: github.com/mdsitton/SngFileFormat).
 */
const LEVELS=['Easy','Medium','Hard','Expert'],PARTS={Single:'Guitar',GHLGuitar:'Guitar, 6 frets',DoubleBass:'Bass',DoubleRhythm:'Rhythm',Keyboard:'Keys',GHLBass:'Bass, 6 frets'},TRACKS={'PART GUITAR':'Single','T1 GEMS':'Single','PART BASS':'DoubleBass','PART RHYTHM':'DoubleRhythm','PART KEYS':'Keyboard','PART GUITAR GHL':'GHLGuitar','PART BASS GHL':'GHLBass'};
export {LEVELS,PARTS};
/* SIX FRETS, Guitar Hero Live: two rows of three. 10 to 12 are the white (lower) row, 13 to 15 the black (upper) one. On the d-pad the outer two are left and right, and the middle one is up for black and down for white; a chord stays two ways a thumb
   can press together, so the first and the last fret at once become the first and the middle, and both rows of an outer fret at once (a barre) that way and down. What comes out is in this game's own frets: 0 left, 1 down, 2 right, 3 up */
function six(f){const rows=[0,1,2].map(c=>[f.includes(10+c),f.includes(13+c)]),on=rows.map(r=>r[0]||r[1]),mid=rows[1][1]&&!rows[1][0]||!on[1]&&f.every(x=>x>12)?3:1;if(!f.some(x=>x>9))return f;
 if(on[0]&&(on[1]||on[2]))return [0,mid];if(on[1]&&on[2])return [mid,2].sort();if(on[1])return [rows[1][1]?3:1];const c=on[0]?0:2;return rows[c][0]&&rows[c][1]?[1,c].sort():[c]}
const SOUND=/\.(ogg|opus|mp3|wav|m4a|flac)$/i,base=p=>p.split('/').pop();
const words=b=>{const u=new Uint8Array(b);return u[0]===255&&u[1]===254?new TextDecoder('utf-16le').decode(b):u[0]===254&&u[1]===255?new TextDecoder('utf-16be').decode(b):new TextDecoder().decode(b).replace(/^\uFEFF/,'')};

/* the songs in what was picked: [{name, ini, files: {lower-case name: a thing with arrayBuffer()}}] */
export async function findSongs(list){const by=new Map(),out=[];
 for(const f of list){if(/\.sng$/i.test(f.name)){try{const s=await unpack(f);s.sng=f;out.push(s)}catch(e){console.error(f.name,e)}continue}const p=f.webkitRelativePath||f.name,d=p.includes('/')?p.slice(0,p.lastIndexOf('/')):'';if(!by.has(d))by.set(d,{});by.get(d)[f.name.toLowerCase()]=f}
 for(const [d,files] of by)if(files['notes.chart']||files['notes.mid']||Object.keys(files).some(n=>n.endsWith('.chart')))out.push({name:base(d)||'Song',ini:{},files,picked:Object.values(files).every(f=>f instanceof Blob)?Object.values(files).map(f=>[f.name,f,base(d)||'Song']):null});
 for(const s of out){if(s.files['song.ini']){const t=words(await s.files['song.ini'].arrayBuffer());for(const l of t.split(/\r?\n/)){const m=/^\s*([^=;[]+?)\s*=\s*(.*?)\s*$/.exec(l);if(m)s.ini[m[1].toLowerCase()]=m[2]}}if(s.ini.name)s.name=s.ini.name.replace(/<[^>]*>/g,'')}
 return out.sort((a,b)=>a.name.localeCompare(b.name))}

async function unpack(file){const H=new DataView(await file.slice(0,42).arrayBuffer()),id=String.fromCharCode(...new Uint8Array(H.buffer,0,6));if(id!=='SNGPKG')throw new Error('not a .sng');const mask=new Uint8Array(H.buffer.slice(10,26)),n64=(v,o)=>Number(v.getBigUint64(o,true));
 const ml=n64(H,26),m=new DataView(await file.slice(34,34+ml).arrayBuffer()),T=new TextDecoder(),ini={};let o=8;for(let i=n64(m,0);i>0;i--){const a=m.getInt32(o,true),k=T.decode(new Uint8Array(m.buffer,o+4,a));o+=4+a;const b=m.getInt32(o,true);ini[k.toLowerCase()]=T.decode(new Uint8Array(m.buffer,o+4,b));o+=4+b}
 const at=34+ml,il=n64(new DataView(await file.slice(at,at+8).arrayBuffer()),0),x=new DataView(await file.slice(at+8,at+8+il).arrayBuffer()),files={};o=8;
 for(let i=n64(x,0);i>0;i--){const a=x.getUint8(o),name=T.decode(new Uint8Array(x.buffer,o+1,a));o+=1+a;const len=n64(x,o),from=n64(x,o+8);o+=16;
  files[base(name).toLowerCase()]={name,async arrayBuffer(){const b=new Uint8Array(await file.slice(from,from+len).arrayBuffer());for(let j=0;j<b.length;j++)b[j]^=mask[j&15]^(j&255);return b.buffer}}}
 return {name:file.name.replace(/\.sng$/i,''),ini,files}}

/* ---------------------------------------------------------------- the notes: {res, tempo: [[tick, seconds, seconds a tick]], bars: [seconds], charts: {Single: {Medium: [{t, len, frets}]}}, sections, offset} */
export async function readChart(song){const c=song.files['notes.chart']||song.files[Object.keys(song.files).find(n=>n.endsWith('.chart'))],R=c?fromChart(words(await c.arrayBuffer())):fromMidi(new DataView(await song.files['notes.mid'].arrayBuffer()));
 const T=[];let at=0,tick=0,per=.5/R.res;if(!R.B.length||R.B[0][0]>0)R.B.unshift([0,.5]);for(const [k,beat] of R.B){at+=(k-tick)*per;tick=k;per=beat/R.res;T.push([k,at,per])}
 const sec=k=>{let lo=0,hi=T.length-1;while(lo<hi){const m=lo+hi+1>>1;if(T[m][0]<=k)lo=m;else hi=m-1}return T[lo][1]+(k-T[lo][0])*T[lo][2]},d=song.ini.delay!==undefined&&+song.ini.delay?+song.ini.delay/1000:R.offset||0,charts={};let last=0;
 for(const p in R.charts)for(const l in R.charts[p]){const by=new Map();for(const [k,f,len] of R.charts[p][l]){const n=by.get(k)||{t:sec(k)+d,k,len:0,frets:[]};if(f===5)n.force=1;/* nor is 5: picked or not the other way round than it would be */else if(f===6)n.tap=1;/* 6 is no fret: it says the note is a tap */else if(!n.frets.includes(f))n.frets.push(f);if(len)n.len=Math.max(n.len,sec(k+len)-sec(k));by.set(k,n);last=Math.max(last,k+len)}
  const N=[...by.values()].filter(n=>n.frets.length).sort((a,b)=>a.t-b.t);N.forEach((n,i)=>{const a=N[i-1],own=i>0&&n.frets.length===1&&n.k-a.k<=R.res*65/192&&!a.frets.includes(n.frets[0]);/* not picked: a tap, or a single note soon after another one, unless the charter turned that round */n.hopo=!!n.tap||i>0&&own!==!!n.force;n.ham=!!n.force&&i>0&&n.k-N[i-1].k>R.res*65/192});/* a hammer-on or pull-off that the charter put where it would have been picked */if(p.startsWith('GHL'))for(const n of N)n.frets=six(n.frets);if(N.length)(charts[p]=charts[p]||{})[l]=N}
 const beats=[];for(let k=0,S=R.TS.length?R.TS:[[0,4]],i=0,n=0;k<=last+R.res*4;){while(S[i+1]&&S[i+1][0]<=k){i++;n=0}beats.push([sec(k)+d,n%S[i][1]===0]);n++;k+=R.res}
 /* solos, in seconds: marked in the track itself, or else the sections that are called one */
 const secs=R.E.map(([k,s])=>[sec(k)+d,s]),solos=(p,l)=>{const S=(R.solos||{})[p+l];if(S)return S.map(([a,b])=>[sec(a)+d,sec(b)+d]);const o=[];secs.forEach(([a,n],i)=>{if(!/\bsolo\b/i.test(n))return;const b=secs[i+1]?secs[i+1][0]-.001:sec(last)+d;if(o.length&&a-o[o.length-1][1]<.01)o[o.length-1][1]=b;else o.push([a,b])});return o};
 return {charts,beats,solos,lyrics:lines((R.L||[]).map(([k,w,s])=>[sec(k)+d,w,s])),sections:R.E.map(([k,s])=>[sec(k)+d,s])}}

/* THE WORDS, if the song has them: [{a, b, w: [[when, text]]}], a line at a time (a phrase, or half of one that is longer than WIDE letters), each text with the space after it if one belongs there.
   What a syllable ends in: - it goes on in the next one, = the same with a hyphen that is written, + only the tune goes on; # ^ * % $ / say how it is sung. <...> is how it is written */
const WIDE=26;
function lines(L){const rank={end:0,start:1,word:2},P=[];let p=null;L=L.filter(x=>x[1]!=='word'||x[2]).sort((a,b)=>a[0]-b[0]||rank[a[1]]-rank[b[1]]);const marked=L.some(x=>x[1]==='start');
 for(const [t,k,s] of L){if(k==='end'){if(p)p.b=t;p=null;continue}if(k==='start'){if(p&&!p.b)p.b=t;P.push(p={a:t,b:0,w:[]});continue}let x=s.replace(/<[^>]*>/g,'').replace(/_/g,' ').trim();if(/^\+/.test(x)||!x)continue;const on=/[-=][#^*%$\/]*$/.test(x);x=x.replace(/[#^*%$\/]+$/,'').replace(/=$/,'-').replace(/=/g,'-');if(on&&x.endsWith('-')&&!/=[#^*%$\/]*$/.test(s))x=x.slice(0,-1);
  if(!p||!marked&&p.w.length&&t-p.w[p.w.length-1][0]>1.2){if(p)p.b=p.b||p.w[p.w.length-1][0]+1;P.push(p={a:t,b:0,w:[]})}p.w.push([t,x+(on?'':' ')])}
 const out=[];for(const q of P){if(!q.w.length)continue;const all=q.w.reduce((n,x)=>n+x[1].length,0),n=Math.ceil(all/WIDE),end=Math.max(q.b||0,q.w[q.w.length-1][0]+.4);let w=[],len=0,done=0;q.w.forEach((x,i)=>{w.push(x);len+=x[1].length;const z=q.w[i+1];if(!z||x[1].endsWith(' ')&&out&&len>=all/n*.92&&done<n-1){out.push({a:done?w[0][0]:Math.min(q.a,w[0][0]),b:z?z[0]:end,w});w=[];len=0;done++}})}out.forEach((l,i)=>{if(out[i+1]&&l.b>out[i+1].a)l.b=out[i+1].a});return out}

function fromChart(t){const R={res:192,offset:0,B:[],TS:[],E:[],L:[],charts:{}},re=/\[([^\]]+)\]\s*\{([^}]*)\}/g;let m;
 while(m=re.exec(t)){const L=m[2].split(/\r?\n/),line=/^(Easy|Medium|Hard|Expert)(Single|DoubleBass|DoubleRhythm|Keyboard|GHLGuitar|GHLBass)$/.exec(m[1]);
  if(m[1]==='Song')for(const l of L){const a=/^\s*(\w+)\s*=\s*"?([^"]*)"?\s*$/.exec(l);if(a&&a[1]==='Resolution')R.res=+a[2]||192;if(a&&a[1]==='Offset')R.offset=+a[2]||0}
  else if(m[1]==='SyncTrack')for(const l of L){const a=/^\s*(\d+)\s*=\s*(B|TS)\s+(\d+)/.exec(l);if(a)a[2]==='B'?R.B.push([+a[1],60000/+a[3]]):R.TS.push([+a[1],+a[3]||4])}
  else if(m[1]==='Events')for(const l of L){const a=/^\s*(\d+)\s*=\s*E\s+"(?:section|prc)[ _]([^"]*)"/.exec(l);if(a)R.E.push([+a[1],a[2].replace(/_/g,' ')]);const y=/^\s*(\d+)\s*=\s*E\s+"(lyric |phrase_start|phrase_end)(.*)"\s*$/.exec(l);if(y)R.L.push([+y[1],{l:'word',s:'start',e:'end'}[y[2][0]==='l'?'l':y[2][7]],y[3]])}
  else if(line){const N=[];let so=null;for(const l of L){const e=/^\s*(\d+)\s*=\s*E\s+"?(solo|soloend)"?\s*$/.exec(l);if(e){if(e[2]==='solo')so=+e[1];else if(so!==null){((R.solos=R.solos||{})[line[2]+line[1]]=R.solos[line[2]+line[1]]||[]).push([so,+e[1]]);so=null}continue}const a=/^\s*(\d+)\s*=\s*N\s+(\d+)\s+(\d+)/.exec(l);if(!a)continue;const f=+a[2];if(line[2].startsWith('GHL')){if(f<5||f===8||f===7||f===5)N.push([+a[1],f===5?5:f===7?7:f===8?15:10+f,f===5?0:+a[3]])}else if(f<8)N.push([+a[1],f,f===6||f===5?0:+a[3]])}(R.charts[line[2]]=R.charts[line[2]]||{})[line[1]]=N}}
 R.B.sort((a,b)=>a[0]-b[0]);return R}

function fromMidi(v){const R={res:v.getUint16(12)||480,offset:0,B:[],TS:[],E:[],L:[],charts:{}},T=new TextDecoder();let o=8+v.getUint32(4);
 while(o+8<=v.byteLength){const end=o+8+v.getUint32(o+4),isT=v.getUint32(o)===0x4d54726b;/* open notes: the key under green when the track says ENHANCED_OPENS, or green while a Phase Shift message says so */let i=o+8,k=0,run=0,part=null,opens=false,sung=false;const open=[0,0,0,0],on={},num=()=>{let n=0,b;do{b=v.getUint8(i++);n=n<<7|b&127}while(b&128);return n};o=end;if(!isT)continue;
  while(i<end){k+=num();let s=v.getUint8(i);if(s&128)i++;else s=run;
   if(s===255){const ty=v.getUint8(i++),len=num(),str=()=>T.decode(new Uint8Array(v.buffer,v.byteOffset+i,len));if(ty===81)R.B.push([k,(v.getUint8(i)<<16|v.getUint8(i+1)<<8|v.getUint8(i+2))/1e6]);else if(ty===88)R.TS.push([k,v.getUint8(i)]);else if(ty===3&&part===null){part=TRACKS[str().trim()]||'';sung=str().trim()==='PART VOCALS'}else if(ty===1||ty===5){if(/ENHANCED_OPENS/.test(str()))opens=true;const a=/^\[?(?:section|prc)[ _](.*?)\]?$/.exec(str());if(a)R.E.push([k,a[1].replace(/_/g,' ')]);if(sung&&!/^\[/.test(str()))R.L.push([k,'word',str()]);else{const y=/^\[?(lyric |phrase_start|phrase_end)(.*?)\]?$/.exec(str());if(y&&part==='')R.L.push([k,y[1][0]==='l'?'word':y[1]==='phrase_start'?'start':'end',y[2]])}}i+=len;continue}
   if(s===240||s===247){const n=num();if(s===240&&n>=7&&v.getUint8(i)===80&&v.getUint8(i+1)===83&&v.getUint8(i+5)===1){const d=v.getUint8(i+4);for(let q=0;q<4;q++)if(d===255||d===q)open[q]=v.getUint8(i+6)}i+=n;continue}run=s;const h=s>>4,a=v.getUint8(i++),b=h===12||h===13?0:v.getUint8(i++);/* a phrase of the singer */if(sung&&a===105&&(h===8||h===9))R.L.push([k,h===9&&b?'start':'end','']);if(!part||h!==8&&h!==9)continue;const ghl=part.startsWith('GHL'),lv=ghl?[58,70,82,94].findIndex(z=>a>=z&&a<=z+6):[60,72,84,96].findIndex(z=>a>=z-(opens?1:0)&&a<=z+4);if(lv<0)continue;
   if(h===9&&b)on[a]=[k,ghl?(a-58)%12?9+(a-58)%12:7:a<[60,72,84,96][lv]||a%12===0&&open[lv]?7:a%12];else if(on[a]!==undefined){const [from,fret]=on[a],len=k-from,P=R.charts[part]=R.charts[part]||{};(P[LEVELS[lv]]=P[LEVELS[lv]]||[]).push([from,fret,len>R.res/3+1?len:0]);delete on[a]}}}
 R.B.sort((a,b)=>a[0]-b[0]);return R}

/* ---------------------------------------------------------------- the sound: what you play (if the song has it by itself) and everything else, each mixed down to one, so a song of eight files takes the room of two */
export async function readSound(song,part,AC,say){const all=Object.keys(song.files).filter(n=>SOUND.test(n)&&!/^(preview|crowd)\./.test(n)),own=part==='DoubleBass'||part==='GHLBass'?/^(bass|rhythm)\./:part==='DoubleRhythm'?/^rhythm\./:part==='Keyboard'?/^keys\./:/^guitar\./,mine=all.length>1?all.filter(n=>own.test(n)):[],out={mine:null,rest:null};if(!all.length)throw new Error('This song has no sound file');
 let n=0;for(const f of all){say&&say('Sound '+(++n)+' of '+all.length);const b=await new Promise(async(y,x)=>{try{const p=AC.decodeAudioData(await song.files[f].arrayBuffer(),y,()=>x(new Error('This browser can not play '+f)));if(p&&p.catch)p.catch(()=>{})}catch(e){x(e)}}),to=mine.includes(f)?'mine':'rest',h=out[to];
  if(!h||b.length>h.length){const g=AC.createBuffer(2,b.length,b.sampleRate);for(const c of [0,1]){const d=g.getChannelData(c);d.set(b.getChannelData(Math.min(c,b.numberOfChannels-1)));if(h){const q=h.getChannelData(c);for(let i=0;i<q.length;i++)d[i]+=q[i]}}out[to]=g}
  else for(const c of [0,1]){const d=h.getChannelData(c),q=b.getChannelData(Math.min(c,b.numberOfChannels-1));for(let i=0;i<q.length;i++)d[i]+=q[i]}}
 return out}
