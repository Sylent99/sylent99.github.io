# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import sys;from feet import *
def lifts(z,v0=1.5,T=12):
    best=None
    for s in range(50,70):
        rec=[];q=ride(z,v0,T,.1,s,rec=rec)
        if best is None or q['alive']>best[0]['alive']:best=(q,rec,s)
        if q['alive']==1:break
    q,rec,s=best;d=mj.MjData(m);H=[]
    for x,Q in rec:
        h=[]
        for n,g in zip('FB',BG):
            b=m.geom_bodyid[g];R=np.zeros(9);mj.mju_quat2Mat(R,Q[b]);c=x[b]+R.reshape(3,3)@m.geom_pos[g];ax=np.zeros(9);mj.mju_quat2Mat(ax,m.geom_quat[g]);a=R.reshape(3,3)@ax.reshape(3,3)[:,2];h.append(c[2]-abs(a[2])*m.geom_size[g][1]-.006)
        H.append(h)
    H=np.array(H)*100;up=H>.5;r=q['T'];n=len(H);bt=n/62.5/r
    print(f"seed {s} up {q['alive']*T:.1f} s, v0 {v0} -> {q['sp'][-40:].mean():.2f}; beat {r:.2f} s; foot clear of the ice: left {up[:,0].mean()*100:.0f}% right {up[:,1].mean()*100:.0f}% of the time, highest {np.percentile(H[:,0],97):.1f} / {np.percentile(H[:,1],97):.1f} cm; lifts per beat {np.sum(np.diff(up[:,0].astype(int))==1)/bt:.1f} / {np.sum(np.diff(up[:,1].astype(int))==1)/bt:.1f}")
if __name__=='__main__':
    z=np.load(sys.argv[1]);[lifts(z,v) for v in (0,1.5,3)];g=X0+SC*z;print({n:round(float(v),2) for n,v in zip(NAME,g)})
