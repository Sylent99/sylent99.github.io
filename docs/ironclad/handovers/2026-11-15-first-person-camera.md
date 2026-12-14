# 2026-11-15: first-person camera (pass the cam)

**What changed**
* `holder.rs` `drive` (first person, O / D-pad left):
  * FOV: was a fixed 110° plain perspective. Now 96° on foot, 100° riding, up to +10° at 12 m/s, eased.
  * Body motion: eye height eases between standing (1.6 m) and riding (1.35 m); walking bob (two
    dips a stride, sway, roll) that grows with speed; deck buzz when rolling (bigger with speed,
    stronger on a grind), smooth noise rather than jitter; lean into turns (35 % of the real lean,
    8° max); landings drop and nod the view on a spring, measured as speed into the new ground's
    normal so ramp landings stay soft; on ramps and vert the view tilts 45 % with the board (plain up
    in the air, so flips never swing it).
  * Riding without touching the look controls for 1.2 s settles the view back to the travel direction.
  * The right stick has a radial dead zone and a response curve (power 1.6).
  * The held-out camera is pulled back from walls (one raycast a frame).
  * `drive` takes `dt` now (call in `main.rs` `chase_camera`).
* `panini.rs` is back in the build (it was in the folder but not in `main.rs`, and its shader was
  missing): new `panini.wgsl`, embedded path fixed to `ironclad`. Strength follows the view's width
  (none at the chase cam's 72°, d 0.7 from 105°); Shift+] multiplies it (off / half / full).
  The same pass holds the first-person lens: colour fringing toward the corners and part of the
  cos^4 corner fall-off. Shift+' toggles the lens. The pass is removed when neither is needed.
  The pass runs after `datamosh::mosh` (now `pub(crate)`).
* `tools/code_map.py`: `panini.wgsl` added.

**Cost:** one full-screen pass in first person, three texture reads a pixel. That's about 0.1 ms
at 1080p (an estimate, not measured). The chase camera pays nothing. The body motion is CPU-only,
with one extra raycast.

**Unverified (no Bevy build here):** everything compiles only on Beatrice's PC. Bevy APIs used are
the same ones `datamosh.rs` already uses. Things to check: `crate::MoveState` resolves through
main's `use`, and the shader compiles.

**Checks for each camera state:** on foot (bob, no buzz), riding flat (buzz, lean, follow, wider
FOV), grind (strong buzz), ramp / vert (tilt), air (no tilt; flips don't swing it), landings (dip
and nod, a soft one on a quarter-pipe landing), against a wall (no clipping), handover in and out
(fresh look direction, feel reset), respawn (feel reset).

**Next:** tune the PLACEHOLDER numbers by eye. Panini crops some height (about 58° tall at 100°
wide on 16:9, versus 68° plain), so a vertical-compression term could be added if it feels too
zoomed. Markers that project world points need `panini::source_of`.
