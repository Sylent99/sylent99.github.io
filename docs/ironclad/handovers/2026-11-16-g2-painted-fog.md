# 2026-11-16 G2: painted fog

Card G2 (Lane A). The raymarched dusty air is gone. The haze, the ground mist and the weather's
moods are now painted per pixel in one full-screen pass, with no marching.

## What changed
* **New `crates/skate_app/src/painted_air.rs` + `.wgsl`** (LOOK; added to `tools/code_map.py`).
  One post-process pass, before the datamosh and tonemapping. It reads the depth prepass that the
  camera already has, so no new prepass is needed.
  * **Ground mist:** the density is `mist.x * exp(-k (y - ground))` and thins a few metres up
    (`MIST_FALLOFF` 1/3.5 m). The amount along each ray is the closed-form integral, so there are
    no steps. Looking along the street it lies thick; looking up it's gone; at the horizon it
    becomes a band.
  * **Painted strokes:** near the camera they are world-anchored value noise stretched along
    the wind (45 m × 11 m) and drifting with it. Past 150 to 600 m they become long horizontal
    bands set by view direction, like a painted backdrop. They make the mist patchy
    (`STROKES`) and lay uneven extra haze on the middle distance (`HAZE_STROKES`).
  * **Glow:** on the sun's side (or the moon's at night) the mist and haze warm and lighten.
  * **The haze itself is still Bevy's linear `DistanceFog`** from `look::daylight`, because
    `clean_lod`'s dissolve and the datamosh are hosted by its end distance. This pass paints on top
    of it.
* **Moods** (`painted_air::moods`, after `look::daylight`):
  * Mist: ×(1 + 5·dawn + 1.6·night + 3·rain) of the day's.
  * Dawn runs 4.5 → 6.3 → 9 h, with peach mist.
  * Night mist is a dark blue-grey that the moon lifts.
  * Rain and dawn pull the `DistanceFog` in (to 0.55× / 0.8×) and rain greys it. The dissolve
    and the datamosh move in with it.
  * **F7 cycles the weather** (clear → drizzle → rain, eased over 8 s). It is only the air; no
    rain falls yet.
* **`car_lights.rs`:** removed the `FogVolume` box (`Air`), `VolumetricFog` on the camera and
  `VolumetricLight` on the headlights, sun and moon. F10 still switches headlight shadows off.
* **F10 now switches the painted air off** (same `perf.no_air` flag; the play-log "air on/off"
  still reads right). `perf.rs`'s doc comment still says "volumetric fog". It's G6's file, so I
  left it for that card.
* `look.rs`: `SUN_LUX` and `MOON_LUX` are `pub(crate)` (the mood reads the lights against them).
* `main.rs`: `mod painted_air;` + `.add_plugins(painted_air::plugin)`.

## GPU ms
* **Before** (current `play_log.txt`): timed GPU **0.81 ms** with vsync on (243 s) and
  **1.17 ms** with vsync off (92 s). The volumetric fog never had a timer, so its cost never
  showed. G0 found turning it off changed nothing measurable.
* **After:** waiting on your build. The new pass is timed as **`painted_air`** on the gpu line.
  My estimate is 0.15-0.3 ms at 1080p (two texture reads and about 7 noise lookups a pixel).
  Compare F10 on/off.

## Unverified (Bevy can't build here)
* Copied from `datamosh.rs` / `panini.rs`, which already build: the node shape, bind group
  layouts, MSAA depth variant and `post_process_write`.
* New:
  * `use bevy::render::diagnostic::RecordDiagnostics` plus `ctx.diagnostic_recorder()` and
    `time_span`, copied from Bevy 0.19's `tonemapping/node.rs`.
  * `.before(bevy::core_pipeline::tonemapping::tonemapping)` (re-exported in 0.19).
* Also unchecked: `Color::to_linear()`, `Color::linear_rgba`, and
  `TransformSystems::Propagate` as an ordering set in PostUpdate. `main.rs` already uses that last
  one.
* The camera has no `Hdr`, so the pass works on the shader-tonemapped picture (display-referred).
  That's fine for fog. Bloom (G3) needs `Hdr`; G3 handles it.

## To look at (PLAY.bat)
* Day: soft cream mist in the streets, patchy, thinning above head height. The far city should
  read as painted bands.
* `,` / `.` to 6 h: thick peach dawn mist with the haze pulled in. At night: dark mist, lifted
  under the moon.
* F7 twice: rain air (greyer, closer haze). F10: the pass off, to compare and to read its ms.
* Tune by eye: `MIST_DAY`, `MIST_FALLOFF`, `STROKES`, `HAZE_STROKES`, `GROUND_BELOW_EYE`.
  The ground level follows the camera's height slowly (PLACEHOLDER until G8c gives terrain).

## Next
G3: bloom on (needs `Hdr`) and one low-res light-ray pass (sun, moon, lamps, headlights), the
beams the volume used to carry.
