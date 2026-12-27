# Performance pass and light (27 Dec 2026)

## Her request

"Can you actually do a big performance pass / all around / And I want better lighting all around / I want real bloom and sun rays, sundrenched,
and inside I want like actual shadows / I actually have blender open if you wanted to install all of the light fixtures (polyhaven)"

She was told it would come in three parts, each pushed on its own: 1. performance, bloom and sunbeams; 2. shadows from every indoor lamp;
3. Poly Haven light fixtures through her Blender.

## 1. Performance ("a big performance pass / all around")

Measured in a headless browser without a graphics card, front lawn, 10:30 (triangle and draw counts are the same on any machine; times are not):

| | Before | After |
|---|---|---|
| One shadow refresh (every 5 game minutes, or every 12 m walked) | 49 million triangles, about 20 s | under 1 thousand, about 0.3 s |
| Triangles a frame, looking at the house | 15.8 million | 5.4 million |
| Triangles a frame, looking away over the field | 15.8 million | 4.7 million |
| Time for the world picture, house / field | 8.6 s / 8.2 s | 4.5 s / 5.2 to 5.7 s |

What changed (all in `game/world/index.html`):

* **Shadow pictures** (`shadowDraw`): they use one plain material that ignores where the copies of an instanced mesh go, so every blade and leaf was drawn on
  top of the first. One copy is drawn now. The picture is the same.
* **Drawn in patches, only what is in view** (`PATCHES`, `inView`, `patchTick`): the grass at your feet, the fur layers, the field's blades, flowers' stems, wheat,
  and the woods. House parts out of view are skipped too.
* **Distant trees** (`far` in `FAR`): past 600 m each is one plain shape, past 120 m the simpler tree.
* **Houses are laid down as bare depth first** (`PRE`), within 45 m, so the wood, stone and lamp shading runs once a pixel. The sky is painted last, only where it shows.
* **Shadow look-ups** read one map instead of two while only one sky photo is showing, and walls facing away from the sun read none.
* The canvas no longer asks for antialiasing it never used (the picture has its own).
* **Keeping up** (`adaptTick`): if the frame rate stays under 85% of the cap, the picture's size steps down, never below 70%, and comes back later. If that buys nothing it
  goes back up and stays.

**Not measured:** her RX 580, her phone, fan noise. P shows frame rate, draws and triangles in the game.

## 1b. Bloom and sunbeams ("real bloom and sun rays, sundrenched")

* The world picture now keeps light brighter than white, so only real light sources and sun patches bloom.
* **Beams**: 20 steps along each view ray, at half size, asking the sun's shadow maps at each step. Indoors that is the house's own 2.5 cm map. The air is dustier indoors.
* Sun patches on indoor surfaces are brighter than white.
* J turns beams and bloom off and on.
