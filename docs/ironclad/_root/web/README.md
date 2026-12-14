# Ironclad (JavaScript)

The game, moving from Rust/Bevy to JavaScript + three.js (decided 2026-12-03). It runs in the
browser for now and can be packaged as a desktop app later (Electron or Tauri). The Rust crates stay
as the reference while each system is ported.

**Play:** double-click `web\PLAY_WEB.bat`. It serves the repo folder at http://localhost:8017 (so the
page can read `maps\`) and opens `/web/`. Needs Python and an internet connection for three.js (it
loads from jsdelivr; vendoring it is a later step). `?map=<Folder>` picks another map in `maps\`.

## Ported so far

| Piece | File | From |
|---|---|---|
| Map folder reader (city.json, terrain, surface colours, land cover), ground height | `src/map.js` | `city_layout::terrain`, `foliage::Cover` |
| Ground: the whole height grid on the GPU, six nested rings around you | `src/terrain.js` | `ironclad_city::ground_view` / `landscape` (new method) |
| Sky, clouds, time of day | `src/sky.js` | The Field + `skate_app::look` |
| Sea | `src/water.js` | new |
| Film / DV / VHS / Clean looks | `src/film.js` | The Field (same shaders) |
| Camcorder: drift, creeping zoom, lagging exposure, flashlight | `src/camcorder.js` | `skate_app::camcorder` |
| On foot, first person | `src/player.js` | The Field |
| Foliage: trees, shrubs, ferns, logs placed by `foliage.json` rules on `cover.bin`; near trees instanced, far woods as crossed quads per 40 m cell, fur grass within 35 m | `src/foliage.js` + `src/foliage_place.js` | `city_layout::foliage::place`, `ironclad_city::landscape::far_trees` |

Keys: WASD, Shift run, G (hold) move fast, mouse look, C camera look, 1 flashlight, T time of day.

## Next

1. The Magnolia house from its plan, with a finished interior.
2. Sound: wind, birds, footsteps.
3. Vendor three.js into `web/vendor/` (drop the jsdelivr dependency).
