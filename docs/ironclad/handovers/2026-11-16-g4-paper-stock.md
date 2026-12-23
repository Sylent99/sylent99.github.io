# 2026-11-16 G4: paper stock

Card G4 (`docs/TASKS.md`), design in `docs/design/PAPER.md`. Code written in the cloud sandbox;
**not built yet** (Bevy can't compile there). Waiting on Beatrice's `PLAY.bat` build.

## What changed
* `crates/skate_app/src/clean_lod.rs`
  * `Stock` (plain, tissue, construction, kraft, foil, felt, ground). Every converted material
    gets one: see-through → tissue; else a hint for the city's procedural textures (ground, road,
    gravel roof → ground; concrete, path, facade, plaster → construction; water → tissue; rails →
    foil); else the ambientCG texture's file name (Bricks/Concrete/Plaster/Tiles/Roofing/Paint/
    Wallpaper/OfficeCeiling → construction, Wood/Planks/Siding/Cardboard/Bark → kraft,
    Metal/Steel/DiamondPlate → foil, Fabric/Carpet/Leather → felt, Grass/Asphalt/Ground → ground,
    Glass/Window → tissue); else its own properties (metallic → foil, car paint → foil, tyres →
    construction, dark smooth flat colour like the far houses' glass → tissue); else plain.
  * **Flat-colour (untextured) map parts are now converted too** ("it is all paper"). Before they
    were skipped and kept Bevy's own lighting; now they get the cel look and paper like the rest.
    Watch the houses' flat-colour roles, glass and lamp shades in the build.
  * The fibre texture is loaded at start-up (`load_paper`) from the palette's new `paper_stock` role.
  * Keys: **PageUp** paper on/off (compare), **Shift+PageUp** each material's stock as a colour
    (grey plain, sky tissue, red construction, brown kraft, silver foil, violet felt, green ground).
* `crates/skate_app/src/clean_lod.wgsl`: per-stock `Look` table; the fibre is projected on the
  world along the surface's main axis (no UVs needed). The print: colour a little washed, blacks
  lifted towards the stock's colour, the stock's tint (kraft brown), the fibre's grain multiplied
  in, dark creases. Fibre normal bump on every stock; foil, tissue and ground crumpled into
  Voronoi facets (3×3 cell search, only where a stock crumples). Matte stocks clamp roughness
  up, foil down and turns metallic. Tissue: paler, some opacity when it was see-through, glows
  with light from behind (`back_lit`); facade window pixels count as tissue and the lit-window
  lamp glow shows the fibre. Felt: grazing sheen. The real layer within reach is untouched.
* `crates/skate_app/src/ambientcg.rs`: `AmbientCgLibrary::role_maps(role)` → colour + normal
  images (with mipmaps) for shaders that use a texture on its own.
* `assets/palette.json`: role `paper_stock` = ambientCG **Paper001** (1K JPG, CC0, white paper).
  Downloads itself on first run like the other ambientCG textures (git-ignored folder).

Cel bands, ink, hatching and dots are unchanged: G5 retires them.

## Bevy 0.19 API (checked against the v0.19.0 source)
* `AssetServer::get_path(id) -> Option<AssetPath>`: checked.
* `#[texture(N)] #[sampler(N)]` on `Option<Handle<Image>>` (white fallback): checked.
* `ExtendedMaterial` is non-bindless when the extension is (so plain `@binding(101..104)`): checked.
* **Unverified:** `AssetPath::path()` returning `&Path` (long-standing, not re-read for 0.19); the
  WGSL wasn't run through naga here, so a shader compile error will show in `crash_log.txt`.

## GPU cost
Before (today's `play_log.txt`, 334 lines): **gpu median 0.90 ms** (p90 1.2), of which
`main_opaque_pass_3d` median 0.30 ms (p90 0.56), early prepass 0.23 ms.
After: **to measure** from the next `play_log.txt` (same route; PageUp off/on to compare). Expected
cost is in `main_opaque_pass_3d`: 3 texture fetches per pixel plus the crumple loop on foil,
tissue and ground.

## Next
* Beatrice: build, look (Shift+PageUp to check the stocks), send `play_log.txt`.
* Then G5 (cut-paper edges and soft light).
* Tree leaves use Grass001 so they print as ground paper; tissue would be nicer (light through
  leaves): needs `city::CityMaterials::leaves` exposed (it's private to `city.rs`).
