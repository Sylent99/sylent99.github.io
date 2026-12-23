<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# 2026-11-16 (evening, lead): sounds that stop, buildings that talk, footsteps, the tile cache, Milwaukee plan

## Asked (Beatrice)
Review everything added today; fix house sounds that keep playing after leaving a house map;
interiors in the driving test have no sound; no footstep sounds; Milwaukee's generation isn't
great. Then (later message): compare earthng, make Milwaukee the only map with everything from
the driving test in it, loading screens, fast loading, a pause menu overhaul.

## Today's work, checked
  are off"), G2 (`painted_air` 0.45 ms on the gpu line, above the 0.15-0.3 estimate), G4 ("paper
  stock: fibre texture loaded"), S3, the GPU timer, paper upright, free running. `build_log.txt` in
  the root is an older failed build (14:53), not current.
* Tests here: `house_plan` 31/31, `city_layout` 15/15, `skate_sim` 210/213: the 3 failures are
  `car.rs` (launch wheelie, bend braking, rev flare), failing since before today (car.rs untouched
  since 11-11). The style test that failed (`eras_pick_their_own_style`) asked about 1912, past the
  Victorian style's end (1910): now 1909, which both styles cover.
* `tools/code_map.py --check` missed today's `perf.rs` and `drawn_card.wgsl` (and `style.rs`):
  added. `.gitignore`: `crash_log.txt`, `camera_trace.txt`, `maps/*/terrain.*`, `maps/*/tiles.bin`.
* Still open from today: frames ~18-20 ms with only ~1.5 ms timed GPU (G0b), the 3 car tests.

## Sounds (card S0)
* **The leak:** going from one house map to another, `spawn_house` inserted the new
  `HouseRuntime` over the old one before `run_house` could stop the old loops, so the hum / fridge
  / clock played forever. Now every ambient voice belongs to one owner (`world_voice::VoiceOwner`);
  a runtime's key is the map name plus a fresh number, so the next house (or the same house
  reloaded) stops everything the last one started, one-shots included. Leaving to any other map
  stops it all too.
* **Buildings outside the house maps talk:** `world_voice::run_world_voices`. The Elm Street house
  you're at speaks with its plan's own voice (heard in its plan frame: half a turn about the
  origin); generated interiors get `Voice::from_rooms` + `Profile::generated(built, heard,
  Home|Work|Shed)` (heard = built + 35 years, like a remodel, max 2026). One building at a time
  (enter within 2 m of its box, leave past 7 m). Only sounds (its doors and lights aren't the
  voice's out there).
* **Footsteps:** `TickEvents::footstep` from the walk (`walk::steps`: one per `45 + 0.25 × speed`
  cm, max 230; standing primes the first step) → `Sim::footsteps` → `world_voice::footsteps` picks
  the cue: house floor finish (`Built::floor_role_at` → `truth::step_cue`), generated room by
  setting / kind / era, else concrete. A landing on foot is two steps and `thud_soft` (no board
  clack). The `roll` loop no longer plays while walking. Tests: `footsteps_follow_the_walk`,
  `a_foot_finds_the_floor_it_stands_on`, `every_floor_finish_has_a_footstep`,
  `generated_buildings_have_voices_that_fit_them`.

## Tile cache (card M1)
`city_layout::tiles`, spec in `docs/specs/city.md`. Milwaukee here: made in 3 s (9,854 tiles,
75 MB); load 8 km square 2.0 s → 0.19 s, 3 km 1.7 s → 0.06 s. `maps.rs` makes it on first load and
logs read / collision times. The 8 km square's collision still takes ~1 s (`to_world`): M7.

## Milwaukee plan
`docs/design/MILWAUKEE.md` (her decisions: delete other maps, skateparks on OSM ones, every house
enterable, pick spawn on a map; what earthng does better) and lane M in `docs/TASKS.md`.

## Unverified (Bevy can't build here)
`world_voice.rs` (new), `house_view.rs` (owner wiring, `StreetHouse`), `main.rs` (`footsteps`
field, land cue, module + plugin), `sounds.rs`, `maps.rs`, `osm_view.rs` (one lake level). No new
Bevy API: `Res`/`ResMut`/`Option<Res>`, `init_resource`, `.after/.before` on existing systems,
`Mixer::{play_samples, set, stop}`. Watch for: borrow errors in `run_world_voices` (the voice is
taken out of the map for the frame), `&mut owner` coercions.

## To check in game (PLAY.bat)
* House map → Tab to the next house: the old house's clock / fridge stops.
* Driving test: walk into an Elm Street house and a block's office / warehouse / house: each has
  its own hum, ticks, drips; walking away it stops. Walk on oak vs carpet vs tile; jump and land.
