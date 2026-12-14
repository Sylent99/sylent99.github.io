# Handover 2026-12-04: web port, card 2 — foliage on Manca (trees, far woods, fur grass)

## What was done

`web/src/foliage_place.js` (new, pure JS, no three.js) + `web/src/foliage.js` (drawing), wired into
`main.js` and `map.js` (`foliage.json` now loads with the map, optional).

- **Placement is a faithful port of `city_layout::foliage`**: `hash3`/`hash2` (BigInt u64),
  `gradient` Perlin, `Noise::at` (offset + scale·Σ persist^i·noise, cm), `Rules::parse`
  (covers bitmask, fill/noise density, y_min/y_max, slope_max, near_water_m, size, clear_m),
  and `place()` cell-for-cell: same jittered grids in unmoved map cm, same clump noise, same
  stacked-roll species pick, same height/slope/water gates.
- **Drawing**: near chunks (100 m) within 300 m build instanced trunks + crowns — crossed
  leaf-card quads for broadleaf kinds, a cone for conifer kinds, small cards for understory —
  with per-instance species tint and wind sway, using The Field's leaf-card canvas texture.
  Far woods: crossed canopy quads per 40 m woodland cell out to 4.5 km in 1 km chunks, colours
  and chances from `landscape::tree_of`. Fur grass: instanced crossed blades on a jittered 1.5 m
  grid within 35 m on soft covers, wind sway in the vertex shader. Chunks are cached and only
  new ones are built as the player crosses chunk boundaries.

## Checks

- All 11 `web/src/*.js` parse clean (tree-sitter; esprima is too old for BigInt/`??` — `??`
  was replaced with `||` everywhere for older-tooling safety).
- Placement algorithm validated by an exact Python port run on the real Manca data
  (`foliage.json` + `cover.bin` + `terrain.bin`), 200×200 m broadleaf rect: **865 canopy trees
  = 216 trees/ha** (calibration band 250–350; the rect edges include non-forest cells), species
  mix broadleaf 531 / birch 126 / oak 184 / aspen 24, plus shrubs 445, ferns 822, logs 53.
- **Not run in a browser**: no JS runtime or GPU in the sandbox. First `PLAY_WEB.bat` run is the
  real test (watch for shader compile errors in the console and chunk hitches when walking).

## Known gaps

- Debris models (boulder/pebbles/stump/snag) and flowers/reeds are placed by the rules but only
  shrubs/grass/trees draw; boulders and the rest are a later card.
- The 5,154 mapped tree points in `features.jsonl` are not read yet; the Rust skips procedural
  trees within 3.5 m of them — port that when `features.jsonl` loads.
- No shadowing from trees; flashlight does not light foliage.

## Next (her order)

1. The Magnolia house from its plan, with a finished interior.
2. Sound: wind, birds, footsteps.
3. Vendor three.js into `web/vendor/`.

## Fix 2026-12-04 (same day, "start button doesn't work")

Cause: `foliage.js` referenced `M64`, `TAU`, `TREE_MODELS` and `CONIFER_MODELS`, which live in
`foliage_place.js` but were not imported — a `ReferenceError` on the first animation frame killed
the loop right after the veil hid. Fixed by importing them (and a local `TAU`); also gave shrubs
their own crown geometry so their `iTint` no longer overwrites the broadleaf crowns'. Re-verified:
all 11 modules parse (tree-sitter) and a scope scan shows no remaining undefined identifiers.
