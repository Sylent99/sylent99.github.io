# Licensing

This repository is open, but not all of it is open the same way. In short: **the world, the tools and
the physics are free for anyone; the skate control scheme is mine.**

| Part | Files | License | What that means |
|---|---|---|---|
| Everything not listed below | `index.html`, `forbidden-fields/` (Manca), `architect/`, `drive/`, `engine/`, `skate/foot.js` (walking and free running), `skate/index.html` (the park, park editor, board and e-BMX physics, ramps, grinds, slopes, collisions, camera, rendering) | **MIT** ([LICENSE](LICENSE)) | Use it, change it, ship it, sell it. Keep the copyright notice. |
| The skate controls | `skate/controls.js` | **All rights reserved, source visible** | You can read it and play it here. You may not copy, modify, reuse or redistribute it, in whole or in part, without written permission. |
| Docs | `docs/`, `README.md`, `LICENSING.md` | **CC BY 4.0** ([summary](https://creativecommons.org/licenses/by/4.0/)) | Share and adapt them, with credit to Sylent99. |
| Name and logos | "Forbidden Fields", "Manca", "Sylent99", "Sylent Interactive", "Anarchy", `logo.svg`, `logo-phone.svg`, `media/` | **Reserved** | The code licenses don't include them. Don't use them to name or brand your own project. |
| Third-party assets | `fonts/`, `forbidden-fields/textures/`, `forbidden-fields/audio/`, `forbidden-fields/map/` | **Their own licenses** | Not mine to license. See below. |

## What `skate/controls.js` holds

The parts of the skate game that are its own design rather than generic skateboard physics:

- **The trick grammar.** The order of the face buttons spells the trick (A is the tail pop, Y the nose
  pop, the buttons after it are the flick), the same grammar for flips, shove-its, impossibles,
  underflips, late tricks, flip rolls, no-complies, nollies and big variants.
- **Triggers as feet.** How far each trigger is pulled is how much weight is on that foot: part-way is a
  manual, all the way is pop prep (nollie / big), the back-foot swing for reverts and powerslides,
  grinds chosen by which feet are down.
- **Timing.** Pace-timed tricks, the commit at the pop, the rapid-combo landing buffer, fitting a trick to
  the air you have.
- **The rider animation** driven by all of the above (feet, body, catches).

The physics those controls drive (rolling, popping height, gravity, ramps, grinding along an edge,
slopes, collisions, the vert ramp) live in `skate/index.html` and are MIT, so anyone can build their own
skate game on them with their own controls.

## Third-party assets

- **Fonts** (`fonts/`): **Eskargot** is freeware from Apostrophic Laboratory (© 2001 Graham Meade & Apostrophic Lab,
  apostrophiclab.com): freeware, usable as it is in any context, personal or commercial, without permission. The
  limits are on the font itself: it may not be modified, repackaged or re-released without written permission, and
  the font may never be sold. The copy here is the original, unmodified `.ttf`. **Unitblock** is CC0 1.0.
- **The skinned rider** (`skate/rider.glb`): a low-poly human exported from Blender (`human_low.blend`) for this
  game, rigged so the game's IK drives it. It is an asset, not code: the MIT licence doesn't cover it. Its texture is
  painted by `skate/rider-texture.py` (cream tee with navy raglan sleeves, washed jeans, suede skate shoes), which
  rebuilds the whole `.glb` from the shipped one, so the outfit is generated here rather than taken from anywhere.
- **Textures** (`forbidden-fields/textures/`): ambientCG and Poly Haven, CC0.
- **Map and sky** (`forbidden-fields/map/`): Poly Haven skies, CC0; the hero cloud atlas `map/cloud_wdas.png` is a
  derivative of the Walt Disney Animation Studios Cloud Data Set under **CC BY-SA 3.0** — see
  `forbidden-fields/map/CREDITS.md` for the attribution and the changes made. Share-alike applies to that atlas only,
  not to the rest of the game.
- **Sounds** (`forbidden-fields/audio/`): CC0 / CC-BY sounds only; each file's source and license is
  in `forbidden-fields/audio/CREDITS.md`.
- **`architect/plans/magnolia-2089.plan.json`** is our own data (MIT), measured off the Sears, Roebuck "Honor Bilt" catalog of 1921, page 10. The catalog was published in the US before 1930, so it is public domain.
- **three.js** is loaded from a CDN under its own MIT license.

## Asking

Want to use the controls, or the names? Ask Sylent99 on GitHub.
