from cg import *
BO=dict(hz=1.6,shove=100.,back_m=.12,front_m=-.07,front_shove=1.,tipk=1.3);BK=dict(hz=1.6,shove=200.,back_m=.16,front_m=.03,front_shove=.3)
if __name__=='__main__':
    J=[];N=[]
    for pl in (24.,30.,36.):
        for b in (.014,.020,.028,.036,.045):
            for n,k in (('both',BO),('back',BK)):N.append((pl,b*1000,n));J.append((dict(plate=pl,back=b),k))
    N+=[('old long fork','','both'),('old long fork','','back')];J+=[(dict(down=None,trail=.04),BO),(dict(down=None,trail=.04),BK)]
    with Pool(2) as p:R=p.map(f,J)
    for n,r in zip(N,R):print(*n,'v %.2f eff %.0f%% front %.0f back %.0f cm tip %.0f skid %.0f'%(r[0],r[1]*100,*r[2:6]))
