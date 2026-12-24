# Handover, 24 Dec 2026: pause menu, spawn point, house doors

## State
| Where | What | Status |
|---|---|---|
| `main` (live) | First pause menu (commit 7c74644) | Live. Tested headless at desktop and phone sizes |
| `wip/house-spawn-doors` | Spawn fix, door fixes, ground floor fix | NOT live. Ground floor fix untested |
| `wip/pause-restyle` | Pause menu restyle | NOT live. Unfinished, never test-run |

## Her requests, in order, with what was done

1. "trying to add a pause menu to my game at Sylent99.Github.io" (with her "Start card" concept file)
   - Built the card into `game/world/index.html`. Esc, controller Start, and the hub's touch button (now "II") open it. Resume, Music, Settings, Mods ("No mods yet"), Quit. Pushed to main.

2. "How does esc to pause work if esc closes full screen or returns control from the window"
   - Explained: with the mouse captured, the pointer-lock release triggers the menu. Captured case not tested on real hardware.

3. "I guess now that we have a working pause menu, can you suggest the perfect layout, considering the styles of the start menu and the loading screen, and if I like portal's pause menu"
   - Mockup: left-aligned list over the frozen game, logo top left, key hints.

4. "Yes, but use the game's official fonts, and make the controls look consistent etc"
   - Started; she interrupted.

5. "Use the sylent interactive logo / use the buttons style from the start screen / and make the controls match the loading screen / Don't worry about mobile rn, I just want the pause menu to match aesthetically"
   - Wrote the restyle (start screen's exact logo, silver bar buttons in Space Mono, loading screen's keyboard and legend). Interrupted before testing. On `wip/pause-restyle`.

6. "Okay, it will take a whole design process I guess / But I'd rather we colored and textured the house component by component and made the doors work / and fix the spawn point to be not underneath the floor"
   - Pause design parked.
   - **Spawn:** (0,0) was inside the Victorian, under its floor. Moved to x -1.55, z 13, facing the front door. Tested: spawns on the ground.
   - **Doors:** front, back and balcony doors are named `Doors_*` or load as groups, so they never became openable. Fixed, handles swing with doors, shut doors now block. Tested: 35 doors register, front door opens on E.
   - **Ground floor:** the floorboards face downward in the model, so collision ignored them and you fell through indoors. Fix written, **test was interrupted**.
   - **Colour and texture:** not started. To be done component by component, with her.

7. "PLEASE HANDOVER IT'S BEEN 20 MINUTES"

## Next steps
1. Test the ground floor on `wip/house-spawn-doors` (walk in the front door, stay at floor height), then merge to main and push.
2. Tell her: E opens doors (the loading screen does not list it).
3. Agree the first house component with her before colouring. Model materials and node names are in `assets/models/victorian.glb`; colours come from `roleOf()` and `HOUSE_COL`.

## Watch out
- The start picture was taken from the old spawn, so it will no longer match the first view.
- Only the front door was tried. Hinge side on other doors is a guess; check in game.
- Existing bug, not fixed: `assets/audio/sound.js` footstep paths 404.
- Headless tests take minutes (software rendering). She has objected to long silent waits. Keep steps short and ask before long ones.
