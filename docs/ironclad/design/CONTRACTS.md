# Contracts: what every TEMPLATE card agrees on (2026-11-23)

Read this before taking any **T** card in `docs/TASKS.md`. It fixes the four things parallel chats
would otherwise fight over: **the layout format, the palette taxonomy, the RX 580 budgets, and who
owns which file.** A card that needs one of these changed stops and asks the lead chat; it never
changes them on its own. src: spec (Ironclad's own design; every number marked PLACEHOLDER is a
starting guess until measured).

Background: `docs/handovers/2026-11-23-game-template-and-roads.md` (why: the reference game is a
template and an answer key; a world = a palette + placements). In repo docs the console game is
called **the reference game**, never by name.

## 1. The layout format (placements)

**There is one layout format, and it is the Ironclad City format** (`docs/specs/city.md`,
`city.json` + `features.jsonl`, `crates/city_layout`). It already holds roads, buildings, points,
areas and lines. This contract adds **placements** and **lots** to it, and two keys every feature
may carry. Every source writes the same thing: `osm2city` (Milwaukee), a hand-drawn town, and,
privately, a converter from the reference game (output only under `assets/private/`).

### Frame and units (all features, no exceptions)
* **Centimetres, x east, y north, z up**, from the header's `origin`. Whole numbers.
* **Yaw** in degrees, counter-clockwise about +z, **0 = facing +x (east)**. (Same sense as
  `map.md`'s `yaw`, in the city's z-up frame.)
* A point with no z sits on the ground (the generator drops it onto terrain / the street).
* Converters own their axis and unit conversion. The engine never sees another frame.

### Keys any feature may carry (new, optional)
| key | meaning |
|---|---|
| `id` | a string unique in the map; only needed if something points at it |
| `in` | the `id` of the parent (nesting, section 2): a lot's block, a building's lot, a prop's lot |
| `c` | palette category (section 2), e.g. `building.house.detached`. Overrides what `t` + `k` imply |
| `seed` | u32; the generator's seed for this thing. Absent = hash of the feature's position |
| `src` | provenance: `osm`, `hand`, `gen`, `ref` (reference game, private maps only), `survey` |

### New feature types
| `t` | keys |
|---|---|
| `pl` | **placement.** `c` category (required), `at` `[x, y]` or `[x, y, z]`, `yaw`, `sz` `[w, d, h]` local box (w along the facing, d across, h up; base centred on `at`), `v` variant name (optional), `prm` object of generator parameters (optional; unknown ones ignored) |
| `lot` | **lot.** `p` ring, `use` (`residential`, `commercial`, `industrial`, `civic`, `park`, `parking`, `vacant`), `front` index of the ring edge that faces the street (optional; the generator finds it), `y` year laid out (optional) |
| `blk` | **block** (optional: the generator derives blocks from roads when absent). `p` ring, `d` district kind (section 2) |

Rings and polylines follow `city.md` (flat `[x0, y0, x1, y1, …]`, no repeated first point).
Format stays `1`: unknown types and keys are already ignored, so old readers keep working.

### What the engine does with a placement (the palette test)
1. Look `c` up in the palette. A generator registered for it (or its nearest parent category)
   builds the thing from `at`, `yaw`, `sz`, `seed`, `v`, `prm`.
2. **No generator: a gray box** of `sz` (default 1 m cube), labelled with `c`. Gray boxes are the
   to-do list: the palette test (handover, "north star") counts them per category.
3. Placements never carry meshes. A layout is positions and intent; looks come from generators.

### Privacy (hard rule 1 applies)
A layout converted from the reference game lives only in `assets/private/maps/<name>/`, with its
name mapping (reference names → Ironclad categories) in `assets/private/template/`. Neither is
committed, quoted in docs, or used in tests. Tests use hand-written layouts.

## 2. The palette taxonomy (categories and nesting)

Dotted names, general to specific. A generator may claim any level; the most specific one wins.
These are **Ironclad's own words**; the reference game's names are mapped onto them privately.
Add a leaf freely inside your card's branch; a new top-level branch needs the lead.

```
terrain                      ground grid (terrain.json/bin)
water.{sea,lake,river,stream,canal,pond,pool}
district.{downtown,old_residential,suburb,commercial_strip,industrial,park,waterfront,rural}
road.{motorway,arterial,collector,residential,service,alley,path,footway,cycleway}
  road.part.{lane,kerb,sidewalk,verge,median,island,driveway}      (generated, not placed)
junction.{uncontrolled,stop,signal,roundabout,interchange}
marking.{centre,lane,edge,stop_bar,crosswalk,arrow,parking,text}
rail.{heavy,light,tram}  bridge  tunnel
block
lot.{residential,commercial,industrial,civic,park,parking,vacant}
building.house.{detached,semi,row,mobile}
building.{garage,shed,apartments}
building.commercial.{shop,restaurant,office,hotel,gas,mall,bank,bar}
building.industrial.{factory,warehouse,yard}
building.civic.{school,church,hospital,police,fire,government,library,station}
building.infra.{parking_garage,substation,water_tower}
  building.part.{roof,wall,window,door,porch,storefront,sign,stair,chimney}   (generated)
room.<kind>        furniture.<kind>        fixture.<kind>        clutter.<kind>
prop.street.{lamp,signal,sign,bench,bin,hydrant,bus_stop,mailbox,meter,bollard,
             pole,wire,barrier,planter,kiosk,vending,manhole,grate}
prop.yard.{fence,wall,gate,mailbox,bin,grill,toy,furniture}
veg.{tree.broadleaf,tree.conifer,tree.palm,shrub,hedge,grass,flowers,crop}
vehicle.{car.<body>,van,truck,bus,bike,motorbike,boat}     (body = sedan, coupe, wagon, pickup, …)
  vehicle.part.{chassis,body,wheel,glass,light,trim,interior}      (generated)
spawn.{player,traffic,ped,parked}          (where life starts; not drawn)
light.<kind>       sound.<kind>            (standalone emitters: a buzzing sign, a fountain)
```

**Nesting (what `in` may point at):**
```
district > block > lot > building > floor > room > furniture / fixture > clutter
road / junction > road.part (lane, kerb, sidewalk) > prop.street / marking
lot > prop.yard / veg / vehicle(parked)
```
A child is always inside its parent's bounds; the parent's generator may move or drop a child that
doesn't fit and must log it. Generated parts (`road.part.*`, `building.part.*`, `vehicle.part.*`)
exist so generators can talk about them; layouts don't need to place them.

## 3. RX 580 budgets (per system)

The machine: **RX 580 8 GB** (D3D12 FL 12_0, SM 6.6, no mesh shaders, no ray-tracing hardware,
wave64) and an **8th-gen i7** (6 cores / 12 threads), **16 GB RAM**. Bevy runs on Vulkan there. Target: **8.3 ms
per frame, the worst frame included** (CLAUDE.md).

**Where we are (play_log 2026-11-22, Milwaukee):** ~48 fps, avg ~20.6 ms, worst 40–60 ms; game code
(`cpu`) ~4 ms; timed GPU passes only ~1.5 ms. About 15 ms are still untimed (G0 / G0b). **No card
may add steady cost until G0b finds that time**, except behind an off switch that defaults off.

Each system reports its own numbers in the `perf.rs` line once it exists (gpu pass name, cpu span
name). All PLACEHOLDER: the lead rebalances them after the first measured week.

| System (card) | GPU ms | main-thread ms | worker threads | VRAM MB | RAM MB |
|---|---:|---:|---|---:|---:|
| Geometry: culling, depth prepass, opaque (T12) | 2.0 | 0.5 | mesh builds | 1500 (all meshes) | 1500 |
| Near shadows (cascades) | 0.6 | — | — | 100 | — |
| Far shadows + sound rays: simple world tracer (G8b, S6) | 0.6 + 1.5 | — | BVH at load | 400 | 300 |
| Paper look, painted air, post (G lanes) | 0.8 | — | — | 250 (targets) | — |
| Textures (clean_lod, streamed) | — | — | decode | 2500 | 1000 |
| GPU sound synthesis (S5) | 1.5 | — | — | 150 | — |
| Lighting / time of day / weather (T13, T14) | inside the above | 0.2 | — | 50 | — |
| Roads, lots, buildings, interiors, furniture (T1–T8) | inside geometry | 0.3 (spawning) | tile builds | inside geometry | 1500 |
| Cars: physics + kits (T9) | inside geometry | 0.5 (≤ 8 driven) | kit builds | 300 | 200 |
| Traffic (T10) | — | 0.8 (≤ 150 cars near) | path planning | inside cars | 100 |
| Pedestrians (T11) | inside geometry | 0.8 (≤ 200 near) | path planning | 200 (skins) | 100 |
| Streaming (T18): spawn finished pieces | — | 0.5 (≤ 2 tiles / frame) | tiles, collision | — | — |
| Upscaler (T20): temporal core, optional tiny network | 1.5 | — | — | 100 (history) | — |
| UI, HUD, map (T16) | 0.1 | 0.3 | — | 50 | 50 |
| Sim (skater, collision), audio mixer | — | 1.0 | mixer thread | — | 100 |
| **Total** | **7.6** | **5.2** | | **5500** | **~6000** |

* GPU and CPU run side by side, so the frame is the larger of the two, not the sum. Render
  extraction / prepare (Bevy's render thread) gets the rest of the CPU frame, and is the first
  suspect for the missing 15 ms.
* VRAM leaves ~2.5 GB for the driver, Windows and headroom; over 7 GB in use is a bug.
* System RAM: **16 GB** (Beatrice, 2026-11-23); the RAM column fits it with ~4 GB left for Windows.
* **Workers have a latency budget, not a frame budget:** a tile is fully built within 2 s of
  entering the near ring; a house interior within 1 s of reaching its door's 30 m ring.
* Nothing is built in a visible frame (CLAUDE.md performance rule). Spawning finished pieces is
  the only per-frame world work, and it is streaming's budget.

## 4. One owner per file

**A file has one owning card at a time.** Only the owner edits it; anyone may read it. Two cards
that need the same file run one after the other (`After` on the card). A new file belongs to the
card that made it; list it in the card when you hand over.

Shared files (several chats at once; CLAUDE.md rules: re-stage right before editing, one small
edit, mtime guard): `docs/TASKS.md`, `CLAUDE.md`, `Cargo.toml`, `docs/README.md`,
`tools/code_map.py`, `assets/CREDITS.md`, `skate_app/src/plugins.rs`, `skate_app/src/city_draw.rs`
(the city views' drawing kit), this file (lead only).

**`main.rs` and `osm_view.rs` are bottlenecks.** Card **T0** splits them first: each system gets
its own plugin / view module and one registration line. After T0, a card adds its one line to
`plugins.rs` as a shared-file edit and never touches `main.rs`. *Done 2026-11-23 (T0): a new module
is declared in `plugins.rs` with `#[path = "<name>.rs"]` (steps in its header). A new city view is
a `draw` in its own `*_view.rs` plus one call in `osm_view::build_tile` (a one-line edit to T18's
file; a new `Kind` / `material` line too if it needs its own material).*

| Owner | Files (crates/…) |
|---|---|
| T0 (lead, serial, first) | `skate_app/src/main.rs`, `osm_view.rs` (split), new `plugins.rs`. Made and handed on: `ground_view.rs` → T18, `roads_view.rs` → T1, `buildings_view.rs` → T4, `life_view.rs` → T7, `vegetation_view.rs` → T8 |
| T1 Roads + junctions | `city_layout/src/streets.rs`, `heights.rs`, new `docs/specs/roads.md` |
| T2 Markings + signs | new `city_layout/src/markings.rs`, new `skate_app/src/markings_view.rs` |
| T3 Lots + blocks | new `city_layout/src/lots.rs`, `WORLD/_shared/districts/` |
| T4 Houses | `city_layout/src/dress.rs`, `crates/house_plan/`, `skate_sim/src/style.rs` |
| T5 Interiors | `skate_sim/src/interior.rs`, `skate_app/src/interiors.rs`, `house_view.rs` |
| T6 Commercial + civic | new `city_layout/src/dress_commercial.rs`, new `commercial_view.rs` |
| T7 Street furniture | `city_layout/src/life.rs` (minus trees after T0) |
| T8 Vegetation | new `city_layout/src/vegetation.rs`, new `skate_app/src/vegetation_view.rs` |
| T9 Cars | `skate_sim/src/car.rs`, `skate_app/src/cars.rs`, `car_fx.rs`, `clay_damage.*`, `VEHICLE/car/` |
| T10 Traffic | new crate `traffic`, new `skate_app/src/traffic_view.rs` |
| T11 Pedestrians | new crate `crowd`, new `skate_app/src/crowd_view.rs` |
| T12 Geometry pipeline | new `docs/specs/geometry.md`, new `skate_app/src/gpu_geom.rs` + `.wgsl` |
| T13 Light + time of day | new `skate_app/src/daylight.rs` (G lane A keeps `look.rs`, `car_lights.rs`) |
| T14 Weather | new `skate_app/src/weather.rs` (G2 keeps `painted_air.*`) |
| T15 City sound | new `city_layout/src/emitters.rs` (S lane keeps `mixer*`, `sounds.rs`, `world_voice.rs`) |
| T16 World UI + map | new `skate_app/src/world_ui.rs` (M8 / M10 keep `map_pick.rs`, `pause_menu.rs`) |
| T17 Configurator | new `skate_app/src/settings.rs`, new `settings.json` format in `docs/specs/settings.md` |
| T18 Streaming | `skate_app/src/osm_view.rs` (after T0), `city_collision.rs`, `city_layout/src/tiles.rs` |
| T20 Upscaler | new `skate_app/src/upscale.rs` + `.wgsl`, new `tools/upscale_train/`, new `docs/specs/upscale.md` |
| T19 Palette test | new `city_layout/src/layout.rs` (`pl` / `lot` / `blk` reader), new `skate_app/src/gray_boxes.rs` |
| Existing lanes | G, S, M, W, A cards keep the files their cards list |

`city_layout/src/lib.rs` (the `City` struct and reader) is owned by **T19** for the new feature
types; other cards ask T19 for a field rather than editing it.

## 5. Every card's handover

Dated file in `docs/handovers/`, plus: the budget line it measured (or "not built yet"), files it
created, anything unverified in Bevy, and its template comparison ("different but believable": a
screenshot pair or a written side-by-side, never the reference game's data in the repo).
