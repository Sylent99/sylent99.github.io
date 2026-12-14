<!-- archived from Ironclad; 16 line(s) naming retail games / reverse-engineering sources removed -->
# Ironclad task board

One card = one chat = one job. Open the folder's `AGENT.md`, take the top card in your folder,
do only that, run its check, write a dated handover in `docs/handovers/`, tick the card.
Routine cards (data entry, doc edits, plan transcription) can run on a cheaper model.

Status: `[ ]` open, `[~]` in progress, `[x]` done, `[?]` needs Beatrice, `[-]` dropped.

## LOCKED TARGET (Beatrice, 2026-12-01; do not change until it is reached)

**Manca v1**: the 2-3 km round spawn on the disc, polished: real-looking streets, about 10
hand-made landmarks (the dead mall first), enterable buildings, shadow people to follow. Built by the
**generator** (the logic layer: land, towns, main roads, what each area is for, street patterns,
lots, buildings), so that the rest of the disc is "more of the same" afterwards. Why the disc and
not Milwaukee: Manca keeps Milwaukee at heart, but the goal (GTA VI-level detail and fun) needs a
redesigned earth with cities on it.

The order, one step at a time:
1. **The converter to its finish line** (lane X, X0-X3 + X6): every block kept (lossless 1 m),
   streets / buildings / bridges read from it, and an accuracy score against OpenStreetMap on the
   OSM-built maps. Finish line: within 2 m on the OSM-built test maps, and Leonida's streets look
   right (Criminal Detour F6m). Then stop polishing it and use it.
2. **Lane I**: real roads, the parts book the generator picks from.
3. **The generator on Manca v1's square**, step by step (land -> towns -> main roads -> areas ->
   street patterns -> lots -> buildings), each step regenerated and looked at; scored privately
   against Leonida (Criminal Detour F7).
4. **Lane Q**: Manca v1's landmarks, interiors, shadow people, polish.

**Rule:** no new lane starts before v1 is reached. A new idea goes in the IDEA BOX below, with
when it could come; it is kept, not lost, and it does not change this order.

*Lead 2026-12-02: the disc is now natural ground. On her word, `maps/MancaDisc/features.jsonl` lost
its 1,169 `road` and 22,886 `bld` lines (`features.pre_field.jsonl` keeps the original; `city_info`
reads `0 roads, 0 buildings, 4209 areas` against `104 / 1084 / 9471` before), The Field's newer
textures are in `tools/the_field/`, and the Leonida map data is deleted from the repo. So the v1
target above no longer describes the map she is building: the natural world comes first, one town
stays for later (Gwinn, MI, in the mountains), hand-designed places after. Her re-statement of the
target is the next thing this section needs. Handover: `docs/handovers/2026-12-02-field-into-ironclad.md`.*

## IDEA BOX (kept for later, in rough order; each moves into a lane only when its turn comes)

* **Ironclad's own "voxel"** (after X's finish line): a building/terrain system that keeps
  Minecraft's ease (place a cell, it fits) without looking blocky: cells that know their shape
  (slope, half, rounded corner, thin wall), read from block states when converting (stairs = slope,
  slab = half step, fence / pane / wall = thin), surfaced smoothly (dual contouring or similar).
  Minecraft works for so much geometry because the block states carry the sub-metre shape; that is
  what X0 keeps and X2 should read.
* **Voxel maps as the realities past the rim** (X5, after v1).
* **Collision accuracy against the game** (Criminal Detour F7c, private).
* **The game's prop placements as the answer key for street furniture** (Criminal Detour F6p,
  private; only general rules come back to Ironclad).
* **Architecture study** from single builds (Uncensored Library, Cathedral of Labour): exported to
  Blender, proportions and roof / porch / window rules into the procedural architect.
* **Old map formats** (pre-1.13 worlds such as Conderial; editor schematics).
* **Mining towns, flooded places, megastructures beyond spawn** (after v1, one at a time).
* **~200 cars, image-to-3D donors** (after v1).

## R: release lane (added 2026-11-29 night, lead)

Plan and the day's agenda: `docs/design/RELEASE_AGENDA.md`. Two goals that turn out to be one: *detail
parity with the reference Minecraft map* and *public release*. That map is coherent because one
dataset drives every layer; our disc is incoherent because each layer came from a different pass at a
different resolution and nothing ever checked them against each other. So: one fabric record per
place, every layer from it, and an audit that fails when they disagree.

* [ ] **R1 Clean-clone build + first-run smoke test** *(chat A).* A fresh copy with no `assets/private/`,
  no `local/`, no `downloads/` builds with `cargo build --release -p skate_app` and reaches a menu and
  a playable map. Files: `README.md`, `scripts/`, new `docs/GETTING_STARTED.md`. Done: the clean build
  log is in the handover and a stranger can follow the steps.
* [ ] **R2 Licence and credits sweep** *(chat A).* `README.md:42` still calls an optional crate
  GPL-3.0 after it was removed; `docs/CODE_MAP.md` maps none of `city_layout`, `house_plan`,
  `ironclad_city`, `simple_world`; every asset needs its `assets/CREDITS.md` line and `PROVENANCE.md`'s
  meter 0. Files: `README.md`, `assets/CREDITS.md`, `docs/CODE_MAP.md`, `docs/OPEN_SOURCE.md`.
  Done: `python tools/code_map.py --check` green over all five crates, no stale licence claim.
* [x] **R3 The clutter layer — flowers, hedges, bins, beds** *(chat B; Beatrice: "you know how MC has
  flowers and stuff?").* New `city_layout/src/clutter.rs` + `ironclad_city/src/clutter_view.rs`, palette
  branch `detail.{flower,hedge,bin,bed,wall,debris}`, placed by the same rules that made the lots: lot
  edges, verges, gardens, parks, sand, never asphalt or water. Streamed with the tile, instanced, budget
  ≤0.3 ms. Done: ~one object per 60–90 m² of built land in a town, none in a road or the sea, one
  screenshot pair. *Done 2026-12-01 (`docs/handovers/2026-12-01-v7-r3.md`); screenshot pair still to take.*
* [ ] **R4 Coherence audit + the fabric record** *(lead).* New `tools/disc_audit.py` and
  `docs/specs/fabric.md`: every layer for a place derives from one fabric record, and the audit lists
  cross-layer contradictions — trees in roads, props in water, buildings facing away from their street,
  streets without kerbs, lots overlapping, land more than 2 km from a street (today 71%). Done: exits
  non-zero on the disc today and the violation list is the repair queue.
* [ ] **R5 Menu, settings, save** *(chat C).* `skate_app/src/settings.rs`, `pause_menu.rs`, `maps.rs`.
  Done: a stranger reaches a running map in ≤3 clicks, settings persist in `settings.json`, nothing
  requires a gamepad.
* [ ] **R6 Performance gate** *(lead).* Worst frame ≤ 8.3 ms on the RX 580 in a town square of the
  release build, quoted from a play log, largest cost named. Files: `perf.rs` readouts, `DISC.bat`.
* [ ] **R7 The public front door** *(chat A).* `README.md` pitch in three sentences, controls card,
  known issues, six screenshots from R6's run. New `docs/guides/`.
* [ ] **R8 Package and version** *(chat C).* New `scripts/package.ps1`, version in `Cargo.toml`. Done:
  one zip (exe + assets + LICENCE + credits, no private content) runs from a different drive.
* [-] **R9 Traffic and pedestrians.** Not in this release: `THE_MAP.md:229` calls traffic the most
  expensive populated feature, and a coastal disc can ship without it. Revisit after release.

## V: variety lane: every place its own (added 2026-12-01, lead)

Beatrice, 2026-12-01: "there's a large map, but every place feels the same." The places already have
jobs (`docs/design/MANCA_DISTRICTS.md`: port city, steel works, quarry, resort, fishing, logging,
farms, `sheets/districts.json`), but nothing reads the job: every place gets the same years, the same
finishes, the same trees and the same street pattern. These cards make the job visible. Plan houses on
lots (`ironclad_city/src/plan_houses.rs`), foliage (`docs/specs/foliage.md`) and the far woods
(`foliage_view::far_woods`) went in 2026-12-01; they are what V1–V3 steer. Rules for every card:
re-stage shared files right before editing them, `src:` tags on every number, no third-party map data
(`docs/design/WORLD_VISION.md` "What the references are for"), tests in the same change.

* [ ] **V1 The character table** *(any model; pure Rust + JSON).* New `maps/MancaDisc/character.json`
  and `crates/city_layout/src/character.rs`. One record per role in `MANCA_DISTRICTS.md` (and a
  default): building years as weights by decade, finish weights (`Wall::*`), colour-set names per style,
  lot width and setback ranges, plan weights by plan id (`WORLD/domestic/**`), foliage multipliers by
  decoration name, street donor (a name from `WORLD_VISION.md`'s table), a prop list. `Character::for_point(p)`
  picks the nearest place's record within its radius (places from `sheets/districts.json`, copied into
  the map folder as `places.json` by the card), else the default. Check: `cargo test -p city_layout
  character` (parses, every role present, nearest-place lookup, default outside towns). Done: the table
  is filled from `MANCA_DISTRICTS.md`'s reasons, e.g. Tormouth a Victorian brick harbour core
  (1880–1910) ringed by craftsman (1910–40); Aldford 1910s company rows in one finish; Highmoor
  1970–95 chalets; fishing villages cedar and shingle, small lots; farm hamlets one house per lot, far
  apart.
* [ ] **V2 Re-date and re-dress the disc by character** *(any model; Python).* New
  `tools/disc_character.py`: rewrite each `bld` line's `y`, `roof`, `h` and finish hint in
  `maps/MancaDisc/features.lots.jsonl` from V1's table (seeded, deterministic), then rebuild
  `features.jsonl` the way the other `disc_*.py` passes do (keep a `.pre_character` backup).
  Check: a per-place histogram of years and finishes printed, and, once R4 has landed, `python tools/disc_audit.py` no worse. Done: Tormouth's core reads old and Highmoor reads new in the game, with no code change in
  the app (`Dress::style` comes from the year).
* [ ] **V3 Plans and foliage read the character** *(Rust, Bevy side).* `plan_houses.rs` multiplies its
  plan scores by V1's plan weights and colour sets; `foliage_view::draw` multiplies densities by V1's
  foliage multipliers (orchards round farms, street-tree avenues in the port city, scrub and spoil
  heaps round Cliffgate). Check: `cargo build --release -p skate_app`, then a screenshot in Tormouth,
  Aldford and Highmoor in the handover. Done: someone shown the three screenshots can tell the places
  apart.
* [ ] **V4 Close-up plan houses** *(Rust, Bevy side).* Near tiles draw `house_plan::lod` level 2 (25 cm
  grid). Within about 150 m of the camera, swap the house for level 1 (5 cm: sash bars, spindles,
  trim) the way `skate_app/src/house_view.rs` does with `pick_lods` (spawned at tile build, shown or
  hidden, never built mid-play). Budget: under 0.5 ms on the RX 580 in Tormouth's core (`perf.rs`
  worst-frame line). Done: walking up to a Sears house shows its sash bars and porch spindles.
* [ ] **V5 The fab town: a street plan routed like a circuit board** *(any model; pure Rust;
  Beatrice's idea, 2026-12-01: "semiconductor based city layouts could be cool").* New
  `crates/city_layout/src/streets_pcb.rs`: given a site polygon and a seed, lay streets the way a board
  router lays traces: only 0°, 45° and 90° runs, parallel "buses" of 2–6 streets at a fixed pitch
  (block depth), chamfered corners, pads (plazas) at trace ends, vias (roundabouts or
  pedestrian underpasses) where buses cross, a ground pour (parking and service yards) filling what
  is left, keep-out margins as green strips. Output the map's own `road` / `area` lines. A 1980s
  semiconductor company town fits Manca's unease: a place drawn by a machine for a machine. Check:
  `cargo test -p city_layout streets_pcb` (every segment's angle a multiple of 45°, minimum clearance
  between parallel runs, every street reachable from the site's entrance, deterministic per seed).
  Then pick a site with the lead (flat ground near Aldford's industry or a new place) and write it with
  a `tools/disc_fabtown.py` wrapper. Done: one screenshot from above that reads as a circuit board and
  one from street level that reads as a strange suburb.
* [ ] **V6 Donor street plans per place** *(Rust + tool).* For each role, take a real street plan from
  OpenStreetMap (ODbL; keep the attribution) with `city_layout::osm` (`osm2city`) from the files in
  `downloads/` (`wisconsin-latest.osm.pbf` is there), cut a piece the size of the place's flat ground,
  and fit it to the terrain the way Kingston's grid was placed (`disc_streets.json`). Donors are
  listed in `WORLD_VISION.md` (port city: Marquette/Duluth/Kingston; crossroads towns: Wisconsin;
  company towns: Ishpeming/Calumet). Check: the place's new streets in `sheets/` before and after, and
  the R4 audit no worse. Done: two places with visibly different street grain.
* [x] **V7 Streets that read as real** *(any model; Beatrice, 2026-12-01: "the streets don't look great";
  houses are placeholders for now, streets come first).* `roads_view.rs` already draws sidewalks, kerbs,
  lines and crosswalks; this is the pass that makes them look built. In `crates/ironclad_city/src/`
  (`roads_view.rs`, `draw.rs`, new `verge_view.rs` if it helps) and `city_layout::streets`: a driveway
  from every house lot to its street (lot front edge to kerb, with the kerb dropped there); a grass verge
  (parkway) between kerb and sidewalk on residential streets, none downtown; kerbs 15 cm high with a real
  face, not a painted line; no centre line on residential streets, edge lines only on roads with
  shoulders; rural roads get a gravel shoulder and a shallow ditch instead of kerbs; street lights every
  35–45 m on alternating sides in towns, none in the country; asphalt tint varied per street (patched,
  newer, older) through vertex colour, no new textures. Every number gets a `src:` tag (measured
  street sections from public sources, CITIES.md's form-based codes). Check: `cargo build --release -p
  skate_app`, then four screenshots on the disc (Tormouth main street, a residential street, a country
  road, a junction) in the handover, before and after. Done: the four "after" shots read as real
  streets to Beatrice. *Built 2026-12-01 (`docs/handovers/2026-12-01-v7-r3.md`); the four shots
  and Beatrice's look are still to come.*

## I: infrastructure, everything but the buildings, from real places (added 2026-12-01, lead)

Beatrice (2026-12-01): "dissect the whole road system of Toronto, Kingston, parts of Sweden or
Hawaii's crazy long bridges. We need real roads, sidewalks, etc. Everything the world should have
minus the buildings themselves." **This lane comes first in the order**, then Q, then V1-V3. Houses stay
placeholders. M13g only measured averages (statistics); this lane takes real pieces. Real OSM linework
is ODbL: the road data files carry the attribution and stay share-alike, while the game code stays MIT
(`docs/OPEN_SOURCE.md` gets a line). Every number gets a `src:` tag.

* [ ] **I1 Fetch the donors.** OSM extracts into `downloads/osm/` (git-ignored), roads, paths, rail,
  barriers and street furniture only: Toronto (the bbox in the M13g handover), Kingston (already on
  disk), Sweden (a Stockholm or Gothenburg motorway ring and a stretch of rural 2+1 road), Oahu
  (H-3 and its viaducts, H-1), and two Upper Peninsula mining towns. Done: each loads in
  `city_layout::osm` and has a one-page render in `sheets/donors/`.
* [ ] **I2 Dissect them into a parts book.** Cut each donor into named pieces with the tags that
  describe them: grids, crescents, cul-de-sac pods, main streets, roundabouts, diamond / cloverleaf /
  trumpet interchanges, ramps, viaducts, long bridges, rural roads, 2+1 roads, rail crossings. Each
  piece keeps its real geometry plus its cross-section (lanes, widths, sidewalks, cycle lanes, median,
  shoulder, speed, lit, surface). `WORLD/state/roads/parts/*.json` and a contact sheet.
* [ ] **I3 Real pieces into the disc.** Each place gets real pieces chosen for its role (port city
  from Kingston and Toronto, mill towns from the UP, the motorway between big places from Sweden,
  the long crossings from Oahu), fitted to the terrain and joined to the regional roads. Replaces
  M13g's statistical networks place by place (V6 becomes part of this). Check: renders before and after.
* [ ] **I4 Cross-sections from the tags.** Lane counts, widths, sidewalks on the sides the data says,
  cycle lanes, medians, turn lanes, shoulders; Swedish 2+1 roads with the cable barrier down the
  middle. Builds on V7's kerbs and verges.
* [ ] **I5 Bridges and viaducts that stand up.** Decks on piers with real spans, overpasses, ramps
  climbing on embankments with cut and fill in the ground; the long Oahu-style viaducts along
  valley sides. Collision included.
* [ ] **I6 Junctions.** Traffic lights, stop and yield signs, stop lines, lane arrows, roundabout
  islands, crosswalks where the data has them, all by era (Q1's town year).
* [ ] **I7 The roadside.** Guardrails, cable barriers, generic road signs (no real brands), mile
  markers, bus stops, power and phone poles with wires along the roads, hydrants, storm drains,
  manholes, mailboxes, fences.
* [ ] **I8 Rail.** Lines, yards, level crossings with gates, rail bridges, from the donors.
* [ ] **I9 Everything paved that isn't a road.** Parking lots with their markings, alleys, footpaths,
  trails, park paths, stairs on steep streets, from the donors' footways.

## X: voxel maps in, Ironclad places out (added 2026-12-01, Beatrice)

Beatrice (2026-12-01): "What if my game could take voxel maps and convert them? That could be the
premise! Anyone can build a map." The converter reads what a builder *meant* (road, house, bridge,
water, tree) and redraws it with Ironclad's own streets, buildings, water and paper materials, so a
blocky map comes out looking like Ironclad. The world generator fills what the builder left out
(lots, yards, trees, clutter). Fits the rim: converted maps are other realities past the abyss.
**After lane I in the order** (I's road and bridge work is what X redraws with).
**Rules:** ship the tool, never a converted map of anyone else's work; the converter runs on the
player's machine on maps they have; no Minecraft textures or names of other games in the README,
trailers or screenshots; demo maps are Beatrice's own builds, OSM-based maps, or community maps
whose makers allow it. Output is `.pcmap` only; the game never loads voxel files directly.

* [ ] **X0 Keep every block (the lossless 1 m layer).** `extract` reads every section of every
  chunk, not just the top block: solid blocks with their names and states, compressed per region.
  Everything after this reads from it; when the interpretation improves, re-run it, nothing is
  lost. Interiors, floors, tunnels, what's under bridges all survive.
* [ ] **X6 Accuracy against OpenStreetMap.** On maps built from OSM (EarthToMC's Ocean City and
  Jersey City, any Arnis world of a real place): download the same box from OSM, convert the voxel
  map, and score street centre lines (metres off), building footprints (overlap %), heights and
  bridges, as a heat map. The finish line for X is within 2 m. Block dictionaries from the
  builders' own sources help X2: Arnis (Apache-2.0, `louis-e/arnis`, `element_processing/
  highways.rs`) paves roads with grey concrete powder + cyan terracotta, sidewalks with light grey
  concrete powder / andesite / smooth stone, paths with polished andesite. src: Arnis source.
* [ ] **X7 Coverage set.** Built (non-OSM) maps make the converter robust, not measured: odd blocks,
  older formats, highways, dense downtowns, interiors. Private, never shipped.
* [ ] **X1 Readers.** Minecraft Java region files (`.mca`, Anvil), MagicaVoxel `.vox`, Luanti maps,
  into one in-memory voxel grid with block names. Generic code, no map-specific tables.
* [ ] **X2 Find the things.** Ground surface and height map; then group every solid non-ground block
  into connected pieces and measure each piece (what's under it, size and shape, hollow inside,
  walkable top, materials, doors / glass / beds). Rules, not AI, decide what each piece is: house,
  bridge, wall / fence, dock, tower, tree, parking lot. Road and path lines from the surface.
  Check: a contact sheet of pieces with their label, hand-checked on a test window.
* [ ] **X3 Redraw.** Roads into Ironclad streets, houses into buildings on their footprints at their
  heights, bridges into I5's decks and piers, water and trees into Ironclad's own.
* [ ] **X4 Fill the gaps.** The world generator's rules add the lots, yards, driveways, street trees
  and clutter a voxel map never has.
* [ ] **X5 In the game.** A "convert a map" screen, the result saved as `.pcmap`, reachable past the
  rim.

## Q: Manca v1, from Beatrice's quiz (added 2026-12-01, lead)

Her answers (2026-12-01): the player explores strange places, drives and skates, goes inside
buildings and follows the shadow people, all four. **v1 is done when the 2-3 km around spawn is
polished**; the rest of the disc stays rough but working. About **10 hand-made landmarks near spawn**
(the Low Varne dam is about 13 km away and doesn't count). Every kind of place: mining and mill towns,
old rich hill towns, drowned and abandoned, 90s suburbs and strips, and more. **Strangeness rises
toward the rim and follows the shadow population** ("they could be causing the strangeness
altogether"). **Each town is stuck in its own year, set by its history.** Houses are entered first,
then landmarks; inside, **as if people just left**, though some have emptied their houses. The dead
mall comes first among landmarks. The motel is the test bed for placing things: "both are jackpots
for where you'd find various things people own or want to buy". Order: lane I first (real roads),
then these. Each is small.

* [ ] **Q1 Real counterparts and populations.** Every town gets a real counterpart (the donor its
  streets come from in I3: a Kingston ward, an Upper Peninsula mining town, a Swedish bruksort...) and
  that town's real population history: founded, peak, now (public census figures, facts only, with
  the source). Manca's town is sized to match. A table in `WORLD/_shared/towns.json`.
  Beatrice (2026-12-01): "make populations match their real counterpart".
* [ ] **Q2 The shadow field.** Shadows are the people a town lost: `shadows = peak - now`, so an old
  mining town that looks abandoned is still full of them ("some of the shadows still live on").
  Strangeness is that number, plus the rise toward the rim. One layer, `maps/MancaDisc/shadows.bin`
  (the `cover.bin` grid, from a new `tools/disc_shadows.py`), with a preview in `sheets/`. Each town is
  also stuck in its own year, the year it peaked or died, and its lots' `built_year` spread up to it.
* [ ] **Q3 The ten sites.** Pick the 10 landmark sites within 3 km of spawn (a highway exit for the
  dead mall, a motel on a country road, a mine above a mill town, and so on), each with a one-line
  story tied to Q2's history. Written to `maps/MancaDisc/features.places.jsonl` as placeholders.
* [ ] **Q4 The dead mall (Blender).** Outside and the main concourse inside: storefronts, a food
  court, skylights, the dead fountain, the parking lot with its sign. Built in Blender from Poly Haven
  / ambientCG stand-ins like the dam (`WORLD/commercial/landmarks/dead-mall/`).
* [ ] **Q5 The motel, placement test bed.** A roadside motel with its sign and 12 rooms. Each room
  is filled by rules (bed, TV, a suitcase, things left behind), so the placement rules get tested
  in small rooms before they fill houses.
* [ ] **Q6 Things people own.** A list of everyday things by era and room (what a 1958 kitchen has,
  a 1994 teenager's bedroom): slots in the asset catalogue, filled with stand-ins, used by Q5 and Q7.
* [ ] **Q7 Houses as if people just left.** Inside a house: furnished from Q6 by its town's year,
  half-finished moments (a meal on the table, the TV on). Emptied houses (more of them where the
  town died) keep only a few left-behind things.
* [ ] **Q8 Strange things.** A kit of oddities, picked by the Q1 value: subtle near spawn (a lit house
  in a dead street, a door to nowhere), stranger farther out, openly impossible near the rim (rooms
  bigger inside, a street that loops).

## TEMPLATE: every sandbox system, in parallel (added 2026-11-23, lead)

Read first: `docs/design/CONTRACTS.md` (layout format, palette, RX 580 budgets, **who owns which
file**) and `docs/design/TEMPLATE.md` (the slot for your card). Start a chat with: *"You're an
Ironclad agent. Read CLAUDE.md, docs/design/CONTRACTS.md, docs/design/TEMPLATE.md and docs/TASKS.md,
then do card Tn."* Background: `docs/handovers/2026-11-23-game-template-and-roads.md`.

Rules for T cards:
* **Touch only the files CONTRACTS.md gives your card.** Need someone else's file? Stop and ask.
  memory; reference data stays in `assets/private/`. Fill your TEMPLATE.md slot as you learn.
* **No new steady frame cost until G0b finds the missing ~15 ms**, except behind a switch that is off
  by default. Report your system's ms and MB against the CONTRACTS.md budget.
* Pure-Rust parts (`city_layout`, new crates) get tests in the sandbox; Bevy parts stop for
  Beatrice's `PLAY.bat` before ticking. Integration stays serial.
* **Done** = the card's test passes **and** its template comparison: "different but believable".

**Serial first**
* [?] **T0 Split the bottlenecks (lead).** *Code done 2026-11-23, waiting on Beatrice's `PLAY.bat`
  build (handover `docs/handovers/2026-11-23-t0-split.md`): `plugins.rs` (`IroncladPlugins`; new
  systems register there, never in `main.rs`), `osm_view` = streamer, views in `ground_view`,
  `roads_view`, `buildings_view`, `life_view`, `vegetation_view` (kit: `city_draw`), trees in
  `city_layout::vegetation`. Sandbox: identical props and identical tile meshes before / after.*
  `main.rs` → `plugins.rs` (`IroncladPlugins`, one line
  per system, CLAUDE.md "Bevy plugin structure"); `osm_view.rs` → per-system view modules (roads,
  buildings, life, trees) with `osm_view` left as the tile streamer; trees out of `life.rs` into
  `vegetation.rs`. Same game, same frame time, fewer conflicts. Test: the build looks and plays the
  same (Beatrice). Blocks every T card that adds a view or plugin.

**World** (pure Rust first; drawing after T0)
* [~] **T19 Palette test harness.** *Code done 2026-11-24 (handover
  `docs/handovers/2026-11-24-t19-palette-test.md`): `city_layout::layout` (`pl` / `lot` / `blk`,
  the `Palette` and the gray-box build), the boxes drawn and counted by
  `skate_app/src/gray_boxes.rs` (one line in `plugins.rs`). Sandbox: the hand-written palette
  layout (one `pl` per top-level category, a lot, a block) round-trips and spawns, all
  `city_layout` tests green. Waiting on the owner's `PLAY.bat` build (Bevy half unverified), the
  play-log line, and the by-eye comparison against a private reference layout. Blocker noted
  there: 3 pre-existing `skate_sim::car` test failures on this working copy (T9's file).*
  *Lead 2026-11-25: the owner's `PLAY.bat` build failed with 7 errors in the new code — fixed by
  the lead (`gray_boxes.rs`: `PaletteRes` resource wrapper + `Res` deref + `use std::io::Write`;
  `main.rs`: `mod gray_boxes`; `city.rs`: two disjoint `CityLook` field borrows via `self.look`
  (the `DerefMut` sugar double-borrows `self`); `ironclad_city/lib.rs`: `.and_eager`). `cargo
  check -p skate_app` green, and the lead's own `cargo build -p skate_app --release` (the
  PLAY.bat profile) finished clean in 1m 44s. Still unticked: the play-log line + the by-eye
  comparison need an owner's `PLAY.bat` run.*
* [ ] **T1 Roads and junctions (comprehensive).** The handover's fix list: (a) concave junction
  polygons from neighbouring curb lines, filleted by road class, shallow-angle cap; (b) kerbs and
  sidewalks follow the corner arcs, robust offsets; (c) merge divided-road junction clusters;
  (d) height blending at mouths; (e) `docs/specs/roads.md`, numbers PLACEHOLDER until measured.
  Set up the offline build first (`city_layout` + `punk_json` + `skate_math` + `skate_sim`, mini
  workspace, `cargo test --offline -p city_layout`). Test: junction polygons never overlap lots or
  each other on the test grid, kerbs close round every corner. Ask Beatrice for screenshots of the
  worst junctions.
* [ ] **T2 Markings and signs.** Stop bars, arrows, worn paint, sign kinds and placement, from T1's
  junctions. After T1 (a).
* [ ] **T3 Lots and blocks.** Blocks from the road network, lots split by district rules (frontage,
  depth, setbacks, driveways, alleys); OSM buildings assigned to lots. Out: `lot` features. Test:
  lots tile each block with no gaps or overlaps; every building is in one lot.
* [ ] **T4 Houses.** Variety to the template's level: part kits, colours, mirroring; how many
  unique houses per street before one repeats. After T3 (houses sit on lots).
* [ ] **T5 Interiors (any building).** Interiors for every enterable building kind, not only houses;
  built in the background within the latency budget. After T4, T6.
* [ ] **T6 Commercial and civic.** Storefront kits, signage, roof clutter, heights by district.
* [ ] **T7a Countryside, extracted.** A rural bbox through `osm2city --bbox` (the tool takes one)
  into its own map folder, with the fifth district's dressing (`docs/design/DISTRICTS.md`): no
  sidewalk, ditch for a verge, gravel route, 40 m frontage, 30 m setback, farmhouse / barn / silo /
  machine shed / crib. Done: drive out of the city and the fabric changes to fields and farmsteads
  instead of ending at a wall of `yes` buildings.
* [ ] **T7 Street furniture.** The full kit list and density rules per road class and district, in
  the one shared space check. After T0.
* [ ] **T8 Vegetation.** Species groups, spacing, lawns, hedges, wind; LOD stand-ins match
  `simple_world`. After T0.

**Life**
* [ ] **T9 Cars.** Parametric chassis + part kits + layered procedural paint (flake, clearcoat,
  chrome, wear masks); any car down to chassis variants. Physics stays `skate_sim::car`.
  *Lead 2026-11-25 (audit):* `cargo test -p skate_sim` = **210 passed, 3 failed**, deterministic,
  all in `car.rs` and all behaviour assertions, so the physics and the tests disagree and only
  this card's owner can say which side is intended:
  `a_reference_launch_lifts_the_front_wheels_then_sets_them_down` (fails "the front wheels came
  up", `car.rs:3845` — no wheelie on a full-throttle launch), `braking_hard_in_a_fast_bend_
  doesnt_swap_ends` (`car.rs:3812`), `full_throttle_launch_spins_the_drawn_wheels_without_
  touching_the_drive` (`car.rs:3661`). Everything else in the workspace is green
  (`city_layout` 24, `skate_math` 4). Fix here before T10 builds traffic on this physics.
* [ ] **T10 Traffic.** Lane graph from T1's streets, cars that follow lanes, stop and go at
  junctions, react to the player, spawn / despawn by ring. Pure-Rust crate `traffic`, deterministic,
  tests. After T1 (c).
* [ ] **T11 Pedestrians.** Sidewalk graph, crossings, idle spots, density by district and time.
  Pure-Rust crate `crowd`. After T1 (b).

**Engine**
* [ ] **T12 Geometry pipeline spec.** `docs/specs/geometry.md`: GPU-driven clusters on compute
  (no mesh shaders on the RX 580), culling passes, one indirect draw per material; first check what
  Bevy 0.19 already does. Spec only, then a card for the first slice. After G0b.
* [ ] **T20 Neural upscaler for the RX 580 ("what DLSS-style neural rendering would be in a world built
  around the RX 580").** Render below output size and rebuild the full frame. Reference only:
  `danielblnc/DLSS-NR-on-AMD` (RDNA3/4 only, needs NVIDIA's own network file: nothing from it ships here)
  and AMD FidelityFX FSR 2 (MIT, runs on GCN). Our version, in steps:
  (a) **temporal core:** jittered low-res render, motion vectors, history reprojection and rejection
  (≈ 1.0–1.5 ms at 720p → 1080p on the RX 580, PLACEHOLDER);
  (b) **tiny learned part, our own:** a small network in a compute shader (no matrix cores on Polaris: plain
  fp32 or fp16 math, a few thousand weights) that learns history blending and the paper look's edges.
  **Trained only on Ironclad's own frames** (the engine renders the same view at low and full resolution as
  training pairs; a tool in `tools/upscale_train/`). Ships only if it beats (a) in a blind side-by-side;
  (c) configurator: render scale presets (Potato 50 %, Low 67 %, Medium 75 %, High native + AA).
  Files: new `skate_app/src/upscale.rs` + `.wgsl`, new `tools/upscale_train/`, `docs/specs/upscale.md`.
  Test: still frames at 67 % scale vs native, error metric logged; motion test with no ghosting on thin
  wires and fences. After G0b (frame time), T0.
* [ ] **T13 Light and time of day.** Day cycle, sun and moon path, light per district at night.
  Works with G lane A, not over it.
* [ ] **T14 Weather.** Kinds, transitions, wet ground and puddles, wind shared with trees and sound.
  After G2.
* [ ] **T15 City sound.** Emitters placed by the world generators (lamps hum, signals tick,
  transformers buzz) feeding the S lane's mixer. After S4.
* [ ] **T16 World UI and map.** HUD markers, minimap and full map drawn from the same road data.
  After M8.
* [ ] **T17 Configurator.** Presets that fill every knob, free fine-tuning, one plain settings file
  (`docs/specs/settings.md`). Any time.
* [ ] **T21 The look as a library (one renderer, two consumers).** `look`, `clean_lod`,
  `pixel_post`, `sky` and the city streaming sit inside `skate_app`, a binary crate, so nothing can
  depend on them: Criminal Detour's `cd_view` re-implements its own terrain loader and materials
  instead of drawing with Ironclad's renderer, which the CD design (`docs/TASKS.md` "How it fits
  together") already claims it does. Extract them into a library crate (`ironclad_view`: the paper
  look, the texel LOD, the sky, the streaming) that the game and `cd_view` both depend on, by path,
  one way. Done: `cd_view` deletes its own terrain/materials and draws through the crate, and the
  game still builds and looks identical.
* [ ] **T18 Streaming.** Collision only near the player, load-stage timers, tiles ready within 2 s
  at driving speed. Continues M7. After T0.

**Beatrice**
* [?] **TB1 Name lists.** PercyStar Explorer exports of object / model names, by category, into
  `C:\Users\Beatrice\Downloads\Exe\Claude outputs\names\` (one text file per category). They fill
  TEMPLATE.md's coverage map; they never go in the repo.
* [?] **TB2 Play notes.** Short dated notes while playing: what streets, junctions, traffic and
  people do. Each goes in its card's slot as `src: play`.
* [x] **TB3 RAM.** 16 GB (2026-11-23), recorded in CONTRACTS.md's budget section.

## PLAYABLE: the order to a nicely playable sandbox (added 2026-11-23)

"Nicely playable" = POLISH's release bar (`docs/design/POLISH.md`) **plus** a city that reads as lived-in at
the reference game's level (`docs/design/TEMPLATE.md`), at the frame budget on the RX 580. Run lanes in
parallel; a card starts when its `After` cards are done.

1. **Gates (serial):** T0 (split `main.rs` / `osm_view.rs`) and G0b (find the missing ~15 ms). Nothing adds
   steady frame cost before G0b.
2. **Ground plan (pure Rust, parallel now):** T1 roads → T2 markings; T3 lots and blocks; T19 palette test.
3. **First minute:** M8 loading and map pick → M9 Milwaukee only → L5's must-fix list (houses clean and
   furnished, doors, camera on and off the board, controls).
4. **Fill the streets (after T0):** T7 street furniture, T8 vegetation, T4 houses (after T3), T6 commercial.
5. **Life:** T9 cars, T10 traffic (after T1c), T11 pedestrians (after T1b).
6. **Feel:** T13 light and time of day, T14 weather, T15 city sound, T16 map and HUD, T17 configurator.
7. **Engine:** T18 streaming, T12 geometry pipeline (after G0b), T20 upscaler (after G0b), T5 interiors
   for every building.
8. **Release:** L5's release zip.

## POLISH: the second pass (added 2026-11-16, lead)

* [ ] **L5 From early sandbox to public release (lead chat).** Start a new chat with the card
  text in `docs/design/POLISH.md` ("The card"). It gets the latest logs, **interviews Beatrice**
  about design philosophy, menus and the rest (her answers go in `docs/design/PHILOSOPHY.md`),
  screens the whole game into `docs/reports/polish-screen-YYYY-MM-DD.md`, then fixes in small
  batches: her must-fix list first (houses build cleanly and are furnished, doors work, one camera
  move on and off the board, goofy tricks and controls right), then the first minute (loading
  screen and map pick M8, Milwaukee only M9, title and pause menus M10, saves), then the small
  stuff, ending with a release zip (`POLISH.md` "Ready to release means"). Splits anything bigger
  than a day into its own card here. No new systems.

## MILWAUKEE 555: the order (lead, 2026-11-28)

"Up to speed" is not more content. It is, in this order: a way **in** (doors), plots under the
buildings (**T3**), and something at a glance (**the diorama**). Six cards, in this order, each one
runnable:

1. **M5c Five stores you can walk into.** Milwaukee's city loader builds solids only; the interior
   engine (rooms, props, door leaves, voices) exists and runs in the driving park. The move is not
   to punch a hole in a streamed OSM wall — the OSM buildings are drawn by `ironclad_city`'s
   streaming, not by `city.rs` — but to **replace** five `zone_retail`/`zone_commercial` footprints
   with our own enterable shell (procedural interior + its own facade + its door). Delete the OSM
   one, keep the collision, add the room. That is the pattern every later card uses.
2. **M13 The diorama (map 2 + the GPS).** Whole region at map fidelity, tiles instanced, entered
   with a free-fly camera. Generated from our own data (never decoded). It is the map the HUD needs,
   and it is the shot that makes the game legible in one look.
3. **T3 Lots and blocks.** The spine: blocks from the road network, lots by district rules
   (`docs/design/DISTRICTS.md`), OSM buildings assigned to lots. Pure Rust, testable without Bevy:
   lots tile each block with no gaps or overlaps; every building is in one lot.
4. **M5a One block, five houses.** Now there are lots, so plan houses stand on them: real plans,
   interiors, doors, voices, LOD.
5. **T6 / T7a The other districts.** The retail strip's five store types and the countryside's five
   (own `--bbox` extraction). Both read DISTRICTS.md's tables.
6. **G0b / T0 the frame.** Wherever the counter moves. Nothing above may add steady cost before it.

**A5 / A13 in parallel:** every district number is a measured row (A13) with a public citation.

**S1 The spine (docs only, no code yet).** `docs/design/STORY.md` written 2026-11-28: out-of-phase
premise, the five-rule phase law, corners as the travel system, the believer as the friend,
poltergeist communication, two deniable endings. It justifies the gaze rule, the light rule, mangled
speech and the reflection rule that are already implemented or specified. No card needed until there
is an NPC to be out of phase with.

## MILWAUKEE: the game's one map (added 2026-11-16, lead)

Read first: `docs/design/MILWAUKEE.md` (Beatrice's decisions, what earthng does better, tiles and
rings). Start a chat with: *"You're an Ironclad agent. Read CLAUDE.md, docs/design/MILWAUKEE.md and
docs/TASKS.md, then do card Mn."* Bevy cards stop for Beatrice's `PLAY.bat` before ticking.

* [x] **M1 Tile cache.** `city_layout::tiles`: the city cut into 500 m tiles in `tiles.bin`, made
  on first load (Milwaukee ~3 s), regions read only their tiles (8 km 2.0 s → 0.19 s). Lake seams
  aren't shores; one lake level in `osm_view`. Test `tile_cache_loads_the_same_region`; bench
  `cargo run --release -p city_layout --example tile_bench -- maps/Manca`.
* [?] **M2 Converter keeps more.** *Code done 2026-11-16 (lead): points (`pt`), skateparks,
  building levels / material / colours / shop; tiles format 2. **Beatrice: run
  `scripts\OSM_CITY.bat` once** to reconvert Milwaukee (the PBF and terrain tiles are cached).* `osm.rs`: skateparks (`leisure=skatepark`, `sport=skateboard`
  areas → `skatepark`), street lamps and trees (nodes: `highway=street_lamp`, `natural=tree`; new
  `point` feature type in `city.md`), `building:levels`, `building:material` / `colour`,
  `roof:material` / `colour`, `amenity` / `shop` on buildings (for shopfronts), `start_date` already
  read. Reconvert Milwaukee from the cached Geofabrik PBF (`scripts/OSM_CITY.bat`). Files:
  `city_layout/src/{osm,lib}.rs`, `docs/specs/city.md`, tests.
* [?] **M7 Streaming.** *Drawing done 2026-11-16 (lead): `osm_view` streams 250 m tiles from
  worker threads (near 600 m full, far 2.2 km shells, unload 2.6 km, 2 tiles spawned a frame, no
  limit until the first near ring is in). Collision only near you (M7b, `city_collision.rs`):
  a 1.8 km window rebuilt on a thread as you move (Milwaukee: 0.1 s instead of 1.6 s, 116k
  triangles instead of 2M). Still open: load-stage timers. Waiting on the build.* `osm_view` stops building the whole square at load: tiles round the player
  build on a background thread (`AsyncComputeTaskPool`), near ring full + collision, far ring
  shells without collision; finished pieces spawn a few per frame; tiles behind you unload. The
  sim's `World` gains tile chunks it can add and drop (`skate_sim::world`, with tests). Load-stage
  timers in the play log. Files: `osm_view.rs`, `maps.rs`, new `streaming.rs`,
  `skate_sim/src/world.rs`. After M1.
* [ ] **M8 Loading screen and the map pick.** App states: Loading (progress bar: tiles,
  textures, sounds) → Pick (Milwaukee drawn from the tile cache's roads and water; click / stick
  to choose; snaps to the nearest street or sidewalk) → Drop in (near ring loaded first, then
  play). The pause menu's "Map" reuses Pick to travel. Files: new `loading.rs`, `map_pick.rs`,
  `main.rs` (states). After M7.
* [ ] **M9 Milwaukee only.** Once M5/M5a carry the plan houses, delete the test park, the driving
  test ground, the house plan maps
  and `.pcmap` maps from the game (`maps.rs`, `main.rs` `spawn_park` / `switch_map`, Tab map
  cycling, `city.rs`'s driving city, `house_view` maps). Cars, restarts, drift assist, the marker,
  voices and footsteps all work on Milwaukee. The sim keeps `test_park()` for tests. Files:
  `maps.rs`, `main.rs`, `city.rs`, `house_view.rs`, `pause_menu.rs` (Level row). After M8.
* [?] **M3 Roads like earthng.** *Done 2026-11-16 (lead), `city_layout::streets` + `osm_view`;
  waiting on the build to see it.* In `city_layout` (tested): junction polygons where 3+ roads meet,
  roads trimmed to the mouths, one height per junction; the ground pulled to the road (fully
  within 12 m of the edge, none past 70 m); sidewalks and verges cut against asphalt; kerbs.
  Drawing in `osm_view`: markings (centre, edge, crossings), paper stocks. After M7.
* [?] **M4 Buildings like earthng.** *Done 2026-11-16 (lead), `city_layout::dress` + `osm_view`
  (Milwaukee 8 km: 30k houses, 9k garages, 31k gable / 8k hip roofs); waiting on the build.* Recognise houses (`yes` footprints 60–300 m² in residential
  zones, garages under 45 m² beside them), date them (OSM year, else by neighbourhood ring round
  downtown, PLACEHOLDER curve), heights from use and footprint, roofs by footprint frame
  (hipped / gabled, pitch by style), plinth, windows and a door as their own quads by style
  (`skate_sim::style`), shopfronts on commercial ground floors. Pure parts in `city_layout`.
  After M2.
* [ ] **M5 Every house enterable — as a plan house, not a box.** The driving test's houses go
  everywhere Milwaukee has a house: a real plan from `WORLD/domestic` placed on the footprint
  where it fits, turned to face the street, with its own rooms, doors, voices and lives — the
  `house_view` runtime the driving test already has, not `skate_sim::interior`'s procedural
  office settings. Measured 2026-11-28: 542,563 residential-ish footprints in
  `maps/Manca/features.jsonl` (median 132 m²), the 7 plans span 97–252 m², and **87,035
  (16%) fit a plan within 1 m per axis** — so the fit is real, but the matcher must also check
  rectangle-ness (plan footprints are rectangular masses; OSM footprints are L-shaped). The city
  data carries `k` (kind) and `h` (height), **no year**, so era comes from which plan got placed,
  never from the data. After M4, M7.
* [ ] **M14 A second city from public data (the Leonida answer).** Beatrice wants Leonida as the
  second map; the game's own map model cannot come into this repo (`CLAUDE.md`: no game data or
  tables, and Ironclad ships MIT with every asset credited). The honest twin: the *real* place,
  from OpenStreetMap, with `osm2city --bbox` — Miami and the Keys are the bones Leonida was built
  on, coastlines and islands included, and it is a second map folder like Milwaukee. Then the two
  maps differ by *place*, not by provenance: Milwaukee's fabric and a tropical one, both ours.
  Done: `maps/Florida/` loads, appears in the list, and drives.
  *Lead 2026-11-29: `Leonida-world` (Arnis, 1 m, 87.2 sq mi of south Miami-Dade) is a free local
  sample of exactly this coast, but not a shortcut to this card — reading Minecraft blocks back
  into streets is lossier than fetching OSM. Use it per M13h U1–U3; `maps/Florida/` still comes
  from an OSM fetch.*
* [ ] **M13 The diorama (map 2) — the maptile idea, ours.** A second map that *is* the whole city
  at map fidelity: for every 250 m tile of the loaded region, buildings as extruded prisms (the
  box generator, decimated), roads as ribbons, terrain from the map's own heights, tree blobs from
  the vegetation pass — assembled once at load into one static scene, entered with a free-fly
  camera. This is the port of GTA VI's `maptile_3d01_*` trick (16 drawables instanced hundreds of
  times, 1.2–14.6 KB each, `docs/handovers/2026-11-28-f2-start.md` in Criminal Detour): a low-detail
  mesh of the whole place, cheap because it is instanced, and *generated from our own data*, never
  decoded (a house plan is a house, a diorama tile is a tile; no other game's data enters this
  repo). It is also where the game's own GPS map comes from, so it pays twice.
  Existing parts: `simple_world` (LOD shells + terrain + tree stand-ins in one BVH) and
  `house_plan::lod` already do the decimation half.
  Done: the map list has "The diorama", and the whole city flies at frame rate.
* [~] **M13a Ground truth: the disc, judged on foot** *(lead, 2026-11-29; blocks M13).* The
  disc's *shape* passed on 2026-11-29: `tools/disc_hires.py` measures coastline grid alignment
  0.99 → 0.08 (1.0 = every shoreline segment follows an 18.55 m cell edge), heights and coast at
  4.64 m cubic, farmland in districts (45 km², 21% of land); `tools/blender/disc_map_hires.py`
  rebuilds and renders it headless in ~55 s. What still stops it being judged up close, in order:
  (a) **terrain normals** — *code done 2026-11-29 (lead)*: `kit::Builder::tri_norms` and
  `ground_view`'s `corner` give the ground one normal per corner from the heightfield's own slope,
  so hills stop reading as facets. `cargo check` clean, release example builds and flies; the
  by-eye check needs Beatrice.
  (b) **surface** — *done 2026-11-29 (lead)*: `tools/disc_surface_sdf.py` paints 4096 from the
  distance field; Kingston's borrowed streets, the 1024 mask's right-angle lakes and the wood
  filigree are all gone, and the redundant `Sea` plane that moiréd across the water is removed.
  (c) **tiled LOD** — 4.64 m can't be one 19 km mesh (20M+ verts); ground wants 250 m tiles at
  1–2 m near the camera.
  (d) **rock faces** — the strata slabs are written and off by default: they still land too low
  and too big (`MANCA_ROCKS=n` to see them).
  Files: `tools/disc_*.py`, `tools/blender/disc_map_hires.py`,
  `crates/ironclad_city/src/{kit,ground_view}.rs`. Done: standing on a beach, no visible quad edges
  and no grid in the shading.
* [~] **M13b What each place is for: districts, cities, the road that reaches them** *(lead,
  2026-11-29)*. The 17 places were all sited on flat sheltered lowland, which is a description of
  every village and none of a resort, a quarry or an island. This pass assigns each one a job by what
  its ground can support, and sites the places a job *requires* anywhere on the disc:
  `tools/disc_districts.py` → `sheets/districts.json`, `sheets/districts_render.png`,
  `docs/design/MANCA_DISTRICTS.md`. Done: Tormouth port city (2.8 km² flats, shelter 0.99), Aldford
  steel (1.8 km², 5 m relief), Cliffgate quarry (48% bare stone), Highmoor resort (117 m, 29 m
  relief), Fellhollow logging (1.4 km inland, 55% canopy), Aldwick logging, two islands (2.01 and
  1.68 km²) with 3.2 / 8.3 km ferries, three junctions for stores, four fishing, four forest, two
  farm hamlets — every role carrying its measured reason. Three new links cut by A* (slope cost,
  water expensive not impassable): Linstead–Cliffgate 9.1 km (trunk over the strait),
  Cliffgate–Highmoor 3.4 km, Cliffgate–Fellhollow 4.6 km. Lesson recorded: the disc is **two**
  landmasses (110.9 and 95.9 km²), so any router that assumes one mainland silently drops every
  strait link. Still open: (a) merge the five new places and three links into `places.json` and
  re-render the canonical sheet; (b) the network is a tree — no loops, no mountain road; (c) the new
  links are alignments, no curbs or sidewalks; (d) the disc tops out at 155 m, so "mountain" resort
  is a hill resort until the highlands are lifted (Beatrice's call — it changes a map she likes).
* [x] **M13c The disc you can stand on** *(lead, 2026-11-29)*. The disc had never been an Ironclad
  City, so it could not be played. `tools/disc_export.py` writes `maps/MancaDisc/`: `city.json`,
  `terrain.json` + `terrain.bin` (4096² f32 metres at 4.64 m, rows south→north, verified
  byte-identical to `disc_height_hires.npy`), and the sea as 18,327 `"sea"` strips whose ends are
  interpolated to the distance field's zero crossing — without them the bay drew as flat green
  ground, because the engine tints ground procedurally and only paints water from `sea` areas.
  Measured through the game's own path: region load 187 ms for the whole disc (4072 × 4045),
  collision ±900 m = 305,762 tris / 15 MB / 105 ms. Spawn is the dry isthmus nearest the disc centre
  (−123, 244, 19.5 m) so `PUNK_CITY_HALF=9500` loads all 19 km; a spawn at the port would spend half
  the window on the sea. `DISC.bat` starts it; **Tab** cycles maps. Card in
  `docs/handovers/2026-11-29-m13c-disc-playable.md`. Bug recorded: a water run reaching the grid's
  last column divided by zero, gave `nan`, and `nan > 0.35` silently dropped 3,684 strips. Also
  recorded: `to_world_near` wants the *moved* spawn (`city.header.spawn` after load), not the world
  one — my harness was wrong, the engine was right. Open: roads, districts/placements, wood areas
  for trees, and a surface texture hook (`ground_view` has no texture path at all).
* [x] **M13d A fly camera, with the lens actually off** *(lead, 2026-11-29)*. There wasn't one — the
  only camera was the chase camera plus `camcorder`'s drift — so a 19 km map could only be judged
  from eye height. `crates/skate_app/src/flycam.rs`: **U** or **L3** detaches the camera where it is,
  WASD flies level along the view, Q/E down/up, Shift ×8 (480 m/s, the disc in ~40 s), right-drag or
  arrows to look. Written in `PostUpdate` before transform propagation, i.e. after the chase camera,
  the car camera and the camcorder's restore, so nothing overwrites it.
  *Second pass, same day, after Beatrice's report:* the first pass claimed "the lens comes off" and
  only removed bloom/fog/grading — the painted air, the datamosh and the panini are passes of their
  own and kept drawing over the bare map. One flag now, `look::Lens`, read by all three (and
  `camcorder`'s sway and zoom stand down). Found on the way: `perf.no_air` (F10) wrote `up.w` and
  `painted_air.wgsl` never reads it, so F10 never turned the air off at all; it does now. Keys
  settled: **U** for the keyboard (the only letter key nothing else uses; every F-key is taken, V is
  the car's side camera) and **L3** alone for the pad (L3 was also the Punk Board's step-off, which
  Y / Enter already does). `step_sim`, `cars::car_controls` and `marker_controls` all stand down
  while flying. `cargo check` clean (28 pre-existing warnings, none new), release green.
  *Third pass, same day:* taking `DistanceFog` off the camera failed **every clean-LOD material** to
  compile — `clean_lod.wgsl` imports `bevy_pbr::mesh_view_bindings::fog`, which Bevy only binds while
  the view has a fog — so the map drew as flat grey. The fog is now pushed past the far plane
  instead (and `daylight`, which owns the falloff, holds it there while the lens is plain), the
  camera's own tonemapping is left alone, and `full()` no longer adds a `Bloom` RETRO never had.
  Verified by running it with the plain lens forced on at startup: 0 shader errors (was 21),
  52–57 fps, map drawing, the three passes gone from the pass list. **Rule: a component a `.wgsl`
  binds is never removed, only given values that mean "off".**
  Cards: `docs/handovers/2026-11-29-m13d-fly-camera.md`,
  `docs/handovers/2026-11-29-m13d-lens-and-bindings.md`. Open: the by-eye check needs Beatrice; the
  ±2.2 km ring the streamer draws (`stream.rs`) is the whole horizon past 3 km up — M13a's tiled LOD;
  a "go to place" from `places.json`; a speed stepped on the wheel.
* [ ] **M13h Fill the disc from `Leonida-world`: 100 sq miles of fabric, not landform** *(lead,
  2026-11-29, after Beatrice: "use C:\Users\Beatrice\Downloads\Leonida-world ... to make a beautiful
  manca disc map full 100 sq miles").* The measured problem is density, not shape: the disc's own
  audit (M13g) puts **149 of 211 km² of land more than 2 km from any street**, and
  `maps/MancaDisc/features.jsonl` is **18,327 features, all of them `sea`**. `Leonida-world` is an
  Arnis Minecraft world: 900 regions / 3.8 GB, `metadata.json` = 12 416 × 18 176 blocks at
  **1 m = 87.2 sq mi** of one coast, and its render shows every item the disc is missing — canal-block
  city, downtown core, airfield, ring highway, lagoon, barrier keys, pale shallows, farmland,
  mangroves — i.e. the **coastal fabric M13g never sampled**, which is why 9 of 17 places fall back.
  Three uses: **U1** `tools/leonida_stats.py` reads the regions (Heightmaps + top-section palettes →
  road/building/water/veg/sand/farm) and adds a coastal row to `sheets/road_stats.json`
  (+ canal km/km², beach width); **U2** point `disc_streets.py build real` at coastal squares so the
  9 fallbacks stop falling back; **U3** `disc_fill.py` measures footprint/height/yard/tree
  distributions per fabric class for `zone_*` + `house_plan` (M13e steps 1 and 3, T3's input).
  Also here, because the fields already exist: `disc_shoals.py` (depth-tinted sea from
  `disc_sdf.npy`), canals + the inland lagoon, barrier keys. **Scale decided by Beatrice 2026-11-29:
  keep `SPAN` 19 000 m** — *"gta vi is 70 sq miles just do your best at translating onto that"* — so
  the target is GTA VI's ~70 sq mi and the disc already holds 80.7 sq mi of land in 109.5 total;
  `Leonida-world` at 87.2 sq mi translates ~1:1 (√(197/226) ≈ 0.93 linear), no field re-derived.
  "Full 100 sq miles" therefore means content per square mile, and **buildings are the headline**
  (*"the mc map has buildings and everything"*): 250 km of street still reads as a bare island
  because streets are lines and a city is masses. Region reads were **blocked by smart-approve**
  this session, so nothing here is parsed yet — the first step needs one approval. Provenance
  unconfirmed (real Miami-Dade geobox, designed island in the render): statistics are facts,
  geometry is ODbL. Card: `docs/handovers/2026-11-29-m13h-leonida-world-fill.md`. Done: no land more
  than 2 km from a street, buildings in the towns, canals with bridges, a depth-tinted sea, and
  `map_whole.png` audits under 5% empty. **Not started** — plan only, Beatrice's call 2026-11-29.
* [~] **M13g Street networks, averaged from real Toronto-area and Kingston fabric** *(lead,
  2026-11-29, after Beatrice: "the roads don't look super convincing ... take like 100 sq miles of
  road networks from Toronto and kingston area and try to average that, bridges and all ... maybe do
  1 render per city/town").* `tools/disc_streets.py stats|build|render`: measured the OSM extracts
  already on disk — Kingston 7.28 km of street per km² (46 junctions/km², 18% dead ends, 0.19 km
  bridge per 100 km²), Milwaukee 10.90 (83/km², 22%, 1.67) — and rebuilt all 17 places from that
  average: 9.1 km/km², 124 m blocks, 20% dead ends. **226.5 km of street** where the map had none,
  plus the 30.8 km of regional links now classed and smoothed. 17 renders at 1:1 metres,
  `sheets/roads_<place>.png` + `sheets/roads_sheet.png`. Generated from statistics, never copied, so
  the game stays MIT (OSM's *database* is ODbL and share-alike; its statistics are not).
  Card: `docs/handovers/2026-11-29-m13g-streets-from-real-networks.md`.
  Open: **Toronto is not fetched** (one highways-only Overpass query, bbox
  `43.60,-79.46,43.72,-79.32`, ~10 MB to `downloads/osm/Toronto_roads.osm`; needs approval — it takes
  the sample from 55 to ~105 sq mi and brings irregular streetcar-era fabric, which is the one thing
  Kingston and Milwaukee both lack). Then: crescents/offset grids in the generator, and exporting the
  networks as `"road"` features + `zone_*` areas in `disc_export.py` so they are drivable (M13e step 3,
  export only). No buildings, footpaths or sidewalks in these sheets; junction geometry is T1.
  **Fourth pass:** `portals` sorts every street end by what it needs — `weld` (≤2.5 m: one junction
  drawn twice), `join`/`missing-bridge`/`leap` (a portal, per her "add a portal for players sake ...
  the nonsense gives it heart"), `open` (a real cul-de-sac, kept). 1051 portals, **503 welds**, 10 open
  dead ends; `audit` now counts welds as junctions, so topology is 60–64 junc/km² at the cities
  (reference 65) and 5–7 in the portal-only suburbs. `map [px]` writes `sheets/map_whole.png`. It shows
  211 km² of land in two masses and **149 km² (71%) more than 2 km from any street** — the northern
  half is empty; room for ~9 more places. Still open: 4 wet runs over 340 m (Dungate 453 m worst).
* [x] **M13f The world ended 380 m away: view distance, sky dome, clouds** *(lead, 2026-11-29, after
  Beatrice: "render distance too short", "the sky box is far too small", "I was supposed to have
  volumetric clouds").* One cause: everything was sized around Bevy's default 1 km far plane. Now
  `look::VIEW_M` = 3 km is the one number, set at the camera spawn; the fog runs 140 m..VIEW_M by day
  (60..1 400 at night) instead of 35..520 rewritten to 12..380 every frame by `daylight`; the tile
  rings in `stream.rs` went 600/2 200/2 600 → 900/3 300/3 700; and the sky dome, a fixed 900 m ball
  that swallowed the whole world from the air, now scales every frame to 0.94 × the camera's far
  plane (2.8 km on foot, 56 km flying). `sky.wgsl`'s clouds were marched from a fake origin at ground
  level with upward rays only — from a fly-over they were drawn as if you stood still, and looking
  down showed nothing; the ray now intersects the 1..3.2 km slab from the real eye, both ways.
  Verified by running the release build on the disc: **0 shader errors**, 46–54 fps at spawn (dips to
  34 while the wider ring streams), gpu 2.1–2.6 ms, and the pass list still intact. Card:
  `docs/handovers/2026-11-29-m13f-view-distance-sky-clouds.md`. Open: the by-eye check; `SPAWN_BUDGET`
  2/frame makes the longer pop-in — raise it before touching the rings; `early prepass` is what grew.
  Also recorded there: the disc measures **109.5 sq mi including the bay, 80.7 sq mi of land**, so
  "100 sq miles" means span 19 → 21.2 km (cells 4.64 → 5.18 m on the same grid, no new RAM).
* [ ] **M13e The disc's content: trees, rock faces, roads, districts, surface** *(lead; what
  "making cities" needs).* `maps/MancaDisc/` is ground + 18,327 sea strips and nothing else, so the
  19 km reads as bare landform. *(Lead 2026-11-29 night: **stale** — the map now holds 172,531
  features: the 18,327 sea strips, 1,129 roads/282.9 km, 106,791 trees and 22,883 buildings, read
  back through `city_info`. The steps below are what remains.)* The data for all of it already
  exists as sheets:
  `disc_trees.npz` (110,000 placements: x, y, z, yaw, scale, kind 0 conifer / 1 broadleaf),
  `disc_rock.npz` (147,504 verts / 64,533 quads with colour, the strata walls from
  `tools/disc_rock.py`), `disc_surface_v2_4096.png` + `disc_land_painted.npy` (the paint),
  `districts.json` and `places.json` (M13b's 17 places and links). Order, the cheapest look per hour
  first: **1) trees** as placements — but per-tree yaw and scale cannot ride on a `pt` point, so this
  wants a `veg` placement in `city_layout` that lands as `PropKind::Tree` / `Pine` (small, pure Rust,
  testable); **2) roads** as `"road"` lines from the 16 existing + 3 new links, causeways as bridges;
  **3) districts and places** as `zone_*` areas so the generators have somewhere to build;
  **4) rock faces** — the city format has no mesh kind at all, so this is engine work (a static-mesh
  feature) and it stays open longest; **5) a surface texture** — `ground_view` has no texture path
  whatsoever (recorded in M13c). Done: flying the disc shows woods where the paint says woods, roads
  you can drive, and stone on the cliffs.
  *Lead 2026-11-29 night: **steps 1 and 2 are exported** — `tools/disc_export_content.py all` puts
  1,129 road features (282.9 km, 249.8 of them the towns' networks + the regional links, 4 bridges)
  and 110,000 tree placements into `maps/MancaDisc/features.jsonl` (129,456 features, the 18,327 sea
  strips kept and snapshotted to `features.base.jsonl`; re-runnable). Verified with the game's own
  loader: `city_info maps/MancaDisc 9500` = **1101 roads, 18,327 areas, 0 buildings, load 1.25 s,
  world 16.00 s**. Trees are `"pt" k=tree` for now, so yaw/scale/species wait for M13e1. The rest of
  M13e is split into M13e1–M13e8 below, one chat each; card set and the corrections in
  `docs/handovers/2026-11-29-m13e-cards.md`.*
* [ ] **M13e1 Trees with species, yaw and scale** *(T8; after the lead's `pt` export).* A `"pt"`
  carries only its position, so tonight's 110,000 trees lost yaw, scale and species. `pl` placements
  carry all three (CONTRACTS §1) but no generator claims `vegetation.*`, so one would land as a gray
  box. Build: register the generator in `city_layout/src/vegetation.rs` for
  `vegetation.tree.{broadleaf,conifer,palm}` reading `yaw` and `sz.h`, batch per tile in
  `vegetation_view`, then the lead switches the exporter from `pt` to `pl`. Files:
  `city_layout/src/vegetation.rs`, `skate_app/src/vegetation_view.rs`. Done: conifers on the high
  ground and broadleaf in the valleys at their drawn sizes, a conifer placement is not a gray box,
  no new steady ms in the play log.
* [x] **M13e2 Buildings: lots from streets, houses from lots** *(T3, then T4; done 2026-11-29 —
  **22,886 buildings**, 18,306 district buildings + 4,580 back-of-lot garages, 512 blocks;
  `crates/city_layout/src/lots.rs`; handover `docs/handovers/2026-11-29-m13e2-lots.md`. Shipped by
  the lead the same night: `disc_export_content.py` now concatenates `features.lots.jsonl` as the
  fourth part, and the game's loader reads **1101 roads, 22,883 buildings, 18,327 areas, load
  1.19 s** — the three outside the crop are the three the handover predicted.)* The
  disc's real gap: 282.9 km of street and 110,000 trees still read as a bare island because a city is
  masses. Format is ready (`bld` with `k`/`h`/`roof`/`mat`, `lot`, `blk`). Build: new
  `city_layout/src/lots.rs` — blocks from the road graph in memory, frontage lots, `use` by district
  from `sheets/districts.json`, `house_plan` for residential, `dress.rs` for the street wall; targets
  from M13e8's measured distributions, block face 124 m (Milwaukee). Files: new
  `city_layout/src/lots.rs`, `WORLD/_shared/districts/`; T4 takes `dress.rs` after. Done: >20,000
  buildings on the disc, none overlapping a road or each other, a street wall to walk down; sandbox:
  lots tile the Milwaukee box with no overlap.
  *Code done 2026-11-29, handover `docs/handovers/2026-11-29-m13e2-lots.md`: `lots::plan` cuts
  frontage lots down both sides of every street (depth = the next kerb or half the gap to the next
  street's row), one `bld` per lot, a one-car garage where a strip is too narrow; the district table
  is `WORLD/_shared/districts/use.json` (5 rows, block face 124 m measured, the rest `src: spec`).
  **22,886 buildings on the disc** (4,580 of them back-of-lot garages) in 512 blocks, written to
  `maps/MancaDisc/features.lots.jsonl`; verified through the game's loader (22,883 in the ±9.5 km
  crop, 33,998,428 collision tris, load 1.23 s, world 18.35 s). `city_layout` 34 tests + the Milwaukee
  box green, `skate_math`/`skate_sim` green (216 + 4). One line added to T19's `lib.rs` (`pub mod
  lots;`). Still open: the map owner's merge (`cat features.{base,content,lots}.jsonl >
  features.jsonl`; the tile cache is stamp-checked, so a stale `tiles.bin` is ignored), and the
  by-eye check. Went a different way from the card
  on one point: `use` comes from the street class and the map's own `zone_*` areas, not
  `sheets/districts.json` (the disc has no zone areas and that sheet is a lead tool); M13e8's
  `targets` replace the table's placeholder rows when they land. T3's Milwaukee half (assigning
  mapped buildings to lots) is still a separate job.*
* [ ] **M13e3 Kerbs, sidewalks, junctions on the disc** *(= T1 run on `sheets/disc_streets.json`; not
  a new system).* Plus: 503 welds and 10 open ends are already known from M13g.
* [ ] **M13e4 Rock strata as a mesh feature** *(T19 for the format arm, then a new view; `After:
  T19`).* `sheets/disc_rock.npz` = 147,504 verts / 64,533 quads with colour, and the city format has
  no mesh kind, so the cliffs read smooth. `City::add_feature` already ignores unknown `t`, so a
  `"mesh"` feature is format-compatible: `m` material role, `v` flat xyz, `c` per-vertex colour, `i`
  indices, read in `city_layout/src/lib.rs`, drawn by a new `skate_app/src/rock_view.rs` **per tile**
  (so `tiles.rs` culls it), material from the ambientCG rock role, built at load or in the
  background and never in a frame. Done: strata on the cliffs from the fly cam, streaming with their
  tile, ≤0.3 ms.
* [ ] **M13e5 The ground wears a surface** *(T18).* `ground_view` has corner normals and no texture;
  `skate_app/src/ambientcg.rs` already resolves palette roles to materials with mipmaps, HDRIs and
  tinting. Build: UVs from the terrain grid (one texture tile per 20–40 m at 4.64 m cells), a
  `ground.surface` role per class (grass / sand / rock / field / mud), tinted by
  `sheets/disc_surface_v2_4096.png`. Files: `skate_app/src/ground_view.rs`,
  `assets/CREDITS.md` (shared) for any new ambientCG set. Done: fields, woods, beach and rock read as
  different materials instead of one green; ≤0.4 ms; a screenshot pair in the handover.
  *Lead 2026-11-29 night: **first half done, and the premise corrected.** `CityLook::new`
  (`crates/ironclad_city/src/kit.rs:99`) already generates procedural albedo + normal + roughness
  maps, and `ground_view` already emits world-space UVs at `SLAB_M` — so the ground was never
  untextured, it was **one** material for lawn, cliff and beach. Landed: `Kind::GroundRock` and
  `Kind::GroundSand` (`stream.rs`), two procedural materials (`CityLook::rock`, `.sand`),
  `ground_view::kind_of(slope, avg_cm)` — stone over 0.45 rise/run, sand under 1.6 m above sea, lawn
  between. `cargo check -p ironclad_city` and `-p skate_app` clean. **Not verified: how it looks** —
  needs a `DISC.bat` run. Still open: the painted classes (field/mud/wood floor) need the surface
  sheet, which is the data half of this card.*
* [ ] **M13e6 Interiors in the disc's houses** *(T5; needs M13e2's buildings).* The planner exists
  (`skate_sim/src/interior.rs`) and `interiors::show_insides` draws inside 60 m; what is missing is
  that city buildings are not enterable. Build: wire `enterable.rs`'s test to the lot generator's
  output, spawn interiors at load for the built set (the `cache/houses/` LOD model). Files:
  `skate_sim/src/interior.rs`, `skate_app/src/interiors.rs`, `house_view.rs`. Done: walk into five
  disc houses, each furnished, doors collide, no hitch when one becomes visible.
* [ ] **M13e7 Roads that climb** *(lead, `tools/disc_streets.py`).* The generator clips everything
  over 11% slope, so the disc's mountains have no roads at all. Build: grade limits by class
  (residential 12%, tertiary 10%, trunk 6%), switchbacks on slopes, steep-run trim as a last resort
  instead of deleting the street. Done: both mountain places have roads to their summits under the
  class grade, no street longer than 200 m lost to slope, `sheets/roads_<place>.png` re-rendered.
* [ ] **M13e8 Leonida's density, measured properly** *(lead, `tools/leonida_stats.py`).* The reader
  works (900 regions, heightmap = `y − min_y + 1` proved against a brute-force scan) but the
  block→class table is guessed, so roads and buildings overlap and it reports 66 km/km² of street.
  Build: count block **names** (unknowns already show Arnis furnishes houses: beds, chests, furnaces,
  bookshelves), derive the table, emit a `targets` block — street km/km², junction km/km², block
  face, footprint median and height mix per fabric — that `disc_streets.py` and M13e2 both read.
  Done: a hand-checked window reproduces its own numbers.
* [ ] **M5a One block, five houses (the first slice).** One residential block in the loaded 8 km
  square; five footprints matched to five plans (one per generation), each house spawned with
  collision, lawn, doors, voice and LOD, its OSM shell hidden; every other building stays as it
  is. Done: walk the block, enter all five houses, each speaks with its own voice, the fps
  counter shows no new steady cost, `cargo test` green. Afterwards the same code takes the rest
  of the matching footprints, five houses at a time.
* [ ] **M5c Five stores you can walk into (the cheap half of M5).** Milwaukee's loader builds
  solids only (`maps.rs::load_city` → `city_layout::to_world_near`): nothing in the city has a way
  in. The interior engine is already real and already used by the driving park — `Interior::generate`
  / `generate_small_in` (rooms, door leaves, props, ceilings, windows, year and style) plus
  `interiors.rs`'s meshes with palette materials and `world_voice`'s room voices. This card wires the
  *procedural* path (not the plans) into five `zone_retail`/`zone_commercial` footprints: cut the
  front door in the OSM facade (the park's blocks already do this: `front_door`, `FRONT_DOOR_W`,
  `DOOR_H`), build the interior, collide it, draw it, voice it. Done: walk into five shops in
  downtown Milwaukee and hear the room. Houses stay M5a's job (plans, not procedural), so the two
  cards do not collide.
* [ ] **M5b The five stages in Milwaukee.** The block's houses each sit at a different stage of
  the ladder (as-built → lived-in → remodeled → subdivided → abandoned), and leaving and coming
  back advances one (`docs/design/555.md`). This is the loop's first half and it needs a save.
* [ ] **M6 Skate parks on the real ones.** The test park's pieces fitted onto Milwaukee's OSM
  skateparks (from M2): pieces placed inside the polygon, facing its long side, ground levelled.
  After M2, M7.
* [ ] **M10 Pause menu overhaul.** Ask Beatrice for the look first (WAT Studio's UI is a
  reference, `ui_theme.rs`). Resume · Map (M8's pick, fast travel) · Look (paper, datamosh,
  camcorder, mist, F-key switches as rows) · Sound · Controls (layout picture) · Settings
  (graphics budget, vsync, render scale) · Quit. Gamepad and keyboard. Files: `pause_menu.rs`,
  `ui_theme.rs`. Any time (no other card touches these).
* [?] **M11 Street life.** *Done 2026-11-16 (lead), `city_layout::life` + `osm_view` (8 km: 24k
  lamps, 20k parked cars, 22k trees); bus stops / signals / stop signs come with M2's reconvert.
  Waiting on the build.* One shared occupancy mask (roads, sidewalks, driveways, doors), then
  street lamps (OSM points, else every ~35 m on lit streets), street trees (OSM, else residential
  verges), parked cars, bus stops. Near ring only. After M3.
* [?] **M12 Ground under the feet and wheels.** *Footsteps done 2026-11-16 (`life::GroundIndex`,
  `world_voice`); the board's roll sound waits on recordings.* What's underfoot outside: grass, dirt, gravel,
  sand, concrete, asphalt from the tile's areas and roads (a small raster per tile), for
  footsteps (`world_voice::step_cue_at`) and the board's roll sound. After M7.

## GPU: the paper look, shadows to the horizon, sound on the GPU (added 2026-11-16)

Read first: `docs/design/GPU_BUDGET.md`, `docs/design/PAPER.md`, `docs/design/VISION.md`.
Start a chat with: *"You're an Ironclad agent. Read CLAUDE.md and docs/TASKS.md, then do card Gn."*

Rules for these cards:
* **Files** is what the card may touch. Two cards that share a file never run at the same time
  (that's what **After** is for). Cards in different lanes can run in parallel.
* Bevy can't build in Claude's sandbox: check new Bevy API against Bevy 0.19's source, list what is
  unverified in the handover, and stop for Beatrice's build (`PLAY.bat`) before ticking.
* Every visual change reports its **GPU ms before and after** from the `perf.rs` gpu line.
* Keep the look; make it cheaper. Never cut an identity feature (`GPU_BUDGET.md`).

**Lane 0: measure (everything waits on G0)**
* [x] **G0 Timed play log (Beatrice).** Done 2026-11-16, results in
  `docs/handovers/2026-11-16-g0-timings.md`. **Read it first:** the timed GPU passes add up to only
  ~1 ms; frames are ~17-19 ms even with vsync and the dusty air off. The time is somewhere the
  timers don't see yet.
* [?] **G0b Where the 17 ms go (Beatrice, 1 min).** With F9 on: ~20 s normal, ~20 s with the
  window dragged very small, ~20 s looking straight up at the sky. Small window faster = drawing
  pixels (GPU); sky faster but small window not = per-object work; neither = CPU side.

**Lane A: fog and light** (Files: `car_lights.rs`, `look.rs`, `main.rs` camera spawn, new
`light_rays.rs` / `.wgsl`)
* [?] **G2 Painted fog.** *Code done 2026-11-16 (`painted_air.rs`, F7 weather, F10 off), waiting
  on Beatrice's `PLAY.bat` build and the `painted_air` gpu ms; handover
  `docs/handovers/2026-11-16-g2-painted-fog.md`.* *Built and ran 2026-11-16 18:11: `painted_air` 0.45 ms on
  the gpu line (estimate was 0.15-0.3); waiting on Beatrice's look.* Remove the raymarched `VolumetricFog` (`car_lights::volumetrics`, the
  `Air` box). Add painted distance haze, ground mist (thins with height) and moods (thicker at dawn,
  night, rain), worked out per pixel, not marched. After G0.
* [ ] **G3 Bloom and light rays.** Bloom on for the paper look (today it's off under `RETRO`). One
  low-res light-ray pass: sun, moon, lamps, headlights, blocked by what's in front. After G2.

**Lane B: the paper shader** (Files: `clean_lod.wgsl`, `clean_lod.rs`, role materials in
`house_view.rs`, `ambientcg.rs` palette; one card at a time)
* [?] **G4 Paper stock.** Each material keeps its photo, printed onto paper: tissue (glass),
  construction paper (brick), kraft / card (wood), foil (metal), felt (fabric), crumpled paper
  (ground). One shared CC0 paper-fibre texture; a stock number per role. After G0.
  *Code done 2026-11-16, waiting on Beatrice's `PLAY.bat` build and play log (handover
  `docs/handovers/2026-11-16-g4-paper-stock.md`).* *Built and ran 2026-11-16 (Beatrice's 18:11 run: crash_log / play_log); waiting on her look / listen.*
* [ ] **G5 Cut-paper edges and soft light.** Retire cel bands, ink, hatching and dots. Outline =
  cut edge (soft shadow on the layer behind, thin light core on the cut) from the existing depth
  taps. Soft real (Phong-style) light; light through thin paper. After G4.
* [ ] **G6 Render scale.** Draw the paper world at 3/4 or 1/2 resolution with a soft upscale; first
  person stays full. A key to compare. Files: `look.rs`, `perf.rs`. After G5.
* [ ] **G7 Cheaper datamosh.** Same look, less GPU (`datamosh.rs`/`.wgsl`). After G0.
* [ ] **G9 First person is real.** One reality field (~30 m round her, further where she looks)
  drives `clean_lod`'s real layer and the mixer's `unreal` amount. Files: new `reality.rs`,
  `clean_lod.rs`, `mixer.rs`. After G5.

**Lane C: the simple world and the GPU tracer** (new code; plain-Rust parts are testable in the sandbox)
* [x] **G8a Simple world.** One simplified scene from `house_plan::lod` shells, terrain and tree
  stand-ins, packed into a BVH. Plain Rust crate, deterministic, with tests. Shared by shadows and
  sound.
* [ ] **G8b Horizon shadows.** Compute pass tracing G8a at low res: sun and moon shadows to the
  horizon, soft and painted, long at golden hour. Feeds `clean_lod`. After G8a, G5.
* [ ] **G8c Terrain horizon map** (hills shading valleys, built at load) and **far blobs** under
  distant cars and people. After G8b.
* [ ] **G10 Night lights cast shadows.** Moon (via G8b), headlights, nearest few streetlamps,
  flashlight / camcorder; all budgeted and measured. After G8b.

**Lane D: cleanup**
  feature (`skate_app/Cargo.toml`, `skater_anim.rs`); the game must build and animate without
  `walk.rs`) as re-source cards. *Code done 2026-11-16, waiting on Beatrice's `PLAY.bat` build
  scripts are off"; Beatrice checks the skater still animates.*

Re-source cards (from G1). Each one: write our own numbers in a short `docs/specs/` page
room: the old values may be read only to know *which* behaviours exist). One card at a time, all
touch `skate_sim`.
* [ ] **G1a Walking numbers.** `skater/walk.rs` `walk_params` (16 values: walk/run speed, accel,
  skid, jump, air steering, snap heights; also read by `freerun.rs` and the app's `foot_clip`).
  Our own walk spec (`docs/specs/walking.md` rewritten), `src: spec`.
  rail boost, braking, kick caps, jump stats, rotation) and `MovementTuning::bike()` (built on
  (3 places: `Sim::new`, `Sim::switch_to`, the handling / ride toggle in `step_sim`). After G1a.
  extra-trick / branch windows, acid-drop and spine search, wall push, bert, cess, stall, lip
  spec, then delete those constants. After G1b.
  cooldown, R2 cess-180 and powerslide timings, cess brake, revert anim time). Decide per rule:
  keep as Ironclad's own (re-specced) or drop; then remove the flag (`main.rs` sets it from
  Ironclad's own clips cover every state.

**Sound lane** (see the SOUND cards below: S3–S7)

## LEAD (Claude, lead design)

* [x] **L1 Catch-up pass (2026-11-15).** House states, doors, lights, voice, light under the door
  in the game; agents, cards, vision, README. Handover: `docs/handovers/2026-11-15-house-life.md`.
* [ ] **L2 Review the first build report.** Fix whatever Bevy rejects in `house_view.rs`; tune
  `LUMEN_SCALE`, door speeds and sound volumes by ear and eye with Beatrice.
* [x] **L3 Gaudiness score.** Spec in `docs/design/GAUDINESS.md`: the seven measures from VISION,
  computed from a plan (ornament per metre of wall, columns vs roof mass, fake-material roles,
  rooms with no seat). Print it in `dump`.
* [ ] **L4 GPU card reviews.** Beatrice brings finished G / S cards back to the lead chat: check
  each handover against `GPU_BUDGET.md` / `PAPER.md`, its gpu ms, and the build.

## WORLD

* [~] **W1 Victorian hero house.** Pick a documented 1880–1900 pattern-book plan (public domain),
  transcribe it to `.plan.json`, check it with `plan_preview.py`. Unease kind: the hidden room.
* [ ] **W2 Sears catalog batch.** From the download list in `WORLD/domestic/tracts/sears/README.md`,
  one plan per card. Floor plans only; measured; no guessing.
* [~] **W3 '70s shed-style cedar hero house.** Weird roofs, finished basement, attached garage,
  dark hallway with wall lights, recessed cans. Unease kind: confusing layout.
* [~] **W4 '90s neo-deco hero house.** Gold, stone, the indoor water feature. Unease kind: too big.
* [x] **W5 Material truth table.** `house_plan`: role → hollow / solid / glass / metal, used by
  knocks (`Sound::KnockHollow`/`KnockSolid` exist). Add a test.

* [ ] **W6 Victorian ornament.** Spindlework, brackets, fishscale shingles, turned porch posts
  (the `column_turned` part doesn't render yet). The Queen Anne's gaudiness ornament reads 0.
* [ ] **W7 Replace hero archetypes with measured plans.** All three heroes are spec drafts
  (`status: draft`); swap in real public-domain plans or survey numbers.

## LIBRARY (the plan library and the architect; see docs/design/HOUSE_LOGIC.md)

* [x] **A1 Tracer prototype.** `trace_catalog.py` + `export_traced.py`; first traced house
  (`WORLD/domestic/traced/sears-1908-p12.plan.json`).
* [~] **A2 Tracer on Beatrice's PC.** Install script (Python, OpenCV, Tesseract, Poppler); run a
  whole catalog overnight; per-catalog HTML review sheet with confidence colours.
* [~] **A3 Stored stages.** Page renders + OCR cached once; later stages versioned and re-run.
  Done: OCR + plan windows stored (`traced/raw`), reading re-runs with `--relabel` in seconds.
* [ ] **A4 Golden set.** ~50 plans checked by hand; tracer score per change.
* [ ] **A5 Scale from doors and treads.** No OCR needed.
* [~] **A6 Reading the stack.** Stairs (all shapes) from floor overlap, chimneys, plumbing stacks,
  bearing walls; floors aligned on stair + chimney.
  Done: floors stacked on their walls, stairs from tread runs (one or both floors), flights along
  x or y. Not yet: chimneys, plumbing, L/U stairs (traced stairs are one straight flight).
* [ ] **A7 Roof from the roof view.** Hips, ridges, valleys from the lines; porch and bay roofs.
* [~] **A8 Room context.** Classify rooms by size, place and neighbours; text only as a check.
  First rules in `plan_read.py` (`name_floor`); tune on the golden set (A4).
* [x] **A9 Reachability rule** in the inspector (every room reachable from the front door).
  `Plan::audit`; a room meant to be sealed carries `"unreachable": "why"`.
* [ ] **A10 Skeleton format + quarantine.** Small library format; pass/fail checks.
* [ ] **A11 Variations.** Real skeleton + seed → believable variations; first test street.
* [ ] **A12 Data sheets.** Every architect rule with its evidence, by decade and style.
* [ ] **A13 One district, measured.** The numbers behind a real American residential block, as
  rows in A12's sheets: lot widths and setbacks, block and street widths, sidewalk and parkway,
  storefront bay spacing, floor-to-floor heights, window rhythm, porch depth, roof pitch, stair
  run and rise, ceiling heights by era. Every row carries a **public** citation (pattern books,
  surveys, code books) and must stand on it alone — a private look at a reference district only
  decides *which* numbers to go and measure, and no other game's data or table enters this repo
  (`CLAUDE.md`; the measurement itself stays in Criminal Detour's `research\private\`). Done:
  enough rows that the architect stops guessing, and the generator reads them (A11 later).

* [ ] **A16 The door signal (Beatrice, 2026-11-28).** A door is the one fact a generator needs
  most — "a person enters here" — and Criminal Detour's placement data records them: **7,580
  interior-marked models**, of which 87 are `*_doorframe_milo_proxy_*` doorframe proxies, 15 milo
  room shells, 179 interior ceilings, 97 stair sets (RAGE's MILO rooms). Measure **distributions**,
  never copy placements: doors per block, doors per 100 m of frontage, which side of the block,
  storeys behind each door, by district. Those go in `DISTRICTS.md`'s tables and the architect reads
  them, next to A13's measured rows. A city generated from the numbers, with our own plans, ours
  geometry and a fresh seed, is ours; a rebuild of their map with our meshes is still their map, and
  that is the difference this card has to keep. Milwaukee's own doors come from the generator's
  rules, so both maps feed the same table.
  Caveat measured 2026-11-28: `models.tsv`'s `copies` column is archive **record** count, not a
  proven world instance count (maptiles read like one record per placement; interiors are 2 records
  each). True instance numbers come from the placement scan — cross-check before sizing anything.

## LOOK

* [ ] **K1 Textures for the new roles.** `floor.carpet`, `floor.carpet_stained`, `floor.vinyl`,
  `floor.vinyl_worn`, `wall.paneling`, `wall.peeling`, `cladding.vinyl`, `prop.plywood`: pick
  CC0 sets in the palette (scope `domestic/...`). Flat colours are the fallback now.
* [ ] **K2 Late-afternoon light.** Warm low sun as the default house time; check fixtures at dusk.

## SOUND

* [ ] **S1 Listen pass.** `house_plan::synth` renders every sound in code. Tune by ear; keep each
  deterministic and peak below 0.85. Test: `every_sound_renders_clean`.
* [x] **S0 Voices stop when you leave; buildings talk; footsteps (2026-11-16, lead).** `world_voice.rs`:
  one owner for every ambient voice (a new map / house / building stops the last one's), Elm
  Street and the generated interiors speak (`Voice::from_rooms`, `Profile::generated`), footsteps
  from the sim (`TickEvents::footstep`) by floor finish (`Built::floor_role_at`, `truth::step_cue`).
  Handover `docs/handovers/2026-11-16-sounds-and-tiles.md`.
* [ ] **S2 Walls muffle.** Sounds through a wall get quieter and duller (raycast in `house_view`).
* [?] **S3 Free sound library.** (Built 2026-11-16, waiting on Beatrice's build; handover
  `docs/handovers/2026-11-16-S3.md`.) Kenney CC0 packs (footsteps, impacts, cloth), Freesound CC0 /
  CC-BY atmospheres, Beatrice's own recordings (board on concrete, asphalt, wood; pop, scrape,
  grind, powerslide; steps on snow, gravel, floorboards). Every file gets a line in
  `assets/CREDITS.md`. Never Sonniss, Pixabay or BBC files in the repo. Replaces `sounds.rs`'s
  `assets/private` skate cues so public builds aren't silent.
* [ ] **S4 Everything makes a noise (CPU first).** Emitters on world things: lamps and
  transformers hum, doors creak and latch, trees rustle with the shared wind, water laps, birds by
  day, insects at dusk. New sounds in `house_plan::synth` (deterministic, tested); a voice budget
  so the nearest and loudest win. Files: `synth.rs`, `voice.rs`, `mixer.rs`, `sounds.rs`.
* [ ] **S5 GPU sound synthesis.** A compute pass makes each frame's block for thousands of quiet
  sources (leaves, hum, surf, insects), mixed on the GPU, read back once; footsteps and the board
  stay on the CPU. Reports GPU ms. After S4, G8a.
* [ ] **S6 GPU sound rays.** Echoes, reverb tails, walls muffling and sound round corners, traced
  over the G8a simple world (replaces `echoes.rs`'s 32 CPU rays). After G8a, S2.
* [ ] **S7 Rhythm without a song.** A shared pulse that light flicker, gusts, footsteps and the
  house's voice drift in and out of (VISION: a music video without the music). After S4.

## PLAYER

* [x] **P1 Knock.** A button that knocks on what you face; hollow or solid from W5.
* [ ] **P2 Light switches.** Switch by the door of each room; the house can turn one off.

## UI

* [-] **U1 House picker.** *Superseded 2026-11-16: the house maps go (M9); houses are entered in
  Milwaukee (M5).* Group the house maps by house, then life (as built / remodeled /
  abandoned), with year.

## CAMERA / VEHICLE

* [ ] **C1 Indoor camera.** Pull in under ceilings so a hallway reads as a hallway.
