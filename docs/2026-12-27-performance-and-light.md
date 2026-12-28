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

## 5. Reflections, second version: the photograph laid on a bare shell

Her words, on section 4: "Window reflections don't need to be broken up by their bars, the reflection can apply to the whole glass area, and the bars simply cover it /
It's one window "reflection" per window frame rather than per pane / Hmm, but Forza Horizon had cubemapped reflections / RX 580 > Xbox 360 / And that didn't have nearly the
level of performance we have / but they looked great and the game ran smooth / While it costs a few more percent before oprimization, maybe it's still worth it in the long run /
UNLESS if we can vectorize the model underneath the floor rather than cubemapping it / It would be surfaces drawn by lines, only the interior / It sounds like that could be super
cheap"

And during the work: "And actually the flat colors wasn't my issue with the reflection, it was how blurry it looked and how it took time to load that model and how every room
has that hard transition trying to load"

* **The shell** (`SHELL`, `shellBuild`, `shellPass`): only the surfaces that face a room, as plain triangles with a colour and nothing else, built once when the house loads, in 4 m blocks.
  It is drawn mirrored under the floor you stand on, now upstairs too, at full size. The room photograph is laid straight onto it.
* **Windows** are one flat pane with the photograph on it. Bars are surfaces in front.
* **No loading, no hard change:** the shell is always there. Two photographs are used at once, this spot's and the last one's: they cross-fade over 0.7 s, and each fills in what the
  other could not see. The nearest spots, next room's too, are photographed ahead of time while nothing else is due.
* Mirrors and window glass still walk the ray through the photograph (section 4).
* **Cost** (no graphics card, 800 x 500): the shell is 29 draws and about 1% of a frame, like the old second house. The rest of the frame was no slower than with section 4.

## 6. Not started: path-traced light, and the wood paneling

Her words: "I wonder if we can strip the house of all of its baked shadows and vectorize those too / Maybe the textures themselves remain untouched and we apply our own layer overtop?
Just trying to think how things can be optimized without sacrificing fidelity, other than an LOD pass, since we haven't touched look.rs and that stuff in Ironclad yet [...] Idk, take it with
a grain of salt / and I'm still not satisfied with the shadows? Like the shadows on the paneling on the stairs is especially weird looking / I think the paneling, the details, make it hard to
create accurate shadows, but idk what to do about it / Maybe the wood paneling needs a full rework in blender to get it to behave like real wood and shadows and stuff / That or maybe
Blender has path tracing we can do? idk"

* The dark outlines on the paneling are not shadows. `creases()` paints them where it finds an edge between triangles, so where the model's triangles don't line up the outline is broken.
* Blender 5.3 installs in the cloud workspace (`pip install bpy`), so light can be path traced there without her PC.
* `victorian_light.png` already is a layer over untouched textures, but it holds only how open each spot is to the sky, and coarsely.

## 7. The lines around the wood panels

Her words: "See the lines around the wood panels / They look off" and "Please double check the wood paneling for the whole staircase, there's probably issues with which polys are being
shaded again"

* **Cause:** `creases()` darkened everything near the endless line through an inside edge, so lines ran past corners, and it skipped any face touching more than four panels.
* **Now:** `tools/house-seams.py` probes the model for true inside corners (44,324 strips, 661 KB, run again if the model changes) and `seams()` draws a thin strip of contact shading along
  each, gone within 13 mm. It covers paneling, skirting, cornices, door and window frames, cupboards and the fireplace. Moving doors have none. `creases()` still sets the grain direction.
* **Double check of the staircase:** all 1372 panel triangles and 727 step triangles have their winding matching their normals, none is baked darker or lighter than its flat neighbours
  (45 of 255 or more), and all sides were looked at in pictures.
* **Seen, not fixed:** 55 odd baked triangles in the upstairs bathroom paneling. Panel frames are one flat piece in the model, so grain runs sideways across the upright boards too.

## 8. Boards, inside-out faces and path-traced light

Her words, with a picture of the access door under the stairs: "fix the upstairs bathroom if necessary and this access door / and then you can do everything else in the bigger ideas as planned /
Go for it". Then: "You can make five cards for me to open in separate chats do drop this to about 20 minutes".

### The access door and the bathroom
* **Correction to section 7:** the staircase check there said no polygon was flipped. That was wrong. It only compared each polygon's winding with its own normal, and here both were flipped together.
  The access door's second leaf is a mirrored copy that was never turned back over. The same fault was in most upstairs bathroom panels, the downstairs toilet's panels and every door slab.
* `tools/house-boards.py` turns each patch of paneling toward the side with more open space. The access door is handled by name, because an open cupboard lies behind it.
* In the rest of the house (ground floor, driveway, most inner walls, some cabinets and tiles) `tools/bake-light.py` turns the faces for the bake only. The game draws both sides, so only the light cared.

### Boards
* "Maybe the wood paneling needs a full rework in blender to get it to behave like real wood and shadows and stuff": every flat face of the paneling and doors (2,333 faces) is cut into 3,178 boards in
  `victorian.glb` itself: rails across, stiles up, sloped rails along the stairs, fields with upright grain. The surface does not move; areas match to 0.01 m2 per part.
* Each vertex of a board carries `_BOARD` (grain direction, board number). `creases()` hands it to the wood shader, so each board is cut from its own part of the scan and is a touch lighter or darker.
* Joints between boards are hairlines in `victorian_seams.bin.gz` (from `tools/victorian_joints.npy`).

### Light
* "That or maybe Blender has path tracing we can do?" and "I wonder if we can strip the house of all of its baked shadows": the old sky-openness bake (`bake-victorian.py`) and the 38 live lamp shadow maps are gone.
  `tools/bake-light.py` path traces in Blender's Cycles, 5 bounces, denoised with Intel Open Image Denoise's lightmap filter, onto one 4096 x 4096 sheet per layer (about 35 dots per metre indoors).
* Layers in `assets/models/light/`: `sky`, `lamps`, `sun_am`, `sun_noon`, `sun_pm`; the three suns are packed into `suns.webp` (`join`). The game loads `sky`, `lamps`, `suns` into one texture array (`LM_T`).
* What stays live: direct sun and its shadows, light switches (the lamp sheet is scaled by how much of a spot's lamplight is on), and the blend between sun layers (`sunShare`).
* Known limits: lamplight is baked with doors shut, so opening a door does not let lamplight through; you and the cars cast no lamp shadows.
* Order when the model changes: `house-boards.py`, `house-seams.py`, `bake-light.py prep`, `hidden`, the five layers, `join`. The layers can run in separate chats (`docs/cards/`).

### Her list of rendering ideas (16:13) and what was decided
* "My game does have fixed sun times / Yeah blob shadows are pretty dated / skip matcaps". Blob shadows and MatCaps are off the table.
* In the code each sky photo has a fixed sun height, but the sun's compass direction turns with the hour (`skyAz`). Fixing the direction per sky as well would let the direct sun be baked too. Not decided.
* "Also wanted to bring up stylizing, and I want to know how Naissence does it": NaissanceE is Unreal Engine 3. Lesson suggested: let corners go properly dark, one strong light per space, haze for scale. Not decided.
* "Another thing Naissence did was sharp lines for light and shadows, and also like nice gradients? shading? so like light takes a real shape? rather than perceivable pixels/aliasing on the edges / So this
  is also partly why I'm a huge fan of vectorized graphics and Star Fox 2". Proposal, not started: draw the sunlight coming through windows as shapes. Every window opening and bar is a rectangle, so a
  spot on the floor can work out exactly whether its line to the sun passes through one. The edge then has no pixels at any distance and can soften the further it is from the window. The bake keeps the gradients.
  "When you're done we'll run the 5 cards in the separate chats": the lamps layer was finished in the lead chat (24 samples, 12 min), so four cards are left.

### The light cards are in (17:26)
Her words: "running the cards", then "all 4 done". `sky`, `sun_am`, `sun_noon` and `sun_pm` arrived at full quality from four card chats (24 samples, 4096 x 4096 each) and were joined into `suns.webp`.
Looked at in still pictures: kitchen at 9:00 and 22:30, hall and staircase at 13:00, stairs at 17:00, upstairs bathroom at 13:00. The draft blotches are gone. Still visible: tiny pale specks along some
panel edges, and the middle of the day in the hall is on the dark side. Not checked on a real graphics card or a phone. `docs/cards/READY` was removed so an old card cannot start a bake by accident.

## 9. After she walked around it (17:46)

Her words: "I ran it btw / there's something that doesn't move with the front door when it opens / make sure lines are clean / and give the wood some more polish / do the things, i'd notice and the next up /
make the grain on the panels more subtle too / I think you should make light placement really accurate and set up the fixtures too (based on room type, bathroom lights go above mirror / blender is open w/ polyhaven"

* **Something that stays when the front door opens:** the hairlines between the door's boards were part of the house, not of the door. `house-seams.py` now writes each door's lines separately (35 doors) and
  `seams()` hangs them on the leaf; bifold closet doors split them between their halves. Doors also gained corner shading, which they did not have.
* **Clean lines:** runs along the same corner are merged (`tidy`), from 44,000 bits to about 20,000 whole lines. The dashes on mouldings were noise in the light: those strips are thinner than one or two dots of
  the sheet. `bake-light.py trim sky lamps suns` averages light along them, smooths the sky and sun-bounce layers, and holds back stray bright dots. It overwrites the layers; the untouched card bakes are in git at `b65744e`.
* **Polish:** upright wood is glossier and reflects the room about twice as strongly. **Subtler grain:** contrast at 45% on the pale panels, 70% on dark wood, and flatter relief.
* **"the things i'd notice":** pale specks gone (above); indoor daylight raised for the dark hall at midday.
* **Regression fixed:** the path-traced light had made the porch and shaded outer walls nearly black by day. Outdoors now adds light the same way as indoors, sun bounce and lanterns included.

### Sharp sunlight ("the next up")
* `tools/house-windows.py` measures 412 openings (111 panes and the shut outside glass doors, split into cells between bars) at 25 depths of their frames, plus five doorways for open doors, into `assets/models/victorian_windows.json`.
* In the game (`WIN`, `windowBoxes`, `windowMap`, `WIN_GLSL`) an indoor spot follows its line to the sun back to the window plane and measures the distance to the opening's edge. No pixels at any distance;
  the edge softens by 9.3 mm per metre, which is the sun's own width. The shadow picture (`HS`) is drawn without sashes and still decides what stands in the light (stairs, furniture, walls).
* No opening on the line means no sun, so light no longer leaks around frames. Trees and hills shade a beam just outside its window. Interior glass doors (kitchen) still use the shadow picture.
* The table of openings is refreshed as the sun moves (beams glide); the big plan 20 times per game hour.
* Mistake made and fixed on the way: smoothing the light sheets first mixed in buried copies of some hall panels and left ragged dark patches (live between about 18:05 and this push).

### "black lines" (18:30) and "please check that lines are CLEAN / You need to look at stuff with more complex geometry up close" (18:44)
* **Black dashes where the skirting meets the floor** (and a black sliver beside a panel by the front door): the indoor/outdoor plan has 10 cm squares, and floor right against a wall could land on a wall's
  square and be lit as if outdoors. The shader now also looks a step toward the eye.
* **Dashed lines:** they were thinner than a pixel and the game had no edge smoothing. The main picture (`WT`) now takes 4 samples per pixel, and corner lines are never narrower than 1.6 pixels but get fainter instead.
* **Gaps and scraps in the chair rail:** every run had been cut at an angle at both ends. Now only ends that run into a wall are; grooves carry on past posts; short scraps and doubled lines are dropped (16,366 lines left).
* **White dots along edges:** faces too thin to own a dot on the light sheet showed whatever lay beside them on it; they now get the light of the nearest surface facing the same way (`trim`).
* **White line under window sills:** a 3 mm crack in the model shows the back of the outside wall, lit by daylight. The siding's back is now dark.
* **Quieter grain** again: 20% on pale panels, 45% on dark wood.
* Checked at 40 to 100 cm: skirting, chair rail, access door, stair stringer, fireplace, sashes, sills. Left: a dark mark about 8 cm long on one skirting ledge and a few under the access door.

## 10. Light fixtures

Her words: "I think you should make light placement really accurate and set up the fixtures too (based on room type, bathroom lights go above mirror / blender is open w/ polyhaven".

* **Models:** seven from Poly Haven (all CC0): Chandelier 01, Chandelier 02, Lantern Chandelier 01, Modern Ceiling Lamp 01, Industrial Wall Sconce, Pull Chain Light Socket, Hanging Industrial Lamp. Imported through her
  Blender, slimmed there (originals of 5,000 to 27,000 triangles down to 1,500 to 9,000), exported to `Downloads\\Manca lights\\fixtures.glb` on her PC. Her Blender scene still holds the originals and a collection
  "Manca fixtures" with the slim copies; nothing of hers was changed.
* **`tools/house-fixtures.py`** hangs 35 fixtures: each from the ceiling found above it, in the measured middle of its room or over what it is for.
  Chandeliers: both front rooms, all bedrooms, den. Lantern: entrance hall (in line with the front door), back hall, three on the landing. Globes: two centred over the kitchen island on longer wires, breakfast
  corner, games room, dressing room, master bathroom. Pull-chain sockets: closets and laundry. Industrial lamps: garage. Sconces above the mirror: downstairs toilet (2), master bathroom (3), bathroom 2 (2),
  bedroom 2's bathroom (2). The old lights were up to a metre off centre, and the kitchen's two were not over the island.
* **Added without being asked for:** framed mirrors in bathroom 2 and bedroom 2's bathroom, which had a sink and no mirror for the light to go above.
* **Kept from the model:** the two big brass chandeliers in the fireplace room and the six porch lanterns.
* **Light:** the lamps layer was baked again with 92 bulbs in their real places, the metal stopping light and the cloth shades glowing it through (`tools/victorian_fixture_shapes.npz`).
* **Switches** turn a fixture's glow off along with its light.
* **Found on the way:** the upstairs ceilings were inside out for the bake, so they were black. `PATCH=third bake-light.py patch LAYER` bakes only such faces over a finished layer; a full bake now turns them itself.
* Fixtures are left out of the reflections' photographs, where thin hanging things come out in rags. So mirrors and floors do not show them.
* **Bifold closets:** lines crossing the fold were left hanging in the air when the doors opened (the same kind of fault she found on the front door). `house-seams.py` now cuts them at the fold.

## 11. Her evening list (20:30 to 20:38)

| Her words | What was done |
|---|---|
| "I am for some reason STILL considering cel shading to cover up aliasing" / "Maybe we can vectorize soft lines onto any edges but not full on comic book / Just enough to straighten it out / It could be matched to color, though, nearly invisible" / "Vectorized lined do not have jagged edges of their own..." | Not built yet. Agreed: no cel shading; soft colour-matched vector lines along real edges, tried in one room first. 4x MSAA is on. |
| "yk how depth was added to flat textures? We need that to affect the reflections too, not super intense and the floor is the least affected because it has the thickest finish" | Wood relief now bends reflections, strongly on upright wood, slightly on floors. |
| "Also, small regress: the gable and back porch areas show up dark again outside" | Caused by the rule that darkened the siding's back (section 9). It now applies only when the eye is indoors. |
| "same issues with the wood panels still prevalent / Maybe we need to isolate this component" / "Some lighting came out splotchy" | Paneling, trim, walls and ceilings get their light evened out over a hand's width as a class of their own (`trim`). Grooves carry on past posts wherever the surface stays at the same depth. |
| "we need to make the planks on the front porch not so long" | 2.6 m planks with staggered ends, front and back. |
| "there's a step in the inside staircase, the kicker, that's darker for some reason" | It lies against another face and baked black: takes the light of the step above (`bake-light.py riser`). |
| "the light fixtures used in the dining area have too much light on the ceiling, and the lights in the front porch need a pass too" | Lamp light is compressed where it is strongest; porch lanterns are warmer and twice as strong at night, off to a trace by day. |
| "hopefully these weird extra lines were removed too" (doors) | Lines at board joints removed from all doors. |
| "other weird dark spot" (foundation) | Inside-out faces outdoors now turn to the side with more sky (`PATCH=fourth`). |

Order after any full bake: `join`, `trim`, `riser`. The layers in the repo named `sun_am`, `sun_noon`, `sun_pm` are untouched by `trim`; `sky`, `lamps` and `suns` are smoothed.

## 12. Edge line test, cursor, history wipe, shimmer (21:15 to 22:20)

| Her words | What was done |
|---|---|
| "can you do the still not perfect things / And also considering whether going back to casting the real model in reflections is better, as if I include an interior designer, it could be subject to change / build that test firs" | Edge line test built first: `tools/house-edges.py` finds the true outer edges by asking whether a face goes on past its own edge; `EDGE` in the game draws them as lines with smooth sides that deepen the colour under them. Fireplace room only, O switches them. For reflections the plan is: the room stays as it is, movable things are drawn as their real models. |
| "Also when I click the game window it doesn't take control of my cursor anymore" / later "Cursor works" | Not reproduced; the first click did lock in a test. A browser refuses for about a second after Esc and the game never asked again. `grab()` now asks up to ten times, one request at a time (two at once made the browser let go and opened the pause menu), names the reason on screen if refused, and a click beside the pause menu resumes. |
| "I didn't notice a difference when pressing O in the fireplace room" | The lines are now off unless O is pressed. Not worth extending as they are. A better candidate: working out how much of each pixel an edge covers and blending the two sides, with no line drawn. |
| "I want no shimmering when I look at the house from the outside from afar" / "And anti aliasing msaa would apply to the textures?" | It does not: MSAA only smooths the edges of shapes. The flicker measured from 10 to 50 m was in the drawn patterns. `band()` gives the share of a pixel a repeating line covers, `calm()` fades each board's own tone out before boards get smaller than pixels. Used for shingles, siding, fence, deck, brick and boards. |
| "Also the LOD is backward? the siding has more detail from afar than up close" | Right: the line of shadow under each siding board was only switched on beyond 12 m. It is now the same at every distance. |
| "image shows where there's clipping and also dark spots on the porch rails" | Eaves: every triangle ran its planks along its own edge, a hair apart, so they jumped sideways; they are now square or at 45 degrees. Rails: 10 square metres of the porch floor's left arm were modelled facing the ground and baked black (`PATCH=fifth`), and balusters are a tenth of a dot wide on the light sheet, so they now take the even light around them (`bake-light.py rails`). |
| (found on the way) | Black specks across the far meadow came from the 4x MSAA added earlier the same day: on blades thinner than a pixel a value is read just outside the blade, goes below 0, and a power of it is not a number. Clamped. |
| "good to leave those tasks for when we build the designer" | Read as: fixtures and furniture in reflections, and their own soft shadows, wait for the interior designer. |
| "wipe the name from github history" | Done. Four commits rewritten, later ones renumbered; today's files are byte for byte the same, and messages, authors and dates were kept. Commit numbers noted before 21:40 on this day no longer match for anything after the lawn commit. |
| "And we'd rebuild the panels..." | Next: the paneling rebuilt as clean geometry, fireplace room first. |

Order after any full bake: `join`, `trim`, `riser`, `rails`.

`rails` lesson: the game blends four dots of the light sheet for every pixel. On pieces thinner than a dot, the three beside the one underneath were never written and kept old dark values: that was the smudging. Any future piece thinner than about two dots needs all four written, the rebuilt paneling included.

## 13. Recheck, no pop-in, performance, player size (28 December, 00:00 to 02:15)

| Her words | What was done |
|---|---|
| "Can you double check every issue fixed today" | New pictures of the spots fixed on the 27th. Holding: paneling, siding, eaves, porch rails, foundation, doors, bathroom lights. Not good enough, and redone: stair kickers (cloudy; `bake-light.py kicks` gives each one soft gradient) and the glow on ceilings (compressed harder on faces that look down). Found on the way: one side of every hollow beam in the upstairs ceiling was baked from the inside and came out black (`PATCH=sixth`); at night, windows glowed orange from inside in rooms you were not standing in. |
| "make every reflection and lighting effect througout the house have no pop-in" | Rooms used to be photographed for reflections when you walked in, one room at a time, switched off in doorways. Now about 40 reflection probes (`PRB`) cover the house. All stay loaded in one layered texture (octahedral maps, 768 px, colour plus distance), each surface blends the two nearest to itself, and a retaken picture is faded in over 24 steps. The mirrored floor fades when you change storey (`shellPass`), the panes ease between street mirror and window (`indoorTick`). Tested by walking a camera frame by frame from the porch to the fireplace room and up the stairs: no jumps other than the camera passing through solid things. |
| "do a performance pass so we can get it on lower end hardware" | (1) Four graphics levels (`TIERS`: High, Medium, Low, Lowest), picked from the graphics card's name, stepped down if frames are late, remembered; Settings has the choice, `?gfx=0..3` forces one. (2) Measured in the hall: about 80% of the drawing time was lawn, grass and trees behind the walls. `portalTick` works out which windows and open doors can be seen and draws the outdoors only inside the box they fill on the screen. (3) Trees behind you are skipped. (4) Shadow pictures only for a sun that is up. (5) With every lamp on, a surface only asks its own room's lamps. |
| "Can we scale the player down now? and push?" | `BODY`: Toy 44 cm (where a game starts), Action figure 30 cm, Pocket 18 cm, Full size. Z or Settings changes it. Speed follows the square root of the size. The step stays at 27 cm so toys can still climb the stairs. Her earlier "scale test should be like 4" could mean a quarter or four sizes: this is both. |

**Not finished or not checked**
- The outdoor culling was compared with the full picture at 6 random spots of a planned 40 (all identical, 0 pixels different) before the run was stopped. If something outside is ever missing through a window, that is where to look; `?noportal` turns it off.
- No frame rate has been measured on a real graphics card. In the software renderer the hall took the same time at High before and after the probes (before culling), and about 40% less at Low.
- Doors move the reflections' distances in one step while the colours fade.
- Small things' cameras can come within 16 cm of a wall; anything nearer than 10 cm is cut away.
- Order after any full bake: `join`, `trim`, `riser`, `rails`, `kicks`.

## 14. Cars to scale, and indoors (28 December, 01:57)

| Her words | What was done |
|---|---|
| "can you make the cars to scale and spawnable in house" | `CARS.scale(BODY.k)`: cars are always as big as the player (a 44 cm toy gets 1:4 cars). The driving is worked out at real size in a world 1/K times as big and only the picture is shrunk, so weight, gears and slides stay as they were; the speed column shows scale speed. Spawning from the Cars menu indoors looks for clear floor on your storey that you could walk to, and says so if there is none. House floors count as hard ground. Paint indoors loses the sun and keeps the room's share of the sky. The polished floor mirrors the real car model (an exception to "good to leave those tasks for when we build the designer", because a car without a reflection looked as if it hovered). At full size a car that no longer fits its room is put away. |

Checked: spawned and driven in the hall, the fireplace room and upstairs; hit walls without passing through; toy and pocket size. Not checked: driving down the stairs, over door sills onto the porch, and through a controller. You can't open doors from inside a car yet.
