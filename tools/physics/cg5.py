from cg import *;from cg3 import B
import numpy as np,cast as C
def geo(plate,trail,R=.036):
    a=np.radians(plate);return dict(offset_from_swivel_mm=round(trail*np.cos(a)*1000),trail_on_ground_mm=round((trail-R*np.tan(a))*1000))
if __name__=='__main__':
    J=[];N=[]
    for pl in (30.,-30.,20.,-20.):
        for tr in (.02,.03,.04,.05,.06):
            for sg in (1,-1) if pl<0 else (1,):N.append((pl,tr,sg));J.append((dict(plate=pl,trail=tr,swdamp=.03),dict(B,hz=1.6,shove=100.*sg,front_m=-.07)))
    with Pool(2) as p:R=p.map(f,J)
    for n,r in zip(N,R):print('plate %+.0f trail %.0f mm'%(n[0],n[1]*1000),geo(*n[:2]),'shove',n[2],'-> v %.2f eff %.0f%% swing %.0f/%.0f tip %.0f skid %.0f'%(r[0],r[1]*100,*r[2:6]))
