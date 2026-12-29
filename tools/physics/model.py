# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""Caster board and a jointed skater, real sizes and weights (about 65 kg + 3 kg board). x = forward, y = left, z = up. The skater stands sideways, facing y-minus (right)."""
import math
R=.036; TRAIL=.045
def xml(feet='weld',plate=30.,trail=TRAIL,swdamp=.002,down=None,back=.028):   # down, back: the fork as Beatrice drew it (29 Dec, 04:10): straight down the swivel, then bent back to the axle
   
    def end(n,s,x):
        # swivel axis: 30 degrees back from upright (its bottom end toward the tail); the wheel sits behind it, so it trails
        a=math.radians(plate); ax=(math.sin(a),0,math.cos(a)); zc=-.035     # swivel centre under the deck
        # point on the axis at wheel height, then back by TRAIL
        wz=-.085; wx=(wz-zc)*math.tan(a)-trail
        elbow=None
        if down is not None:
            ca,sa=math.cos(a),math.sin(a);elbow=(-down*sa,-down*ca);wx=-down*sa-back*ca;wz=zc-down*ca+back*sa
        leg=f'<geom type="capsule" fromto="0 0 0 {wx:.4f} 0 {wz-zc:.4f}" size=".007" mass=".12" contype="0" conaffinity="0" rgba=".7 .7 .75 1"/>' if elbow is None else ''.join(f'<geom type="capsule" fromto="0 {y} 0 {elbow[0]:.4f} {y} {elbow[1]:.4f}" size=".006" mass=".03" contype="0" conaffinity="0" rgba=".25 .28 .3 1"/><geom type="capsule" fromto="{elbow[0]:.4f} {y} {elbow[1]:.4f} {wx:.4f} {y} {wz-zc:.4f}" size=".006" mass=".03" contype="0" conaffinity="0" rgba=".25 .28 .3 1"/>' for y in (.021,-.021))+f'<geom type="box" pos="0 0 -.002" euler="0 {a:.4f} 0" size=".034 .026 .003" mass=".02" contype="0" conaffinity="0" rgba=".7 .72 .75 1"/>'
        return f'''<geom name="deck{n}" type="ellipsoid" size=".155 .115 .012" mass=".75" rgba=".18 .44 .56 1" contype="0" conaffinity="0"/>
     <site name="grip{n}" pos="0 0 .012"/>
     <geom name="edge{n}L" type="sphere" size=".008" pos="0 .11 -.004" mass=".001" contype="2" conaffinity="1" friction=".4"/><geom name="edge{n}R" type="sphere" size=".008" pos="0 -.11 -.004" mass=".001" contype="2" conaffinity="1" friction=".4"/>
     <body name="fork{n}" pos="0.02 0 {zc}"><joint name="swivel{n}" axis="{ax[0]:.4f} 0 {ax[2]:.4f}" damping="{swdamp}" frictionloss=".01"/>
      {leg}
      <body name="wheel{n}" pos="{wx:.4f} 0 {wz-zc:.4f}"><joint name="roll{n}" axis="0 1 0" damping=".0004"/>
       <geom name="tyre{n}" type="ellipsoid" size="{R} .016 {R}" mass=".12" friction="1.1 .002 .0002" condim="4" contype="2" conaffinity="1" rgba=".95 .92 .85 1"/></body></body>'''
    # skater: the pelvis hangs in the air over the board; legs are built from the hips down and stuck to the decks at the feet
    H=.121; hz=.80   # deck height, hip height over the deck
    def leg(n,x):
        s=1 if x>0 else -1
        return f'''<body name="thigh{n}" pos="{s*.09} 0 -.02">
       <joint name="hipX{n}" axis="1 0 0" range="-2.2 .5" class="hip"/><joint name="hipY{n}" axis="0 1 0" range="-.9 .9" class="hip"/><joint name="hipZ{n}" axis="0 0 1" range="-1.25 1.25" class="hipz"/>
       <geom type="capsule" fromto="0 0 0 0 0 -.41" size=".065 " mass="7.2" class="body" rgba=".13 .25 .47 1"/>
       <body name="shin{n}" pos="0 0 -.41"><joint name="knee{n}" axis="1 0 0" range="-.05 2.4" class="knee"/>
        <geom type="capsule" fromto="0 0 0 0 0 -.40" size=".045" mass="3" class="body" rgba=".45 .55 .65 1"/>
        <body name="foot{n}" pos="0 0 -.40"><joint name="ankX{n}" axis="1 0 0" range="-1.0 .9" class="ankle"/><joint name="ankY{n}" axis="0 1 0" range="-.6 .6" class="ankle"/>
         <geom type="box" pos="0 -.055 -.045" size=".045 .13 .025" mass=".9" class="body" rgba=".9 .88 .84 1"/><site name="sole{n}" pos="0 -.045 -.07"/></body></body></body>'''
    def arm(n,s):
        return f'''<body name="upper{n}" pos="{s*.2} 0 .40"><joint name="shX{n}" axis="1 0 0" class="arm"/><joint name="shY{n}" axis="0 1 0" class="arm"/>
        <geom type="capsule" fromto="0 0 0 0 0 -.28" size=".04" mass="1.8" class="body" rgba=".1 .1 .12 1"/>
        <body name="fore{n}" pos="0 0 -.28"><joint name="elb{n}" axis="1 0 0" range="-2.2 .1" class="arm"/><geom type="capsule" fromto="0 0 0 0 0 -.25" size=".033" mass="1.3" class="body" rgba=".45 .28 .2 1"/></body></body>'''
    acts=[('hipX',260),('hipY',200),('hipZ',90),('knee',260),('ankX',160),('ankY',120)]
    A=''.join(f'<general name="{j}{n}" joint="{j}{n}" biastype="affine" gainprm="{k}" biasprm="0 -{k} -{k*.09:.1f}" forcerange="-{f} {f}"/>' for n in 'FB' for (j,k),f in zip(acts,[180,140,70,200,130,60]))
    A+=''.join(f'<general name="{j}{n}" joint="{j}{n}" biastype="affine" gainprm="{k}" biasprm="0 -{k} -{k*.1:.1f}" forcerange="-60 60"/>' for n in 'FB' for j,k in [('shX',40),('shY',40),('elb',25)])
    A+=''.join(f'<general name="{j}" joint="{j}" biastype="affine" gainprm="{k}" biasprm="0 -{k} -{k*.09:.1f}" forcerange="-150 150"/>' for j,k in [('waistX',300),('waistY',300),('waistZ',160)])
    A+='<general name="neck" joint="neck" biastype="affine" gainprm="40" biasprm="0 -40 -4" forcerange="-30 30"/>'
    return f'''<mujoco model="casterboard"><compiler angle="radian" autolimits="true"/><option timestep=".0025" integrator="implicitfast" cone="elliptic" impratio="5"/>
 <default><default class="body"><geom contype="0" conaffinity="0"/></default><default class="hip"><joint damping="2" armature=".02"/></default><default class="hipz"><joint damping="2" armature=".02"/></default><default class="knee"><joint damping="2" armature=".02"/></default><default class="ankle"><joint damping="1" armature=".01"/></default><default class="arm"><joint damping="1" armature=".01"/></default></default>
 <worldbody><light pos="0 0 4"/><geom name="ground" type="plane" size="200 200 .1" contype="1" conaffinity="2" friction="1.1 .002 .0002"/>
  <body name="front" pos=".24 0 {H}"><freejoint name="free"/>{end('F',1,.24)}
   <geom type="capsule" fromto="-.13 0 -.005 -.24 0 -.005" size=".016" mass=".4" class="body" rgba=".7 .7 .75 1"/>
   <body name="back" pos="-.48 0 0"><joint name="bar" axis="1 0 0" stiffness="14" damping=".25" range="-.9 .9"/><geom type="capsule" fromto=".13 0 -.005 .24 0 -.005" size=".016" mass=".4" class="body" rgba=".7 .7 .75 1"/>{end('B',-1,-.24)}</body></body>
  <body name="pelvis" pos="0 0 {H+.012+hz}"><freejoint name="pel"/><geom type="capsule" fromto="-.08 0 0 .08 0 0" size=".09" mass="10" class="body" rgba=".13 .25 .47 1"/>
   {leg('F',.24)}{leg('B',-.24)}
   <body name="chest" pos="0 0 .1"><joint name="waistX" axis="1 0 0" range="-1 1" class="hip"/><joint name="waistY" axis="0 1 0" range="-.6 .6" class="hip"/><joint name="waistZ" axis="0 0 1" range="-1 1" class="hip"/>
    <geom type="capsule" fromto="-.08 0 .2 .08 0 .2" size=".13" mass="19" class="body" rgba=".85 .85 .85 1"/><geom type="capsule" fromto="-.15 0 .39 .15 0 .39" size=".05" mass="3" class="body" rgba=".1 .1 .12 1"/>
    <body name="head" pos="0 0 .47"><joint name="neck" axis="1 0 0" range="-1.1 .5" class="arm"/><geom type="ellipsoid" pos="0 -.01 .13" size=".075 .09 .115" mass="4.5" class="body" rgba=".45 .28 .2 1"/></body>{arm('F',1)}{arm('B',-1)}</body></body></worldbody>
 <equality><weld name="footF" site1="soleF" site2="gripF" solref=".01 1"/><weld name="footB" site1="soleB" site2="gripB" solref=".01 1"/></equality>
 <actuator>{A}</actuator></mujoco>'''
