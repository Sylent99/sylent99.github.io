<!-- archived from Ironclad; 3 line(s) naming retail games / reverse-engineering sources removed -->
# Ironclad animation format (draft, `"format": 1`)

Animations are glTF 2.0 binary files: the skater's skeleton nodes (same names and hierarchy as
its `skater.glb`, so the clips drive it; no mesh) and one glTF animation per clip.

* **Clip names are situation keys**, so an engine picks clips the same way whatever made them:
  * riding: `idle`, `crouch`, `push`, `air`, `land`, `ollie`, `nollie`, `revert_fs`, `revert_bs`,
    `manual`, `nose_manual`, `grind`;
  * tricks: `<kind>:<trick id>` with kind `flip`, `grab`, `lip`, `manual` or `grind` and the trick
    set's id (`flip:Trick_Kickflip`, `grab:Trick_Indy`, `manual:Trick_OneFootManual`).
  An engine tries the most specific key first, then the plain one for that situation.
* Channels: rotation and translation per joint, linear, any frame rate (the animator writes
  30 fps). Root motion is not used: the engine moves the skater, the clip moves the body and the
  board relative to it.
* Stance: clips are made for one stance (which foot at the nose); the engine mirrors for the
* Grabs: one clip covers reach, hold and let go back to back; engines sync it to the trick's
  progress. Lip tricks, manuals, grinds and riding loops are made to loop seamlessly.

Where they live:
* Ironclad: `assets/private/anims/punk.glb` (pause menu, Animations: Ironclad).
  `animate.py` writes JSON when the output ends in `.json`).

Made by `tools/trick_facts/animate.py` from fact sheets (`docs/specs/trick_facts.md`), or by hand
in Blender on the skater's armature (export animations only, names as above).
