<!-- archived from Ironclad; 4 line(s) naming retail games / reverse-engineering sources removed -->
# PLAYER

The person: how they move, balance, do tricks, score, and what they look like and animate like.
Rides are in `VEHICLE/` (the skateboard is a vehicle); the player is the one on it.

## Planned shape (folders appear when there is something to put in them)

```
PLAYER/
  walking/      on foot
  tricks/       flips, grinds, manuals, scoring, trick sets, stick-flick input
  balance/      manual and grind balance
  avatar/       the model: imported skaters, VRM avatars, Create-a-Skater
  animation/    clips and procedural animation
```

## Where it all is today (full list: `docs/CODE_MAP.md`)

| Part | Code |
|---|---|
| Movement state machine, tuning, stats | `skate_sim/src/skater.rs` (105 KB), `tuning.rs`, `walk.rs` |
| Free running on foot (vault, wallrun, ledges, slide, roll) | `skate_sim/src/freerun.rs`, spec `docs/specs/free_run.md` |
| Tricks and scoring | `skate_sim/src/tricks.rs`, `trickset.rs`, `feet_tricks.rs`, `flick.rs` |
| Balance | `skate_sim/src/balance.rs` |
| Input the sim is given | `skate_sim/src/input.rs`, `layer.rs`, `feet.rs` |
| Stick-flick control layer (GPL-3.0, temporary) | `crates/punk_flick/` |
| Skater models and animation (Bevy side) | `skate_app/src/skaters.rs`, `skater_anim.rs`, `trick_anim.rs` |
| Scenario tests | `skate_sim/src/scenario_tests.rs` (90 KB) |

## Specs and data that belong here

`docs/specs/`: `skater.md`, `tricks.md`, `trick_facts.md` / `.json`, `trick_book.json`, `walking.md`, `free_run.md`, `anim.md`,
`docs/RE_NOTES.md`. Tools: `tools/skater/` (VRM import), `tools/trick_facts/` (measure, animate, check clips).
These stay in `docs/` and `tools/` for now; they are linked from here, not copied.

## Open questions

  Skate-style board with a rider. `CLAUDE.md` says the two are different difficulty modes. Confirm that is
  the intended long-term split, because it decides whether tricks live under `PLAYER` or `VEHICLE/skateboard`.
