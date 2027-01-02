# A DESIGN ON PAPER, not the game (ROADMAP 1.179): which trick every note of a song would spell. Reads /tmp/kr_(song).json, which arrows.mjs writes: node arrows.mjs PORT song. Songs are never in the repo
import json,collections
side=lambda n:(1 if 2 in n['l'] else -1 if 0 in n['l'] else 0)
# same side as the flick: the feet go the same way (varial, tre, laser); the other side: they cross (hard, inward)
K={(1,0):'Kickflip',(1,1):'Varial kickflip',(1,2):'Tre flip',(1,-1):'Hardflip',(1,-2):'360 hardflip',(-1,0):'Heelflip',(-1,1):'Varial heelflip',(-1,2):'Laser flip',(-1,-1):'Inward heelflip',(-1,-2):'360 inward heelflip'}
def run(N,cap=lambda i:2,MIN=.4):
    out=[];sc=0;cnt=0;pops=0;nose=False;last=-9;lt=-9;stat=collections.Counter()
    for i,n in enumerate(N):
        s=side(n);t=n['t'];nx=next((m for m in N[i+1:i+12] if len(m['l'])>1 or m['run'] or m['len']),None);room=(nx['t']-t) if nx else 9
        if t-last>.9:sc=cnt=pops=0
        last=t+(n['len'] or 0);two=len(n['l'])>1
        if n['len'] or n['run']>=4:stat['held']+=1;sc=s;cnt=1;pops=0;continue
        if s==0:
            pops+=1;nose=n['l']==[3];continue
        flick=(pops>0 and not two and t-lt>=MIN and room>=.25) or (two and room>=MIN)
        if flick and t-lt>=MIN:
            k=min(cap(i),2,cnt+(1 if pops>=3 and sc else 0)) if sc else 0
            nm=K[(s,k*(1 if s==sc else -1))];nm=('Nollie '+nm[0].lower()+nm[1:]) if nose and pops and not two else nm
            out.append((t,nm));lt=t;sc=s;cnt=1;pops=0;nose=False
        else:
            stat['grind' if two else 'carve']+=1
            cnt=cnt+1 if s==sc else 1;sc=s
            if two:pops=0
    return out,stat
if __name__=='__main__':
    nm=dict(v='Riot of Violence',m='Master of Puppets',r='Rapp Snitch Knishes',d='1000 Eyes',js='Jesus Saves',bm='Black Magic',cw='Chemical Warfare',ev='Am I Evil (Diamond Head)',evm='Am I Evil (Metallica)',mb='My Mannequin Can Dance',sl='Watch It Crash',sh='Santeria (Harmonix)',sn='Santeria (Neversoft)',k5='When You Were Young',bone='bOne(r)')
    allk=set(K.values())
    for f,a in nm.items():
        N=json.load(open(f'/tmp/kr_{f}.json'))['notes'];o,st=run(N);c=collections.Counter(x[1] for x in o);T=max(1,len(o));base=collections.Counter(x[1].replace('Nollie ','') for x in o);B=collections.Counter()
        for k,v in base.items():B[k[0].upper()+k[1:]]+=v
        print(f"{a:26s} {len(N):5d} notes {len(o):4d} flips, {len(c):2d} kinds, {len([k for k in allk if k in B]):2d}/10 flips, top: {c.most_common(1)[0][0] if c else '-'} {100*c.most_common(1)[0][1]//T if c else 0}%, twice in a row {100*sum(x[1]==y[1] for x,y in zip(o,o[1:]))//T}%, tre {B['Tre flip']}, missing {sorted(allk-set(B))}")
