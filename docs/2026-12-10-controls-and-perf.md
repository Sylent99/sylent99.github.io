# Forbidden Fields: phone controls, trackpad walking, performance readout (2026-12-10, afternoon)

**STATUS:** pushed (commit 076ae1b on `main`). Only `forbidden-fields/index.html` changed. Not seen running by Claude. She tests on the live site. The game runs on the home page (sylent99.github.io). Never point her to a separate game address.

Her local folder (Downloads\Manca) was not written to. A `git pull` there brings this in.

## Requests, word for word, and what was done

| Beatrice's words | What was done |
|---|---|
| "How can I mirror that performance and quietness on my i7 8700 and RX580 8GB? / Especially if I never have to here my fans go above zero RPM again" and later "Go for it" (to "Should I start with the fps cap?") | Found the game **already has a 60 fps cap** (`FPS_CAP=60`, F cycles 60 / 30 / off), and the world already renders at most ~750 lines (`sizeRT`: `600/innerHeight` × `WORLD_SS` 1.25; post at 480 lines). So frame count and pixel count aren't the main reason the fans ramp. The likely cost is per-pixel shader work (fur, strands, POM siding, water). That's unmeasured. Added a **performance readout**: P on a keyboard, or a three-finger touch on a phone. It shows fps, the cap, CPU ms per frame (measured from the loop's start, after the cap check), world target size, screen buffer size, draw calls and triangles per frame (`R.info.autoReset=false`, reset in `perfTick`), and CPU cores. Updates every 0.5 s. Note: on a 144 Hz monitor the cap's skip rule (`now-last < 1000/60-1.5`) gives a steady ~48 fps. On 60/120 Hz it gives 60. |
| "Also I'd like to work on mobile controls more" / "The movement on mobile wasn't working great" | Replaced the two-finger walk scheme. Now a touch that lands on the **left 42 % of the screen** becomes a floating stick. Its ring appears where the thumb lands (120 px ring, 46 px knob). Dragging walks in that direction, with an 8 px dead zone, proportional up to 60 px. Pushing past 1.35× the ring runs. Any touch on the rest of the screen **looks around** (0.005 rad per px). Stick and look work at the same time. The old mouse drag-look no longer reacts to touches. |
| "I can actually work on it on PC because I have a track pad, so we can tie the movement to scrolling" | Added **wheel/trackpad walking**. Two-finger scroll up = forward, down = back, sideways = step aside (`WH.f -= deltaY/90`, `WH.s += deltaX/90`, clamped ±2.2). It eases out at `exp(-4·dt)` after you stop. Scrolling hard (`|WH|` > 1.25) runs. Pinch (ctrlKey wheel) is ignored. Page scroll is blocked (`passive:false`). Direction may be reversed on her trackpad. If so, flip the two signs in the `wheel` listener. A plain mouse wheel also walks in steps. |

## Correction (same afternoon)

| Beatrice's words | What was done |
|---|---|
| "Why did you add a stick dude / I wanted no touch screen controller garbage" | Removed the floating stick and its ring entirely. There are no on-screen controls now. Phone: one finger looks around (0.005 rad per px). Two fingers walk the way a trackpad scroll does: slide them up = forward, down = back, sideways = step aside (`WH.f -= dy/12`, `WH.s += dx/12` per move, clamped ±2.2). Slide fast to run, and it eases out when you let go. This uses the same `WH` momentum as the trackpad, so phone and trackpad walking feel the same. Lesson: she doesn't want any visible touch controller. |

## Second correction: Google Maps feel

| Beatrice's words | What was done |
|---|---|
| "Idk I want it like Google Maps level of fidelity / The touch controls are still poor" and then, answering which feel: "So the look is street view style (one finger drag) maybe slight momentum, but I want the movement to feel like the maps movement (1 finger becomes 2 fingers) and you can rotate whilst moving etc and you can hold it on the screen, but the idea is that the character doesn't need human limitations in a map as big as it is" | Rewrote touch again. **One finger = look**: follows the finger 1:1 (0.005 rad/px), with a small fling on release (velocity smoothed over moves, applied at half strength, decays `exp(-7·dt)`, zeroed if the finger rested >80 ms first). **Two fingers = Google Maps-style movement**: grab the ground and pull. Pulling down moves you forward and pulling sideways slides you (grab-the-world directions, like Maps). Twisting turns you while moving (`me.yaw += Δangle`). Spreading moves forward and pinching backs up. Holding still holds you still (`PAN.held`). Releasing after a swipe flings (decays `exp(-3.5·dt)`). **No walking-speed limit**: metres per pixel = `0.045·(1+4·v²)` with v in px/ms, so slow drags are fine and fast swipes cover hundreds of metres. Movement runs in 1.5 m steps through the same sea/house checks, and a blocked step stops the fling. Trackpad scroll unchanged. Open question for her: whether "pull down = forward" (Maps grab style) is the direction she wants. |

## Third correction: one-finger look is grab-style

| Beatrice's words | What was done |
|---|---|
| "Is the camera on mobile controls usually inverted? I want the whole thing to feel touch and drag you know?" | One-finger look was FPS-style: dragging right turned the view right. Now it's Street View / Maps grab-style, matching the two-finger move. You drag the picture: dragging right turns the view left, and dragging down looks up. It's 1:1, at `cam.fov`/`innerHeight` radians per pixel, so the spot under the finger stays under it. The fling keeps working the same way. |

## Checks
- `node --check` on every inline script: clean. No shaders were changed.
- Not run in a browser here.

## Still asked for today (not started)
- "Better house model (we can work on it together in Architect)"
- "Skateboarding ported"
- "Driving is easy to port too but we need to discuss how we'd build a clean model"
- "and better water"
- Texture library plan (from earlier in this chat): `ambientcg.js` for palettes, a GitHub Action that fetches the textures a palette uses, a shared crate page in the site, and Poly Haven added to the catalog. Her words: "we'll make it like the game has the full library and API for AmbientCG and PolyHaven so that Claude can request anything, then I'd run a script to acquire the ones used in the palettes".
- Helper cores: move foliage/chunk building into Web Workers ("That would be great, since obviously my game is good for single core stuff, but PCs benefit with multi core").

## Skating port: started, then stopped (no licensed material)

| Beatrice's words | What was done |
|---|---|
| "Can you convert the whole Ironclad to three.js though so it can be ready to pick and pull for the game?" and, picking the order, "Skating first, making models with AI is tedius" | Built Ironclad's `skate_sim` (Rust) in the sandbox as a reference: 119 tests pass. Started a JavaScript port in `engine/skate/` (math, retail/THAW constants, tuning, balance, collision world, input, rng, tick). |
| "what board physics? What physics are 2600 lines?" | Explained that `skater.rs` is a full THPS 3+4 / THAW-style engine (ground, air, vert, grinds with balance, lips, wallrides and wallplants, manuals, reverts, powerslides, berts, acid drops, triggers) ported from the retail `THPS34.exe` and reTHAWed research. Suggested trimming. |
| "Ah, that's weird, are you sure you have the right folder? Or I thought they were removed... hmm / The gameplay was much different than that by the end / i want my game to set itself apart as a skating game, much simpler not really the focus though I did design my own control scheme which I did want to keep (the skateboard tricks were mirrored though so that needs patched.) / But I don't want it to feel like another Skate or THPS knock off fully, even though I did use a lot of stuff based on THPS / But I do NOT want licensed material in my game" | Confirmed it's the right folder (`Downloads\Ironclad`, files last changed Nov 16). Ironclad's CLAUDE.md shows the 3+4 physics were still underneath her controls ("Super Easy: ... the 3+4 physics"; THAW "quarantined" but still wired). **Deleted `engine/skate/` from the site.** It had been pushed by mistake in the touch-look commit. **Decision: don't port `skater.rs`, `tricks.rs`, `retail.rs`, `thaw.rs` or `tuning.rs`.** Skating in Manca gets written fresh from her own design only (`ironclad_controls` trick book, her feel notes), with original numbers tuned by feel. No retail addresses, constants or decompiled logic. Open: which tricks are mirrored and how. |

| "Yes, erase that history / I do not want ANY legal liability" | Rewrote `main` from 2ce6f74 onward with `git filter-branch --index-filter 'git rm -r --cached --ignore-unmatch engine/skate'`, so no commit contains those files. Force-pushed. Every commit after 2ce6f74 got a new id; the trees are otherwise identical. Her local folder was behind at or before 2ce6f74, so a normal `git pull` fast-forwards. GitHub can keep unreferenced old commits reachable by their exact id for a while, until its garbage collection. GitHub Support can purge them sooner on request. |

## Trackpad walking, faster and 1:1

| Beatrice's words | What was done |
|---|---|
| "The scroll to move on PC is much better, though it's not fast enough / Should feel like super responsive to what the fingers are doing" | Trackpad scroll now moves the player directly, like the two-finger touch: each scroll event moves you `delta · k` metres, with `k = 0.012·(1+(|delta|/20)²)`. Slow scrolling is about walking pace, and fast swipes cover tens of metres per event. There's no speed cap and no smoothing lag. The OS's own scroll momentum gives the glide. Up = forward, sideways = step aside. A mouse-wheel notch (deltaMode ≠ 0, or exact multiples of 100) is a 2 m step. It's applied through the same `PAN` path as touch: 1.5 m sub-steps, sea/house checks, camcorder walking shake. The old `WH` smoothing is no longer fed (left in place, always 0). |

## Holding movement and fast travel

| Beatrice's words | What was done |
|---|---|
| "But we do need to figure out how we can hold the movement instead of having to zoom in over and over / Or to make traveling large areas with a toggle easier like holding shift makes the scale larger" | **Touch:** two fingers resting on the screen after a swipe (no move for 70 ms) keep you cruising at the swipe's speed. Lifting glides out from that speed (decay `exp(-2.2·dt)`, was 3.5). Putting two fingers down still stops you first, Maps-style. **Trackpad:** holding Shift multiplies scroll distance by 8. Windows turns Shift+scroll into sideways scroll, so with Shift held a purely sideways event is read back as forward. Sideways stepping doesn't work while Shift is held. |
