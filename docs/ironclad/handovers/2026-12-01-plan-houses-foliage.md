# Handover 2026-12-01: plan houses on the map, foliage, far woods, the V lane

Lead chat, 2026-11-30 night to 2026-12-01. Beatrice: "can the houses be like the ones I actually
designed, not just boxes?", "render distance seemingly infinite, buildings, trees and all", "every
place feels the same", "place every piece of foliage".

## What went in

* **Plan houses on lots** (`crates/ironclad_city/src/plan_houses.rs`, hooked in `buildings_view::draw`,
  `house_plan` added to `ironclad_city`'s dependencies). On near tiles every `house` lot is one of the
  plans under `WORLD/domestic` (Queen Anne, neo-deco, cedar shed house, three traced Sears, the
  Magnolia): period first (lot year vs plan year), then footprint fit (scaled 0.82–1.06 only), a
  per-lot hash for the choice and mirroring; 30 % remodeled, 3 % abandoned. Turned so the plan's
  front (y = 0) faces the nearest drivable road, set on the ground (grade ≤ 1.4 m above the low
  corner), in the lot's style siding / roof / trim. Level 2 of `house_plan::lod`: 600–2,000 tris a
  house (Magnolia 10k, weighted down). Far tiles keep the dressed boxes. Checked in the sandbox
  against a mock of the Bevy types and on real Tormouth data in Blender (232 plan houses in a 500 m
  square, porches to the street). Off switch: `PUNK_PLAN_HOUSES=0`.
* **Foliage** (`city_layout::foliage`, `ironclad_city/src/foliage_view.rs`, `maps/MancaDisc/foliage.json`,
  `tools/disc_cover.py` → `cover.bin`): see `docs/specs/foliage.md`. 8 tests pass.
* **Far woods in far tiles** (`foliage_view::far_woods`, called from `stream::build_tile` for
  `Lod::Far`): the landscape's far trees (another chat's `landscape::far_trees`; its `FAR_TREE_M`,
  `hash2`, `unit`, `tree_of` made `pub(crate)`) drawn in the streamed far ring too, so woods run from
  the near foliage to the horizon with no bare band at 0.9–2.9 km.
* **Lakes**: 7 low coastal basins removed (`disc_geology.py` rule: none over 3 km², none over
  0.5 km² under 20 m).
* **Leonida renders** (`tools/leonida_render.py`, private, `sheets/leonida/` git-ignored).
* **Docs**: `docs/design/WORLD_VISION.md`, `docs/specs/foliage.md`, TASKS.md lane V (V1–V6).

## Not verified (Bevy can't build in the sandbox)

* `plan_houses.rs`, `foliage_view.rs`, the `stream.rs` / `buildings_view.rs` / `landscape.rs` hooks:
  type-checked against stand-in types with the same signatures, never compiled against Bevy 0.19.
* Frame cost: Tormouth's core can reach ~3 M house triangles inside the 900 m near ring at level 2.
  If the worst frame suffers, `PUNK_PLAN_HOUSES=0` and `PUNK_FOLIAGE=0.5` are the first knobs;
  V4 (level 1 close, level 3 at the near ring's edge) is the real fix.
* First load after these changes: the tile cache (`tiles.bin`) is stale (features.jsonl changed) and
  rebuilds; the plans build once on the first near tile (~0.5 s).

## Next

V1 → V2 → V3 in order (the character table, the re-dating pass, plans and foliage reading it), V5 any
time (pure Rust), V4 when the frame counter says so.
