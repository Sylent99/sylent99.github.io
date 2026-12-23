# The simple world (`crates/simple_world`, card G8a)

One simplified copy of the whole map in one BVH, traced on the GPU by two passes
(`docs/design/GPU_BUDGET.md`):

* **G8b horizon shadows:** sun and moon rays to the horizon. Question: *how much light gets
  through?*
* **S6 sound rays:** echoes, reverb tails, walls muffling, sound round corners. Question:
  *what did I hit first, how far, and what is it made of?*

Plain Rust, no Bevy, deterministic: the same inputs in the same order give the same bytes. Built
at map load (or read from `cache/`), never mid-play. src: spec (Ironclad's own; binned SAH BVH
after Wald 2007, node layout after Bikker's "How to build a BVH").

## What goes in

All in the sim / plan frame: **cm, Z up**.

| Call | What | Surfaces | Traced by |
|---|---|---|---|
| `add_house(lods, Far, origin, turns, name)` | `house_plan::lod` level 3 (1 m snap) | from the role (`Truth`) | shadow + sound |
| `add_house(.., Street, ..)` | level 2 (25 cm snap) | | shadow + sound |
| `add_house(.., Rooms, ..)` | level 2 **plus** level 0's `wall` / `floor` / `ceiling` roles snapped to 25 cm | | shell: both; rooms: **sound only** |
| `add_terrain(grid, tolerance_cm, name)` | a height grid (same layout as `city_layout::Terrain`), quadtree-simplified | `Ground` | both |
| `add_tree(tree, name)` | trunk (4 sides) + crown: cone (conifer) or squashed 6-sided ball (broadleaf) | trunk `Solid`, crown `Foliage` | both |
| `add_prism(footprint, z0, z1, surface, name)` | extruded footprint, flat roof (city buildings) | given | both |
| `add_box`, `add_tris` | anything else | given | given |

Houses are placed exactly as `house_plan::place` does (`turns` quarter turns about z, then
`origin`). `Rooms` is for the house she is in or near (sound in the rooms); everything else on
the map can be `Far`.

**Terrain** merges a patch when every sample lies within `tolerance_cm` of its bilinear
surface; uneven patches split down to single cells, which split south-west to north-east exactly
as `city_layout::Terrain::height` does. It never cracks: each patch is fanned from its centre
through every grid point on its edge that is a corner of any patch, so neighbours share the same
edge points, and every point keeps its true height. Hills shading valleys from far away also get
G8c's horizon map; this terrain is what sound and the near-far shadows use.

## Surfaces and materials

Each triangle has a surface; the material table is one small GPU buffer indexed by it.
PLACEHOLDER values until tuned by eye and ear (L2, S6):

| # | Surface | From | Light opacity | Sound absorb (low / mid / high) | Sound through (low / mid / high) | Scatter |
|---|---|---|---|---|---|---|
| 0 | `Hollow` | stud walls, siding, roofs, doors | 1 | .25 / .13 / .10 | .01 / .0005 / .0001 | .15 |
| 1 | `Solid` | brick, stone, concrete, trunks | 1 | .03 / .03 / .05 | .003 / .0003 / .00003 | .10 |
| 2 | `Glass` | `glass`, `glass.far` | .7 (tissue paper) | .30 / .15 / .05 | .01 / .002 / .001 | .05 |
| 3 | `Metal` | `prop.metal*`, flashing | 1 | .05 / .05 / .05 | .03 / .003 / .0003 | .05 |
| 4 | `Foliage` | crowns | .45 per crossing | .10 / .30 / .50 | .9 / .7 / .5 | .9 |
| 5 | `Ground` | terrain | 1 | .11 / .26 / .60 | 0 | .3 |

Bands: low 125–250 Hz, mid 500 Hz–1 kHz, high 2–4 kHz. Energy at a bounce: reflected =
1 − absorb − transmit; of that, `scatter` goes out diffuse, the rest mirror-like. Opacity is per
crossing: a ray through a closed crown crosses two faces and keeps (1 − .45)² ≈ 0.30.
Absorption: typical published coefficients (brick, plywood panel, window glass, sheet metal,
lawn). Transmission: mass-law sound reduction, about 25/35/45 dB masonry, 20/33/40 dB stud wall,
20/27/30 dB single glazing.

**Flags** (per triangle): `SHADOW = 1` (sun / moon rays stop on it), `SOUND = 2` (sound rays
bounce off it). A pass skips triangles without its bit (`mask`).

## The BVH

Binned SAH (12 bins per axis), leaves of at most 4 triangles, depth at most 60, so **a
traversal stack of 64 always suffices**. The triangles are stored in leaf order (no index list).

```
Node: min, left_first, max, count
  count > 0  -> leaf: triangles left_first .. left_first + count
  count == 0 -> inner: children left_first and left_first + 1
Node 0 is the root. An empty world has no nodes: every ray misses.
```

## GPU buffers (std430, little-endian)

`SimpleWorld::gpu(Frame::Bevy)` gives four byte buffers, ready for storage buffers.
`Frame::Bevy` is metres, Y up (`bevy = (x, z, y) / 100`, as the app's `to_bevy`); that swap is
a mirror, so each triangle's 2nd and 3rd corners swap to keep normals pointing out. The BVH is
the same in both frames. `Frame::Sim` writes cm, Z up.

```wgsl
struct Node     { min: vec3<f32>, left_first: u32, max: vec3<f32>, count: u32 }   // 32 B
struct Tri      { v0: vec3<f32>, mat_flags: u32,    // surface = mat_flags & 0xff, flags = mat_flags >> 8
                  e1: vec3<f32>, object: u32,       // e1 = v1 - v0
                  e2: vec3<f32>, pad: u32 }         // e2 = v2 - v0                   48 B
struct Material { light: vec4<f32>,                 // opacity, scatter, 0, 0
                  absorb: vec4<f32>,                // low, mid, high, 0
                  transmit: vec4<f32> }             // low, mid, high, 0              48 B
struct Object   { min: vec3<f32>, kind: u32, max: vec3<f32>, tris: u32 }           // 32 B
```

`Object` is one per thing added (house, terrain, tree, building, mesh), with its box: a pass
can, say, skip the house she stands in. `kind`: 0 house, 1 terrain, 2 tree, 3 building, 4 mesh.

## Traversal (what the shaders copy)

`SimpleWorld::closest` is the reference; port it as written:

```
inv = 1 / dir, with any |component| < 1e-20 replaced by ±1e20 (no 0 · inf in the slab test)
stack of (node, entry t); push root if its box is hit in [tmin, tmax]
while stack not empty:
    pop (n, entry); if entry > tmax: continue
    if leaf: for each triangle with (flags & mask) != 0:
                 Möller–Trumbore, two-sided, barycentric slack 1e-6 (no cracks on shared edges)
                 if tmin < t < tmax: tmax = t, best = tri
    else:    test both children's boxes against [tmin, tmax];
             push the farther (if hit), then the nearer (if hit), so the nearer pops first
```

Shadows don't need the nearest hit: `SimpleWorld::transmit` walks every crossing in any order,
multiplies `1 − opacity` for each `SHADOW` triangle and stops at 0. `occluded` stops at the
first `mask` triangle. The hit's normal is the face's (from the winding); `front` says the ray
came from the side it faces.

## How G8b and S6 use it

* **G8b:** one low-res compute pass; per texel, a ray from the ground point toward the sun (or
  moon) with `mask = SHADOW`, `transmit`. Reach: up to the far end of the map (golden hour). The
  sun moves smoothly, so the map is redrawn a few times a second and crossfaded
  (`GPU_BUDGET.md`).
* **S6:** rays from the listener with `mask = SOUND`; at each hit, per band: reflect
  `1 − absorb − transmit`, split diffuse / mirror by `scatter`, and keep a weaker ray going
  **through** with `transmit` (walls muffle: the lows get through). Path length / 343 m/s is the
  delay. Replaces `echoes.rs`'s 32 CPU rays; `closest` on the CPU is the same answer meanwhile.

## Cache

`Builder::key()` hashes every triangle and object added, the file format and this crate's own
source; `Builder::build_cached(dir, name)` reads `dir/<name>.swld` if the key matches, else
builds and saves it (written beside, then renamed). Use `cache/simple_world/` (git-ignored).

## Size (from `cargo run --release -p simple_world --example stats`, 2026-11-16)

One Magnolia: far 1,621 triangles, street 10,356, rooms 11,562. A test town (400 far houses,
one with rooms, 4 km of hills at 10 m simplified from 320,000 to 7,690 triangles, 3,000 trees):
750k triangles, 569k nodes, depth 31, **54 MB of GPU buffers**, BVH built in 0.7 s on one CPU
thread. CPU reference speed: ~0.7 M sun rays/s, ~1 M sound rays/s (one thread).
