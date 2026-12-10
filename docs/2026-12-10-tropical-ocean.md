# Forbidden Fields: tropical ocean (2026-12-10)

**STATUS:** live. Ocean commits eda110d, 1c17c2f, 645fd8d; grass commits ddaf48b and the far-grass LOD fix after it (all on `main`, on top of 80f16d9, the crimson/auburn sunsets commit from another chat). Only `forbidden-fields/index.html` changed. None of the later three have been seen in the running game by Claude (the built-in browser pane was hidden, so the page didn't draw); she judges them on the live site.

Handover for the next chat. The game file is `forbidden-fields/index.html`; everything below lives in it. The game runs on the home page (sylent99.github.io) — never point her to a separate game address.

## Requests, word for word, and what was done

| Beatrice's words | What was done |
|---|---|
| "sylent99.github.io / Can we make my ocean really good looking?" (sent with four photos: aerial of dark basalt rocks ringed with white surf in deep blue and turquoise water; a curved tropical beach with turquoise shallows fading to deep blue; turtles on dark sand with foamy waves; a jungle coast with reef patches under clear turquoise water) | Rewrote the colour and surface of both water shaders — the far sea (`/* the sea at 0 m */`) and the near surf mesh (`SURF`) — to match the photos: depth-based colour (turquoise → sea-green → deep sapphire), the seabed and dark reef patches showing through the shallows, a rolling multi-direction swell, sunlight glowing through wave faces, a sun glitter path, and white water around rocks and along the coast. Wave motion, surf timing (7 s clock), sound, and every discard rule (no sea over land, surf only on sand) are unchanged. Told her before the test render and before the retry. Compile-checked both shaders in WebGL2 (headless Chrome); the full game was too heavy for the software renderer to screenshot, so the look was checked in a small test scene with a made-up island, the real Sunflowers sky photo and the real sea shader. Pushed. |
| "Yeah still not convincing" (screenshot from a beach: pale candy turquoise, big cream/white bands of foam and sand-through-water near the shore, noisy speckle mid-distance) | 1c17c2f: water colour now depends on the line of sight through the water (`path = depth / view steepness`), so at eye level near shore it reads dark and reflective and only looking down shows the bottom; palette toned down (turquoise .07,.36,.35 / mid .025,.2,.27 / deep .008,.06,.13); far-sea coast foam narrower (1.8→1 m) and fainter (.9→.6); surf swash only under .9 m and only on crests; fine ripple normals fade out 25–120 m and foam lace averages out 50–180 m (the speckle). Added `window.__dbg={me,hgt}` (one line after `const me=`) so a test browser can stand the player at a spot. Told her before starting. |
| "also it's opaque and too low poly" | 645fd8d: surf waves were lit per triangle (normals from `dFdx/dFdy` of position = flat facets). Now the vertex shader computes the wave height as a function `surfY()` and takes smooth normals from it (passed as `vN`); surf mesh 240² → 320² cells (snap step 3.2 → 2.375 m in the frame loop). Surf material is now `transparent`: alpha = max(1 − 0.9·clarity, fresnel, foam), clarity = exp(−path·0.45), so the real ground shows through the shallows; its own seabed tint lowered (`bm` .25; far sea keeps .75 as it's opaque). |
| "Anything from PolyHaven?" | Answered: Poly Haven has no water textures (we already use its sky photos, which the water reflects). Offered three.js's tiling `waternormals.jpg` (MIT) for fine moving ripples instead. Not added yet. |
| "Also you can see where there's this weird perimiter shadow that follows the player / Grass looks bright from afar but you get up close and it's dark" (screenshot: dark near grass, darker brown band, bright far field) | ddaf48b: the fur carpet and near strands used greens about 3× darker than the ground's far grass. Both now use the ground's greens (deep .03,.07,.02 / mid .17,.29,.08 / fresh .24,.38,.11 / gold .55,.5,.2 / soil .32,.23,.12 / dry .58,.54,.22). From 9 to 22 m the fur carpet's dark lock shading eases off and its colour blends (75 %) into the ground's own map colour and light, so it melts into the field at its edge instead of leaving a dark ring. |
| "Still a lot of issues with how grass renders from afar or possible the lod / There's 3 stages seen here / Good, none, then speckles" (screenshot: near fur, a bare olive band, then bright green specks) | The fur carpet ends by ~24 m but the far blade field (`bladeField(N*.5,200,…)`) only grew in from 38–44 m, and had `minR:36` (no blades within 36 m of the world origin) — that was the bare "none" band. Its blades were bright saturated green (.14,.44,.05 / .22,.58,.06) and only ~1 per m², hence speckles. Now: `fadeIn:17` (grows in 17–23 m, under the fur's edge), `minR` removed, `fadeOut:150`; blade palette = the field's greens (same as the fur); from 30 to 110 m blades blend 70 % into the ground's map colour and light (skipped for the flower stems, `tint`=1). |
| (two screenshots, no words: 1) the field with far blades now reading as dark clumps on a bright ground; 2) a beach: a white foam/mirror sheet with hard straight edges lying over flat land, a blocky olive sand patch under it) | Surf: on flat sand at sea level the surf leaves a water film only ~2 cm deep, which got full edge foam and fresnel reflection = the white sheet. Now `film = smoothstep(.02,.14,dep)` scales the reflection and all foam, and the edge-foam band starts at 12 cm instead of 0. Far blades: blend into the ground colour sooner and more (22–70 m, 88 %, base/top shade .92–1.06 instead of .75–1.1) and fade out by 110 m (was 150). The blocky olive sand outline is the ground's beach class from the 9 m cover map (pre-existing, not changed); flagged to her. |

## What changed

### New shared GLSL: `WATERCOL` (just above the sea)
`vec3 waterBody(vec2 p, float dep, vec3 bed, float lit, float nt)` — the water's own colour for a given water depth (m):
- turquoise `(.13,.66,.66)` in the first ~1–7 m, sea-green-blue `(.03,.40,.56)` to ~32 m, deep sapphire `(.012,.12,.33)` beyond (the sea floor goes to −45 m per `map/manca.json`).
- dark reef/weed patches (fbm at 0.03/m) darken the water by up to 35 % where it's shallower than ~14 m.
- the seabed itself shows through: `exp(-dep*.55)` blend toward the bed colour.
- multiplied by daylight `lit = .45+.55*sun.y` and darkened to 6 % at night (`nt` = the `night` uniform).
Both water shaders use it, so the far sea and the surf patch meet without a colour seam at 370 m.

### Far sea (fragment shader of the 60 km plane)
- Declares `night` now (it was missing) and includes `${WATERCOL}`.
- **Swell:** seven directional wave trains fanned ±0.9 rad around the wind, wavelengths from ~210 m down to ~12 m, each moving at deep-water speed (`sqrt(9.8k)`); short ones fade with distance (`calm` = 80→900 m) so the far sea doesn't shimmer, and sheltered shallows (< 6 m) are calmer. The old fbm ripple detail is kept on top and also fades with distance.
- **Fresnel** F0 lowered from .04 to .02 (water's real value) so more of the water's own colour shows when looking down.
- **Body:** `waterBody` with a sandy, mottled seabed; plus a turquoise glow on swell faces turned toward the sun (fades out past 20–40 m deep).
- **Sun:** sharp glint (pow 260) plus a soft sheen (pow 40) — the glitter path; dimmed at night, off when the sun is below the horizon.
- **Coast foam from afar:** a lacy white ring where the water is under ~1.8 m deep, slowly pulsing.

### Surf (the 760 m wave mesh around you near the shore)
- Old flat colours `deep (.02,.065,.075)` / `shallow (.07,.22,.2)` replaced by `waterBody`; seabed = half map colour, half sand, mottled; body lit by the wave's slope to the sun and by the sun shadow map.
- Rising waves glow turquoise as the sun shines through them (by `vCrest`, in water under ~8 m).
- Fresnel F0 .02, full reflection weight (was ×.85); sun glint + soft sheen, shadowed.
- Foam: edge wash a bit wider (.35 → .5 m), plus new **swash** — churning lace in water under ~1.6 m that grows with each wave crest, which is what rings rocks with white water like her first photo. Foam now dims at night (it used to stay bright).

## Not done / ideas
- Not seen inside the full game here (software renderer too slow); she will judge it on the live site. If any colour is off, the knobs are the three colours at the top of `WATERCOL`, the `see` blend (.55 / .8), and the swell amplitude `1.1/pow(1.55,fi)`.
- Her local folder (Downloads\Manca) was not written to, so it stays a clean git checkout; a `git pull` there brings this in (along with the sunsets commit).
