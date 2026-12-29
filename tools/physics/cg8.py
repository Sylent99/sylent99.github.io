# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
from cg import *
def pr(t,R,key,n=8):
    print(t);[print('  v %.2f eff %.0f%% front %.1f back %.1f tip %.0f skid %.0f'%(r[0],r[1]*100,r[2],r[3],r[4],r[5]),{a:b for a,b in r[7].items()},{a:b for a,b in r[8].items()}) for r in sorted([r for r in R if r[0]>1.5],key=key)[:n]]
if __name__=='__main__':
    G=dict(plate=30.,down=.05,back=.032)
    J=[(dict(G,stiff=st),dict(hz=h,shove=s,back_m=b,front_m=fm,front_shove=fs)) for st in (2.6,4.) for h in (1.3,1.6) for s in (150.,200.) for b in (.12,.18) for fm in (.0001,.02) for fs in (.5,.8,1.2)]
    with Pool(2) as p:R=p.map(f,J,1)
    pr('front against back, quietest',R,lambda r:r[2]/r[3]);pr('efficient with front under half',[r for r in R if r[2]<.5*r[3]],lambda r:-r[1])
    b=sorted([r for r in R if r[2]<.55*r[3]] or R,key=lambda r:-r[1]+.6*r[2]/r[3])[0];print('take',b)
    J=[(dict(G,down=d,back=k,stiff=b[7]['stiff']),b[8]) for d in (.03,.04,.05,.06) for k in (.02,.026,.032,.038)]
    with Pool(2) as p:pr('our own sizes',p.map(f,J,1),lambda r:-r[1]+.6*r[2]/r[3],8)
