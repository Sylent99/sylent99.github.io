<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# The template: open-world sandbox systems, slot by slot (skeleton, 2026-11-23)

What a big open-world sandbox is made of, as **empty slots** to fill from the reference game, next to
where Ironclad stands. One slot = one **T** card in `docs/TASKS.md`. Read `docs/design/CONTRACTS.md`
first (layout format, palette, budgets, file owners).

## Rules for filling a slot

* **Never from memory.** Claude's knowledge ends mid-2026, before the reference game came out. A
  slot is filled only from:
  * `src: names`: Beatrice's PercyStar name exports (object / model / archive entry names);
  * `src: data`: tuning and config files in the data archive, read in place;
  * `src: imports`: what the exe links against;
  * `src: play`: Beatrice's own play and observation (date it).
  * Anything else: `unknown`. An empty slot is better than a guessed one.
* **Behaviour and numbers only.** Write *what it does* and *how big / how many / how fast*, in our
  words. Raw name lists, layouts and file contents stay in `assets/private/template/` (git-ignored)
  and are never pasted here (CLAUDE.md hard rule 1).
* **Categories, not places.** Observations are general ("arterials get a stop bar about N m back
  from the crosswalk"), never per location.
* **Ironclad status:** `have` (works and believable), `partial` (exists, not to the template's
  level), `missing`.

Each slot below has the same parts: **Questions** (what to find out), **Reference** (filled, sourced
facts), **Ironclad** (status and where the code is).

---

## World: the ground plan

### T1 Roads and junctions
* Questions: road classes and their widths, lane counts, shoulders; junction shapes (corner radii by
  class, splitter islands, turn lanes, slip lanes, roundabouts); how divided roads meet; how roads
  sit on slopes; bridges and ramps.
* Reference: _(empty)_
* Ironclad: **partial.** `city_layout::streets` (hull junctions, trimmed pieces, kerbs, sidewalks,
  ground pulled to roads). Known faults: hull spills, no curb returns, mouth run-away at Y-junctions,
  stacked divided-road junctions, self-crossing sidewalks, steps at mouths (handover 2026-11-23).

### T2 Markings and road signs
* Questions: which markings by road and junction type, stop-bar and crosswalk set-backs, worn paint,
  arrows and text; sign kinds, heights, spacing.
* Reference: _(empty)_
* Ironclad: **partial.** Centre, lane and edge lines, crosswalks (`streets::markings`,
  `crosswalks`); stop signs and signals as points (`life`). No arrows, stop bars, wear or sign kinds.

### T3 Lots and blocks
* Questions: lot sizes and frontages by district, setbacks, driveways, alleys, fences between lots,
  corner lots, what fills an empty lot.
* Reference: _(empty)_
* Ironclad: **missing** for OSM cities (buildings stand on no lot). The old procedural city had
  blocks and lots (`skate_sim::world`).

### T4 Houses (exteriors)
* Questions: house types and how often each appears, footprint sizes, storeys, roof kinds, wall
  finishes, porches, garages; how variety is made (part kits, colours, mirroring); how many unique
  models vs variants.
* Reference: _(empty)_
* Ironclad: **partial.** `city_layout::dress` (use, year, style, roofs, finishes, openings) and
  `house_plan` (measured plans, LOD levels).

### T5 Interiors
* Questions: which buildings can be entered, how interiors are built (authored, kitted, generated),
  room kinds, furniture density, how doors and windows connect inside to out, interior streaming.
* Reference: _(empty)_
* Ironclad: **partial.** Generated house interiors (`skate_sim::interior`, BSP rooms); measured plans
  for hero houses. Commercial and civic interiors missing.

### T6 Commercial and civic buildings
* Questions: kinds (shops, offices, gas, civic), storefront kits, signage, height by district,
  roof clutter (HVAC, tanks), loading docks, parking.
* Reference: _(empty)_
* Ironclad: **partial.** Shopfronts on ground floors, flat roofs with parapets (`dress`). No kits,
  signs or roof clutter.

### T7 Street furniture
* Questions: the full kit list (lamps, poles, wires, hydrants, bins, benches, meters, mailboxes,
  bollards, newsstands, vending), density per road class and district, placement rules.
* Reference: _(empty)_
* Ironclad: **partial.** Lamps, signals, stop signs, bus stops, benches, parked cars with one shared
  space check (`city_layout::life`).

### T8 Vegetation
* Questions: species groups by district, street-tree spacing, lawns, hedges, wild ground, seasons,
  wind response, LOD (cards, impostors).
* Reference: _(empty)_
* Ironclad: **partial.** Street and park trees (`life`), cone / ball stand-ins in the simple world.

## Life: things that move

### T9 Cars (chassis, parts, materials)
* Questions: how many base vehicles, how variants are made (chassis variants, part swaps, liveries,
  dirt and damage layers), material layers (paint, flake, clearcoat, chrome, glass), handling data
  per vehicle (which fields exist).
* Reference: _(empty)_
* Ironclad: **partial.** `skate_sim::car` (raycast wheels, drivetrain, three specs), the kitbashed
  custom car, clay damage. No part kits or procedural paint.

### T10 Traffic
* Questions: density by road class and time of day, lane graph source (navmeshes? road data?),
  behaviour at junctions and lights, reaction to the player, despawn distance, vehicle mix by
  district.
* Reference: _(empty)_
* Ironclad: **missing.**

### T11 Pedestrians
* Questions: density by district and time, sidewalk and crossing behaviour, idle scenarios (benches,
  phones, smoking), reactions, how many unique looks vs component variation.
* Reference: _(empty)_
* Ironclad: **missing.**

## Engine

### T12 Geometry pipeline
* Questions: how much is drawn per frame, LOD scheme, culling, instancing, how detail is spent near
  vs far.
* Reference:
  * Shaders: about 21.5k shaders and 25.5k pipelines in total; a 144-shader sample was 128 mesh
    shaders and 16 vertex shaders, SM 6.6. `src: names` (shader archive scan, 2026-11-23).
  * Links a ray-tracing acceleration-structure builder and DirectStorage. `src: imports`.
* Ironclad: **missing** as its own pipeline (Bevy's default renderer, `house_plan::lod` levels).
  Direction agreed: GPU-driven clusters on compute, no mesh shaders (the RX 580 has none).

### T13 Lighting and time of day
* Questions: day length, sun / moon path, which lights cast shadows, how many at once, interior vs
  exterior light, light at night per district.
* Reference: _(empty)_
* Ironclad: **partial.** Sun, sky, streetlamp budget (`perf::light_budget`), headlights
  (`car_lights`). GPU_BUDGET's shadow rings are planned (G8b, G10).

### T14 Weather
* Questions: weather kinds, transitions and their lengths, wet surfaces, puddles, wind, fog.
* Reference: _(empty)_
* Ironclad: **partial.** Painted air with moods (F7, `painted_air`).

### T15 Sound
* Questions: ambience zones, emitters on world objects, occlusion and reverb, how many voices,
  radio / music.
* Reference:
  * Uses the console's audio hardware (decoder and DSP), not CPU mixing alone. `src: imports`.
* Ironclad: **partial.** S lane (`synth`, `world_voice`, echoes); GPU sound planned (S5, S6).

### T16 UI and map
* Questions: HUD elements, minimap and full map, waypoints, phone or menus, how the map is drawn
  (from the same road data?).
* Reference: _(empty)_
* Ironclad: **partial.** Pause menu, driving and skate HUDs. Map pick and pause overhaul are M8 / M10.

### T17 Configurator (settings)
* Questions: which graphics knobs the reference exposes on PC-like targets (probably none on a
  console: then this slot is Ironclad's own).
* Reference: _(empty)_
* Ironclad: **missing.** Plan: presets (Potato / Low / Medium / High) fill every knob, then free
  tuning ("Medium (customized)"), one plain settings file.

### T18 Streaming
* Questions: how the world is cut (cells, sizes), rings and distances, how fast it loads at driving
  speed, what loads first.
* Reference:
  * Loads through DirectStorage. `src: imports`.
* Ironclad: **partial.** 250 m tiles on worker threads, near / far rings, collision window (M7).

### T19 The palette test (Ironclad's own)
* Not a reference system: the harness that loads a placement list and shows gray boxes where no
  generator exists. See CONTRACTS.md, section 1.
* Ironclad: **missing.**

---

## Not in scope (sandbox only, handover decision 6)
Missions, story, cutscenes, wanted / police systems, shops and economy, online. Slots for them are
left out on purpose.

## Coverage map (fill as name lists arrive)

| Category (palette) | Reference count `src: names` | Ironclad | Card |
|---|---|---|---|
| road / junction / marking | | partial | T1, T2 |
| lot / block | | missing | T3 |
| building.house | | partial | T4 |
| room / furniture / fixture | | partial | T5 |
| building.commercial / civic | | partial | T6 |
| prop.street | | partial | T7 |
| veg | | partial | T8 |
| vehicle | | partial | T9 |
| spawn.traffic / spawn.ped | | missing | T10, T11 |
