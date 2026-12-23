<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# VEHICLE / _shared

What every vehicle has, so it is written once and each vehicle only overrides what differs.
Lookup goes up: `car/charger` -> `car` -> `_shared`.

| Thing | Where the code is today |
|---|---|
| Physics engine for all vehicles: raycast wheels, suspension, tyre grip curve, drivetrain, drift, body sway | `crates/skate_sim/src/car.rs` (shared constants at the top: gravity, weight transfer, shock rebound, grip curve) |
| Spawn, get in / get out, input mapping | `crates/skate_app/src/cars.rs` |
| Chase camera for driving | `crates/skate_app/src/cars.rs` (see also `CAMERA/`) |
| Tyre smoke, sparks, dust | `crates/skate_app/src/car_fx.rs` |
| Headlights and tail lights | `crates/skate_app/src/car_lights.rs` |
| Engine sound | `crates/skate_app/src/car_sound.rs` (see also `SOUND/`) |
| Crash damage (GPU) | `crates/skate_app/src/clay_damage.rs` + `.wgsl` |

## Rules that hold for every vehicle

- Units: cm, seconds, kg, Z up, one step per 60 Hz tick, deterministic (`skate_sim` stays dependency-free).
  `PLACEHOLDER`. See `CLAUDE.md` hard rule 4.
- Models and sounds converted from games you own stay in `assets/private/`.
