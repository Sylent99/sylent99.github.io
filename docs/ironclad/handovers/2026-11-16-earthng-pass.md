<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# 2026-11-16 (late, lead): our version of earthng's city (cards M2, M3, M4, M7, M11, M12)

Asked (Beatrice): "make sure we do our version of all of that" (every earthng piece from
`docs/design/MILWAUKEE.md`), so a new chat can do a finer second pass of the polish plan.
earthng is MIT; only ideas were taken (it's Lua for BeamNG). All code here is Ironclad's own.

## What's in (pure parts tested here; drawing waits on PLAY.bat)
* **M2 converter** (`city_layout::osm`, `pbf`): tagged nodes kept as points (`pt`: lamp, tree,
  bus_stop, signals, stop, crossing, bench; XML and PBF dense nodes), `leisure=skatepark` /
  `sport=skateboard` areas → `skatepark`, buildings keep `building:levels`, material, colour,
  roof colour, shop. `tiles.bin` format 2. Test `points_skateparks_and_building_details_are_kept`.
  **Milwaukee needs a reconvert** (`scripts\OSM_CITY.bat`; I couldn't pull the 296 MB PBF into
  the sandbox). Until then there are no mapped lamps / stops / signals; the rules fill in lamps.
* **M3 streets** (`city_layout::streets`): junctions where 3+ drivable ground roads meet (hull of
  the mouths, one height), pieces trimmed to the mouths, `pull_ground_to_roads` (flush within 12 m
  of the edge, gone by 70 m; collision too, threaded), sidewalks cut against other asphalt, kerbs,
  markings (double yellow arterials, dashed yellow other two-way through roads, lane and edge
  lines), crosswalks at mouths with sidewalks and at OSM crossings. Tests
  `junctions_trim_roads_and_paint_crosswalks`, `the_ground_meets_the_road`.
* **M4 buildings** (`city_layout::dress`): use from kind + footprint + land-use zone, year (OSM,
  else Milwaukee-shaped rings from the map origin), style (`skate_sim::style::pick`), heights for
  untagged buildings (storeys on a plinth), gable / hip roofs on the footprint's oriented frame
  (when it fills 80 %), flat roofs with parapets, finish by style and use (incl. cream city brick),
  windows by the style's window rules, doors / garage doors / shopfronts on the wall facing the
  nearest street, porches by style. `City::dress` feeds both collision and drawing. Test
  `buildings_are_dressed_like_what_they_are`.
* **M11 street life** (`city_layout::life`): mapped points first, then verge lamps (both sides on
  arterials, alternating otherwise), parked cars at residential kerbs, street trees in residential
  zones, park / wood trees on a jittered lattice; one shared space check (asphalt, buildings, water,
  each other). Lamps, signals, stop signs and bus shelters collide; trees and parked cars don't
  yet. Test `street_life_keeps_off_the_road_and_out_of_each_others_way`.
* **M12 ground** (`life::GroundIndex`, `maps::current_ground`): footsteps on city maps by asphalt,
  sidewalk, path, grass, dirt, sand.
* **M7 streaming** (`osm_view.rs`, rewritten): `CityStream` resource, 250 m tiles built on worker
  threads (`build_tile`, plain `Builder`s → `Mesh`), near ring 600 m full detail (markings, kerbs,
  windows, porches, props, lamp lights with `StreetLamp` + `perf::Budgeted`), far ring to 2.2 km
  (ground, roads, shells), unload past 2.6 km, 2 finished tiles spawned per frame (unlimited until
  the first near ring is in). Collision is still the whole region (`to_world`).

## Milwaukee numbers (sandbox, 2 cores; her PC has 6/12)
8 km square: load 0.9 s (tiles, ground pull, dressing, streets, props) + collision 1.5 s;
14.6k junctions, 31.6k street pieces, 30k houses, 9.3k garages, 1.9k shops, 31k gable and 8k hip
roofs; 24k lamps, 20k parked cars, 22k trees (old features, before M2's reconvert).

## Also fixed
* `house_view.rs` from the sounds batch used `gen` as a variable name: a reserved word in Rust
  2024, so that commit would not have built. Renamed (and checked every app file parses with
  `rustfmt --edition 2024`).

## Unverified (Bevy can't build here; please run PLAY.bat)
* `osm_view.rs` is new end to end: worker threads with `std::sync::mpsc`, `Mesh` built off the main
  thread, `Builder` used from worker threads (it's plain `Vec`s). Watch for: `Resource` needing
  `Send + Sync` (`CityStream` holds a `Sender` and a `Mutex<Receiver>`), any field privacy of
  `CityMaterials` I missed (made `bark`, `leaves`, `lamp_flicker`, lamp constants `pub(crate)`).
* `maps.rs` `GROUND` static, `world_voice.rs` city footsteps.

* `city_layout::to_world_near(city, centre, half)`: the collision of one window (terrain, bridge
  decks, buildings, poles, lake curtains, drift-assist roads, restarts inside it). Test
  `collision_window_keeps_only_whats_near`.
* `skate_app/src/city_collision.rs`: a 1.8 km window round you (or the car); past 350 m from its
  middle the next one is built on a thread, 1.5 s ahead of you, and swapped in between ticks, not
  while on a rail / lip / wall. `maps.rs` builds only the first window at load.
* Milwaukee (sandbox): window 75-100 ms and 43k-116k triangles, against 1.6 s and 2M for the whole
  8 km. The cars' `World::road_heading` scans every road in the world each call, so it gets much
  cheaper too.

## Next (second pass)
* Look at it in game, then tune: lamp spacing, tree share, parked-car share, window sizes per
  style, roof pitches, mouth sizes, sidewalk widths, the ground pull distances.
* M5 (every house enterable), M6 (skateparks), M8 (loading screen + map pick), M9 (Milwaukee only),
  M10 (pause menu).
