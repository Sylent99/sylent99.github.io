# Forbidden Fields: epic clouds and a real atmosphere (2026-12-09)

**STATUS:** the lighting, sky, fog, air pass, stars and moon are as in 9e49aa2 (before this day). Only the new cloud shapes are live (see the last rows of the table). The physical sky, haze, light shafts, fog removal and new stars described below are NOT live; their code is in commits 0434bfc and b7878de.

Handover for the next chat. The game file is `forbidden-fields/index.html`; everything below lives in it.

## Requests, word for word, and what was done

| Beatrice's words | What was done |
|---|---|
| "Sylent99.github.io / Open an artifact for the html so I can test it in here" | Published the whole `forbidden-fields` folder (page, map, textures, houses, audio) as a claude.ai artifact so the game runs in the side panel with its own files. Also pushed to GitHub as usual, so the live site has it too. |
| "I want the most epic clouds and realistic atmosphere haze" (sent with six photos: towering cumulus, congestus, a tower seen from above the cloud deck, a golden anvil at dusk, light through cloud gaps) | Replaced the old 1000–3200 m cloud slab with a full volumetric cloud field and a physical sky, and replaced the painted mist (B pass) with real aerial perspective plus light shafts. Details below. |
| "The lighting is all off and there's the wrong title screen / I'm confused" | The artifact held only the game page, so it opened on the game's own fallback card, not the hub. The live site still had the old version because the push had been blocked. Explained both. |
| "Check the Github" | GitHub was unchanged (last commit 12:48), so the live site was still the old lighting. |
| "Um, push it, but bring back the old lighting, it's too exposed or something" | Kept the new clouds and the physical sky. Put back the old B air pass (sky-only mist) exactly as it was in commit 9e49aa2, and the fixed pale-blue fog colour. Removed the Haze and Light shafts sliders. Toned the sky and clouds down (sky exposure 1.15 → 0.85, cloud sunlight ×1.7 → ×1.35). Pushed, and republished the artifact as the whole site (hub start screen + game). |
| "Then why isn't it pushed. / The game isn't updated still" (and earlier: "I said there is no link of that kind the game runs on the home page", "STOP ADDING THE FUCKING LINK") | It was pushed (0434bfc, Pages deploy 13:44); her browser kept the old game file cached inside the hub. Hub now loads the game as `forbidden-fields/?embed&v=<time>` so a stale copy is never used (35be198). NOTE: never point her to a separate game address; the game runs on the home page. |
| "There's still fog on the ground and the toggle is still there / In fact it doesn't even affect the sky at all / and the clouds turn totally invisible at night and can we improve the stars / like idk some of it's visible but's just idk" (screenshots: night sky with grid-pattern stars, faint clouds; afternoon cloud) | Removed every pale fog mix from the world shaders (16 `mix(c,fog,…)` lines: ground, far terrain, grass, flowers, trees, houses, sea). Turned the painted-air pass off and removed the B key. Night: moonlight on clouds ×4 (1.5,1.75,2.4), night ambient on clouds, deeper blue night sky (.009,.014,.032), so clouds read as silver/grey against the sky. New stars: three random layers on the sky sphere (no more grid pattern), varied size, colour and twinkle, plus a faint Milky Way band with extra faint stars in it. The dark distance fade on far terrain (to .13,.16,.22) is kept. |
| "This is noon / the lighting is still fucked" (screenshot at noon: orange band on the horizon, dim scene, dark house) | Started a fix: the old sky colours behind the new clouds, and the ozone term removed because it was turning the horizon orange. Began a test render without telling her first. She stopped it. |
| "And then you say nothing. Fuck off / I want my old lighting back" | Put `forbidden-fields/index.html` back exactly as it was in 9e49aa2 (before today), and pushed it (598b1eb). That removes the new clouds, the stars and the fog removal too. The hub's always-fresh game loading (35be198) stays. LESSON: tell her what you are about to do before any long-running step; never go silent. If clouds come back, keep every lighting/sky/fog value as in 9e49aa2 and change only the clouds, then let her test before anything else. |
| "Now bring in the now cloud formations" | Told her first what would change and how long it would take. Starting from the reverted file (9e49aa2 lighting), added back only the new cloud shapes: the worker-baked Perlin-Worley/Worley/weather noise, the `cden` cloud field (flat bases at 1350 m, puffs plus towers), ground cloud shadows from the same field, and a half-res clouds pass with temporal blending. The clouds are lit with the OLD clouds' colours (`lc`: cream to orange at low sun, moon blue at night; the old sky-blue ambient) and fade into the horizon as before. The sky dome is the old one (old gradient, sun glow, old stars and moon); it now lays the clouds pass's picture over the sky instead of marching the old slab. No physical sky, no fog changes, no air pass changes. Coverage 0.5 by day → 0.72 at night; Top height default 0.82. Checked in headless Chrome: no errors, old blue sky with the new clouds. Pushed. |
| (pasted the transcript of SimonDev's video on how big-budget games render clouds, mid-work) | Checked it against the build. Every technique it covers is in: Beer's law march, light march toward the sun, dual-lobe Henyey-Greenstein, Beer-powder, Oz multi-scatter octaves, tileable Perlin-Worley in a 3D texture, coarse steps that backtrack into fine ones, half resolution. The build also adds the Frostbite temporal reprojection the video skipped. |

## What changed

### The clouds (Nubis / Horizon Zero Dawn recipe)
- **The noise is baked at load, in a Web Worker** (`cloudBakeAll`, at the top of the module script), so it doesn't freeze the page. If workers fail, a smaller 48³ bake runs on the page instead.
  - Shape 80³ RGBA: R = Perlin-Worley (the billows); G, B and A = Worley fbm at rising frequencies (erosion).
  - Detail 32³: Worley fbm (the cauliflower skin and wispy bases).
  - Weather 256²: R = where clouds are (clumped cells with clear gaps); G = how tall they grow.
  - The old `map/cloud128.bin` is still unused, as before.
- **The cloud field** (`CLOUD_GLSL`, function `cden`):
  - Flat bases at 1350 m.
  - Fair-weather puffs are 0.8–1.6 km deep. Where the weather map says "tall", towers grow up to about 10 km (J panel, "Top height").
  - Round heads, flat bottoms, and the earth's curve, so far clouds sink toward the horizon.
- **The sky pass** (`SKYPASS_FRAG`, drawn by `skyPass()` before the world each frame):
  - Half resolution, into a half-float target.
  - A jittered march. Coarse steps back up and switch to fine steps when they hit cloud.
  - Six light samples toward the sun, three multi-scatter octaves, a forward + back Henyey-Greenstein phase (silver linings), and powder darkening on thin edges.
  - Ambient goes from a dark ground-bounce under the clouds to sky blue on top, so the bellies are grey.
  - Each frame blends 88% into last frame's result, looked up by view direction, so the noise settles. The T key resets the blend.
  - Far clouds fade into the sky colour (aerial perspective, about 38 km).
- **The physical sky**: Rayleigh + Mie + ozone single scattering (Nishita). The same maths runs in GLSL and in JS (`atmSky`, `atmSunTrans`).
  - Sunsets come out of the physics: the sun is reddened through the air, so the clouds go gold and orange on their own.
  - At night there is moonlight on the clouds and a faint night sky. The stars and the moon are unchanged.
- **The dome** (`sky` mesh) now only shows the sky pass at full sharpness. It adds the sun's disc, the stars and the moon, and lets the clouds cover them.
- **The cloud shadows on the ground** (`cshade`) use the same cloud field, so they match the clouds overhead. They are also cheaper than before.

### The air (B key) — REVERTED later the same day (see the requests table); kept here for the record
- **Real aerial perspective**: Rayleigh + Mie haze that thins with height, integrated along each pixel's ray in closed form from the depth buffer.
  - Near things (the field, and the woods out to about 150 m) stay essentially clear.
  - The haze builds over kilometres: far terrain and the sea go blue and soft, and warm at sunset.
- **Light shafts**: a screen-space walk toward the sun counts the open sky that isn't behind cloud. Facing the sun, rays stream through the trees and the cloud gaps.
- The old painted mist band on the sky is gone; the physical sky's horizon replaces it.
- **The world's own fog colour** (`FOG`, which every material uses) now follows the real horizon colour for the hour, instead of a fixed pale blue.

### Controls
- J panel: all the existing cloud sliders still work.
  - Coverage
  - Billow size
  - Thickness (extinction)
  - Top height (how tall the towers get)
  - Top brightness (sunlight)
  - Base darkness (ambient)
- A new "Air" group: **Haze** (0–4, default 1) and **Light shafts** (0–2.5, default 1).
- Coverage at night now rises from 0.5 to 0.72 (it was 0.52 to 0.8).

## Checks
- The module script parses. The whole game ran in headless Chrome (SwiftShader) with no shader errors and no page errors. Screenshots at 17:30 and in mid-afternoon showed:
  - towering lit cumulus with grey bellies;
  - blue distant hills;
  - the gold horizon.
- Not measured on the RX 580. The sky pass is the new cost. If it's slow, these are the levers:
  - fewer iterations in `for(int i=0;i<110;i++)`;
  - a bigger coarse step (the `Dc` divisor, now 40);
  - 5 light samples instead of 6;
  - the sky pass at a third of the resolution instead of half (`WT.width>>1`).

## Things to look at next
- Fine horizontal banding can show inside big clouds before the blend settles.
- If towers feel too common or too rare, change the weather G threshold in `cden`: `smoothstep(.5,1.,w.y)`.

## Website backdrop (same day, later)

| Beatrice's words | What was done |
|---|---|
| "I have an idea for the website back drop where the red is, maybe we can make it like a bunch of words repeating or something you feel?" | Hub `index.html`: the dark red area either side of the black column now has a backdrop of words, tilted 7°, behind the column (`.bgw`). Rows alternate between big "SERENDIPITY" in Eskargot (#430810 on the #2a0306 red) and small mono "manca · sylent interactive ·" (#5a0d15). Rows drift sideways slowly in alternating directions (140 s / 110 s per loop) and stop under reduced motion. `.wrap` got `position:relative;z-index:1` so it stays on top. Checked at 1920×1000 in headless Chrome. Pushed. |
| "Yes but make it so they look like it's one consistent pattern for the whole page and maybe just make it the Sylent Interacticive logo but keep the colors" | Replaced the word rows with one even, staggered grid of the Sylent Interactive logo (`logo.svg`, 200 px wide, 270 px column pitch, 140 px rows, every other row shifted half a step), tilted 7°. The whole grid drifts slowly as one piece, diagonally, looping every 60 s, and stops under reduced motion. Blended with `mix-blend-mode:overlay` at 0.7 opacity so it stays in the red's own colours: dark red panels, lighter red letters. Checked at 1920×1000. Pushed. |
| "Ooh I like the one on the right, it's like bricks" | No change. Explained that the staggered rows make the brick look, and offered to make it more brick-like. |
| "Oh so you know those hacker screeens that say 0s and 1s in green, kind of falling yk, "the matrix" "the mainframe" is there anything we can do like that so maybe it's a scrolling pattern or looks like it's falling without moving" | Told her the plan first. The logo wall is now still: no drift and no tilt, staggered brick rows, built in JS from absolutely positioned `<img>`s and rebuilt on resize. "Matrix rain": the wall is cut into 90 px columns. Each column holds a lit copy of the same bricks (`filter:brightness(1.9)`, overlay blend), shown only through a 40vh gradient mask that falls from top to bottom, each column at its own speed (4–11 s) and phase. So light falls while the bricks stay put. Kept the red: `.bgw` has the #2a0306 background with `isolation:isolate` so the overlay blends against the red. Under reduced motion the rain is hidden. Checked with two screenshots 1.5 s apart: streaks moved, bricks didn't. Pushed. |
| "Hmm, the animation might cause lag or worsen load times or no / If not, give it a push" | Load: no extra download, since `logo.svg` is already on the page and loads once. Lag: the falling streaks repaint the backdrop every frame, which could take a little from the game. So the rain now pauses (`.bgw.rest`) the moment the game starts. Also fixed a bug from earlier today: the cache-busting comment had swallowed `game.title='Manca'`, so the game frame had lost its title. Pushed. |
| "It looks okay, but not as good as the diagonal one we had for the paterns I guess / Maybe making it look like it's moving diagonally could be a cool effect" (screenshot: still, untilted brick wall) | Brought back the tilted (−7°) staggered logo pattern from 9659a95 and dropped the falling-light columns. The whole pattern drifts diagonally as one layer (`translate(270px,280px)`, one brick step per loop), faster than before (32 s instead of 60 s), with `will-change:transform`, which is cheaper than the falling columns. It still pauses when the game starts (`.bgw.rest .t`) and stays still under reduced motion. Checked with two screenshots 1.5 s apart: the pattern moved diagonally. Pushed. |
| "Hmm, make it slower and I want the logos to be swapped for something else like the mobile logo? idk I don't want words / But maybe diamonds or XOXO or something" | Replaced the logo images with a CSS background tile: an inline SVG, 120 px, of outlined diamonds (dark fill, light edge) staggered with small solid diamonds between them. No words. Still tilted −7°, overlay blend at 0.75 so it stays in the reds. The whole layer drifts diagonally, one tile step per loop, at about half the speed it had (40 s per 120 px, against 32 s per 270 px+). It still pauses when the game starts and stays still under reduced motion. Removed the JS that built the logo grid; the pattern is pure CSS now, so it's lighter. Checked with screenshots. Pushed. |
| "Can you make them um, not tilted, make the pattern vertically lined but diagonal scroll / Send me what the backing looks like without the black page over it" | Removed the −7° rotation, so the diamonds stand upright in straight rows and columns. The layer still drifts diagonally (one 120 px tile step per 40 s). Took a 1920×1080 screenshot of the backdrop alone, with everything but `.bgw` hidden, and sent it to her (`backdrop.png`). Pushed. |
| "Can you make them look really faint" | Lowered the backdrop pattern's opacity from 0.75 to 0.3. Sent a new backdrop-only screenshot. Pushed. |

## Disney's cloud in the game sky (same day, evening)

| Beatrice's words | What was done |
|---|---|
| "How do I make a skybox? There's like sky uv maps and stuff right? Or i could make one? the clouds just aren't epic enough" | Explained panoramas and cubemaps, where to get them and the catches (still image, no time of day). No change. |
| "Well, I was going for volumetric clouds so what's the most realistic look?" | Explained what makes clouds look real: brighter-than-white light, coloured sunlight, density, haze, shapes. No change. |
| "Idk, let's see where I could get an image or cubemap or something for the skybox and then we can try to recreate it volumetrically" | Listed sources (Poly Haven CC0, OpenGameArt CC0, paid packs). |
| "like this" (towering cumulus photo, watermarked stock) | Said it can't be a skybox (flat photo, stock watermark) and described what makes it look that way. |
| "But my clouds look nothing like this / Like even after you made your best attempt, with the new lighting and everything" | Gave honest reasons (detail, real-time budget, viewpoint, brightness) and two paths: a pre-rendered Blender skybox, or live clouds tuned for distance. |
| "I have Blender open but it's like even then my game is capable to do everything Blender has been / But idk, what can you do in Blender" | Explained the options, including Blender-made "hero" clouds exported for the game to draw live. |
| "What's a VDB? These are the best I've seen" (ActionVFX VDB cumulus) | Explained OpenVDB. Listed sources: Disney's cloud (CC BY-SA 3.0), an ArtStation kit with a free sample, a CGTrader congestus pack. |
| "The Disney clouds look crazy (especially if we could recreate them if they're not cc0) / so does the cgtrader one" | Explained what CC BY-SA means here (credit plus share-alike on the cloud data only), and that a look-alike made from scratch would be fully hers. |
| (pasted a transcript of a Blender cloud-shader tutorial) "Apparently this video covers similar techniques, but here's the 2.4gb disney clouds too C:\Users\Beatrice\Downloads\wdas_cloud" | In her Blender, in a new unsaved scene "Cloud Test": loaded `wdas_cloud_quarter.vdb`, then later the half-res one. Built the video's shader: two Volume Scatter nodes (anisotropy 0.9 and 0.45) added together, density × map-range(Ray Depth 0..32 → 1..0) (the "no AO" trick), shadow rays at half density, density ×6 because the cloud is scaled 3×. Added a multiple-scattering sky texture, a sun, a camera on the ground, 32 volume bounces, CPU render. Saved the render as `docs/cloud_test_disney.png` (960×540). It had fireflies in the middle and flat front lighting. |
| "I accidentally closed Blender" | Render was already saved; the test scene was unsaved and lost; nothing of hers lost (her file was an unsaved default scene). |
| "Yeah, I'd like to see if we can get these epic clouds in my game sky once and for all / Blender is open too jsyk" | Told her the plan and the times first. In her Blender, with its bundled `openvdb` module: read the quarter VDB's density grid (500×340×616 dense), averaged it 4× down to 125×85×154, saved as `docs/wdas_cloud_down4.npy`. In the sandbox: made `forbidden-fields/map/cloud_wdas.png` (1 MB) with z slices in a 14-column atlas; R = density, G = Gaussian blur σ2, B = σ5. In the game (`CLOUD_GLSL`): new `hero()` draws Disney's cloud 9 times (`HEROES` array: x, z, metres per Disney unit, vertical stretch, turn); the layout repeats every 36 km and drifts with the wind. `cden` returns max(procedural, hero). Hero edges are sharpened (smoothstep .03–.42) and eroded with the Worley detail at two scales for a cauliflower skin. G channel for the cheap light and shadow lookups. Heroes also cast ground shadows (via `cshade`). Clouds pass: coarse step capped at 650 m so heroes aren't skipped; in-cloud light now `exp(-od)+.6exp(-.3od)+.35exp(-.1od)`, so the insides glow (the video's no-AO look). Sky, fog and field lighting untouched. Added `map/CREDITS.md` with the Disney CC BY-SA 3.0 attribution. Checked in headless Chrome with procedural clouds off: heroes visible, flat bases, lumpy tops. Pushed. |

## The photographed sky (same day, evening)

| Beatrice's words | What was done |
|---|---|
| "I want my game to to be literally like this" (photo: one huge towering cumulus over a church) | Tried a giant 5 km Disney tower, brighter white clouds, and big billows. Tested in headless Chrome: the tower read as soft and grey; procedural clouds hid it at first. NOT pushed. |
| "This is why I discussed skyboxes with you / how do you know the lighting is even gonna look like that or the clouds that detailed" | Admitted live clouds can't match a photo, and offered a skybox (photo panorama, or a Blender-rendered one). |
| "Render one with disney clouds / Idk, here's a couple other images if you still wanted a panorma or decent cubemap" (a cube cross of unknown source; an Alamy watermarked panorama) | Said the Alamy one is watermarked stock, and the cube cross's license is unknown. In her Blender, built scene "Manca Sky" (saved to `Manca/blender/manca_sky.blend`): half-res Disney VDB, 8, then 19 instances, multiple-scattering sky, sun, equirect camera, 16 bounces, clamping. |
| "The render doesn't look right at all" | Found and fixed firefly smears (backlit clouds plus negative-scale mirroring; clamped the samples). But Disney's cloud blown up to tower size looked like crumpled foam. Stopped before the long render and recommended a photo sky. Sent `blender_sky_view.png`. |
| (a CC0 cumulus photo) "This is CC0 / Does PolyHaven really have what I'm looking for" | Honest answer: Poly Haven mostly has scattered cumulus. Suggested wrapping her photo around the horizon as a band. |
| "This was the closest I could get / I thought the Disney clouds were palpable" (uploaded `sunflowers_puresky_4k.exr` from Poly Haven, CC0) | Converted the EXR to an 8-bit JPG: ACES tonemap, exposure 0.85, +15% saturation, 4096×2048, 0.53 MB, saved as `map/sky_puresky.jpg`. Its sun is at u=0.6003, 43° up. In the game, the sky dome shows the photo by day (`U.pano` = smoothstep(−.05..0.08) of sun height × (1−night)), turned so the photo's sun sits on the game's sun (`panoOff`). Slightly warmer at low sun; the game's fog colour below the horizon. Old sky, stars, moon and live clouds come back at dusk and night. Live clouds and their ground shadows (`cshade`) are off while the photo is fully up, and the clouds pass is skipped then. Reverted the unpushed giant-tower/clearing edits first. Credits added to `map/CREDITS.md`. Tested at 13:00 and 17:30 in headless Chrome. STATUS: in the artifact and her local folder; the push was held for her OK. |
| "the original 2004 Grand Theft Auto: San Andreas relied on a traditional sky dome/skybox system combined with 2D cloud textures rather than true volumetric clouds. design note / can you make the sky bluer for the skybox btw" | Noted the design point (same approach as now: a sky dome plus a picture). Re-made `map/sky_puresky.jpg` from the EXR: exposure 0.8; blue hues (around 215°, not the white clouds) up to +75% saturation and −12% brightness; 0.74 MB. Credits updated. |
| "Like make it match this image I adjusted the contrast and blackpoint and stuff on" (her church photo, edited: deep navy sky, about RGB(3,20,93) at the top, bright white clouds, crushed blacks) | Measured her edit against the original. A straight per-channel curve copy gave the photo sky a teal cast, so instead graded the panorama in float from the EXR: blue hues (around 210°, saturated) are pushed to 228° with saturation 0.75 + s/2 and brightness ×0.62; a contrast S-curve with the black point at 0.12 for everything; dithered. Result: top sky about RGB(6,21,72), white clouds. `map/sky_puresky.jpg` (0.84 MB). Credits updated. Committed locally; push still waiting for her OK. |
| "Push" | Pushed 735633f (photo sky) and 2446803 (navy grade) to GitHub. Live on sylent99.github.io. |

## Moving clouds, a real sun, and mobile play (same day, night)

| Beatrice's words | What was done |
|---|---|
| "Looks phenomenal, now if we could have a full time, weather, and wind cycle with moving clouds with a real sun that would be so peak but I am finally really happy with the sky in my game for the first time" | Proposed four parts: 1 moving clouds, 2 time of day with several photos, 3 a real sun, 4 weather. |
| "1 and 3 / 2 and 4 probably need my intervention / And you could improve the mobile playability / 1 finger to look around / 2 fingers to move / and make the page not move around it / and make a mobile friendly aspect ratio or fullscreen" | **1 (moving clouds):** the sky dome treats the photo as a cloud deck and slides it downwind (`wind`): sample direction q = d.xz/d.y − wind·phase·0.14. Two copies half a cycle apart, a 70 s cycle, cross-faded by triangle weights, so it drifts forever without jumps. The slide fades to nothing near the horizon (d.y < 0.1) and around the sun (dot > 0.985). **3 (real sun):** over the photo, a disc (cos 0.99993–0.99997) plus glows pow 900 and pow 60 at the game's `sun`; cream by day, orange when low; fades below the horizon. **Mobile (game):** pointer tracking for touch. One finger looks (existing drag). Two fingers walk: walk forward while held; the two-finger midpoint is a joystick (slide down 70 px = slower/back, sideways 70 px = strafe, 0.25 deadzone); merged into f/s with the keys (`TM`). Lifting one finger hands the look back to the remaining finger. html/body `touch-action:none`, `overscroll-behavior:none`, no selection or callout; touchmove/gesturestart/gesturechange `preventDefault` (no scroll, pinch-zoom or bounce). **Mobile (hub):** on `(pointer:coarse)` devices, pressing start adds `html.mfull`: `.pic` becomes position:fixed over the whole screen (100dvh, any shape) and the page is scroll-locked; it requests real fullscreen where the browser allows (not on iPhone Safari); a 44 px × button (top-right, safe-area aware) leaves. Checked: desktop drift (two screenshots 15 s apart: clouds moved); Pixel 7 emulation: the game fills 412×839 with the × button. Pushed. Not done: the loading panel still shows keyboard controls on phones; parts 2 and 4 wait for her sky photos. |
| "It looks like there's like 2 images or something idk do you see the weird artifacting / makes it look out of focus" (screenshot: offset ghost copies around the cloud edges) | Yes. It was the drift's two cross-faded copies of the photo (half a cycle apart, so up to ~4° apart, both visible mid-fade). Took the drift out: the sky dome now samples one sharp copy, turned to the game's sun as before. The real sun disc stays. Pushed. Options for drift without ghosting are still open (a slow turn of the whole photo, single copy; costs some sun alignment over time). |
| "The sun behind the clouds is a little bright" | Toned the added sun down to about a third: disc 2.5 → 0.8, tight glow 0.7 → 0.22, wide glow 0.12 → 0.04. (The game can't tell where the photo's clouds cover the sun, so the disc is drawn either way; keeping it dim stops it shining through.) Pushed. |
| "Undo, we need a different solution" | Restored the full sun (disc 2.5, glows 0.7 and 0.12). It now hides behind the photo's clouds: 5 taps of the photo in a ring (about 0.6°) around the game's sun. Clear sky there is the saturated navy, clouds are white or grey, so visibility = average of smoothstep(.3,.65) of saturation. The disc is multiplied by it, the tight glow by mix(.2,1,vis), the wide glow by mix(.5,1,vis). Tested in headless Chrome: it compiles and draws. Pushed. Limitation: within about 10° of the photo's own sun the photo is white glare, which reads as "cloud", so the disc is dimmer when the game's sun is right where the photo's sun is. |
