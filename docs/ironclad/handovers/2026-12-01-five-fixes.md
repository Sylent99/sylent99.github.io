# 2026-12-01 · Five fixes from Beatrice's screenshots, and roads learned from Leonida

Beatrice (after building tonight's work): "The GPS still isn't working, the roads are nonsense, the
leaves aren't even on the wood", plus the shots of stair-stepped beaches and road edges and the
drowned valley's water hanging over hills. Then: "can you learn the roads from the minecraft leonida
map ... let's fix all of these". Nothing built yet: **build and look** (`cargo run --release -p
skate_app`), Pause = screenshot.

## What was wrong, and what changed

1. **GPS blank.** `clean_lod::convert` swaps every map mesh's material for its lit paper material,
   the GPS map's included; the GPS layer has no light, so the map drew black on black. New marker
   `dashboard::GpsMesh` on both GPS spawns; `clean_lod` skips it. Lakes and reservoirs now show as
   water on the GPS too.
2. **Leaves off the wood.** Trunks stopped short of the crowns on the taller trees (up to 0.8 m
   gap), and crowns leaned off their trunks. Every trunk now runs into the middle of its crown
   (`foliage_view::plant`, `vegetation_view::tree`), no lean on crowns, side blobs kept closer. The
   crown shape (`draw::blob`) is rounder: a shoulder ring and a waist ring instead of a diamond
   balanced on its tip (24 triangles instead of 12; also used by boulders and bushes).
3. **Stair-stepped edges.** The ground was coloured and given its material (grass / sand / rock) one
   4.6 m cell at a time. `ground_view::draw` now colours per corner (`kit::Builder::tri_norms_cols`,
   new) so colours blend, and picks sand / rock per triangle, splitting each cell along the diagonal
   that follows the shore: smooth or 45-degree edges instead of stairs.
4. **The valley's water over the hills.** The reservoir was every cell under 139.03 m inside its
   outline, so it ran past the dam and hung over the 11-30 m gorge below. `tools/disc_drowned.py`
   now stops water at the dam (`DAM_C`, `DAM_R`, from the Blender model) and keeps only water joined
   to the lake; rerun (152 strips, 0.22 km2). Backups `features.*.pre_damcut.jsonl`.
5. **Roads in cuts and terraces.** `streets::pull_ground_to_roads` flattened the ground fully for
   12 m either side of every road (fading over 70 m): on a hillside, a 12 m shelf and a cliff each
   side (the beige bands and dark rock walls). Now flat only across the shoulder / sidewalk (2 m
   country, 5 m town), then a 1:3 bank sized by the height difference (`streets::bank_weight`).
   Test `the_ground_meets_the_road` rewritten for it.
6. **Roads "nonsense" in town.** The disc's networks were laid in layers and 484 at-grade crossings
   had no shared point, so the game made no junction (one street drawn over the other), and the
   regional roads cut across town grids diagonally. New `tools/disc_node_roads.py`: drops a street
   lying on another, a shared point at every crossing, loose ends joined to the street they almost
   reach, and **through roads in town routed along the town's own streets** (when at most 1.45x as
   long; those streets take the main road's class at most 2 m wider than they were). Run on the disc
   (5 rounds to settle; backup `features.pre_node.jsonl`), then `disc_landfill.py` and
   `disc_cover.py`. 238 km of street after (some duplicates gone).

## Learned from the Leonida map (numbers only)

New `tools/leonida_roads.py` → `sheets/leonida_roads.json`, 362 land tiles. The map is Arnis-built
(real map data turned into blocks), roads laid as a speckle of gray_concrete_powder / cyan_terracotta.
* Roads are ~15% of built-up land; width median 7.4 m, quartiles 5 / 11 m, 1 in 10 over 16 m.
* 90% of road is at 12.5% grade or less (Minecraft steps: under ~6% reads as 0); on 20-35% hillsides
  the median road takes **none** of the slope (it runs along the contour), p75 takes 40% of it.
* The disc's generator already holds streets to 11% (`disc_streets.py` `SLOPE_MOST`), in line.

## Checks
* `cargo test -p city_layout --lib`: 45 passed.
* `disc_node_roads.py` settles (a 6th round changes nothing); before/after renders by eye.
* Blender: the valley from above, water stops at the dam.

## Unverified (Bevy can't build here)
* `GpsMesh` as a component and the extra `Without<>` in `clean_lod::convert`'s query.
* `ground_view` per-corner colours: the tint arrays and the diagonal choice (parse-checked only).
* `draw::blob` normals and winding (`tri_col` winds to the normal it is given).
* The game's dam is still the gray placeholder box on the old straight line; the water now ends on
  the Blender model's arc, so a strip of dry gorge shows between them until the model goes in.
