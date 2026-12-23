# M13f — the world ends 380 m away: view distance, sky dome, and clouds that work from the air

**Card.** Beatrice, flying the disc: "render distance too short", "the sky box is far too small,
especially my game was supposed to have volumetric clouds". Three complaints, one cause: the whole
view pipeline was still sized around Bevy's default 1 km far plane.

## What was actually limiting it

| piece | was | now |
|---|---|---|
| camera far plane | Bevy's default **1 000 m** (`Camera3d::default()`) | `look::VIEW_M` = **3 000 m**, set at the spawn |
| fog (RETRO, day) | Linear **35..520 m**, and `daylight` rewrote it 12..25 / 180..380 every frame | **140 m .. VIEW_M** by day, 60..1 400 m at night |
| tile rings (`stream.rs`) | near 600 / far 2 200 / unload 2 600 m | **900 / 3 300 / 3 700 m** |
| sky dome radius | **900 m**, a ball around the camera, fixed | scaled every frame to **0.94 × the camera's far plane** — 2 820 m on foot, 56 km flying |
| cloud slab | 700..1 700 m, marched from a fake origin at ground level, **upward rays only** | 1 000..3 200 m, marched from the real eye through the slab both ways |

The dome was the worst of it: 900 m of opaque sky in front of everything, so from the air the world
was a 900 m saucer of ground and then sky — the "sky box too small" and the "render distance too
short" were the same bug seen from two sides.

Clouds: `sky.wgsl` computed `t0 = base / up` from an origin placed at `(eye.x, 0, eye.z)`, i.e. it
drew the layer as if the camera were standing on the ground, and `if (up > 0.015)` meant looking down
from above the layer drew nothing at all. Now the ray is intersected with the slab from the real eye
(`ta`/`tb` on `base` and `top`, swapped when looking down), so the layer is there from underneath,
inside it, and above it.

## Verified, by running it

`cargo check` clean, 28 pre-existing warnings, none new. `cargo build --release -p skate_app` green in
3m28s. Then the release binary, `PUNK_MAP=MancaDisc`, 30 s, from the repo root (her `play_log.txt` and
`crash_log.txt` backed up and put back afterwards):

- **0 shader errors.** This mattered: the cloud march is WGSL, and the last WGSL change I made took
  the whole map's materials down with it. The pass list still carries `painted_air`, `main_opaque`,
  `tonemapping`, and the sky compiles.
- region read 222.8 ms, collision 87.8 ms (was 270 / 95).
- 46–54 fps standing still at the disc's spawn, dipping to 34 with `cpu 19 ms` spikes while the wider
  ring streams in; `gpu 2.1–2.6 ms` against 1.1–2.7 before. The `early prepass` is the pass that
  grew (0.9 → 1.4–1.8 ms): three times the far plane is three times the depth/normal prepass.
- **Not verified by eye**: whether 3 km reads right at eye level now, whether the haze still reads as
  haze at 140..3 000 m rather than as "no fog", and whether the clouds at 1..3.2 km look like weather
  from the ground and from above. That is Beatrice's `DISC.bat`.

Known cost, stated plainly: `SPAWN_BUDGET` is 2 tiles a frame and the ring is now ~2× the area, so
the pop-in after a map load or a fast fly is longer. If it reads as stutter, raise `SPAWN_BUDGET` to
3–4 before touching the rings again.

## The disc is already 109.5 sq mi — of which 81 is land

Beatrice asked for "100 sq miles, or whatever that is in kilometres". Measured from the data, not
from memory (`sheets/disc_height_hires.npy`, wet = height ≤ 0):

| | |
|---|---|
| disc | 19.0 km across = 283.5 km² = **109.5 sq mi** including the bay |
| land (height > 0) | 208.9 km² = **80.7 sq mi**, water 42% of the square |
| for 100 sq mi *of land* | span **21.2 km** (×1.113 linear, since area goes as the square) |

Two ways, and the memory number decides it: keep the 4096² grid and let the cells coarsen 4.64 →
5.18 m (no new RAM at all, 67 MB terrain), or hold the 4.64 m cell with n = 4608 (67 → 85 MB, +27%
RAM, cell unchanged). Either way it is a re-run of the chain — `disc_hires.py`, `disc_surface_sdf.py`,
`disc_rock.py`, `disc_trees.py`, `disc_districts.py`, `disc_export.py` — because every metre
downstream is derived from `span_m` in `sheets/disc_hires.json`. Not done yet: it rescales a map she
likes, and whether she means 100 sq mi of land or of map is hers to say.
