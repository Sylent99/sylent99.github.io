> Archived 13 Nov 2026. The files listed under "How to apply this zip" are already in the repo (crates/skate_app, crates/skate_sim, assets/palette.json). The "Plan" and "Known gaps" sections are still live.

# Ironclad city handover (13 Nov 2026)

Name is `HANDOVER_CITY.md` so it does not overwrite your existing `HANDOVER.md`. Everything here is
the state of the ambientCG city work and the Blueprints Book, to continue in another session.

## How to apply this zip

Every path is relative to your repo root. Copy over the matching files (they replace your copies, so
if you changed any of them since you last sent them, merge by hand). New files: everything under
`docs/blueprints/` and this file.

| File | What changed |
|------|--------------|
| `crates/skate_app/src/ambientcg.rs` | texture plugin: role variants, CPU mipmap chains + 16x anisotropy, per-asset `reflectance` / `roughness` (default reflectance 0.15) |
| `crates/skate_app/src/city.rs` | grass, roads, streets, trees, bushes, house and store materials; patchy noise-tinted lawn grid (`vnoise`) |
| `crates/skate_app/src/interiors.rs` | per-setting palettes, textured interior surfaces, composite furniture, ceiling beams, rugs, house/store exteriors |
| `crates/skate_sim/src/interior.rs`, `world.rs` | House and Store settings, `generate_small`, `drive_small`, shop rooms, new test `houses_and_shops_plan_cleanly` |
| `assets/palette.json` | 57 roles: exteriors, ground, trees, per-setting interior surfaces, and new `prop_*` roles |

Then: `cargo build`, and `cargo test -p skate_math -p skate_sim -p punk_flick`.

## What was done, by stage

1. **Per-setting interior palettes** for office, apartments, clinic, storage, warehouse, factory, house, store.
2. **Stage 1:** grass and roads. Roads were invisible at first (the loop road was far away and the
   avenues had no mesh), so `streets()` now draws the avenue grid, flat and visual only.
3. **Mipmaps:** distant grass shimmered because Bevy's loader makes no mipmaps. `generate_mips`
   builds a 2x2 box-filter chain for Rgba8 images. You confirmed stages 1 and 2 passed.
4. **Stage 2:** trees and bushes (bark and leaf textures, chunked).
5. **Stage 3:** houses and convenience stores (new small settings, lots between the avenues,
   street-facing exteriors).
6. **Look pass (this session):** matte materials, patchy lawn, furniture as several boxes with wood /
   fabric / cardboard / rug textures, ceiling beams in big halls, rugs in living spaces.
7. **Blueprints Book** (`docs/blueprints/`): sourced architecture archive, parts vocabulary, data
   model, Victorian and Sears craftsman entries, deco stub.

## Not yet verified (I could not compile Rust in my sandbox)

- The last build after the matte/furniture update. Nothing from this session has been compiled.
- Bevy 0.19 names used: `Image.data` as `Option`, `texture_descriptor.mip_level_count`,
  `AssetMut` from `Assets<Image>::get_mut` (needs `&mut img`), `StandardMaterial::reflectance`.
- Roof slope geometry, window spacing, texture `uv_scale` guesses, performance of the trees (about
  430k triangles, chunked), sim test thresholds (houses > 15, stores > 5).
- Furniture orientation (`Frame` in `interiors.rs`): pieces face away from the nearest wall of
  their room. Check beds, sofas and shelves look right against walls.

## Known gaps

- Interior camera (first-person / over-shoulder / room-mounted), requested earlier, still open.
- No collision for trees and lamps. Door frames and ceiling pipes not built.
- Facade siding on block walls (windows must be drawn separately). Ink outlines on new buildings.
- Hosted texture catalogue repo is stale (old flat index): `ambientcg_catalog.py` and `HANDOVER.md`
  there need replacing.

## Plan (agreed order)

- **A:** town growth map (eras by distance from a core) plus tract pattern books (a seed picks 2-30
  plans, a limit on repeats). Start with the Sears craftsman era, the simplest strong rules.
- **B:** era exterior styles (Victorian, bungalow, ranch, mid-century, 1980s-90s; corner store,
  strip unit, modern convenience).
- **C:** stairs and multi-storey interiors: stair layouts and collision go in `skate_sim` with tests
  (it must stay dependency-free and deterministic).
- **D:** Main St rows, department store, mall, abandoned Sears, industrial park, converted shells,
  curving sprawl streets (lots are a 40 m grid today, so this is a bigger layout change).

## Design vision (Beatrice)

A town that grew over time: old core with Victorians, corner stores, restaurants; later rings of
streetcar-era, postwar ranches and 1990s sprawl. Same-architect copy-paste tracts (curated in rich
suburbs, repetitive in mid-end ones). Places that used to be something else. Era details such as
gingerbread must exist as generator parts first (see `docs/blueprints/DATA_MODEL.md`). She loves
Sears kit homes and wants to study how-to / finishing books for trim and finishes. Open question:
what "90s art deco" means.

## Rules to keep

- Before editing her files, get the latest copy from her. Send individual files with repo paths
  (a zip only because she asked for one this time).
- `skate_sim` stays dependency-free and deterministic.
- Test command: `cargo test -p skate_math -p skate_sim -p punk_flick`.
- Sim units are centimetres, Z up; Bevy is metres, Y up (`to_bevy` = (x, z, y) / 100).
- Missing palette roles fall back to the old flat colours.
- Textures come from ambientCG (catalogue at github.com/Sylent99/bevy-texture-crate).
