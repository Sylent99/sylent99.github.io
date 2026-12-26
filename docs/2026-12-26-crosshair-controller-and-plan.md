# Crosshair, controller, and the plan for the 1 acre plot (26 Dec 2026)

Beatrice's words are quoted exactly, next to what was done or decided. Check the work against the quotes, not against the summaries.

## Her requests, in order

1. "Nah, they sucked when I left them / Total rework / I want to add controller support"
   - "They" are Ironclad's roads. They are not being ported. Roads would be a total rework, some other time.
   - Controller support: see "Controller" below.
2. "Actually, there seems to be near full support except for the title screen but I want to discuss next plans. / We're gonna finish up
   texturing the house, then do a full light map, reflection, and shadow map pass, especially for the wood paneling / and we're gonna scale
   the character down to [generic idea of toy story] / and port all of the camera stuff, movement, parkour, etc / Essentially / We're
   keeping focus INSIDE the 1 acre plot until everything there is up to spec, and that means driving and skating around the house too and
   probably a back yard skate park and race track or something / I think there's other stuff like light placement, adding like a crosshair
   so there's no weird issues with the wrong thing being interacted / We'll fully furnish the house once we get the model and textures 100%"
   - The title screen gap: a controller can now start the game.
   - The crosshair: built, see below.
   - Everything else became the plan below. Nothing outside the plot gets worked on until the plot is done.
3. "scale test should be like 4 / It's so we can use the house we spent a week working on as a playground"
   - Read as "make the scale test step 4 of the order", and she was told so. **Not confirmed**: it could also have meant quarter scale.
4. "Let's do it"
   - Said to "Want me to start on the crosshair and controller update?". It covers those two things only.
5. She sent `Controller_UI.svg` with no words, during the controller work.
   - Read as "use this controller drawing". Its visible controller lines replaced the plain drawing on the loading screen. The file also holds
     a mouse, which is **not used** yet, and a hidden layer with a picture of an Xbox icon including its logo, which was **left out** of
     the repo. It is CC0, not her own drawing (see 6); where it came from is not recorded.
6. "Looks great / Controller was cc0, not mine / and I'd like the crosshair to be invisible until ready to interact / And I want the click to
   have the same splash effect as the cursor"
   - Credit fixed: the note in `index.html` had called the drawing hers. It is now marked CC0 there and in the README's credits.
   - The dot is now fully hidden unless there is something under it to use.
   - The splash is the same ring the site's cursor makes (44 px, white, 0.42 s), at the crosshair. It plays when something is **used**: left
     click, E, RB or X, and at the fingertip for a touch. A click on nothing makes no ring: that was a choice, not her words.
   - Left click did nothing in the game before. It now uses what the crosshair is on, the same as E, because she spoke of "the click".
     The first click, which hands the mouse to the game, uses nothing.

## The plan, in the agreed order

1. Crosshair: use what you are looking at. **Done here.**
2. House textures, one component at a time, wood paneling first. They must hold up from a few inches away, because the character will be
   toy sized. Check each from standing height and from the floor.
3. Light placement, then a draft bake of light, shadows and reflections.
4. Scale test: try a few toy heights.
5. Movement, parkour and camera, fitted to the real house. Keep her movement and car numbers; convert the scale around them.
6. Backyard skatepark and track.
7. Furniture, then the final bake.

## Crosshair

* Nothing is shown until something usable is in the middle of the screen. Then a dot appears, with a short label for the button.
* Left click, E, RB or X use it, with the site cursor's splash ring.
* Use acts **only** on what the dot is on, within reach. Nothing under the dot: nothing happens. It never picks "the nearest thing" now.
* It covers house doors, garage doors, light switches, cars, and a car's own front doors. Walls block it.
* Getting in a car also needs the car under the dot. Standing beside it is no longer enough.
* Touch: tap the thing itself.
* Code: `aimAt`, `aimTick`, `aimUse`, `tapUse` and each house's `sight` in `game/world/index.html`; `api.look` in `game/vehicle/cars.js`.
* `sight` uses the house's collision triangles, so a new door, switch or wall works as soon as it is in the usual lists.

## Controller

Code: `game/input/pad.js` (which pad, dead zones, rumble, saved settings), `pad()` in `game/vehicle/cars.js`, the pause menu in
`game/world/index.html`, and `padLoop` in the home page.

| Where | Buttons |
|---|---|
| Title screen | A or Start: new game |
| On foot | Left stick walk, right stick look, hold A or click the left stick to run, RB or X use, Y get in, d-pad up flashlight, down room lights, left look, right car list, Start pause |
| In a car | RT gas, LT brake and reverse, left stick steer, A or right stick held down handbrake, right stick tapped down throws the drift, Y get out, d-pad up lights, down back on its wheels, left camera, right car list, left stick click horn |
| Menus | D-pad or stick, A choose, B back |

* Pause menu, Settings, Controller: look speed 1 to 5, invert look, rumble. Kept in the browser.
* The most recently used controller is the one that counts; empty slots are skipped. Unplugging it pauses the game.
* Hints name the buttons of whatever was used last, keyboard or controller.
* Loading screen: the CC0 drawing she sent, buttons light up as they are pressed. The drawing has one shape on each shoulder, so LB and LT share it,
  and so do RB and RT.

## Tested

In headless Chrome with a **simulated** controller and slow software drawing:

* All 37 house and garage doors and all 29 light switches are found by looking at them. A door 5 m away is not. A look costs about 0.25 ms.
* From two spots out of the 148 tried, a door was still picked with the view turned 70 degrees from its middle. Not looked into; most likely the leaf
  or its frame was still under the dot, close up.
* Title screen to game with A, walk, look, flashlight, open a car door with RB, get in with Y, gas and steering reach the car.
* Pause menu, Settings, Controller page, changing and saving values, B back out, d-pad right to the car list.
* Car numbers are the same as before this change (0-60 in 7.07 s, same drift angles, same 180s).

**Not tested:** a real controller, how rumble feels, iPhone, touch, unplugging mid-game. Her iPhone did not see her 8BitDo on its latest
firmware; nothing here changes that.
