<!-- archived from Ironclad; 7 line(s) naming retail games / reverse-engineering sources removed -->
# Free running (on foot)

Ironclad's own design, written from scratch (`src: spec`). The idea of a rooftop runner comes from
the genre; no code, data or numbers come from another project. Every number is a PLACEHOLDER in
`skate_sim::skater::freerun_params` until tuned by feel.

Code: `crates/skate_sim/src/freerun.rs` (runs inside `walk.rs`). Tests: `freerun::tests`.

## Buttons

| Button | Pad | Keys |
|---|---|---|
| Jump | A | Space |
| Crouch | B (plant) | Y (plant) or X (brake) |

Ledges are caught by themselves. Nothing else changes on the board.

## Moves

| Move | Starts when | Does | Leaves by |
|---|---|---|---|
| Sprint | full stick, straight (within 30°), 1 s at the run | builds from 518 to 760 cm/s over 2 s | turning, letting go |
| Vault | jump facing a top 30–140 cm high within 90 cm, thinner than 90 cm, at more than a walk | curve over it in 0.45 s, keeps 90 % speed | lands past it (or falls on) |
| Mantle | same, but deep or slow | climbs onto the top in 0.3 s + 3 ms/cm | standing on top |
| Wallrun | jump (ground or air) at 330+ cm/s with a wall within 80 cm to a side, under 50° to it | runs along it, 380 cm/s up, 45 % gravity, up to 1.2 s | jump (wall jump), wall ends, time, ground |
| Wallclimb | jump facing a wall (within 35°) that isn't vaultable, or jump at a wall and hit it in the air within 0.6 s with the stick pushing at it (no second press) | 560 cm/s up fading over 0.75 s | catches a ledge (hang), jump (kick off backwards), runs out |
| Hang | in the air (not rising fast) with a top 120–235 cm over the feet within 60 cm ahead | hands at the top (no shimmying: the stick's left / right does nothing) | jump = pull up (0.6 s; onto the middle of a thin wall), stick back + jump = jump off, crouch = drop; a press while the hang settles counts |
| Wall jump | jump in a wallrun, wallclimb or hang | 420 cm/s away from the wall, 460 cm/s up, keeps its flat speed in the air | lands |
| Slide | crouch at 350+ cm/s | +60 cm/s, slows 320 cm/s², steers 60°/s, up to 1 s | let go of crouch (after 0.35 s), jump (keeps speed), too slow |
| Roll | a fall of 280+ cm with crouch pressed in the last 0.4 s | keeps 90 % speed for 0.6 s | runs on |
| Hard landing | a fall of 420+ cm without a roll | stopped 0.7 s (1.4 s past 900 cm) | gets up |

The same wall can't be caught again for 0.5 s after leaving it. Jump presses inside moves are
buffered for 0.12 s, and starting a move clears them (so the press that starts a wallrun can't also
jump off it).

## Jump (`jump_params`)


* 470 cm/s up; standing still, 90 % of that.
* Held while rising: gravity × 0.45 for up to 0.24 s, about 1.1 m. A tap (let go after at least
  0.1 s) cuts the rise to 180–260 cm/s: about 60 cm.
* Falling: gravity × 1.4 (to 2600 cm/s), so the arc doesn't float.
* The run's speed carries into the air. The stick turns the flight (200°/s), brings a slow jump up
  to 260 cm/s (700 cm/s²), and pulled back brakes (450 cm/s²).
* Coyote time 0.1 s after running off an edge; a press up to 0.12 s before landing jumps on the
  landing. Sprint jumps, wall jumps and slide
jump speed as before.

## Clips

`Skater::free_clip()` names the clip for the move (`free:vault`, `free:mantle`, `free:wallrun_l`,
`free:wallrun_r`, `free:wallclimb`, `free:hang_catch` (the first 0.5 s of a hang), `free:hang`, `free:slide`,
`free:roll`, `free:hard_land`); `Skater::sprinting()` picks `foot:sprint`. `skater_anim::foot_clip`

`vrm_import.py` for every new avatar) puts them on each skater's own skeleton as
proportions; hang clips are lifted so the hands sit on the ledge (`HANG_DROP` over the feet). The
game merges `@` sets into the skater's own clips, winning over the same names.

## Later

Springboards, balance beams, swing poles, ziplines, doors, melee, sideways dodges, a first-person
camera with a visible body, fall damage, a score / flow meter for chained moves.
