<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# Handover 2026-12-03: Ironclad moves to JavaScript; first piece (map, look, camcorder) in `web/`

## The decision, in her words

- "why is it hard to put everything from the artifact into Ironclad": I explained the differences.
  GLSL vs WGSL, a tiny walled field vs a 19 km streamed map, the 120 fps budget, the tile, shadow and
  simple-world systems, and that I can't compile Bevy in the sandbox.
- "is it better to port my game to javascript": I gave the trade-off. Instant iteration and The Field
  already working, against leaving the Rust systems behind and the browser's limits.
- "porting them would not take months!" and "just because it's javascript doesn't mean it should be
  browser only": both accepted. Desktop packaging works through Electron or Tauri. The Rust code was
  measured at about 3 MB / ~80k lines across 11 crates (skate_app ~31k, skate_sim ~21k,
  city_layout ~13.5k, house_plan ~7k, ironclad_city ~5k).
- "or both could be transferred to C or Lua or Python? or does that require building too": compiled
  (Rust, C, C++) and scripted (JS, Lua via LÖVR/LÖVE/Luanti, Python via Panda3D/Ursina, Godot
  GDScript) were compared.
- "What language should we pursue?": I recommended JavaScript/TypeScript + three.js, desktop later.
- "The code for everything was really simple it will be easy to put it in javascript"
- "Yeah we could totally um port the map and the look.rs and camcorder, etc first, the magnolia and a
  finished interior for it, lots of work to be done anyway so good to revise it while porting anyway"

## What was done (this card): `web/`

| Her ask | File | What it does |
|---|---|---|
| "port the map" | `web/src/map.js` | Reads `maps/<Name>/`: `city.json` (spawn), `terrain.json` + `terrain.bin` (f32 m, rows S→N), `surface.rgb`, `cover.json` + `cover.bin`. `height(x, z)` is the same two-triangle (SW→NE split) interpolation as `city_layout::terrain::Terrain::height`. Scene units: x = map x / 100, z = −map y / 100. Tested in Node on the real Manca `terrain.bin`: 19.0 km square, heights −45 … 922 m, spawn (1375, 6891) at 0.9 m. |
| "port the map" | `web/src/terrain.js` | The whole 4096² height grid as an R32F texture, drawn as 6 nested rings of 128² quads (4.6 m near, 149 m at level 5, reaching the map edge, ~200k triangles). Coarser rings discard what the finer ring covers and use a polygon offset in the overlap band. Colour comes from `surface.rgb`; within 260 m, The Field's grass and dirt photos are tinted to it. There's a flashlight term, plus distance haze to dark blue-grey and the pale horizon at the edge. |
| (part of the map) | `web/src/water.js` | Sea sheet at 0 m: rippled normals, Fresnel sky reflection, sun glint, the same haze. |
| "look.rs" (the camera picture) | `web/src/film.js` | The Field's Film camera (default), 28 Days Later DV (Kuwahara), VHS camcorder and Clean, with the shaders copied unchanged. Film = 4x MSAA target capped at 720 lines. Adds a `gain` uniform for the camcorder exposure. |
| "camcorder" | `web/src/camcorder.js` | `camcorder.rs`'s numbers: drift 0.45° at 0.11 Hz (three sways), creeping zoom after 3 s still (up to 22%, uneven motor steps, 0.6/s back out), lagging exposure (0.9 stops, 1.6 s, 0.55 bounce), flashlight on key 1 (same key as the Rust game). The light meter is estimated from daylight and pitch, not read from the picture yet. |
| (on foot) | `web/src/player.js` | First person, The Field's speeds (1.8 m/s, ×2.2 run), eye 1.62 m, height from `map.height`. Hold G to move ×40 for scouting. |
| | `web/index.html`, `web/src/main.js`, `web/PLAY_WEB.bat`, `web/README.md`, `web/assets/{grass004,dirt}.jpg` | Loader screen, loop, HUD (fps, look, hour, land cover under you, position). The .bat serves the repo root with `python -m http.server 8017` and opens `/web/`. |

Checks done here: `node --check` on every module; all 12 shaders (terrain, sky, water, kuw, film,
post × vertex/fragment) compiled in headless Chromium WebGL2 with three.js's GLSL 3 prefixes: 0 errors.
**Not seen running**: no three.js or GPU in the sandbox. Her first run is the real test.

## Known gaps / unverified

- three.js r170 loads from jsdelivr (needs internet). Vendor it into `web/vendor/` later.
- `surface.rgb` is 48 MB and `terrain.bin` is 64 MB, so first load takes a few seconds; there's a
  progress counter on the veil.
- No collision except the ground; walking into the sea goes underwater (the camera is clamped at −0.6 m).
- No foliage, houses, shadows or sound yet.

## Next (her order)

1. Foliage on Manca from `foliage.json` + `cover.bin`: The Field's leafy trees and spruce pines,
   fur grass near you.
2. The Magnolia house (`house_plan`) with a finished interior.
3. Sound (The Field's wind, rustle and birds, plus footsteps).
