# WORLD

Everything the procedural builder needs to know about the world, as plain files. Data and notes
only: the Rust stays in the crates. Claude (in chat, no MCP) can author any file here from the
hosted catalog; the game reads them at startup.

## The five questions (keep them separate)

| Question | Lives in |
|---|---|
| What exists? | `catalog/` (generated from ambientCG, hosted) |
| What did we choose? | `palette.json` files (this is where the palette sits) |
| How is it built? | `rules.json` + `_shared/parts.json` + the notes beside them |
| Where does it go? | `_shared/districts/` and tracts |
| Which version? | the seed |

## Layout

```
WORLD/
  _shared/       roles.md, parts.json, palette.json, colour-sets/, districts/
  _TEMPLATE/     copy this to start any new type or style
  domestic/      styles/ types/ tracts/      (houses, apartments, cabins)
  commercial/    main street, stores, offices, malls
  industrial/    factory, warehouse, storage, industrial park
  state/         parks, schools, library, roads, utilities (public land and buildings)
  natural/       terrain, rock, water, ground
  foliage/       trees, bushes, grass
  catalog/       generated and hosted; never edited by hand
  tools/         validate_world.py (checks palettes against the catalog)
```

Every type or style folder has the same three files:

- `notes.md` - sourced research, in our own words, each claim marked draft / checked / measured.
- `rules.json` - massing, plans, which parts are required / optional / banned.
- `palette.json` - which asset each material role uses, plus colour sets.

## Where the palette fits

Parts never name an asset. A part says "I am made of `trim.paint`". A palette answers
"here, `trim.paint` is asset X, tinted colour Y".

**Every folder may have a `palette.json`.** The file name is always the same; the folder is the
scope. There is no `foliage_palette` or `domestic_palette`. The game merges them at load time into
one effective palette for whatever it is building. For a craftsman house the lookup is:

1. the tract (a pattern book may override roles and limit colour sets)
2. `domestic/styles/craftsman-1908-1940/palette.json`
3. `domestic/palette.json`
4. `_shared/palette.json`
5. the old flat colour, so nothing ever breaks

**Where to put a role:** in the highest folder where every child wants the same answer, and
override lower down only when it differs. Lookup walks *up* the folders and then `_shared`; it
does not look sideways. So anything used across categories (grass, roads, paths, common props)
lives in `_shared`. `natural/` and `foliage/` hold what only those scopes use (rock and water;
bark and leaves).

Texture and colour are separate: the palette picks a light, neutral base texture, and a
colour set tints it (several period colour schemes from one texture). See `_shared/roles.md`.

## Years

The year is an input to the whole generator, not only to style choice. Each lot has a `built_year`
(from the town growth map) and the game has a `now` year.

- **Style:** each style declares `years` (start, peak, end); the lot's year weights the styles.
- **Numbers:** things that drift (ceiling height) are keyframes by year in `_shared/periods.json`,
  interpolated. A style may override them.
- **Parts and materials:** parts and palette entries can carry year ranges; outside the range they
  are skipped (no vinyl siding in 1910).
- **Age:** `now - built_year` drives wear and remodels (design from one year, wear from the other).
- Same year + same seed = same building. The sim only receives the year as an integer.

`python tools/timeline.py` writes `timeline.md`, the decade-by-decade view of which styles are active.

## Status

Skeleton only. The craftsman palette uses ids borrowed from the Ironclad palette as
placeholders; re-pick them from the catalog by tone. Nothing here has been run in the game.

## Check your work

```
python tools/validate_world.py --catalog catalog/full.jsonl
```

## Where the code is (added 13 Nov; full list in `docs/CODE_MAP.md`)

| Part | Code |
|---|---|
| Layout, city blocks, lots, collision | `crates/skate_sim/src/world.rs` |
| Procedural interiors (planner) | `crates/skate_sim/src/interior.rs` |
| Drawing the city and the interiors | `crates/skate_app/src/city.rs`, `interiors.rs`, `liminal.rs` |
| Textures from palette roles | `crates/skate_app/src/ambientcg.rs` (palette file: `assets/palette.json`) |
| Map list and the `.pcmap` format | `crates/skate_app/src/maps.rs`, `crates/pcmap/`, `crates/punk_json/` |
| Sourced architecture research | `docs/blueprints/` |
