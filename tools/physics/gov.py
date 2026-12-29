# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
from feet import *
from multiprocessing import Pool
def f(a):
    nm,vt,es,sd=a;z=np.load(nm);z=np.concatenate([z,np.zeros(N-len(z))]);z[NAME.index('vt')]=vt-9;z[NAME.index('ease')]=(es-.5)/.15
    q=[ride(z,v,12,.1,s) for v in (0,1.5) for s in range(sd,sd+8)];return a[:3],np.mean([x['alive'] for x in q[:8]])*12,np.mean([x['alive'] for x in q[8:]])*12,np.mean([x['sp'][-30:].mean() for x in q if len(x['sp'])>30] or [0])
if __name__=='__main__':
    J=[(n,v,e,100) for n in ('feet_v3a.npy','feet_v3b.npy','feet_v3c.npy') for v in (9,1.8,2.4,3.0) for e in (.15,.5)]
    with Pool(2) as Q:
        for r in sorted(Q.map(f,J,1),key=lambda r:-r[1]-r[2])[:10]:print(r[0],'from 0:',round(r[1],1),'from 1.5:',round(r[2],1),'speed',round(r[3],1))
