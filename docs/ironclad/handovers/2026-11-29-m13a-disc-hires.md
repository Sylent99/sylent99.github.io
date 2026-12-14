# M13a — the disc's ground truth (lead, 2026-11-29)

Card: **M13a** on `docs/TASKS.md`. Question behind it: the disc looked good from 20 km and like
squares from 200 m. This session found out why, fixed the field half, and started the engine half.

## What was actually wrong

One number explains both complaints: **every field the disc carries was a 1024 square over 19 km =
18.55 m per cell**, and `tools/blender/disc_map.py` sampled it **bilinearly**.

* Bilinear sampling is C0 — the derivative jumps at every cell line, so shaded ground shows the
  lattice as creases and plateaus. That is the "made of squares" look.
* The coast was `bilinear(mask) > 0.5`: the 0.5 contour of an interpolated binary grid, which is the
  mask's own 18.55 m staircase, axis-aligned almost everywhere.
* Land met water at exactly the same height, so the shoreline was two coincident surfaces — a knife
  edge that antialiases badly in any renderer and z-fights in a game.

## What was built

| file | what |
|---|---|
| `tools/disc_hires.py` (new) | the same disc at **4096 (4.64 m)**: coast as a signed distance field, heights cubic, the shore sunk 2.2 m under the sea plane, sub-cell filigree, strata + wind fluting on cliff coasts, farmland by rule |
| `tools/blender/disc_map_hires.py` (new) | the disc in Blender from those fields: polar mesh, `Land`/`Water`/`Rock` groups, planar UV, one flat sea polygon, optional rock slabs. Replaces nothing — `disc_map.py` is untouched |
| `tools/blender/render_hires.py` (new) | headless Cycles check: top-down, three-quarter, shore, close-up |
| `crates/ironclad_city/src/kit.rs` | `Builder::tri_norms` — a triangle whose corners each carry their own normal |
| `crates/ironclad_city/src/ground_view.rs` | terrain grid drawn with one normal per corner, from the heightfield's own slope |

## Measured

* **Coastline grid alignment: 0.99 → 0.08** (`disc_hires.py` prints it; 1.0 = every shoreline
  segment follows a cell edge). This is the number the card is judged on.
* Fields at 4.64 m cubic; land unchanged at 197 km² (her drawing decides the shape, not this pass).
* Farmland 45 km² = 21% of land, in districts, with per-region field bearings and warped boundaries
  (`sheets/disc_surface_fields.png`).
* Blender: 1.33M verts / 1.33M faces at `MANCA_RINGS=700 MANCA_AROUND=1900`; full density
  (1300 × 3800, 4.9M verts) builds and renders 4 views in ~4 min headless.
* Engine: `cargo check -p ironclad_city` clean; the release example builds in 16 s and
  `view_city maps/Manca` flies (21,178 roads, 5,413 buildings, RX 580, Vulkan).

## Verified vs not

* Verified: every number above; the coast's smoothness in the Cycles renders; the farmland rule in
  `sheets/disc_surface_fields.png`; the engine change compiles, builds and draws without panicking.
* **Not verified: how the new ground normals look.** No screenshot path from here — this needs
  Beatrice's eyes, on either `view_city` or `PLAY.bat`.
* **Not fixed: the painted surface is still the old coast.** `sheets/disc_surface_4096.png` was
  painted against the 1024 mask, so the map render shows right-angle lakes and landuse rectangles
  sitting in open water. That is M13a(b) and it is the loudest remaining artefact at map scale.
* **Not working: the rock strata.** `MANCA_ROCKS=n` builds slabs, but placement puts them in the
  shallows and too large; they read as plates, not cliffs. Off by default. M13a(d).

## Reference numbers worth keeping

* Leonida, from her own extraction (`research/private/cities/leonida/terrain.json`, 2304 × 2624 at
  **8.00 m**): bounding box 386.9 km² = **149.4 sq mi**; land above sea in the extracted layer
  60.6 km² = 23.4 sq mi, but 54% of the grid is the −302 m sentinel, so treat that as a floor.
* The disc: 283.5 km² = **109.5 sq mi** total, 197 km² = **76 sq mi** of land. To make land 100 sq
  mi, `SPAN` → 21.7 km; nothing else in the pipeline assumes 19 km except the constants.

## Next, in order

1. M13a(b): a 4096 surface pass driven by `disc_sdf.npy`, then `disc_osm.py` over it.
2. M13a(c): ground in 250 m tiles at 1–2 m near the camera — the same tiling the city streamer uses.
3. M13a(d): rock slabs, properly placed.
4. Then M13 itself (the diorama) can be judged, and one district authored by hand (M5a/T3).

## M13a(b) done the same night: the surface is painted against this coast

`tools/disc_surface_sdf.py` (new) paints the ground at 4096 from `disc_sdf.npy`,
`disc_height_hires.npy`, `disc_fields.npy`, `disc_field_tone.npy` and `disc_hedge.npy` — the same
distance field the mesh's coastline is cut from. `sheets/disc_surface_v2_4096.png`, preferred by
`disc_map_hires.py` over the old texture.

Gone, and each was visible at map scale: the **straight pale line** across the bay (Kingston's OSM
streets from `disc_osm.py`, painted on an island that is not Kingston — roads here must be
generated, card 2), the **hard-edged rectangles** in open water (the old 1024 mask), and the
**filigree** of thin wiggly lines round every wood.

That last one was worth the hunt: `arable &= ~binary_erosion(dark_wood, 5×5)` excluded a 2-pixel
*halo* rather than the woods, and `dark_wood` was read from the *old* texture, where `disc_osm` had
painted Kingston's streams and roads as thin dark lines. Two bugs and a dependency on the texture
this pass replaces. Now the geometry pass decides farmland from geography only, and
`disc_surface_sdf.py` suppresses parcels under the canopy noise it paints — the two agree.

Also removed: the separate `Sea` object. The disc's own surface covers the whole circle and its open
water is already at z = 0, so a second plane at the same height was two coincident surfaces;
it moiréd into visible arcs across the water. The 2.2 m shore dip is part of one surface now.

Numbers: farmland 75 km² (36% of land, up from 21% — the haloes were eating it), woods 49%, rock 1%,
land 211 km². Rebuild in her Blender: 17.7 s, 3.74M verts.

## M13a(d) the rock faces: built, measured, not right yet

`tools/disc_rock.py` builds a wall along every cliff coast from the live distance field, and
`disc_map_hires.py` links it in as `Rocks` (off by default; `MANCA_ROCKS=1` to look).

**It runs.** 75 km of cliff coast, 16,261 panels, 113,827 quads, faces up to 136 m, 43% of them
windward (deeper ledges). The face spans from the buried base to the point 45 m inland that gives it
its height, so its top is the ground behind it: waterline → plateau, joining the terrain.

**What was wrong and is now fixed, in order:**

1. `STEP = 2` subsampled the crossing test, so three of every four coast edges were dropped and the
   wall was a comb of standing blades. Every edge now.
2. `disc_cliff.npy` was measured on the old 1024 mask and no longer describes this coast. Replaced
   with the live measurement: straightness on the *smoothed* distance contours (the 24-95 m filigree
   is not a bay) plus a physical relief test.
3. Straightness alone is not a cliff. The first version put 43 m walls along shelves of flat grass.
   The missing test is the ground *climbing*: height sampled 45 m inland along the gradient.
   Measured on this disc, half the shoreline has under 0 m there and the straight tenth has 40-120 m.
4. Each panel carried its own random offset, height and colour, so neighbours met at nothing. These
   are now node properties and the panels weld.
5. Strata indexed by absolute height put neighbouring faces at wildly different phases; they are
   indexed by band now.

**What is still wrong:** the face renders as vertical ribbons, alternating lit and unlit, and the
bottom edge has protruding fingers. Three hypotheses eliminated by test: random phase, per-panel
tone, and shadow acne (it survives an unlit solid view). A winding flip by seaward direction changed
nothing. My next suspect is that the two edge families (rows and columns) do not actually share
corners even though they share nodes - the offsets are along *per-node* seaward directions, and a
node on a staircase corner has one direction for a row-panel and a different one for a column-panel.
If so, the fix is to emit the wall per *node* along a traced coastline rather than per grid edge,
which is a different construction, not another parameter.

Not a parameter worth tweaking blind. The next attempt should trace the coast as an ordered polyline
and extrude it once.

## M13a(d) verdict: the separate wall is the wrong construction

Beatrice found the frame bug herself: `Rocks` sat at its own identity transform while the map
carried a viewport rotation, so the wall stood out of the map's plane. `disc_map_hires.py` now
parents the rock object to the ground (`matrix_parent_inverse`), so that cannot recur.

The siting rule also now agrees with the paint: faces are placed where
`disc_surface_sdf.py` paints bare stone *and* the ground climbs 18 m or more within 45 m.
43 km of coast qualify (was 75 km by my own straightness guess), 56% of them windward.
`sheets/disc_rock_preview.png` shows where they went.

**But the close-up settles it: the wall is the wrong idea.** It is a separate surface pretending to
be the ground. Where it is correct, it is invisible under the terrain; where it is visible, it is
monstrous - 130 m planes with sawtooth tops, far larger than the feature they were meant to cover,
and dark because they are lit as a ramp rather than as a face.

The face has to live *in* the ground mesh: subdivide the terrain's own quads across steep bare
ground into a vertical profile, so the strata are part of the terrain and there is no second surface
to mismatch. That is a change to the disc mesh builder, not to `disc_rock.py`, and it is a card of
its own.

Kept: `disc_rock.py` measures where stone coast is, which the mesh work will need. `Rocks` stays off
by default (`MANCA_ROCKS=1` to look).

## Texture detail and foliage (same night)

**Detail layer, verified.** `tools/disc_detail.py` writes a seamless 1024 tile: periodic fractal
noise generated in the frequency domain, so it wraps exactly with no mirroring. `disc_map_hires.py`
samples it **twice** - every 4.6 m and every 7.3 m, the second rotated 37° - and multiplies the two
factors into the base colour. One sampling alone showed a legible diamond repeat at 7.3 m; two at
scales that share no small common multiple have no repeat to find. Verified by close-up render on
Tormouth: grain at arm's length, no tiling.
Known gap: the detail applies to water too, because the material has no land/water mask yet.

**Trees, built, not yet seen.** `tools/disc_trees.py` scatters where `disc_surface_sdf.py` paints
canopy (dark green, green above red and blue, away from the shore), thinned by a clearing field:
**110,000 trees, 521 per km² of land**, conifer above ~45 m and on steep ground, broadleaf below.
`disc_map_hires.py` builds them as **one merged mesh** - a prototype per kind tiled by numpy, not
110,000 objects - with crowns shaded smooth and coloured per vertex.

Two bugs fixed on the way: the crown's top was a quad with a repeated vertex, which `validate()`
deleted along with every other face; and the assembly now tiles loops and polygon lengths separately
so triangles and quads can mix.

**Not verified: the look.** The first build with all 110,000 took Blender down or it was closed
before it answered. `MANCA_TREE_CAP=n` builds a light version (`MANCA_TREE_CAP=5000` first).
The real answer for density is her own note: chunk by 250 m tile, full detail near, a flat colour
far - which is the same LOD the city streamer already does.
