# Data model: from the book to the generator

The game can only draw parts it has code for, so the foundation is a parts library plus a rules
file. Gingerbread, for example, is not "texture on a wall": it is a part (`spindle_frieze`) with a
shape function in Rust, an anchor (porch top), parameters (spindle spacing, drop length) and a
list of eras. Rules then say "a Victorian porch gets one".

## Files (all under `assets/blueprints/`, mirrored by this book)

- `parts.json` - one entry per part in `VOCABULARY.md`:
  ```
  { "id": "spindle_frieze", "anchor": "porch_top", "eras": [1870, 1900],
    "params": { "spacing_cm": 9, "drop_cm": 22 }, "material_role": "trim_wood_painted" }
  ```
- `eras.json` - one entry per era file: footprint ranges, storeys, roof choices with weights,
  ceiling height, plan template ids, which parts are required, optional (with chance), or banned.
- `plans.json` - plan templates: ordered room lists with sizes as ratios of the footprint, door
  links between rooms, stair type and position. The generator scales them to the lot.
- `tracts.json` - architect pattern books: a seed, 2 to 30 plan ids, how many lots one plan may
  repeat, allowed colour sets (palette roles), and which era they belong to.
- `districts.json` - district types (downtown, old residential, sprawl, industrial park,
  commercial strip, converted shell) with street layout kind, lot size, and the tracts or building
  types each uses.

## How it loads

Same pattern as the texture library: a Rust `BlueprintLibrary` resource reads the files at startup,
a missing file or part falls back to a plain default, and nothing in `skate_sim` reads it. The sim
gets only the finished geometry and collision, so it stays dependency-free and deterministic.

## Three tiers of detail

1. **Massing and plan** (sim): footprint, floors, rooms, stairs, doors. Collides.
2. **Shell parts** (app): roofs, porches, cladding, window and door frames. Visual only.
3. **Ornament** (app): gingerbread, brackets, cornices, dentils, eave tails. Visual only, drawn as
   thin geometry or alpha-masked cutout panels, and skipped beyond a distance.

## Verification

Each part has a one-page entry in the book with a source before it is added to `parts.json`.
A test per era builds 50 seeded houses and checks that rooms connect, stairs fit and no part
floats off its anchor.
