<!-- archived from Ironclad; 3 line(s) naming retail games / reverse-engineering sources removed -->
# 2026-11-17 Custom car (kitbash) handover

> **Continued in `2026-11-18-custom-car-skin.md`** (state as of 2026-11-18: v12 in the game, v13 preview, and the
> decision to trace a clean skin). Read this file for the donors and steps v2..v10, then that one.

Beatrice's own car for Ironclad, built by cutting and pasting reference models in plain Python (no Blender).
never ship (see Licensing). For a public release the car must be rebuilt as an original model, using this one as
the design reference.

## Where things are

| what | where |
|---|---|
| game files (loaded by the game) | `assets/private/custom_car/game/ironclad_custom.glb`, `ironclad_custom_wheel.glb` |
| previous body (before the failed skin test) | `assets/private/custom_car/backup/ironclad_custom_before_skin.glb` (same as the current game file) |
| build scripts | `assets/private/custom_car/kitbash/` |
| reference models | `assets/private/custom_car/refs/` |
| game hook | `crates/skate_app/src/cars.rs`: `CUSTOM_BODY`, `CUSTOM_WHEEL` and the `"Charger R/T" if exists(...)` arm of `model_for` |
| old Blender attempt (abandoned) | `assets/private/custom_car/blender/`, `work/`, `out/` |


## Rebuild in one step

```
cd assets/private/custom_car/kitbash
python make_car.py ../out_new          # CARKIT_REFS defaults to ../refs
```

This writes `../out_new/game/*.glb` and a preview `../out_new/game_check.png`. Copy the two `.glb` files to
`custom_car/game/`. A fresh rebuild reproduces the current game file byte for byte. It needs numpy, scipy and Pillow,
and takes a few minutes.

## The design, step by step (each is one of Beatrice's decisions)

1. **Base** (`build_v2.py`): '72 Charger SE body behind the cowl; '70 Mach 1 front clip; '71 Javelin AMX nose and
   hood; Ford Falcon fastback roof (her first brief: a fastback "hatch glass" roof on a Charger, Javelin grille,
   Mach 1 fenders). Front clip shortened and the fender top dropped into the nose (her paint edit #1).
2. **v3**: 35 cm out of the middle (shorter wheelbase, about 2.57 m). Windshield stood up from 25 to 32 degrees.
3. **v4**: door 18 cm longer at the back, tail 7 cm shorter, side glass, a chrome divider on the door seam,
   and the Javelin's mirrors.
4. **v5**: quarter window with a long sloping back edge like the '69 Charger R/T's. The divider stays upright
   on the door seam, which she preferred to the R/T's.
5. **v8**: body lines from her shading sketch. Her key: **white = the peak, which is the car's widest point;
   black = the slope going in under it, in shadow; dark red = a sharp lip stepping back out at the bottom.**
   Lines: main line at 0.705 m tail to nose (2 cm out at the peak, 4 cm in), a rear-quarter scallop from the
   tail to a point at the door seam, a pressed-in lower door (0.25 to 0.42 m), and small lines behind the
   rear wheel, on the front fender shoulder and low on the nose.
6. **v9**: rear window extended back to the trunk lid; the Charger trunk lid is cut square to meet it.
7. **v11 (2026-11-18)**: the body lines re-measured from her original shading sketch (it lines up exactly with a
   side render: 345.5 px/m, rear axle x -1.354 at px 397.5, z 0.385 at py 355). Replaces v8's line table. Fixed:
   the rear spear is an even ~9 cm band that sweeps down to a point at the door seam (was a thinning wedge); the
   main line's lip slopes down from the tail (0.524) to the rear arch (0.48) and swoops up across the door
   (0.49 -> 0.57); main peak 0.686 (was 0.705); rear_low and cove 1-1.5 cm lower. She: "huge improvement".
8. **v10 (2026-11-18)**: dark wheel wells and underside (paint -> IRONCLAD_DARK, no shape change). Wells are
   found from each axle: inner wall at |y| 0.68 front / 0.60 rear, tunnel = first surface seen from the axle,
   reach 0.42 front / 0.46 rear, and the outer 3.5 cm of each arch stays paint. Chain: v5 -> v11 -> v9 -> v10 -> v12.
9. **v12 (2026-11-18)**: smooth metal shading, NO geometry change. The donor slivers scatter normals by ~25 deg
   (reflections like crumpled foil; the panels themselves sit within ~5 mm of a smooth surface). Each shell
   corner (Charger base, Mach 1 fender, Falcon roof) gets a normal from (1) a robust local linear fit of the
   surface slope over 10 cm with the body lines removed and re-added analytically (lips stay crisp), and (2)
   on the long panels, one smooth side/top height field (sigma 20x5 cm side, 16x12 cm top). Features (arch lips,
   shut lines) keep mesh normals. `game_export.py` blends `Part.N` by `Part.NW`; without them the export is
   byte-identical to before. Same triangles; ~115k vertices (was 105k). `render3.py` previews with the game's
   normals and a zebra mode (`*_z*.png`). She: shading better; rear-quarter tops, sails and fender tops
   still lumpy (the donor shape itself).

Layout in `cars.rs`: axles 1.218 / -1.354 m, half track 0.824 / 0.784, wheel = the Mach 1 5-spoke
is about 4k. Previous game bodies: `custom_car/backup/ironclad_custom_before_v11.glb`, `..._before_v12.glb`.

## What worked and what didn't

- **Worked:** cut-and-paste with exact plane clipping; rigid moves; small scales; and smooth, analytic depth
  fields pushed straight in from the side (the v8 lines, slicing the mesh along the line edges first).
- **Failed, don't repeat:**
  - Warping with measured top lines (wobbly renders).
  - Pushing along surface normals on the 3D-print meshes (crumples).
  - A sharp edge on the '72 quarter's rounded shoulder (folds).
  - **The "clean skin" test** (`skin.py`, side height field smoothed and remeshed). Beatrice: "I wouldn't
    really call that clean, and the shapes of the arches seem off". Reverted.
- **Root problem:** the Charger and Mach 1 donors are low-poly 3D-printing models (long thin triangles), so
  any surface change shows facets. The Javelin nose looks best because it came from a game-quality model.

## Working with Beatrice on this

- She designs by **painting over side and top renders** (MS Paint). Line her edit up against the render you sent
  (find the scale and offset from unchanged parts, e.g. the wheels), measure the moves in metres, then make
  them as cut and paste. Confirm your reading in one line before building when it's ambiguous.
- She prefers cut and paste over modelling, and finds Blender hard.
- Always send a preview render and put the result in the game (stage the game `.glb` first and commit with the
  mtime guard). Keep a backup of the previous version when trying something risky.

## Next: improve it piece by piece (Beatrice's plan)

Work one piece at a time, in this order, finishing each (preview, her OK, into the game) before the next:

| piece | what it is now | known issues |
|---|---|---|
| **Body** (shell: roof, pillars, sills, rear quarters) | '72 Charger lower body + Falcon fastback roof; body lines per her sketch (v11); dark wells/underside (v10) | finalizing (2026-11-18): smooth shading done (v12); next: clean rear-quarter tops and sails, front-line curves from her sketch (fender line arcs, nose line widens forward, rocker line turns up into the front arch) |
| **Fenders** (front fenders, both wheel arches) | '70 Mach 1 front clip (dropped and shortened) + Charger rear arches | the Mach 1 clip is about 5 cm wider than the door at the bottom (step at the cowl); arch shapes; the body lines end in the arches |
| **Doors** | Charger doors (lengthened 18 cm), Falcon window frame, our side glass and divider, Javelin mirrors | the door handle and shut lines are soft; the pasted door strip shows faint seams |
| **Hood** | Javelin AMX hood, tilted 2.4 deg | small gap at the windshield base |
| **Trunk** | Charger deck lid, cut square at the new rear window | flat, faceted |
| **Bumpers** | Javelin front bumper (chrome) + Charger rear bumper | the rear is the '72 original (her early wish: a straighter, more modern rear bumper) |
| **Grille** | Javelin AMX grille, headlights and marker lamps | fine; it's the best-quality part (a game model) |

For each piece: render it alone from the side, top and front plus in place on the car; ask what bothers her
or get a paint-over; then improve that piece only. Prefer cut and paste from a better donor, or a clean
replacement of just that panel, over warping the whole car. Each piece should end with clean edges where it
meets its neighbours: put real shut lines at those joins.

## Making it look like a real car (longer term)

Options offered (she hasn't chosen yet):
1. Commission a 3D artist to model it cleanly from this reference plus blueprints (the result is shippable).
2. She models it in Blender with step-by-step guidance; export the kitbash and side/top/front blueprints as
   reference.
3. Start from one clean, game-quality, shippable-licence model of a similar car and make small edits.

Cheap wins regardless: black wheel-well liners, a dark underside, see-through tinted glass, and chrome trim.

## Licensing

- '72 Charger SE, '70 Mach 1, Falcon: CC-BY 4.0 (credit needed).
- '69 Charger R/T: CC-BY-NC-SA (reference only).
- Javelin: unknown source, probably a game rip.

All stay in `assets/private` (git-ignored). Never commit or ship them.
