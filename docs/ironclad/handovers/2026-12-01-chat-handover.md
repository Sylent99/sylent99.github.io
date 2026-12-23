# 2026-12-01 · Chat handover (lead chat, Manca / world)

For the next lead chat. Read `CLAUDE.md` first, then this, then `docs/TASKS.md` sections **I**, **Q**, **V**.
Detailed handovers from today: `2026-12-01-plan-houses-foliage.md`, `2026-12-01-v7-r3.md`,
`2026-12-01-five-fixes.md`.

## Where things stand

**Manca** is the 19 km disc in `maps/MancaDisc` (`city.json` name "Manca", `rim_m` 9500), the only map.
Its edge is the abyss to the multiverse: walk off it and you come round to the far side (`skate_app/src/rim.rs`).
People and animals are shadows (the character is out of phase with their reality).
**Houses are placeholders for now.** Beatrice's order: everything *but* the buildings first.

**Nothing from today has been compiled in the game yet**, except that Beatrice ran one build at ~12:30,
which showed the five problems fixed in `2026-12-01-five-fixes.md`. Those fixes are not built yet. The next
step is her build: `cargo run --release -p skate_app`, then **Pause** (or Print Screen) saves
`screenshots/latest.png`. Ask her for Pause shots of: the GPS while driving, a town street, a beach, the
drowned valley from above.

## Done today (one line each; details in the handovers)

* Lakes: 7 fake geology lakes removed (`tools/disc_geology.py` lake rule).
* Leonida (GTA VI Minecraft map, Arnis-built): private renders in `sheets/leonida/` (git-ignored),
  tree counts → foliage densities, **road numbers** → `sheets/leonida_roads.json`
  (`tools/leonida_roads.py`). Numbers only, never linework.
* Foliage: Luanti-style placement (`city_layout::foliage`, `maps/MancaDisc/foliage.json`, `cover.bin`
  from `tools/disc_cover.py`), drawn by `ironclad_city/src/foliage_view.rs`; far woods.
* Plan houses on lots (`ironclad_city/src/plan_houses.rs`). Placeholders for now.
* `docs/design/WORLD_VISION.md`; Claude Doc "Ironclad, explained simply"
  (https://claude.ai/artifact/SETDSCWLPtAEdnAWtToYrD), her plain-language map of the project.
* Disc is the only Manca; OSM Milwaukee moved out to `downloads/osm-cities/`; driving test hidden.
* Rim of the world + wrap (`landscape.rs` rim, `rim.rs`, `city_collision::jump`).
* GPS spawned + fog-after-flycam fix (`painted_air.rs`), then the real GPS fix (see five-fixes).
* Landfill (`tools/disc_landfill.py`), drowned valley (`tools/disc_drowned.py`, now stops at the dam).
* **Screenshot key** (`skate_app/src/screenshot.rs`): Pause / Print Screen → `screenshots/`.
* **Low Varne arch dam** built in Blender with Poly Haven stand-ins:
  `WORLD/state/landmarks/low-varne-dam/low_varne_dam.blend` (+ `notes.md`, credits). Not in the game
  yet; the game still shows the gray placeholder box.
* Cards V7 (streets that read as real) and R3 (clutter) done by a background copy of the lead chat.
  GLM 5.3 had done nothing on them.
* Quiz → section **Q** (Manca v1) in TASKS.md. Then Beatrice's real-roads request → section **I**,
  which comes first.
* Five fixes: GPS (clean_lod repainted it black), trees (trunks short of crowns), stair-stepped ground
  edges, valley water past the dam, roads in 12 m cuts; plus `tools/disc_node_roads.py` (junction at
  every crossing, through roads follow town streets). Already run on the disc.

## Beatrice's decisions (keep)

* v1 = the 2-3 km round spawn polished; ~10 hand-made landmarks near spawn; the dead mall first, the
  motel as the placement test bed ("where you'd find various things people own or want to buy").
* Player: explores strange places, drives and skates, goes inside (houses, then landmarks), follows
  the shadow people.
* Strangeness rises toward the rim **and** follows the shadow population. Shadows = a town's peak
  population minus today's. Towns match a real counterpart's population history. Each town is stuck
  in the year it peaked or died. Houses inside: as if people just left, some emptied out.
* Real roads: dissect Toronto, Kingston, parts of Sweden (2+1 roads), Oahu's long viaducts, UP mining
  towns (lane I). **Waiting on her OK to download OSM data into `downloads/osm/`** (asked, no answer yet).
  OSM linework is ODbL: attribution + share-alike on the data files; code stays MIT.
* Build in Blender for now with Poly Haven (models) and ambientCG (textures; the game's palette
  already speaks ambientCG ids); paper versions are figured out at import. She enabled both add-ons.
  Wants "a place for every asset" (an asset slot catalogue) that she replaces with her own art later.
* She shouldn't have to build things in Minecraft; the generator learns from Leonida instead.

## Open / next, in order

1. Her build + Pause shots; fix what they show. Unverified Bevy items are listed in each handover.
2. Lane **I** (I1 needs her download OK), then **Q1-Q2** (populations, shadow field), then V1-V3, then
   Q3-Q8 (sites, dead mall in Blender, motel, things people own, house insides, strange things).
3. Put the dam in the game (it fixes the dry strip between the placeholder box and the water's edge).
4. Asset slot catalogue (extends `WORLD/` palettes and roles to models; Poly Haven + ambientCG
   stand-ins, CREDITS lines).
5. Parked: frame rate (CPU-bound, 10-40 fps on her RX 580), house generator (Magnolia-style per-house
   LOD from `house_view` is the model).

## Working rules learned (beyond CLAUDE.md)

* She asks to have her files fetched fresh before every edit: stage right before, commit with
  `expectedMtimeMs`, a new `/mnt/user-data/outputs/<dir>/` per write, re-stage to verify.
* Her tools run on her PC through Blender's Python (`subprocess` with `sys.executable`; numpy only, no
  scipy). Bevy can't build in the sandbox; `/home/claude/ws` holds a test workspace (copy the crate
  files in fresh before testing; the `lots` tests need `WORLD/_shared/districts/use.json` at the
  workspace root).
* `tools/blender/sync_from_game.py` rebuilds the Blender scene from the game (it re-shows the
  `arch_dam` placeholder; hide it). Her Blender scene was never saved (only autosave) and its
  terrain object "Manca" had been tipped over by accident (straightened).
* Keep explanations plain; she asked for things "dumbed down" and small rewarding steps.
* GLM 5.3 / other models take cards; check TASKS.md ticks and files before assuming they did anything.
