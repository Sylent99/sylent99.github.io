# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
from cg import *;from cg3 import B
T=[('plate %d, decks flat'%a,dict(plate=float(a),trail=.04),dict(most_tip=.0001)) for a in (1,8,15,30)]+[('plate %d, decks tipped'%a,dict(plate=float(a),trail=.04),{}) for a in (1,8,15,30)]
BK=dict(hz=1.6,back_m=.16,front_m=.03,front_shove=.3)
T+=[('back works %s %s'%(s,tk),dict(trail=.04),dict(BK,shove=s,tipk=tk)) for s in (130.,170.,200.) for tk in (1.,1.3)]
T+=[('both ends %s'%h,dict(trail=.04),dict(hz=h,shove=100.,back_m=.12,front_m=-.07,tipk=1.3)) for h in (1.4,1.6,1.9)]
if __name__=='__main__':
    with Pool(2) as p:
        for (n,g,k),r in zip(T,p.map(f,[(dict(g,swdamp=.03),dict(B,**k)) for n,g,k in T])):print('  %-28s v %.2f eff %.0f%% front %.0f back %.0f cm tip %.0f skid %.0f'%(n,r[0],r[1]*100,*r[2:6]))
