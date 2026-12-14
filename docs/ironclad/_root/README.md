# Ironclad

A place you can walk through, skate through and build.

Ironclad is a free, open-source (MIT) world written in Rust with Bevy. It is part game, part
reality viewer, part house builder: real house plans from 1880 to 1995, built to the inch, that you
can walk, skate, light, listen to and export. Every house is beautiful to look at and a little
uneasy to be in, and every bit of that unease comes from the real world.

## What is in it

* **Houses from real plans.** A house is a `*.plan.json` file: rooms, walls, doors, windows, stairs,
  roofs, porches, built-ins and trim, in centimetres. Drop one into `WORLD/domestic/` and it is in the
  game on the next launch.
* **Three lives per house.** As built, remodeled (carpet, vinyl, paneling, recessed cans, vinyl
  siding) and abandoned (boarded up, peeling, dead wiring).
* **A house's voice.** Old houses settle, creak, tick, knock and draft; doors slam; radiators bang;
  the mice are in the walls. New houses hum. All of it is made in code, from the house's age and
  materials.
* **Light by era.** Bare bulbs, pendants, bowls, drums, fluorescents and recessed cans, on with the
  dusk, flickering where the wiring is old.
* **Skating, walking and driving** through all of it, with physics written from our own specs.

## Running it

```
cargo run --release -p skate_app
```

Tests: `cargo test -p skate_math -p skate_sim -p house_plan`.

## How it is made

* Everything in `assets/` is original or freely licensed; see `assets/CREDITS.md`.
* The engine loads only Ironclad's own open formats (`.plan.json` houses, `.pcmap` maps).
  Content from elsewhere comes in through converters that run on your own machine; nothing
  converted is ever shipped.
* Controls and developer notes: `docs/README_dev.md`.
* Design: `docs/design/VISION.md`. Work in progress: `docs/TASKS.md`.

## License

MIT, except one optional crate noted in `CLAUDE.md`, which is GPL-3.0 and can be left out for a
pure-MIT build.
