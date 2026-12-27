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

## 2. Indoor shadows ("inside I want like actual shadows")

* Each of the 38 lamps has its own shadow map (`lampShadows`, `LSH`). The house is pictured all the way round from the lamp, as distances, and unfolded into one 384 px
  square of a shared sheet (2688 x 2304). One lamp is taken a frame, nearest first, and taken again while a door within 7 m moves and once when it stops.
* Lamplight now reaches through open doorways into the next room, up to 8 m, wherever the lamp can really see. It used to stop at the room's edge.
* The lamp fittings are left out of their own shadows (render layer 4 is everything that stops lamplight).
* The house material was already at the 16 texture limit, so the two sun maps of the house now share one texture (`HS.rt`, side by side).
* **Night.** The Analog look darkened the whole picture at night except pixels of lamp orange, which turned shaded lamplight into hard-edged blotches. Now only the
  open air is darkened (it asks the indoors map), and rooms are lit by their lamps, a dim blue fill and faint moonlight. The other three looks (V) still use their own
  camcorder night, which darkens rooms too.

**Not checked:** a real graphics card, the phone, cars indoors (cars cast no lamp shadows, and neither do you).

## 3. Light fixtures ("install all of the light fixtures (polyhaven)")

Not started. Blender answered on 27 Dec (default cube scene, Poly Haven switched on). Later the same night the connection to her PC's Blender was gone from the session.
Candidates found on Poly Haven, all CC0: Lantern Chandelier 01 (Victorian brass), Chandelier 01 to 03, Modern Ceiling Lamp 01 (glass globe), Industrial Wall
Sconce, Street Lamp 02 (Victorian wall lantern, for the porches), Mounted Fluorescent Lights (garage).

## 4. Reflections: room photographs with depth, instead of a second house

Her words: "Hey so I was wondering if the second copy of the house under the floor can be turned into a high resolution cubemap that responds to where you are in the
house but it acts like AR rather than creating that actual second space. But having created it made perfect reflections, just gotta make them look higher res and less
taxing on performance"

* **Before:** the house was drawn again upside down through the ground floor every frame (`mirrorPass`), at half size, in flat colours. Removed.
* **Now** (`roomShot`, `PHOTO`, and `photo()` in the house shader): a picture all the way round, 1024 px a side (512 on phones), in full quality with textures, lamp shadows and
  sun patches, plus a second one holding how far away everything is. A polished floor or mirror walks its reflected ray through the picture until it meets what was really there,
  so the reflection stays pinned to the right place as you move.
* **Responds to where you are:** there are clear spots about 2.5 m apart in every room (`room.probes`). The nearest one you can see is used. The last 6 are kept (3 on phones).
* A new spot fills in over about 20 frames; until then the last one is still shown. It is refreshed when a lamp, a door near it, or the time of day changes, over about 50 frames.
* Upstairs floors and the bathroom mirrors use it too. They only had the soft 256 px picture before.

**Cost, measured without a graphics card at 800 x 500.** The old second house was cheap: 70 draws and about 1% of a frame. So this is **not** a big saving while
standing still: no second house, but the ray walk costs a few percent. Taking a photograph is about 5 frames' worth of work, spread out.

**Known limits:** one photograph cannot see behind things, so a reflection can smear at the edge of a counter or behind the banister. Window reflections are a little broken up by
their bars. Cars, you and moving doors mid-swing are not in it. Not checked on a real graphics card or phone.
