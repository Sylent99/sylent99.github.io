# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
from cg8 import *
if __name__=='__main__':
    G=dict(plate=30.,down=.06,back=.038,stiff=4.)
    J=[(dict(G,firm=fi),dict(hz=1.6,shove=s,back_m=.18,front_m=fm,front_shove=fs)) for fi in (1.,2.,3.5) for s in (120.,150.) for fm in (.0001,.02,.04,.06) for fs in (.5,.8,1.1)]
    with Pool(2) as p:R=p.map(f,J,1)
    pr('quietest front',R,lambda r:r[2]/max(1,r[3]),8);pr('best with front under 5 cm',[r for r in R if r[2]<5.2],lambda r:-r[1],6)
