# 28 December 2026, afternoon: house lag, door lines, thin rails, dashes on the siding

Carried on from `docs/2026-12-28-handover.md`. Files touched: `game/world/index.html`, `tools/house-seams.py`, `assets/models/victorian_seams.bin.gz`, `tools/test/`.

## 1. What was asked, in her words

> "Read docs/2026-12-28-handover.md in SYLENT99/sylent99.github.io and carry on from there."

Read as: work down section 3 of the handover in the order suggested there. She had not said yes or no to that order before; "carry on from there" was taken as the go-ahead, including for the rails test she had been asked about.
Her older words, quoted below, are copied from that handover.

## 2. What was done

### 2.1 "the car inside the house gets pretty laggy lol" (handover 3.1): on the site
* The branch `wip/window-lag` is finished and merged. Outdoor things are tested against each window's own view, drawn after the walls, and can only paint inside the box the windows fill (`FENCE`).
* Measured with `ab3.mjs`, software renderer, drawing time for one picture, car at toy size:

| View | Before | After |
|---|---|---|
| Hall, car | 2,567 | 613 |
| Front room, car | not measured, the test's time ran out | 2,433 |
| Fireplace room, car | not measured, same reason | 179 |

* These compare old against new. **They are not frame rates, and nothing was measured on her PC.** The front room is still the heaviest of the three, because its windows fill half the picture.
* `N=14 node pc.mjs`: 13 of 14 random views identical with culling on and off, one differed by 1 pixel. `?noportal` still turns culling off.

### 2.2 "the extra lines in the doors" (handover 3.3): on the site
* Cause: `tidy()` in `tools/house-seams.py` joined a groove to the next one along the same line over gaps up to 20 cm if the wood between was level. It was meant for wall posts. On a door it ran every groove on across the post and rail between the panels, which made a grid.
* Now (`leaf=True`) each door panel keeps its own outline. The innermost outline had only its two sides, because its top and bottom counted as scraps; they are kept. Short upright scraps at a leaf's hinge side are dropped.
* All 35 door parts were rebuilt. The 9,607 lines on the walls and trim are the same as before, number for number.
* Looked at up close: front door, balcony door, back glass doors, games room closets, coat closet, master bedroom. The other doors were rebuilt by the same rule but not looked at one by one.
* The file is asked for with `?v=2`, so an old saved copy is not used. Raise that number when the file changes again.

### 2.3 On-screen buttons (handover 3.5): on the site
* The Jump and Duck screen buttons are gone, because she wants no on-screen touch controls. **There is now no way to jump or duck by touch** until she picks a gesture.

### 2.4 "like that new anti aliasing method" (handover 3.2): on the site
* Phone-wire AA (Emil Persson, "Wire Antialiasing", GPU Pro 5): `WIRE`, `wireSplit`, `wireAxis`, `wires` and the `WIRE` parts of the house shader. A straight piece under about 6 cm thick is never drawn thinner than a pixel, and is faded by the same amount.
* Used on the balcony and porch spindles and the thin window bars. The handover said balcony rails first, then bars. The porch is the same mesh as the balcony, and the bars came along in the same step.
* Faded bars show what is behind them, so they are drawn after the panes. From indoors the porch goes before the panes (`WIRE.out`).
* Measured with `thin.mjs` at 960 x 540, average change when the camera is nudged by about a quarter of a pixel:

| Distance | Balcony rails | Window bars | Front porch |
|---|---|---|---|
| 10 m | 4.93 to 4.76 | 2.56 to 2.40 | |
| 25 m | 7.97 to 7.11 | 4.17 to 3.79 | |
| 45 m | 8.80 to 6.61 | 5.02 to 4.36 | 7.49 to 6.07 |

* Some change is normal when the picture moves, so 0 is not the goal. This is a moderate gain, not a cure.
* Not covered: leaves, the long top and bottom rails, thicker window frames.

### 2.5 "I want no shimmering when I look at the house from the outside from afar": a cause found on the way, on the site
* Short white dashes were scattered over the siding. With 4x MSAA, a pixel on the edge of a board could read its position, facing and light from just outside the board. Those values are now `centroid`, so they are read inside it. Doing it for the light sheet position alone did not help; position and facing were what mattered.
* Bright pixels counted in three zoomed views: 412 to 313, 35 to 4, 17 to 2. Most of what is left in the first view is window trim and the balcony corner, not dashes.
* Left alone: slivers of sun on the board ends beside the balcony, and on the edge of the post there. They look like real sunlight.

## 3. Still open

* **Seen, not fixed, and older than today:** some thin window bars glow orange from indoors, and turn dark part of the way down. The live version from before the rail change shows the same. Probably the light sheet lesson again: pieces thinner than a dot. There is also a thin orange outline around some lower sashes from outside.
* The wood panels (handover 3.4), next in the order.
* Everything else in sections 3 and 4 of the handover, unchanged.

## 4. Not confirmed

* Whether the house feels smoother on her PC (P shows the frame rate), and whether the shimmer is better to her eye.
* Not tried: a phone, night, the lower graphics levels.
