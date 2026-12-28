# 28 December 2026: movement, free running, the first-person camera, the car camera

Files: `game/player/move.js` (moving about), `game/player/eyes.js` (the first-person camera), `camera()` in `game/vehicle/cars.js` (the car camera),
`BODY_WORLD`, `MOVER`, `EYES`, `TB` and each house's `cast` / `touch` in `game/world/index.html`. All MIT.

## 1. What was asked, in her words

> "yes, port movement, the first person camera, and parkour with our own numbers"
> "as well as the vehicle camera"

and, while that was being made:

> "the cars spawn outside and are not to scale"

## 2. "the cars spawn outside and are not to scale"

What was wrong: the home page asks for the newest game page every time (`?v=` and the time), but the game page asked for `cars.js` by its plain name. GitHub
Pages lets a browser keep a file for about ten minutes, so for a while after a push she had the new game page with the OLD cars file. The old one knows nothing
of your size or of rooms: full-size cars, and only outdoors. That fits both things she saw. It was not reproduced on her PC, only worked out from the code.

What was done:
* `FRESH` in `game/world/index.html`: `pad.js`, `cars.js`, `move.js` and `eyes.js` are all asked for with the page's own `?v=`. Any new module must be loaded
  the same way, or this comes back. Pushed on its own first (commit d652779).
* Playing the real game from the home page showed a second fault: open the car list in the middle of a jump and it said "No room here", because it looked for a floor
  level with your feet. It now looks from the floor under you. On the stairs or the landing, where no car fits, it uses the floor below.
* Checked: every car in the list, 4 directions, 10 spots (hall, next room, both back rooms, two upstairs rooms, porch, landing, stairs), at 44 cm and 18 cm: always found
  a place on the right floor.

## 3. "port movement ... and parkour with our own numbers"

Source: her Ironclad design (`docs/ironclad/specs/free_run.md`, `freerun.rs`), read only. The code is new and so are the numbers. Ironclad's plain walking (`walk.rs`) took its numbers
from another game, so nothing of it was used.

| You do | Keys | Controller | What happens |
|---|---|---|---|
| Jump | Space | A | hold for higher, tap for a hop; forgiving by 0.11 s after an edge and 0.14 s before landing |
| Run | Shift | LB held, or click the left stick | a straight run builds into a sprint |
| Duck | Q | B | low; at a run it is a slide |
| Vault, climb up | Space at something low | A | over it if it is thin and you are moving, onto it if not |
| Hang | by itself, jumping at a ledge | same | Space: pull up. Back + Space: jump off. Q: let go. A lip too thin to stand on: Space springs you up off it |
| Wall climb | hold Space and forward at a wall | same | a few steps up; catches a ledge if there is one |
| Wallrun | Space at a run beside a wall | same | Space again jumps off the wall |
| Roll | Q just before a long landing | B | keeps your speed; without it a long fall stops you for a moment |
| Touch | Jump and Duck buttons, only once you play by touch | | two fingers still walk you |

A on the controller used to be Run. It is Jump now, and Run moved to LB (the left stick's click still works).

Size: lengths scale with you (`BODY.k`), and time runs `k^-0.35` faster, so a toy is quick and light. Under 35 cm you keep a 35 cm person's reach and speed. The auto-step stays 27 cm for every
toy size, so stairs are still walked up. Press times (`HIT`) are real time at every size.

The house: `cast` (a ray: how far, and which way the face points) and `touch` (the nearest wall to a ball) work on the house's own triangles and the door leaves as they swing.
A ledge counts only if there is no ceiling between you and it (without that check you could pull yourself up through a floor; found in testing, fixed).

## 4. "the first person camera"

The design is Ironclad's `holder.rs`: a camera someone is carrying, on springs. Heel strikes knock it, a stair is climbed and not jumped, landings press it down and nod it, running gets you out of
breath, it leans away from the wall in a wallrun, drops in a slide, tips in a roll, and widens a little at a sprint. Two things are different on purpose:
* where you point it is never delayed (Ironclad's swings after your look; with a crosshair that would feel like lag)
* the resting view is still 62 degrees, not Ironclad's 100 across, so her house looks as it did

Settings has a new row, "Camera motion": full, gentle, off. It starts on gentle if the computer asks for reduced motion.

## 5. "as well as the vehicle camera"

The way it moves is Ironclad's (`cars.rs`): the camera hangs from a stick behind the car on an elastic rope. Speeding up lets it trail, braking swings it in, a corner swings it out and rolls the view a little,
a landing presses it, a hit throws it sideways. **Ironclad's numbers for distance, height, field of view and shake were marked there as another game's, so none were used**: distance, height and view angle are the
ones this game already had, and the rope's numbers (`ROPE`) are new.
* Backing up for more than half a second swings it round to look where you are going.
* New: hold B (LB on the controller) to look behind.
* X / d-pad left still changes chase, bonnet, side. The side view stays beside the car.
* It works in the car's own size, so it is the same at toy scale, and still pulls in at walls.

## 6. Checked, and not checked

* Checked in the real house: each move at 44 cm and full size; stairs from the landing to the top, walking and running; 120,000 random steps. Toy: none inside a wall, none through a floor.
  Full size: 118 single steps brushing something, mostly in the middle of a vault or a climb up; the 25 that were printed lasted a few steps each.
* Checked: the car camera through gas, corner, braking, reversing, with no jumps; the game played from the home page (walk, jump, car list); the loading screen with the new controls.
* **Not checked:** how any of it FEELS (this machine draws about one picture a second), a real controller, a real phone, frame rate on a real card. The numbers in `MOVE`, `RUNS`, `EYES` and `ROPE` are first guesses to tune with her.
* Known gaps: you can walk through trees and parked cars, as before. No shimmying along a ledge (nor in Ironclad).

## 7. Next

Her order: the wood panels rebuilt as clean geometry (fireplace room first), then the backyard skatepark and track, then the interior designer with furniture and the final bake.

## 8. Later the same day: 18 cm is the largest toy

> "Can we make toy (18cm) the largest RC"

Read as: no toy size above 18 cm. The 44 cm and 30 cm sizes are gone. Z (or Settings) now goes between **Toy, 18 cm**, where a game starts, and **Full size**. Cars follow your size, so toy cars are 1:10: the Cruiser
is 53 cm long. The choice is saved as `manca-scale` (the size itself, not its place in the list); a saved full size carries over, a saved 44 or 30 cm becomes 18 cm.
Where sections above say 44 cm, that was the size at the time.

### Correction, a little later

> "but I wanted the smaller sizes too..."

The reading above was wrong: "the largest RC" meant the largest of several toys, not the only one. Three toy sizes (18, 12 and 7 cm) were built and tried, but never pushed, because she then decided:

> "also, maybe we can have just 2 toy sizes / 1:10 and desk toy / Full size human, car / 1:10 toy, car / Full size human, desktop toy"

### Three ways to play (`BODY.list`)

| Z or Settings | You | Cars |
|---|---|---|
| Full size | full size | full size |
| Toy 1:10 (where a game starts) | 18 cm | 1:10, the Cruiser is 53 cm long |
| Full size, desk-toy car | full size | 1:24, the Cruiser is 22 cm long. "Desk toy" was hers, 1:24 was picked for her: change the `1/24` in `BODY.list` |

* `BODY.k` is your size and `BODY.c` the cars' size. They were one number before.
* **Desk toy:** the car list puts it where you are looking, up to 3.1 m away, on a floor or on anything flat such as a worktop. If you look at nothing flat, it goes on the floor 1.7 m ahead. Enter (Y) says "drive" instead of
  "get in": the view goes to the car, you stay where you stand, and Enter puts you back exactly there (`stood` in `cars.js`), at any speed.
* `BODY.near`: behind a desk toy the picture starts 4 cm from the eye instead of 10, or the floor would be cut open. The sunbeam, mist and film effects are told too (`npc`).
* The choice is saved as `manca-mode`. A saved full size from before carries over; anything else starts at 1:10.
* Checked in the running game: placed on the hall floor and on the kitchen island, driven on the floor, let go, back at the same spot. Not checked: driving off the edge of the worktop, changing
  size while driving, a desk toy on the lawn (the mown grass is taller than the car), a controller, a phone.
