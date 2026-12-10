# Forbidden Fields: tropical ocean (2026-12-10)

**STATUS:** live. Commit eda110d on `main` (pushed on top of 80f16d9, the crimson/auburn sunsets commit from another chat that landed while this one was working). Only `forbidden-fields/index.html` changed for the ocean.

Handover for the next chat. The game file is `forbidden-fields/index.html`; everything below lives in it. The game runs on the home page (sylent99.github.io) — never point her to a separate game address.

## Requests, word for word, and what was done

| Beatrice's words | What was done |
|---|---|
| "sylent99.github.io / Can we make my ocean really good looking?" (sent with four photos: aerial of dark basalt rocks ringed with white surf in deep blue and turquoise water; a curved tropical beach with turquoise shallows fading to deep blue; turtles on dark sand with foamy waves; a jungle coast with reef patches under clear turquoise water) | Rewrote the colour and surface of both water shaders — the far sea (`/* the sea at 0 m */`) and the near surf mesh (`SURF`) — to match the photos: depth-based colour (turquoise → sea-green → deep sapphire), the seabed and dark reef patches showing through the shallows, a rolling multi-direction swell, sunlight glowing through wave faces, a sun glitter path, and white water around rocks and along the coast. Wave motion, surf timing (7 s clock), sound, and every discard rule (no sea over land, surf only on sand) are unchanged. Told her before the test render and before the retry. Compile-checked both shaders in WebGL2 (headless Chrome); the full game was too heavy for the software renderer to screenshot, so the look was checked in a small test scene with a made-up island, the real Sunflowers sky photo and the real sea shader. Pushed. |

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
