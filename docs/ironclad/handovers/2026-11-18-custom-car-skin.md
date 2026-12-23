<!-- archived from Ironclad; 2 line(s) naming retail games / reverse-engineering sources removed -->
# 2026-11-18 Custom car: from kitbash to a clean skin

Follows `2026-11-17-custom-car.md` (read that first for the donors, licences and steps v2..v10). This session
(night of 11-17/18) finished the body lines, tried to make the kitbash read as smooth metal and to close its
seams, and ended with Beatrice choosing to **trace a clean skin** over the kitbash. Next chat: build that skin.

## State

| what | where | status |
|---|---|---|
| **in the game** | `custom_car/game/ironclad_custom.glb` | **v12**: v11 lines + v10 dark wells + first smooth-shading pass. Built by the *previous* `make_car.py` chain (v5 -> v11 -> v9 -> v10 -> v12 with the panel-field stage) |
| **preview, not in the game** | `custom_car/preview_v13/ironclad_custom.glb`, `v13_preview.png` | **v13**: front lines re-measured, arch flares, smoothing from 14 directions. Beatrice: "No, wait" (until seams are done) |
| `kitbash/make_car.py` | | now builds the v13 preview: v5 -> v13 -> v9 -> v10 -> v12(lines=V13.LINES, depth=V13.depth). It no longer reproduces the game file byte for byte (v12 changed: the panel stage became the 14-direction stage) |
| backups | `custom_car/backup/ironclad_custom_before_v11.glb`, `_before_v12.glb` | |
| her body-line sketch | `custom_car/refs/sketch_body_lines.png` | the master for every body line (see below) |


## What was learned (keep)

- **The sketch is the master for lines.** `refs/sketch_body_lines.png` lines up exactly with a side ortho render:
  345.5 px/m, rear axle x -1.354 at px 397.5, z 0.385 at py 355 (`kitbash/sketch_overlay.py` blends any build over
  it). Lines were measured from it column by column (white = peak, black = slope in, dark red = lip). Tables:
  `build_v11.py` (rear) and `build_v13.py` (front). Her notes: "the curves and lines **where they lead** are
  important": the rear spear sweeps down and lands on the belt crease at the door seam; the fender line starts at
  the door's front seam, arcs (highest over the wheel) and dies before the headlight; the nose line widens as it
  climbs; the rocker line turns up into the front arch; **the tops of the arches protrude** (flares; the dark
  stroke at the front arch is the shadow under the flare).
- **Arches aren't circles about the axles.** Fitted centres: front x 1.232 z 0.203, edge r 0.412..0.449; rear
  x -1.361 z 0.256, edge r 0.339..0.427 (measured per 5 deg in `build_v13.measure_arches`).
- **Why the kitbash can't look like metal:** the panels sit within ~5 mm of a smooth surface, but the 3D-print
  donors are sliver triangles whose normals scatter ~25 deg (zebra check: `render3.py`, `*_z*` images). v12 fixes
  shading only (no geometry change): robust local fits, then 14 directional height fields (body lines taken out
  and added back analytically, so lips stay crisp). Better, not clean: the rear-quarter tops, sails and fender
  tops stay lumpy because the shape itself is.
- **Why the seams can't just be welded:** `kitbash/check_gaps.py` found ~200 m of open edges. Half were
  cracks/T-junctions from slicing (`build_v14.zip_cracks` closes them exactly). The rest are **steps**: pasted
  donors end on the same cut plane with different sections (Mach 1 clip up to 5 cm wider than the Charger door;
  door strips at x -0.70/-0.64/-0.46/-0.35; cowl x 0.50; nose x 1.67). Pulling them together (`weld_seams`)
  closes them but creases the panels. Beatrice: "so many green seams still. We need each part to have none" and
  "all body pieces should line up, with minimal panel gap".
- **Line slicing costs triangles**: every polyline point is a slicing plane; v13 simplified polylines to the
  fewest points within 2 mm of the sketch. Flares split edges by chord error (`CHORD` 2 mm), not a grid.

## The bigger goal: a fleet of ~200 cars and trucks

Beatrice (2026-11-18): the game will have around 200 cars and trucks, so they can't all be designed by hand like
this one (Javelin grille, Mach 1/GTO-style fenders, '72 Charger body, Mercury Cyclone-style roof, '68 Charger-style
rear side windows, her body lines and the chopped proportions took real effort). The method is in the
`kitbash-car-builder` skill ("Scaling to a fleet"): a component library cut once per donor at standard landmarks,
20-30 platforms, one small recipe per vehicle, line templates anchored to landmarks, `build_car.py recipe.json`
doing all the geometry and checks, batch review on contact sheets, fixed per-LOD triangle budgets, no real
brands. **This car is recipe #1**: build the skin tracer as a general module driven by parameters (never this
car's coordinates), then express this car as the first recipe, which must reproduce it.

**Design language:** `docs/design/CAR_STYLE.md` records car #1's proportions, donor signatures, line anatomy,
where each line leads, flares and finish. Body lines are what make mixed donors blend into one coherent car
(Beatrice: "unbelievable all of the proportioning and stylistic choices I had to make, so everything would be
coherent and tasteful"), so line templates are a core tool, not decoration. Judge every preview against it.

**Donors from photos (her call, 2026-11-18: "we'll need to implement image to 3D").** Uploading a 3D model of every
reference car doesn't scale. Plan (details in the `kitbash-car-builder` skill, "Donors from photos"): TRELLIS.2
(Microsoft, MIT licence, so outputs may ship) turns a photo into a rough mesh -> normalise to real length and
wheelbase -> mirror-average -> silhouette check -> library donor tagged `ai-from-photo` -> the clean-skin tracer
makes the real geometry. Needs a big NVIDIA GPU (about 24 GB VRAM for high res) or a paid cloud endpoint: ask her
GPU first. Not Hunyuan3D for shipped assets (licence). First test: one car she already has a donor for, so the
photo route can be compared against it.

## Next: the clean skin (her choice)

Goal: one watertight body skin traced over the kitbash, with even 3-4 mm panel gaps, that reads as metal, and a
method that works for **any** kitbashed car ("GTA style: mix the best components of each, high quality,
realistically designed").

1. **Shape master** = v5 -> v9 parts (no lines, no flares): `pickle` of `V9.build_v9(v5)`; paint + glass parts,
   no mirrors, chrome, lamps, dark, wheels.
2. **Sections**: stations every ~2.5 cm from x -2.25 (tail panel kept as donor behind it) to 1.66 (Javelin nose
   kept in front). Slice the master with the plane x = const (2D segments with material), cast rays in the plane
   from (y 0, z ~0.55) over alpha -25..205 deg; outermost hit = r(x, alpha) and material (paint/glass).
3. **Fair**: inpaint holes (arches, misses), median then Gaussian per material (long along x ~4-6 cm, short
   along alpha ~0.5 deg) so the belt crease between glass and body stays a crease.
4. **Mesh with edge loops on features**: rows at fixed feature curves (line edges from the v13 table, belt, window
   edges, rocker bottom) plus regular rows between, the same count at every station; quads -> triangles.
5. **Exact cuts by iso-lines** (crack-free: the cut point on a shared edge depends only on its two ends): arches
   from the measured edges, glass/paint from the glass parts' boundary loops projected to (x, alpha), shut lines
   as narrow grooves (3-4 mm, ~1 cm deep, dark-ish) along door, hood and deck-lid outlines.
6. **Apply** v13 lines and flares as before (push |y| by `V13.depth`), on vertices that now lie on exact rows.
7. **Wells and floor** generated from the skin's own arch and rocker edges (watertight by construction); weld the
   kept donors (nose/hood front, tail panel) to the end sections with `build_v14.zip_cracks` after snapping.
8. Checks: `check_gaps.py` must show **zero** open edges on paint/dark/glass; zebra (`render3.py`) shows long,
   even stripes; `sketch_overlay.py` lines on her sketch; arches via `arch_views.py`; triangle count (aim well
9. Preview to Beatrice; nothing into the game without her OK (back up first, mtime guard).

Previous attempt to avoid repeating: `skin.py` (side-only height field, remeshed; "not clean, arches off"). The
differences now: the whole shell, arches cut from measured edges, features as exact edge loops, and the lines and
flares applied analytically after.
