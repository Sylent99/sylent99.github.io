# 2026-11-16 Simple world (card G8a)

New crate `crates/simple_world`: one simplified copy of the map in one BVH, for G8b's horizon
shadows and S6's GPU sound rays. Plain Rust (deps: `house_plan`, `skate_math`), no Bevy,
deterministic. Format spec: `docs/specs/simple_world.md` (read it before G8b / S6).

## What it does
* **Inputs** (cm, Z up): houses from `house_plan::lod` (`Far` = level 3, `Street` = level 2,
  `Rooms` = level 2 + level 0's walls/floors/ceilings snapped to 25 cm, sound only), terrain
  from a height grid (crack-free quadtree, same cell split as `city_layout::Terrain`), tree
  stand-ins (cone or blob crown on a trunk), extruded footprints (city buildings), boxes, raw
  triangles.
* **Per triangle:** a `Surface` (Hollow, Solid, Glass, Metal, Foliage, Ground; houses map
  through the W5 truth table), `flags` (`SHADOW`, `SOUND`), and an object id. Objects keep
  their box (e.g. to skip the house she's in).
* **Material table** for both jobs: light opacity per crossing; sound absorb / transmit per band
  (low / mid / high) and scatter. All values `PLACEHOLDER` (textbook figures).
* **BVH:** binned SAH, leaves ≤ 4 triangles, depth ≤ 60 → GPU stack of 64 is enough.
* **GPU buffers:** `SimpleWorld::gpu(Frame::Bevy)` → nodes 32 B, tris 48 B (v0 + edges),
  materials 48 B, objects 32 B, std430, in Bevy's metres / Y up (winding kept outward).
* **CPU reference:** `closest` (sound), `transmit` (shadows), `occluded`, `visit`. The
  shaders port `closest` line for line; the CPU calls are also usable now (e.g. by `echoes.rs`).
* **Cache:** `Builder::build_cached(dir, name)` → `<name>.swld`, keyed on every input triangle
  plus the crate source. Use `cache/simple_world/` (already git-ignored under `/cache/`).

## Checks run here (sandbox, with the real `skate_math`, `punk_json`, `house_plan`)
* `cargo test -p simple_world`: **14 passed**. They check that the BVH equals brute force
  (1,500 rays, 3 masks), the tree is well formed, the build is deterministic and the key changes
  with the input, terrain has no cracks and stays near the real ground (20k vertical rays per
  tolerance, odd-sized grid), flat ground becomes 4 triangles, crowns let (1−0.45)² through and
  trunks nothing, an L roof keeps its notch, the Magnolia shadows its rooms and closes sound in
  on every side, inside walls come before the shell, the Bevy frame traces the same, the GPU
  byte layout is right, and save/load works and goes stale.
* `cargo run --release -p simple_world --example stats`: Magnolia far 1,621 triangles, street
  10,356, rooms 11,562. Test town (400 houses, 4 km hills, 3,000 trees): 750k triangles, 54 MB of
  buffers, BVH 0.7 s, CPU ~0.7 M sun rays/s and ~1 M sound rays/s per thread.
* `tools/code_map.py --check` passes with the new line. Clippy: only index-loop style notes.
* Not run: the full workspace (`skate_sim`, `skate_app` can't build here). Nothing else depends on
  the new crate yet, so it can't break them.

## Also changed
* `Cargo.toml`: `simple_world` in `[workspace.dependencies]`.
* `CLAUDE.md`: a row in the workspace table. `tools/code_map.py`: the crate's line (run
  `python tools/code_map.py` to regenerate `docs/CODE_MAP.md`; I couldn't run it on your full tree).
* `docs/TASKS.md`: G8a ticked.

## Open / for the next cards
* **Memory:** 54 MB for the test town is mostly far houses at ~1,600 triangles each. If G8b's
  measured cost is too high: instancing (one BLAS per plan, a top-level tree of placements),
  or a coarser shadow-only house level (a 2 m snap or the bare massing boxes).
* **App wiring** (G8b's job): build at map load from `house_view` / `osm_view` / `city` (houses,
  terrain crop, tree list), `build_cached` into `cache/simple_world/`, upload the four buffers.
  The world doesn't move, so it's built once. Doors and cars aren't in it (far blobs are G8c).
* **Glass opacity .7 and foliage .45 are guesses:** tune when G8b shows them.
* `Rooms` for every house would be ~7× the far size; keep it to the house she's in or near
  (rebuilding the world on entering is a load step, never mid-play: precompute both).
