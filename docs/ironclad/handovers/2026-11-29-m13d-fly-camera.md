# M13d — a fly camera, because a 19 km map can't be judged from eye height

**Card.** Beatrice is on the disc and asked how to fly. There was no fly camera: the only camera was
`chase_camera` (skater/car), with `camcorder`'s hand-held drift on top. So this adds one.

Files: `crates/skate_app/src/flycam.rs` (new, 150 lines), `crates/skate_app/src/main.rs` (register
the module, the resource, the system; hold `step_sim` off while flying). Nothing else touched.

## Keys

| | |
|---|---|
| **F8** | detach the camera where it is / give it back to the game |
| **W A S D** | fly along the view, level (no climbing when you look up) |
| **Q / E** | down / up |
| **Shift** | eight times faster: 480 m/s, so the disc crosses in ~40 s instead of ~5 min at 60 m/s |
| **right mouse drag** | look round (the same gesture as `holder`) |
| **arrows** | look round without a mouse, 1.5 rad/s |

## Why it is wired where it is

- **`PostUpdate`, before `TransformSystems::Propagate`.** Three other things write that camera
  before it: `chase_camera` (Update), `cars`' driving camera, and `camcorder`, which takes its
  hand-held drift *off* before the camera systems and puts it back after. Writing last means nothing
  overwrites the flight in the same frame, and the drift still shows up on top, which is fine.
- **`step_sim` returns early while flying.** WASD is the same key set as walking: without this the
  skater sprints off under the camera while you fly, and Q/E (manual/grind) fire tricks. `step_sim`
  already had that guard for `menu.open || sim.driving`; `fly.on` joins it.
- **Yaw/pitch, not the transform's rotation.** On F8 the camera keeps its exact position and heading
  (`yaw = atan2(f.x, -f.z)`, `pitch = asin(f.y)`), so taking over is invisible. Movement then uses
  the *level* heading, so looking at the horizon and holding W flies level rather than boring into
  the ground.
- Pitch stops at ±1.53 rad: looking exactly up flips the roll through `look_to`'s Y-up.

## Verified

`cargo check -p skate_app` clean (28 pre-existing warnings), `cargo build --release -p skate_app`
green in 1m41s. **Not verified by flying it** — that needs Beatrice at the keyboard, which is the
point of the card. What is untested by hand: the feel of 60 m/s over a 19 km map, whether the drift
plus fly camera is pleasant or should be off while flying, and whether the drawn tiles keep up when
flying across the whole disc at 480 m/s (drawing is per tile and independent of the collision window,
which stays with the skater).

## Next, if it wants more

- Freeze the sim entirely while flying (now the skater just holds still; physics still steps).
- Speed steps on the wheel, and a "go to" that snaps to a place from `places.json`.
- The camcorder drift off while flying, if it reads as wobble at altitude.
