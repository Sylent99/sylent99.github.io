<!-- archived from Ironclad; 2 line(s) naming retail games / reverse-engineering sources removed -->
# 2026-11-16: climbing the skatepark wall, a better jump

**Why**: the test park's wallride wall (3 m tall, 60 cm thick) couldn't be climbed. The wallclimb
only started on a jump pressed within ~85 cm of the face, the walk's collision stops the body
~30 cm out, and jumping from further away hit the wall in the air where it needed a second press.
Pulling up onto it would also have gone over the far side (the stand-on spot was 80 cm in). The

**What changed** (`docs/specs/free_run.md`, all `src: spec`, PLACEHOLDER numbers):
* `freerun.rs`: `jump_params`; `foot_jump` / `foot_air` (held = higher, tap = hop, faster fall,
  speed carried, stick steers); automatic wallclimb when a jump hits a wall with the stick pushing
  at it; `stand_spot` (mantle and pull-up stand on the middle of thin tops); jump presses buffered
  inside moves (hang pull-up pressed early counts), and cleared when a move starts.
* `walk.rs`: `OnFoot::{jump_buffer_at, left_ground_at, jump_rising}`; jump presses stamped each
  tick; ground jumps use the buffer; coyote time after walking off an edge; the air uses
  `foot_air`. `freerun_from_air` now takes the stick's `wish`.
* `scenario_tests.rs` `board_button_gets_off_and_walks`: the jump check now expects the new held

**Checked**: `cargo test -p skate_sim`: all free-run tests pass (3 new: the skatepark wall from
3 distances incl. standing on top, tap vs held heights and kept speed, coyote and buffer). The same
5 tests as before still fail (3 `car.rs`, 2 `style.rs`), unrelated.

**Unverified**: feel in the real build. The app didn't need changes.
