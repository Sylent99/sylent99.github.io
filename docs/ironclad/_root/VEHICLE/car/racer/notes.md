# Racer

Status: placeholder.

Ironclad's own small car (the player-supplied tin racer body). It builds on the Charger (`"inherits": "charger"`
in `tuning.snapshot.json`) and only changes its size: 1150 kg, shorter body and axles, smaller wheels. It
drives on the Charger's steering and tyres until its own laws are written.

- Rust: `CarSpec::racer()` in `crates/skate_sim/src/car.rs`.
