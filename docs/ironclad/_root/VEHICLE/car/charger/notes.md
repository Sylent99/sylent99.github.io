<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# Charger R/T ('69 muscle car)

Status: draft. Tuned by feel against the arcade-racer reference cars. Numbers are tagged `src: spec` in `car.rs`.

## What it is
A heavy, springy bruiser with big back tyres and a three-speed. The one car the driving is built on.

## Handling (see `tuning.snapshot.json` for every number)
- Rust: `CarSpec::charger()` in `crates/skate_sim/src/car.rs`. It also carries `ReferenceHandling::charger()`.
- Mass 1100 kg. Rear-wheel drive. Three gears (2.5, 1.6, 1.09), reverse 3.0, final drive 2.9.
- Idle 1500 rpm, red line 6500, max 7000. Top speed 275 km/h (red line in top gear; no limiter).
- Torque curve peaks mid-range (370 at the sixth of nine points, then falls to 250).
- Springs 390 lbf/in, shocks 38 lbf/in, 8 in of travel: "heavy muscle-car springs, soft shocks".
- Steering lock 38 degrees at low speed, narrowing to 7.7 degrees from 80 km/h up.
- Drift holds about 28 degrees. A supercharger-style boost of 1.35 once the engine is spooled.
- Shift takes 0.35 s.

## Look and sound
- Models: `assets/private/charger/model/mcharger69.glb`, `mcharger69_wheel.glb`, `mcharger69_style1-3.glb` (private).
- Engine loops and effects: `assets/private/charger/sound/` (private).

## Open questions
- Placeholders inside the Charger: the drift's path turn rate (60), the drift's maintain force units,
  and how engine braking is applied are marked PLACEHOLDER in `car.rs`.
