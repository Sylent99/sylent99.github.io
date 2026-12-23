<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# Skateboard ("Punk Board")

Status: draft. Numbers are `src: spec` and read off the board model; nothing here has been measured against a real board.

## What it is
Ironclad's skateboard **with a rider on it**, built as a vehicle: one body, 78 kg, centre of mass at the
rider's hips (95 cm up), wheels where the model has them (axles 42.5 cm apart, 18 cm across, 6 cm wheels).
The rider balances by leaning the body into turns so a tall person does not tip over the narrow wheels.

## Handling
- Rust: `CarSpec::board()` and `BoardHandling::standard()` in `crates/skate_sim/src/car.rs`.
- Numbers: `tuning.snapshot.json` (the rider part is under `rider_handling`).
- Pushing is the "engine": kicks up to about 25 km/h on the flat (`push_accel` 2.2 m/s², `push_kmh` 25);
  hills and pumping carry you past that. Only rolling drag and air drag slow you.
- Truck pivot axis 32.9 degrees to the deck (read from the model by `tools/board/split_board.py`);
  deck leans up to 16 degrees at 90 deg/s, and the lean is eased so cornering stays under 7.5 m/s².
- Crouch bends the legs 18 cm; an ollie pops at 330 cm/s.

## Look
- Model and parts rig: `crates/skate_app/src/board_rig.rs`; the model itself is private (`assets/private/boards/`).

## Open questions
  also moves a skater on a board, with its own tuning (`tuning.rs`). The two look like different boards:
  this one is the Skate-style "stick mode" board, that one is the arcade board. See `PLAYER/README.md`.
