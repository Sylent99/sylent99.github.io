# 2026-11-15: house plans, first house (the Sears Magnolia)

## What exists
- `crates/house_plan` (new, MIT, depends on `punk_json` + `skate_math` only, no Bevy): the open
  house plan format (`*.plan.json`, format 1) and a builder. A plan lists levels, masses, cuts,
  rooms, openings, stairs, chimneys, porches, wings, roofs, dormers and loose parts. It never lists
  walls: the masses are solid and room air, cuts, opening voids and stair headroom are carved out
  on a grid of every edge in the plan, so a partition is the gap between two rooms. The same
  format is the target for the procedural generator.
- `Plan::build()` gives `Built { mesh }`: triangles in buckets by palette role + collision flag
  (~97k triangles for the Magnolia; most are balusters), grade at z = 0, plan frame (cm, z up).
  `Built::collision(origin, quarter_turns)` gives placed collision triangles; `mesh.rails` are
  polylines of every balustrade top rail and stair handrail (grindable); `box_uv` gives UVs.
- `WORLD/domestic/tracts/sears-honor-bilt-1921/magnolia-2089.plan.json` and its book entry
  `docs/blueprints/plans/sears-magnolia-2089.md`.
- `WORLD/tools/plan_preview.py` draws plans per level; examples `dump` (OBJ) and `render`
  (preview images).

## Tests (cargo test -p house_plan, 9 pass in the cloud)
Catalog sizes for all 11 labelled rooms, ten rooms by the catalog's count, every room reachable
from the front door, floors and ceilings where the rooms say (ray casts), the front door lets you
in while walls and glass do not, every stair tread and landing at its height.

## Built-ins (added later the same day)
`{"part":"builtin","kind":...,"room":...,"side":...,"along":...,"width","depth","height","z"}` puts a fitted
piece against a room wall (`at` instead of `side` for free-standing ones). Kinds: `bench_seat`,
`china_case`, `bookcase`, `shelves`, `closet_rod`, `sink_counter`, `range`, `icebox`, `cabinet`, `tub`,
`toilet`, `basin`, `table`; `mantel` dresses a chimney's fireplace (tile surround, pilasters, shelf,
hearth). The Magnolia has 30-odd: inglenook seats and fireplace, den bookshelves, breakfast alcove
with china cases, kitchen sink and range, butler's sink, ice box, pantry shelves, baths, closets.
Test: every built-in is inside its room and clear of every doorway (overhead pieces excepted).
New roles: `fixture.porcelain`, `cladding.tile`, `prop.fabric`.

## In the game (added later the same day)
`skate_app/src/house_view.rs`: at start-up every `*.plan.json` under `WORLD/domestic/tracts/` is
loaded, built and listed as a map "House: <name>" (`maps::scan`). Each gets a lawn, its collision
(walls are wallride surfaces), its rails as grind rails, a spawn 5 m in front of its porch, and one
mesh per role with palette materials (scope = the plan's folder) or flat period colours.
Not compiled here (no Bevy in the sandbox); the collision part was checked against `skate_sim`.

## Not done / next
- Not drawn in the game yet. Next: an app module that spawns one mesh per bucket with
  `AmbientCgLibrary` roles (scope `domestic/tracts/sears-honor-bilt-1921`), pushes
  `collision()` into the `World`, and adds `mesh.rails` as `Rail`s; then a lot to put it on.
- Outside doors are shut but not solid (walk-through); interior doors are drawn open. Hook them to
  the interior door system.
- No furniture yet (map plan rooms to `interior.rs` furnishing).
- LOD: balusters as cutout panels past a distance.
- Palette and colour sets for the tract; a `colonial-revival` style folder.
Cloud session wrote and tested the crate; nothing here was compiled with Bevy.
