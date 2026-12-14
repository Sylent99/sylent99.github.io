# Ironclad → three.js: port manifest

Written 14 Dec 2026. Ironclad (Rust/Bevy, `C:\Users\Beatrice\Downloads\Ironclad`) is being retired. This
folder (`docs/ironclad/`) is the archive of its design notes. This file lists every Rust source file and
says what happens to it.

Beatrice's request, word for word:
> "Can you actually port everything from Bevy to three js that shouldn't be rebuilt, then we can "disregard
> ironclad as long as we have all of the converted code and design notes"
>
> "Idk, there should be a lot of design notes inside of the github too, so double check yk / You might be
> able to make this about 20 minutes"

**GitHub check:** this session can only see the repos `sylent99.github.io` and `bevy-texture-crate`. No
Ironclad repo was visible. The notes below come from her local folder. If an Ironclad repo exists under
another name or account, it still needs to be compared against this archive.

## Legend

* **PORT**: her own logic, still wanted. Translate it to JS mostly as it is.
* **REBUILD**: the idea is wanted, but the Rust version was judged not good enough, or it is tied to
  Bevy/wgpu. Rewrite it from the design notes rather than line by line.
* **DONE**: already exists in the site (`index.html` / `forbidden-fields/` / `skate/`).
* **SKIP**: built from retail-game material (THPS / THAW / Skate 3 / Nitro), a Bevy-only tool, or no longer
  needed. Nothing from these files goes into the site. Her rules: "I do NOT want licensed material in my
  game", "I do not want ANY legal liability".

## What was left out of the notes archive

* Whole files not copied, because they are written from retail games: `specs/walking.md` (THAW walk
  numbers), `specs/camera.md` (reTHAWed decompile), `specs/coverage.md`, `specs/anim_scripts.md`,
  `specs/map.md` (THAW zone converter), `specs/tricks.md` (THAW conversion), `research/skateandreas.md`.
  Also never staged: `RE_NOTES.md`, `specs/qb_vm.md`, `rethawed_preset.md`, `thaw_moves.md`, `trick_facts.*`,
  `etrick.json`, `movement_defaults.json`, `skateboard_cmc_props.txt`, `handovers/2026-11-16-thaw-feature.md`.
* In 30 other files, the individual lines that name retail games, Ghidra addresses or the converters were
  removed. Each of those files is marked at the top with an HTML comment that gives the number of lines
  removed. Everything else in them is unchanged.
* `_root/` holds the notes from outside `docs/`: `CLAUDE.md`, `README.md`, and the PLAYER, SOUND, VEHICLE,
  WORLD, assets, tools and web notes.

## crates/skate_sim (simulation)

| file | verdict | why |
|---|---|---|
| `freerun.rs` | DONE | rewritten in `skate/foot.js` from her `specs/free_run.md` metres |
| `walk.rs` | SKIP | its walking numbers are THAW `walk_parameters`; `foot.js` uses its own |
| `skater.rs`, `tricks.rs`, `trickset.rs`, `flick.rs`, `balance.rs`, `feet.rs`, `feet_tricks.rs`, `style.rs`, `tuning.rs` | SKIP | THPS 3+4 skater port; the skate demo (`skate/controls.js`) replaced it |
| `retail.rs`, `thaw.rs` | SKIP | retail constants |
| `car.rs` (235 KB) | REBUILD | she said the damage physics "aren't great"; read it for structure (wheels, gears, part list) and rewrite from `design/DAMAGE.md`, `CAR_STYLE.md` and `VEHICLE/` notes. Check first that nothing in it is Nitro-derived |
| `interior.rs` | REBUILD | room/furniture rules go with the house rebuild ("needs proper models and upgraded generation") |
| `world.rs`, `input.rs`, `tick.rs`, `layer.rs`, `rng.rs`, `lib.rs` | SKIP | Bevy plumbing; JS has its own loop, input and RNG |
| `scenario_tests.rs`, `examples/qp_trace.rs` | SKIP | tests for the retired skater |

## crates/house_plan (houses from real plans)

| file | verdict | why |
|---|---|---|
| `lib.rs`, `parts.rs`, `shell.rs`, `synth.rs`, `gaudy.rs`, `voice.rs`, `truth.rs`, `audit.rs` | PORT | her plan→house rules (Sears/Victorian/Deco plans, `HOUSE_LOGIC.md`, `GAUDINESS.md`); plain data and maths, so they translate cleanly. Feeds `architect/` and `forbidden-fields/houses/*.json` |
| `mesh.rs`, `lod.rs`, `lights.rs` | REBUILD | mesh building goes straight to three.js `BufferGeometry`; level-of-detail and lights redone for the browser |
| `tests.rs`, `examples/*` | SKIP | port the useful checks as small JS asserts when the code moves |

## crates/city_layout (towns, streets, lots, foliage)

| file | verdict | why |
|---|---|---|
| `streets.rs`, `lots.rs`, `layout.rs`, `geom.rs`, `heights.rs`, `terrain.rs` | PORT | street network → lots → building footprints; her own system (`THE_CITY.md`, `DISTRICTS.md`, `DENSITY.md`, handovers m13e/m13g) |
| `foliage.rs`, `vegetation.rs` | DONE (mostly) | the site's foliage came from the earlier JS port (`web/src/foliage*.js`); still to do: compare the placement rules with `specs/foliage.md` |
| `clutter.rs`, `dress.rs`, `life.rs`, `enterable.rs` | PORT | street furniture, house dressing, "house life", which doors open |
| `osm.rs`, `pbf.rs`, `inflate.rs`, `tiles.rs` | SKIP in the game / keep as a tool | OpenStreetMap import. In the browser, bake the data offline to JSON instead of parsing PBF |
| `bin/*` (atlas, island, stitch, terrain_gen, map_sheet, coast_sheet, osm2city, terrain_obj) | SKIP | offline map tools; their outputs (map sheets) are what matter |
| `tests.rs`, `testdata/`, `examples/*` | SKIP | as above |

## crates/ironclad_city (drawing the city)

| file | verdict | why |
|---|---|---|
| `landscape.rs`, `ground_view.rs`, `roads_view.rs`, `buildings_view.rs`, `plan_houses.rs`, `clutter_view.rs`, `foliage_view.rs`, `life_view.rs`, `vegetation_view.rs`, `kit.rs` | REBUILD | Bevy mesh/material code; redo in three.js once the city_layout logic is ported |
| `stream.rs`, `load.rs`, `draw.rs`, `lib.rs` | REBUILD | chunk streaming and draw-distance rules (`GPU_BUDGET.md`) as three.js groups |
| `examples/view_city.rs` | SKIP | |

## crates/simple_world, pcmap, punk_json, skate_math, ironclad_controls, skate3_cam

| file | verdict | why |
|---|---|---|
| `simple_world/*` (bvh, shapes, terrain, cache, gpu) | SKIP | collision BVH for Bevy; three.js plus the height-field approach in `foot.js` covers this |
| `pcmap/*` | SKIP | .pcmap format; the site uses JSON/GLB directly |
| `punk_json/*` | SKIP | Punk City format |
| `skate_math/*` | SKIP | three.js has the vector maths |
| `ironclad_controls/lib.rs` | DONE | the controls/bindings ideas live in `skate/controls.js` and the game's settings |
| `skate3_cam/*` | SKIP | Skate 3 camera |

## crates/skate_app (the Bevy app)

| file | verdict | why |
|---|---|---|
| `look.rs`, `film.rs` + `film.wgsl`, `sky.rs` + `sky.wgsl`, `painted_air.*`, `pixel_post.*`, `panini.*`, `datamosh.*`, `stop_motion.rs`, `camcorder.rs` | DONE / REBUILD | film, sky and camcorder already in the site (from `web/src`). Painted fog, pixel post, panini lens and datamosh: rewrite as three.js `ShaderMaterial` / post passes when wanted (`design/PAPER.md`, `POLISH.md`, handovers g2/g4) |
| `cars.rs`, `car_parts.rs`, `car_fx.rs`, `car_lights.rs`, `dent_mesh.rs`, `clay_damage.*`, `clay.rs`, `rear_mirror.rs`, `dashboard.rs` | REBUILD | the parked, drivable car for Free skate. Keep the UI ideas (dashboard, mirror) ("UI stuff is good"); redo physics, damage and the dent mesh. No Nitro models or sounds |
| `car_sound.rs`, `sounds.rs`, `mixer.rs`, `mixer_core.rs`, `music.rs`, `music_pulse.rs`, `echoes.rs`, `world_voice.rs` | PORT (logic) | the mixer/echo/music-pulse logic maps onto WebAudio; samples follow `SOUND/README` (Kenney CC0 and her own recordings only). Part of the planned skating sound overhaul |
| `house_view.rs`, `interiors.rs`, `liminal.rs`, `corner.rs` | REBUILD | goes with the houses rebuild |
| `city.rs`, `city_draw.rs`, `city_collision.rs`, `buildings_view.rs`, `roads_view.rs`, `ground_view.rs`, `life_view.rs`, `vegetation_view.rs`, `osm_view.rs`, `gray_boxes.rs`, `maps.rs` | REBUILD | older copies of the ironclad_city views |
| `ambientcg.rs` | PORT | ambientCG texture catalogue lookup; needed for the architect ↔ LLM connection she said "needs work" |
| `paper_figure.rs`, `drawn_figure.wgsl`, `drawn_card.wgsl` | REBUILD | paper-cut figures and cards style (`PAPER.md`) |
| `pause_menu.rs`, `game_hud.rs`, `ui_theme.rs` | DONE | the site has its own menus and HUD; the theme colours are in `assets/palette.json` |
| `flycam.rs`, `holder.rs`, `rim.rs`, `perf.rs`, `screenshot.rs`, `plugins.rs`, `main.rs`, `web_player.rs` | SKIP | Bevy app plumbing and dev tools (`holder.rs` = camera/hold rig, already covered by the skate and foot cameras) |
| `skater_anim.rs`, `skaters.rs`, `trick_anim.rs`, `board_rig.rs`, `skate3.rs`, `skate3_view.rs` | SKIP | retail rigs and clips; the site uses her own `rider.glb` and procedural poses |
| `preview_cel.py` | SKIP | |

## Other folders

* `web/src/*.js`: the first JS port (film, foliage, sky, terrain, water, map). Already folded into the site;
  nothing left to carry over.
* `assets/`: `palette.json` and the OFL fonts are worth copying when the UI theme is ported (the site already
  has its own fonts). The `CREDITS.md` list is archived under `_root/assets/`.
* `tools/`: `disc_*.py` read retail discs, so SKIP. The voxel / leonida / osm scripts are offline map tools,
  so keep them locally if wanted.
* `VEHICLE/` tuning snapshots: read them alongside `car.rs` when the car is rebuilt; check where the numbers
  came from first.

## Batch order (suggested; to be agreed with her before each long job)

1. **Houses:** port `house_plan` logic → `architect/` + game. Then rebuild the meshes and interiors.
2. **Town:** port `city_layout` streets/lots/clutter → three.js views (the mountain town first, per the Dec refocus).
3. **Sound:** WebAudio mixer from `mixer_core` / `echoes` / `music_pulse` + the skating sound overhaul.
4. **Look:** painted fog / pixel post / panini as post passes.
5. **Car:** parked in Free skate, enter/drive; new physics + damage from her notes; low-poly Blender model.

Until batches 1–3 are done, keep the Ironclad folder on disk: the code is the reference for porting.
