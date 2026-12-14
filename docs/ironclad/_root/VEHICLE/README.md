# VEHICLE

Anything you ride or drive. A skateboard is a vehicle, so it lives here beside the cars.

```
VEHICLE/
  _shared/        what every vehicle has in common (enter/exit, damage, lights, sound, chase camera)
  _TEMPLATE/      copy this to start a new vehicle
  skateboard/     the board with a rider on it
  car/
    charger/      the '69 muscle car (the one car we build on)
    racer/        Ironclad's own small car (inherits the Charger, placeholder tuning)
    challenger/   second muscle car (placeholder tuning)
  tools/          snapshot_tuning.py
```

There is no `truck/` yet. When one exists, copy `_TEMPLATE/` to `car/` or a new `truck/` folder. An empty
folder only adds noise.

## The questions, same as WORLD

| Question | Lives in |
|---|---|
| Where did the numbers come from? | `notes.md` in the vehicle's folder |
| How does it handle? | `tuning.snapshot.json` (generated from the Rust, see below) |
| How does it look and sound? | `notes.md` for now (models and sounds are private, see below) |
| What do all vehicles share? | `_shared/README.md` |

## Where the numbers really are (read this)

All vehicle physics is **one Rust file**: `crates/skate_sim/src/car.rs` (about 220 KB). It holds a `CarSpec`
for each vehicle: `CarSpec::charger()`, `racer()`, `challenger()` and `board()`. The skateboard really is
built as a vehicle in the code, so this folder layout matches what the game already does.

The `tuning.snapshot.json` files are **generated, read-only copies** of those numbers so a person can read
them without opening 220 KB of Rust:

```
python VEHICLE/tools/snapshot_tuning.py           # rewrite the snapshots after editing car.rs
python VEHICLE/tools/snapshot_tuning.py --check   # exit 1 if a snapshot is stale
```

Where a number is a formula in the Rust (`390.0 * LBF_PER_IN`), the file keeps both the result and the
formula under `expressions_kept`, so you can see where it came from. A vehicle that builds on another
(`racer` on `charger`) lists only what it changes and says `"inherits"`.

The game does **not** read these files yet. The next step, when you want it, is to flip the direction:
the JSON becomes the source of truth and the Rust loads it, so you can retune a car without compiling.

## Models and sounds are private

The Charger's models and engine sounds are converted from your own install into `assets/private/`
(`charger/model/`, `charger/sound/`, `boards/`), which is git-ignored and never shipped. The converters are
`tools/charger/` and `tools/board/split_board.py`.

## Code that belongs here (full list: `docs/CODE_MAP.md`)

`skate_sim/src/car.rs`, and in `skate_app/src/`: `cars.rs`, `board_rig.rs`, `car_fx.rs`, `car_lights.rs`,
`car_sound.rs`, `clay_damage.rs` (+ `.wgsl`).

## Open questions

- The comments in `car.rs` and `cars.rs` point to `docs/design/DRIVING.md`, which does not exist. It can be
  remade (as `VEHICLE/car/DRIVING.md`) from the `car.rs` doc comments when you want a written driving design.
- `car.rs` still carries a `ReferenceHandling` (the arcade racers' steering and tyre laws, "a dev-time
  comparison while Ironclad's own laws are finished"). Decide when it goes.
