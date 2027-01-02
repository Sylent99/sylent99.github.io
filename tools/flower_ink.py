# the ink strokes in the flower of the start menu: out from its center, along the petals, tapered, uneven. Writes one svg path (units of the 1000 x 552 picture). Needs /tmp/fl_mask.png (the petals, 2000 x 1104 for viewBox -100 -55.2 1200 662.4)
import cv2,numpy as np,math,random
m=cv2.imread('/tmp/fl_mask.png',0)<128;S=2000/1200;C=(620,272);R=random.Random(11)
def inside(x,y):
  a,b=int((x+100)*S),int((y+55.2)*S);return 0<=b<m.shape[0] and 0<=a<m.shape[1] and m[b,a]
d=[];th=0;n=0
while th<360:
  a=math.radians(th);hit=[r for r in range(10,330,2) if inside(C[0]+r*math.cos(a),C[1]+r*math.sin(a))]
  if hit:
    # the longest stretch of petal on this line: where it begins, past the black center, and its far edge
    runs=[[hit[0],hit[0]]]
    for r in hit:
      if r-runs[-1][1]<=6:runs[-1][1]=r
      else:runs.append([r,r])
    lo,hi=max(runs,key=lambda q:q[1]-q[0])
    L=hi-lo
    if L>40:
      f=[.74,.38,.56,.3,.66,.44][n%6]*R.uniform(.86,1.12);end=lo+L*f;w=R.uniform(2.6,4.0)*(1 if f>.5 else .8);bow=R.uniform(-.05,.05)*L;s=lo-8
      u=(math.cos(a),math.sin(a));v=(-u[1],u[0]);P=lambda r,o:(C[0]+u[0]*r+v[0]*o,C[1]+u[1]*r+v[1]*o)
      mid=s+(end-s)*.45
      p=[P(s,-w),P(mid,bow-w*.72),P(end,bow*.35),P(mid+R.uniform(-5,5),bow+w*.6),P(s,w)]
      d.append('M%.1f %.1fQ%.1f %.1f %.1f %.1fQ%.1f %.1f %.1f %.1fZ'%(*p[0],*p[1],*p[2],*p[3],*p[4]))
  n+=1;th+=R.uniform(2.3,3.7)
open('/tmp/ink.txt','w').write(''.join(d));print(len(d),'strokes',len(''.join(d)),'letters')
