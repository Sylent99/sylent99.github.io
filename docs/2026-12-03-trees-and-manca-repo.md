# Handover 2026-12-03: trees rebuilt (wood, leaves, pines), and The Field becomes Manca

Follows `2026-12-02-the-field.md`. Live page: https://claude.ai/artifact/NtDSmTWZbJfeHxrg2iurUD
(last published version 1796269381-8cdf). This repo's `index.html` is that version.

## Every request, and what was done

| Her words | What was done |
|---|---|
| "the grass clumping is still to visible and I want the trees to be like idk can we improve the wood parts and the branches and roots / and can we make the distance haze darker and more realistic / Like dark silhouettes" | Near-strand locks gather much less and lock directions vary less. Shell lock height and tone are more even; default Clump 0.35 → 0.2. New `taperTube()` makes curved, tapering tubes. Trunks flare into buttresses, 6 roots dive into the ground, 6 curved branches each get 2 twigs, roots stay still in the wind. Trees and bark fade into dark blue-grey (0.13, 0.16, 0.22) with distance instead of the bright fog. |
| "Can we make the bark have real depth to it / Like real bark / shadows and all" | Bark mesh displaced by the bark height map, per-pixel bump normal from screen derivatives, deep dark furrows, and per-pixel self-shadowing: 6 steps toward the sun across the bark. |
| "What could this use" | Suggested a clear sun, crown lighting, tree shadows on the ground, layered distance, fewer floating dots, a better sky and a thicker trunk. |
| "I have blender open … making real branches, twigs, and leaves but still keeping a fluffy appearance from afar … as for the wood, it needs more like imperfections and holes" | Built a tree in Blender: skin-modifier skeleton, knots, a hollow, Poly Haven bark. Leaves were started, then stopped: |
| "I actually like that the artifact takes no time to build" | Agreed to keep the page as the place she sees things. |
| "The tree in blender not good / just add some simple branches and furrowing to the artifact, and make the bark texture bigger and show deeper texture / and as for what the leaves look like right now, keep that for the pine trees" | Blender work dropped. Trunk furrows: 7 wide wandering grooves, finer cracks between, uneven bulges. 5 extra lower limbs with twigs. Bark pattern 2× bigger, relief 2× deeper. The hanging-hair crowns moved onto a new `makePine()`. |
| "Just isn't that clear from afar and the bark all the way up is too perfect / And the leaves need to look more realistic like clorophyl and shine with that leaf texture / … for the non pine trees … attach like normal leaves on them and have those blow in the wind? … more spotchy than like needles" | Bark gets large colour patches, grey lichen and dark rain streaks. New `leafMaterial` / `leafCrown()`: instanced leaf cards with a procedural leaf shape, midrib and veins, mottled chlorophyll green with a few yellowing leaves. Each leaf flutters, harder in gusts. Shading follows clump shape (soft from afar), with backlit yellow-green glow, waxy specular and sky sheen. |
| "yes but more and bigger, should fill as much space as the old ones did and the bark texture too pixelly" | Leaves 2.5× as many and 60% larger, in bigger clumps. Bark swapped from a 512 px photo to ambientCG Bark012 (`bark2.jpg` 1536 px colour, `bark_h.jpg` real height map). |
| "more leaves, floofy trees" | More leaves per tuft (×0.75 of the hair count), 14 crown clumps, leaves piled on clump surfaces, normals 72% clump-shaped. |
| "almost / also make the pine needles slightly stiffer" | Leaf shading also follows the whole crown, each clump gets its own tone, sky light on top. Pine hair droops half as much, curls less and moves less in the wind. |
| "try to not have these spaces like that they look like floating leaves and how can we make the look less like grass? So I guess maybe the needles are too long? or... maybe there are too many like loose strands further out" | Leaf clumps sit closer and overlap. Pines: short needle sprays along every branch (bottle-brush). |
| "ehhhhh the pines don't look right / and also make the leaves on the other trees start lower" | Pines rebuilt as `pineFronds()`: flat spruce sprays with a needle comb pattern, a stem, lighter new growth and cone shading, on 16 whorls. The black core balls were removed. Leafy crowns now start lower: lower limbs carry clumps, plus a ring of clumps halfway up. |
| "the other trees look on point / The pines still need more like floof" | Sprays every 10 cm, 6 per set (stacked above and below), plus up and down sprays. Sprays are a third bigger with denser needles. 26 filler sprays near the trunk. |
| "Let's make Manca (The Field) its own repo and keep building on that and sending the artifact" | This repo. The page stays the live preview; the repo mirrors it. |

## Between those: the engine decision

She asked why the page couldn't simply go into Ironclad, whether to port to JavaScript, and what
language to pursue. Decision: JavaScript + three.js. A first JS port of Ironclad's map, look and
camcorder is in `Ironclad\web\` (see Ironclad's `docs/handovers/2026-12-03-javascript-port-start.md`).
Then she chose to make Manca its own project built on The Field.

## Next

- She hasn't seen the floofier pines yet.
- Ideas she agreed are worth doing: a clear sun with long shadows, tree shadows on the ground,
  layered distance.
- Possible later: bring Manca's real terrain into this page (downsampled to fit), then foliage by land
  cover.

## After the repo (same night)

| Her words | What was done |
|---|---|
| "It ramps up my GPU fans can we opimize this" | Frame cap 60 fps (F cycles 60 / 30 / off). Sun shadows redrawn every 3rd frame. Film target capped at 600 lines (was 720). Fur shells 50 → 34; past 14 m only every 2nd shell draws, past 26 m every 4th. Shell patch grid 120² → 96². Near strands 5000 → 3800 locks, 8 → 6 segments. Leaves ×0.5 per tuft on near trees (was ×0.75) and 600 hair-equivalents on the far ring (was 1000); leaves 20% bigger to compensate. |
| "So, what can we port first? The map I guess?" / "Go for it" | **Step 1, the ground:** Manca's real terrain (see below). Steps still to do: 2 grass by land cover, 3 trees by land cover, 4 spawn. |

### Step 1: Manca's terrain in the page

- **Data**, converted from Ironclad's `maps/MancaDisc` (2× downsampled, 9.28 m samples, rows south→north):
  - `manca_h.png`: u16 heights split into red (high byte) and green (low byte);
    h = hmin + v/65535·(hmax − hmin).
  - `manca_cover.png`: land-cover class per cell, grey value = index into `manca.json` `classes`.
  - `manca_colour.jpg`: surface colours.
  - `manca.json`: grid, range and origin.
  - Published pages can't serve `.bin`, hence PNG. Decoded with `createImageBitmap(…, {colorSpaceConversion:'none'})`; checked in Chromium to give the exact u16 values.
- **Origin:** the scene's (0, 0) is a meadow by a broadleaf wood at map (1707, −3692.4) m, 20 m up, ~3.2 km from Ironclad's spawn (which is a shore meadow at 0.9 m). The Field's hand-placed content (trees, pines, flowers, rocks, path) sits around it on the real ground.
- **Code** (`index.html`):
  - The page now loads the map before building the scene (async wrapper; errors show on the start card).
  - `hgt()` and the shaders' `hgtF()` read the map (two triangles per cell, same as Ironclad).
  - The Field's ground is now a 1.2 km sheet that follows you, height in the vertex shader, with slope lighting and the map's colours past ~30 m.
  - Five coarse rings (16 → 256 m cells) reach the map edge.
  - Sea sheet at 0 m.
  - Fur fades out at the shore.
  - Distance fades to dark blue-grey, with the pale horizon only far out.
  - The 18 m wall is gone; deep water blocks walking; hold G to move ×40.
- **Checks:** syntax, the page's logic run in Node with the real map files, all 26 shaders compiled in WebGL2 (0 errors). Not yet seen running.

### The Magnolia ("Ooh can you add the house now")

| Her words | What was done |
|---|---|
| "Ooh can you add the house now" | The Magnolia (Sears No. 2089, as built 1918) stands 10 m south of the start, front facing you. |

- **Where the house comes from:** Ironclad's own build, `cache/houses/sears-magnolia-2089-as_built-1918.hlod`.
  - That's the house_plan output: 4 detail levels, 32 roles.
  - Level 0 (full, with the whole interior) is used: 95,854 triangles.
  - Packed into `magnolia.png` (u16 positions over the house's box, i8 normals, u16/u32 indices, read back from RGB bytes) plus `magnolia.json` (box, per-role offsets).
  - The mesh frame has grade at z = 0 and the first floor 0.91 m above it, which was found by checking the floors; the local frame used is x = plan x, y = plan z, z = −plan y.
- **Placement:** `HOUSE = {x 5.6, z 14.8, rot π}`. The front wall line is at world z 14.8, the porch reaches z 10, and the back is at z 27.6. The spot was chosen for at least 6 m clearance from every hand-placed tree and pine. Grade = the highest ground under the footprint, and a foundation skirt fills the slope below.
- **Materials:** one shader per role.
  - 1918 palette: white trim and sash, white lap siding, red brick, oak/pine board floors, plaster walls, tile in the wet rooms, dark shingle roof, stained birch and pine trim, brass fixtures.
  - Procedural patterns are box-mapped in house space (siding, brick, boards, shingles, plaster, tile, grain).
  - Sun shadows; rooms get a dimmer, warm ambient; lamps glow.
  - Glass is a separate transparent Fresnel material.
- **Clear ground:** fur, near strands, flowers, wheat and rocks are removed inside the footprint (+0.4–0.8 m), in the shaders (`inHouseF`) and at placement (`inHouse`).
- **Walking in and up:** a 10 cm grid in house space holds floor heights (up-facing triangles) and wall height ranges (vertical triangles). Door leaves, lamps, foliage and ceilings are skipped, so doors are walkable. You can step up 0.45 m, walls count between knee (+0.4) and head (+1.6), with a 0.22 m body radius and sliding along walls.
  - Tested in Python with the same rules: from the front walk you reach the porch steps (0.18 / 0.37 / 0.18 m), the first floor, the stairs, the second floor and the attic stair.
  - With +1.75 head height the stair stopped at the landing because of the floor edge overhead, hence +1.6.
- **Checks:** syntax, logic run with the real data, 58 shaders compiled (0 errors). Not yet seen running.
- **Not done yet:** door leaves are drawn but you pass through them (no opening animation). Furniture comes from the cache as it is. There are no room lights casting light yet.

### More from Ironclad, then trees and surf

| Her words | What was done |
|---|---|
| "What else can we port?" | Listed candidates: camcorder, night, grass and trees by land cover, the other houses and their three lives, room lights, doors, surface sounds, painted air, the mountain town. |
| "Okay, go for it" | Done in this order: **camcorder and night** → **grass and trees by land cover** → **the six abandoned houses**. |
| "Can you make all of the trees the right kind then add nice foamy crashing sea" | The distant trees became the same two kinds as the near ones; the sea now has waves that break into foam on the shore, with surf sound. |

**Camcorder and night**
- The camcorder uses `camcorder.rs`'s numbers: drift 0.45° at 0.11 Hz; creeping zoom after 3 s still, up to 22%, uneven steps; lagging exposure 0.9 stops / 1.6 s / 0.55 bounce, through a `gain` uniform in both camera passes; flashlight on 1.
- The flashlight is `flashL()` in the shared SHADOW snippet, added to the ground, fur, strands, bark, hair, fronds, leaves, house, tree fur and surf.
- Time of day: T is +1 h, starting at 17:30 to match the old sun. The sun moves around, a `night` uniform drives a night grade in the camera pass (dark and blue, keeping highlights so lamps and stars survive), and the sky gets stars and a moon opposite the sun. Shadows stop at night.

**Grass by land cover**
- `grassAt()` gives a bilinear length factor per class:
  - meadow 1, field 0.9, riparian 0.85, marsh 0.8, heath 0.7, town 0.5, alpine 0.45;
  - broadleaf and mixed 0.4, conifer 0.3;
  - rock, scree, basalt, beach, snow and water 0.
- `bareAt()` blends rock texture, sand and snow into the near ground.

**Trees by land cover**
- A jittered 7 m grid over the map. Density per class: broadleaf 0.55; mixed 0.5 (half spruce); conifer 0.6 spruce; riparian 0.25; meadow 0.012; heath 0.03; alpine 0.06 spruce. There are no trees near houses or water.
- A pool of 14 full leafy trees (2600 hair-units of leaves each) and 12 full spruces follows the nearest spots within 220 m; trees stay put while still wanted.
- **Distant trees:** two bands, rebuilt as you walk.
  - The band within 260 m is rebuilt whenever the pool changes; the 260–1000 m band every 40 m.
  - First these were domes and spires. After "make all of the trees the right kind" they became:
    - leafy crowns of 13 (5 far) lumpy clumps with blotchy leaf shading, coming down low like the near trees;
    - spruces of 8 (5 far) drooping, ragged-edged tiers with needle shading.

**Houses**
- Six abandoned houses (2026 versions from `cache/houses/*-abandoned-2026.hlod`): Queen Anne 1891, Sears 1908 p41/p49/p63, cedar shed 1976, neo-deco 1994.
  - Placed on flat open spots 230–530 m out, each facing the start; footprint plus 12 m all meadow/field/heath, less than 2.5 m of rise, forest edges preferred.
  - Each is packed like the Magnolia (`house_<name>.png/json`, grade at local y 0).
- Generic `HOUSES` list: footprint tests for up to 8 houses in the shaders (`hxfA` / `hboxA`), and one walking grid per house.
- An `age` uniform gives grime, water streaks and fading on the abandoned ones.
- New roles mapped: `light.off`, `wall.peeling`, `prop.plywood`, `trim.walnut`, `trim.gold`, `floor.carpet(_stained)`, `floor.vinyl_worn`, `floor.marble`, `cladding.vinyl` / `stucco` / `cedar`, `wall.cedar` / `stucco` / `paneling`.

**Surf**
- A 760 m mesh follows you, drawn only when open water is within 420 m.
- Distance to shore = depth ÷ seabed slope, from the height map. Crests run shoreward (16 m wavelength, 7 s period), grow in the shallows (amplitude 0.14 → 0.69 m), break under 1.8 m depth and wash up to ~6 m onto the sand.
- Shallow water shows the map colour of the sand beneath it.
- Foam: crest, whitewater behind it, drifting lace, and the waterline wash.
- Sound: a low roar swelling with each wave and a hiss of the wash, louder the closer you are to the water (nearest water sampled every 30 frames).
- The nearest sea from the start is ~480 m away, roughly toward the evening sun and a little right.

## Tree LOD and volumetric clouds

Request: "yeah the lod distance and the pop in is still rather poor / And maybe we can port the skybox/volumetric clouds too now"

**LOD and pop-in ("the lod distance and the pop in is still rather poor")**
- Before: 14 full leafy trees and 12 full spruces swapped straight to far stand-ins, so dense woods turned into domes about 20 m away, with a hard pop at the edge.
- Pools are now 80 leafy and 64 spruce trees, out to 150 m.
  - They are cloned from the 14 and 12 built shapes; clones share meshes, so memory barely grows.
  - Each map spot picks its shape and rotation from its own hash (`vf`, `rot` in `treeAt`), so a tree keeps the same look when it re-enters the pool.
- **Leaves thin with distance instead of popping.**
  - Each crown's leaf and frond instances are shuffled at build time (`lodInst`) and given a rank `aK`.
  - The shaders keep only the share `keep` and grow the survivors by 1/√keep, so the crown stays as full.
    - Leafy: `keep = clamp((12/d)^1.3, 0.1, 1)`.
    - Spruce: `keep = clamp((14/d)^1.2, 0.2, 1)`.
  - Each frame, `treeLOD()` hands a tree a geometry that draws just enough of the shuffled list (tiers 1, .6, .35, .2, .12), so hidden leaves cost nothing. Total leaf count is about what the old 14 full trees drew.
- **Wood:** every tree is built with a full and a low-poly twin of the same shape (`TT` → `addWood`, about 10× fewer vertices). Full wood within 16 m, low beyond.
- **No hard edge to the far stand-ins.**
  - The pool's reach is measured every stream update, and a 18 m fade band sits just inside it (`U.lodR`, eased toward its target).
  - In that band the real tree dissolves with a screen dither while its stand-in dissolves in on the same pattern. Stand-ins for pool trees are flagged by a negative scale in `aT.w`.
  - Bark for spruces uses its own material twin `barkPM`, so it fades on the spruce band.
- Shadows: only pool trees within 50 m are drawn into the sun shadow map.

**Clouds ("maybe we can port the skybox/volumetric clouds too now")**
- Ported Ironclad's `sky.wgsl` volumetric clouds into the sky shader, replacing the flat 2D cloud layer.
  - A slab from 1000 to 3200 m is raymarched in 18 steps from wherever the camera is, with a per-pixel jitter.
  - Noise: 4-octave 3D fbm with flat bottoms and rounded tops; drift 6 m/s on the wind.
  - Two light steps toward the sun (or the moon at night) give the clouds their own shading; far clouds fade into the horizon haze.
- Coverage: 0.42 by day, rising to 0.8 at night (Ironclad's night 0.95 hid the moon and stars entirely). The moon and stars sit behind the clouds.
- Cloud shadows on the ground and grass now come from the same clouds (`cshade`: slab thickness toward the sun), instead of a separate 2D noise.

**Checks:** syntax OK; all 442 shader stages compile in WebGL2. The page was not run here (no three.js offline), so tuning is by reasoning. Things to look at: thinning visible on near trees, dither shimmer in the fade band, cloud brightness.

**Fix: "I can't move or anything"**
- Cause: a precedence slip in `treeLOD()`: `t.leafFull||(t.leafFull=…).userData.tiers` returned the geometry itself from the second frame on, so `tiers[0][1]` threw and the render loop stopped on frame 2 (a frozen picture, no movement).
- Fixed to `(t.leafFull||(t.leafFull=t.leaf.geometry)).userData.tiers`.
- `index.html` in the repo had been put back to the pre-LOD version on disk (newer timestamp, same bytes as before this step); the fixed LOD + clouds version was written over it.

## 2026-12-04: folder reorg + play fix

Folder reorganized: `map/` (manca.json + images), `textures/`, `houses/`, `audio/` (cues.json,
footsteps, kenney pack, CREDITS.md); all paths in `index.html` and `audio/cues.json` updated and
verified over HTTP (every referenced asset returns 200). Shaders stay inline — the live artifact
is a single self-contained page. `PLAY.bat` now starts the server first and waits for the port
before opening the browser (the old order raced: browser could hit 8018 before Python bound it).
