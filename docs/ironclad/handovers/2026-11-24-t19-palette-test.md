# T19 — Palette test harness (handover, 2026-11-24)

Card: the `pl` / `lot` / `blk` reader in `city_layout` (CONTRACTS.md §1), gray boxes for any
category with no generator, a count of gray boxes per category in the play log. In: a layout.
Out: generated world + gray boxes.

## Status: code done, not ticked

The pure-Rust half passes its tests in the sandbox. The Bevy half waits for the owner's
`PLAY.bat` build (Bevy cannot compile here), then the template comparison. Per CONTRACTS §5:
**budget line not built yet** (see below).

## What was made

* **`crates/city_layout/src/layout.rs` (new, T19's):** the feature types `Placement` (`pl`),
  `Lot`, `Block` (`blk`) with their JSON parse (`Placement::from_json`, `Lot::from_json`,
  `Block::from_json`) and the apply side of CONTRACTS §1: `Palette` (which categories a generator
  exists for; `generator_for` walks up the dotted name to the nearest registered ancestor, most
  specific wins), `build` (per placement: `Built::Generated(generator)` or
  `Built::Gray(GrayBox)`), `gray_counts` (per category, for the play log). Defaults per the
  contract: `sz` a 1 m cube, `yaw` 0 (east), no `z` = on the ground, no `seed` = a hash of the
  spot (`seed_of`); `parent()` for the dotted names. All `src: spec`, every number a
  PLACEHOLDER starting guess.
* **`crates/city_layout/src/lib.rs` (only the new feature types, as T19 owns):** `pub mod
  layout`; `City.placements` / `City.lots` / `City.blocks`; the reader arms in `add_feature`
  (`pl` carries its spot in `at`, so it bypasses the `p`-based quick reject; lots/blocks are kept
  whole when their centre is inside, the buildings' rule); the writer arms in `feature_lines`
  (`shared_keys` emits `id` / `in` / `seed` / `src` only when set); `crop_and_centre` moves them
  with the region. Format stays `1`.
* **`crates/skate_app/src/gray_boxes.rs` (new, T19's):** the Bevy half. On a city-map load it
  draws one gray box per placement with no generator (shared 1 m cube mesh, scaled and turned by
  the placement's `sz` / `yaw`, base centred on `at`, dropped onto `City::ground` when the layout
  gave no `z`; a `Name` carries the category), and writes one line per map into `play_log.txt`
  (and `info!`): *gray boxes (no generator yet): `<category> <n>`, ...*. It runs only when the
  loaded city has placements — today's OSM maps have none, so it adds nothing there. The boxes
  are `ParkPart`s: the map switch clears them; the mesh is built once per map load, never in a
  played frame.
* **`crates/skate_app/src/plugins.rs` (shared-file edit, the convention's two lines):**
  `#[path = "gray_boxes.rs"] pub(crate) mod gray_boxes;` and one
  `app.add_plugins(crate::gray_boxes::plugin);` in the world group after `interiors`.

## Tests (run here: all green)

`cargo test -p city_layout`: 24 passed, 0 failed — the 3 new ones:

* `palette_layout_round_trips_and_spawns`: a hand-written layout with one `pl` for **every
  top-level category** of CONTRACTS §2 (`terrain` through `sound`), plus a `lot` (in a `blk`,
  with `front`, year) and a `house` placement carrying `yaw` / `sz` / `v` / `prm` / `id` / `in` /
  `seed`, saved to a folder, read back whole (`read_all` and `load`): identical to the cm, all
  keys intact; then `layout::build` spawns a gray box per placement and `gray_counts` shows one
  per category;
* `the_palette_walks_up_to_the_nearest_generator`: `building` claims `building.house.detached`,
  `prop.street` claims `prop.street.lamp` but not `prop.yard.gate`; the gray counts only have the
  unclaimed categories;
* `defaults_come_from_the_spot`: 1 m cube, ground drop, `yaw` 0; the seed defaults to the spot's
  hash (same spot → same seed, a different spot → a different one); `c` missing → dropped.

`cargo test -p skate_math`: 4 passed.

## Blocker (not mine, standing gate): skate_sim's car tests fail on this working copy

`cargo test -p skate_sim`: 210 passed, **3 failed**, all in `car.rs` — a file owned by card T9,
which I did not touch (and `skate_sim` does not depend on `city_layout`, so my change cannot
reach these):

* `car::tests::a_reference_launch_lifts_the_front_wheels_then_sets_them_down` (assert at
  `car.rs:3845`)
* `car::tests::braking_hard_in_a_fast_bend_doesnt_swap_ends` (`car.rs:3812`)
* `car::tests::full_throttle_launch_spins_the_drawn_wheels_without_touching_the_drive`
  (`car.rs:3661`)

They fail deterministically (re-ran). Whoever holds T9's `car.rs` (or the lead) should run them
on their copy: either their in-flight edit is mid-way, or their copy is newer than this one's.

## Anything unverified in Bevy (the owner's `PLAY.bat`)

* The whole Bevy half has not compiled here. Every call is API the game already builds with —
  `StandardMaterial` with a plain `base_color` (as `kit::CityLook.ink`), `Quat::from_rotation_y`
  (as `city_draw::boxy`), `Mesh3d` / `MeshMaterial3d` / `Transform` with `scale`, `Builder` +
  `mesh()` from `ironclad_city::kit`, `ParkPart`, `crate::maps::current_city` — except two core
  calls with no in-repo precedent I could find: **`Name::new`** and **`bevy::log::info!`**. If
  the build rejects one of those, the fix is local to `gray_boxes.rs`.
* The yaw convention is checked against `vegetation_view` (sim yaw CCW about +z →
  `from_rotation_y(-yaw)` in Bevy).

## Template comparison

T19's is "a private reference layout, by eye": it needs the owner (a layout under
`assets/private/maps/`, a `PLAY.bat` run, the boxes against the reference's own stand-ins). Not
done here; the card stays unticked until it is.

## Known gaps for the next cards

* **The tile cache drops the new features** (`city_layout/src/tiles.rs`, owned by T18): a region
  loaded through `tiles.bin` reads only roads / buildings / areas / lines / points, so a city
  with placements loses them from the cache path (the JSON-lines path is complete, and T19's
  tests use it). T18: add the three lists to `Bin` / `blob` / `parse` (placements are points,
  lots and blocks are buildings' rule — whole in their centroid's tile).
* **Gray boxes are not solid** (no `to_world` arm): a placement's box is drawn and counted only.
  Collision comes with the first real generators, or a small `to_world` arm if the owner wants
  the boxes to skate on.
* **`osm2city` never emits `pl` yet**; a generator-claiming card (T4, T7, T8, ...) registers its
  category in the `layout::Palette` resource and the boxes for it stop.
* **In-world labels**: the category label lives in the entity's `Name` and the play-log line; no
  3d text yet. If the owner wants readable labels above the boxes on the PLAY.bat run, that is a
  small follow-up in this file.
