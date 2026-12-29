# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
import cast as C,numpy as np,itertools,sys;from multiprocessing import Pool
def f(a):
    geo,k=a
    try:
        C.build(**geo);r=C.ride(T=7.5,**k);v=r['v']
        if r['up']<1:return (-9,-9,0,0,0,0,0,geo,k)
        a0=110;gain=.5*C.M*(v[-50:].mean()**2-v[a0:a0+50].mean()**2);w=r['motor'][a0:].sum()+r['hold'][a0:].sum();Y=r['Y'][a0:];return (v[-50:].mean(),gain/w,np.ptp(Y[:,0])*50,np.ptp(Y[:,1])*50,np.degrees(np.abs(r['tip']).max()),r['skid'][a0:].sum(),w,geo,k)
    except Exception as e:return (-9,-9,0,0,0,0,0,geo,str(e))
def show(J,n=8):
    with Pool(2) as p:R=p.map(f,J,1)
    for key,t in ((0,'fastest'),(1,'most efficient')):
        print(t)
        for r in sorted(R,key=lambda r:-r[key])[:n]:print('  v %.2f eff %.0f%% front %.0f back %.0f cm tip %.0f skid %.0f work %.0f'%(r[0],r[1]*100,*r[2:7]),r[7],r[8])
    return R
if __name__=='__main__':
    K=dict(hz=1.3,shove=150.,back_m=.10,front_m=-.03)
    R=show([(dict(plate=p,trail=t,stiff=s),K) for p in (10.,20.,30.,40.) for t in (.02,.035,.05,.07) for s in (2.6,5.)])
