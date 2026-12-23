<!-- archived from Ironclad; 5 line(s) naming retail games / reverse-engineering sources removed -->
# 2026-11-16: free running on foot

**What changed**
* `skate_sim/src/freerun.rs` (new, PLAYER): sprint, vault, mantle, wallrun, wallclimb, wall jump,
  ledge hang (shimmy, pull up, drop, jump off), slide, landing roll, hard landing. Spec:
  `docs/specs/free_run.md`. Our own design and code; nothing copied from the faith-runner repo
  (which has no licence, so its code can't be used) or from any game. All numbers PLACEHOLDER.
* `walk.rs`: `OnFoot` gains `mv`, `sprint`, `peak_z`, `crouch_at`, `wall_left_at`, `keep_air_speed`
  and `OnFoot::fresh`; `phys_walk` asks free running first (move in progress, ground jump/crouch,
  air catch, landing). Sprint builds only after 1 s at the full run, so the existing walk test
* `skater.rs`: `pub mod freerun` + re-exports (`FreeMove`, `freerun_params`).
  stand-ins.
  `assets/private/skaters/<name>.glb` + `assets/private/anims/punk_<name>.glb`.
* `tools/code_map.py`: `freerun.rs` added.

**Checked**: `cargo test -p skate_sim` in the cloud sandbox: 9 new free-run tests pass, all walk and
scenario tests pass. 5 tests failed before this change too and still do: 3 in `car.rs`
(launch wheelie, bend braking, rev flare) and 2 in `style.rs` (they read `WORLD/` files the sandbox
didn't have).

**Unverified**: the app build (`skater_anim.rs` change is small, no new Bevy API);

**Next**: tune by feel; a first-person camera option; springboard / beam / pole / zipline.
