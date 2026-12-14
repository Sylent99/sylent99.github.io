<!-- archived from Ironclad; 22 line(s) naming retail games / reverse-engineering sources removed -->
# Ironclad

**Ironclad** is a free, open-source (MIT) skateboarding game in
Rust and Bevy, inspired by the classic arcade skating games of the 2000s.

It works like Clone Hero: **the engine is ours, the content is yours.** The repo holds
the engine, our open file formats and the converters. Nothing from any commercial game
is in this repo or its releases. If you own a game the converters support, they turn
your install into Ironclad formats in `assets/private/` on your own PC, for your own
use. Without that you skate the built-in test park, and community-made content in our
formats (`docs/specs/`) works the same as converted content.

**Status:** free skate. Ground, air, vert, grinds, manuals, wallrides, wallplants, lips,
reverts, specials and the combo/score system, plus the later-era moves (spine
transfer, acid drop, bert slides, powerslides, stalls, lip jumps, aerial flips,
flatland, focus). Behaviour and values are re-implemented from reverse-engineering
notes (`docs/specs/`, every value tagged with where it came from); no game code is
copied.

## Layout

| crate | job |
|---|---|
| `skate_math` | dependency-free vector math (cm, Z up) |
| `skate_sim` | the deterministic simulation: tuning, stats, balance, rails, tricks, scoring, 60 Hz tick, and the procedural city/interior layout (`world.rs`, `interior.rs`) |
| `skate_app` | Bevy 0.19 front end: rendering, camera, input, HUD, pause menu, animation, sound, city and interior drawing |
| `pcmap` / `punk_json` | the open `.pcmap` map format |

## Where things are

The game is organised by what you would say out loud. Each domain folder has a README saying what is in it,
where its code lives today, and what is still open.

| Folder | What is in it |
|---|---|
| `WORLD/` | places and materials: city, interiors, terrain, palettes, rules (done first, the model for the others) |
| `VEHICLE/` | anything you ride or drive: `skateboard/`, `car/` (`charger/`, `racer/`, `challenger/`) |
| `PLAYER/` | the person: walking, tricks, balance, avatar, animation |
| `CAMERA/` | who holds the camera and how it moves |
| `LOOK/` | the picture: pixel render, sky, lighting, effects |
| `SOUND/` | music, engine, effects, mixer |
| `UI/` | HUD, dashboard, menus, fonts |
| `crates/` | all the Rust. `docs/CODE_MAP.md` says which domain every source file belongs to |
| `docs/` | specs, research, handovers, reports (`docs/README.md`) |
| `assets/` | fonts, music links, `palette.json`; `assets/private/` is git-ignored and filled from your own installs |
| `tools/`, `scripts/` | Python tools and the extra `.bat` helpers |
| `local/` | git-ignored, local-only experiments |

`PLAY.bat` stays in the project root: it is the one file you double-click.

Specs and research notes are in `docs/` (`docs/OPEN_SOURCE.md` says what may go in the repo).

## Play

1. Double-click `PLAY.bat`. It builds and starts the game.
   after a converter update). It converts your parks, skaters, animations, boards,
   Create-a-Skater parts and sounds into `assets/private/`, which never leaves your PC.

Tests: `cargo test -p skate_math -p skate_sim`

## Controls

One layout for all three ways of getting around. The buttons that aren't about moving
(the D-pad, Select, Start) mean the same kind of thing whether you're on foot, on the
board or in a car, and nothing does two jobs at once. Pause menu "Controls" switches the

**Everywhere (pad / keyboard)**

| button | on foot | on the board | in a car |
|---|---|---|---|
| Start / Esc | pause | pause | pause |
| D-pad up / 1 | flashlight | flashlight | headlights (H too) |
| D-pad down: tap / F6 | back to your marker | back to your marker | back to the car's marker, else the nearest restart (R) |
| D-pad down: hold ½ s / F5 | put your marker here | put your marker here | put the car's marker here |
| D-pad left | pass the cam (O) | pass the cam (O) | side view (V) |
| D-pad right / F2 | spawn a car | spawn a car | spawn a car |
| Select / Tab | next map | next map | next style kit |
| Y / Enter | get in a car (when close) | get in a car (stopped only; rolling, Y is grind) | get out (under 30 km/h) |

**On foot**

| action | pad | keyboard |
|---|---|---|
| walk | left stick | WASD |
| look | right stick | mouse with the right button held |
| jump | A | Space |
| knock on what's in front of you | X | E |
| open / shut the door in front of you | B | F |
| drop the board and step on (hold: throw it down and jump on) | LT | U |
| ride the Punk board (the board as a vehicle; again to step off) | L3 | Left Shift |

**On the board (Ironclad buttons)**

| action | pad | keyboard |
|---|---|---|
| steer / balance | left stick | WASD or arrows |
| ollie and flip tricks (flick-it) | right stick | Space (ollie), F (flip) |
| grab (right stick picks which) | RT | G |
| catch | X | H |
| feet: no-comply, hippie jump, fastplant, boneless (with grab), wallplant | B | Y |
| grind / lip / wallride | Y | E |
| get off and walk | LT | U |
| spin / bert slide | LB / RB | Z / V |
| push | L3 | Left Shift |
| focus | R3 | B |
| manual | stick up, down | Q |
| revert | | C, N |
| brake | stick held back | X |
| restart | pause menu | R |

reverts and LT + RT together to get off the board.

**In a car**

| action | pad | keyboard |
|---|---|---|
| steer | left stick | A / D |
| gas / brake and reverse | RT / LT | W / S |
| handbrake, drifts, two wheels, stunts | right stick | arrows, Space, Q / E |
| rams | left stick pulled back | F, Z / C |
| mirrors (both: rearview) | LB / RB | N / M (B rearview) |

model, F7 regular / goofy, F3 debug overlay, F4 camera effects, Home / Insert time of day,
`[ ]` and `, .` Create-a-Skater.

(Kickflip → Double → Triple), tapping a direction twice then the button does the
double-tap tricks (Up, Up + flip = Sal Flip), and with a full special meter two
directions then the button does the specials (Up, Right + flip = The 900).


* **Spine transfer / acid drop / bank drop:** press the spine button in the air. It
  looks ahead for a ramp or bank dropping away from you and steers you onto it: over a
  spine from vert air, into a quarter pipe from a deck, or down onto a bank.
* **Aerial flips and rolls:** hold grab, then tap Down Down (backflip), Up Up
  (frontflip) or Left Left / Right Right (rolls). Tap the direction again for the double.
  Land before it finishes and you bail.
* **Bert slide:** hold Z or V (a bumper) and lean. The board pivots under you; let go
  past halfway and you ride out switch.
* **Powerslide:** tap the spine button while rolling and hold it to scrub speed.
* **Wall push:** roll into a wall in a manual (or with grind held) to push off it.
* **Stall:** hold the spine button as you grind to lock the board on the rail.
* **Lip jumps:** in a lip, ollie with Up to hop out onto the deck, or with Left/Right
  to hop along the coping.
* **Flatland:** in a manual, press two of flip / grab / grind in order to branch into
* **Focus:** with a full special meter, hold focus to slow everything down (15 s max,
  3 times a combo).

Balance grinds and lips with A/D, manuals with W/S. Wallplant: press ollie as you
hit a wall. Wallie: release ollie during a wallride.


back to crouch (this charges the ollie exactly like holding A), then flick: straight up
is an ollie, the other gestures pop into that flip (kickflip, heelflip, shove-its,
varials, hard/inward, 360 flips, laser flip). Push up first for the nollie versions.
and you stand back up without popping.

into this project:

  kick/heel, shove-its); the HUD says which.
  crouches with you. Press M to swap back to the placeholder.


that needs a port of the engine's `.abin` decoder and a way to drive clips from the

## Maps

Maps use Ironclad's open `.pcmap` format (`docs/specs/map.md`): a folder with `map.glb`
and `map.json`. The game lists the test park plus every map in `maps/` and
`assets/private/maps/`. Switch in the pause menu or with **Tab**, or set
`PUNK_MAP=<folder>` to start on one.

**Real cities.** A folder with `city.json` is a city map (`docs/specs/city.md`): real streets,
buildings, water and parks. `scripts/OSM_CITY.bat` downloads the state's OpenStreetMap extract from
Geofabrik (one `.osm.pbf` file, reused for a week) and cuts out the area (no arguments = the
Milwaukee area; `scripts/OSM_CITY.bat Name S W N E [lat lon] [region]` for anywhere else), then
adds the real ground heights (AWS Terrain Tiles). `scripts/PLAY_CITY.bat [name]` starts the game
on it. Only a square round the start loads: `PUNK_CITY_HALF` metres each way (default 4000),
`PUNK_CITY_AT=lat,lon` to start elsewhere. Map data © OpenStreetMap contributors (ODbL); the map's
name in the game says so. `cargo run --release -p city_layout --example city_info --
maps/Manca 4000` prints what a region holds and how long it takes to load.

## License

MIT (see `LICENSE`). The GPL-3.0 stick-flick crate that used to stand in for Ironclad's
own flick controls was removed on 2026-11-23, so every crate in the build is MIT.
