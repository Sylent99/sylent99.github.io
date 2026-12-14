<!-- archived from Ironclad; 6 line(s) naming retail games / reverse-engineering sources removed -->
# Handover 2026-11-23: the console game as Ironclad's template, and roads

Start the next chat with: *"Read CLAUDE.md and docs/handovers/2026-11-23-game-template-and-roads.md, then
continue from 'Next steps'."*

## The goal (Beatrice's decisions, in order of how they settled)

1. **Ironclad is the product.** The goal is no longer to run the console game on PC. It's to learn
   from it, from the ground up, and build Ironclad's own systems to that level of detail on an
   **RX 580 + 8th-gen i7** ("an alternate reality built around RX 580s").
2. **The game is a template and an answer key.** A world reduces to a **palette** (the kinds of objects
   and how they nest) plus **placements** (what goes where). Ironclad keeps the structure:
   taxonomy, placement grammar (road, block, lot, building, props), numbers, systems
   behaviour. Its generators rebuild any place from that.
3. **The palette test (north star).** Feed the engine only a placement list and see how convincing a
   world comes out. Run it privately against the game's layout. Gray boxes show which generator to
   build next. Differences that still look realistic count as passing.
4. **Fit rules, not places.** Rules are general (per road or district type), never per-location
   exceptions. Test: rules tuned on the reference also look right on a city they've never seen.
5. **What ships:** the engine, the generators, and real or original places. The ship map is
   Milwaukee (already Ironclad's one map; see `docs/design/MILWAUKEE.md`). Beatrice said Milwaukee
   "maybe isn't the best fit". **Open question**, and the layout format is source-agnostic anyway.
6. **Scope:** the **sandbox**, not missions or story. Want: roads, buildings, interiors (any
   building), cars (any car, down to chassis variants and made-up textures), street furniture,
   traffic, pedestrians, UI, and how everything is grouped.

## Guardrails (match CLAUDE.md hard rules)

* The game's data and layout stay private (`assets/private/`, never shipped, never in docs or tests).
  A 1:1 recreation of its map is a private yardstick only.
* No decryption or protection bypass. Skip encrypted archives.
* Copy behaviour and numbers, not code or data. Specs in `docs/specs/` with `src:` tags.
* **PercyStar** (rpatty-dev, All Rights Reserved; personal use and reference allowed): use its
  views and exports as a reference, never copy its code.
* **`rpf9_import`** is private-use (ported from unlicensed 6stars RPFKit). Never in a public release.
* Shipping map data: Milwaukee open data is CC BY (MPROP, parcels via TAXKEY, county building
  footprints, street centerlines); USGS elevation is public domain; OSM is ODbL. Credit in
  `assets/CREDITS.md`.

## What we learned about the game (still useful)

* **What it is:** Xbox Series X|S build `game_scarlett_master.exe` (Rockstar, RAGE engine; RPF9
  archives, levels folder `americas`; very likely GTA VI). Beatrice's WASM build (WAT Studio,
  `mirror/playgta5.com`) is **older RAGE (GTA V era)**: shared engine code, useful for naming engine
* **Data layout:** the game mounts its install as `G:\` and temp as `T:\`. Archives (all at G:\ root):
  `appdata0, common, movies, shaders, anim, data, levels, navmeshes, packs, textures, audio, script`
  `.rpf`. `levels`, `packs` and `audio` are sparse files (check *Size on disk*; levels shows ~500 GB).
  Config is at `packcache:/config`.
* **Archives are readable:** RPF9 (`9FPR`), unencrypted header, zlib or deflate entries. Read in place with
  Ironclad's `rpf9tool` (`scan`, `list --magic X`, `terrain --visual surface`).
* **Shaders:** DXBC containers whose "DXIL" chunk is `NOBC` (no LLVM bitcode). The real code is
  **RDNA2 machine code** (an `XDAT` structure). In a 144-shader sample: 128 mesh shaders, 16 vertex
  shaders, SM 6.6. PercyStar lifts them to readable pseudo-HLSL (good for understanding, not
  compilable). About 21.5k shaders and 25.5k pipelines in total.
* **Tech stack (imports):** D3D12.X, DirectStorage (Xbox factory), GameInput, XMem physical pages,
  Xbox audio hardware (XApu/AcpHal/XDsp), Bink 2, FidelityFX, ray-tracing BVH builder,
  libHttpClient. Memory: two 24 GB address reservations, ~4.6 GB committed at boot.
* **Privacy:** the game has a Breakpad/Backtrace crash uploader and Windows Error Reporting hooks.
  Beatrice added a firewall block for `Exe\Game.exe`. Crash dumps land locally in `T:`.

## The RX 580 (measured, PC D3D12)

Feature level 12_0 · **SM 6.6** · resource binding tier 3 · heap tier 2 · wave64 · int64 ·
**no mesh shaders** · no ray tracing · 8 GB VRAM. Design Ironclad's geometry around this.

## Ironclad engine direction (agreed)

* **"DX11 grown up in an RX 580 household":** GPU-driven geometry. Clusters (~64 verts / 124 tris)
  with bounds and normal cones in shared buffers. Compute passes do instance culling, then cluster culling
  (frustum, backface cone, Hi-Z, small-cluster threshold as a config knob), then indirect draw list,
  then one indirect draw per material. Two-pass occlusion. Per-cluster LOD later. Check what Bevy 0.19
  already provides before writing it. **Spec not written yet.**
* **Procedural detail:** a parametric car chassis plus part kits plus layered procedural materials (paint
  flake, clearcoat, chrome, wear masks). The same idea for street furniture and buildings. Spend detail
  near the player only.
* **Configurator idea (from the port days):** presets (Potato / Low / Medium / High) that fill every
  knob, then free fine-tuning ("Medium (customized)"), one plain settings file, UI on top later.

## Roads: where we stopped (was the hour's focus)

Beatrice: current roads look poor and "can be all fucked up". She wants the **comprehensive** fix.
Diagnosis from `crates/city_layout/src/streets.rs` (not yet confirmed with screenshots):

1. Junctions are a **convex hull** of mouth corners, so blobs spill over corners and lots.
2. **No curb returns**: kerbs and sidewalks stop at mouths, leaving gaps at every corner.
3. Mouth distance divides by sin(angle) floored at 0.3, so it **runs away** at Y-junctions and slips (up to 25 m).
4. **Divided roads** (two OSM one-way ways) give clusters of 2–4 overlapping junctions and stacked markings.
5. Sidewalks are `offset_line` copies, so they **self-intersect** on sharp bends.
6. One junction height against sloping pieces gives **steps** at mouths.

Planned fix order (tasks): (a) concave junction polygons, where each corner is the intersection of
neighbouring curb lines, filleted with a radius by road class, plus a shallow-angle cap; (b) kerbs and
sidewalks follow those corner arcs, with robust offsetting; (c) merge junction clusters of divided
roads; (d) height blending at mouths; (e) a roads section in `docs/specs/city.md` with numbers
taken from the game's intersections as reference (corner radii, stop bars, crosswalk set-back, splitter
islands, turn lanes), tagged `PLACEHOLDER` until measured.

**`city_layout` is pure Rust** (deps: `punk_json`, `skate_math`, `skate_sim`, all in-workspace, no
crates.io). So it can be built and tested in an offline sandbox: copy those four crates plus a mini
workspace `Cargo.toml` (edition 2024) and run `cargo test --offline -p city_layout`. That setup was
interrupted before running. **Nothing on Beatrice's PC was changed** by it.

## The hybrid runtime: the game's exe plus Ironclad's engine for the Xbox-only parts (decided 2026-11-23)

Beatrice's goal, settled: **the reference game's sandbox playable on her PC**, next to Ironclad being just as
detailed and fun. The split that makes it work:

* **CPU code that runs the same on PC** (game logic, AI, scripts, physics, streaming decisions) runs as it is
  in the original exe. Boot already proved this natively on her PC.
* **Only the Xbox-only parts are replaced, and Ironclad's engine supplies them:**

| Xbox-only part | Stand-in |
|---|---|
| D3D12.X device and queues | xbox-shims forwarding layer onto PC DX12 (works through queue creation) |
| Shaders (~21.5k, RDNA2 code) | **Ironclad shaders, one per pipeline family**, not one per original shader |
| Mesh shaders | **Ironclad's compute cluster pipeline reading the game's own meshlet buffers** (replace, don't emulate) |
| Audio hardware (XApu / AcpHal / XDsp) | Ironclad's mixer through XAudio2 |
| DirectStorage (Xbox factory, probe found OpenFile at slot 4) | plain file reads |
| Bink 2 | skipped at first |

**Pipeline families.** Behind ~25.5k pipelines are a handful of jobs: opaque world geometry, characters,
vehicles, glass, foliage, terrain, sky, shadows, UI, post. Sort them into families with PercyStar's pipeline
catalog (as a reference). Per family, decode its inputs (meshlet / vertex formats, constant buffer layouts,
"a shaders, not the shaders": playable and good-looking, not identical.

**One engine piece serves both projects:** the T12 geometry pipeline (compute cluster culling and indirect
draws on the RX 580) is the substitute for the game's mesh shaders. Build it once, feed it Ironclad's
clusters and the game's meshlets.

**Milestones:**
1. **Un-park xbox-shims:** finish device bring-up past Xbox-only device slot 73. A bulk scan found 42
   device methods (23 Xbox-only, slots 48–133; widen the wrapper past 128 slots). Find out whether the game
   writes raw GPU command packets ("fast semantics") or calls command-list methods. **This decides
   feasibility. Check it first.**
2. **Present:** a window showing a cleared frame from the game's exe.
3. **First family: opaque world geometry.** The city's buildings drawn in the game's exe by Ironclad's
   shader and cluster pipeline.
4. Then terrain, vehicles, characters, foliage, sky, shadows, UI, post. Audio stand-in. Playable sandbox.

**Guardrails:** private only (no public repo, no game name, no screenshots of its content); runs on
Beatrice's own copy, read in place; no decryption or protection bypass; behaviour reimplemented, never a
function-by-function port of the decompiled exe. Ironclad never depends on this runtime. The engine

## xbox-shims (un-parked for the hybrid runtime, see above)

`C:\Users\Beatrice\Downloads\Exe\Claude outputs\xbox-shims\`: Rust workspace of stand-in Xbox DLLs.
Got the exe through boot to D3D12 device creation on the RX 580 (memory, GameInput forwarding,
DirectStorage probe, file and crash loggers, a forwarding-wrapper translation layer with struct-return
bulk scan (42 device methods used, 23 Xbox-only). Now the base of the hybrid runtime. G: and T: need `subst` per boot to run it (or move the redirect into
the shims' file hooks).

## Game folder (access granted 2026-11-23, read-only, in place)

`C:\Users\Beatrice\Downloads\GAME` (the install that is mounted as G:). Real sizes: `levels.rpf` **76 GB**
(world: terrain, placements, buildings, most textures), `audio` 28.5 GB, `movies` 8.8 GB, `navmeshes` 6.7 GB
(peds and traffic navigation), `packs` 4.8 GB, `anim` 4.4 GB, `data` 482 MB (config and tuning, the
richest source of rules), `shaders` 412 MB, `textures` 193 MB, `script` 4.4 MB, `common` 6.6 MB,
`appdata0` 9 KB. Also `data/` and `pack/` folders, package files (`MicrosoftGame.Config`,
`appxmanifest.xml`, `gameos.xvd`, `Catalog000.bin`), and `PercyStar.exe`. Never copy archives out;
read them in place with `rpf9tool` or PercyStar, and stage only small indexes or exports.

## Next chat: inventory, then cards, then parallel work

Beatrice's plan: split every system of the game across the board and work on all of them
independently, in parallel (one card = one chat). Order:

1. **Contracts doc first** (`docs/design/CONTRACTS.md`): the layout format (placements, categories,
   bounds, cm, Z up), the palette taxonomy (category names and nesting), RX 580 frame and memory budgets
   per system, and one owner per file. No card starts before this exists.
2. **System inventory skeleton** (`docs/design/TEMPLATE.md`): the standard open-world sandbox systems as
   empty slots. **Don't fill it from memory.** Claude's knowledge ends mid-2026, before the game's release.
   tuning files, and Beatrice's own play and observation. Tag every fact with its source.
3. **Name lists:** Beatrice exports object and model names from PercyStar, by category, into
   `Exe\Claude outputs`.
4. **One card per system** in `docs/TASKS.md` (new TEMPLATE section), each self-contained: what the game
   does (sourced), Ironclad status (have / partial / missing), inputs, outputs, owned files, a done test,
   and the template comparison ("different but believable").
   Draft system list: roads · junctions and markings · lots and blocks · houses · interiors ·
   commercial buildings · street furniture · vegetation · cars (chassis, parts, materials) · traffic ·
   pedestrians · geometry pipeline · lighting and time of day · weather · sound · UI and map ·
   configurator · streaming.
5. **Parallel chats** take the cards. Integration stays serial (Beatrice's `PLAY.bat` judgement), so expect a
   big leap across the board in a day, not a finished game.

## Next steps

1. **Roads (comprehensive):** set up the offline `city_layout` build, then implement a–d with tests, then
   write the spec (e). Beatrice can still send screenshots of the worst intersections to confirm priorities.
2. **Design doc:** vision, guardrails, palette test, systems list, idea inbox, first vertical slice
   ("one street: road, lots, houses with interiors, a few props, walkable"). Offered and not yet written.
3. **Template coverage map:** a PercyStar export of the game's object or model names into a text file, then
   categories marked have / partial / missing in Ironclad (`docs/design/TEMPLATE.md`), then gaps as
   TASKS.md cards. Guessed big gaps: traffic and pedestrians, street furniture beyond lamps and trees, car
   variety, world UI, commercial and civic interiors.
4. **Geometry pipeline spec** (GPU-driven, above) in `docs/specs/`.
5. Open: which city ships. `levels.rpf` scan and terrain export not run yet (76 GB, read in place).
6. Work on the inventory, cards and parallel plan (section above) can run alongside roads.
7. **Hybrid runtime milestone 1** (section above): fast semantics or command lists? Then device bring-up.

## Paths

* Ironclad: `C:\Users\Beatrice\Downloads\Ironclad` (crates: `city_layout`, `rpf9_import`, `pcmap`,
  `skate_sim`, …; board `docs/TASKS.md`; Milwaukee cards M1–M9).
* Game data: `C:\Users\Beatrice\Downloads\GAME` (access granted; read-only, in place).
* WASM build: `C:\Users\Beatrice\Downloads\Game WASMTools\wasm\wat_functions` (~91k files) and
  `Games\The Game\mirror\playgta5.com\data` (`common`, `x64`).
* Shader sample: `Exe\Claude outputs\shaders.rpf` (411 MB) and `shaders_head.bin` (first 64 MB).
* Beatrice's preference: before editing any of her files, work from the latest version on her disk.
