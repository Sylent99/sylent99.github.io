<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# 2026-11-18 (night) Custom car: the clean-skin tracer, first raw skin

Follows `2026-11-18-custom-car-skin.md`. **Nothing here is in the game.** The game still has v12; the v13 preview
is unchanged. This session built the general skin tracer and traced car #1's raw skin (no body lines yet).

## Files

| what | where |
|---|---|
| tracer module (general, no car coordinates) | `assets/private/custom_car/kitbash/skintrace.py` |
| car #1 runner (its numbers in `SPEC`, to become recipe #1) | `assets/private/custom_car/kitbash/make_skin.py` (`CARKIT_REFS=../refs python -I make_skin.py <out>`) |
| raw-skin preview | `assets/private/custom_car/preview_skin/` (`ironclad_custom.glb`, wheel, `raw_skin_preview.png`) |

## How the tracer works (skintrace.py)

1. Sections every 1.25 cm, rays every 0.25 deg from (y 0, z `zc`); farthest hit = radius + material + donor tag.
2. Landmarks from the master: wheel arches (centre + edge per 5 deg), floor height, rocker corners. The ray angle
   is **warped per station so the rocker corner is one row along the whole car** (fixed the flaps where the body
   bottom rises behind/ahead of the arches).
3. Fairing: robust Whittaker along x, then around the section, then x again. Stiffness depends on donor quality
   (`print_donors` stiff, game models ~200x softer, so the Falcon pillars and Javelin keep their shape). Arch
   openings and donor panel gaps are masked and inpainted; past the rocker corner the floor plane stands in as
   data. End sections are pinned to the kept donors exactly.
4. Mesh in the (x, angle) plane, exact iso-line cuts (crack-free, cut points within 0.9 mm snap to the vertex so
   check_gaps' 0.5 mm weld can't merge distinct vertices): rocker crease, glass outlines, arches, shut lines.
5. 3D: paint and glass are separate faired surfaces; along each glass outline a dark reveal joins them. Shut
   lines are 3.5 mm V grooves, 1 cm deep. Wells: tunnel straight in to the inner wall + ear-clipped wall.
6. Normals per corner from the analytic surface (at the vertex, on the face's side of any crease).
7. Kept donors welded on: Charger tail (x < -2.25) and the **Javelin grille face only (x > 1.83)**. Beatrice:
   the Javelin's fender sides belong to the fender, so the skin runs forward to 1.83.

## State of the raw skin (her review pending)

- Zebra: long, continuous stripes (v13 was broken foil). Still some slow waviness on the flat sides.
- check_gaps: **zero open edges on the skin, both welds and the tail**. Left: 1324 open edges, all inside the kept
  Javelin grille face (grille, bezels, emblem, bumper frame: open sheets in that game model). Next: solidify
  those detail sheets (give each a 2 mm back face) or cap behind the grille.
  just fewer stations and rows (to do).
- Known faults to fix next: crumpled paint at the cowl / windshield base (soft Javelin-hood stiffness follows the
  cowl vent), small horns at the windshield's top corners, a sawtooth on the door's rear shut line, a small bump
  at the top of the rear quarter near the tail, a slight lip at the nose bottom corners.

## Next (her order)

1. Fix the faults above, solidify the grille details, preview again.
2. Her v13 lines and flares on the skin: line edges as extra iso-line cuts (`spec["extra_cuts"]`), the depth
   field pushed along y in `build3d(displace=...)`, normals from the displaced surface.
3. Recipe #1 (`recipe_car1.json` + `build_car.py`): master steps, `SPEC`, line table as templates anchored to
   landmarks (door seams, axles, belt), flares, shut lines, budget.
4. Photo-to-donor (TRELLIS.2) test on a car we already have: needs her GPU answer.
