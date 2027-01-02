/*
 * Manca: a line, in a song: what the notes and the presses between them spell, and the speed that pays for it. Copyright (c) 2026 Sylent99. MIT License (see LICENSE). Loaded by highway.js.
 *
 * Beatrice's, 2 January 2027 (docs/ROADMAP.md 1.179 has the whole talk, 1.180 what was built of it): "I want people to be like omg how'd you get so good, I wanna be able to do tre flips on this song", "Ghost notes are how to get different tricks on repetitive riffs", "You want to keep your speed", and of the hardest tricks: "they ... fold over on themselves rather than spinning the tail the direction (side) that the board rolls".
 *
 * SCOOP, POP, FLICK, the order of her own trick book in the sandbox.
 *   POP: A. Or down by itself, the tail, or up by itself, the nose (a nollie, unless the tail, down, pops after it).
 *   FLICK: the first side after it: right a kickflip, left a heelflip. Two arrows at once are pop and flick in one.
 *   SCOOP: the sides since the last trick, and only the last ones that are alike. The same side as the flick: the feet go one way, a varial, and twice a tre or a laser. The other side: the board folds over on itself, a hardflip or an inward, and twice their 360s. That is the harder one for the thumb too, which has to cross.
 *   A side that flicked is used up: it is not the scoop of the next one. So A, right, A, right is two kickflips, and what makes something else of it is what you put between.
 * GHOST NOTES are presses that are no note of the chart. They cost nothing and count like the others.
 * SPEED, 0 to 1. Notes that are hit give it, the nearer to their time the more, and by how long it was since the last one (at most WIDE seconds), so that a slow song gives as much in a minute as a quick one; rolling and grinding lose it slowly; a flip takes COST, by how far it turns. If there is not enough the same trick comes smaller, and below the least of them the board only rolls. A miss takes most of it.
 * THE JUDGE: a trick that was done among the last MEMORY ones pays less, each time.
 */
export const SPEED={START:.35,HIT:[.09,.1],ROLL:.022,GRIND:.05,SWITCH:.03,MISS:.4,COST:[.03,.18,.34]},MEMORY=8,BORED=.7,LEAST=.25,GHOST=1.5;
const WIDE=1,KEEP=.95,APART=.4,AHEAD=.6,NAMES={r0:'Kickflip',r1:'Varial kickflip',r2:'Tre flip','r-1':'Hardflip','r-2':'360 hardflip',l0:'Heelflip',l1:'Varial heelflip',l2:'Laser flip','l-1':'Inward heelflip','l-2':'360 inward heelflip'};
export const PAYS={r0:200,r1:300,r2:500,'r-1':400,'r-2':700,l0:200,l1:300,l2:500,'l-1':400,'l-2':700};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),side=l=>l.includes(2)?1:l.includes(0)?-1:0;
export default function makeLines(){let sc=0,n=0,pops=0,nose=false,own=false,at=-9,flipped=-9,past=[],pumped=-9;
const fresh=t=>{if(t-at>KEEP){sc=n=pops=0;nose=own=false}at=t},done=()=>{sc=n=pops=0;nose=own=false},scoop=s=>{n=s===sc?n+1:1;sc=s};
const api={speed:SPEED.START,
 reset(){done();at=flipped=pumped=-9;past=[];api.speed=SPEED.START},
 hit(off,t){const w=cl(t-pumped,0,WIDE);pumped=t;api.speed=cl(api.speed+w*(SPEED.HIT[0]+SPEED.HIT[1]*(1-cl(Math.abs(off)/.09,0,1))),0,1)},
 lose(v){api.speed=cl(api.speed-v,0,1)},miss(){api.speed*=SPEED.MISS;done()},
 /* how much of its worth the judge still gives for it */
 worth(name){const k=past.filter(x=>x===name).length;past.push(name);if(past.length>MEMORY)past.shift();return Math.max(LEAST,Math.pow(BORED,k))},
 flick(s,t){let k=sc?Math.min(2,n)*(s===sc?1:-1):0;const nollie=nose;let g=own;while(k&&api.speed<SPEED.COST[Math.abs(k)])k-=Math.sign(k);g=g&&!!k;done();if(api.speed<SPEED.COST[Math.abs(k)]*.6)return null;api.lose(SPEED.COST[Math.abs(k)]);flipped=t;
  const key=(s>0?'r':'l')+k,b=NAMES[key],same=k>0?-1:1,kick=s>0;return {kick,nollie,ghost:g,name:nollie?'Nollie '+b[0].toLowerCase()+b.slice(1):b,p:PAYS[key]+(nollie?50:0),half:Math.abs(k)===1?same*(kick?1:-1):0,spin:Math.abs(k)===2?Math.sign(k):0,size:Math.abs(k)}},
 /* a note of the chart that was hit. row: two arrows with others right behind them, which is a grind. Gives back the flip, if it is one */
 note(l,t,{row,held}={}){fresh(t);const s=side(l);if(held){done();return null}if(l.length>1){if(row){pops=0;return null}return api.flick(s,t)}if(!s){nose=l[0]===1?false:pops?nose:l[0]===3;pops++;return null}
  if(pops&&t-flipped>=APART)return api.flick(s,t);scoop(s);pops=0;return null},
 /* a press between the notes. next: how long until a note of the chart that has a side. With one near it is a scoop for that one; with room it can be the flick itself */
 ghost(l,t,next){fresh(t);own=true;const s=l===4?0:side([l]);if(!s){nose=l===1?false:pops?nose:l===3;pops++;return null}if(pops&&next>AHEAD&&t-flipped>=APART)return api.flick(s,t);scoop(s);return null}};
return api}
