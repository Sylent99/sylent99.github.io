# Light cards: five chats, one light layer each (ALL FINISHED 2026-12-27, nothing left to run)

Beatrice's words (2026-12-27): "You can make five cards for me to open in separate chats do drop this to about 20 minutes". This follows her earlier "fix the upstairs bathroom if necessary and this
access door / and then you can do everything else in the bigger ideas as planned / Go for it".

The Victorian's light is being path traced in Blender (Cycles) and saved as layers over the untouched textures. The lead chat rebuilds the paneling, writes `tools/bake-light.py` and joins the layers
in the game. Each card chat bakes ONE layer and changes nothing else.

| Card | Layer | What it holds |
|---|---|---|
| 1 | `sky` | soft daylight from the sky and its bounces |
| 2 | `lamps` | light from every ceiling lamp and lantern, with its bounces (DONE by the lead chat) |
| 3 | `sun_am` | sunlight bouncing around the rooms in the morning |
| 4 | `sun_noon` | sunlight bouncing around the rooms at midday |
| 5 | `sun_pm` | sunlight bouncing around the rooms in the evening |

## What a card chat does

1. Clone `SYLENT99/sylent99.github.io` (push access is needed), branch `main`.
2. Wait for the lead: the file `docs/cards/READY` appears on `origin/main` when the paneling and the bake tool are finished. Check with `git fetch` every 30 seconds, in foreground commands of up to
   9 minutes. Do not write a bake tool of your own meanwhile. If it has not appeared after 45 minutes, stop and tell Beatrice.
3. `git pull`, then read `docs/cards/READY`. It holds the exact install and bake commands, how long they take and what a good result looks like. Follow it for your layer.
4. Look at the finished picture. Mostly black (outside the lamp layer), speckled or empty is wrong: say so instead of pushing it.
5. Commit only `assets/models/light/<layer>.*`, `git pull --rebase`, push to `main`. If the push is refused because another card got there first, pull and push again. Never force push.
6. Tell Beatrice in a line or two that the layer is in. The lead chat does the joining and the testing in the game.

Do not touch `game/world/index.html`, the model, or another card's layer.

## After all layers are in (lead chat)

`python3.13 tools/bake-light.py join`, look at the rooms at 9:00, 13:00, 17:00 and at night, push `suns.webp`.
