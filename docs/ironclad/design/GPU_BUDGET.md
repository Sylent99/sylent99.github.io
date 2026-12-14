# GPU budget: shadows to the horizon, sound on the GPU

Decided with Beatrice, 2026-11-16 (question rounds in chat). This is the game's identity:
**paper, Phong lighting, extreme shadows, extreme audio depth, and LOD that rises in first person.**
Shadows to the horizon and far draw distance are expensive and that is accepted. The job is to make
them cheap enough, not to cut them.

## The split
* Roughly **half the GPU for pictures and half for sound** (`docs/design/GPU_BUDGET.md`, this file).
  It is not a literal 50 %: each side gets measured milliseconds per frame, shown on the `perf.rs`
  counter (`gpu` line) and in every play-log line, so the split is visible and tunable.
* The frame budget stays 8.3 ms (120 fps), worst frame included.
* Graphics savings come first, because they free the time sound will use.

## Shadows: three rings
| Ring | Reach | Look | How |
|---|---|---|---|
| Near | play: current cascades | sharp cel edge (paper) | Bevy cascades as now |
| First person | **~30 m round her, reaching further where she looks** | **real**, not paper | see "First person is real" below |
| Far | **to the horizon (several km)** | **soft and painted** | one extra low-res shadow map from the sun, drawn from simple shapes, blurred in `clean_lod.wgsl` |
| Moving far things | wherever they are | soft painted blob | a projected blob under far cars and people (not in any map) |

Far ring details:
* **Sun moves smoothly** (day cycle), so nothing is baked forever. The far map is redrawn a few
  times a second (not every frame), and the two latest maps are crossfaded so shadows glide.
* **Casters:** buildings and houses (the saved LOD shells from `house_plan::lod`), trees (cheap
  cone / blob stand-ins), terrain. Overhangs matter, so buildings use a real shadow map, not a
  height trick.
* **Terrain** has no overhangs, so hills can use a horizon map built at load (per direction,
  interpolated for the sun's heading): near-free shade across valleys.
* **Long golden-hour shadows are the point:** the far map must reach casters well up-sun of what
  you see (a hill kilometres away shading the town at sunset).
* Draw distance goes out to the horizon; the haze (currently ending ~520 m) moves out with it.
* Built with a normal Bevy camera rendering a depth picture into an image (its own render layer
  for the simple shapes), so no render-graph work is needed.

## First person is real
The character and the world are paper. **First person is what's real to her**: seen through her eyes,
the world stops being an illustration. In first person the near shadows are physical, not cel: soft
penumbras, contact shadows where things touch, real materials (the `real` layer `clean_lod.wgsl`
already has within arm's reach). Third person stays paper. The LOD rising in first person is part
of the same idea: reality is the expensive part, and it is spent where she is.
* **How far:** about **30 m** round her (the house and yard), and **further where she looks**:
  the centre of her gaze is real past 30 m, the edges of her view turn back to paper sooner.
* **Sound uses the same boundary:** what is real looks and sounds real (clean, natural); what is
  paper sounds simulated (the mixer's `unreal` crunch rises past the boundary). One reality field
  drives both `clean_lod.wgsl`'s `real` layer and every voice's `unreal` amount.

## One GPU ray tracer for far shadows and sound (preferred over a far shadow map)
90s-style ray tracing (simple shapes, Phong, hard rays) is real-time on today's GPUs. One compute
pass traces the simplified world (LOD shells, tree stand-ins, terrain) at low resolution: shadows
to the horizon with no cascades, overhangs for free, a moving sun costs nothing extra, and the same
tracer and world serve the sound rays. The far shadow map above is the fallback if it is too slow.

## Fog (replaces the always-on volumetric haze, decided 2026-11-16)
The raymarched `VolumetricFog` (`car_lights.rs`, full screen, 24 steps) goes. In its place, all
painted and cheap, worked out per pixel in the map shader or one combined pass:
* **painted distance haze:** the far world melts into a painted colour, like older games;
* **ground mist:** low fog in streets and valleys, thinning with height;
* **painted light shafts:** sunbeams, moonbeams and headlight cones as painted shapes;
* **moods:** the fog thickens at dawn, at night and in rain.

## Night
All of these cast shadows, each one budgeted and measured:
* the **moon**, using the far ring like the sun;
* **headlights**;
* the **nearest few streetlamps** (the rest glow, as `perf::light_budget` does now);
* the **flashlight / camcorder** light in first person.

## Sound on the GPU (shares the simplified world)
* The same simple shapes the far shadows use (LOD shells, tree stand-ins, terrain) are what GPU
  sound rays bounce off: echoes, reverb tails, walls muffling, sound round corners.
* Every element makes a noise: GPU synthesis for the many sources (leaves in the shared wind,
  hum, surf, birds, insects); footsteps and the board stay on the CPU (frame-exact).
* Free or self-made content only (Kenney CC0, Freesound CC0/CC-BY, own recordings, synthesis).

## Order of work
1. Measure: per-pass GPU timings (`perf.rs`, done 2026-11-16) and a play log with F9 / F10.
2. Cut the measured biggest costs without changing the look (volumetric air, prepasses, the map
   shader's per-pixel taps are the suspects).
3. Far shadow ring, then terrain horizon map, then far blobs, then night lights.
4. GPU sound on the freed time.

## Open
* Which lights and passes cost what on the RX 580: waiting on the first timed play log.
* How many streetlamps can cast shadows at once (tune against the counter).
