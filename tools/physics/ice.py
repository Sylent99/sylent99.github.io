# Manca: physics workshop
# Copyright (c) 2026 Sylent99
#
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""The same skater on ice skates. Faces and travels along -y. Each blade is a thin rounded edge: slides along (.006), holds across (.8). Feet are free to lift."""
import re,mujoco as mj,numpy as np
from model import xml
def ixml():
    s=xml();a=s.index('<body name="front"');b=s.index('<body name="pelvis"');s=s[:a]+s[b:]
    s=re.sub(r'<equality>.*?</equality>','<contact>'+''.join(f'<pair geom1="ground" geom2="blade{n}" condim="3" friction=".006 .8 .001 .0001 .0001" solref=".008 1"/>' for n in 'FB')+'</contact>',s,flags=re.S)
    for n in 'FB':s=s.replace(f'<site name="sole{n}" pos="0 -.045 -.07"/>',f'<geom name="blade{n}" type="capsule" fromto="0 -.12 -.145 0 .03 -.145" size=".006" mass=".5" contype="0" conaffinity="0" rgba=".85 .88 .92 1"/><site name="sole{n}" pos="0 -.045 -.151"/>')
    return s.replace('timestep=".0025"','timestep=".004"').replace('casterboard','iceskater').replace('friction="1.1 .002 .0002"/>\n','friction=".5"/>\n')
if __name__=='__main__':
    # does the edge work? a lone blade shoved along and across
    t='''<mujoco><option timestep=".004" cone="elliptic" impratio="5" integrator="implicitfast"/><worldbody><geom name="g" type="plane" size="50 50 .1" contype="0" conaffinity="0"/><body name="b" pos="0 0 .0062"><freejoint/><geom name="s" type="capsule" fromto="0 -.075 0 0 .075 0" size=".006" mass="5" contype="0" conaffinity="0"/></body></worldbody><contact><pair geom1="g" geom2="s" condim="3" friction=".006 .8 .001 .0001 .0001"/></contact></mujoco>'''
    M=mj.MjModel.from_xml_string(t)
    for n,v in (('along',(0,-3,0)),('across',(3,0,0)),('45 deg',(2,-2,0))):
        d=mj.MjData(M);d.qvel[:3]=v
        for i in range(125):mj.mj_step(M,d)
        print(n,v,'after .5 s',np.round(d.qvel[:2],2))
    m=mj.MjModel.from_xml_string(ixml());print('skater dof',m.nv,'weight',m.body_subtreemass[0])
