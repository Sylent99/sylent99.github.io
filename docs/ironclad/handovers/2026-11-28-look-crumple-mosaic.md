# Look — the paper crumple's mosaic (handover, 2026-11-28)

Card: none from the board; Beatrice's report on a screenshot — "I don't like the mosaic the
lighting puts on everything".

## Status: source done, builds, fix not yet in the built exe

`cargo check --release -p skate_app` passes, and the fixed shader was built and rendered (a
live run: the `CleanMat` pipelines validate and the world draws). The exe on disk is a test
build made *with* the crumple back on (an A/B), because the game was open when the last source
edit landed — `PLAY.bat` rebuilds before it runs, so the next launch has the fix.

## What it was

`clean_lod.wgsl`'s paper stock, `stock_look`: a stock's `crumple` sampled a Voronoi field and
tilted the surface normal by each cell's own amount, so every facet got its own flat N·L. Foil
(car bodies, 0.45 on 0.35 m cells) and ground (roads, dirt, 0.30 on 1.4 m cells) were both
crumpled, which is what the screenshot showed: polygons of one flat brightness tiling the car
and the road. On the car the facets are also cut along the axis-planar projection's 45° seams
(`pp` picks xz / zy / xy from the dominant normal), which made them read as a mosaic rather
than as creases.

## What changed

* `crates/skate_app/src/clean_lod.wgsl`: foil and ground `crumple` 0.45 / 0.30 → **0.0** (a flat
  sheet: no facet tilt, no crease darkening). The old values are in the comments. Tissue still
  crinkles at 0.18 (0.25 m cells) — nothing else does.
* `crates/skate_app/src/clean_lod.rs`: module doc and the `Stock` docs say so; `docs/design/PAPER.md`
  table updated (foil and ground no longer "crumpled").

Grain, fibre bump, wash, the stock's tint and every other stock are untouched, so the paper
look is still there — it is a flat sheet of it.

## Bringing a whisper back

Set `crumple` to about 0.10 on foil / 0.08 on ground in `stock_look` (cell sizes as they are) for
creases that read as creases and not as facets. PageUp still turns the paper off entirely, `'`
still steps the LOD, Shift+` the line art.

## What was checked, and what was not

Checked: the shader compiles in a live run (no validation error, the world draws: night and
afternoon captures of the spawn street), and a rebuilt-with-crumple binary was captured from the
same view for comparison — on that street the big ground wedges are building shadows, not
facets, so the street cannot settle it by eye. **Not checked: the car itself**, which is where
the mosaic was reported; that needs a look at a car body in daylight.
