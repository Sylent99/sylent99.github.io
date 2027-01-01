"""
Manca: takes the clips the game uses out of Quaternius' Universal Animation Library 1 and 2 (CC0) and packs them small.
python3 -I tools/ual/bake.py UAL1_Standard.glb UAL1_Standard_RM.glb UAL2_Standard.glb UAL2_Standard_RM.glb out.bin      (add "look" to print each clip's hip and foot heights)
Every clip is written as how far each bone has turned from the pack's own rest pose, in the figure's frame (y up, facing +z), 30 a second, so it can be put on any
skeleton (game/player/walk.js does it). Hip height and shift are in leg lengths. step: the frame where the left foot is furthest in front, so walking and running can be mixed in step. A loop's own speed comes from the pack's root-motion copy.
File: uint32 length of the JSON, the JSON padded to 4, then int16 x32767: per frame 4 per bone, then the hip x y z x8192.
"""
import json,struct,sys,math
import numpy as np
CLIPS={'idle':'Idle_Loop','walk':'Walk_Loop','jog':'Jog_Fwd_Loop','sprint':'Sprint_Loop','up':'Jump_Start','fall':'Jump_Loop','land':'Jump_Land','low':'Crouch_Idle_Loop','creep':'Crouch_Fwd_Loop','roll':'Roll','slideIn':'Slide_Start','slide':'Slide_Loop','slideOut':'Slide_Exit','over':'ClimbUp_1m'}
BONES=[('Hips','pelvis','spine_01'),('Spine','spine_01','spine_02'),('Spine1','spine_02','spine_03'),('Spine2','spine_03','neck_01'),('Neck','neck_01','Head'),('Head','Head',None)]
for S,s in (('Left','l'),('Right','r')):BONES+=[(S+'Shoulder','clavicle_'+s,'upperarm_'+s),(S+'Arm','upperarm_'+s,'lowerarm_'+s),(S+'ForeArm','lowerarm_'+s,'hand_'+s),(S+'Hand','hand_'+s,'middle_01_'+s),(S+'UpLeg','thigh_'+s,'calf_'+s),(S+'Leg','calf_'+s,'foot_'+s),(S+'Foot','foot_'+s,'ball_'+s),(S+'ToeBase','ball_'+s,'ball_leaf_'+s)]
def mul(a,b):x,y,z,w=a;X,Y,Z,W=b;return np.array([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z])
inv=lambda q:np.array([-q[0],-q[1],-q[2],q[3]])
rot=lambda q,v:mul(mul(q,np.array([*v,0.])),inv(q))[:3]
class Pack:
  def __init__(s,f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+n]);s.b=b[28+n:];s.N=s.j['nodes'];s.par={c:i for i,x in enumerate(s.N) for c in x.get('children',[])};s.id={x.get('name'):i for i,x in enumerate(s.N)};s.an={a['name']:a for a in s.j['animations']}
  def acc(s,i):
    a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];assert a['componentType']==5126;w={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);return np.frombuffer(s.b,'<f4',a['count']*w,o).reshape(-1,w).astype(float)
  def clip(s,name):
    if not name:return {},0
    T={};end=0
    for c in s.an[name]['channels']:
      S=s.an[name]['samplers'][c['sampler']];t=s.acc(S['input'])[:,0];T[c['target']['node'],c['target']['path']]=(t,s.acc(S['output']));end=max(end,t[-1])
    return T,end
  def at(s,T,time):
    P={}
    def val(i,p,d):
      if (i,p) in T:
        t,v=T[i,p];k=min(max(np.searchsorted(t,time,side='right')-1,0),len(t)-1);l=min(k+1,len(t)-1);u=0 if l==k else min(max((time-t[k])/(t[l]-t[k]),0),1);a,b=v[k],v[l]
        if p=='rotation':
          if a@b<0:b=-b
          q=a+(b-a)*u;return q/np.linalg.norm(q)
        return a+(b-a)*u
      return np.array(s.N[i].get(p,d),float)
    def go(i):
      if i in P:return P[i]
      q,t=val(i,'rotation',[0,0,0,1]),val(i,'translation',[0,0,0])
      if i in s.par:Q,X=go(s.par[i]);P[i]=(mul(Q,q),X+rot(Q,t))
      else:P[i]=(q,t)
      return P[i]
    return {n:go(i) for n,i in s.id.items() if n}
if __name__=='__main__':
  packs=[(Pack(sys.argv[1]),Pack(sys.argv[2])),(Pack(sys.argv[3]),Pack(sys.argv[4]))];A=packs[0][0];R=A.at({},0);leg=np.linalg.norm(R['thigh_l'][1]-R['calf_l'][1])+np.linalg.norm(R['calf_l'][1]-R['foot_l'][1]);look='look' in sys.argv
  print('rest: left hand',R['hand_l'][1].round(2),'hips',R['pelvis'][1].round(2),'toe-ankle',(R['ball_l'][1]-R['foot_l'][1]).round(2),'leg',round(leg,3))
  head={'fps':30,'bones':[b[0] for b in BONES],'dir':{b[0]:[round(float(x),4) for x in (lambda d:d/np.linalg.norm(d))(R[b[2]][1]-R[b[1]][1])] for b in BONES if b[2]},'hip':round(float((R['pelvis'][1][1]-R['foot_l'][1][1])/leg),4),'clips':{}};data=[];at=0
  for k,name in CLIPS.items():
    A,RM=next(p for p in packs if name in p[0].an);T,end=A.clip(name);n=int(round(end*30))+1;rows=[];split=[]
    for f in range(n):
      P=A.at(T,min(end,f/30));
      for b,src,_ in BONES:
        q=mul(P[src][0],inv(R[src][0]));q=q/np.linalg.norm(q)
        rows+=list(np.round(q*32767))
      split.append(P['ball_l'][1][2]-P['ball_r'][1][2]);h=(P['pelvis'][1]-R['pelvis'][1])/leg;rows+=list(np.round(h*8192))
      if look and f%3==0:print(k,f'{f/30:.2f}','hip %.2f'%P['pelvis'][1][1],'z %.2f'%P['pelvis'][1][2],'feet %.2f %.2f'%(P['ball_l'][1][1],P['ball_r'][1][1]),'fz %.2f %.2f'%(P['ball_l'][1][2],P['ball_r'][1][2]))
    T2,_=RM.clip(name);d=RM.at(T2,end)['root'][1]-RM.at(T2,0)['root'][1];far=float(np.hypot(d[0],d[2]))
    head['clips'][k]={'at':at,'n':n,'go':round(far/leg,3),'step':int(np.argmax(split))};data+=rows;at+=len(rows);print(k,name,n,'frames, goes %.2f m, %.2f m/s'%(far,far/end if end else 0))
  j=json.dumps(head,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(sys.argv[5],'wb').write(struct.pack('<I',len(j))+j+np.array(data,dtype='<i2').tobytes())
  print(4+len(j)+2*len(data),'bytes')
