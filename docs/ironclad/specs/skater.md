<!-- archived from Ironclad; 3 line(s) naming retail games / reverse-engineering sources removed -->
# Ironclad skater format (draft, `"format": 1`)

A skater is a folder (or a zip renamed `.pcskater`). It follows the Ironclad principle: the
engine loads only this format, and Blender is the main way in (converters for games you own
write the same thing into `assets/private/`).

```
my_skater/
  skater.glb      skinned mesh + armature (glTF 2.0 binary, Y up, metres)
  skater.json     what the armature's bones are, plus name, credits and license
  preview.png     optional
```

## `skater.glb`

* One skin. Its joints are the skeleton; the board is part of it (the skater and board are one
  rig, so tricks can move the board).
* Bind pose: standing, facing **+Z**, the board under the feet with its **nose at +Z**, deck up.
  Any arm pose works (T, A, relaxed); the animator reads the bind and works from there.
* Units: metres. Joint names: anything, as long as `skater.json` names the roles.

From Blender: model facing −Y (Blender's front), board nose towards −Y, export glTF with
"+Y Up" on; the exporter turns Blender's −Y forward into glTF +Z.

## `skater.json`

```json
{
  "format": 1,
  "name": "My Skater",
  "credits": "who made it",
  "license": "CC0-1.0",
  "roles": {
    "hips": "pelvis",
    "spine": ["spine_01", "spine_02", "chest"],
    "neck": ["neck"],
    "head": "head",
    "left":  {"clavicle": "clavicle_l", "upper_arm": "upperarm_l", "forearm": "lowerarm_l", "hand": "hand_l",
              "thigh": "thigh_l", "shin": "calf_l", "foot": "foot_l", "toe": "ball_l"},
    "right": {"clavicle": "clavicle_r", "upper_arm": "upperarm_r", "forearm": "lowerarm_r", "hand": "hand_r",
              "thigh": "thigh_r", "shin": "calf_r", "foot": "foot_r", "toe": "ball_r"},
    "board": "board",
    "follow": {}
  }
}
```

* `spine`: bottom to top; the last one is the chest (the arms hang off it).
* `follow`: bones that copy another bone's motion (helper bones some rigs keep under the board);
  `{"helper": "bone it copies"}`.
* Every bone not named (fingers, twist bones, cloth, trucks and wheels under `board`) keeps its
  bind pose relative to its parent.

one whose bones a skeleton has when there's no `skater.json` beside it.

## Animations

Clips for a skater are the Ironclad animation format (`docs/specs/anim.md`), built for its
skeleton by `tools/trick_facts/animate.py <skater.glb> <out.glb>`, or made in Blender.

## VRM avatars (VRoid and others)

`scripts/VRM_SKATER.bat avatar.vrm [name]` (`tools/skater/vrm_import.py`) turns a VRM 0.x or 1.0 avatar
into a skater: the VRM humanoid bones become the roles (`<name>.skater.json` beside the glb; the
animator reads `<stem>.skater.json` before `skater.json`), VRM 0.x avatars are turned to face +Z
in their data, a `bone_board_root` joint is added at deck height (9.5 cm) under the feet, and the
animator builds the avatar's own clip set, `assets/private/anims/punk_<name>.glb`. The game plays a
bones (hair, skirts) and MToon shading aren't used yet: hair and cloth follow the head and body
rigidly, and materials draw with their standard colours. The avatar's licence (its VRM meta) is
printed on import; only use avatars allowed outside the app they came from.
