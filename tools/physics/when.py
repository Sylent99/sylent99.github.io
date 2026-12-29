# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import sys;from feet import *
def table(z,seed,v0=1.5,T=12):
    q=ride(z,v0,T,.1,seed);h=q['hf'];up=h>.006;print(timing(q));n=len(h);out=[]
    # set-downs of each foot
    def runs(c):
        r=[];s=None
        for k in range(n):
            if c[k] and s is None:s=k
            if not c[k] and s is not None:
                if k-s>3:r.append((s,k))
                s=None
        return r
    L,R=runs(up[:,0]),runs(up[:,1]);print('beat',round(q['T'],2),'s, up',round(q['alive']*T,1))
    for a,b in L:
        rr=[r for r in R if r[0]>=a-5][:1]
        if not rr:break
        c,d=rr[0];nx=[l for l in L if l[0]>a][:1];per=(nx[0][0]-a)/62.5 if nx else 0
        print(f"t {a/62.5:5.2f} speed {q['sp'][a:a+60].mean():.2f} | left lifted {(b-a)/62.5:.2f} s, right lifts {(c-a)/62.5:.2f} s later for {(d-c)/62.5:.2f} s | both down after left {(c-b)/62.5:.2f}, after right {((nx[0][0]-d)/62.5) if nx else 0:.2f} | feet apart when passing {q['gap'][a:b].min()*100 if 'gap' in q else 0:.0f}")
    return q
if __name__=='__main__':table(np.load(sys.argv[1]),int(sys.argv[2]))
