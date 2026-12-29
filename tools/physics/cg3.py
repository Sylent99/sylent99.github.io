# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
from cg import *
B=dict(hz=1.6,shove=110.,back_m=.12,front_m=-.04,front_shove=1.)
if __name__=='__main__':
    with Pool(2) as p:
        print('tilt'); 
        T=[('as set',{}),('decks kept flat',dict(most_tip=.0001)),('half the tilt',dict(tipk=.5)),('half more',dict(tipk=1.5)),('double',dict(tipk=2.)),('no shove, same swing',dict(shove=0.)),('shove the wrong half',dict(shove=-110.))]
        for (n,k),r in zip(T,p.map(f,[(dict(swdamp=.03),dict(B,**k)) for n,k in T])):print('  %-24s v %.2f eff %.0f%% swing %.0f/%.0f tip %.0f skid %.0f'%(n,r[0],r[1]*100,*r[2:6]))
        G=[(dict(plate=a,trail=t,swdamp=.03),B) for a in (15.,22.,30.,38.,45.) for t in (.03,.04,.05,.06,.075)];R=p.map(f,G)
        for q,n in ((0,'speed m/s'),(1,'efficiency %')):
            print(n,'plate down, trail 3 / 4 / 5 / 6 / 7.5 cm across')
            for i,a in enumerate((15,22,30,38,45)):print('  ',a,[round(R[i*5+j][q]*(100 if q else 1),1 if q else 2) for j in range(5)])
        J=[(dict(swdamp=.03),dict(B,hz=h,back_m=b,front_m=fm,shove=s,tipk=tk)) for h in (1.4,1.6,1.9) for b in (.10,.13) for fm in (-.05,-.08) for s in (100.,130.) for tk in (1.,1.3)]
    show(J,5)
