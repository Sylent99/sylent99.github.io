# 2026-11-16 GPU timing (start of the GPU budget pass)

Goal: free GPU time for a GPU audio system (Beatrice wants roughly half the GPU for sound).
PC: Radeon RX 580 (Vulkan), i7-8700.

## What the play log showed (play_log.txt, vsync on, 60 Hz)
* CPU (game systems) ~3.5 ms; frames 16.7 ms, often 19-21 ms (48-52 fps) late in the session.
* 1338 of 1784 one-second lines average over 18.5 ms; worst frame 30-55 ms nearly every second.
* fps never went above 61, even with F9: `pixel_post::frame_cap` capped every frame at 60.

## Changed
* `perf.rs`: `RenderDiagnosticsPlugin` added; `gpu_passes` lists the costliest render passes once a
  second (counter line 2 + every play-log speed line: `| gpu X ms: pass ms, ...`).
* `pixel_post.rs`: the 60 fps `frame_cap` is removed entirely (the target is 120 fps minimum;
  there was never meant to be a cap). Vsync (F9) is the only limit now.

## Unverified (Bevy can't build in the sandbox)
* `RenderDiagnosticsPlugin` path (`bevy::render::diagnostic`), `Diagnostic::path().as_str()`,
  `Diagnostic::smoothed()` in 0.19. Pass names come from Bevy; custom passes (datamosh) have no span yet.
* Whether the RX 580 driver exposes timestamp queries inside passes (if not, the gpu line stays empty).

## Suspects to measure next (always on in play)
* Volumetric fog (`car_lights::volumetrics`): full-screen raymarch, 24 steps, 260 m box, sun + moon.
* Depth + normal + motion-vector prepasses (ink lines, datamosh) and the datamosh pass.
* `clean_lod.wgsl` per pixel: ~19 prepass taps (`depth_shade` 9, `line_art` ~10) + shadows.
* Sun shadows (2 x 2048 cascades) and headlight spot shadows.
