# Manca: roadmap and handover

The chalkboard. One living file on the repo: what the game is trying to be, what is on, what is next, what is done. **Change this file; do not start a new handover.** Updated 2 January 2027, 04:21.

Beatrice's words are quoted exactly, next to what was done or decided, so everything can be checked against what she said and not against a summary of it. What Claude suggested is marked as a suggestion everywhere.
It took in the 12:45 handover, `2026-12-28-lag-doors-rails.md` and `cards/what-the-game-is.md`; those three now only point here (full text in git history, commit c4a44c1).

Repo: `SYLENT99/sylent99.github.io`. The game runs on the home page, sylent99.github.io. Never send her to another address for the game.

**Contents:** 1 The board · 2 What the game is · 3 The skateboard as a desk toy · 4 The state of the game · 5 How she wants the work done · 6 Technical notes

---

## 1. The board

> "Let's combine it all into one "handover" / we'll make it a game roadmap? / idk / it could stay on the repo, like a chalkboard / I think it'd be good to start step 1 / the point is we're trying to reintroduce components so the game really is what it's trying to be / rn there's no real game other than aimlessly driving and walking around"
> (28 December, 17:40)

**The goal right now, from those words:** bring the pieces back one at a time until there is a game here, and not only somewhere to walk and drive. The check for each piece is her own list in 2.2 ("skill ceiling / creativity / ... / flow state") and one question: does moving feel good for no reason?

| | What | Where it stands |
|---|---|---|
| **Now** | A stable 60 to 120 frames a second with no stutter, a smaller world, and a new way of drawing the outside from inside the house (section 1.1) | **First round of fixes confirmed by her second speed test (1.4): no late frames indoors; outdoors 15 to 19 ms.** World: the houses share one plot (her decision, 1.2) |
| **Now** | About 20 seconds to load, every time, on her PC (section 1.1) | **32.9 s before, 21.7 s after (1.4), her Firefox.** Shaders are 8.1 s of it now |
| **Next** | The skateboard and skater as a desk toy (section 3): make it feel good | On the site. She tried it 28 December 19:07: "it technically works, but there isn't anything about it that feels particularly good yet". Sliders are on the skate page; the house reads the same saved values |
| Next | Grinding real edges in the house, step 2 (section 3) | Not started. Extend `tools/house-edges.py` to the whole house |
| Next | The wood panels, fireplace room first (4.3) | Not started. She has not said whether this comes before or after grinding |
| Later | Driving as the same body: the dodge, the swerve, the countersteer (2.4) | Idea, hers |
| Later | A session with a second person: answer each other, no score (2.5) | Idea. Chi Sao is her pointer for the controls (2.5b) |
| Later | The TV, the remote, falling in (2.2) | Idea, hers. No TV in the house yet |
| Later | Window: fall into the field by looking (2.2) | Idea. Both halves exist already |
| Later | Music room | Idea, hers |
| Later | Backyard skatepark and track; interior designer, furniture, final light bake (4.3) | Agreed before the design talks |

**For a fresh chat:** read this file, then talk about what she thought of the skateboard. For detail: moving and cameras `docs/2026-12-28-movement-and-cameras.md`; light and performance, sections 11 to 14 of `docs/2026-12-27-performance-and-light.md`; skating `docs/2026-12-10-skate-practice.md`.
She has not yet reported back on the afternoon's fixes either (4.4): how the house runs on her PC, and whether the shimmer is better.

---

### 1.1 Start here: speed (asked for 28 December, 19:07; nothing done yet)

Her whole message:

> "So I tried the skating and it's just about where I left it / it technically works, but there isn't anything about it that feels particularly good yet / should I take the handover and take it to a new chat? is this one about done? / Also it seems to take about 20 seconds every time I load it not just the first / Moreso I want the game locked at a stable 60-120 FPS with no stutters / We can probably reduce the world size and change how the world is drawn from the inside of the house / We could probably use HDRI for the windows or the world around the house, but I'm not sure yet"

**What is hers:** 60 to 120 frames a second, locked and stable, no stutters. A smaller world. A different way of drawing the world from inside the house. A picture of the surroundings (HDRI) for the windows or for the world around the house: **"I'm not sure yet"**, so talk it over with her before building it.

**Known:**
* Her PC: RX 580 8 GB, i7-8700, 16 GB, and she wants the fans quiet. A quiet 120 needs far less work per frame than a quiet 60.
* The game never runs above 60 now: `FPS_CAP=60` in `game/world/index.html` (F or the pause menu: 60, 30, off). A 120 setting has to be added, and only helps if her screen shows 120. Ask her what her screen runs at.
* From inside, the game already skips what no window shows (`PORTAL`, `FENCE`), but what a window does show is drawn in full: grass, trees, terrain, sky, clouds.
* **No frame rates have been measured on her PC in this work.** The test machine has no graphics card and cannot answer this. The built-in browser of the Claude app runs on her PC and shows her real card: read frame times there. Ask first, tell her what will run and for how long.

**Order suggested by Claude, not decided by her:**
1. Measure on her PC: time per frame (average and the worst ones) standing in the hall, at a window, on the porch, on the lawn, and driving the toy car; then with grass, trees, far land, mirror, shadows and clouds each turned off, to see what costs what. Stutters are single long frames, so record every frame over 17 ms with what happened in it (a shader made late, a shadow or reflection picture redrawn, trees loading, memory being cleaned up).
2. Remove the stutters, then lower the steady cost by the biggest item first.
3. Cut the world to what can be seen from the plot. Ask her how far she wants to be able to walk.
4. The outside from indoors. A flat picture works for things far away, because they do not shift as you walk past a window. The porch, railings, grass and trees close to the house do shift, so a picture of those would look like a poster stuck on the glass. A middle way: keep the near things real and make everything beyond roughly 20 to 30 m one picture. The game can take that picture itself, so it matches her own land, hour and weather, which a downloaded HDRI cannot; it must be taken again as the hour changes, a piece at a time so it does not cause a stutter.

**The 20 seconds:** Claude timed 8.7 and 9.0 s on her PC on 28 December (4.2.6), but in the Claude app's own browser, with the game page opened directly and not through New Game on the home page, in a small window. She gets about 20 s, every time. **Do not tell her it loads in 9.** Not known why they differ. Ask which browser she uses, and time it there the way she plays: home page, New Game, picture. To check first: whether her browser keeps the 40 MB between visits, whether it keeps the finished shaders, and what loading inside the home page adds. In the browser's console, choose the game's frame, then `performance.getEntriesByType('mark')` lists where the time went.

**The skateboard after that:** she has said it does not feel good, not why. Ask one thing at a time (push, turn, pop, landing) and do not guess at numbers. Her words for the aim are in 2.2: cat-like, flow, feeling good when taking it easy.

### 1.2 The evening of 28 December, from 19:29

| Her words | What was done, or what it settles |
|---|---|
| "Read docs/ROADMAP.md in SYLENT99/sylent99.github.io and start at section 1.1." (19:29) | Started with step 1 of the order in 1.1: measuring. |
| "I play in Firefox" | Answers the question in 1.1. Claude's 8.7 and 9.0 s were timed in the Claude app's own browser, which is built on Chrome. Loading and stutters have to be judged in Firefox. |
| "My screen is 60 HZ" | The goal on her PC is a locked 60. A 120 setting would show her nothing. Doing less work per frame still matters, for quiet fans. |
| "And idk how far the player should be able to walk as I'm not sure whether it's about all houses appearing at the same time, or if they technically take the same plot and they're all intertwined, so you can walk in one house and walk out the other" | Two readings, open at that moment. Claude said the shared plot is easier for speed, because only one house has to be drawn at a time. |
| "Take control of my computer would be better right?" (19:47) | Answered: partly. Claude can see Firefox on her screen but not click or type in it. The built-in browser can be controlled, but is not Firefox. |
| "Sorry, I stopped you because I wasn't exactly sure what 1.1 was and I was hoping things could go by quicker since I really want to get skating and driving right / that was an issue in the past due to long load times and stutters" (19:50) | **What it is all for: skating and driving that feel right.** Speed work is there to serve that. Keep it short and say plainly what a section number means. |
| "And I think I'd like them to share a plot" | **The houses share one plot**, intertwined: walk into one, out of another. "I think" is hers. How that works is not designed. |
| "Driving to different locations isn't really what my game is about, and the actual city might be within the house" | The outside world can be small. "Might" is hers: the city inside the house is an idea, not settled. |
| "So, I'd be really happy if I could get my game feeling like a real game tonight" | The aim for the evening. |

**The speed test** (`game/world/speed.js`, opened with Settings > Speed test (1 min) in the pause menu, only downloaded when asked for). It reports:
* where the load spent its time, and which files were downloaded again;
* late frames while she played before the test, with the jobs that ran just before each one (`JOB()`, `FRAMES`, `lateTick` in `game/world/index.html`; this small log is always on);
* the cost of one picture in six places, and in three of them with grass, trees, far land, everything outdoors, the house, the mirror, the finishing passes, edge smoothing and most of the pixels taken away in turn;
* the extra cost of the jobs that run now and then: three kinds of shadow, trees, reflection pictures, a sky photo;
* walking in the hall, walking on the lawn, and driving the toy car, seven seconds each.
The numbers are page plus graphics card, worked out by making frames back to back. The hour is held at 13:00 while single pictures are measured, and her place, size and hour are put back afterwards.

**Checked:** run from start to finish twice through the real menu in the test browser. Its numbers there say nothing about her PC (no graphics card). **Not checked:** Firefox, which cannot be installed on the test machine.

**Suspects to look at when her result is in, none confirmed:** Firefox may build every shader again on each load, where Chrome keeps them; sky photos are 4096 x 2048 and are unpacked and sent to the card in one go when a new one is due; reflection pictures are redrawn while you move about indoors.

**Next:** her result, then the biggest stutter and the biggest cost, then skating (ask her one thing: push, turn, pop or landing), then driving.

### 1.3 Her first speed test, and what was done with it (28 December, 20:08 to 21:00)

She sent the test's result with no words of her own. **Before the fixes, Firefox 162, her PC, High, 1358 x 750:**

| Measured | Result |
|---|---|
| New Game to first picture | 32.9 s: files 4.5, building the world 4.6, **shaders 21.8**, first picture 2.0 |
| While she played (80 s) | 4,025 frames, 552 late, worst 1,702 ms. 481 of the late ones had a reflection picture in them |
| One picture, ms | hall 14.4, front room 27.9, porch 36.0, lawn 34 to 37 (needs to be under 16.7) |
| What it went to on the lawn (34.1) | grass 19.5, edge smoothing 8.5, trees 5.7, house 2.3, far land 0.5 |
| Jobs now and then | sky photo 45 ms, sun through the windows 22, sun shadows 9 and 8 |

**What was found and changed** (measured on her PC in the Claude app's browser, which builds shaders the same way as Firefox on Windows, by timing each shader with a fresh copy so nothing came from a cache):

* **Shaders.** The house's shader was built three times (plain, mirrors, thin bars) at 5 to 7.5 s each: 19 of the 25 s. Causes: `fbm()` noise written out in full about 25 times; the live clouds' field, which has not been drawn since the photographed skies cover every hour; every shadow lookup written out two to four times.
  Now: `fbm()` looks a picture up (`NOISE_T`, made once at the start); `cshade()` returns 0; each lookup is written once; mirrors and thin bars get their one pattern as a constant (`PAT`), which leaves the others out. In that browser, uncached: 25 s for all shaders before, 9.6 s in the game after.
* **Grass.** The same noise was worked out from scratch some 18 times for every corner of every blade. That is why it cost so much. Layers of fur at High also went from 34 to 24, Medium 23 to 19 (pictures before and after look alike).
* **Reflections never rested.** About 40 spots, each 12 sides and a fade, were all taken again every quarter hour of the game's clock (19 seconds), which takes longer than that to do. Now: a new hour counts only for spots within 7 m, twice an hour, at half the pace; lamps and doors still count everywhere, at once; in between it does nothing (`PRB.nap`).
* **Which windows can you see** (`portalTick`): one window could take 45 lines of sight in one frame. `sight()` now asks only the squares the line crosses (4.5 times faster, 4,000 random lines give exactly the same answers), and the job can stop in the middle of a window.
* **Sun through the windows, sun shadows, sky photos:** spread over several frames (`HS.todo`, `HS.busy`, `skyFeed`), one job a frame.

| One picture, ms, her PC | Before (Firefox) | After (Claude app's browser) |
|---|---|---|
| Porch | 36.0 | 19.6 |
| Lawn towards the house | 36.5 | 20.4 |
| Lawn towards the woods, toy | 34.1 | 17.6 |
| Lawn, full size | 37.2 | 16.7 |
| Hall | 14.4 | 17.4 |

**Careful with this table: two different browsers.** Before the fur layers were cut. The hall is not better in it. The app's browser ran in the background, so its play and stutter numbers mean nothing (one frame a second) and are left out.

**Checked:** six views before and after look the same (`tools/test/shots.mjs`); every material has the noise picture; sunlight on the floor after small steps of the clock matches a direct jump; a run through nine hours of skies. **Not checked:** her Firefox, her phone, a door swinging in the sun.

**Known, not done:**
* Outdoors is still not safely under 16.7 ms. Next: edge smoothing or fewer blades, and the smaller world her shared plot allows. The far land itself costs almost nothing (0.5 ms); trees cost 3 to 6.
* The hall: about 800 to 1,100 separate things drawn per picture. Joining them is the way down.
* The plain house shader still takes about 3 s. Its shadows are the largest single part left.
* 103 of 143 files were downloaded again (34 MB, about 3 s): probably every push to the site makes the browser fetch everything again. A store that goes by content would fix it.

### 1.4 Second speed test, the missing ground, and steering by the trucks (28 December, 21:00 to 21:20)

**Her second test, Firefox, 20:59:** first picture 21.7 s (was 32.9), shaders 8.1 s (was 21.8). Walking in the hall: 418 frames, 0 late (was 119 late). Driving the toy car in the hall: 420 frames, 0 late (was 121). Walking on the lawn: 19 late (was 159). One picture: porch 17.7 ms (36.0), lawn 15.4 to 18.5 (34 to 37), hall 16.9 (14.4, not better).
**Not solved:** in the first ten seconds of play there were single frames of 2,803 and 1,368 ms, nearly all of it the page's own work. Not the sound starting (84 ms on the test machine). Something at the first click or the first frames; look there first.

| Her words | What was done |
|---|---|
| A picture with no ground, only grass over grey (21:00, sent without words) | Claude's mistake in 1.3: the noise picture was the 17th in the ground's shader, and Windows allows 16, so no ground was drawn. The litter now borrows the leaves' relief. The test browser allows 32 and could not show it; **`tools/test/limit.mjs` counts them. Run it after any shader change.** |
| "turning feels the worst since it doesn't actually steer based on the trucks" (21:00) | True: the stick turned the board at a fixed rate and the trucks were turned afterwards to match. Turned round, next rows. |
| "It shouldn't be 15 minutes" (21:07) | Said after Claude gave that as the time. Keep steps short. |
| "The wheel physics can be borrowed from the cars, and we can use a tire grip/hardness multiplier does that make sense" / "4 wheels" | `truckSteer` in `game/physics/ride.js`: four wheels, each with its own direction and its own drag, pushing by the car's tyre curve (`SHAPE` 1.5 and `STIFF` 9, as in `cars.js`). `FEEL.hard` is the multiplier: "Wheel hardness (soft grips, hard slides)". |
| "And the trucks already turn from the pivot and kingpin" | Kept: tan(steer) = sin(lean) x tan(33 degrees), front one way, back the other. The stick only leans the deck; "Loose trucks" sets how far (18 degrees). |

* Measured at full stick (`tools/test/turn.mjs`): circle of 1.25 m at 1.5 m/s, 1.3 m at 3, 3.7 m at 6, 11 m at 10. At 6 m/s, hardness 0.7 gives 2.6 m and 1.6 gives 6.3 m. Leaned in after a quarter of a second. Carving costs speed.
* How far you can lean at speed follows from the grip, so a full lean slides a little (about 5 degrees).
* The kickturn by stick now only happens under about 1.5 m/s. It used to happen up to 3.5, which covered much of the steering.
* The skater leans into the turn by how hard it pulls (`RIG.body`).
* Landed more than 20 degrees crooked, the old easy grip swings the board round without losing speed, then the wheels take over. Ramps, powerslides and reverts still turn the old way.
* An ollie and a kickflip still work. **How it feels: nobody has tried it yet.**
* The sliders for looseness and hardness are on the skate page only.

### 1.5 Her first ride on the new steering (28 December, 21:20 to 21:50)

| Her words | What was done |
|---|---|
| "Hmm, it's okay at lower speeds but bad at higher speeds" / "higher speeds got too wide" | More grip as speed comes (`WHEEL.GRIP` 1.7, `FAST` 1.3). Full stick, radius before and after: 6 m/s 3.7 to 2.5 m, 10 m/s 10.9 to 4.8 m, 14 m/s 22.4 to 9.8 m. Slow turns are as they were (1.2 to 1.3 m). Steady, no spinning out, at every speed measured. |
| "and the body lean doesn't look natural, and should probably affect weight distribution" | The body is no longer one stiff tilt: hips go in, the back follows about half way, over the heels you sit back and fold forward, over the toes the chest stays up, knees take the load, shoulders turn into the curve. The lean loads the inside wheels until the pull of the turn balances it. |
| "and the feet barely move" | Claude first took this to mean a missing pushing motion and began on it. |
| "Not what I asked for and not why the feet looked frozen." (21:21) | **Pushing motion left out. Don't add one unless she asks.** Claude had decided the meaning instead of asking. |
| "Well it's like, lower speeds kind of more steer with the feet, not the body" / "The lean is more of a how much weight is on the front and helping your body counter the gs" (21:23) | **The rule for steering.** Slow: the feet tip the deck. They slide to the toe or heel edge, the other end of the foot lifts, the front foot turns into the curve, the body stays nearly upright (8 degrees at 2 m/s). Fast: the body leans by how hard the turn pulls (35 degrees at 7 m/s) and moves weight onto the front truck (`BODY_L.nose`). |
| "You can actually partly use the car's suspension for how the body leans and responds" / "Except it leans into turns rather than out of turns" (21:24) | `bodyRide` in `ride.js`: the car's spring (1.9 a second, damping 0.6 against the car's 0.55), driven by the pull of the turn, turned round so it leans in. The same spring carries leaning forward when speeding up, back when braking, and knees sinking under load. |
| "But it did see a large improvement" | About the trucks and four wheels in 1.4. |
| "And we need to port the car's camera as well" | The rope camera from `cars.js` (`ROPE`), in `skate.js`, at a skater's size: trails when you speed up, comes in when you brake, swings to the outside of a corner, tilts a little, widens with speed. It follows the way you roll, not the deck. Bonnet and side views were not brought over. The skate page keeps its own camera. |

* **Weight on the front truck is small on purpose** (`NOSE` .05). At .22 the back slid out at 6 m/s and above.
* Checked by numbers and four pictures (`tools/test/turn.mjs`, `carve.mjs`): slow and fast, both ways; ollie and kickflip still work; the skate page runs. **Not checked: how it feels, the camera in motion, a controller.**

### 1.6 Gradual lean, legs as the suspension, one constant grip (28 December, 22:11 to 22:30)

| Her words | What was done, or what it settles |
|---|---|
| "I guess the way the body responds to quick turns / I think the car's body roll is more instant and a skater's lean is more gradual" | The lean has a slow spring of its own (`BODY_L.LEAN_HZ` .95, no overshoot; the car's is 1.9). The body goes first; the turn can only be as hard as the body is in to hold it, plus .55 g the feet do alone (`WHEEL.AHEAD`). At 8 m/s a full lean builds over about 0.6 s, and changing sides means coming up and over. Below about 3 m/s the feet's share is nearly everything, so slow steering stays quick. |
| "and the left lean looks pretty intense" | Left is the toe side for goofy: straight legs tipped over like a plank. Hips go in less there, knees bend more, and the most that is shown is 28 degrees both ways (was 35). |
| "and the controls probably need to be reworked" | **Not done. To talk about.** Suggestion from Claude: the stick becomes your weight in every direction (toes, heels, nose, tail) and pushing moves off it. She hated Session, which gives each stick a foot, so be careful with that idea. |
| "think of skating like surfing on top and underneath is 2 sets of skates that turn independently from one another" | **The model to build on.** Each truck now has its own lean: the front starts the turn, the back follows (`S.lean`, `S.leanB`, `WHEEL.BACK`), shown on the board. They cannot be steered separately by the player yet: that belongs to the controls. |
| "so we may be able to hone how skating feels by: / learning ice skating physics" | Looked up, not built. A skate glides almost freely along its length and holds sideways, so speed comes from pushing sideways against the edge while straightening the leg. For the board that means: straightening your legs out of a carve should give speed. |
| "also considering adding caster boards" | Considering, not asked for yet. A caster board has two decks joined by a sprung bar, one tilted caster under each, and is driven by twisting them against each other. The two separate trucks are a step toward it. |
| "and I think the skating feels sort of slow to accelerate / and feels a little slow top speed" | Push strength 8 to 13, top speed 14 to 19 m/s. 10 m/s after 0.8 s. |
| "and it has too much deceleration / it just feels like there's resistance" | There was: rolling loss of 1.01 m/s every second plus air, about 1.5 a second near top speed. Now .12 plus half the air. 5 seconds of rolling from 19 m/s ends at 16.6. A carve gives back 80% of what the wheels scrub, was 50%. |
| "the skater's head doesn't turn either" | The head looks along the way you roll and ahead into a turn, by up to 75 degrees; the neck does a third of it (`J.look`). |
| "I think what will be special about my game's physics is consistency / Weight and friction and speed are constants" | **A rule for all physics here.** The grip that grew with speed (1.5) is gone: one grip, 2.6, at every speed. Fast turns come out at 5.3 m at 10 m/s and 11.7 m at 14. Don't add helpers that change grip, weight or friction by situation. Still breaking it, from before: landing crooked uses an easier grip, ramps and powerslides turn the old way, gravity softens at the top of a pop. |
| "I'd say the skating right now is minimum acceptable skate game feel" | Where it stood before this round. |
| "and we want the legs to be the suspension (extension and compression)" | One leg spring (`BODY_L.leg`, 2.3 a second): sinks under the pull of a turn, crouching and braking, takes a landing by how fast you came down, pushes straight for a pop. So far it is what you see; it does not change grip or give speed yet. |

* Speed settings saved on the skate page (push speed, push strength, rolling loss, wobble) are reset once so the new ones apply (`feelV` 3). Other sliders are kept.
* Checked by numbers and pictures (`feel.mjs`, `turn.mjs`, `carve.mjs`). **Not checked: how it feels.**
* Sources for the skating: Delft and VU Amsterdam papers on the speed skating push-off (link.springer.com/article/10.1007/s12283-021-00362-1); Wikipedia, "Caster board".

### 1.7 Truck pivot angle, wheels that bite, and the cars' grip (28 December, 23:02)

She sent a drawing titled "Truck Pivot Angle" and a pasted text about pivot angles. The table is not her writing and was not checked.

| Her words | What was done |
|---|---|
| "Hmm the steering doesn't feel responsive enough and the trucks need to steer more idk" | Steer more: next row but two. Respond sooner: the deck follows the stick faster (24, was 15), the back truck follows sooner (14, was 9), and the feet may turn the board .9 g ahead of the body (was .55). At 8 m/s the turn pulls .5 g after an eighth of a second; it was .1. The body still leans gradually. |
| "It might be a friction thing as the cars feel too slidey when trying to corner tooo unless it's a weight thing" | Friction. Cars: `FEEL.GRIP` 1.0 to 1.3, `STIFF` 9 to 14, and `LEVER` so that narrow cars don't roll over on the extra grip. The car with the id `cruiser` at full steering: pull at 10, 15, 22 m/s was .83, .87, .84 g, now 1.06, 1.10, 1.15; circle at 15 m/s 26 to 21 m; tail out at 22 m/s 3.8 to 0.9 degrees. |
| "So in principle, poly urethane wheels replace ice blades" | The wheels bite after less slip (`WHEEL.STIFF` 9 to 16): free along, holding across. Grip 2.6 to 2.8, still one number at every speed. |
| "Maybe a small issue is the trucks need a um, angle to them? the kingpin is staight, but the pivot is like the angle of caster wheels on a caster board" | **She was right, and it was not small.** The pivot axis was 33 degrees from the deck, flatter than the flattest street truck in her table. Now 45, with a slider from 30 to 65 ("Truck pivot angle"). The drawn kingpin stands nearly straight, as she says. |
| "the angle of the skateboard affects how much the trucks steer" | That is the rule in the game: tan(steer) = sin(lean) x tan(pivot angle). For the same lean, 45 steers 1.5 times as much as 33 did, 50 1.8 times, 60 2.7 times. The deck may lean 20 degrees (was 18). |

* Circle at full stick, before and now: 1.5 m/s 1.23 to 0.75 m, 3 m/s 1.29 to 0.77, 6 m/s 1.91 to 1.69, 10 m/s 5.3 to 4.4, 14 m/s 11.7 to 8.8. Slowly rolling the trucks decide; fast, the grip does.
* The turning brake that grew with speed is gone, to keep to the rule of constants (1.6).
* These changes were found unfinished in the working folder, dated a few minutes earlier and quoting this request, from a run she had stopped. She said why at 23:24: "Hmm, I had stopped a message thinking 45 degrees was a bad angle, but this makes it seem super fair". Claude didn't know that when using them.
* Open: her answer about the controls (1.6). Surf trucks (55 and up) are a slider away, and go with the idea of getting speed out of carving.

### 1.8 Loose and tight, a caster board and ice skates (28 December, 23:28)

| Her words | What was done |
|---|---|
| "Hmm, sometimes it's not about the pivot angle but truck loose vs tight" | "Loose trucks" on the skate page now works as bushings do: loose leans further and comes back slowly, tight leans little and snaps back. Before it only set how far. The pivot stays at 45. |
| "And caster boards have them both the same direction, skateboards the front on is backwards as we discussed" | The rule the caster board is built on. Skateboard: one lean steers the two ends opposite ways. Caster board: both casters trail the same way, so tilting both decks alike only slides it sideways, and twisting them against each other turns it. |
| "Let's try making a caster board and some ice skates as vehicles" | Both are in the C menu under Skateboard. `game/physics/glide.js`; `GL.kind` says which is on. They share the skater, the gradual lean, the legs, the camera and the constants (gravity, rolling loss, air). |
| "I think having that variety will make things feel more fluid and natura;" | The aim. |

**How they work**
* **Caster board:** left and right twist the decks and turn it. Forward makes the skater wiggle. Speed comes out of the twisting itself, so working the stick from side to side drives it too. Rolled backwards, the casters flip round and that end becomes the front.
* **Ice skates:** forward strides, right, left, right, with the leg pushing straight out from the blade. You go where your feet point, and how tightly depends on how far you are in on the edge. Back is a hockey stop. Both glide on any floor: there is no ice yet.
* Space or d-pad down: hold to sink, let go to jump; the stick turns you in the air. No tricks on either.
* One rule sets the speed of both (`legShare`): a leg can only straighten so fast, so the faster you go, the less a push helps.

| Measured (`tools/test/glide.mjs`) | Caster board | Ice skates |
|---|---|---|
| To 3 and 6 m/s from a stop | 1.4 and 3.5 s | 0.9 and 2.5 s |
| After 8 s | 9.6 m/s | 11.5 m/s |
| Circle at full stick, 2, 5 and 9 m/s | 0.5, 1.4, 3.4 m | 0.9, 1.5, 4.7 m |
| Stopping from 7 m/s | 1 s | 1 s |

* All the caster and skate numbers are first guesses by Claude. **Nobody has ridden either.** Not checked: controller, sound (both use the board's wheels), stairs, the skate practice page (they are only in the house).
* Making speed by the legs, as here, is what 1.6 suggests for carving on the skateboard too. Not done there.

### 1.9 The caster board rebuilt, and a snakeboard (29 December, 00:24)

| Her words | What was done |
|---|---|
| "Hmm ice skates are pretty good actually" | The first ride to get a yes. Left as they were. |
| "I want to work on the caster board / The twist motion is much more subtle and the back moves more side to side, and the flex is helping with the foot angle" | Rebuilt. The decks twist only a little (`TWIST` .42 of what the wheel turns). The back end really swings: 12 degrees each way at 4 m/s, less the faster you roll. Each deck eases toward its angle on its own, as the bar between them gives, and each foot tips with its deck. The skater stays facing ahead while the board works underneath. |
| "thing freeskates / or, sideways ice skates skates" | Read as "think freeskates": a picture of how it should feel. **Freeskates themselves were not added.** |
| "The casters are mounted onto 30 degree rear facing plates / and then they have a rake to them, like bike forks" | Modelled so: a plate at 30 degrees to the rear under each deck, a raked fork, the wheel trailing. The steering uses the same angle. |
| "so the front wheel pivots and the rear one is doing the pushing by moving back and forth (it's pushing off each flip)" | The front wheel does most of the steering (the back has 35% of it). All the drive comes from the back swinging: the push is the sideways shove of the foot times how fast that end swings against how fast you roll. Holding a turn gives nothing. Flicking the stick from side to side drives it too. |
| "and we can add snakeboard, which is like a skateboard but the trucks don't tilt (or maybe they tilt and turn at the same time but the trucks are different idk), the whole section they're mounted on turns and you wiggle them the same direction but the front one delayed half a second. the motion is legit like a snake" | **Snakeboard**, in the C menu. The deck stays flat; each footplate turns with its truck fixed under it, and the foot with it. Both turn the same way, the front half a second after the back (`DELAY`). It wiggles slower (.95 a second against 1.7) and wider (21 degrees each way at 4 m/s). The shoulders wind against the feet. |

* Both are one piece of code with two sets of numbers: `WIGGLE` in `game/physics/glide.js`. How far the wheels turn is not set by hand: it is worked out from how far the back should swing (`REACH`).
* Measured (`KINDS=caster,snake node glide.mjs`): caster 3 m/s after 1.2 s, 6 after 3.5, 8.0 m/s after 8 s; snake 0.9, 3.3 and 7.8. Neither drifts off to one side. The skateboard's and the skates' numbers are unchanged.
* **Nobody has ridden either in this form.** Not checked: controller, sound (still the skateboard's wheels), going down stairs.

### 1.10 A simulated caster board, and pumping on flat ground (29 December, 00:53)

| Her words | What was done |
|---|---|
| "Are these actually simulated?" | Answered "Partly". Simulated: each wheel's direction, drag and grip and the path that comes of it, gravity, rolling loss, jumps, the lean and leg springs. Not simulated: on the first caster board and the snakeboard the swing is chosen and the wheel angle worked backwards from it; the push is a formula plus a small boost from a stop; the casters do not swivel by themselves; the flex is smoothing; the skater has no weight of their own; a carve gets 80% of its lost speed back (`WHEEL.KEEP`). The skates' turning and stride push are formulas too. She was offered a truly simulated caster board, with the current one kept to compare. |
| "I'd like if it was" | **Caster board (simulated)**, its own line in the C menu, beside the first one. `SIM` and `casterSim` in `game/physics/glide.js`. |
| "Flat ground pumping on a skateboard is understated in games as well" | Read as: she wants it in the game. The skateboard can now be pumped on flat ground: carve side to side (A D, or the stick) and it gains speed. `PUMP` and `pumpBody` in `game/physics/ride.js`. |

**How the simulated caster board works.** Nothing pushes it forward and nothing turns its wheels for it.

* What the rider does: each foot tips its deck, the shoulders wind, the hips go across, 2.04 times a second, each at its own moment. This rhythm **is chosen**: it was found by trying thousands of rhythms outside the game and keeping the one that rolled best. It stands for knowing how to ride one.
* What comes of it: a tipped deck pushes sideways through its caster. The caster is free, raked 30 degrees, its wheel 5 cm behind the swivel, and it swings to wherever it is dragged. The wheel rolls along and holds across, with the skateboard's grip number. The bar between the decks is a spring working against the feet. Speed, swing and turning are what adds up. No speed is given back.
* Holding still, it only rolls to a stop. In the wrong rhythm it slows down.
* The stick asks for a turn; the feet tip both decks for it and correct it if it comes out different (`KNOW`). The shoulders and hips go with it, so side to side on the stick alone also drives it.
* Still simple: the board stays flat on the ground (no tipping over), the weight is always half on each deck, and jumping and the foot brake are the same formulas as before.

**How pumping works on the skateboard.** Shoulders and hips now have weight, on springs that follow the stick. Throwing them one way shoves the board the other, against wheels that are turned and hold sideways, and part of that shove points along the board. There is no rule that says "add speed when carving". Swung the other way round, the same code loses speed (tried). It is only on the skateboard: the first caster board and the snakeboard are as they were, for comparing.

| 5 seconds, nothing pressed but the turns | from 4 m/s | from 7 m/s | from 11 m/s |
|---|---|---|---|
| Skateboard, rolling free | 3.3 | 6.1 | 9.8 |
| Skateboard, wide slow carves (.7 a second) | 2.9 | 6.0 | 9.6 |
| Skateboard, 1.4 a second | 4.6 | 6.8 | 10.1 |
| Skateboard, 2 a second | 4.9 | 7.0 | 10.3 |
| Simulated caster board, 1 a second | 4.1 | 6.3 | 9.8 |

* So quick, small carves pump and wide lazy ones cost speed. Below 3.5 m/s the old tic-tac nudge (`FEEL.ticTac`, a fixed push per swing, from before) still adds on top of it, so the slow figures are not pure pumping (from 1.5 m/s: 4.4).
* Simulated caster board, holding W from a stop: 3.5 m/s after 3 s, 6.0 after 8 s, swinging 16 to 18 degrees each way. The first one is quicker (8.0 after 8 s) because its push is a formula.
* The first settings spun out in 9 of 60 random rides, mostly in hard turns near 2 m/s. The rider now asks for a little less turn there (`TIGHT` .9): 0 of 60 in the game, 0 of 300 outside it.
* The skateboard's steady circles are the same as before (`turn.mjs`: 0.77 m at 3 m/s, 1.69 at 6, 4.39 at 10, 8.80 at 14).
* New checks: `tools/test/pump.mjs` (pumping, both boards) and `tools/test/spinout.mjs` (random hard riding).
* **Nobody has ridden either yet.** Not checked: feel, a real controller, Firefox itself, slopes and stairs on the simulated board, sound (still the skateboard's wheels).
* To turn by feel: pumping stronger or weaker is `PUMP.HIP` (metres the hips go) and `PUMP.TWIST` (radians the shoulders go). The caster board's push is `SIM.HIP`, `SIM.TH` and `SIM.B`.

### 1.11 "You simulated it backwards somehow" (29 December, 01:07)

| Her words | What was done |
|---|---|
| "You simulated it backwards somehow" | Taken as: the wrong end of the simulated caster board does the work (she did not say which part; this is what was found on checking). She was right. The front deck tipped 25 degrees each way and the back only 4, and both ends swung about the same (8 and 9 cm), when she had said the front pivots and the back pushes by moving side to side (1.9). Cause: the feet's steadying correction (`KNOW`) fought the wiggle itself and handed the work to the front foot. Fixed: the feet learn which part of the turning is their own rhythm (`LEARN`) and leave that alone, and the rhythm was searched for again with the rule that the back does the work. |
| "Hmm I need these things to be truly simulated, like how do we run the data / is there a blender type app for running physics like that" | Answered: MuJoCo. Nothing built yet; waiting for her word. |

* Now, holding W at 4 m/s in the game: back swings 10.2 cm each way, front 4.5; back deck tips 24 degrees, front 10. From a stop 3.0 m/s after 3 s, 5.1 after 8 s (was 3.5 and 6.0). 0 of 60 random rides spun out. **The numbers for this board in 1.10 are the old ones.**
* It still drifts off a little when you hold W: about 15 degrees in 10 seconds.
* The skateboard's pumping was not touched. Not ridden by anyone yet.
* What is still not truly simulated on it: the rider is a set of numbers (tipping feet, a twisting and a sliding weight), not a body with joints; the rhythm is chosen; it cannot tip over.

### 1.12 A skater made of real parts, in MuJoCo; ice skates first (29 December, 01:37 to 01:53)

| Her words | What was done |
|---|---|
| "I haven't installed mujoco or deepmind but I think deepmind might be in-depth enough but idk bout it on firefox, but it is just typical browser stuff / but yeah, let's start building" | Started. Nothing for her to install: MuJoCo is the app, DeepMind makes it, and it runs in the workspace. A caster board and a jointed skater were built from parts (`tools/physics/model.py`). Standing on the board with no practice, the skater tips over after 1.2 s. |
| "Hmm, try giving it ice skates first, good idea?" | Yes: two blades apart do not tip the moment you stop steering, and pushing off an edge is the skill the other boards need. The caster board practice was stopped at once (it had not produced anything) and the same skater was put on skates. |

**What it is.** `tools/physics/`, Python, not part of the game and not loaded by the site.

* The body: 66 kg on skates; pelvis, chest, head, arms, thighs, shins, feet; 21 motors at the joints with limited strength; gravity 9.8. Nothing holds it up or pushes it.
* The blade: a thin edge that slides along (friction .006) and holds across (.8). Checked by itself. (A loose blade seemed to hold only a quarter as well: it was rolling like a pencil. On a boot it can't.)
* What is chosen: that the legs move in a repeating rhythm, that the two legs mirror each other (at the same time, or half a beat apart), what it can sense (lean, turning, heading), and what counts as good (stay up, go straight, get faster, spend little effort; for one foot at a time, also lift the feet).
* What is not chosen: which way the feet turn, when they push, how far the knees bend, how much it leans. 61 numbers, found by trying thousands of rides (`iceenv.py`, then `more.py`). About 10 minutes of practice in all.

| | From standing still, speed at 12 s | Foot off the ice | Rhythm |
|---|---|---|---|
| One foot at a time | 5.1 m/s | 41% of the time | 2.4 a second |
| Both feet, in and out | 6.9 m/s | hardly ever | 1.6 a second |

* **It still falls a lot.** Out of 20 rides each with a little random shove, staying up for the full 12 s: one foot at a time 11 from standing, 15 from 1 m/s, 6 from 2, none from 4. Both feet: 10, 9, 3, none. The page shows one good ride of each, not a typical one.
* It cannot turn on purpose, stop, or get up yet. One foot at a time is quick and choppy next to a real stride.
* To watch: a page with the recorded rides (private artifact "Skater learning to skate"; made by `view.py` from `view.html`). It plays back recordings; the physics does not run in the page.
* `train.py` is the practice for the caster board. It has not been run to the end.
* Next, in order, none of it promised: more practice until it rarely falls; turning and stopping; then the caster board with the same skater; then into the game, either MuJoCo's own browser version (about 6 MB, tried in Node only, not in Firefox) or a simpler copy checked against it.

### 1.13 A real stride, and toys at their proper speed (29 December, 02:02 to 02:30)

| Her words | What was done |
|---|---|
| "Hmm it tought itself to wiggle but idk if it counts" | It doesn't. 1.12's skater swung both legs about without ever carrying its weight on one. |
| "It's suposed to lean on one leg and push with the other back and forth / Like using each foot as a skateboard for a sec / And the pushing foot goes slightly perpendicular to push against the ice" | Built as its rule: stand and glide on one leg, turn the other foot out and push it to the side, change over. |
| "And maybe you can make the scaled down cars have their proper speed, idk what makes them so slow" | Found and fixed, see below. |
| "and the ice skating too" | Read as the ice skates in the game: same fix. |
| (a video, "EASY Tricks To Impress Your Friends On Ice") "You can learn from this" | Watched. 16.6 to 18.4 s shows a person striding toward the camera: a push about every half second, feet together under the body before each push, the pushing leg nearly straight out to the side with the toes out, head over the bent standing leg, the opposite arm swinging out. It also showed a mistake: the pushing foot was set to turn in, not out. The video itself is not in the repo. |
| "are the feet that push lifting off the ground" | At that moment, no: one foot rose about 2 cm, the other hardly at all. It stays on the ice while it pushes (a lifted blade has nothing to push on) and must lift after. Now made a rule; both feet lift once a stride, about 6 cm, clear of the ice about 30% of the time each. |

**Why the toy cars were slow.** A car at a tenth of the size ran at real size in a world ten times as big, with the clock left alone. That shrinks gravity in the room to a tenth as well, so everything looked like slow motion. Real gravity at size k means time runs 1/sqrt(k) quicker. Walking at toy size already did this (`move.js`); the cars and skates did not.

* `BODY.clock` in `game/world/index.html`; used in `api.tick` (`cars.js`) and `SK.tick` (`skate.js`, **ice skates only**).
* Measured (`tools/test/toys.mjs`): a toy dropped 15 cm lands after 0.18 s (it should be 0.17; before: 0.53 at 1:10, 0.83 at desk size). After a second on the gas the toy car crosses the room at 4.2 m/s (was 0.4). Ice skates after 2 s: 3.4 m/s (was 0.6). The clock runs 3.2 times quicker at 1:10, 4.9 at desk size, 2.8 for the skates on a desk.
* It costs up to 1.7 ms a picture here (was 0.1), all of it the extra steps.
* **Settings, Toy speed: real, halfway, slow.** Real is the start. It is likely to be twitchy in a small room, as a real RC car is.
* The skateboard, caster boards and snakeboard are left alone: the tricks are timed to the thumbs, and three times quicker they may not be doable. To ask her.
* Not checked: driving it by hand, controller, Firefox.

**The stride** (`tools/physics/feet.py`, still outside the game).

* Two tries at teaching each joint its own movement failed: it stood on one leg for half a second, then fell backward (`stride.py`, not kept). What works is choosing **where each foot goes and which way it points**; the joints follow (inverse kinematics), and the ice decides what comes of it. 26 numbers in place of 75.
* On ice a foot cannot push forward or back, only sideways. So it keeps from tipping by sliding its feet to the side it tips toward.
* Chosen, from her words and the video: the order of a stride, bent knees, a wide push with the toes out, a lift. Learnt: how far, how long, how much it leans, where it sets the foot down to catch itself.
* From 1.5 m/s it reaches 3.4 to 4 m/s. 40 rides of up to 12 s from 1.5 m/s: **16 fell within 2.5 s, on the first stride**; most of the rest lasted 9 to 12 s, 5 of them all the way. From 3 m/s about 5 s on average. From standing still it falls within 1 to 3 s every time. So the start is the weak part, more than the skating.
* Different from the video: the feet stay too far apart between pushes, and it stands too upright. It turns out its foot about 20 degrees, less than the person does.
* Next: feet together, lean forward, fall less, start from standing.

### 1.14 The feet's timing to each other (29 December, 02:42 to 02:52)

| Her words | What was done |
|---|---|
| "Hmm, change the feet timing to each other / It looked decent around 3.8 ms" | "3.8 ms" read as the 3.8 m/s on the page's speed readout. Checked what the feet did there: both feet were on the ice for 0.19 and 0.18 s at the two changes, nearly the video's own timing. Elsewhere in the ride it was uneven, 0.13 to 0.27 s. So the video's timing was made the rule for the whole ride. |

* Counted off the video, 30 pictures a second, from 16.75 s: a full beat (both feet) 1.03 s; each foot in the air 0.34 s; both feet down 0.17 to 0.18 s at every change; left and right the same.
* In `tools/physics/feet.py`: `LIM` pins the beat and the share of it on the ice; `timing()` measures what the feet really did, and practice (`fit2`) scores it. The start (when it takes the first step, how quickly it gets into the full stride) is now learnt too. 29 numbers. About 7 minutes of practice.
* `when.py` prints every step of a ride: when each foot lifts, for how long, how long both are down.

| | Before (1.13) | Now |
|---|---|---|
| In the air | 0.18 to 0.37 s | 0.27 to 0.35 s |
| Both feet down | 0.13 to 0.27 s | 0.14 to 0.22 s, until the last step |
| Stays up 12 s from 1.5 m/s | 5 of 40 | 25 of 30 |
| Falls on the first stride from 1.5 m/s | 16 of 40 | 2 of 30 |
| Stays up 12 s from 3 m/s | 0 of 40 | 9 of 30 |
| Speed after 12 s, from 1.5 m/s | up to 4 m/s | about 2.9 on average |

* So the even timing is what kept it up. It is a bit slower for it.
* Still wrong: **the feet do not come together.** The video's lifted foot lands almost touching the other; here they stay 35 to 55 cm apart. It was scored for this and did not manage it. The toes turn out about 20 degrees and it stands upright; the limits for a wide push, turned-out toes and leaning forward all sit at their lowest allowed value, so it avoids them where it can.
* From standing still it still falls within 2 s, every time.
* The page now has three rides: new timing, the one before, and the first wiggle.

### 1.15 Squat, lean, and the handover between feet (29 December, 02:58 to 03:25)

| Her words | What was done |
|---|---|
| "lean more forward, really squat, still looks stiff" | The hips are held .66 to .72 m over the ice (they were at .76 to .88) and the body leans .62 to .85 rad forward (it was nearly upright). A neck was added so the head looks ahead. |
| "and make the pushing foot more perpendicular" | The foot is allowed to turn out up to 66 degrees (hip joint widened to 72). What it reaches: 39 degrees at most on the best ride from standing, 26 on the best with a small push (it was about 20). See below for why not more. |
| "Also, the riding foot turns perpendicular staying on the ground to push while to push foot plants on the ground to be come the new ride foot, and then the new push foot lifts off" | Built in that order: the riding foot turns out on the ice and pushes, the other foot plants meanwhile and becomes the riding foot, then the pushing foot lifts. Checked on 30 rides: in 117 of 127 lifts the other foot was already down. |

* **How far the pushing foot can turn.** A blade slides along itself and holds across, so at speed a foot turned too far is a brake. It can turn further the slower you roll and the faster the leg goes out. That is why a low squat helps (a longer, quicker push), and why from standing still it can go nearly across. `turn` in `feet.py` works it out at every push; `tk` and `tp` are how much and the most.
* It was brought down in four steps (`EASE` .3, .6, .85, 1; `EASY` is the old pose, `ASKED` the new one), then practised with new rides every round, about 25 minutes in all.
* Rides veered off to one side in about a third of tries. The landing foot was aimed relative to the hips; it is now aimed straight ahead (`aim`).
* Tried: easing off the push once rolling (`vt`, `ease`). Hardly any difference, left switched off (`vt` 9).

**It falls more than the upright one.** 30 rides each, up to 12 s:

| | Usual (median) | 7 s or more | Best |
|---|---|---|---|
| From standing still | 1.8 s | 3 of 30 | 11.5 s, to 4 m/s |
| From 1.5 m/s | 2.4 s | 6 of 30 | 8.5 s |
| The upright one before (1.14), from 1.5 m/s | 12 s | | 25 of 30 went all the way |

* It does start by itself from standing now, which the upright one never did, but only sometimes. Most falls are in the first few strides.
* The feet still pass about 50 cm apart; in the video they nearly touch. Not solved.
* `feet.npy` is the squat, `feet_v2.py` and `feet_v2.npy` the upright one. The page shows the best squat from standing, the best after a small push, the upright one, and the first wiggle.
* An idea if falling stays a problem: the practice searches 33 numbers by trial. A small neural network trained in the same simulation is the usual way robots learn this and copes better, but takes hours of computing, not minutes. To discuss with her first.

### 1.16 Set by hand: push sideways and back, one-foot strides, efficiency (29 December, 03:30 to 03:44)

| Her words | What was done |
|---|---|
| "what can we take from this" (03:30) | Answered: the stride, the rule for the push and the timing are worth having in the game; the balancing by itself and the long training are not. Offered to put the stride on the game's ice skates. **Not answered yet, not done.** |
| "the feet pronate too much / like they slide forward and out instead of the push sideways and back and the ride foot straight" | Right, and it can be measured. Seen from the body, only 57 to 70% of the pushing foot's movement went across its own blade; the rest was sliding along it, forward and out, which does nothing. Now 80 to 90%. The riding foot is kept straight. |
| "a lot of energy wasted, so you should measure eficiency" | `tools/physics/measure.py`: of the work the muscles do, how much ends up as speed. Table below. |
| "aldo try one foot strides... keep the ride foot straight and planted, and the push foot goes back in and pushes again" | Done, the first ride on the page. |
| "try less "self-learning"" | Nothing is learnt in the new one. `tools/physics/hand.py`: a page of rules. A few settings (how long a push lasts, how hard, how far, how much weight on the pushing foot) were picked by measuring a short list. |

| Over the same 5 seconds, from about 1.5 m/s | Leg work that became speed | Speed at the end |
|---|---|---|
| Upright, taught itself (1.14) | 11 to 15% | 2.6 to 2.9 m/s |
| Squat, taught itself (1.15) | 14% (started faster, 2 m/s) | 3.4 m/s |
| **One-foot strides, by hand** | **29%** | 3.4 m/s (4.6 after 12 s) |
| **Both feet in turn, by hand** | **27%** | 4.0 m/s (5.7 after 12 s) |

**The rules** (this is what would go into the game):

* The push goes straight across the pushing foot's own blade: out by cos(turn) and back by sin(turn), seen from the body.
* A blade only slides along itself. So while the skater rolls at v, the leg goes out at v x sin(turn), no quicker and no slower.
* The foot turns so that the leg reaches its full length in the time of one push: turn = asin(reach / (push time x speed)). About 50 to 65 degrees at 1.5 m/s, 15 at 5 m/s. Slow is short and sideways, fast is long and narrow. Nobody has to choose it.
* The riding foot points straight and stays under the body. In one-foot strides it leaves a single straight line and hardly slows between pushes.
* The pushing foot takes 65 to 80% of the weight while it pushes, or it slips.
* Both feet in turn: a push takes .42 s and starts .09 s after the other foot has lifted, so that foot lands during the push. Air .34 s, half a beat .51 s, as in her video.

**The skater is held up here.** A turning force on the hips keeps it upright and a sideways one keeps it on its line (50 to 100 N on average, about a tenth of its weight). They never push forward or up; the work they put in is 1% of the legs' and is counted. The self-taught ones had no such help, and fell. So this shows how the push should go, not that it can balance. In the game, the game does the balancing.

* The feet come together now, which 1.13 to 1.15 never managed.
* Muscles that swing the leg back in and stop it count as work too, so 100% is not possible. What a real skater would score by this yardstick was not looked up.
* The page: one-foot strides, both feet in turn, and the self-taught squat. Orange arrows show which way each foot pushes on the ice and how hard.

### 1.17 The ride foot plants first; her rules for boards; the caster board started (29 December, 03:52 to 03:57)

| Her words | What was done |
|---|---|
| "but this good, now you have the basic principles of metal blade skating" (03:52) | Her yes to 1.16. |
| "The ride foot is lifted whilst the other is pushing, it simply doesn't plant soon enough, spends too much on the gait" (03:55) | Right: for 80% of the push in "Both feet in turn" the ride foot carried nothing. The push had been started .25 s before the other foot landed. Now the foot comes back in .22 s (was .34), plants, and the other one pushes only once it feels weight on it (`felt`, 120 N). Now about 1%. |
| "ice skating push is different as it has to create a "ramp" / skate push is a more literal one" | Her principle, kept as a rule: a blade pushes on a slant it makes for itself; a foot off a skateboard pushes the ground straight back. |
| "now pumping on flat works more like ice skating / It treats the front truck like the foot the pushes and then when finished you tictac the front of the board to straighten the path / it does cause you to turn though" | **Not built yet.** For the skateboard's pumping (1.10): the front truck is the pushing foot; at the end of the push a small tic-tac of the nose straightens the path; it should turn you a little. |
| "We can test caster board / But rather than a blade, it's a rotating disc that grips the surface, the slip is in the bearing / The bearing is the blade in a way though the wheel is how it interacts / but try making that ramp be more of an "s" curve and I think that's how caster boarding works but idk" | Started, then stopped when she came back to the skates. See below. |

* Both feet in turn, now: 23% of the leg work becomes speed (was 27%), 4.3 m/s after 10 s (was 5.2). Pushing with the full weight on one leg grips more, so it was faster; hers is steadier. One-foot strides are unchanged. The push timing is no longer the video's.
* **Caster board** (`tools/physics/cast.py`, the jointed skater standing on the board of 1.12, set by hand, held up like the skates). Her idea checks out in the first version: shoving each end outward while it moves outward speeds it up (1.51 to 1.73 m/s in 5 s), swinging with no shove slows it like plain rolling (1.48 to 1.41), shoving at the wrong half of the S brakes it (1.47 to 1.22). It was weak, about 5% of the work became speed: the legs lagged behind and the back barely swung. A change to push the way the board is really moving, with quicker legs, is in the file but **not tuned or judged**.

### 1.18 The T-push, and why the caster board works (29 December, 04:01 to 04:06)

| Her words | What was done |
|---|---|
| "try t-push / the feet go 90 degrees of each other" | Built: riding foot straight, pushing foot turned 90 degrees behind its heel, pushing straight back. It starts from standing still by itself. |
| "the problem with the caster board is probably because the angle matters as well, / the tilt of the board is what allows that push much like the lower leg movement when ice skating / you can't really ice skate just by turning the skate" | Right. Tested by taking the angle away, table below. |
| "And another thing is the caster / 30 degree plate, but it's also got (possibly the wrong amount of) rake so that may be subject to change" | Plate and rake can now be set (`plate`, `trail` in `model.py`), and were tried together. 30 degrees is right. How far the wheel sits behind its swivel was 4.5 cm; 4 cm did a little better. |

**T-push** (`t=True` in `tools/physics/hand.py`)

* A foot at 90 degrees cannot slide along with you, so it stands still on the ice and you ride away from it. That only works slowly: the faster you roll, the sooner the leg runs out.
* The foot is swung back as it lands, at the speed of the ice. Without that every landing brakes, and it stuck at 1.8 m/s; with it, 2.5 m/s.
* The first push alone gives 1.0 m/s. Starting with a diagonal push gives 0.6.
* It is the same rule as the stride (1.16), at its slow end: slow means turned right across, fast means turned a little. **Best start: T-pushes up to 1.9 m/s, then one-foot strides:** 0 to 4.0 m/s in 10 s, 30% of the leg work becomes speed.

**Caster board** (`tools/physics/cast.py`), jointed skater, set by hand, 7.5 s from 1.5 m/s

| | Speed after | Leg work that became speed |
|---|---|---|
| Upright plate, decks held flat (no angle anywhere) | 0.1 m/s | none |
| Upright plate, decks tipped | 1.4 m/s | none |
| 15 degree plate, decks flat | 2.7 m/s | 12% |
| 30 degree plate, decks flat | 3.2 m/s | 18% |
| 30 degree plate, decks tipped | 3.4 m/s | 16% |
| Same swing, no shove | 1.2 m/s | none |
| Shoving at the wrong half of the S | 0.4 m/s | none |

* So the ramp is the angle. On a slanted plate a wheel cannot swivel without lifting the deck; standing on it pushes back. Tipping the deck makes the same ramp by hand. Both together are fastest.
* The rule for each foot: shove the deck the way that end is really moving, ease off at the edges of the S, tip the deck to match. The skater feels the board's movement; it does not follow a clock.
* Best: the two ends swinging opposite ways, 1.6 to 1.9 times a second, about 10 cm to each side: 17 to 20%, 3.6 to 3.9 m/s. With the back doing the work and the front mostly steering, her description in 1.9: 12%, 3.2 m/s. Her way works, both ends is stronger here. Which one is right for the game is for her to say.
* It was 5% in 1.17.
* Still wrong: the wheels skid too much (a fifth of the work), and the swivels tremble about 40 times a second. The front swings further than the back with both ends working. Held up like the skates (about 25 to 50 N sideways).
* The page: T-push then strides, caster board, caster with the back pushing, and the caster with no slant that goes nowhere.

**Not in the game yet, any of it.** What would change there: the simulated caster board (`casterSim`, 1.10) chooses a rhythm found by trial; it could use this rule instead. Its rake is 30 degrees and its trail 5 cm already.

### 1.19 The caster's shape, from her drawing (29 December, 04:10 to 04:15)

| Her words | What was done |
|---|---|
| (a photo of a caster board's wheel, with her lines on it: the plate's slant, the bend in the fork, and a side view with both casters facing the same way) | The fork was the wrong shape: a long straight leg, about 8 cm. Hers is short and bent: down the swivel, then back to the axle, the wheel tucked up under the deck. Rebuilt so (`down`, `back` in `tools/physics/model.py`). The first sizes were a rough guess from her photo; they are gone, see 1.20. |
| "you put them on backwards that's why" (04:13) | Checked before changing anything. A side view was started and stopped by her. |
| "The slant should face back (opposite of the rake a bike headtube has) / The fork (like a bike) should face back (not like a bike)" | **The rule for the caster.** Measured while rolling, both casters: the bottom of the swivel points back, and the fork bends back to the wheel, 100% of the time. So the new one is as she says. What she had open was the old fork; the new one had not been put on the page yet. |

* Tried 24, 30 and 36 degrees with the fork bending back 1.4 to 4.5 cm: 30 degrees and about 2 cm were best of these (17% of the leg work became speed, 3.8 m/s after 7.5 s). It hardly differs from the old long fork in speed. Under about 1.5 cm the wheel no longer trails and it goes nowhere.
* With the slant facing the other way the wheels spin round and the board rolls backward or stops.
* The page has an "Up close" button for the wheels, with a dark blue arrow on the ground for the way it rolls.
* The game's own caster boards (`glide.js`) are not changed. Their drawn fork is short already.

### 1.20 One T-push with each foot, the front foot as a pivot, our own sizes (29 December, 04:26 to 04:30)

| Her words | What was done |
|---|---|
| (a side photo of a caster board's nose and wheel) "the caster board looks right" | The caster's slant and fork are confirmed. |
| "Don't do exact measurements, I don't have I license from Razor" (04:27) | Nothing was taken from that photo. The rough sizes guessed from the earlier one were replaced: ours were picked by trying sizes and keeping what rolled best (30 degree slant, her number from before; 6 cm down, 3.8 cm back). Added to the rules in section 5. |
| "Okay so the t push should only be once per foot" | Left foot, right foot, then ordinary strides (`once=True` in `hand.py`). For its T-push each foot steps in behind the other heel, turned across, and lands at the speed of the ice. The hips open toward whichever foot pushes. |
| "make the front foot wiggle less, it's more of a pivot onlike the back wiggle" | The front end moves under 5 cm to each side, the back almost 14 (before: 11 and 9). |

* **T-pushes:** 0.8 m/s after the first, 1.1 after the second, then strides: 2.2 m/s after 5 s, 4.3 after 12 s. Skipping the T-pushes and striding from the start is a little quicker in this model (2.7 after 5 s).
* **What makes the front a pivot.** Relaxed, it gets thrown about as much as the back, because shoving one end swings the whole board. The front foot has to hold: it leans against any sideways movement of its end, and goes along a little with the back. A stiffer leg was not needed.
* The back doing the work: 12% of the leg work becomes speed (both ends: 18%), and the same speed, 3.3 m/s after 6 s, 4.4 after 12 s. The wheels still skid too much.
* The page: T-push once each, caster with the back wiggling, and both ends to compare.

### 1.21 The stride goes into the game (29 December, 04:34 to 04:42)

| Her words | What was done |
|---|---|
| "These are real physics?" | Answered: the pushing is (MuJoCo: weights, joints, grip, gravity; nothing pushes the skater forward), the balance is not (a hold keeps it upright), and the movements are set by hand. Grip, body weights and strength are estimates; it was never compared with a real skater. |
| "I think we've done the limits of this software" | Agreed, for what the game needs. The workshop (`tools/physics`) stays as it is. |
| "yes" (to: start with the ice skates in the game, keep the current ones in the menu) | **Ice skates** in the C menu now have the new stride. The ones she liked before are **Ice skates (old stride)**. |
| "I'm glad we were able to help you understand the anatomy of skating more / Even though the skater looks like a beginner in the mujoco, beginning is good" | |

* Where: `STRIDE`, `icePush` and `strideFeet` in `game/physics/glide.js`. `GL.ice` is true for both pairs, `GL.kind` is `ice` (new) or `ice1` (old).
* The rules are 1.16 to 1.20: from a standstill one T-push with each foot, then strides; the riding foot straight and planted under you; the foot comes in, plants, and only then does the other turn out and push; sideways and back, straight across the blade; turned right across when slow, a little when fast (90, 90, 21, 16, 13 degrees over the first pushes). If you are rolling already it skips the T-pushes.
* The speed comes from the turn of the foot: push x sin(turn). Every push does about the same work however fast you go.
* The body: lower and further forward while striding, weight over the riding foot, the hips open toward a T-push, the arm goes with the push.
* **Changed only the pushing.** Turning, leaning, edges, stopping and jumping are the old skates', which she liked.
* The legs are stronger than the workshop's (1.25 g against about 0.45), or it would feel slow: the first T-push alone gives 3 m/s.
* Measured (`KINDS=ice,ice1 node glide.mjs`): new 3, 6, 10 m/s after 0.5, 2.3, 6.4 s; old 0.9, 2.5, 6.0. Turning, stopping and jumping the same numbers. `tools/test/stride.mjs`: 60 random rides, no broken numbers, no foot jumping, never a push without the riding foot down.
* **Not checked:** how it feels, a controller, Firefox, sound (still the skateboard's wheels), slopes.
* Next, in the game: the caster board by the same rules (front foot a pivot, back pushing along the S, 1.18 to 1.20), and her idea for pumping the skateboard (1.17).

### 1.22 The skates back to ordinary time (29 December, 04:48 to 04:49)

| Her words | What was done |
|---|---|
| "both ice skates seem sped up for some reason / Like the game speed" | They were. In 1.13 "and the ice skating too" was read as wanting the skates on the toy cars' quicker clock, so everything about them ran 2.8 times too fast, legs included. Taken off: the skates keep the same time as the skateboard. Settings, Toy speed now only changes the cars. |

* The skates cross the room 2.8 times slower than they did: 0.66 m/s after 2 s, against 2.4 for the skateboard, which is pushed much harder (`FEEL.accel` 13). If they now feel slow, make the legs stronger (`STRIDE.PUSH`), not the clock faster.
* The toy cars are unchanged.

### 1.23 The quicker clock was the wrong fix (29 December, 04:50 to 04:53)

| Her words | What was done |
|---|---|
| "I don't think the faster clock for the toy cars is right at all, why would you increase clock speed as a solution to the car feelng sluggish" | She is right. The clock of 1.13 made small things fall at the right speed, but it also sped up the steering, the suspension and the engine, and hid the slowness instead of mending it. **Taken out altogether**, with Settings, Toy speed and `toys.mjs`. `cars.js` is as it was before 1.13. **Rule: never change the speed of time to change how something feels.** |

* Then the cars were timed (`tools/test/road.mjs`). Nothing lags: they move 0.1 to 0.2 s after the gas, the steering is half in after 0.1 s and nearly all after 0.3 to 0.5 s. They have ordinary engines: Cruiser 0 to 60 mph in 8.0 s, Sedan 7.3, Hatchback 7.4, Old wagon 12.4. In a room ten times their size that looks slow.
* Tried, **not in the game, waiting for her word**, the same cars with more engine and nothing else changed:

| 0 to 60 mph | Now | Engine x1.6 | Engine x2.2 |
|---|---|---|---|
| Cruiser | 8.0 s | 4.9 s | 3.9 s |
| Sedan | 7.3 s | 5.4 s | 5.0 s |
| Hatchback | 7.4 s | 5.6 s | 5.2 s |
| Old wagon | 12.4 s | 7.6 s | 5.7 s |

* Past about x1.6 the front wheel drive cars (Sedan, Hatchback) only spin their wheels.

### 1.24 The skates: arms, joints and push (29 December, 04:54 to 05:07)

| Her words | What was done |
|---|---|
| "the ice skate arms look really unnatrual" | They swung the wrong way round: the right arm went back when the right leg pushed. Now the arm on the pushing side swings forward and across, bent, and the other goes back and out, nearly straight, as in her video. The hand moves along an arc from the shoulder (`skateArm` in `glide.js`). Both pairs of skates use it. |
| "(the joints pop too)" | Three causes. The elbow's bending direction lay almost along the arm, so it could flip over: it now bends the way an elbow does for where the arm points. The feet snapped up to 12 cm when one took over as the riding foot in a turn: they now follow smoothly (`strideFollow`). The pushing leg was asked to reach further than it is long, so the knee snapped straight: near full reach the foot now comes in gently (`controls.js`). |
| "and the push speed isn't fast enough like the skateboarding" | A stride pushes with 6 g and a T-push 2.4 g (were 1.25). 10 m/s after 1.4 s (was 6.4; the skateboard 0.8), and the same top speed as the skateboard, 19 m/s. Far stronger than a person, as the skateboard's push already is. |

* `tools/test/arms.mjs` measures popping: the biggest change of speed of each joint from one picture to the next. Elbows 2.5 to 0.6 m/s (skateboard 1.0), wrists 3.8 to 0.8, knees 13 to 2.5, feet 14 to 2.7.
* The old skates still pop at the feet and knees; only their arms were changed.
* Still one T-push with each foot from a standstill, and never a push without the riding foot down.
* Not checked: feel, controller, Firefox. Waiting for her word: more engine for the cars (1.23).

### 1.25 Licensing and credit (29 December, 05:26)

| Her words | What was done |
|---|---|
| "Can you update the licensing of the repo if someone might steal something like the snake board, ice skates, or ripstick, etc / it should fall under something / or lmk what people can do without my permission / I just want to be credited for things that I did" | They were already under the MIT License, which lets people use the code but makes them keep her copyright notice. **The terms were not changed.** `README.md` now names the boards and skates and says in short what people may do; `CREDITS.md` is new: how to credit her, what she did, and that the code was written with Claude. The physics workshop's files and the speed test had no notice; they do now. |

* Told her: a license covers the code, not the idea of an ice skating or caster board mechanic; code written by an AI may have weak or no copyright in the US; a visible credit is a request, not a duty, under MIT. Making it a duty would take another license, her decision.
* "RipStik" is Razor's name. The game says "caster board"; keep it so.

Then, 05:31:

| Her words | What was done |
|---|---|
| "can you unadd that it's so verbose / I just want simple categories" | `CREDITS.md` and the long README text (both described above) are removed. The README has one table of four categories. The copyright lines on the workshop files stay. |
| "The skateboarding is CC0 right" | No: MIT, since its first version. Not changed. |
| "I think some of these things may be better if they purchased the license idk / there's certain things I wanted people to have and other things I view as valuable" | Nothing relicensed. **Open: she says which parts are for everyone and which are valuable.** Versions already published under MIT stay MIT; only later versions can be sold or closed. |

### 1.26 Share back: the driving and the new rides go under MPL 2.0 (29 December, 05:34 to 05:46)

| Her words | What was done |
|---|---|
| "Yeah, like a free tier right? and they get the other cool stuff like the house, textures, etc / it's just there aren't really many ice skating games / no snake boarding games i know of / no caster board games / there's a million skate games though, I think people deserve a solid base / same with driving" | Skateboard, house and world stay MIT. |
| "my vectorized lighting system, should that be paid" | Advised no: it is tied to this house and works as advertising. Stays MIT. Could become an add-on of its own one day. |
| "the controls stay mine, I am generous enough" | `controls.js` stays all rights reserved. Not for sale. |
| "I think my arcade driving physics are something of their own / it's sim like / but it could probably run on a PS2" | Driving moved from the free list to the valuable one. |
| "also i wonder what might people do even if they don't directly resell it, they may still have patreon / I just want it to be mutually beneficial in some aspects" | Paid and noncommercial licenses dropped (Patreon is a grey area there). Offered "share back": MPL 2.0. |
| "I think I like it / This makes it a community truly" | **Done.** `cars.js`, `glide.js` and `tools/physics/` are MPL 2.0 (full text in `LICENSE-MPL`, notice at the top of each file). README table updated. No code changed. |

* **What MPL 2.0 means here:** anyone may use these files, also in something they sell or have a Patreon for. If they give out a changed version of these files, they must share those changed files under the same license. The rest of their game can stay closed.
* Versions up to commit `0a58e34` were MIT and stay MIT.
* She owns the code, so she can still sell a separate license to someone who does not want to share. If other people's changes are ever taken in, that needs their permission too.
* **Open:** (1) before selling anything with the driving in it, compare `cars.js` with Ironclad's car code for anything left of Nitro (the notes in `2026-12-26-cars.md` say nothing came over; not checked again). (2) The free skateboard cannot run without `controls.js`, which is reserved: it needs a plain push, steer and ollie of its own.

### 1.27 Next: the game mode and the improved controls (29 December, 05:49 to 05:58)

**Start here next time.** She stopped for the night after this. Nothing was built.

| Her words | What came of it |
|---|---|
| "can you review my project I guess? if you drifted the internet and found its repo" | Reviewed as a stranger (repo, home page, GitHub page; the game itself was not played). To do, below. |
| "tomorrow probably / there's still a lot to be done before I can make a public release :/" | The README intro waits for her own one-sentence description of the game. |
| "oh um that martial art where you dodge each other / any ideas how it ties together yet" | Claude suggested two riders circling and dodging each other. **Turned down**, next row. |
| "hmm... this doesn't seem to match project notes fully and riding in circles could get old / mine was more combo and trick based with body movement" | **Hers: combos and tricks, with body movement.** Read 2.2 before suggesting anything here. |
| "yeah we just need the game mode and the improved controls" | Said to the idea below. She was asked "the body carrying one trick into the next, or the body movement IS the tricks?" and did not pick, so ask before building. |

**The idea she said yeah to (Claude's wording):** in capoeira getting out of the way loads the body for the next move. So every trick leaves the weight somewhere, and that decides what comes easily next: low in a carve becomes a spin; a heavy landing on the tail drops into a manual; tipping out of the manual is thrown into a slide; the slide leaves you wound the other way. The save is the next trick.
* No points: good or bad is whether you can keep going.
* Not repetitive: the same trick again winds you further the same way until there is no room left.
* Already there: spins wound up in the crouch, sketchy landings, manuals balanced between the feet. Missing: a trick handing its weight on to the next (Claude believes nothing does this yet; check in `controls.js` and `ride.js`).

**Two things to make, in the order Claude suggests:** (1) controls: the weight carried from trick to trick, talked through with her first ("the controls probably need to be reworked"); (2) the game mode. Not designed. A second person answering your line may come later. No circling, no points, no level restarts.

**From the review, not done:**
* README: what the game is in two sentences, one picture, how to find the skates (C).
* The loading screen says "C Car list"; the boards and skates are in there too.
* The Victorian house model's source is still "to be confirmed", and it is the main place in the game.
* README file paths are missing `assets/` at the front.
* The old notes in `docs/ironclad` mention decompiled games. Look through them before a public release.

### 1.28 Controls redo: the talk so far (29 December, 06:00 to 06:08)

Talk only. **Nothing built, nothing decided except where a row says so.**

| Her words | What it settles |
|---|---|
| "hmm well what if we did a full redux of driving and skating controls" | Open to redoing all of it, skating and driving together. |
| "yeah it's everything aside from left and right lean i just idk if they're the right way to do it" | **Left stick to lean is the one part she trusts.** Everything else may change. |
| "what's for honor's controls?" | A reference for stances: the stick sets how you stand, few buttons do the rest. An idea only; copy nothing. |
| "and what about pre winds / controls need to be simple yet satisfying" | Pre-winds are wanted. **Simple yet satisfying** is the test. |
| "but the hold to do more rotation isn't feeling that great even on the d pad" | **No holding for more rotation**, spins or flips. |
| "nah it used to be like the small push but then it was just constant 360s with no skill" | **Not "how far you push" either.** Tried before: free 360s. |
| "is right stick to spin any good / esp if separated from left stick to lean (usually it's one stick for both jobs)" | Asked. Claude: yes, keep it apart; leaning one way while winding the other is what a pre-wind is. |
| "this is why I considered redoing all of it / will people want a d pad skating game" | Asked. Claude: offer the same trick book on the d-pad and on the face buttons. |
| "i haven't been like the manual controls either" | **Manuals on both triggers balanced against each other: she does not like it in use.** (It was her idea in December.) |

**Claude's proposal as it stands, for her to accept or throw out:**
* Left stick: lean, also forward and back. Leaning back onto the tail is a manual, forward a nose manual; the same lean balances it.
* Right stick: wind one way, throw through the other. How far you spin comes from the timing of the pop in the throw, and from what you were doing before (straight: about a 180; carving: a 360 with good timing; out of another trick: more).
* Triggers: your feet. Stab right to pop off the tail (ollie), left off the nose (nollie). So Y held for nollies would go.
* D-pad or face buttons: which flip, one tap one flip, two taps a double. As you pop or just after.
* The old controls stay in the menu to compare.

**First thing to build when she says so:** the one spin (wind, throw, pop) on the skateboard.

### 1.29 Reverts and powerslides on the right stick alone (29 December, 06:09 to 13:25)

| Her words | What was done or settled |
|---|---|
| "yeah you kinda proposed the thing i said i didn't like" | Claude had put the manual on leaning the left stick back (1.28). **Turned down.** The Tony Hawk manual, near enough. |
| "but it's actually pretty easy to hold a manual / i just have been struggling with making it something other than the left stick or right stick" | **The manual goes on neither stick, and holding it should not be a balancing job.** Claude offered: hold LB (tail) or RB (nose), free on the ground; quality from how you got into it. |
| "hmm, so it's click to manual" | Not agreed to. **Open.** |
| "Hmm, how do I design my own thing that isn't tony hawk or skate that feels good / All I had was the D-pad to trick idea" | Suggested: start from what the body does (as with the ice stride), build that alone, choose the control last. |
| "Well, I'd say Skate 3 is an example of things the body does [...] Mine is less intuitive I feel [...] And the controls with RS combines with the triggers can be especially bad" | **Rule to try: no move needs the right stick and a trigger together.** |
| "how to revert or powerslide if we do it that way?" / "Yeah" | **Built**, below. |

**How it works now** (skateboard, d-pad layout, standing and rolling): flick the right stick to the side and let go = revert; keep it there = powerslide until you let go. It was LT + the right stick; that still works too.
* It needs a firm push (over 3/4, and more sideways than up or down) and some speed. LT + stick keeps its lighter push.
* What the right stick does by how you stand: rolling = swing the board; crouched for a pop = wind up; in a manual = pivot.
* After a spin, a pop or a pivot the stick has to come back to the middle once first (`S.turnArm`), or landing with it still out would throw a slide.
* Pause > Settings > "Slides": right stick / LT + stick. Saved as `skate.bodyStick`; the practice page reads it too. Code: `triggers()` in `controls.js`, `DPAD.body` in `board.js`.
* In the house the camera never used the right stick while riding, so nothing is lost there. On the practice page it glances round, so there a push does both.

**Checked** by numbers (`tools/test/turnstick.mjs`): flick, hold, slow push, LT + stick, manual + pivot all work; a half push, a diagonal, standing still, RT held and landing with the stick still out do nothing. **Not checked: feel, a real controller.**

**Still a trigger and the right stick together:** the pivot in a manual (both triggers held). It waits for the manual's own control.

### 1.30 Her own skating, filmed for reference (29 December, 15:45)

"Some skating references I did today": five clips of herself on flat ground (`IMG_4186`, `4187`, `4190`, `4191`, `4192`). **The videos are not in the repo and must not be: it is public and they show her and the place.** Read by Claude from still frames, 7 to 14 a second, so times are good to about a tenth of a second. She has not checked this reading. **Nothing built from it yet.** She rides goofy here: right foot in front, left foot pushes.

**One push, from the side (`4190`):**
| Time | What the body does |
|---|---|
| 0 | Upright, both feet on, knees nearly straight |
| +.3 s | The back foot lifts off. The front foot already points along the board, all the weight on it |
| +.6 s | The pushing foot lands flat beside the board, close to the front foot. The body only now starts to fold |
| +.7 to 1.0 s | Folds forward to about 45 degrees, hips go back, both knees bend, arms hang and drift forward |
| +1.0 to 1.4 s | The back leg straightens out behind, heel up, off the toe last. The front knee stays bent, both arms reach ahead |

**Several pushes in a row, from above (`4186`, `4187`):** about 1.1 s from one push to the next. The foot swings through past the front foot, reaches out ahead, lands and sweeps back. The front foot stays pointing along the board the whole time, and the back foot does not come back onto the board in between.

**Getting set after the last push (`4186`, `4187`, `4191`), always in this order:**
1. The back foot comes back on, across the board, near the middle.
2. .6 to 1 s later the front foot turns from along the board to across it, quickly (.1 to .2 s in `4191`).
3. The back foot slides out to the tail (seen in `4186`).

**After that (`4186` from 5 s, `4187` from 5 s):** the nose swings side to side, about 1.3 to 1.4 s for one full swing. The front knee swings across with it and the feet stay planted. Claude could not tell from above whether this is carving, pumping or tic-tacs: **ask her.**

**`4192`:** the view while riding a long curve. Useful for the camera.

**What the game does now:** speed builds smoothly while you hold the stick, and the skater does not push at all. The rule in 1.4 stands ("Don't add one unless she asks"): she has been asked whether these clips are her asking.

### 1.31 Pushing off with a foot (29 December, 15:52 to 16:20)

| Her words | What was done |
|---|---|
| "1. Carving/Surfing almost, just turning side to side" | The nose swinging in 1.30 is **carving, almost surfing**, about 1.3 to 1.4 s from one side and back. Not used yet: a target for how the skateboard's carve should flow. |
| "2. I think it'd be good to add. Even if the board can be motorized canonically, having a foot to push it can boost the launch speed." | **Built.** The board is motorised; that is canon. The foot is a boost on top, at the start. This replaces "Don't add one unless she asks" (1.4). |

**How it plays:** holding the stick (or W) from a stop, she pushes once and the motor carries on. A tap of left / right on the d-pad, or a flick of the stick, is one push; tap again for another. Over 8 m/s the foot stays on the board. Brake, pop, slide or manual and the push is dropped at once.

**How it is made** (`KICK`, `KK`, `stepKick` in `ride.js`; the pose in `controls.js`), from her clips:
* The front foot turns along the board, the other comes down beside it, the body folds over the front knee, the back leg straightens behind and leaves off the toe.
* The foot on the ground stays still on the ground. So how long a push lasts depends on speed, and that is why it only helps when slow. Nothing is faked for that.
* Then she gets set in her order: back foot on near the middle, front foot across, back foot out to the tail.
* **Quicker than her own** (hers: .6 s from lifting the foot to the ground, the game's: .15 s), so pressing it answers at once. One number, `LIFT`.
* Rolling backwards, the other foot pushes. A soft knock and rumble as the foot lands.

**Numbers** (`tools/test/kick.mjs`), before and after: held from standing, after .25 s 3.4 and 5.1 m/s, after .5 s 6.6 and 8.6, after 1 s 13.0 and 15.0, top speed the same 19. One tap from standing 5.2 and 6.9.

**Checked:** numbers; stick figures against her side clip; four pictures of the real skater; tricks, slides, spins, manuals as before; the practice page runs. **Not checked: feel, a controller, how it looks in motion, pushing up a slope.** A tap still makes the body dip suddenly (it did before: the crouch is set at once); could be softened.

### 1.32 A stick for each foot on the snakeboard, and all of them simulated together (29 December, 16:05 to 16:55)

| Her words | What was done |
|---|---|
| "proposal for snake boarding, make the right stick control the front foot, so you can LS -> then RS ->" | **Built, on the site.** Left stick = back plate, right stick = front plate. |
| "If we look at the simulation screen, there's some stuff to learn about how all of these skating tools tie together / Like the t push is like a push in skateboarding but the foot is more perpendicular" | Right. It is one shove off a planted foot. A shoe grips every way, so it can point ahead; a blade only grips across itself, so it has to be turned. |
| "Let's try to run simulation of all of them" | Done: skates, skateboard (push, carve), snakeboard, caster board. One skater, one weight. |
| "And I think physics are gonna start being consistent" | They are, see the table. |

**The snakeboard in the game** (`SNK`, `snakeSim` in `glide.js`). It had a made-up forward push; that is gone. The sticks turn the plates, the wheels roll and hold, and the shoulders and hips follow the feet by one fixed rule. Found by search on flicks with gaps of .08 to .27 s, so ordinary thumbs work.
* Measured, 1.2 flicks a second, after 6 s: front foot .1 s after the back 6.1 m/s, .2 s 4.1, .3 s 2.4, together 1.1, front first 1.6. Holding W: 7.6 after 8 s (the old one 7.7).
* Holding the right stick turns that way; holding the left one swings the tail that way, so the nose goes the other. Both the same way: it goes along at a slant.
* Left stick forward is still the motor, and it does the wiggling by itself.
* The old one is in the list as "Snakeboard (old)" to compare.

**All of them in MuJoCo** (`tools/physics/boards.py`, `view5.py`; page: the private artifact "Skater learning to skate"). After 12 s, nothing pushing the skater forward from outside:

| Ride | Speed, start to end (m/s) | Leg and body work that became speed |
|---|---|---|
| Ice skates, T-push then strides | 0 to 4.1 | 18% |
| Caster board | .7 to 4.2 | 12% |
| Snakeboard, back foot first | .7 to 4.1 | 8% |
| Skateboard, pushing | .7 to 3.1 | 5% |
| Snakeboard, feet together | .7 to 2.1 | 2% |
| Snakeboard, front foot first | .7 to -1.5 (backwards) | |
| Skateboard, carving | 3.0 to 2.4 | loses less than rolling |
| Skateboard, just rolling | 3.0 to 2.1 | |

**What ties them together** (Claude's reading of the results):
1. Something is held by the ground, and you shove against it. Shoe: held every way. Wheel or blade: held across only, so it has to be turned first.
2. The wigglers: back end first, front end follows. Reversed, they stall or go backwards.
3. On the snakeboard the speed comes from hips and shoulders together: without the hips 2.8, without the shoulders 1.6, plates still -1.2 (from 1.0).
4. A skateboard's trucks balance you: the skater stood on it 8 s (the whole test) with no balancing at all, because leaning steers the board back under you. With the trucks turned round it fell within 3 s, unless they were very stiff.

**Not the same yet, game against workshop:** the wheels' grip (game 2.8 times your weight, workshop 1.1, about real), leg strength (far more in the game), and top speeds. The game's skateboard and skates are driven harder than a person can. The caster board in the game's menu under "Caster board" is the old formula; "(simulated)" is the real one.

**Cautions:** the skater is held upright by a turning force on the hips (and on one foot a sideways one); its work is counted. The skates run on ice with its own friction. The carve's search was cut short, so a better carve may exist. **Not checked: how the snakeboard feels, a real controller.**

### 1.33 Snakeboard: the left stick rides, the right stick is monster truck steering (29 December, 16:48)

| Her words | What was done |
|---|---|
| "Um about the snakeboard / left stick I want to be the main riding like the ripstick" | **Left stick rides it.** Side to side wiggles it along; held to a side it turns that way. Forward still wiggles by itself, as on the caster board. |
| "And the right stick can be the monstertruck steering" | **Right stick steers the back wheels on their own.** Right stick right turns you right. Same way as the left stick: the turn is about twice as tight. Opposite: goes along at a slant. |
| "rather than left stick forward to wiggle with the side to side being flipped, that's too confusing" | One stick per foot (1.32) is gone. Nothing is flipped, with or without the motor. The keys do the same: A D ride, the arrows steer the back. |

* The back end still has to go first or it won't roll, so the back foot does it from the left stick: it kicks with the stick and comes back in about a tenth of a second (`TB`), the front follows (`TF`) and stays.
* Measured, full stick, after 6 s: .7 wiggles a second 3.4 m/s, 1.2 4.1, 1.7 5.6, 2.3 5.7, 3 1.3 (too quick to work). W held 7.6 after 8 s, unchanged.
* Test: `tools/test/snake.mjs`. **Not checked: feel, a real controller.**

### 1.34 In the simulation, a push is a lunge (29 December, 16:51)

| Her words | What was done |
|---|---|
| "Hmm, the push for ice skate and skateboard should be more of a lunge / It's like climbing a ladder but the ground is the wrung" | Both pushes in the workshop are lunges now. She stands up between them, steps down onto the ground, the weight goes onto that foot, and she climbs past it until the leg is long behind her. |
| "the push in the game actually looked pretty good in game, just not the mujoco" | **The game's push is approved: leave it.** Claude had begun to change it; that was undone before it was published. |

* Skateboard: `lunge` in `boards.py`, balance found by `opt_push.py` (the shape is fixed by hand, only balance, force and small timings are searched). .8 to 3.1 m/s in 12 s, as before.
* What was wrong first: she sat back and let go with the foot still under the board. Asking the hips to go right over the front foot was wrong too: she pitched over the front truck and stalled. In Beatrice's own side clip the hips stay behind the front foot; the length comes from the foot staying down until it is .6 m behind the middle of the board. With that, 91 of 160 random tries stayed up, against 2.
* Skates: `hand.py`, reach .62 m (was .46), and `rise`: 18 cm taller between strides than in them. 0 to 4.3 m/s in 12 s (was 4.1).
* The game's ice skates have the older, flatter stride. Not changed: she only spoke about the simulation.

### 1.35 The powerslide simulated, and more vehicles (29 December, 17:10)

| Her words | What was done |
|---|---|
| "can you simulate skateboard powerslide?" | **Done**, in the workshop (`slide` in `boards.py`, `opt_slide.py`) and on the page. |
| "there's two more vehicles we can add / Speedboard... a skateboard with 2 wheels and it steers the front via a linkage / and roller shoes" | Not started. Claude has not looked up the speedboard: ask her about the linkage before building. |
| "lmk if you have any other ideas / we could add bikes and scooters" | Ideas given in the chat; nothing chosen. A bike already exists on the practice page (`BIKE`). |
| "I just think for some reason they all are pieces to a puzzle and once they all connect they'll all feel really good because of consistent wheel and balance physics among other things" | **The aim for all of the rides.** Weigh every new one against it. |

**The slide:** 4.9 to 2.7 m/s, 84 degrees across, rolls out straight. What it takes, found by failing first:
1. The body alone can't turn the board across: it only turns the other way. Carve into it, then weight on the front foot, so the tail comes round.
2. The hips have to come round with the board. When they didn't, the board tipped onto its edge.
3. The feet go out ahead and the body leans back against the drag. The more the wheels drag, the further back.

**The same move on different grip** (sideways grip, in times your weight):
| Grip | Board gets across | Speed | |
|---|---|---|---|
| .45 | 95 deg | 4.9 to 2.2 | |
| .7 | 83 | 2.8 | tuned here |
| .85 | 76 | 2.9 | tips onto its edge and falls |
| 1.1 | 78 | 3.1 | tips onto its edge and falls |
| 2.8 (**the game's**) | 45 | 3.8 | won't slide, only turns hard |

**What it means for the game:** its wheels hold 2.8 times your weight, so a real powerslide can't happen there; the game's one is acted out (`stepSlide`). A wheel wants two numbers: how hard it holds while rolling, and how much less once it lets go. That one pair could be shared by every ride, and by the cars' drift.

**Cautions:** she is held upright, and gets up to 60 Nm of help turning her hips. The move was tuned at .7 and only tried on the others. The wheels leave the ground for a moment as the board comes back round.

### 1.36 Feet that stand on the board, skates that don't stall, and the speedboard (29 December, 19:20)

All of this is the simulation (`tools/physics`), not the game.

| Her words | What was done |
|---|---|
| "Sure, let's do it" | Answer to Claude's proposal: one shared grip in the game (how hard a wheel holds while rolling, how much less once it lets go) for every ride and the cars' drift. The three things she reported in the same message were done first; the grip is next. |
| "the ice skater gets stuck on the t-pushes after the first 1" | **Fixed.** The second T-push put the foot down straight across while she was already rolling, so it braked her from .9 to .2 m/s. Now there is one T-push; the next foot goes down nearly across (60 degrees) and the rest are strides. The speed no longer falls after any push: 4.9 m/s after 12 s (was 4.3). |
| "the skater's board bumps all over the place and is attached to the foot, power is being transfered upward" | **Fixed for pushing.** She was right: the shoes were joined to the deck, so a lifting leg lifted the board. Now they only rest on it. The wheels are off the ground 0% of the time. |
| "Put some griptape on that thang" | The deck holds a shoe sideways with up to 2 times what the shoe presses (`GRIPTAPE`), and never holds it down. |
| "the foot stands too far forward to the front truck, tilting the board / Ball foot on bolts" | The ball of the front foot is on the front bolts (`BOLTS`, `BALL`), the heel behind them. |
| "Leaning the deck turns the wheel" (with the speedboard's own text, which says the front wheel turns up to 30 degrees each way as the board leans and that the centring spring gets stronger with the angle), "It reminds me of a cantilever brake", and two photos of the linkage | **Speedboard added** (`speed` and `surf` in `boards.py`), last on the page. One wheel at each end; leaning the deck turns the front one, a spring brings it back. Only the idea is used: the shapes and sizes are Claude's own, and the maker's linkage, which is patent pending, is not copied. |

**The push now:** .8 to 2.5 m/s in 12 s (3.1 when the feet were joined on: part of that was the leg pulling the board up and along).

**The speedboard, what was found:**
* It balances by itself while rolling at 2 to 4 m/s. When it falls to a side the board leans, the wheel turns that way, and the board comes back under her. Extra balancing with the ankles made her fall.
* **What steers it is where the hips go.** Leaning with the ankles alone, or bending the back, hardly turned it. Hips over to a side turned it 26 to 66 degrees that way in 8 s.
* She drifted to the toe side until her weight was moved 4.5 cm toward the heels: standing sideways, her weight is naturally a little over the toes.
* It has a motor in the back wheel. Nobody has pushed it with a foot yet.

**Not working yet, and labelled "(feet strapped)" on the page:** carving and the powerslide. Both were learned with the feet joined to the board. With loose feet the carve falls after about 2 s and the powerslide only gets 44 degrees across. So the pumping numbers in 1.32 and the powerslide in 1.35 lean on that help too, and have to be learned again (`opt_carve.py`, `opt_slide.py` now try it with loose feet). The snakeboard keeps its straps: a real one has them.

### 1.37 One grip for every ride, in the game (29 December, 19:52). **The boards were put back in 1.55**

| Her words | What was done |
|---|---|
| "Sure, let's do it" (to Claude's proposal: one rolling-hold number and one lower let-go number, shared by every ride and the cars' drift) | **Done, live.** `game/physics/grip.js`. |
| Behind it: "Weight and friction and speed are constants" (28 Dec); "they all are pieces to a puzzle and once they all connect they'll all feel really good because of consistent wheel and balance physics" | The aim it is judged by. **She has not ridden it yet.** |

**The two numbers:** `HOLD` 1.3 (a wheel or edge holds sideways up to 1.3 times the weight on it) and `LET` .45 (how much of that is left once it skids). Both came from her cars, which she had already passed, so the boards moved to the cars and not the other way round.

| | Before | Now |
|---|---|---|
| Cars, cornering | 1.3 | 1.3, the same |
| Cars, back wheels in a drift: going in / held; handbrake; wheelspin | .45 / .5; .42; .55 | all `LET`. Measured drifts are within about 2 degrees of what they were |
| Skateboard and snakeboard | 2.8 | 1.3 |
| Simulated caster board | 2.8 | 1.3. Rides the same: it never used the rest |
| Skates' edges / hockey stop | 1.9 / .75 | 1.3 / .585 |
| Powerslide drag | made up, .15 g, at any angle | the wheels': `HOLD x LET`, .585 g when fully across, less when less across |

**What she will notice:**
* The skateboard turns wider at speed. Slowly it is close to before (at 3 m/s a .89 m circle, was .77); at 6 m/s 3.1 m (was 1.7); at 10 m/s 8.6 m (was 4.4). It now pulls 1.2 g at most, the same as the cars (1.17 to 1.2).
* A powerslide really stops you: 6 to 2.3 m/s in a second (was 4.8), 14 to 10.1 (was 12.7). It also no longer steers round like a carve: the wheels have let go, so you keep sliding nearly straight and the harder the faster you go.
* Skates turn wider when fast and take a little longer to stop.
* The snakeboard holding W is slower (5.0 m/s after 8 s, was 7.6). With the stick it is about as quick as it was.
* The approved foot push is unchanged.

**To put it back:** Pause > Settings > **Board grip**: "same as the cars" or "old (twice the cars)". Saved. Old brings back the old numbers for the skateboard, snakeboard, caster board and skates; the cars are not touched. Remove it once she has chosen.

**Found on the way:**
* The skateboard had an artificial brake on turning (`WHEEL.DAMP` 6) that used up nearly half of the smaller grip, so slow turns got too wide. 1.5 now.
* The snakeboard's shoulders and hips were timed for the old grip and lost nearly half their speed. Searched again (`tools/test/snkopt.mjs`). The first answer was fast but turned her left when she leaned right while wiggling, so turning the right way is now part of the search. W still wanders to the right a bit (about 60 degrees in 8 s).
* The powerslide is still thrown across by a set motion (`stepSlide`); only its drag and its line are physical. Crooked landings also still use the older, kinder grip that swings the board straight and keeps your speed.

**Next:** her verdict on the feel; then the scooter, then the speedboard and bike, all on this grip. In the workshop: carve and powerslide with loose feet (1.36).

### 1.38 The kitchen, mid-century (30 December, 03:35)

Beatrice sent two pictures: a modern kitchen (pale flat oak cabinets, thick white counters, steel appliances) and a wall of glossy burnt orange relief tile behind a white counter.

| Her words | What was done |
|---|---|
| "can we update the style of the kitchen's textures, i want more modern like this" | **Done.** The Victorian's kitchen only; bathrooms, utility room and everything else are as they were. |
| "blender is open since new textures needed" | Her Blender was used to fetch the oak (Poly Haven add-on) and the marble (ambientCG). Copies of the oak are in `Pictures\Manca kitchen textures` on her PC and can be deleted. Her open scene was not changed, apart from an unused `oak_veneer_03` material. |
| "make it accented with burnt orange wall tile (nice and shiny) and mid century modern (ooh what a twist)" | The tile wall is glazed: it reflects the room, its grout stays dull. |
| "origin of the tile texture?" | The first tile was a formula Claude had written, nested squares in the manner of her second picture. She answered by sending her own: |
| "[Tiles047_2K-JPG.zip] then continue" | **ambientCG Tiles047 replaced the formula tile.** Its reds were turned part of the way toward burnt orange. A repeat is 1.2 m, standing on the counter top. |
| "hey does this mean other textures were generated" | Answered with a list: which surfaces are scans and which are drawn by code. No AI-made pictures were found. The sources of the bark, dirt, grass and leaf pictures were not traced. |
| "sounds good! continue / I just want to make sure that we're using PolyHaven or AmbientCG textures for the kitchen" | The counters had been a formula; they are now ambientCG Marble012. **Where that leaves the kitchen:** tile, counters, cabinets, floor and wood trim are scans from those two. The wall plaster and ceiling are still a formula, shared by the whole house, so they were left and she was told. Steel, chrome and glass are plain colour and shine. |
| "also considering making this the playable character but idk" (Poly Haven's Street Rat, `street_rat_2k.blend`) / "I'd be a decent explanation to being small, and it's not a robot, but in all honesty I feels there's a limit amount of assets I can find" | **Not decided; nothing added.** What the file holds: a real-size rat (15 cm with its tail), 14,000 triangles, 2k pictures, fur as Blender hair (does not come along to the game). **No skeleton and no animations.** |

**How it works** (`game/world/index.html`):
* New finishes in `VIC`: `glaze` (pattern 40), `oak` (10.1), `stone` (41), `steel`. Chosen at the top of `vicPaint`.
* The layered wood texture grew from 8 to 12 pictures (about 21 MB more graphics memory, 1 MB more to download).
* **Flat doors:** `slabDoors` pushes each door's raised panel level with its face as the house is built; the model file is unchanged. The six glass doors keep their frames. Traps met: the corner drawers stand at 42.7 degrees, not 45; some island drawers are modelled inside out, so the face is found from where the panel sits and not from the normals.
* **Their light:** the baked sheet still had the old panels' shading. `tools/bake-light.py slabs sky lamps suns` (1 minute) gives every door one soft gradient of its own light. **Run it last after any new bake.** The bounced light in the room is still from the old orange cabinets; a full bake would correct that and takes long, so ask first.
* **Corner shadows:** the pre-drawn seam lines that fall on a flattened door are left out (`gone` in `seams`).

**Checked** in still pictures from the software renderer, day and night, and the hall for comparison; all shaders within 16 pictures. **Not checked:** her graphics card, the phone, frame rate.

### 1.39 The kitchen floor (30 December, 04:00)

| Her words | What was done |
|---|---|
| "what about the floor" | Told her the wood was already a scan (ambientCG WoodFloor015) that runs through the whole ground floor, and offered pale stone in the kitchen only, or a calmer wood everywhere. |
| "I want something that matches the rest of the kitchen" | **Terrazzo, kitchen only:** ambientCG Terrazzo011, off-white with rust, amber, brown and grey chips, so it holds the colours of the tile, the oak and the marble. Claude chose it; Poly Haven's pale tiles were all worn or dirty. **She has not said yet whether she likes it.** |

* It covers the kitchen and the breakfast bay, which are one room, and stops in the middle of two doorways (glass doors at x -0.50, the way to the hall at z -0.47) under a 2.4 cm brass strip. Every other room keeps the wood.
* The floor mesh is not cut: the shader decides by place (`terrazzo` in the floor branch of the house material, `game/world/index.html`). If the walls ever move, those numbers must move too.
* A repeat is 0.9 m. Polished like the wood, so it mirrors the room. One more layer in the wood texture (13 now, about 5 MB of graphics memory, 170 KB to download).
* The light bouncing off the floor is still baked from the orange wood.

### 1.40 Ivory lacquer and black counters (30 December, 04:15)

| Her words | What was done |
|---|---|
| "I think there's a different color cabinet that would really tie it all together" | Six quick tints were pictured for her (walnut, olive, deep teal, sage, cream, navy). |
| "or should the countertop be black?" | **Yes: polished black marble**, ambientCG Marble016. |
| "also those colors too opaque or too satin? looks like someone used wall paint" | She was right: they were flat colours with almost no reflection. There is a real lacquer now (pattern 10.18): one colour under a clear polished coat that mirrors the room. Use it for any painted cabinet from now on. |
| "I could see the some gloss ivory with black accents being really classy" | **Done:** ivory lacquer cabinets; black counters, knobs, drawer pulls and hood. The stove stays steel. |
| "considering different color backdrop or cabinetry but black countertop is nice" | **The black counter is settled.** The tile's and the cabinets' colours are still open: she was sent pictures to choose from. |

* `VIC.ivory`, `VIC.ebony`, `VIC.stone` in `game/world/index.html`. To change the cabinets' colour, change the first three numbers of `ivory`. `VIC.oak` is the pale wood from before.
* The knobs of the whole ground floor are one mesh; `layered` paints the kitchen's black by where they are.

### 1.41 Walnut, ivory island, forest green (30 December, 04:40)

| Her words | What was done |
|---|---|
| "forest green backdrop with what color cabinets / (possibly stained wood color, like an ebony)" | Six finishes pictured on green tile. Claude's advice: walnut; ebony swallows the black counter. |
| "hmm closer / Just a matter of contrast" | Lighter greens and brass knobs tried. |
| "Also, for some reason I think if there should be any 2-tone cabinetry, make the island the different color" | **Done.** The island is its own colour (`island` in `game/world/index.html`, by its place). Six pairs pictured. |
| "I really like number 4 / it took a second but it just grows on you" (4 = walnut cabinets, ivory island, green tile, black counter, brass knobs) | **Built**, then changed the same night, see 1.42. Its walnut was Poly Haven Walnut Veneer 02. The tile is her Tiles047 recoloured forest green. |
| "But it's hard to imagine these due to the trim color" | The kitchen's skirting and cornices, which were orange blonde wood, are now the dark wood of the window and door frames. Only on the kitchen's side of its walls (`kit` in the shader); the rest of the house keeps its trim. Ivory trim was pictured too, as the other choice. She chose dark, see 1.42. |

* Back to an earlier look: `VIC` has `ivory`, `ebony`, `walnut`, `brass`; `vicPaint`'s kitchen line picks them. The picture list in `WOOD_T` (and in the preload list near the top) says which tile is loaded: `tile` is the orange one.
* In the night test pictures the stove and sink look blue. Not looked into: it may only be the test, which does not retake the room's reflections after dark.

### 1.42 Dark trim, and the cabinets out of the 70s (30 December, 04:55)

| Her words | What was done |
|---|---|
| "Instant answer: dark wood trim / It perfectly ties together with the rest of the house/the door frames" | **Settled and live** (1.41). |
| "Something looks 70s about the cabinetry though / idk if it's the grain, the weird satin finish, or the color, but it sticks out, especially with the brass knobs it's just giving ugh" | All of them changed. **Grain:** Poly Haven Black Walnut Veneer 03, straight and quiet, in place of the big loops. **Colour:** a deep neutral brown, much less red. **Finish:** an even oiled matte; the house's satin takes patches of shine from its own scan. **Knobs:** no brass; slim black bar handles, upright on doors and level on drawers. **She has not answered yet.** |

* `barPulls` in `game/world/index.html` builds the bars where the old knobs and cups sat; the model file is unchanged. Bars are 14 cm on doors and 17 cm on drawers, 1 cm square.
* The island is ivory lacquer, the counters black marble, the tile forest green, the floor terrazzo, the hood black, the stove steel.

### 1.43 Ivory, walnut, ebony (30 December, 12:25)

| Her words | What was done |
|---|---|
| "6/10 / sorry" (of 1.42), then "yes but also the trim and the windows again / how can the house feel like an italian villa but still have this mid century revitalized feel to it" | Claude's answer: the house is the villa (pale plaster, quiet trim, terrazzo), what stands in it is mid-century (flat walnut, black marble, globe lamps); the shiny red mahogany belongs to neither. |
| "well, I think the trim should just be made ebony in the kitchen or something, or matched to the cabinetry idk / but what are you suggesting?" | Pictured: matched, ebony, and plaster trim. |
| "hmm, can we try these with different cabinet colors, it looks a little drabb" | Six colours pictured, each with plaster and with ebony trim. |
| "Ivory, walnut, ebony stole my heart / It lets the backdrop be nice and framed while the white reflects natural light / And the walnut centerpiece gives it warmth and complexity" | **Built and live:** ivory lacquer cabinets, walnut island, ebony skirting, cornices, window frames, door frames and glass doors. |
| "But terracotta ivory ebony, the cabinets pop and look brigher due to contrast / These two have the formula right" | Kept as the rule: light or bright cabinets inside a dark frame. |
| "6 dusty blue ivoty ebony is striking too though / I want to see that one with 2-tone cabinets though (box vs door) or with ivory trim" | Pictured for her right after this. Not built. |

* **The drabness was mostly the light.** The kitchen's lamps are now a cleaner warm white than the rest of the house's, and part of the orange that was baked from its old orange wood is taken back out (`kL` in the house shader; it fades over the doorways). The rest of the house is unchanged.
* `VIC.cabDoor` and `VIC.cabBox` are the cabinets' doors and the boxes behind them; the island is `walnut` (`island` in `layered`).
* Ebony is the `kit` line in the shader: by place for trim and frames, by name for the two glass doors to the living side (`doorEbony`), and only on the indoor side for the garden doors. Their outside stays red.
* **Fixed:** the steel stove and sink went blue at night. Where metal has no picture of its room to reflect it used the sky; indoors it now uses the room's own light.

### 1.44 Modern fronts: ocean blue, ivory island, mauve tile (30 December, 13:25)

Beatrice on the result, choosing it from pictures: **"we'll do mauve and call it a day / I think this is the exact feel the house should have"**. Take this kitchen as the reference for the rest of the house.

| Her words | What was done |
|---|---|
| (a photo of a white kitchen with a black band set into each door) "you forgot the terracotta one / And I think this is the way to go for 2 tone cabinetry / and I think for 2 tone, ivory or trim matched cabinetry is the way to go" | Pictured: blue and terracotta fronts with an ebony band, and ivory fronts with a coloured band. Not chosen, so the band is not in the code. |
| "I have an idea / We'll do ivory cabinetry / and on the side edge between the face and the cabinet, we'll make it ivory / Hmm, but having both blue and green or green and orange in the space can be nice / Plain white is too sterile and "landlord special"" | Pictured: coloured fronts with an ivory edge. The edge stayed. |
| "the way the cabinets are outlined is wrong since I changed it to be more modern" | The flat doors still sat inside a thick traditional frame. Every door and drawer now covers its frame ("full overlay"), has square edges, and leaves an even gap to its neighbour. |
| "Yo hold on a sec that's fire / We can make face of the cabent and the coor just terracotta or ocean blue and the sides ivory" | The cabinets' fronts take the doors' colour; ends, undersides and door edges are ivory. The fourteen carved posts got flat fronts. |
| "well, they would both look better if the island matched or was ivory" | Pictured both ways in both colours. |
| "ocean and ivory / This is hot af" | Ocean blue cabinets, ivory island. The island's thin lines are ocean, the reverse of the cabinets. |
| "I was told the blue and green clash" / "Maybe the backdrop can be a warmer color but we can try teal / But navy may also work" | Pictured: teal, navy, terracotta and honey tile, and navy cabinets. |
| "the honey tile has it right, so maybe we can try that in different hues / Same lightness though" | Eight hues with the honey's lightness (worked out in OKLab, then measured on the wall: 0.46 to 0.49). |
| "hey we actually felt these in the same order / I actually almost picked blush because it's trans colors" | Claude had apricot first and started to put it in; she stopped that. |
| "Okay, so I looked hard at the floor and the blush does something special to tie together the floor / so does butter" / "apricot brings out gold tones and doesn't feel as warm / You can see something in the blush and lilac that brings out this like red / while something like butter contrasts with them, bringing them out in a different way" | The rule she found: the wall should wake the red in the terrazzo's brown chips. |
| "I misunderstood / I think I want something like blush or lilac, red/purple color family / I think they're two sides of a spectrum" | Six steps from blush to lilac. |
| "we'll do mauve and call it a day" | **Built and live.** |

* **Paints** (`VIC`): `cabDoor` and `isleEdge` ocean `[.13,.34,.46]`; `cabBox`, `cabEdge`, `cabIsle` ivory `[.9,.85,.73]`; `glaze` mauve `[.713,.544,.669]`. The tile's colour is now only that paint: the picture (`tile_green.jpg`, ambientCG Tiles047) gives light and dark. Hues of the same lightness, if she wants to go back: honey `[.74,.57,.36]`, blush `[.77,.533,.537]`, dusty rose `[.739,.537,.629]`, lilac `[.652,.566,.719]`.
* **Doors** (`slabDoors`): `OVERLAY` says how far each of the 56 fronts grows on each side, `POSTS` where the carved posts are. Both come from `tools/kitchen-overlay.py`, which reads the house model. The rounded rim collapses to one square edge; an ivory lip 3.5 mm wide sits 2 mm behind the face, then plain sides. The lip and sides take their stored light from one spot, because spread across a strip it ran over other parts' light and came out striped.
* `gone` in `seams` drops the contact shadows that belonged to the old, smaller doors.
* **Fixed:** the terrazzo stopped 7 cm short of the tile wall and showed the old orange boards there.
* **Checked:** pictures from four sides at 13:00; the tile measured against the picture she chose; shaders within 16 textures. Not checked: her own graphics card, the phone, night.
* **Still open:** the light stored in the walls is from the old orange kitchen (a full re-bake is long: ask first).

### 1.45 A sharper picture, and today's list (30 December, 13:50)

| Her words | What was done |
|---|---|
| "hmm the game looks blurry and aliased / Should we roll back before we did anything to the kitchen then apply changes?" | Not rolled back. Her P read-out: "Low (auto) 60 fps, world 956x528, screen 1337x738". Auto had stepped down to Low and remembers its level. |
| "When will the new kitchen show?" / "There was never a deployment made for the new kitchen..." | She was right, and Claude had told her it was live. 1.44 was pushed at 13:25 but GitHub's Pages job stayed "queued" without ever getting a machine; the site still had 1.43. **Rule: after a push, check that the "pages build and deployment" run for that commit has finished before saying something is live.** |
| (P read-out on High: 60 fps, world 1358x750, screen 1337x738, 8 ms, 649 draws) "this still ain't right" | Her screenshot showed red and blue fringes on every edge. The lens pass (`panU.fringe`) split the colours in every look; it is now only in the three old-camera looks, not in Analog, the default. The last step to the screen (`warm`) sharpens with AMD's CAS (MIT), at half strength. |
| "I guess today goes toward furnishing the house / Maximizing performance / And fixing all graphical issues" | The day's plan. Order suggested by Claude: picture, speed, furniture. |

* **Seen while comparing, not fixed yet:** a fine grid in the glass cupboard doors' reflections; ragged dark lines in what the lacquered doors mirror; stair-steps on slanted edges where bright meets dark (four samples are averaged before the tone curve, which undoes much of the smoothing); on a full 1080-line screen even High draws only 750 lines and stretches them (`600/innerHeight` in `sizeRT`).
* **Not measured:** how much room her graphics card has left on High; the frame rate is capped at 60.

### 1.46 The rest of the house: walnut, ivory plaster, a terrazzo hall, ribbed glass (30 December, 14:25)

| Her words | What was done |
|---|---|
| "What should every other room look like? what colors / also should we frost the glass in the cabinets or sum" | Claude's plan, one rule: ivory, ebony trim and one strong colour per room, taken from the kitchen or from colours she liked and did not use. Reeded (ribbed) glass suggested over frosted. |
| "let';s do all of that" | Being done in batches, each pictured. **Batch 1 (this section):** glass, wood, hall and fireplace room. |

**The plan for the other rooms** (numbers are `LAMPS.roomAt`; ground floor / upstairs):

| Room | Number | Colour | With |
|---|---|---|---|
| Hall, stairs, fireplace room, kitchen (one open space) | 1 | ivory plaster | terrazzo in the hall and kitchen, walnut floor by the fire |
| Den (Claude had missed it) | 2 | not chosen yet: ask her | |
| Downstairs toilet | 17 | forest green tile | ebony, gold |
| Games room | 5 | oxblood | walnut, honey light |
| Garage | 6 | leave | |
| Landing | 8 | ivory | |
| Master bedroom / bath / walk-in | 16 / 14 / 15 | dusty mauve / blush tile, black marble | walnut |
| Bedroom 2 / its closet and bath | 12 / 13, 19 | ocean, muted | honey |
| Bedroom 3 | 11 | honey | walnut |
| Bedroom 4 | 18 | sage | terracotta |
| Spare room (music room) | 7 | midnight navy | walnut, brass |
| Second bathroom | 9 | seafoam tile | terrazzo |

* **Wood:** all joinery in the Victorian is the kitchen island's black walnut (layer 8 of the texture sheet): panels, skirting and cornices downstairs as it is; doors, frames, rails and treads at half its brightness, towards the kitchen's ebony. The herringbone floor is the same scan as before in a walnut colour. The old blonde and chestnut are gone.
* **Plaster:** smooth, with a slow faint unevenness, in place of the coarse sand finish. Its colour comes per room from `ROOM_WALL` (by room number; empty means `IVORY`). To paint a room, add its number there.
* **Terrazzo** runs from the kitchen through the front hall to the beam before the fireplace room (z -7.7), where a brass strip ends it.
* **Ribbed glass** (`reeded`, pattern 42): solid panes with upright ribs 14 mm wide, which fade to their average once they are finer than a pixel. It also ends the fine grid that showed in those panes.
* **Light:** the cleaner lamp colour the kitchen got in 1.43 (`kL`) now covers the whole house at three quarters.
* **Not done:** the stored light is still from the old orange wood; the stairs are rather dark; a floor reflection by the fireplace room still reads orange close to.
* **1.45 follow-up:** SMAA (three.js's copy) was tried for "yeah shouldn't all edges be using slug" and changed half a percent of the pixels, so it is not in. What still breaks up is the thin ivory lines between the doors: draw them by exact coverage in the door's shader, which is Slug's principle.

### 1.47 Three owners: piano black, one print, a pinstripe, and a colour for every room (30 December, 15:40)

**The rule for the whole house, hers:** the house has lived three stages. Victorian first, then renovated by a mid-century modernist, then revisited by a designer around 2010. "It's not about adding a pattern to an already complex item, it's either simplifying it, making it more modest in color (black, white, dark brown) and then drawing attention away from it".

| Her words | What was done |
|---|---|
| "Feels like a hotel lobby" (of 1.46) | Agreed: polished stone hall, matching wood everywhere, no colour where you come in. |
| "Now give me a good look at what you think that hotel lobby should really look like" | Tried: olive panelling, chalky walls, a kilim. |
| "missing the modern, revitalized feel" | Tried: flat blue panelling with ivory lines, an abstract rug. Not shown as finished: it added pattern to the carving. |
| "I have an idea / If it's an artsy house, and it lived 3 stages / Then the likelihood is that it was victorian, reno'd by a midcentury modernist, then revisited by a designer in 2010 / This means that ther's probably more contemporary patterns and stuff / we can see parts where it used to be victorian / Other parts where it's that 60s space age wood grain / And then what about all the blank on the walls? The tall room could have a nice modern print" and "the main chance that they'd tear up all of that trim is low I think / but if it was in piano black, it strikes the contrast" | **Built.** The carved panelling stays, in piano black. The side of the stairs is flat glossy walnut veneer (1960s). White walls, a plain wool rug, and one large print over the fireplace. The print is our own design, drawn in the plaster's shader. |
| "Now this is a step in the right direction / it's so framed and proper looking / it's still a little neutral I guess? What else in the house typically matches the aesthetic of the cabinetry in the kitchen?" | Answer: the other built-ins. Suggested low ocean blue cabinets on both sides of the fireplace. **Not built:** she went on to colour first. |
| "hmm good point, I guess let's finish coloring the rest of the house" | Every room below. |
| "also we'll need to do some stuff to the windows" | **Open: ask her what.** |
| "Also what could be cool is a single colored pinstripe splitting the white and the black trim" | **Built:** 24 mm, in one colour per room, drawn by exact coverage so it never breaks up. |

| Room | Number | Walls | Pinstripe |
|---|---|---|---|
| Hall, stairs, fireplace room | 1 | white, black panelling | ocean |
| Den | 2 | terracotta all round (Victorian) | none, it has no panelling |
| Downstairs toilet | 17 | forest green, black panelling (Victorian) | gold |
| Games room | 5 | white, one oxblood wall | none |
| Master bedroom / bath | 16 / 14 | white, one mauve wall / ivory, blush tile, black panelling | mauve pink |
| Bedroom 2 | 12 | white, one ocean wall | none |
| Bedroom 3 | 11 | white, one honey wall | none |
| Second bathroom | 18 | sage, black panelling | gold |
| Spare room, for music | 7 | navy all round | none |

* **Correction to 1.46:** room 18 is a bathroom (claw-foot bath and shower), not bedroom 4; the model's door names mislead. Room 9 is small and was not looked at.
* **Where:** `ROOM_WALL` holds everything by number: the room's wall, 24 + room its tiles, 48 + room its pinstripe, 20 the piano black, 21 the ground floor's cornices. The one coloured wall in rooms 5, 11, 12 and 16 is the one whose face looks to +z.
* **Floors:** herringbone in a matte mid walnut on both floors; the terrazzo is back to the kitchen only (she found the stone hall a lobby).
* **Checked:** pictures of every room at 13:00, shaders within 16 textures. Not checked: night, the phone, her frame rate.
* **Open:** ragged edges in what the black and the cabinet doors mirror; the stairs are dark (wall lamps); the windows.

### 1.48 Honed counters (30 December, 15:45)

| Her words | What was done |
|---|---|
| "about the kitchen... should the countertops be a more like satin finish? since there's so much gloss" | **Built.** The black marble is honed (pattern 41: roughness .46, shine .42, the scan a touch lighter). The veins show in place of the ceiling, and the ragged reflections on the counters are gone. The cabinets, the tile and the floor keep their shine. |

### 1.49 The house catalogue (30 December, 16:10). Nothing here is built yet: this is the list to work from

She asked for it: "help me catalog". Her words, room by room, and what each becomes. **Decided** = she said it plainly. **Try** = she was thinking out loud ("idk", "I think", "or"): picture it, let her choose.

| # | Where | Her words | What to do | State |
|---|---|---|---|---|
| 1 | Bathrooms (master bath 14, second bath 18) | "I think the full size bathrooms should have tile floor" | Tile floors in place of the herringbone | Decided |
| 2 | Master bath 14 | "Master bath looks pretty nice, though I think the black panels should be pink to match" | Panelling in the blush of the tile; the pinstripe then needs another colour, or goes | Decided |
| 3 | Master bath 14 | "and that tile shape has to go" | Replace the broken-up brick pattern of the wall tile. Shape not chosen: Claude suggests a tall stacked rectangle | Decided to remove; Try for the new shape |
| 4 | Second bath 18 | "Second bathroom is nice" | Keep. Only the floor changes (1) | Keep |
| 5 | Downstairs toilet 17 | "I'd say of the rooms, the navy blue one and the super dark green bathroom don't fit" and "the downstairs toilet looks gaudy" | Start over: lighter and calmer, no gold on dark green. Colour not chosen | Decided to change; Try |
| 6 | Music room 7 | "Music room should get some cool wallpaper design or gold marbling on the wall idk" (and the navy does not fit, see 5) | Two pictures: a wallpaper of our own, and gold veining on a pale or dark ground | Try |
| 7 | Den 2 | "I think in the den, that the trim should be white instead for example / idk" | White trim and window frames against the terracotta | Try |
| 8 | Games room 5 | "Game room looks okay, but idk / Try making the doors and trim orange with powder blue in there" | Powder blue walls, orange doors and trim | Try (she asked to see it) |
| 9 | Master bedroom 16 | "The master bedroom I think should have some blonde wood paneling on the walls but idk" | Flat blonde panelling (mid-century, not carved), most likely on the wall that is mauve now | Try |
| 10 | Bedrooms 2 and 3 (12, 11) | "Bedrooms 2 and 3 look cozy" | Keep the colours | Keep |
| 11 | "a couple rooms" | "and I think a couple rooms could have carpet" | Claude suggests bedrooms 2 and 3, perhaps the master | Try |
| 12 | Whole house | "And we'll have to add some recessed ceiling lights" | Recessed lights. They change the stored light, so plan them together with the full re-bake (long: discuss first) | Decided |
| 13 | Dining bay, front of the open downstairs (windows at x -2.7, -1.8, -0.9, z 3.9; the angled pair at x -3.4 and -0.2) | "There's a dining room area that has like 5 windows but the 3 in middle should be line one wide wone" | The three middle windows become one wide one; the angled two stay | Decided |
| 14 | Fireplace room | "Also the windows in the fireplace room feel out of place, especially the double hungs too high to reach" | The two upper ones (x -4.3 and -0.6, y 4.1 to 5.2) become fixed glass or go; the lower pair to match | Decided to change; Try for how |
| 15 | All windows | "the grid bars do bother me too as I think mid century modern and new modern have different approaches like wide skinny rectangles" | Take the grid bars out; wide low panes where a room is the modernist's or the designer's | Decided |

**Her question:** "Do modern homes really only have one wall with color in most rooms?" Answer given: no, that was the habit of the 2000s and 2010s. Designers now mostly colour the whole room, trim included, or use strong contrast. It can stay where the story puts the 2010 designer, but not in every room.

**Order suggested by Claude:** A. colour and finish (1 to 11), a few rooms at a time with pictures. B. windows (13, 14, 15): the model itself changes, and so do the sunbeam and glass tables made from it (`victorian_windows.json`, `tools/house-windows.py`). C. recessed lights with the full re-bake (12), last, because everything above changes the light.

### 1.50 The full pass: every room painted and finished (30 December, 18:10)

| Her words | What was done |
|---|---|
| "hmm, I think you have what it takes to give the house the full pass so we can get to furnishing the place" | The "Try" items of 1.49 were decided by Claude and built. All of 1 to 11 in the catalogue is done. |
| "and we'll save the recessed lights and windows under their own thing since they're considered optional detail things but the place would still do its job" | 12 to 15 of the catalogue wait: their own piece of work, optional. |
| "I think i want to add the actual challenges, work on movement and physics more, etc" | **Next, after furniture and the outside.** |
| "and we'll get the outside rendering as it should (it loads but there's stutters and flashes of white)" | **Next: a bug.** Not looked at yet. |
| "In principle: fully styles, painted, and textured house with furniture, a zone outside, and adding the dioramas/ city or whatever idk" | The goal for the house. |

| Room | Now |
|---|---|
| Den (2) | terracotta (a little lighter), white doors, frames and skirting |
| Downstairs toilet (17) | white walls, carved panels in the kitchen cabinets' ocean, honed black marble top, no gold |
| Games room (5) | powder blue walls, orange doors, frames and skirting, white cornice |
| Master bedroom (16) | white, one wall of flat blonde veneer in 61 cm sheets, dusty mauve grey carpet |
| Master bath (14) | pink panels with a thin black line, blush wall tile in tall 6 x 24 cm stacks, white 10 cm hexagon floor, black marble tops |
| Second bath (18) | sage and black as before ("Second bathroom is nice"), black and ivory 22 cm squares on the floor |
| Bedrooms 2 and 3 (12, 11) | colours as before, oat carpets |
| Music room (7) | wallpaper of our own: fine gold lines on cream, curving like a record's grooves (quarter circles in 52 cm squares, turned at random) |

* **Where:** `ROOM_WALL` again. 72 + room: painted doors, frames and skirting; 96 + room: painted panelling. Unset means dark walnut, and piano black. `RM` in the house shader is the room a surface faces. Floors by room: the block after the herringbone. Wall tile: pattern 6. Lines, tiles and wallpaper are drawn by exact coverage and fade to their average before they get finer than a pixel.
* **Old bug fixed:** one slanted slice of the den's bay had no light in the bake and was always black. It borrows its neighbours' level.
* `bench` (the bathrooms' glossy blue tops) is the honed black marble now.
* **Checked:** pictures of all ten rooms at 13:00, shaders within 16 textures. **Not checked:** her frame rate (the house shader has grown a lot today), night, the phone.

### 1.51 The white flashes, and Sumotori Dreams (30 December, 19:15)

| Her words | What was done |
|---|---|
| "the flash happens when it seems to like load it in? So turning around, walking across the whole house / It's the grass" | **Found and fixed.** Indoors the outside is only drawn through openings the eye could see, and that was checked a few openings a frame. A window you walked into view of before its turn came was left out: the empty sky colour, then the grass. Measured on a walk through the house (`tools/pictures/walk.mjs`): at 2 m/s 180 of 999 frames, at 4.7 m/s 201 of 427. Now an opening is drawn unless it was proven hidden from within 20 cm (`portalShown`), and those in front of you are checked first. The same walks: 0 and 0. The check itself: 1.0 ms a frame (was 1.4 to 2.0), worst 6.6 ms (was 128, on stepping inside). |
| (the stutter when turning) | Every patch of grass, tree and plant went to the graphics card the first time it came into view. All of it now goes while loading ("first draw", one picture into a single pixel). **Not measured on her PC.** |
| (a screenshot of the hall's slanted wall) | Three mistakes of 1.46 and 1.47: the wall runs slantwise through the corner of what counts as kitchen, so its hall side had a black cornice, a triangle of terrazzo and no pinstripe. `sl_` in the shader is the distance to that wall. |
| "Also I think I recalled Sumotori Dreams so I was wondering what that can do with the way my game plays or something? The menus? or? I just don't remember why it popped up in my head in regard to the next steps" | Talked over, nothing built. Claude's guess at the link: a body that balances itself and really falls, which is where her capoeira, Chi Sao and "failing the other person" ideas (28 December) meet the challenges and physics that come next. Ask her. |

* **Still suspected outside:** the sun's shadow picture is redrawn every 12 m walked (`bakeShadow`). If a hitch is left when walking outdoors, look there first.
* `tools/pictures`: `still.mjs` draws any view of the house without playing, with colours swapped if asked; `sheet.py` makes one labelled sheet; `hues.py` gives other hues of the same lightness; `walk.mjs` is the test above.

### 1.52 The menu is the game (30 December, 19:25). **Replaced by 1.53: she sees it differently**

| Her words | What was done |
|---|---|
| (a screenshot: an orange board between the stairs and the slanted wall) | The stairs' 1960s veneer had spilled onto the board and the bit of cornice beside it. They are the wall's white now, and the veneer is a darker walnut than the floor. |
| "and I meant about the menus and stuff, making the game have an actual "game" to it" | This is what Sumotori Dreams was in her mind for, not the falling over (Claude's guess in 1.51 was wrong). Looked up: its main menu is wooden planks hanging on ropes, chosen by breaking them with a thrown cube, and a hidden mode opens by smashing a wall in the menu. Playing starts before anything is chosen. |

**Claude's proposal:** the house is the menu. No list of modes: a thing in a room is a challenge (the skateboard on the counter, the RC car on the floor, the arcade or desk toy in the games room), and picking it up starts it, right there. Each has one clear thing to do, ends by itself, and leaves a mark in the house (something on a shelf, a room or a drawer that opens). Settings live in a thing too. Some challenges are only found by messing about, like Sumotori's wall. Her rules still hold: no points, no level restarts, no park builder, no on-screen touch controls. This also decides the furniture: every important piece is a door into something.

### 1.53 The house is the first level (30 December, 19:16 to 20:12). Direction agreed, nothing built

| Her words | What it settles, or points at |
|---|---|
| "hmm I see it different / Think Toy Story 2 PS1 and Andy's Room THPS" | Claude's "the house is the menu" (1.52) is out. The house is the **level**, and you are toy-sized in it. The second game is Disney's Extreme Skate Adventure. References for the idea only; nothing is taken from either. Claude then proposed five goals per room, handed out by a small character in the room. |
| "Yea but how do we make it not just kids playing it" | Asked. Claude suggested no character handing out goals, real difficulty, and hidden belongings of the three past owners, and named It Takes Two as an example. |
| "I hate that game" / "the whole vibe / it comes off as a kids game with an adult premise / And a poor interpretation of divorce at that" | **The main limit: never a kids' game with an adult premise on top.** Claude's hidden letters, photo and ring were that same mistake and are withdrawn. The three owners stay only as the reason the rooms look as they do. |
| "hmm, right / The house will just be the first level" | "Right" answered Claude's: no premise at all, a real house played straight, and how you do it matters more than whether you did it. **The house is level one**, not the whole game. |
| "Yes it sounds right this is also an environment where crazy jump heights and stuff also make sense" | Yes to the shape below, including the city as a diorama built at your size (that was the question). **Very high jumps are wanted**, and being small is what makes them believable. |

**The shape she said yes to (Claude's wording):**

1. **The house.** Smooth and controlled; you learn to move. The yard is visible through the windows. Getting out of the front door ends the level.
2. **Outside.** Rough ground, grass over your head, weather. The board fights you, so more of it is on foot.
3. **The city.** A diorama, so it is a full-size city to you. Street skating, where what you learned pays off.

Foot or board depends on where you are. One good path from the kitchen to the front door comes before furnishing every room; the other rooms are for wandering. The game never explains why you are small.

**Not settled:** the five goals per room (Claude has since doubted a checklist at all: "a checklist is the kids' game part"; she has not said). What made her want to skate a spot was asked and not answered. How high, and how a high jump is earned.

**What the code does today (read, not changed).** A game already starts at toy size, 1:10, about 17 cm tall. On foot (`game/player/move.js`) reach and jump are those of a 35 cm person (`K` never under .2), so by the numbers a held jump rises about 25 cm, 1.4 times your own height. The kitchen worktops are far out of reach of one jump. Her rule stands: "Weight and friction and speed are constants". A higher jump means a stronger push off, never weaker gravity or slower time.

### 1.54 The loaded jump, starting in the kitchen, the soffits (30 December, 20:45)

| Her words | What was done |
|---|---|
| "that sounds great" (to Claude's "Want me to build the loaded jump on foot first, so you can try it in the kitchen?") | Built, `LOAD` in `game/player/move.js`. Details below. |
| "Also make the player spawn in the house" | A game begins on the kitchen floor, at the window end, looking down the room at the island (`HOME` in `game/world/index.html`, house metres 1.0, -7.6). **Claude's choice of room**, because the kitchen is where level one starts and where the jump is to be tried. You are toy-sized from the first frame; before, you shrank down to it. The home page no longer starts the game zoomed in: that was to match its picture of the lawn. That picture still shows the lawn. |
| "and can you fix the house soffits while you're at it / It should all flow one direction unless it's a 90 degree corner with a wall that's 90 degrees" | Each triangle used to take its direction from its own longest edge, so angled bays and small pieces turned the planks. Now everything runs front to back: porch, balcony, both bays, front and back eaves. The tower's eave upstairs too. Only the two side walls' eaves turn (and the side gable's edge), with a mitre at the wall's corner. Where the right wall ends at the balcony the mitre is cut into the long pieces. Gentle slopes are measured flat, so planks carry straight on over a fold. `eaveLines`, and pattern 32 in the house shader. |
| "ah the soffit around the den should be outwards on reach side" (20:52; "reach" read as "each") | The porch ceiling that wraps the den runs straight out from each of the den's sides, with a mitre from every corner of the wall (`DEN` in `eaveLines`). In front of the front door the boards still run front to back. Claude also changed the tower's eave upstairs, which she had not asked for. |
| "I didn't want any other soffit changed" (20:56) | The tower's eave went back to one direction, read as: only the ceiling round the den was meant. That was the wrong one of the two; see the next row. **Rule: change the piece she names and nothing beside it.** |
| "yes I did" (20:59, to "If you meant the tower's eave and not the porch ceiling") | Swapped. **The tower's eave** runs outwards on each side (`DEN` in `eaveLines`); the porch ceiling is back to one way. |
| (two pictures of the back left corner) "fix this and this too" (21:00) | 1: the inner half of the left side eave ran the wrong way (a limit 1 cm too tight); it now runs out from the wall like the outer half. 2: the eave under the lower roof (part `Roof_Edges`) was plain trim; it has boards, turning with its walls. Also, not asked for but told to her before the push: a bright line over the small window there. The boards took the room's light; pattern 32 is now always outdoors. |
| "how come the roof goes lower toward the edges? What would a roofer do about vented vs non-vented there?" / "so, do we modify the model? leave it?" / "leave it with the stuff like the windows and lights stuff" (21:08 to 21:12) | **Waits with the windows and recessed lights:** level the lower back eave (it runs nearly flat, then dips about 20 cm at the edge; the plan was to bring the inner part down to the edge, after checking the garage trim and lamps), and make porch ceilings and sloped gable edges solid instead of vented (what Claude said roofers usually do; from general knowledge, not looked up). Also there: small white dots in some siding corners, the same light mistake (`inside` for pattern 1), not fixed. |
| "Push" (21:13) | Pushed. |

**The jump, small.** Gravity and time are unchanged; only the push off is stronger.

| What you do | How high (measured in the real kitchen, headless) |
|---|---|
| Tap Space / hold it | 16 / 26 cm, as before |
| Hold Q (B on a controller), then Space (A). Full after .45 s; also counts up to .25 s after letting go of Q | 34 cm half loaded, 51 cm full |
| Run, Q to slide, then Space .04 to .32 s after the slide begins | **104 cm**, about 2.5 m along |
| The same, too late | 33 cm |

The counters and the island top are 100 cm above the floor. Running at the south counter, taking off anywhere over about a metre of floor lands you standing on it; up to 80 cm too early you catch the edge and hang (Space pulls you up). The island is the same, with about 60 cm of floor. Too close to the island you hit its front.
Falls: small, you fall 1.9 times as far before it stops you, so running off the island top (1 m) you keep running. A big jump beside a wall goes up before the hands grab it. While you load, the eye sinks and the view draws in a little; it opens as you go up. Full size gets a smaller share of all this, and never the highest jump.

**Not checked:** how it feels, a controller, sound, her frame rate at the new start. **Not done:** the same for the board; the home page's picture.

### 1.55 The boards get their own grip back (30 December, 21:30)

| Her words | What was done |
|---|---|
| "also the friction of the wheels, things don't drive or skate right anymore, since we've been on the topic of movement" (21:13) | Yesterday's version from just before the shared grip (1.37) and today's were run through the same tests (`tools/test/turn.mjs`, `car.mjs`, `drift.mjs`, `gripcheck.mjs`). **Boards: 1.37 did it.** Their old grip is the normal setting again; "same as the cars" stays in Settings > Board grip. **Cars: hardly any difference found**, so nothing was changed; asked her what feels wrong. |

| | Before 1.37, and again now | With the shared grip |
|---|---|---|
| Skateboard, full turn at 3 / 6 / 10 m/s | .77 / 1.7 / 4.4 m circle | .89 / 3.1 / 8.6 m |
| Powerslide, one second from 6 m/s | 4.8 m/s left | 2.3 m/s left |
| Skates, stopping from 8 m/s, after a second | .5 m/s left | 2.1 m/s left |
| Car, full lock at 10 / 15 / 22 m/s | 1.06 / 1.10 / 1.15 g | the same |
| Car drifts and handbrake | | within 3 degrees and .5 m/s |

This breaks "one grip for everything" for now: boards hold 2.8 times the weight on them, cars 1.3. "Weight and friction and speed are constants" still holds for each ride (no change with speed). If one number is tried again, it should be tuned until the **boards** still feel right, and she should ride it before it becomes normal: 1.37 went out as the normal setting without her having ridden it.

### 1.56 Double tap to jump high, quieter stair wood, less gloss, bottom step, kitchen doors (30 December, 21:40)

| Her words | What was done |
|---|---|
| "The running loaded jump works pretty good, though I think that it should be double tap A, like skating" (21:23) | Running, A (Space) and A again within .32 s goes up to 104 cm, whenever in that window the second tap comes; it is how a second A pops the skateboard higher. **It replaces the slide version** of 1.54 (a jump out of a slide is an ordinary jump again). Holding Q or B and then jumping, standing, is as it was. Measured: from the south counter 0.8 m of floor to take off from, and the island .4 m; too early you catch the edge. `TWICE` and `twice()` in `move.js`. |
| "Can we change the woodgrain on the panels of the staircase back to the one it had before but with the same color / This one, the grain is too obvious and makes the contours look cheap" | The panels' first grain (the quiet one from before 1.46), cut board by board, in the average colour of the walnut veneer; the carved shading is back (1.47 had flattened it). |
| "And mildly reduce the gloss on all lacquered panels, too shiny" | Kitchen fronts and island, the piano black panelling and the stair panels mirror about a fifth less, and a little softer. |
| "also the bottom step of the staircase doesn't look right" (21:25) | Its board had a white edge, since the whole bottom step counted as the painted base. The board is wood all round now, like the others. |
| "the kitchen double doors don't line up" | One leaf stood 2.7 cm in front of the other, in the model. It hangs in line now and they meet in the middle (two extra numbers in `DOOR_FIX`). |
| "And the baseboard running up the stairs too / you can see how the grain looks unnatural / the grain should at least follow the direction of the stairs" (21:33) | Three boards now: along the landing, up the flight, across the top, the same walnut with the grain along each (`runs` in the house shader). It is oiled, not lacquered: it was mirroring the kitchen's mauve tile through the wall, and one end was painted white by the rule for the slanted wall. |
| (two pictures) "and this isn't right the split should be at the crease" | The walnut under the stairs ran 19 cm onto the slanted wall. It ends in the corner now, and the black panelling, its rail and the ocean line all reach that corner. |
| "Show me that the wood stops in the corner and that baseboard going up the stairs looks really bad / Use the old woodgrain throughout" (21:45) | Two pictures sent. The baseboard is the same dark walnut as the treads and rails now, in their satin (oiled matte in the panels' redder walnut was the bad one). **The old quiet grain is on all the house's trim**: doors, frames, rails, posts, treads, skirting and the kitchen's ebony, each in the colour it had. Not touched: the herringbone floor (its own old scan) and the master bedroom's flat veneer wall. The treads and the rail side of the stairs no longer mirror the kitchen through the wall (`noEnv`), which was the patches on them. |
| "then we'll discuss movement, challenges, etc" | **Next.** |

### 1.57 The small cars are RC cars (30 December, 22:30)

| Her words | What was done |
|---|---|
| "we tried to simuate tire slip and now half the power and steering isn't even put down on the ground / It's an RC car" (22:03) | **Found:** a small car was the full size car in a world ten times too big, with gravity left at full size. In the room that is a tenth of the weight, the grip and the pull. On top of that a spinning wheel kept only .45 of its steering, and pulling and steering shared one limit. **Now** (`RCAR` in `cars.js`, sizes under .6 only): the room's own gravity, as on foot; an electric motor on all four wheels, by the weight each carries; no gears, no wheelspin; pulling never takes from steering; the wheels turn at servo speed. **Time is not changed** (1.23). Tyre grip is still the one number, 1.3 times the weight. Full size cars are as they were. |

| Cruiser at 1:10, in the room | Before | Now |
|---|---|---|
| Speed after 1 s on the gas / the most | .42 / not reached in 3 s | 3.1 / 3.55 m/s |
| Full steering and gas from 1 m/s, turned in 1 s | 27 degrees | 199 degrees |
| Braking from 3 m/s for .3 s | to 2.5 | to .3 m/s |
| Held drift (her design): angle by throttle, half / full | full 50 | 18 / 50 degrees, and a counter-steer flick with the brake swaps sides |
| Off the island (1 m) | | about 1 m out, half a second in the air, lands and drives on |

`tools/test/rc.mjs` measures all this. **Not checked:** how it feels, a real controller, grass outside, the desk size (1:24).

### 1.58 The skater on the little car, and the first two challenges (30 December, 22:20)

| Her words | What was done |
|---|---|
| "As for the character, we'll use that low poly model as the character and make it so they ride on top of the desktop sized car and the one they get into (1:10) is an outside car" (22:03), and "the skater" (22:04) | **Built.** In the house a car is the little one, 1:24 beside a 1:10 you, and the skater is on its roof (`mini`, `rideTop` in `cars.js`; `SK.rider` in `skate.js`), standing at first, see the next row. Enter or Y gets on, and off with the speed you had. Outside, a car is 1:10 and you get in, as before. The car menu follows where you stand. One little cruiser waits by where a game begins. **On foot the view is still first person**; the skater is seen on boards and on the little car. |
| "The skater should be laying on top really Like belly on, head first" (22:20) | **Changed** (standing had been live for a few minutes). Belly down on the roof, head first and chin up, both hands on the front edge of the roof, legs trailing (`belly` in `skate.js`). The body is on springs: thrown outwards in a corner with the legs swinging after it, lifted off the roof in the air, chest up under braking; the head turns into the corner. Checked in six pictures, two of them in a hard right turn. |
| "also for real this time, I want to add the actual challenges now" | **Two, in the kitchen** (`game/play/kitchen.js`). Nothing hands them out, no points, no checklist; each starts because of what you do there. |

**The race.** A car waits in a taped bay by the island. Stop in the bay beside it on the little car; it blinks its lamps three times and goes. Three laps round the island, about 18 seconds. Moving off early: "Too soon". Beat it and the next one waits there: rust bucket, hatchback, taxi, police cruiser, and then the cruiser again, 3% braver each time. It drives the same physics as you and only dares more or less of its grip (`RIVALS`). Your wins and best time are kept in the browser.

**Off the floor.** Four squares of blue tape: island, east counter, south counter, west counter. Stand on one and the rest is up to you: all four and back to the first without touching the floor, either way round. They light up amber. The clock starts as you leave, and your best time is kept. The three gaps are about 1.15 m, which is a running double tap (1.56).

**Checked** (`tools/test/challenges.mjs`): six whole races with the game's own driver on both sides, won by .2 to 3.4 s and one lost; the counters gone round on foot once by a script in 25.8 s; pictures of both. **Not checked:** anyone playing them, a real controller, her frame rate, on a skateboard.

**Claude's choices, hers to change:** three laps, the order of the rivals, how quick they are, the words on screen, tape as the sign that something happens here, and that the kitchen's other ideas from the talk (the climb, lost things) wait.

### 1.59 The RC cars slide by themselves, and reverse is fixed (30 December, 22:55)

| Her words | What was done |
|---|---|
| "so I was thinking of making drifts not pull to activate, as they can happen on tight turns like a real RC" (22:32) | **Built** for the small cars (both sizes). Nothing to press: a back tyre that slips more than a few degrees loses hold, and the throttle takes some more of it. Easing off or steering into the slide brings it back. The held drift (tap or flick to throw it) is now only on full size cars. The handbrake still works. `DROP`, `PULL`, `PEAK`, `PAST`, `BACK`, `HELP`, `CALM` in `RCAR`, `cars.js`. |
| "also when I reverse, the car can't drive back forward" | **Fixed.** Reversing with the wheel turned set off the full size cars' J-turn, which starts at 5.5 m/s; a small car passes that at .55 m/s in the room. The move never ended and holds the motor off meanwhile. J-turns, hooks and standing burnouts are off for small cars. |
| "How do I make driving the RCs more hard?" | A question. Answered with what the slides already do (below) and choices for more; she has not chosen. |

| Little cruiser, wheel hard over from 1.6 m/s | Before | Now |
|---|---|---|
| Full gas | 1.9 m/s, never more than 9 degrees of slide | steps out past 20 degrees, then holds a slide at about 1.1 m/s |
| Half gas | 1.6 m/s, grips | 1.6 m/s, grips |
| Wheel straight again, still full gas | straight at once | keeps sliding at about 25 degrees until you ease off or steer into it |

So flooring it through everything is now slower than easing the throttle. The race driver in `game/play/kitchen.js` was run again with it: the same results. `tools/test/slide.mjs` measures all this. **Not checked:** how it feels, keyboard (all or nothing on the gas, so it will slide a lot).

### 1.60 Only tyres: the little cars drive on their tyres and nothing else; triggers are real triggers (31 December, 13:00)

**The rule, in her words: "Only tires is my design philosphy, just wanted to clear thing up".** Nothing turns, pushes, catches or straightens a car but its tyres, its weight and its front wheels. Any helper, however small, goes against it. It was reached over about fourteen hours of tuning in a page of its own (the private artifact "RC car tuning"), without a push, because she asked: "Artifact, remember,,, no pushes or publishes to github". It went into the game on: "Workable / Let's push so we can work on other things related to the game today".

**What is where.** `game/vehicle/rc.js` (new) is how the little cars (1:24) drive. `cars.js` keeps where they are, what they hit, how they are drawn and heard (`class Little`). The full size cars, the 1:10 outside cars (`RCAR`), the boards and the skates are not changed. `tools/rc/` has the scripts that made `rc.js` from the page's car; `par.mjs` proves the two drive the same (0.00 cm apart over drifts, boost, donuts, J-turns, burnout, handbrake).

| Her words | What was done |
|---|---|
| "can you put in my OG simulated physics in there instead / The idea is it's simulation but it's an RC car" | The base is her own car class as it was on 29 December (commit `33beb5d`), before any RC change, with its time passing twice as quick (`PACE` 2). |
| "this doesn't feel like the handling phsyics and I didn't want tap to drift :/"; "Can we fix the LT RT burnout 180 / it's really bad rn and activates all the time by accident, even without braking" | No held drift, no scripted 180s. A burnout is LT and RT held together, made by the tyres (`BURN`). |
| "it's too Flatout 1"; "always drift with assist"; "Squirelly and unpredictable" | Said of versions with helpers. All of them are gone from the game's file: settling, swapping sides, flicks, carving, riding the weight. Do not bring them back. |
| "maybe A can be a turbo button, allowing that extra spin to break loose"; then "THIS is good / Nice fine tune throttle / I've never felt anything like it" | **A** locks the back axle and pulls harder. |
| "it was actually based on real RC controllers I've used where there's a general throttle and then there's a second, harder to press \"notch\"" | Why A exists: the second notch. |
| (a graph of torque against revs) "Can we make the throttle and turbo throttle response smoother" | The gas builds over about a tenth of a second (`SMOOTH`); the boost follows a curve by kind (`BOOST`: turbo, twin screw, centrifugal, none). Cruiser, sedan and hatchback have a turbo, police and taxi a centrifugal, her own car a twin screw, the rest nothing. That split is a first guess, not hers. |
| "But I never asked for boost to push the whole car / That goes against the very design philosphy we spent hours working on" | An earlier try pushed the car directly, and it was wrong. Removed. A only turns the wheels harder. Two real faults had been holding it back: air drag grew with engine power, and A took the tyres' forward grip as well as their sideways grip. |
| "The car feels like it's on drag tires / Um the reason the board hasn't felt right was because we haven't simulated tire size, compound softness, etc" | `TYRE`: hardness (Shore A), width, size and the weight on each wheel decide how much rubber touches the floor, and that decides the grip, where it lets go and how much is left when sliding. The same rule gives a street skateboard wheel about 0.5, a cruiser wheel about 0.75, an inline skate about 0.65. The game's boards have 2.8 and skates 1.9. **This is the plan for making the rides consistent: one tyre rule, each ride its own wheels, and for the boards it has to come together with the trucks' lean.** Not started. |
| "It's like forward it has no grip but sideways it has all the grip and the back doesn't kick out right" | Two mistakes of mine. A spinning tyre still held half its grip sideways: now it pushes only against the way it slips (`TYRE.slip`), so the faster it spins the less it holds sideways, and the trigger decides how far the back comes out. And the gearbox could not change up while the wheels spun, so it sat on the limiter in first. |
| "now allow me to do donuts and j turns" | Nothing scripted; what stopped them was taken out. Slow or backing up, the front wheels stay where the stick puts them and turn 30% further; gas while it comes round from reverse is first gear, not the brake; the old brake on the car's turning is off when slow or backing up. Donut: full gas, full lock. J-turn: back up a second, let go, throw the stick over, gas and straighten about half way round. |
| "how the camera works, study that / ... It swings, settles, etc"; then "only tires feels better, swings actually brings back the weird lock! huh" | Sidewalls that bend were tried so the car would swing past straight and settle. **She turned it down.** Grip that comes late comes all at once. Not in the game. |
| "let's make everything on firm wheels as they feel the best, we'll tuck away the rest for now" | Every little car is on firm rubber (`FIRM`, hardness 80). The other tyres still work by the same rule. She also said "I feel these different compounds are good for different vehicles though", so that is for later. |
| "weight distribution is usually low about bumper level" | The weight sits 1.2 wheel radii off the road (45 cm on the cruiser, was 54). The body leans less for it; the handling is almost the same. |
| "when going back and forth the car kind swings back and forth really fast which feels weird", then "I mistyped the weird feel for side to side I was talking about happened on the hobby tires, the firm ones and hanfling can go in as-s" | A slower swing had been made and was undone. The firm handling is as she felt it. **Open: hobby tyres swing side to side too quickly**, if they come back. |
| "what if the hazards blinked when A is pressed / it's like a visual indicator of reduced traction and it sorta looks cool" | Amber at the four corners while A is held, under three blinks a second, steady for anyone who asks for less motion. |
| "I think the sound should be really faint behind the engine sound"; "The sounds still are too high pitch more like a hair dryer" | The boost is made in the page, low, at .3 behind the engine (`BEHIND`, `boostSound`). |
| "Also the throttle is still not fine enough" | **A bug of mine, in the whole game.** `PAD.btn` took a trigger as all or nothing the moment the browser called it "pressed". Now its value counts, for every car. |

**Buttons on a little car.** RT goes, LT brakes and reverses, left stick steers, **A boosts, B is the handbrake** (A was the handbrake until now; on every other car A is still the handbrake), Y hops off. Keys: W S A D, Shift boosts, Space handbrake, Enter hops off.

**Falling.** On its wheels a little car's weight is its own; in the air it falls with the room's gravity (`FALL`), so it does not float off a counter. The floor takes what the springs cannot, without a bounce (`land`).

**Found on the way.** At speed a little car went through the kitchen's back wall: walls are thin shells and it moves 2 to 4 cm between two looks. It now looks at every step when it is quick. 180 drives into the walls: one left the room, by a doorway.

**The race** (1.58): the rivals drive the same new car. The driver's numbers were set again (`HOLD`, `LOOK`, `TURN`, `SLOW`, `EVEN` in `RACE`); how brave each rival is did not change. A lap of the island takes about 13 s at the easy end and 10 s at the hard end, slower than before because the cars have real grip now. Off the floor still works.

**Tests.** `tools/test/challenges.mjs` (races), `laps.mjs` (the driver alone, by car and nerve), `little.mjs` (falls, walls, a controller), `thru.mjs` (180 drives into walls).

**Next, from her:** "I want the physics between skateboards, skates, cars, etc / Consistent". Proposed order, not confirmed by her: cars first (this), then the skateboard, then skates and the rest, each felt by her before the next.

### 1.61 The skater on the car: where he lies, his eyes, and getting on (31 December, 14:05)

| Her words | What was done |
|---|---|
| "The placement of the player on the car, and third and first person as the character / and an animation to get on the car" (13:32) | Three things, all on the little cars. **Placement:** the car's real shape is measured once from its model (`shape` in `cars.js`: height every 5 cm along it, the roof's front and back edge), and he lies on that (`lying` in `skate.js`): hands on the lip at the foot of the windscreen, chest on the front of the roof, legs down the back glass, feet by the boot. Where the front is too steep to reach over (the step van) he holds the edge of the roof. He is carried by the body as it is drawn, so he dips and leans with it. **Views:** X or d-pad left goes between him from behind and out of his eyes, with his hands on the car in the picture; his own head is not drawn then. The side view is gone from the little cars, the bonnet and side views stay on the others. **Getting on:** `mounting` in `skate.js`. He runs to beside the car, sinks, jumps, comes down on his chest with his hands out, and his legs drop after; the car dips under him and the engine starts. About a second. The camera goes from his eyes out to behind the car meanwhile. |
| "Hmm for the 30s car you can see that a seaated position rather than a belly position would be better we'll also scale down the headlights while we're at it" (13:51) | **He sits on it** (`sitting`): on the front edge of the roof, feet on the bonnet, hands beside him, leaning with the corners. Any car with a roof under 1.2 m (his size) and a front too steep to reach over is sat on; only the thirties car is, today. **Its headlights** are drawn at 62%, lamp and glow (`lamp` in its line in `CARS`); the model file is not changed. |

**Not done, from the same message:** third person while on foot. He has a skeleton but no walking, running, climbing or sliding to show. To be talked about first.

**Checked:** pictures of the cruiser, hatchback, step van and thirties car from the side and behind, the get-on move frame by frame, the view from his eyes; a controller drive; the races (`tools/test/ride.mjs PORT car side,back,eyes,mount`).

### 1.62 The skater as a plastic toy, moved in stop motion (31 December, 14:02 to 14:40)

| Her words | What was done, or what it settles |
|---|---|
| "I'd like if the player could look like Figma figures, support kitbashing, etc. pantashat" (14:02) | Figma are the poseable action figures; pantsahat (her link, 14:08) is a YouTube channel of stop-motion films with such figures. Claude began a figure built from swappable parts, with a bench for it in the pause menu. |
| "We'll also be porting some stuff from Ironclad / The paper figures for example / there's effects to make them look more stop motion and stuff, and there will probably be paper characters in-game" (14:11) | **Not started.** To port: `paper_figure.rs`, `drawn_figure.wgsl`, `drawn_card.wgsl`, `stop_motion.rs` (`docs/ironclad/PORT_MANIFEST.md`, `design/PAPER.md`). Paper characters are their own thing beside the plastic player. |
| "put that on hold while I find a way to design those / I moreso want that plastic look" (14:18), with three photos of real figures | The figure of parts is **on hold and not in the repo**. Seen in the photos: folds sculpted into hard cloth, hair in a few thick pointed clumps, wide satin highlights, skin that lets a little light in, flat printed faces, open joints and small paint flaws. |
| "Yes, so let's give the low poly character model a makeover / And you can tell me where I can get hoodies, clothes, hair or whatever / But we can get that shine and stop motion feel" (14:21) | **Shine and stop motion: built,** on the same low poly model. Sources for clothes and hair: below. No clothes or hair were added. |

**How it is made** (`game/player/plastic.js`, MIT; loaded by `skate.js` and the practice page, called from `board.js`)
* **Round.** The model's 246 flat triangles are bulged into curves when it loads (PN triangles, a published method from 2001), 6,150 in all. Every corner stays where it was, so the rig, the joints and all poses are as before. `rider.glb` itself is unchanged. `P.LEVEL`, `P.BULGE`.
* **Shine.** Roughness .42 instead of .86, one wide soft highlight and one small sharp one, and a little warm light at the edges. All of it follows how bright the room is at that spot, so he does not shine in the dark. The painted cloth grain is read blurred away: paint on plastic has no weave. `P.ROUGH`, `WIDE`, `SHARP`, `GLOW`.
* **Stop motion.** A pose is held for 1/12 s, then the next (`P.FPS`). Only the pose: the board, the car, the camera and the physics stay smooth, and between poses he is carried along stiffly. Off out of his eyes, while climbing on a car, and on ice skates (the blades are placed by the feet). Settings > "Skater: stop motion / smooth", kept in the browser. The practice page has the plastic but always moves smoothly.

**Checked** (`tools/test/plastic.mjs`): 13 poses in 60 frames with it on, 60 with it off; the feet stay as close to the board either way (28 and 27 cm from its middle at most); pictures on the board, on the car's roof, driving, and on the practice page. **Not checked:** how it feels in motion, tricks in stop motion, her PC or phone (6,000 more triangles and one new shader, made the first time he appears, which may be a short hitch).

**Still a placeholder:** he has no face, mitten hands, and the hair and shirt colours end in triangles.

**Where to get clothes and hair** (the repo is public, so a file in it is given away again: only CC0, or CC-BY with credit; most "royalty free" shop licences do not allow that)
* VRoid Studio CC0 models, opengameart.org/content/vroid-studio-cc0-models: anime bodies and hair samples released as CC0. Nearest to the photos.
* OverScore Proxy, opengameart.org: low poly body with 315 clothes and accessories, CC0.
* Quaternius Universal Base Characters, quaternius.com: 20 hairstyles, CC0, glTF.
* MakeHuman asset packs, static.makehumancommunity.org/assets/assetpacks: clothes and hair, CC0 or CC-BY per pack; `suits03` has a tracksuit hoodie dress (CC-BY).
None has been downloaded or tried on him.

### 1.63 The rear mirror from Ironclad, and its mount for the eyes (31 December, 14:40)

| Her words | What was done |
|---|---|
| "so, I want you to port the rear mirror from Ironclad / It's not only good as a mirror, but all first person movement and wall/floor anti-clip" (13:43) | **The mirror** (`game/vehicle/mirror.js`, from her `crates/skate_app/src/rear_mirror.rs`, with its own numbers: size, corners, bevel, slide-in, spring, field of view, where the eye sits). Top right, on every car, while you go forwards; it slides out when you reverse, stop being in a car, or look from the side. It sways as the body rolls. Settings > Rear mirror turns it off. **Its mount, which is what she meant:** the eye is bolted to the body as it is drawn, it looks level with the car and not with its sway, and it rises as the body dives, squats or leans (`rise`), so it never sinks into what it is on. The view out of the skater's eyes on the little car now hangs the same way, and on foot the eye lifts as it tips (`RISE` in `eyes.js`). **Walls and floors:** `eyesClear` in `index.html`, on foot and out of his eyes. The picture starts a little in front of the eye; at 1:10 that was 10 cm while you stand 15 from a wall, so the corners of the view reached into it. It is 4 cm now, less when a wall, floor or ceiling is near, and the eye is held off anything nearer than 1.1 cm (11 at full size). |

**How the mirror is drawn.** Every other frame, 240 lines high, the way a room's photograph is taken (`probeFace`): the house, the cars, the sky and the ground. **Grass, trees and flowers are not in it**, and the skater is left out so his legs do not fill it. The eye is raised over the boot lid of cars whose lid is higher than Ironclad's 62% of the roof.

**Checked:** pictures in the kitchen and outdoors; 45 random walks into things at 1:10, with rays through the corners of the view: none cut into anything. About 5 to 10% more time a frame outdoors in the software renderer, which says little about her card. **Not checked:** her frame rate with the mirror on.

### 1.64 The skater gets his flat faces back, and Ironclad's own stop motion (31 December, 14:50)

| Her words | What was done |
|---|---|
| "Can you help me fix this, this chat went horrible / and the character was never supposed to be rounded like that, now its joints look like bent rubber hoses." (14:37, about 1.62, made in another chat) | **The rounding is gone**, code and all: he is `rider.glb` as it is, 246 flat triangles. What 1.62 says under "Round" no longer holds. **Do not round, smooth or subdivide him.** The plastic shine stays; it only works on the material. |
| "did you actually even check Ironclad" (to that chat, which had not) | It had made up its own stop motion. Now it is `stop_motion.rs`, read and ported (`holder` in `plastic.js`): 12 poses a second; the time left over is kept so the rate stays even, never more than one pose of it; and each new pose turns every bone by up to half a degree about its own random line, always from the clean pose, so it never adds up (`WOBBLE`). The body's place, the car, the board and the camera stay smooth. |

**Still to port from Ironclad when she asks:** the paper figures (`paper_figure.rs`, `drawn_figure.wgsl`, `drawn_card.wgsl`, `design/PAPER.md`). Read the files there first; do not write a look-alike.

### 1.65 Door frames are solid; the stop motion is posed, not redrawn (31 December, 15:15)

| Her words | What was done |
|---|---|
| "make door frames have collisions" (14:55) | **Done** (`posts`, `post` in `buildHouse`, `index.html`). The frames were hollow shells, and something small and quick was inside one between two looks and out the other side. Every doorway has a full post on each side now, measured from its frame's own points, for walking, cars, boards and skates. Walking and driving into both sides of every doorway (`tools/test/frames.mjs`): before, 4 of 288 walks and 69 of 288 drives went through; now none of either. The openings are as wide as before (`pass.mjs`: the same doorways let you through). |
| "And we had the paper version, so make some edits to make the stop motion more figure like / It's based more on posing per frame rather than re-draws" (14:55) | **Changed** (`holder` in `plastic.js`). The random wobble of 1.64 is gone: it is what redrawn paper does. He is posed as a hand poses a figure: 12 pictures a second, one piece at a time (body, head, each arm, each leg), and a piece is only touched when it has to turn more than 5 degrees (`JOINT`) or his body to shift more than 2.5 cm (`SLIDE`, his size). Until then his joints hold where they were left. So he is perfectly still when nothing happens, a small move comes in clicks, and a quick one is new at every picture. When his body is moved, everything on it is set again, so his hands and feet stay on what they hold. **Keep Ironclad's wobble for the paper figures** when they are ported. |

**Asked and answered, not started: third person on foot** ("3rd person on-foot? / Or do we need mixamo", 14:50). Not Mixamo: its raw files may not be given to others and this repo is public. Quaternius' Universal Animation Library (CC0, two packs) instead, copied onto his bones, with `move.js` still deciding where he goes, this stop motion on top, and Ironclad's on-foot camera. First walking, running, jumping and landing; then crouching, sliding, vaulting, climbing and wall running. Waiting for her to attach the free Standard zip.

### 1.66 Third person on foot, first half (31 December, 15:32)

| Her words | What was done |
|---|---|
| "3rd person on-foot? / Or do we need mixamo" (14:50), then the pack attached (15:15) | **Done, first of two** (`game/player/walk.js`, clips packed by `tools/ual/bake.py` into `assets/models/walk.bin`, 96 KB). Not Mixamo: Quaternius' Universal Animation Library, Standard (CC0). Standing, walking, jogging, sprinting, jumping, falling, landing, crouching, creeping and rolling, turned onto the skater's own bones (his arms rest differently from the pack's, which is corrected per limb). **`move.js` still decides where he goes; nothing in `walk.js` moves you.** |

* **Switching:** X on the keyboard, d-pad left on the controller, the same buttons as on the little car, or Settings, "On foot". It is remembered, and first person is where it starts. **D-pad left on foot used to change the film look;** that is V, or Settings, "Look", now. (X was also a hidden test effect, data moshing: Shift+X on foot.)
* **The camera** is Ironclad's on-foot one with its own numbers (`holder.rs`, `drive_walk`): 3 m behind for a person, over the right shoulder, 80 degrees across, turned only by her, in at once against a wall and out slowly. New beside it: the shoulder is checked against walls too.
* **Seen from outside every way he runs is forward**, so he can sprint and climb toward the camera (`free` in `move.js`). First person is as it was. What you point at to open is measured from him, not from the camera.
* **His feet follow the ground.** At 1:10 you cover twice the ground for your legs (`move.js` keeps the reach of a 35 cm person), so a walk there is a jog and a run is a sprint. The footsteps you hear are the ones he takes.
* **Stop motion:** a stride always gets the same whole number of poses, 4 to 12, about 12 a second, so each step lands on the same poses, as an animator would set them (`GAIT.POSES`; `pose` in `holder`). Everything else goes by 1.65.
* **Still a stand-in:** vaulting, climbing, hanging and wall running use the falling pose, sliding uses the crouch. This pack has no clips for them. **Second half:** pose those by hand like the car's (`skate.js`), or take them from Library 2 if it has them.
* Checked (`tools/test/foot.mjs`, `foot2.mjs`): 4,800 steps of wandering in the kitchen, the camera was in or behind a wall in 1; into the car, out, both views, onto the board and off. Not tried at full size outdoors.

### 1.67 Door frames stop cars too (31 December, 20:33)

| Her words | What was done |
|---|---|
| "door frames still no collision when vehicle" (20:10) | **She was right, and the check in 1.65 was too narrow:** it drove only the little car, straight on, at doorways with a door. Driven properly (`tools/test/jambs.mjs`: every car, every frame, from both rooms, square and at angles, flat out), the 1:10 Cruiser went over 2 cm into the wood in 69 of 211 drives, 6 cm at worst, and right through in 4. Two causes, both fixed: (1) a car felt for walls at twelve spots around its body, and a post fits between two of them: now **its whole outline is run against the posts, every step** (`frames` in `cars.js`); (2) the downstairs doorway that has a frame and no door had no posts at all: posts are now also found by where a frame stands on the floor (`posts` in `index.html`). Now none goes through; 2 of 211 still press 2 to 3 cm in, in tight closets upstairs. |

The doorways let through what they did before (`pass.mjs`), and the races run clean (`laps.mjs`, no hits).

### 1.68 Third person on foot, second half (31 December, 20:41)

| Her words | What was done |
|---|---|
| (Library 2 attached, 20:10, asked for in the reply to "3rd person on-foot? / Or do we need mixamo") | **Done** (`walk.js`; `walk.bin` is 118 KB now). From the second pack (Quaternius, CC0): **sliding** (down, along, up again) and **climbing over** (vaults and mantles, stretched to the time `move.js` takes). It has nothing for the rest, so those are **posed by hand**, limb by limb (`hanging`, `climbing`): hanging by the hands with the legs loose, and going up a wall hand over hand. **Wall running** is the sprint, tipped away from the wall (`WALL.TIP`). |

* At 1:10 the game keeps you further from a wall, and lower under a ledge, than his arms are long (`move.js` uses the reach of a 35 cm person). So **he is drawn over to the wall and his hands are put on the edge** (`WALL.NEAR`, `S.off`, `S.lift`). Only the picture: where you are, and what you can reach, did not change.
* Looked at move by move (`foot.mjs PORT hang,climb,wallrun,slide,over`) and wandered about with (`foot2.mjs`): no errors. The moves were set off directly for the pictures, not played by hand.

### 1.69 Clone Hero songs on the d-pad, with a skateboard on the highway (31 December, 22:30)

| Her words | What was done |
|---|---|
| "maybe we can add support for clonehero charts" (22:20) | Talked over. Claude offered two ways: a guitar game in the music room, or the chart as the timing for skating in the house. |
| "D-pad support for charts so it shows a skateboard on the highway" (22:23) | **First version built** (`game/play/highway.js`, songs read by `game/play/charts.js`). Pause menu, **Play a song**. Claude took this to mean a note highway played on the d-pad with a board riding it; she has not confirmed that reading yet. |
| "okay, what can we do to add more challenges? and maybe we can work on on-foot movement and skating / and we can open the house in blender to use polyhaven to furnish it" (21:46) | **Talked over, nothing built.** Claude's order: furnish one route from the kitchen to the front door first (heights, gaps and edges are what challenges and grinding need), then challenges on it (a timed run to the door, your own best run as a second figure, a tape gap that grows, something up high to reach, a skater who does a line for you to copy), then the boards on the cars' tyre rule with truck lean, then grinding. She has not answered. Her Blender was reachable with an empty scene; Poly Haven is switched off in it and its add-on is old (2.2; 2.12 is out). |

* **Songs:** a folder (one song, or her whole songs folder: it lists them), or `.sng` files. Reads `notes.chart` and `notes.mid`, `song.ini`, and the sound files. **Nothing leaves her computer and no song may ever be put in this repo.** The songs have to be picked again each time the game is opened.
* **Four lanes: left, down, right, up**, the way round the d-pad, so two frets side by side are a diagonal a thumb can press. A chord needing opposite ways is moved over by one; three notes become two. Medium has exactly four frets; on Hard and Expert the fifth (orange) is played with up. The four face buttons and the arrow keys or WASD work too.
* **The board** is the game's own model. It slides to the lane of the next note. Down is an ollie, up a nollie, left and right shove-its, two at once a flip (left and down: kickflip, right and down: heelflip), a held note a manual. These are drawn for the music's timing; **they are not the real board physics or her trick book**, which are slower than a fast chart.
* **No points.** When you miss, the guitar drops out of the song until you hit again. A song with no guitar of its own goes dull instead. At the end it says how many notes and the longest run.
* **Settings on its page:** level, part (guitar, bass, rhythm, keys), note speed, and timing (if the notes feel early or late against the sound).
* Checked (`tools/test/highway.mjs`): one made-up song as `.chart`, `.mid` and `.sng` reads the same in all three; played by a script with misses, holds, chords, a stop and a go-on. **Not checked:** a real song, a real controller, how it feels, her frame rate.
* **Not in it:** drums, open notes as their own thing (they are down), star power, hammer-ons (every note is pressed), lyrics, video.

### 1.70 Expert on the d-pad (31 December, 22:45)

| Her words | What was done |
|---|---|
| (a song attached, `.sng`) "I think expert is the only real choice most of the time" (22:35) | **Expert is where it starts**, and the nearest one down if a song has none. Her song shows why: 893 notes on Expert, 461 on Medium, and no chords at all on Medium. It also showed two things 1.69 got wrong for Expert, both changed: open notes and fast picking. |

* **Open notes** (269 of the 893) were played with down and ran into the real downs. They are a blue bar right across the road now, on **any bumper or trigger, or Space**; two hands can take turns. The board gives a small pop and stays in its lane. Read from `.chart` (fret 7) and from `.mid` (`ENHANCED_OPENS`, and the Phase Shift message).
* **Fast picking.** The chart asks for up to 15 presses a second in one lane. Three or more of the same note closer than .13 s (`PLAY.ROLL`) are **one press, held**, drawn as a ladder: every note in the run counts, letting go loses the rest, and the board grinds. In her song that is 42 runs holding 224 notes, and leaves at most 9 presses a second. "Fast runs: tap them all" on the song page turns it off.
* **A key let go and hit again between two pictures** was not seen as a new press; it is now (`struck`). The controller is read once a picture, as browsers only allow that.
* The fifth fret (orange) still shares up with blue: 22 times in the song two different frets follow each other in the same lane because of it.
* Checked (`tools/test/song.mjs PORT file.sng from seconds`, the song stays outside the repo and `.gitignore` refuses songs): her song opens in 1.5 s here; played by script through a verse with open notes (138 of 138 presses) and through the whole solo (110 of 110). The song has one sound file, so missing makes it dull instead of dropping the guitar. **Not checked:** a thumb, her controller, her frame rate.

### 1.71 Hearing the song (31 December, 22:58)

| Her words | What was done |
|---|---|
| "how to hear it?" (22:56) | It should sound as soon as Play is pressed. What she met is not known. Measured in Chrome: the song does come out. Firefox could not be had here. Every way found for it to be silent or faint was closed: (1) with the game's own sound off the song was silent too; a song always sounds now. (2) A browser can hold sound back until a click or a key, and a controller's buttons do not count; it says so now and waits (`awake`). (3) Missing notes dulled a song without its own guitar to 900 Hz, next to nothing on small speakers; 1800 now. (4) The game's own sounds could still be fading in underneath; they stop. |

### 1.72 The start menu is Play a Song and Sandbox; chords you can read and rock (31 December, 23:50)

All of it from one message, 31 December, 23:44, with a second song (`.sng`) attached. It begins **"I actually had a lot of fun"** and "It went way better than I thought it would": the first time she has said that of something to play in here. Keep this one going.

| Her words | What was done |
|---|---|
| "I wish the chart was easier to read though" | **A chord is one tile now**, across both lanes in both colours, with **one diagonal arrow**: the way the thumb goes, instead of two arrows to add up (`pieces`, `duo` in `highway.js`). The view looks down more steeply, so notes are further apart on screen; lanes are a little wider; the board is smaller, jumps lower and rides behind the line, so it never covers a note; the trick's name and the song's are at the left edge, off the road; the line about the buttons goes away after seven seconds. |
| "And the back and forth / <V V> >^ chords can be hard / but not bad" | **Partly a fault of the game.** Rocking the thumb from left-down to down-right never lets go of down, and the game wanted down pressed afresh, so the natural way was refused. **A direction still held now counts** for the next chord (`press`), and the two halves of a chord may be .1 s apart (was .07). Her second song changes from one chord to another 277 times, 257 of them in under .3 s and the quickest in .09 s. It stays hard; it should not feel unfair. |
| "I think we can totally redo the Sylent Interactive start menu so you can choose it from there and the stuff that loads the world is Sandbox" | **Done** (`index.html`). The logo, the flower and the bars stay; the choices are **Play a Song** and **Sandbox**. New Game is now called Sandbox. Load is gone: it never did anything. The two colour squares sit beside Sandbox. Up and down and A, Start or Enter choose, on a controller or the keyboard. |

* **Play a Song opens by itself** (`game/play/index.html`), in the same frame, and **never loads the world**. Opening the site still loads neither. Back in the browser, Esc or B leads back to the start menu. The pause menu in the sandbox keeps its "Play a song"; both use the same rows (`game/play/songs.js`).
* **Songs are remembered** by the browser, the last 30 played (IndexedDB, `manca-songs`), with "Forget this song" on each. They stay on her computer. Her older choice to have to pick them again each time (1.69) is over.
* The page shows the song's own cover, who it is by and who made the chart, read from the song's file.
* **A controller cannot open the file picker**: browsers ask for a click or a key. The page says so.
* Checked (`tools/test/start.mjs PORT song.sng ...`): the site opens without the game; the song page is there in .3 s here; 178 of 178 presses by a script that keeps a shared direction down, as a thumb does; both songs there after a reload; Sandbox still loads the world. **Not checked:** her thumb, her controller, Firefox.

### 1.73 Lanes in the d-pad's order, and trees (31 December 2026, 23:58)

| Her words (31 December, 23:55) | What was done |
|---|---|
| "didn't make it easier to read / it's that up is furthest to the right but the d pad is like yk" | **The joined tiles with a diagonal arrow from 1.72 are gone.** They answered the wrong thing. The lanes stand **left, down, up, right** now (`PLACE` in `highway.js`), so the outer lanes are the outer ways of the d-pad. Only where they are drawn: which fret is which way did not change, because fret pairs side by side have to stay diagonals a thumb can press. |
| "and for back and forth chords, make them little trees / Have the anchor show up as a grind and the presses split off like branches" | **Done** (`trees` in `highway.js`). When two chords in a row share a way, what they share is **a rail** from one to the next, and the next chord is **only its new press, on a branch** off that rail. The board grinds along the rail and swings toward each branch. A rail goes on for as long as the chords keep sharing it, also through the same chord again (held and tapped), and where the shared way changes, the next rail starts at that branch. Open notes may come in between, they belong to another finger. Chords more than .75 s apart (`PLAY.TREE`), or with a single note between, start fresh. |

* **How much of a song this is:** in Master of Puppets 402 of 611 chords are branches, the longest tree has 22 of them; in the other song 100 of 254.
* What 1.72 changed underneath stays and is what makes a rail work: a way that is still held counts. Letting the anchor go is not punished, it can be pressed again with the branch.
* Checked (`tools/test/tree.mjs PORT song.sng from`): two back-and-forth passages played by a script that never lets the anchor go, and looked at. **Not checked:** her thumb.

### 1.74 The song road is piano tiles (1 January 2027, 00:47)

The lanes of 1.73 could not be read either. **Three blind guesses in a row missed (1.72, 1.73 and the joined tiles), so nothing more was pushed until she had chosen by eye.** Moving previews in the chat, then a bench with knobs, as with the RC car. That is how to work on anything she has to look at: show it moving, let her turn it, build what she settles on.

| Her words | What came of it |
|---|---|
| "this isn't readable either :/" (00:02) | Three ways shown side by side: Clone Hero lanes, little d-pads, notes from four sides. |
| "the d-pad ones work best / But both have caveats"; then, of the next two, "both have their own caveats agaiin"; "The zigzag is too busy"; "Can't see what stays held"; "Closer, but not there yet" | Kept: notes standing on their own side, arms as one d-pad shape, the rail for held ways, the board weaving. Gone: the zigzag. |
| "answer to skipped question: piano tiles!" (00:16) | **The idea that worked.** Flat, tiles that fill their column, a long tile is a hold. |
| (her settings) "I tried to copy it and send it to you so you knew what I liked while revising the piano tiles" | Claude had taken them as an order to build and was stopped; nothing of that was kept. They went into the tiles: a colour for each way, big arrows, far notes dimmed. |
| "The held notes prepare you only once one has happened" | A hold is announced: a wedge grows into it in its own column, and its arrow lights up under the line as it comes. |
| "and the blue bars aren't thick enough" | They are as tall as any other tile. |
| "hmm, now make it all connect satisfyingly / The layout is 90% there", "the width don't connect each other" | No gaps: a tile fills its column, a tap is joined to the hold beside it, the bars are exactly as wide as the road, a wedge ends as wide as its hold. A dark seam at each tile's bottom edge keeps two in a row apart. |
| (settings) "idk what's off still but I might try it" (00:43) | **Built with exactly those numbers** (`LOOK` and `SPEEDS` in `highway.js`), to be tried on a real song. Hit punch was 0%: no shaking line, no sparks. |

* **Three columns:** left, the middle for up and down, right. Two halves of a chord always touch. Up and down tell apart by colour and arrow.
* **A tile is as tall as the time until the next note**, up to .34 s, so a fast part is a stack of short tiles. Its bottom edge is when to press. Hit, it turns lighter and runs into the line; missed, it turns grey.
* The road is drawn flat on its own canvas (`drawRoad`); only the board is still solid, seen from above under the line. The song's name, the trick and the hint are beside the road.
* Underneath nothing changed: trees, held ways that count, fast runs held, open notes on the bumpers, timing.
* **She said something is still off and does not know what.** Ask after she has played, with a real song, before changing anything.
* Checked (`tools/test/tree.mjs`): three passages of her two songs, 121 of 121 presses by a script, and pictures. **Not checked:** her eyes on a real song, her controller, Firefox.

### 1.75 Open notes on A and B, and holds no longer hide them (1 January 2027, 00:51)

| Her words (00:50) | What was done |
|---|---|
| "also I don't like how the held notes cover the blue bar / but it does serve a good purpose..." | The blue bar goes right across again, over the hold, and **the hold runs on through it as a stripe** down the middle of its column (`LOOK.STRIPE`), so both can be seen: a note to hit, and a hold that has not ended. |
| "Also make it so open bars are A and B" | **A and B, and only those, on the controller** (Space on the keyboard). The bumpers and triggers no longer play them, and the four face buttons no longer stand in for the d-pad, which A and B were part of. |

Checked with a pretend controller and by pictures (`tools/test/tree.mjs`), not with hers.

### 1.76 Strumming, bigger quick notes, an angled highway (1 January 2027, 01:03)

After playing the tiles of 1.74 and 1.75 she said "almost", and these three (01:00):

| Her words | What was done |
|---|---|
| "almost but it gets hard strumming V> chord over and over with left hand" | **A and B strum** (`press`): with a way or a chord held on the d-pad they play it again, as the right hand does on a guitar. With nothing held, or when a blue bar is next, they are the open note as before. Pressing the d-pad again still works, so nothing has to be relearned. What comes again within .32 s (`PLAY.AGAIN`) has **a blue edge at the bottom: blue is the right hand.** |
| "And the larger notes work, but the smaller ones not so much" | **How fast the road runs is set by the song** (`S.pace` in `begin`): its quick notes (the gap that 15% of its notes are under) come out about 180 high at the line, before the tilt (`LOOK.QUICK`), within `LOOK.PACE`. Master of Puppets runs at 1308 a second now; it was 640 for every song. Arrows on low tiles are drawn wide instead of small. "Note speed" on the song page goes up and down from there. |
| "and it should be an angled highway" | The same flat drawing, **leaned back 38 degrees** (`LOOK.TILT`, in `size`), 2350 long, its far end in the dark. Not the lanes of 1.69 to 1.73: the tiles, their columns and colours are the ones she settled on. |

Checked (`tools/test/strum.mjs`): Bridge 2 of Master of Puppets with the chord held and 28 repeats strummed, 34 of 34; the intro, 57 of 57; a verse of the other song, 32 of 32. **Not checked:** her hands, her controller, Firefox (the tilt is the browser's own).

### 1.77 Up is green, down is red (1 January 2027, 01:09)

"swap up and down colors / They're the opposite of what they're assoxiated with typically" (01:09). Swapped (`COL` in `highway.js`): left lavender, down red, right yellow, up green, open notes blue. Nothing else changed.

### 1.78 Skating to a song in the sandbox; blended tricks; a road whose speed follows the playing (1 January 2027)

What she asked for, in her words and in order, and what was done with each:

- "I was hoping you were gonna be like 'this is a guitar hero live song, hmm maybe this means charts can be interpreted differently, like they have before'", and of a proposal that the game should have its own reading of a chart: "YES this is actually how I imagined it as a clone hero mod on the guitar". She was shown the chorus of one song both ways, moving. She has NOT said yes or no to that preview. The code for it is not in the game and not in the repo. What did go in: six-fret charts (Guitar Hero Live) can be opened and read (`charts.js`, GHL parts), translated plainly to the four ways.
- "So I though of the craziest things of how controls would be interpreted on the face buttons for skating / A ollie / X heelflip / B kickflip / Y nollie / AX varial heel / AB inward heel / BA shuv / XA FS shuv / B A X laser flip". Asked whether for the sandbox or the songs: "I think both? I've been thinking hard about how the skate controls could be more intuitive". Her own trick book (`controls.js`: scoop, pop, flick) was NOT changed. A switch for shorter rolls in normal skating was offered and not answered.
- "then how would skating work in the song player" and then "I just meant like it ain't that great as it is currently / And I'm thinking of keeping on d-pad idk". So the normal song mode stays on the d-pad. OPEN: the board there still does one fixed trick per note, and she does not think it is great. Proposed, not answered: skate the phrase (repeats roll and pump, changes pop, holds grind, fast runs are one big trick).
- "I thought of the most cancerous game ever / Imagine that highway as an overlay while still skating around with ls to move, and y to grind etc". Made: pause menu, Play a song, pick one, **Skate to it**. The world runs, the road lies over it (see-through, 72% size; "Skating: road left / middle / right" in the same menu). The stick and the d-pad are the same thumb, so the notes moved to the face buttons in the same diamond: X left, A down, B right, Y up. LB or RB strums what is held and plays the blue bars (any face button does too). Keys: WASD rides, arrows are notes, Space strums. The skateboard is put down by itself if she is not on it. **Y to grind is NOT made**: the sandbox has no edges to grind (`HOST` in `skate.js` has an empty `LINES`). Held notes are a manual for now.
- "I do have an idea for the floating combos though / That's where solos come in, and the streaks / Wait... / Maybe tricks can be blendable / Maybe you can do a kickflip and then a treflip, / And it equals a 360 double flip". Blending is made (`game/play/blend.js`): a trick is two numbers, flips and half turns, and each note adds to them, so B, then B A A, is a 360 double flip. Opposites do not cancel: the board whips back and the name says "to". **Solos that float and streaks that give hang time are NOT made**: agreed as the second step, after this feels good.
- "what about ollies and nollies", answered with: feet on the board, a pop; feet off, a spin. Her words: "oh so you were saying they act like they've already been popped in the air / Yes that's perfect". So A on the ground is an ollie and in the air 180 backside; Y a nollie and 180 frontside; B and X flip always and pop by themselves. In a solo a catch in the air puts the feet back on, so the next A or Y pops again (part of step two).
- "hmm if notes are still really small, you can make the speed of the highway dynamic so the size can remain throughout". Made, for both song modes (`bend` and `U` in `highway.js`). One speed for a whole song was replaced by one that follows the playing. Smallest tile, before and after, in road pixels: Master of Puppets 58 to 83 (1 in 100: 65 to 132), Doritos & Fritos 60 to 103, When You Were Young 52 to 103, the WAP cover 90 and 90.

How the skating keeps up with a song: the whole chart is known, so `plan` decides beforehand which notes pop, which add, and which are only a pump, and every pop is exactly high enough to be down again in time. Three notes to a jump, three flips and a 540 at most (the first try made "540 quadruple flip" out of a riff), and .4 s of rolling after every trick (without it Master of Puppets kept the board in the air for 5.8 s and it could not be steered).

Also in this one: a song that starts with a long quiet (87 s of crowd in a live recording) says how long it is and A, B or Space jumps to just before the first note. She did not ask for that.

Checked by script only, never with her controller and never in Firefox: `tools/test/skatesong.mjs` (a pretend controller: 88 of 90, 49 of 50 and 88 of 90 notes hit in three songs; whether every trick finishes turning before it lands was not measured), `start.mjs` (165 of 165 in the normal mode). How it feels to steer and play at once is not known.

### 1.79 A bigger skateboard on the road; what the lined notes are (1 January 2027, 02:37)

Her words, after playing: "Can you show me the smallest notes in master of puppets, it was actually very intuitive and all I was gonna ask for was a bigger board but then there were ones with like dotted lines or sum".

- "a bigger board": read as the skateboard under the line of the d-pad song mode (she calls the road the highway). `LOOK.BIG` 170 to 280, `LOOK.BOARD` 132 to 118 so that it still fits. If she meant the road, this is the wrong thing.
- "very intuitive": she did not say which of the two song modes.
- "show me the smallest notes" / "dotted lines": she was sent pictures. The lined ones are fast picking runs: three or more of the same note closer than .13 s are one press, held, and every line is one of its notes. Master of Puppets on Expert has 27 (86 notes), 26 of them of only three or four notes, mostly in Kirk's solo and Interlude 3B. They are also the smallest tiles (83 to 87 road pixels against 124 for the smallest ordinary note), because only the time to the SECOND note of the run sets their height (`bend`), and over a held blue bar the rest of a run shrinks to a narrow stripe. Proposed, not built: draw a run as one solid tile as long as the run, with one big arrow and no lines.

### 1.80 The blade: notes do their own tricks, and no more skateboard in the song mode (1 January 2027, 03:29)

Settled over about fourteen moving previews in chat. Her words in order, and what was done with each:

- "I want the skateboard to not be under the road" / "I meant literally" / "no.", and of two places for it: "A or B", then "hmm I want the grind for the large strum of notes / We can make it buttons per note and have those blue lines / Let's do B" (B: beside the road). Then, before B was built: "I just had an idea / it doesn't need to be the board right / Then the tiles can have that animation as you press them". So the skateboard is GONE from the d-pad song mode. Nothing of A or B was kept.
- Blue lines: fast runs (three or more of the same note closer than .13 s) are now a tile each with a blue edge, the way held on the d-pad and every note strummed on A, B or Space (J and K too). This is the default; "Fast runs: press once, hold" in the song's menu is the old way, for songs faster than a thumb. Every button's own press counts now, so A can roll into B (before, B pressed while A was still down was lost).
- First tries she turned down: tiles sliding off as they flipped ("they don't quite read as tricks / and guitar hero has a more satisfying way of making them disappear so maybe they should idk / I like that they actually pop though"); "Why would I want to drop the flips" (she does not); little boards with flames ("it goes sorta back to the skateboard beneath the line ... looks like a mobile game"); colored solid arrows with shattering blocks ("nah that ain't it"); six small arrow shapes ("you can't really tell what any of these are doing").
- "it's not the arrows split, it's the down one bobs down then the yellow one does the trick / And the arrows remain black, they pop up": a chord is two feet, one pops and the other does the trick. Arrows are black on top, light underneath, with an edge and a thin light rim, because black alone vanished on the dark road.
- "no, the trick arrow is supposed to have the shuv rotation too": tre flips and laser flips.
- "now, if it's a grind, then what", answered with: the line is the rail, the arrow lands on it and stays while the block runs under it, and flips out at the end. "hmm yes just gotta change how the arrows look so they're easier to look at".
- "make the blocks burn and the arrows jump the line": the arrows jump the line toward you (kept). The burning was replaced by her next words: "Make the blocks actually just desintegrate into the line so I guess that's the guitar hero strike", then "not like sand lol / Like the white bar is a light saber": the line is a blade of light and the block is gone where it goes through, hot at the edge. "not so bright": glow about halved, and a hit block keeps its own color (it used to turn pale).
- "And I wanna see some side to pop too / < ^", explained as "Oh, make it based on ollie vs nollie / And I meant stuff like shuvs And not just chords": down pops everything as an ollie, up as a nollie; left and right by themselves are shove-its.
- "ollie should be based on the flat part not pointy part and vice versa": the arrow is the board, flat end the tail, point the nose. An ollie slaps the flat end down, a nollie the point, whichever way the arrow faces.
- "remove the shadow under the arrow also where's kicks and heels": no shadow; down+right is a kickflip, down+left a heelflip, with up their nollie versions.
- Which chord is a kick and which a tre: "make it based on the held tree I think". Built as: a way held from chord to chord stays on the blade and grinds; the same chord again beside it is a kick or heel; a branch to another chord is a tre or laser. Outside a tree: plain kicks and heels. This reading of "held tree" is mine and was told to her before building; she did not correct it, nor confirm it.
- "and I know how to make varials, hards, inwards / those are based on the following note pressed right after idk up/down": a down or up by itself while a plain flip is still in the air gives it half a turn. Kick then down varial kickflip, kick then up hardflip, heel then up varial heelflip, heel then down inward heelflip. The same sums as blend.js.

Where: `game/play/arrows.js` (new: blade, arrows, which trick), `highway.js` (the road; runs, strumming, hot edge). "Skate to it" in the sandbox has the blade but no flying arrows, because there the skater does the tricks. In "press once, hold" the thin lines are still there.

Never picked by her: the arrow shape (the chunky one is in; triangle and chevron were offered) and the brightness slider's setting (100% of the dimmed one).

Checked by script only, in Chrome, with a pretend controller (`tools/test/tricks.mjs`): Kirk's solo 90 of 90 notes with 27 of 27 strummed run notes, the chorus of When You Were Young 67 of 67, the WAP cover 16 of 16, pictures every 17 ms on a computer without a graphics card. Not tried in Firefox or by hand.

### 1.81 Every block the same size (1 January 2027, 03:37)

Her words: "remember there're all supposed to be the same size no small ones". (Before it, in 1.78: "you can make the speed of the highway dynamic so the size can remain throughout". That was built as a target with a top speed, so quick notes still came out at 83 to 180 road pixels, and slow ones up to 306.)

- Every block is 198 road pixels tall (`LOOK.TALL` .22 s at `LOOK.PACE` 900), and two notes are never closer on the road than that, however quick. The road runs as fast as that takes: a smooth curve through every note (`bend`, `U` in highway.js), with no top speed.
- The cream arrow of a way that is held in a tree was 85% of the size of the others. Now it is the same.
- Measured in four songs: closest two notes 198 pixels in all of them. The fastest the road gets, for a moment: 3413 pixels a second in the WAP cover, 3993 in When You Were Young, 4150 in Doritos & Fritos, 5307 in Master of Puppets. Its whole length is 2350, so there a note is in sight for well under a second. If that is too fast to read, the block size is the number to lower.
- Blocks further up the road still LOOK smaller, because the road leans away.

### 1.82 Tidy prep and strum marks (1 January 2027, 03:56)

Her words after playing 1.81: "Yes actually very satisfied / Super playable / just need to improve the aesthetics of the prep and strum lines in the beginning of the song you can see how messy it is / And then we'll set up grinds". The song was Master of Puppets. She was shown two ways in stills of that intro (A: a thin rail into each hold, a blue bar across a strummed note. B: the hold's color fading in, a blue frame). Her answer: "First make the strum bars on the notes thicker / and if it's A then it can go on top of the strum". Read as A, with thicker bars.

- PREP: the wedge that grew into a hold is a rail of one width (`LOOK.RAIL` 30), over the blue bars and under the notes. It is only drawn where its column is open (`bend`, `q.lead`), so there are no stubs between blocks. The outlined arrow under the line that also announced a hold is gone.
- STRUM: the thin blue edge is a bar 44 tall (`LOOK.BAR`, it was at most 26) across the whole note, both halves of a chord as one. The arrow on such a note sits a little higher to make room, and all arrows are a little smaller (2.45 to 2.05), all still the same size.
- A bar now only shows when the note repeats the one RIGHT before it. Before, a blue bar in between did not count, so lone notes had blue edges for no reason.
- The fade up the road is smooth (it was drawn in steps), and the gap under every block is the same.
- NEXT, her words: "And then we'll set up grinds".

Checked by script: the first 12 seconds of Master of Puppets, 47 of 47 notes. `tools/test/look.mjs` takes stills of the road at given moments.

### 1.83 Trees in one piece, named grinds, and points in songs (1 January 2027, 04:02)

- "how to make the strum look better during the tree note though?": the way that is held in a tree is one unbroken rail with its arrow once, where it is first pressed, and the blue bar only marks the block that branches off it. She was shown before and after: "looks great let's do grinds and assign tricks points".
- GRINDS. Which grind is which was my choice, told to her before building, from her own trigger rule in `controls.js` (back foot the tail, front foot the nose): left or right held 50-50, down tailslide, up noseslide, down+right 5-0, down+left smith, up+right nosegrind, up+left crooked. In a tree a branch to the other side is another chord, so the grind changes with it. Each leans its arrow differently on the blade (`GRINDS` in arrows.js). Letting go at the end flips out.
- POINTS. This ENDS her earlier rule "no points" for songs, in her own words above. The house and the sandbox still have none, "Skate to it" included. What each trick is worth was my choice and is one list, `POINTS` in arrows.js: open note 25, ollie 50, nollie 75, shove-its 100, kick and heel 200, varials 300, hardflip and inward 400, tre 500, laser 600, nollie versions 50 to 100 more, flipping out of a grind 150. Grinds pay 100 (50-50), 200 or 300 (smith, crooked) a second. Every ten notes in a row add one to the multiplier, up to 4x; a miss starts it over.
- The score is at the top right, and what a trick paid stands by its name. At the end: the score and your best for that song, part and level, kept in this browser (`manca-best|...`).
- Not built: solos that float, streaks that give hang time (1.78), and points for skating in the sandbox.

Checked by script: Master of Puppets from 1.5 to 13.5 s, 51 of 51 notes and 13,060 points; the chorus of When You Were Young 63 of 63; the end screen's first score, new best and not a best. Smith, crooked and the slides were not looked at in a picture.

### 1.84 Strumming and vibrato on the triggers (1 January 2027, 04:15)

- "Make strumming the triggers": LT and RT strum, for blue bars, repeats and fast runs. A and B still do too (they were her own earlier choice, "make it so open bars are A and B"), and Space, J and K on the keyboard. Triggers travel, so it is the movement that counts (`pull`, `TUG` .15): a strum is pulling .15 further in than the trigger was last let out to, and letting it out by .15 makes it ready again. A run can be fluttered without full pulls. In "Skate to it" the triggers strum as well as LB and RB, and there they no longer reach the skating (manuals, nollie prep) while a song plays.
- "yes, and they can also function as vibrato" (sent while the strumming was being built): while a note is held, moving either trigger bends the guitar and turns the grinding arrow with it, the blade flares, and the grind pays up to twice as much (`shake`, `VIB`). The sound goes through a delay of 0 to 6 ms set by the trigger, so the pitch only moves while the trigger does and can never drift from the song. Measured on a plain tone at five wiggles a second: -191 to +183 cents, 0 when it rests.
- LIMIT: it can only be HEARD in songs that have the guitar as a file of its own. Of her five-fret songs that is only When You Were Young. Master of Puppets, Doritos & Fritos and the WAP cover are one mixed file, and bending that would bend the drums and the voice too, so there it only shows and pays.

Checked by script with half pulls (.25 to .55): Kirk's solo 90 of 90 with 27 of 27 in fast runs, the intro 40 of 40, a shaken hold in the intro with nothing missed. Skating to a song, strummed with RB there, not the triggers: 47 of 50. Not tried with a real controller's triggers, and the vibrato was not listened to.

### 1.85 The strumming wheel (1 January 2027, 04:25)

- "hmm triggers isn't right either this song feels impossible", with the chart of 1000 Eyes (Death). Measured: up to 15 strums and 15 d-pad presses a second over 4 seconds, with runs of 32 of the same note (the two "1984" sections). Tremolo and trill lanes as in Rock Band 3 were proposed.
- "oh the pupil taps? actually not that bad": the fast taps on the d-pad are fine for her. So NO trill lanes; they stay note for note. Only the strumming was the trouble.
- "hmm, maybe it can be about spinning the right stick in circles / Strumming becomes a wheel / And we can have a spinning wheel on screen to match the speed to". Made (`stick`, `WH` in highway.js; `wheel` in arrows.js):
  - A fast run (three or more of the same note closer than .13 s) is a SPEED. While the way is held and the stick goes round, either way, at .6 to 1.9 times the wheel's speed, every note of the run is played as it comes. A note waits .2 s for the stick to get going.
  - The wheel has as many teeth as make it about two turns a second (1984: 8 teeth, 1.9 turns), and a tooth passes the top on every note. It is there a second before a run of six or more, already turning. The colored handle is the run, the cream one is her stick. It says "spin", "faster" or "too fast", and its ring takes the run's color when the speed is right.
  - Anywhere else a flick of the stick, whichever way, is one strum, and every quarter turn is another.
  - The triggers, A, B and the keys still strum, and the triggers still bend held notes. She did not say whether they should go.
  - Not in "Skate to it": there the right stick turns the skater.

Checked by script with a pretend stick (`tools/test/wheel.mjs`), 1984 1A: 494 of 504 run notes at 2 turns a second, the same at 1.3, 369 at 1. How it feels to spin for eleven seconds is not known.

### 1.86 One speed for the wheel (1 January 2027, 04:36)

Her words after playing 1.85: "Hmm / Make LS work like D pad / and RS it seems it's hard to get the feel for the right speed".

- LEFT STICK: TAKEN OUT AGAIN minutes later, in her words: "you can skip the left stick part it'd be bad". Do not bring it back. What it was: eight directions, a slanted one is two ways (`left`, `WAYS` in highway.js). It has to go a little past the middle between two directions before it changes, so it does not flicker there. The d-pad still works, also at the same time. Not in "Skate to it", where the left stick rides.
- THE SPEED. In 1.85 every run had its own speed, with a too slow and a too fast, and two handles to compare. Now there is ONE speed, the same in every run of every song: one turn of the stick a second (`WH.NEED`), and faster is never wrong. The wheel is heavy (`w.fly`): it takes the stick's speed at once and loses it slowly, so an uneven thumb does not drop it. On screen it turns as her stick turns it, and its rim fills with speed: a full rim in the color of the run is fast enough. The controller ticks lightly for every tooth while it is full.
- The speed of the notes is therefore no longer in the wheel at all; 1.85's "match the speed to" became "keep it full". That was my change to her idea, to answer the second half of her message, and she was told.

Checked by script, run notes played in 1984: 452 of 462 at 1.1 turns a second, 423 of 433 at 3.5, 367 of 433 at .8. With the ways on the left stick: 38 of 38 in the Puppets intro, 52 of 53 others and 308 of 312 run notes around 60 s of 1000 Eyes.

### 1.87 Solos are all bonus (1 January 2027, 04:44)

Her words: "solos can have no sound mute and be like whatever notes you can hit are bonus and rewards for streaks idk".

- "no sound mute": a miss in a solo, or a hold let go, does not silence the guitar (or dull the song), and one that was already silent comes back as the solo begins. It does not touch the multiplier either: that part was my addition, told to her before building.
- "whatever notes you can hit are bonus": on top of what each trick pays, every note that was hit pays 100 when the solo is over, and twice that if every one was hit (`SOLO` in highway.js).
- "rewards for streaks": every ten in a row inside the solo pay 250 more than the ten before (250, 500, 750 ... up to 2,500). A miss only starts that count over.
- At the right under the score, in gold: how many of the solo's notes were hit, how many in a row, and at the end what it paid.
- Where a solo is: marked in the note track (`E solo`, `E soloend`, read by charts.js for each part and level) or else every section with "solo" in its name. A notes.mid is only read by section names.
- In "Skate to it" a miss in a solo does not mute either, but there are no points there.
- Still not made from 1.78: solos that FLOAT with tricks that keep growing, and streaks that give hang time.

Checked by script, missing on purpose (`tools/test/solo.mjs`): 1000 Eyes 31 hit and 2 missed, paid 3,100, never muted, the streak outside never dropped. When You Were Young has two solos (46 and 62 notes), found by their marks; only hits were tried there.

### 1.88 The controls for songs, settled (1 January 2027, 04:48)

Her words: "Make A, RS and d-pad the only controls for songs".

- D-PAD: the ways. A: a strum. RIGHT STICK: a flick is a strum, spinning it plays fast runs (1.86), and wiggling it from side to side while a note is held is the vibrato.
- Taken out: LT, RT and B (strumming, 1.84), and J, K and WASD on the keyboard. The vibrato was on the triggers ("they can also function as vibrato"); moving it to the stick was my choice, because she took the triggers away and did not say the vibrato should go. She was told.
- Kept, and told to her: the arrows and Space, as the keyboard's d-pad and A; Start and Esc to stop; and "Skate to it", which has its own controls because the left thumb rides there.

### 1.89 Just the d-pad: fast runs are one long block (1 January 2027, 05:06)

Her words: "I think just pressing the d-pad is better without RS, hold for fast runs / But I want it to show where it should be held not so many lines the wheel can stay as an indicator of speed change though".

- CONTROLS: the d-pad for every note, and A for the blue bars, which have no way to press (that A stays was my reading, told to her). The right stick does nothing in a song now: no flick, no spinning (1.85, 1.86) and no vibrato (1.84, 1.88). Repeats can be pressed again on the d-pad, or strummed with A while the way is held, as before.
- FAST RUNS: three or more of the same note closer than .13 s are one block with one arrow: press, and hold to its end. No lines and no blue bars in it. Every hold, a run or not, has a bright edge where it ends. The notes of a run still count one by one (25 points each, times the multiplier, and each counts in a solo). The choice in the song's menu is gone.
- SLIPPING OFF a run breaks the streak once, and pressing it again goes on with the rest (`S.slip`). My addition, told to her.
- Because a run is one block, it no longer forces the road to run at a block for every note, so the road is much calmer in them.
- THE WHEEL tells speed only (`wheel`, `WH` in highway.js): a tooth for every note of the chart, the rim as full as there are notes in a second (full at 16), and a cream mark on the rim for how many there will be 1.6 seconds later.

Checked by script (`tools/test/hold.mjs`): the first 12 seconds of 1984 are 9 presses for 133 notes, all played. Letting go in the middle of each run and pressing again .3 s later: 71 of 96 played. Kirk's solo 51 presses for 70 notes, all played. `wheel.mjs` and `vib.mjs` tested what is gone and were removed.

### 1.90 Pull-offs: letting go is a note (1 January 2027, 05:15)

- "So what DO we do about the pupil taps / maybe it should just be open and tap / Rather than tap tap / I think some of the notes are actually hands-free right". She is right: every one of the 125 notes of Pupil Taps 1 (1000 Eyes) is marked as a tap, and about half go down a fret, which on a guitar is a pull-off.
- "yeah so the unclick counts as a note / Pull-offs". So: a tap is a press, and the lower note after it is played by LETTING GO of the press (`lift`, `n.pull` in highway.js). If it goes down further still, the rest play by themselves (`n.fall`): that part was mine, told to her.
- They are HOLLOW blocks of the same size, with the arrow in the block's color. Pressing a hollow one still counts, so the old way of rocking between two ways works too.
- Only among notes the chart marks as taps (N 6 in a .chart, now read by charts.js), less than .25 s apart. Ordinary hammer-ons and pull-offs, 370 in Master of Puppets, are still pressed. A notes.mid does not give its taps yet.
- SKATE TO IT: "Nah I want to push and idk if the skate mode will make the final cut". Do not spend time on it unless she asks. KNOWN AND NOT LOOKED INTO: after 1.89 its test hit 16 of 25 notes (Master of Puppets from 60 s) where it used to hit nearly all. It may be a real fault or the slow test machine.

Checked by script (`tools/test/pull.mjs`), Pupil Taps 1: 53 presses letting go on the note, 54 letting go 25 ms after every press, 111 pressing everything. Nothing missed in any of them.

### 1.91 A tap and its pull-offs in one lane (1 January 2027, 05:23)

Her words: "I just want them on one lane". Read as: a pull-off is in the lane of the tap it comes from, because the thumb stays where it is. So a trill is solid, hollow, solid, hollow down one lane, and the lane changes when the tap does. (If she meant all taps of a passage in one single lane, this is not it.)

- `played` in highway.js gives a pull-off, and what falls after it, the way of its tap. Notes that are taps are never joined into a held run, and get no blue bar for coming again.
- What is lost: pressing the pull-off's own way, rocking between two ways as before 1.90, no longer plays it. Pressing the tap's way a second time does.

Checked by script, Pupil Taps 1: 53 presses, nothing missed, letting go on the note or at once.

### 1.92 Pull-offs are not on the road (1 January 2027, 05:31)

Her words: "It's so fast through that part / Just don't show the ghost notes until they play / dykwim? they're invisible until their arrow hops".

- A pull-off (and what falls after it) is not drawn and takes no room (`n.hide` in highway.js). Its arrow hops out at the line when it plays. The hollow blocks of 1.90 are gone. A missed one is not seen either.
- "so fast": the road only has to fit the taps now. Pupil Taps 1, on average: 2930 road pixels a second before, 1386 now.
- Playing it is as before: tap and let go.

Checked by script: 53 presses, nothing missed.

### 1.93 Watch a perfect run (1 January 2027, 05:37)

Her words: "Can you allow me to watch an FC run?" (FC: full combo, every note).

- "Watch a perfect run" in every song's menu. The song plays itself by the same rules as a hand (`ghost` in highway.js): every note on time, holds and runs held to the end, pull-offs included. Level, part, note speed and timing are the ones set in the menu. Start or Esc goes back, A or Space skips a long quiet start. Its score is shown but never kept as a best.
- While watching, the menu offers "Play it yourself", and while playing, "Watch a perfect run". Both start the song over.
- Not made: jumping to a section. To see a late part the song has to play up to it.

Checked by script (`tools/test/watch.mjs`), whole songs on Expert: 1000 Eyes 1,919 of 1,919, Master of Puppets 2,572 of 2,572, When You Were Young 564 of 564.

### 1.94 Up is up and down is down (1 January 2027, 05:45)

- "are all of the ups and downs correct, some sound off?" Counted in five songs: no press went the wrong way, but 345 of 3,016 changes were the same press again, mostly because blue and orange were both up. Also, fast blue and orange notes were joined into one held run although they change (11 of 27 runs in Master of Puppets): a fault.
- She was offered sliding the four ways up the neck for a whole part. "nah it should just match whether the note goes up or down from the last". So that is the rule, and nothing else: `contour` in highway.js. From one note to the next, higher on the neck is a higher way (left, down, right, up), lower is a lower one, the same is the same. A fret has no fixed way any more.
- It is worked out for the whole song at once (the cheapest path through all the ways each note could be), so that it does not run out of room at the top or the bottom. What a press is stays near where its fret is on the neck.
- "The last" is the last note that is seen: pull-offs are in the lane of their tap (1.91) and do not count. After 2 s without a note it starts afresh. Blue bars in between do not.
- Runs are only joined when the frets are the same.
- This takes the place of the "own reading" that was previewed earlier (`reading.js`, never in the repo).

Counted after (`tools/test/updown.mjs`): 65 flat and 1 wrong way left in the five songs, and the same note is always the same press. They are where a scale or a row of chords climbs more steps than there are ways. When You Were Young plays perfectly by itself (564 of 564), Pupil Taps and Kirk's solo with nothing missed.

### 1.95 Fast runs float and keep flipping (1 January 2027, 05:51)

Her words: "okay so for those held super fast notes need to continue the animation (single, double, triple, kickflip etc)".

- While a fast run is held, its arrow stays up over the blade and goes on flipping, and the name at the left counts: Kickflip, Double, Triple, Quadruple, Quintuple, then "6x kickflip" and up (`float`, `drawAir` in arrows.js). It lands when the run is over, and a run taken up again after slipping off starts its count again.
- Which flip: right and down a kickflip, left a heelflip, up a nollie kickflip. In a chord the one that pops stays stomped on the blade and the other flips.
- One flip for every note up to 8 a second, and for every two notes above that (`FLOAT.FLIPS`), or it is a blur: 32 notes at 15 a second are 16 flips.
- Before, the arrow of a run sat on the blade and hopped. So a run is no longer a grind and no longer pays by the second. It pays 25 a note as before, and 50 for every flip when it lands. Real holds, and the way held in a tree, are still grinds.

Checked by script: 1984 and Kirk's solo, no press missed. Chord runs were not looked at in a picture.

### 1.96 A strum counts for the whole box (1 January 2027, 06:12)

Her words: "Make the strummable notes strummable for the whole box". Read as timing: a strum counts for as long as the box is on the line.

- Blue bars, and notes with a blue strip (the same as the one before), can be hit from 90 ms before their box reaches the line until it has gone through (`n.late` in highway.js). That is 140 to 240 ms after, in the parts measured. It was 90 ms. It goes for A and for pressing the way again.
- Every other note is as strict as it was: 90 ms either side.
- So a strummed note that is missed goes quiet a little later, when its box is gone.

Checked by script (`tools/test/box.mjs`), strumming late on purpose: 21 of 21 at 85% of the box in the chorus of When You Were Young, 26 of 26 at 80% in the intro of Master of Puppets.

### 1.97 The skateboard is back, beside the road (1 January 2027)

Her words, in order, and what was done for each:

- *"my girlfriend says she misses the skateboard / Do we put one next to the highway angled the same way that does the tricks named?"* A skateboard lies to the left of the road, in the road's own plane: same lean (`LOOK.TILT`), same eye (`LOOK.EYE`), so it narrows toward the far end exactly as the road does. It does the tricks that are named. New file `game/play/deck.js`, drawn on its own canvas; the board itself is `makeBoard()` from `game/physics/board.js`, the same one as in the rest of the game.
- *"And the named tricks can go above it"*, then, after the first build: *"put the names underneath it"*. The name is **under** the board, with the points on the next line. The old big name in the middle of the screen is gone. During a solo, where the score text is shown, the points just won are on a line of that text.
- *"and make it rotate the correct way"*. The first build had every flip and spin backwards. The reasoning, so it can be checked: the nose points away up the road and the skater is goofy (as in the game), so he stands on the board facing **left**; his toes are at the left edge. A **kickflip** therefore rolls to the **right** seen from behind (left edge comes up), a **heelflip** to the **left**. **Backside** is anticlockwise seen from above, **frontside** clockwise. So: shove-it (left arrow) anticlockwise, front shove-it clockwise, tre flip = kickflip + anticlockwise, laser flip = heelflip + clockwise, varial kickflip and inward heelflip (a down after the flip) anticlockwise, hardflip and varial heelflip (an up after it) clockwise. The **arrows** had the spin of tre, laser, varial, hardflip and inward the wrong way too; they were put right in `arrows.js` so arrow and board agree. Their plain flips and shove-its were already right.

My own choices, not asked for:

- **One trick at a time.** The board that was taken out did a trick for every note and mostly twitched. This one finishes a trick (`DECK.TIME` .44 s) before the next. Of what was played meanwhile it does the one worth the most, if that is less than `DECK.WAIT` (.5 s) old. So it does not do every trick, and the name under it is always the trick *it* is doing. Every trick still counts for points.
- Held arrows: it grinds on a small rail that appears under it, with the grind's name. Held fast runs: it stays up and flips through to the end, with the name counting (Kickflip, Double ...).
- It is hidden in Skate to it, where there is a real skater.

Places and sizes are in `DECK` at the top of `deck.js` (`X` distance from the road, `Z` along it, `SIZE`, `HIGH`).

Checked by script: `tools/test/deck.mjs` takes four moments of six tricks (kickflip and heelflip roll opposite ways, the left edge up first on the kickflip; tre and laser spin opposite ways). When You Were Young from 74 s: 26 of 26 notes played. Master of Puppets: 16 of 16, a picture every 17 ms, slowest in 50 was 24 ms, no errors. Not checked: Firefox, her own computer, a real controller, a narrow window.

### 1.98 Two roads: the notes on the left, the board on the right (1 January 2027)

Her words: *"I have better idea / Make it 2 highways / But the one on the right is the board"*.

How it was read: two roads side by side, of the same size, lean and eye; the left one is the song, the right one is where the skateboard skates. (The other reading, a right-hand road that *is* a giant skateboard deck, was not built. She was told the reading before the work started.) This replaces the place of the board in 1.97; the tricks, the names underneath and the directions of the flips are as in 1.97.

What was done:

- The notes' road moved left and the board's road stands `LOOK.GAP` (130) to the right of it. Each has its own vanishing point in its own middle, so neither looks skewed. The size is as before on a wide screen; on a less wide one both shrink together. On a window that is not wider than it is high there is only the notes' road, in the middle as before, and no board.
- The board is bigger (`DECK.SIZE` 470 -> 680) and sits at `DECK.Z` on its road.
- The road goes by at exactly the speed of the notes (same `U(t)`, same `V()`), with a joint every half second (`DECK.PANEL`).
- **Every hold is a rail on it**, as long as the hold, and under the board exactly while the hold lasts; holds that run into each other (trees) are one rail. The list is `S.rails`, made in `begin()`. This was my idea, told to her before it was built. Fast runs have no rail, since the board is in the air for them.
- If a hold is missed the board rolls beside the rail (`DECK.BESIDE`) instead of through it.
- The speed wheel moved into the space between the roads. Nothing else about it changed.
- Name and points are on one line now, because on two they ran into the help text at the bottom right.

The right road has no line, no colors and nothing to hit: it only shows what was played.

Checked by script: When You Were Young from 74 s, 32 of 32 notes, no missed press; 1000 Eyes from 92 s (fast runs), no missed press in 4 s, board counting to 16x kickflip; Master of Puppets 16 of 16, a picture every 20 ms on a machine without a graphics card (17 before this), no errors. `tools/test/deck.mjs` follows the new calls. Not checked: a missed hold beside the rail in a picture, Firefox, her computer, a real controller, a window taller than wide, Skate to it (it should be as before: no second road there).

### 1.99 Flips in single-note riffs (1 January 2027)

Her words, with the chart of MF DOOM, Rapp Snitch Knishes (893 notes, Expert; not in the repo): *"I feel like this song should have tre flips"*.

Why it had none: flips came only from chords, and tre and laser flips only from a chord that branches inside a held tree. This song has 8 chords in 893 notes and no tree, so nearly everything was a shove-it, an ollie or a nollie.

What was done: the order of single notes now picks flips, the way feet would do it (`RIFF` and the end of `strike()` in `game/play/arrows.js`). It holds for every song, not only this one.

- **Pop, flick**: a side note less than .2 s (`RIFF.FLICK`) after a down or an up is a flip and no longer a shove-it. Right is a kickflip, left a heelflip; after an up it is the nollie one.
- **Shove, pop, flick**: if the side note before that pop was the same side, less than .45 s (`RIFF.SAME`) before, it is a **tre flip** (right) or **laser flip** (left). Never two within .9 s (`RIFF.BIG`), so that they stay something special and a fast trill is not all tre flips.
- A down or up after such a flip is the next pop. It does not turn the flip into a varial or hardflip, as it does after a chord's flip.
- Side notes that are slower, or not after a down or up, are shove-its as before. Trees and chords are as before.
- The board on the right (`deck.js`): a flip that comes out of an ollie or nollie goes on from that pop and does not wait for it to end. Tricks without a flip take .3 s there (`DECK.SMALL`), so that the flips come on their note.
- The name under the board never breaks onto a second line now.
- `S.did` counts every trick of the song by name; `tools/test/watch.mjs` prints it. Nothing in the game shows it yet.

The whole song, played perfectly by script: 893 of 893; 61 tre flips, 1 nollie tre flip, 16 laser flips, 102 kickflips, 53 heelflips, 151 front shove-its, 33 shove-its, 281 ollies, 100 nollies; 515,118 points. When You Were Young: 564 of 564, 573,427 points (575,260 before), 18 tre flips, 7 nollie tre flips, 6 laser flips. 1000 Eyes, Master of Puppets and the others were not counted again; their scores will be somewhat different from before, so best scores kept from earlier are not quite comparable. Not checked: Firefox, by hand.

### 1.100 The road back in the middle, the board beside it (1 January 2027)

Her words: *"Hmm, recenter the highway and put the skateboard next to it, thus making the skateboard slightly angled to the left"*.

- The notes' road is in the middle of the screen again. This replaces the two equal roads of 1.98.
- The board is to the right of it in **the same picture with the same vanishing point**, so it leans to the left, toward the notes. The lean is not a turn that was added: it is what a thing beside the road looks like from the middle.
- My reading, since she did not mention them: the board keeps a road to run on, as a narrower strip (`DECK.WIDE` 360, its middle `DECK.X` 680 from the middle of the notes' road), and the rails for the holds stay on it. The board is a little smaller than in 1.98 (`DECK.SIZE` 520) so that it does not reach over the notes when it turns sideways.
- The speed wheel went to the left of the road, because the board is now where it used to be.
- `LOOK.SIDE` (880): how much room there has to be on either side of the middle. A screen narrower than 16:10 makes everything smaller to fit. A window that is not wider than high has no board, as before.
- Put right on the way: the board moved aside before every rail, as if the hold had been missed. Now it does so only when the hold has begun and is not held.

Checked by script: When You Were Young from 74 s, no missed press, looked at in pictures at 1280 x 720. Not checked: a missed hold in a picture, Firefox, her computer, a real controller.

### 1.101 A calmer meter: the gauge column of the cars, flipped (1 January 2027)

Her words: *"Have the meter less busy on the left / Just more like notes per minute scale with a multiplier idk use the right side of the GPS gauge cluster, flip it, and yeah"*.

- The spinning wheel with its teeth, rim and cream mark is gone. In its place is the column that stands to the right of the GPS box in her cars (`drawHud` in `game/vehicle/cars.js`: speed on top, revs, boost, gear at the foot), **mirrored**, so the slanted side faces away from the road. It is drawn again in `meter()` in `game/play/arrows.js`, with the same steel, panes and colors.
- Top window, where the speed was: **notes a minute**, in tens, changing at most eight times a second so it can be read. It counts the notes half a second to either side of now.
- Under it **one** scale of 11 bars, the top two red, in the tapered window the boost had. It ends at 960 notes a minute (`NPM.MOST` in `highway.js`), 16 a second, as the wheel did. The separate bar for the revs is left out, to have less.
- Foot window, where the gear was: the **multiplier**, 1x to 4x, and it rolls as the gear does. It is no longer written under the score at the top right.
- My choices: the letters are the ones of the song screen (Unitblock) and not the Coustard of the cars; nothing shows what speed is coming any more (the cream mark did), because that was part of the busyness and the notes on the road show it.

Checked by script, in pictures: When You Were Young (260 to 300 notes a minute, 1x to 3x) and 1000 Eyes from 92 s (880, in the red, 4x); no missed press. Not checked: Firefox, her computer.

### 1.102 The meter: multiplier on top, not mirrored (1 January 2027)

Her words: *"Swap npm with the multiplier and unmirrpr it"* ("unmirror it").

- The **multiplier** is large in the big window on top and still rolls when it changes. The **notes a minute** are in the small window at the foot, labelled NPM, her own word for it, because "NOTES / MIN" would be too small to read there.
- The column is the same way round as in her cars again: straight side on the left, slanted side on the right, toward the road. It stays on the left of the road; only the mirroring was undone.
- The scale of bars between them is as in 1.101 and still shows the notes a minute.

Checked by script and in a picture: When You Were Young from 74 s, no missed press. Not checked: Firefox, her computer.

### 1.103 The tree note is a switch (1 January 2027)

Her words, after asking *"what would make my game playable and enjoyable for anyone?"*: *"Hmm, should tree notes allow you to not hold the tree note once you get the first one? / Or what about solos"*. Claude suggested: branches count without holding, but letting go drops the board off the rail and stops the grind points. Her answer: *"So, tree notes are more like a toggle"*. That is what was built, and it is simpler than the suggestion:

- The first chord of a tree that is played turns its rail **on**. It stays on to the end of the tree, held or not, and the board grinds and earns points all the way. Only the branches have to be pressed. Keeping it held works as before.
- It goes for strums with A, for blue bars in between, and for fast chord runs in a tree (there the other arrow of the chord still has to be held, the tree one not).
- A missed branch does not turn it off; the board drops off the rail and is back on with the next branch that is hit. When the rail moves to another way, the branch that is played turns the new one on.
- Long notes that are not the tree note are still held to their end.
- In `game/play/highway.js`: `n.chain` (one switch for each rail, made in `trees()`), `isOn` and `free` above `press()`. Skate to it is not changed.

**Not built, open:** the solo part of her question. Claude's suggestion, not answered yet: in a solo, either arrow of a chord counts, with full points only for both.

Also open from the same talk, all Claude's suggestions: a song that comes with the game (one of her own riffs, since nothing else may be in the repo), teaching by playing in that song, thinning out charts that only have Expert, the board stumbling on a miss, and the tricks counted on the end screen.

Checked by script, letting go of every chord after .05 s (`tools/test/toggle.mjs`): When You Were Young 36 of 36 from 74 s, Master of Puppets 80 of 80 from 60 s. She also sent Kreator, Riot of Violence (1,675 presses, 143 branches, 203 blue bars, three solos; not in the repo): intro 42 of 42 with the blue bars between the branches, and two pieces of the solos, 90 of 90 and 95 of 95. Holding as before: 35 of 35. Not checked: that whole song, Firefox, by hand, a missed branch.

### 1.104 Fast strings and gallops made for one thumb (1 January 2027)

Her words, about Kreator, Riot of Violence, after 1.103: *"I'd say this song isn't playable still actually"*. She did not say which part. The scripts had played it without a miss, which says nothing about a thumb, so what it asks of one was measured (`tools/test/thumb.mjs`, new): d-pad presses closer together than .125 s.

| | Before | After |
|---|---|---|
| Presses for the thumb, whole song (2,025 notes) | 1,472 | 1,093 |
| Gaps under .125 s | 549 | 26 |
| Busiest two seconds | 14.5 a second | 6.5 a second |
| The three solos (Solo 1, 2A, 2B) | 388 | 11 |
| The two choruses | 64 | 0 |

For comparison, When You Were Young had 10 such gaps and 5 presses a second at most.

Why: a run on **one** fret was already one held press, but a string that **changes** fret (down right down right, twelve a second, up to 37 long) was all single presses. A guitar has four fingers for it.

What was done (`strings()` and `STRING` in `game/play/highway.js`), for every song:

- **Strings** of three or more single notes, each less than .13 s after the last: only the first of every two, four or eight is pressed, so many that presses are at least .24 s apart. The others come after it by themselves, in time, as the notes after a pull-off do (1.90): in the same lane, and not on the road until their arrow hops. Here that is mostly one press for four notes.
- **Gallops**: the same single note twice that close is one press. In the choruses (chord, left, left, chord): press left once, keep it down, and add the other arrow for the chord.
- If the first one is missed, the ones after it are missed too. A press never counts for a note that comes by itself.
- As before: runs on one fret are held; notes the chart marks as taps follow the pull-off rule; chords and blue bars are always pressed.
- Every note still counts for the score and for "x of y notes".

This changes other songs a little: Master of Puppets 1,824 -> 1,656 thumb presses or fewer, Rapp Snitch Knishes 893 -> 859 or fewer, When You Were Young 546 -> 538. Old best scores are not quite comparable. There is no switch for the old way.

Checked by script: 8 s of the first chorus and 8 s of the first solo, every note played. **Not checked: a real thumb.** What may still be hard: 305 gaps between .125 and .16 s, and blue bars with A between fast arrows.

### 1.105 Root notes are a rail (1 January 2027)

Her words, about Riot of Violence after 1.104: *"not only that but I feel it was like the issue with the pupil taps but different / There's deffinitely a "root note" / But instead of it being open, it's like an adjacent not / Since you can hold a not and alternate pick 2 frets up and that lower note over and over"*.

What she means on a guitar: one finger stays on a low note, another goes on and off above it, and each time it lifts the low note is heard again. 1.104 only thinned such strings out, so that shape was lost. Now (`roots()`, `rooted()` and `ROOT` in `game/play/highway.js`):

- The **root** is pressed once and is a rail from then on, the same switch as a tree's (1.103): held or not, the board grinds on it.
- The **notes above it** are pressed beside it. The root comes back by itself each time, in time, and is not drawn again; only its arrow hops.
- With one note above, that is the next way up from the root. With two or more, the root is left, and the lower is down, the higher up: both are next to left on the d-pad, so left can really be kept held.
- What counts as one: a low note (or a chord with it at the bottom) and single notes above it in turns, less than .2 s apart, the root coming back at least twice and at least two notes above. The same note twice, closer than .13 s, is one. A note above that comes less than .2 s after the last press comes by itself.
- What is left over goes by the rules of 1.104.

In Riot of Violence: 26 such strings, 236 notes. The longest is 36 notes at 201.8 s: 1 1 3 1 1 2 1 1 3 1 1 2 ..., now left once and then down, up, down, up. The choruses are the same with chords (02 0 0 02 0 0): left stays, down is tapped. Thumb presses 1,093 -> 1,073; Master of Puppets has 5, Rapp Snitch Knishes 12, When You Were Young none.

Checked by script, letting go of everything at once: chorus 41 of 41; the long one 60 of 61 and another piece of the solo 68 of 70, no press missed (the rest had not come yet when the test stopped). Not checked: a real thumb, Firefox.

Then she wrote: *"I wish it was easier to convert expert charts to a d-pad"*. Not built yet. Claude's suggestion to her: one last step after all the rules, that looks at the presses only and lets notes come by themselves wherever a thumb would still have to go faster than a speed the player picks.

### 1.106 The open string can be the root (1 January 2027)

Her words: *"Hey so if open note trills are like on off on off / Then maybe it can be d-pad left then down on off on off / Is that the mechanism?"* Yes: that is what 1.105 does, but only with a fretted root. An open note still ended the string and was a blue bar. Now (`roots()` in `game/play/highway.js`):

- In a string as fast as `PLAY.ROLL` (less than .13 s between notes) the open note is a root: **left** once, a rail from then on, and the note above is **down** beside it, on and off. With two or more notes above, the lower is down and the higher up. The open note comes back by itself. If the trill begins on the note above, the two are pressed together.
- Presses are at least .2 s apart (`ROOT.EVERY`), so at the fastest trills down is pressed for every second time it sounds and the other times come by themselves.
- Slower open notes are blue bars on A as before, so the riffs she likes (Master of Puppets) are not changed.

Checked with made-up strings (`tools/test/open.mjs`): open 1 open 1 ... at .08 and .1 s, with two notes above, beginning above, and at .15 s (not changed). None of the eight songs here has a fast open trill, so it was not seen in a real one. The 26 root strings of Riot of Violence are as they were. The thumb speed step suggested in 1.105 is still not answered.

### 1.107 Arrows are moves: which way the hand goes (1 January 2027)

How it came about, in her words and in order:

- *"how far have we deviated from the clone hero charts? This translates to every song? / also check out master of puppets intro it's just idk / It makes me want to scrap the whole rhythm game idea :/"*. Counted: notes she does not press herself are 4% in When You Were Young, 8% in Master of Puppets and Rapp Snitch Knishes, 37% in Riot of Violence, 56% in 1000 Eyes.
- *"How would lanes fix this?"*, then a picture of the guitar tab of the intro. Claude suggested that the open string is a lane that rings by itself. **Turned down:** *"hmm idk about that one either / clone hero charts don't have that / I was trying to show how it was actually played on guitar and how the charts work / So now you know / 5 lane / 2x3 / and real guitar"*. Do not build that one.
- *"Hmm, I guess when I imagine it on controller disregarding the conventions / it's like / maybe based on where the strings are adjacently? / Bum, bum bum bum / A >^ <^ <^ / A A > A < A <^ <^ <^ / A A > A < A < A < A < <<"*.

How that was read, told to her before it was built: A is the open string; **right** is higher than the last note, **left** is lower; **up with it** is the next string as well, a chord. An arrow is a move and not a note. The run 7 6 5 4 3 2 1 is left, left, left ... and cannot run out of lanes.

What was done (`moves()` and `MOVE` in `game/play/highway.js`), for every song, 5-lane and 2x3:

- It is a row in the song menu: **Arrows: which way it goes** / **a place for each note** (the way it was, 1.94 and 1.103 to 1.106). **The new one is on to begin with**; that was Claude's choice, so that she meets it. Best scores are kept apart.
- The same note again is the same press again, with the blue strip if it comes soon.
- A phrase begins with right, as in her lines: after an open note that follows a rest of .4 s, or after 2 s without notes.
- Chords: higher or lower by the middle of the two, else by the lowest note.
- The chart starts over at the top when its five lanes run out in the middle of a run. Such a jump from end to end, in a run that goes one way before and after it, counts as going on. Only once in a run; the second one is the riff beginning again.
- Up is the same in every chord, so between chords it is the tree's rail (1.103), and only left and right are pressed.
- **Down is not used.** She did not say what it is.
- Root rails (1.105, 1.106) are not used here, because they give places to notes. Fast strings are still thinned (1.104), fast runs held, pull-offs as before.
- Tricks: A is the ollie that the next arrow is flicked from, so right after A is a kickflip, left a heelflip, twice the same way a tre or laser flip. Otherwise this way of playing would have had shove-its only.

Against her lines: the second and the third come out exactly as she wrote them, with the two A's each time that the tab has. The first differs in one place: she begins with A for the open power chord, the chart has a green and red chord there and does not say that it is open, so it is right and up.

Checked by script: the first 14 s of Master of Puppets, 62 of 62. Not checked: whether it feels right, other songs by eye, Firefox, a real thumb.

### 1.108 The open power chord is A (1 January 2027)

Her words, after 1.107: *"A A > A A < A A< A < A < A < < / Power chords are >^"*. Claude took the second line to mean that every chord is right and up, and began to build that. She stopped it: *"Yeah so the first part / Bum, bum bum bum / equals / A > < < / plus the treble not of the chord / A >^ <^ <^ / how does this easily translate from the clone hero chart now?"*. So:

- A chord is **the move of its root, and up for the treble note on top**. That is how 1.107 has it; the other reading was undone and never went live. The first line is how the game plays that run.
- New: the first "Bum" is **A**. The chart has green and red there, the lowest chord it can write. When that begins a phrase and the next note is higher, it is taken for the open power chord.

How a Clone Hero chart becomes this, in full: purple (open) is A; any other note is compared with the one before it, higher is right, lower is left, the same is the same press; two notes at once add up; 2x3 charts go the same way. What the chart can't tell: the real fret and string, what is palm muted, and where five lanes ran out (guessed, see 1.107).

Checked by script: the first 11 s of Master of Puppets; its first four are A, right up, left up, left up. Not checked: where else in other songs green and red begins a phrase.

### 1.109 The pre-chorus of Master of Puppets, for the thumb (1 January 2027)

Her words, with a picture of the guitar tab of the pre-chorus: *"Now pre-chorus felt hard to play though the start was good"*. So 1.107 and 1.108 are good in the intro. She did not say which part of the pre-chorus; these three were found by putting the presses beside her tab:

- **The 8-8-8-8 (and the second one).** The same arrow four times, .143 s apart, with one thumb. In the intro A and the arrows take turns, so no thumb does that. Runs on one fret are held, but only closer than .13 s, and these just missed it. Now four or more of the same note or chord closer than .16 s are **one hold**. Open notes are still A each time.
- **The short chords** (5-7-9, 10-9) had to be held to their ends, just when the thumb has to move. A note shorter than .5 s that ends as the next one comes is now **only pressed**.
- **9h10.** The chart marks the 10 as not picked. A note that the charter marked so by hand (N 5 in the chart, where it would otherwise have been picked) now **rings by itself** after the single note before it.

All three are in `thumb()` and `MOVE` in `game/play/highway.js` and only where arrows are moves; `charts.js` now reads the mark (`n.ham`, .chart files only). One round of the pre-chorus is now: right up, A A A, left up, right up, then left right right left left (the last note by itself), left held, right up, left up, right held, right up, left up. Between chords up stays on as the rail.

What the tab shows and the chart does not say, so it is not done: the 9 on the D string is the next string (it could be up alone), and the 8-8-8-8 and the chord after it have the same root.

Checked by script from 88 s: 48 of 48 notes with 36 presses; the notes of the intro were not touched. Not checked: a real thumb, the other songs by eye. Held notes in Master of Puppets are 8% now (1% before).

### 1.110 Up and down are strings, left and right are the neck (1 January 2027)

Her words, with the tab of the pre-chorus: `>^ AAA <^ >^ >> ^ > <> V >>> >^ <^ >>> <^ V>` *"Idk"*, and a screenshot of it, because the chat turns a line that begins with > into a quotation (*"stupid formatting bullshit"*; the screenshot is the right one). Then, when Claude had called the right arrow after a change of string a fresh start: *"the -> isn't totally fresh / ^< V> / Is actually a chord moving down a string but up the fretboard!"*.

**What the arrows mean**, now complete and her own idea throughout: **left and right are the way the hand goes on the neck; up and down are the string it goes to.** 6/8/8 on the A string to 7/9/9 on the E string is a string down and a fret up: down and right, although it sounds lower. 8 on the E string to 6/8/8 on the A string is a string up and frets down: left and up. In chords up is also simply the next string, the treble note.

What was done (`moves()` in `game/play/highway.js`):

- A single note on the next string is **up** by itself, on the string below **down** by itself.
- A chord a string lower is **down and right**.
- After a change of string or a chord, a single note is right, as in her line.
- `V >>>`: the first 8 is down, the other three are right, **held** (three or more now, was four).

A chart does not say strings or frets, so a string is **guessed**: a leap of two lanes or more from one single note to the next, in a line without open notes; or a fall as big between two chords.

Against her line: the same, but for two things. The second time, the four 8's are one held right (she wrote three), and the chord after them (6/8/8) comes out right and up where she has left and up. That one can't be known: in the chart it looks just like the one before it (root one lane up), which is right and up. A tab would be needed for it.

The intro is as it was: open notes come in between there, and she had said that it is good. By the tab its second riff changes string as well (0-1-2).

Other songs change too where a tune leaps: When You Were Young has up, up, right, down in its first lines. Checked by script: Master of Puppets from 88 s, 48 of 48 with 38 presses. Not checked: a real thumb, other songs by eye.

### 1.111 A strums, the arrows fret (1 January 2027)

How it came about, in her words:

- *"Hmm, but how to do / up a string up a note but no chord?"*, *"Hmm, so now going back into automatic clone hero conversion?"* (yes: no tabs are read), *"chord dropping a lot is >^ ?"*, *"but that's not "chord dropping a lot""* (right: down and right is a string down and up the neck; the fall is only the clue the game guesses by), *"Hmm, chord vs non-chord is the issue I guess"*.
- Claude suggested that a chord is A with the arrows. Her answer: *"Hmm this might actually work? though it might fold into making all of the strummed notes have blue bars on them and the ones that aren't needed / So this is where it comes back to feeling like clone hero is how they're pressed"*. That was built, and not the suggestion.

What it is now: **the d-pad is the left hand and A is the right one.**

- A note that would be picked has the **blue strip**: its arrow held, and A. The arrow may be there long before, or stay from the last note, so the same note again, or a walk down the neck (left, left, left), is one arrow held and A for each.
- A note that is hammered on, pulled off or tapped has **no blue**: its arrow alone, as before. The chart says which: a tap; or a single note soon after a different one (a third of a beat, as in Clone Hero), unless the charter turned it round.
- An open note is the blue bar: A alone. One that is pulled off to comes by itself.
- A may come up to .1 s before its arrow. A blue note counts for its whole box (1.96's rule).
- Fast runs: strummed once, then the arrow is held. Strings, rails and short chords as before (1.103, 1.104, 1.109).
- Two arrows are still a chord and one is a single note.
- A row in the song menu, **Strumming: with A / not needed**. It is **on** to begin with, Claude's choice. Best scores are kept apart.

In `game/play/highway.js`: `n.strum`, `n.blue` and `S.strumAt` in `begin()`, and `press()`; `n.hopo` in `charts.js`. For .mid charts the charter's marks for picked and not picked are not read, only the rule.

In Master of Puppets 1,236 presses are strummed, 206 are the arrow alone and 713 are open. In the intro that is about 7 presses of A a second without a pause, much more than before; if that is too much for a thumb, B as a second strum beside A (like down and up on a guitar) is an idea, not built: she had asked for A and the d-pad only.

Checked by script (`tools/test/fret.mjs`): the intro 48 of 48 with 10 arrows and 50 A; Solo 1 of Riot of Violence 66 of 66; without A nothing with blue counts and everything without does. Not checked: a real thumb, Firefox, .mid songs.

### 1.112 Held notes can be started anywhere, and Slayer (1 January 2027)

Her words: *"And for held strums make it so you can start them up any point / Fair? / I think we have something here"*.

- A held note or held run whose beginning was missed is not a miss yet. It stays in its color and **waits**: its arrow and A anywhere along it begin it there, and the grind goes on to its end. Only what went by is lost. It is a miss, and ends the streak, only when it has gone by whole. While it waits the guitar is silent (not in a solo).
- A long note that was let go of can be taken up again with its arrow or A, as the fast runs already could.
- In `highway.js`: `S.slip` (the one that can be taken up), `n.wait`, `lost()`, `passed()`.

She then sent four songs without a word (none is in the repo): Kreator, Riot of Violence (the same file as before); Slayer, Jesus Saves; Slayer, Black Magic; Slayer, Chemical Warfare. They were taken as songs to try this on. What they ask of each thumb (`tools/test/hands.mjs`, new), at their busiest eight seconds:

| Song | A, a second | Arrows, a second |
|---|---|---|
| When You Were Young | 4.4 | 2.0 |
| Black Magic | 3.8 | 4.6 |
| Jesus Saves | 4.9 | 4.0 |
| Chemical Warfare | 5.3 | 5.3 |
| Riot of Violence | 6.4 | 5.4 |
| Master of Puppets | 7.0 | 4.8 |

Found with them and put right:

- Jesus Saves, chorus: an open run that is pulled off to began by itself (1.111) and was dropped at once, as nobody held A. Now only a single open note comes by itself; a run is A, held.
- Black Magic, solo: an arrow let go of in the same moment as A was pressed did not count. An arrow counts for the strum if it was down in this picture or the last one, or was tapped between them.

Checked by script: every held note begun in its middle, When You Were Young 6 of 6, Master of Puppets 2 of 2, 1000 Eyes 2 of 2. Jesus Saves from the chorus 32 of 32, Black Magic's solo three times without a miss, Chemical Warfare from 297 s 26 of 26. Not checked: whole songs, Firefox, a real thumb. Black Magic and Chemical Warfare are .mid charts: the charter's own marks for picked and not picked are not read there, so some notes may have a blue strip that should not, or the other way round.

### 1.113 The blue strip rides along on a held chug (1 January 2027)

Her words: *"As for chug riffs that you hold, should there be a moving blue bar to show it can be restrummed?"*. Yes, built:

- On a held run the blue strip stays at the line while the block goes by under it. While it is held the strip is **dim and beats with every note** of the run.
- When it is not held (let go of, or its beginning was missed) the strip is **bright**: the arrow and A there, and one is on it again (1.112). A block that can be taken up keeps its color and no longer turns grey. Long single notes have the bright strip too while they wait.
- A while it is already held does nothing more; there are no extra points for strumming along. That was not asked for.
- In `drawRoad` in `game/play/highway.js`, only when A strums.

**Am I Evil?, two charts of the same song** (neither in the repo). Her words: *"Same riff on differerent string played the same exact way / Good or bad?"*, and after she sent the second chart: *"Ah it must be a charting thing"*. It is. Diamond Head's (Neversoft) has the chug on green, Metallica's cover (GHX) has it open. So with GHX the verse is A with the chords, and when the riff moves up a string the chug is right and A: the change is felt. With Neversoft both are right and A and it can't be told. Claude had suggested one up arrow when a whole riff comes back a lane higher; with the better chart it is not needed, and it was **not built**. Older official charts have no open notes for guitar; fan charts such as GHX and Stargazer do, and suit these controls better.

Claude had also said that Verse 1B in the GHX chart is a hold the first time and single strums after because of the game. That was wrong: the chart has a faster burst there the first time (.095 s apart). Nothing was changed for it.

Checked by script and in pictures: Chemical Warfare from 186 s, every held run begun in its middle, 17 of 17. Not checked: Firefox, a real thumb.

### 1.114 A hammer-on that was missed has to be picked (1 January 2027)

Her words, as 1.113 was going up: *"ah, maybe it isn't about fixing the song but if you miss the hammeron, then it shows the blue bar"*. So blue always says the same: strum here.

- A hammer-on or pull-off has no blue and needs its arrow alone, **as long as the one before it was hit**. After a miss the hammer-ons that follow it in the same line get the blue strip and need A too. The first one that is hit frees the rest: their blue goes away again. This is how Clone Hero does it.
- It goes as far as the next note that is picked anyway, or a second without notes. Notes marked as taps never need A.
- A **held run that begins with a hammer-on** has no strip while it is held or coming. If its beginning was missed it gets the bright one, and is begun with its arrow and A. In 1.113 every held run had the strip; that is put right here. Runs that are picked keep the dim strip that beats along.
- In `game/play/highway.js`: `need()`, `free_()`, `whole()`, and `n.need`.

It makes getting back into a fast solo a little harder than before, when the arrow alone was enough after a miss.

Checked by script, leaving out every fourth hammer-on (`tools/test/fret.mjs ... slip`): in the chorus of Jesus Saves the next ones turned blue, were hit with A, and the rest were free again; seen in pictures too. Not checked: a real thumb, Firefox.

### 1.115 The skateboard and its road look better, the controls are bottom left (1 January 2027)

Her words: *"Can we make the skateboard and road look better and we'll put the controls bottom left / The song was fine actually"*. (The song: a chart folder on her computer. She did not allow the folder to be read, and then said that the song was fine. Nothing to do there.)

She did not say how it should look; these are Claude's choices, to be changed as she likes:

- **The board** (only the one beside the notes; the one in the rest of the game is as it was): black griptape with grain, worn spots, eight bolts and a slanted cut with a red line near the **tail**; maple edges with a red and a green ply; white wheels with lilac cores. Underneath rays in the four colors of the arrows, a red sun at the nose, scuffs, and MANCA in the letters of the game. Her name or logo is not on it.
- **The road**: slabs of worn dark concrete with cracks and wheel marks, between two stone curbs painted cream and yellow. It goes by at the speed of the notes, as before.
- **The rails**: a round steel bar on legs with feet.
- A soft **shadow** under the board that spreads and fades as it goes up. (She had once asked for the shadow under the *arrows* to go; this is the board's.)
- "Road" was taken to be the board's. The notes' road was not changed.
- **The controls** (the three lines shown for the first seconds) are at the bottom left, one thing on each line.

All of it is drawn by `game/play/skin.js` (new); no picture is loaded and nothing is from anywhere else. `dress()` the board, `street()` the road, `shade()` the shadow; sizes are in `DECK` in `deck.js` (`SLAB`, `TUBE`, `LEG`).

Checked in pictures, and by script: a picture every 17 ms as before. Not checked: Firefox, her computer, a small window.

### 1.116 The notes' road is a guitar neck (1 January 2027)

Her words, with a Blender file of an acoustic guitar: *"we can use the neck"*. Taken as the answer to Claude's question whether the notes' road should look better too (1.115): the neck is that road.

- **Nothing of the file is in the game.** It was opened to see what is in it. It names no maker, its pictures come from a commercial library of materials (Materialiq) and from others, and she wants no licensed things in the game. A neck is simple, so it was drawn from scratch: `neck()` in `game/play/skin.js`. If it turns out that the model is her own or free, it still would not be needed here.
- **Dark wood** with grain that goes by with the song, cream binding at both edges, a little rounder to the sides.
- **Frets on the beats** of the song (from the chart's tempo), the first of each bar brighter. They come nearer or further apart as the road's speed changes.
- **Dots** between the frets where a guitar has them, 3, 5, 7, 9 and two at 12, over and over, counted in beats.
- **Six strings** that lie still while the frets go by, wound ones on the left, thinner to the right, two under each column. They shake under an arrow that is pressed, all of them under A.
- All of it is darker than the notes. The color the far notes fade into (`ROAD`) is a dark brown now.

Checked in pictures of When You Were Young and Master of Puppets. Not checked: Firefox, her computer, Skate to it (its road over the world is the neck too).

### 1.117 The neck lies across the road, and the rails are guitar strings (1 January 2027)

Her words: *"we'll make rails guitar strings, and um, the strings on the play highway don't match design philosophy since they're technically supposed to be turned 90 degrees / the / Or the highway would run left to right / Because it's related to what strings they're on"*.

She is right by her own rule (1.110): left and right are the way along the neck, up and down change string. In 1.116 the strings ran down the road, so left and right would have changed string.

- **The neck is turned 90 degrees** (`neck()` in `game/play/skin.js`). The frets run down the road, between the columns and at both edges: from left to the middle to right is up the neck. The strings go across and roll in on the beats: the thick wound one on the first of a bar, then thinner ones. The one at the line shakes when something is played. The grain goes across too. One dot in the middle of every bar, in the middle fret; the real dot pattern of 1.116 is gone, as it would lie across the road now.
- **The rails are guitar strings** (`strung()`): wound bronze, stretched over a bone saddle on a dark foot at each end. The windings go by with the road. The string shakes while the board grinds on it. The legs of 1.115 are gone.
- **Her other idea, a road that runs from left to right, is not built.** It would be like a tab: six lines, time going sideways. Then left and right, which are the neck, would point along time, and the board's road would have to lie otherwise too. It is a different screen and not a change to this one.

Not decided: up and down are still drawn in the same, middle column, one fret wide, as they were.

Checked in pictures of When You Were Young and Jesus Saves. Not checked: Firefox, her computer.

### 1.118 Plain highway, the skateboard on the fretboard, six lights (1 January 2027)

Her words, with a small sketch: *"Too much going on, I want the highway how it used to be and make the skateboard on the fretboard / and I want the bottom of the play highway to be 3 x 2 So, there's a row of 3 lights, and underneath is 3 more lights / and which one lights up depends on the combo"*. The sketch: two rows, `^<  ^  >^` above and `v<  v  >v / < v >` below.

- **The notes' highway** is the plain dark one again. The neck of 1.116 and 1.117 is gone from it.
- **The skateboard's road is the fretboard** (`fretboard()` in `game/play/skin.js`): dark wood with cream edges, six strings along it, a fret on every beat, dots where a guitar has them (3, 5, 7, 9, two at 12, counted in beats). The concrete of 1.115 is gone. The holds are still a thick wound string on two saddles in the middle.
- **Six lights** under the line (`lights()` in `highway.js`), two rows of three. Upper row: up with left, up, up with right. Lower row: left or down with left, down, right or down with right. One is lit at a time: what the thumb holds, together with a rail that is switched on (1.103), so a chord on a rail lights its corner though only one arrow is pressed. The sides have the color of left and right, the middle ones of up and down. Her words on the first try, which had round corners, outlines and a small arrow on each: *"don't round them like that / I want something sleek and the arrows on them aren't necessary"*. So now they are slim flat bars with square ends, nearly black until one is lit, with a soft shine round the lit one.
- **A** draws a white line along the front of the lit one; A by itself, an open note, lights all six blue. That part was not asked for.
- The **flying arrows** land at the line and fade as they do, as they covered the lights. Before, they flew on and out of the picture.
- The notes themselves still come in three columns, a chord as two tiles.

Checked in pictures of When You Were Young and Master of Puppets. Not checked: Firefox, her computer, a watched run's lights by eye.

### 1.119 Ten lights: two rows of five (1 January 2027)

Her words, after the six lights of 1.118: *"and make the up and side fill both slots not"* (broken off), then to Claude's reading of it (both lights of that side) *"hmm that isn't right either / what to do"*. Claude suggested that the lights show where the hand is and not the buttons. She had a better one: *"Maybe it can be more lights / So / ----- / ----- / x----x the Xs fill in when strumming chords / ----- / So basically, the slots 2 and 4 fill in when doing diags"*. That was built.

The trouble with six: there are eight ways to press the d-pad, so two always shared a light. With five in a row none do:

| Pressed | Lit |
|---|---|
| Left | slot 1, both rows |
| Right | slot 5, both rows |
| Up | slot 3, upper row |
| Down | slot 3, lower row |
| Up and left, up and right | slots 1 2 3, or 3 4 5, upper row |
| Down and left, down and right | the same, lower row |
| A by itself | all, blue |

- Slots 1, 3 and 5 are wide and lie under the three columns, 2 and 4 are narrow and lie between them, in a mix of both colors (`PADSIZE.AT` in `highway.js`).
- Left and right by themselves are in both rows, since they do not say a string. That was Claude's choice, and so are the white line for A and the colors.
- Her small drawing has the Xs at the ends and not at 2 and 4; her last line was followed.

Checked in pictures and by script. Not checked: Firefox, her computer.

### 1.120 One light for each way to press (1 January 2027)

Her words about 1.119: *"nah you just changed the look of the segments without changing how the lights function"*. Asked what up and right together should do, with three answers to choose from, she chose: *"Only slot 4 lights"* (one light at a time; 1 is left, 3 up or down, 5 right, 2 and 4 are only for the diagonals). The table of 1.119 no longer holds; it is now:

| | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Upper row | never | up and left | up | up and right | never |
| Lower row | left | down and left | down | down and right | right |

- Left and right are in the lower row, as in her first sketch (`v<  v  >v / < v >`). So two of the ten never light; that is a result of this, and she has not said anything about it.
- All five are the same width now, as each is a light of its own. 2 and 4 are a mix of both colors.
- As before: a rail that is on counts as held, A alone lights all blue, A draws a white line on the lit one.

Checked in pictures and by script. Not checked: Firefox, her computer.

### 1.121 The lights can't be seen until they are lit (1 January 2027)

Her words: *"MAke the segments not show, and have them all take even space when lit"*.

- Nothing is drawn under the line until something is pressed: no dark bars, no gaps.
- Each light is exactly a fifth of the road, edge to edge. The two rows also look equally high (the lower one is nearer, so it is drawn a little shorter).
- An open note is one solid blue bar over all of it.
- Which one lights is as in 1.120.

Checked in pictures and by script. Not checked: Firefox, her computer.

### 1.122 Three segments with in-betweens (1 January 2027)

Her words about 1.121: *"No, like 3 segment / But with in-betweens"*. So "even space" had meant this, and not five narrow ones:

- Every light is **a third of the road**, as wide as a column of notes. Left, up or down, and right are right under their columns.
- A diagonal lights a block **of the same width halfway between** two columns: half under the one, half under the other.
- So the five places overlap; only one is lit at a time, and the one before fades. Rows, colors and the rest are as in 1.120 and 1.121.

Checked in pictures and by script. Not checked: Firefox, her computer.

### 1.123 The hand and its chord under the line (1 January 2027)

Her words, in order:

- *"do they light up when pressed like guitar hero frets? and how can we change how the lights work so they're chords on strings without demonstrating a wrong chord?"* and *"I like it but I want something that looks good when pressed too"*. A light that slides with the thumb was begun for this and never went live.
- *"OH / the 2 bars underneath are a lane indicator / Green red yellow blue / slides down / Red yellow blue orange / Green red yellow blue"*. Read as: four fingers on five frets, so the hand is in one of two places, as on a Guitar Hero neck.
- *"Hmm, does this mean it can drop down further to show 3 or 4 note chords in the chart (no different gameplay wise)"*. Yes.

What it is now, in place of the lights of 1.118 to 1.122:

- **The hand**: a slim strip under the line in the colors of its four frets, green to blue or red to orange. It slides over up to .7 s before a note it can't reach, and stays otherwise. No chord in the five songs counted needs green and orange together; if one does, the strip stands halfway.
- **The chord**: what was hit drops open under the strip in **the chart's own frets and colors**, one bar for each note, the highest on top. So it can't show a wrong chord. It stays while the arrows are held. An open note is one thin blue bar from side to side. Notes that come by themselves (strings, pull-offs) show their frets too.
- **Pressing** throws light up the road at once, before the strum, in the color of the arrow: a third of the road wide, halfway between two columns on a diagonal. That is the in-between of 1.122, kept for what the thumb does.
- **Nothing about playing is different.** The arrows are moves (1.107, 1.110) and a chord of any size is two of them. Claude advised against making the four arrows the four frets: green with yellow and red with blue would be left with right and up with down, which a d-pad can't press.
- One strip that slides instead of two bars, one above the other, was Claude's choice, so that the bars below have room.

`HAND` and `lights()` in `game/play/highway.js`. Checked in pictures and by script: Master of Puppets, and Am I Evil? by Metallica, whose intro has chords of three. Not checked: a chord of four, how it feels in motion, 2x3 charts, Firefox, her computer.

### 1.124 Whole bars light up for a chord (1 January 2027)

Her words about 1.123: *"have the whole bars light up for the chords and we're golden"*.

- For a chord every bar lights from side to side in the color of its note, spreading out from its fret. The fret itself stays the brightest place on it, so that the chord can still be read. That it stays brighter was Claude's choice.
- A single note is one block at its fret, as before.
- With "golden" the lights under the line are settled as of now.

Checked in pictures and by script (Master of Puppets, Am I Evil? by Metallica). Not checked: Firefox, her computer.

### 1.125 Plain bars that only say how many notes (1 January 2027)

Her words about 1.124: *"no, not sectioned just the whole bar / ambiguous / the problem was it WAS showing wrong chords / they "looked" like real chord shapes but they weren't"*. Claude had made 1.123 and 1.124 show the chart's own frets and thought that this could not be wrong. It was: five lanes of a chart, set out like strings and frets, read as a chord shape, and that shape is not the one in the song.

What is under the line now (`BARS` and `lights()` in `game/play/highway.js`):

- **One whole, plain bar for each note**: one for a single note, two, three or four for a chord. No sections, no frets, no fret colors, no marks. The number is all it says, and that the chart does know.
- They have the **color of the arrows** that are pressed, mixed on a diagonal. An open note is one blue bar.
- They come on at half strength **as the arrows go down**, one bar for one arrow and two for two; the strum makes them bright and drops open the third and fourth.
- The light up the road when an arrow goes down is as in 1.123.
- **The strip of four fret colors is gone as well**, as it was sectioned and about frets too. It had been her idea ("the 2 bars underneath are a lane indicator"); she did not say that it should go. Claude told her so.

Do not bring frets back under the line: not as places, not as colors.

Checked in pictures and by script (Master of Puppets; Am I Evil? by Metallica, with chords of three). Not checked: a chord of four, Firefox, her computer.

### 1.126 The bars are one soft white (1 January 2027)

Her words about 1.125: *"Good but it can get visually busy especially with colors"*.

- The bars under the line are **always the same soft white**, whatever is pressed, open notes too. Color means a note and nothing else. Before they took the colors of the arrows, and the diagonals made mixed ones on top of the four and the blue.
- They are slimmer (20 high, were 34), flat, without glow, pale edge or shading. Faint when the arrows go down, clear when strummed, a small pulse on every note of a held run.
- The light up the road from an arrow is white too, shorter and much weaker.
- Not changed, as she did not name them: the colors of the notes, the blue strips, the flying arrows, the glow on the line, the skateboard and its fretboard. `BARS` in `game/play/highway.js`.

Checked in pictures and by script. Not checked: Firefox, her computer.

### 1.127 No flying arrows, a black and cream skateboard, white strums (1 January 2027)

Claude had named what was still busy after 1.126, the flying arrows first. Her words: *"Yeah I tink we were able to use the flying arrows to get the logic right / And also demonstates colors that are easily visible, you can make the skateboard like that / and you can change the strums to look white"*.

- **The arrows that did the tricks are not drawn any more** (`ARROWS.SEEN` in `game/play/arrows.js`). All their logic is still worked out there: which trick it is, its name, the points, the grinds, and what the skateboard does. The arrows on the notes stay. The white line still glows where a note is cut.
- **The skateboard has their look**: black on top, cream underneath, round the edge and on the wheels, and a cream line round the whole board, so that it can be seen in every position. The cut near the tail stays, to tell the ends apart; under it MANCA in black. The rays in four colors, the worn grip and the colored plies of 1.115 are gone. `dress()` in `game/play/skin.js`.
- **Strums are white**: the strip on a note that is picked, the strip that rides on a held run, and the open notes (A alone). They were blue. Where earlier sections say blue strip or blue bar, it is white now. The hint says white strip and no strip.
- So the only colors on the road are those of the notes: violet, red, yellow and green.
- Put right on the way: at the end of a long flip over a held note the board sank into the guitar string. Now it comes down on it.

Checked in pictures and by script (Master of Puppets, Jesus Saves). Not checked: Firefox, her computer, Skate to it.

### 1.128 No prep lines (1 January 2027)

Her words: *"We can remove the prep lines"*. Prep lines is her word for the thin stem that led up to a held note or a tree before it began (she had used it on the first day: "the prep and strum lines"). They are gone; a hold begins with its block. What stays is the wider strip of a rail that is already on where it crosses open notes, as that is the rail itself.

Checked in pictures and by script. Not checked: Firefox, her computer.

### 1.129 The arrows on the notes clear the strip (1 January 2027)

Her words: *"Can you fix the arrows, they get cut off by the strum"*. The arrow was as high as the whole block, and the white strip covered its lower end. Now it stands in the middle of the colored part above the strip and takes seven tenths of that height, at every note speed. It is the same size on notes without a strip, where it is in the middle of the block.

Checked in pictures and by script, at the slowest and the fastest note speed too. Not checked: Firefox, her computer.

### 1.130 No lines across a hold (1 January 2027)

She sent a close-up of a held note with thin dark lines across it and a hard edge down one side, and *"?"*. All of it was faults:

- The lines were the joints between the pieces a rail is drawn in, one for each chord of the tree. Pieces that follow each other are now drawn as one (`drawRoad` in `game/play/highway.js`).
- A bright line in the middle of some holds was the end of a long note inside a rail that goes on. It shows only at the real end now.
- The edge was the light up the road from a pressed arrow, which ended sharply. It is soft to both sides now.

Checked in close-up pictures. Not checked: Firefox, her computer, where lines like these can look different.

### 1.131 Nothing runs through the open notes (1 January 2027)

She sent a close-up of the green stripe of a hold that ran on through a row of open notes, with thin lines across it. Claude began to mend the lines; she wrote: *"isn't that a prep line"*. So the stripe is gone, like the lines of 1.128. Open notes go straight across, and the hold is seen again after them.

Nothing about playing changes: a rail that is switched on stays on through open notes (1.103). Not checked: whether any chart has a long note that must really be held (not a rail) under open notes. If one does, the hold is hidden behind them while it still counts.

Checked in close-up pictures of Master of Puppets and Riot of Violence. Not checked: Firefox, her computer.

### 1.132 Open notes are blue with a white strip (1 January 2027)

*"Make the open strums blue with white lines to match the rest of the buttons"*

- The open note is blue (`COL[4]`, `0x4ab0ff`, a little deeper than the blue strums had before they went white). Every note is now made the same way: a colored body, and a white strip at its front when A is needed.
- The strip has its own color, `STRIP`, and no longer borrows the open note's. It rides at the line on held chugs as before.
- An open note that falls by itself (a single pulled-off one, 1.111) is blue without a strip, by the same rule: no strip, no A.
- The hint at the bottom left has one more line: "Blue: just A".

Nothing about playing changed. Checked in close-up pictures. Not checked: Firefox, her computer.

### 1.133 The board at the line shows what is pressed (1 January 2027)

*"I think the skateboard can be the press indicator / if it's on a tree, then it's grinding / then we don't need the wooden fretboard there / and you said you can add real fret markers? How? / and I'm starting to see it / the play highway will be the wood fretboard / And the open strums are manny pads"*

**A first try was thrown away before it was live.** It did all of it at once: a wooden neck under the notes with a fret wire on every beat and dots at 3, 5, 7, 9 and 12, a standing round rail in every hold, and open notes as raised blue boxes. Her answer: *"WAY too busy and changed the whole look"*. Do not build that again unless she asks. The road, the notes and the holds look as they did in 1.132.

**What is in the game** (she saw a picture first, and said *"yes"*):

- *"the skateboard can be the press indicator"*: the board is at the line, in place of the white bars of 1.126 to 1.131. It slides to the arrow that is down, and between the two of a chord. Nose a little down for up, tail for down. It stays where it was when the thumb lets go. The soft light up the road is kept. How many notes ring is not shown any more. `lights()`, `under()` in `highway.js`; `DECK` in `deck.js`.
- *"if it's on a tree, then it's grinding"*: while a tree or a held note is on, the board stays on that lane in the pose of the grind that `arrows.js` names. Two lanes held at once: it lies across both.
- *"then we don't need the wooden fretboard there"*: the board's own road beside the notes is gone, and its drawing code with it.
- *"the open strums are manny pads"*: over an open note that was played the board goes onto its back wheels, and gives a little at every A. The bars stay flat and blue.
- The trick's name is now to the right of the line, since the board is where it was. On a narrow (upright) screen the board is shown and the name is not.
- *"real fret markers? How?"*: a chart has times and five colors, no fret numbers. So a marker cannot show the fret that is played; it can only mark the beat.

**A missed tree note.** *"if you fail a tree note, then what's next to the branch"*. Before: if the first note of a tree was missed the tree was never switched on, so the next branch needed both arrows, but only the branch's own arrow was on the screen. Now the missing arrow is shown on that next branch and the white strip goes across both (`tree()`, `whole_()`, `n.full`). Hit it and the tree is on again; miss it and the branch after it shows both. A branch missed while the tree is already on changes nothing: the tree stays on.

Checked by script: Master of Puppets 13 of 13 and Riot of Violence 21 of 21 played right; with the first note of every tree left out on purpose (`fret.mjs ... tree`) every next branch could be hit with both arrows, and one picture shows both arrows. Not checked: by hand, Firefox, her computer. In still pictures the grind and the manual are hard to tell apart from riding, as tricks often cover them.

### 1.134 The meter on the right, folded (1 January 2027)

*"We'll switch the bar on the left to the right side and angle it with the highwat / Or we can mirror it, enlarge it anf have it hang off the side of the screen"*. She was shown a picture of both and chose: *"top one but angle the multiplier upward"* (the top one was the first of the two).

- The bars and the notes a minute lie on the ground at the right of the road, with the road's own lean and vanishing point. Not mirrored.
- The multiplier's window is hinged at its lower edge and folded up, so that it faces the player flat on. `GAUGE.RISE` is how far, in degrees: 38 is the road's own tilt taken back; more leans it toward the player.
- The meter is two small canvases of its own now (`seat()` and `meter()` in `arrows.js`), leaned by the page in the same way as the road.
- The trick's name moved to the left of the line, over the controls, where the meter was.
- On a narrow (upright) screen there is no room beside the road, so the meter is not shown.

Checked in pictures of Master of Puppets at 1000 x 600. Not checked: Firefox, her computer, other window shapes.

### 1.135 The meter is a solid case with three steps (1 January 2027)

*"Give it a 3d housing or make it more aesticically pleasing idk / or maybe fix the bottom box too so it looks like it's angled more downward toward the screen, like stairs"*

Both were done, as they are one shape: a dark case standing beside the road, like stairs from the player's side.

- Far end: the multiplier, folded up to face the player (38 degrees, which is flat to the screen).
- Middle: the bars, nearly flat along the road (3 degrees).
- Near end: the notes a minute, a step down, facing the player (36 degrees).
- It was first 44 and 62 degrees, in a case that got narrower toward the player. *"that's angled away"*: at more than 38 a face leans past the player, and the narrow end looked farther off. So no face is steeper than 38 and the case is as wide at both ends.
- It is a real 3D shape in the board's scene (`gauge.js`, new), lit by the same lamps, with rounded edges. `GAUGE.STEPS` has the length and steepness of each step. The flat meter of 1.134 is gone from `arrows.js`.
- A face is drawn again only when what it shows has changed.

Checked in pictures of Master of Puppets at 1000 x 600 (12 of 12 notes played right by script). Not checked: Firefox, her computer, other window shapes, whether it costs speed.

### 1.136 A new case for the meter (1 January 2027)

*"that housing needs a redo"*. Claude first misread this and redid the whole meter two ways (a thin folded sheet in the board's black and cream, and a flight of eleven lit stairs). She: *"I said the housing..."*. Neither was live. **The windows, their light rims, the bars, the numbers and their angles are hers as they were in 1.135; only the case was changed.**

- Before: a gray block, filled solid from the faces down to the ground, with hard corners.
- Now: a slim black shell (`#1b1b22`, a little shiny), equally deep all along (`GAUGE.THICK`), bent where the steps are, with round edges (`GAUGE.EDGE`) and round ends.

Checked in pictures of Master of Puppets at 1000 x 600 (14 of 14 notes played right by script). Not checked: Firefox, her computer, other window shapes, whether it costs speed.

### 1.137 The meter: two screens on the edge of the road, the bars between them (1 January 2027)

*"It's not a pinball machine / it's screens facing the viewer attached to the road by the corners with a bar between them"*. This replaces every case of 1.135 and 1.136.

- Two flat screens, square on to the player: the notes a minute just under the line, the multiplier farther up. The multiplier stands with its lower left corner on the road's right edge.
- *"just gotta fix the bottom box"*: the notes a minute stood on its lower left corner too, which put it off to the side of the bars. It now hangs from its upper left corner, on the road's edge where the bars end, so the two mirror each other.
- *"yes but align the bottom with the line for the strum so, move them up"*: both screens and the bars moved up the road together, so that the lower edge of the near screen is level with the strum line and its lower corner meets the line's end. For that the meter stands a little outside the road's edge (`GAUGE.EDGE` 420, the road ends at 390); on the edge itself the screen would cover part of the right lane's notes.
- The bars lie on the ground along that edge, from the one screen to the other.
- No case, no housing. Square corners.
- `GAUGE` in `gauge.js`: where each screen's corner is and how big it is (`NEAR`, `FAR`), and how wide the bars are (`BAR`).

How it came to this, so that it is not tried again. After 1.136 went live: *"redo, I don't want 80s junk"*. One sheet of curved glass with redrawn windows: *"no, I want sleek and you changed my meter again :/"*. Her windows on a thin dark sheet: *"unround the corners"*, then *"of both and that isn't even a case"*. A sharp slim case with depth: *"hmm, it feels like it should be more like angled toward the highway? or maybe the 3d perspective of it isn't right for 90 degree steps"*. That case turned in toward the road, and with true 90 degree steps (which slanted more): *"no. It's not a pinball machine"*. None of these was live.

Checked in pictures of Master of Puppets at 1000 x 600 (12 of 12 notes played right by script). Not checked: Firefox, her computer, other window shapes.

### 1.138 The meter is a wall: multiplier bars, a needle, one screen (1 January 2027)

*"lower so it lines up / and you can see how it's starting to look like a wall against the highway which is good / gotta remove the bottom box and the meter will line up / We'll have a multiplier meter, and an rpm needle, which the gauge cluster had"*

- *"gotta remove the bottom box and the meter will line up"*: the screen with the notes a minute is gone, and its number with it. The strip came down to the strum line and begins exactly there, right against the road's edge again (`GAUGE.EDGE` 393), up to the multiplier's screen, which came down with it.
- *"a multiplier meter"*: the bars no longer show the notes a minute. There are ten, one for every note in a row that the next step of the multiplier takes (`STEP`). They light one by one, empty when the multiplier goes up, and are all lit at 4x. A miss empties them.
- *"an rpm needle"*: an orange needle rides up and down a scale on the same strip, beside the bars. It is the notes a minute (`NPM`, top of the scale 960), red at the top.
- *"mirror them"*: read as the bars and the needle changing sides. The needle's scale is now next to the road and the bars are on the outside. (It could also have meant the whole meter on the other side of the road; she was told how it was read.)
- *"which the gauge cluster had"*: the cluster of the cars (`drawHud()` in `vehicle/cars.js`) has no needle; its revs are a second column of lit bars beside the boost. She was told so. What was kept of it is two meters side by side; the needle has the orange of its map arrow.

Checked in pictures of Master of Puppets at 1000 x 600 (notes played right by script). Not checked: Firefox, her computer, other window shapes, the strip at 4x.

### 1.139 A faint line down each side of the highway (1 January 2027)

*"put lines on both sides of the highway lke a guitar neck / Faint"*. Read as the binding, the pale line along both edges of a neck. One cream line on each side, the whole length of the road and on below the strum line, over the notes so that it is never broken, and gone in the dark at the far end like everything else. `LOOK.BIND`: how wide, how strong (.3). Nothing else of the look was changed: no wood, no frets (see 1.133).

Checked in pictures of Master of Puppets at 1000 x 600. Not checked: Firefox, her computer.

### 1.140 The front truck is on the strum line (1 January 2027)

*"have the skateboard line up so the trucks are the strum"*. The board's front truck is now seen right on the strum line, so the wheels meet a note when it is to be strummed (`DECK.Z` 122, was 88). The line is one and the trucks are two, and the board rides lengthwise, so the front one was taken; the back one is behind the line.

The board used to slide a little up the road for the up arrow and back for the down arrow. That would take the truck off the line, so it only tips its nose and tail for them now. In a trick, a grind or a manual the truck leaves the line, as it has to.

Checked in pictures of Master of Puppets at 1000 x 600. Not checked: Firefox, her computer.

### 1.141 A single arrow is a carve (1 January 2027)

*"Make < > / and > < just a carve"*, and a minute later: *"or should all single presses be a carve? that'd be cleanr"*. The second was built; the first is part of it.

- Every arrow pressed by itself is a **Carve**, worth 50 (`POINTS.Carve`): the board swings over to that lane, its nose turned into it and its edge down (`carve()` and `swing` in `deck.js`). Before, a down was an ollie (50), an up a nollie (75) and a left or right a shove-it (100).
- What is still a trick: a chord; an arrow flicked right after a pop (A on an open note, or an up or down) within `RIFF.FLICK` .2 s; a down or up right after a flip, which turns it half way; fast runs; grinds.
- The same arrow again is a carve in name and points, but the board is there already and hardly moves.
- While a flip is being done a carve does not break into it: the board only goes to its lane, and the name of the flip stays.
- Songs with many single notes score a little less than before, so a best score from before today can be harder to beat.

Checked by script: Rapp Snitch Knishes 20 of 20 (19 carves, 1 nollie kickflip), When You Were Young 19 of 19, and in pictures. Not checked: by hand, Firefox, her computer.

### 1.142 A played arrow melts into its note (1 January 2027)

*"Now it's just about trick animations and the menus / and I want the black arrows disappearing to look better"*

- *"the black arrows disappearing"*: an arrow used to be gone in the picture after it was hit. Now it lights up white, swells by a third at most and melts into its note, in `LOOK.GONE` .22 s, moving on with the note. Only for a note that was played; a missed one keeps its black arrow, gray. The extra arrow of a tree that was not on (1.133) goes the same way.
- *"trick animations and the menus"*: the next two things, named and not yet described. Nothing was done to either here.

Checked in pictures of When You Were Young (19 of 19) and Rapp Snitch Knishes (20 of 20). Not checked: Firefox, her computer.

### 1.143 The game is the whole page, and the wallpaper is in it (1 January 2027)

*"as for the site / I want the game to be full site screen / And the red wallpaper will be repurposed for the menus and in-game"*

- *"full site screen"*: the frame, the black bezel and the shadow round it are gone from the home page. The start menu, the loading screen, the songs and the sandbox fill the whole browser window, whatever its shape. It is the whole page, not the browser's own full screen (F11). The title and buttons keep their proportions and sit in the middle of the window (`.overlay` is now what their sizes are measured from). All of it is in the last style block of `index.html`, over the older rules.
- *"the red wallpaper"*: read as the home page's drifting diamonds on dark red. They were seen only in the margins. Now:
  - behind the start menu and the loading screen, the diamonds at .3 of their strength, with a soft shade in the middle so that the title stays clear;
  - behind the song menu, the same (`game/play/wall.js`, new: one place that draws it for the game's pages);
  - behind the highway while a song is played, at .16 and standing still, so that it does not pull the eye or cost a frame. The road itself stays plain and dark, and its far end fades into the wallpaper.
  - The two color squares on the start menu still change it, and the color chosen goes along into the songs (`&bg=` beside `&dia=`).
- *"put it behind the flower"*: the flower on the start menu was see-through gray, and the diamonds showed in it. It is solid now, in nearly the same gray mixed with the wallpaper's color (`.scene .flower`), so the wallpaper is behind it and it follows the color squares. Seen in red and in purple.
- *"I wish it didn't show through the center of the flower / maybe give it a black outline and fill"*: a black shape lies behind the flower. It was traced from the flower itself: the center and the gaps between the petals filled, and a little wider all round, which is the black outline (`.scene .ground`). The petals are as they were.
- The song menu ran off the bottom of a low window (the last row, "Back to the songs", could not be seen). Its rows get lower now when there are many.
- Not changed: the pause menu in the sandbox, which lies over the world.
- The sandbox draws more pixels than before, since its picture is larger. Whether that is felt on her computer is not known.

Checked at 1280 x 720 and 1000 x 1000 (`tools/test/home.mjs`): start menu, song menu, a song playing by itself; and the sandbox opened from the start menu at 960 x 540. Not checked: Firefox, her computer, a phone, the other colors.

### 1.144 The wallpaper is in the flower, its gray is the page (1 January 2027)

*"I have an udea / Swap the bakground with the grey in the flower"*

- On the start menu and the loading screen the page is now the plain gray that the petals had, and the petals have the wallpaper: dark red with the diamonds, still drifting, cut to the petals' shape (`.petals`, `#petal` in `index.html`). The black outline and center of 1.143 stay.
- Both follow the two color squares: the gray is mixed with the wallpaper's color.
- The song menu and the highway have no flower, so there the wallpaper is behind everything as in 1.143.

Checked in a picture at 1280 x 720. Not checked: Firefox, her computer, the other colors.

### 1.145 A black page and ink in the petals (1 January 2027)

*"make the background black / and give the flower shading of the petals if there's something we can do that doesn't feel AI"*

- *"make the background black"*: the start menu and the loading screen are plain black (the gray of 1.144 is gone). The wallpaper stays in the petals, drifting. The flower's black outline is still there and cannot be seen on black.
- *"shading ... that doesn't feel AI"*: no soft gradient or airbrush. 115 strokes of flat black, as cut in a block print: each begins at the dark middle of its petal, runs outward, is thick at the root and thin at the tip, a little bent, and none is as long as the next. Close together at the middle they make it dark. They are one still shape over the drifting diamonds (`.petals .ink`), so they cost nothing to keep.
- `tools/flower_ink.py` made them (how many, how long, how thick); it needs a black and white picture of the petals, as it says at its top.

Checked in a picture at 1280 x 720. Not checked: Firefox, her computer, the other colors.

### 1.146 The flower's middle in the accent color, a soft edge on the petals (1 January 2027)

*"make the middle piece grey the accent color and the petals have a soft gradient for the outline"*

- *"the middle piece"*: read as the long piece that comes out of the center. It is flat, in the accent color (the second square, silver to begin with), without diamonds or ink (`.ink .mid`).
- *"a soft gradient for the outline"*: a light along the petals' edges that fades inward, the accent color mixed into the wallpaper's (`.ink .rim`). The ink strokes of 1.145 lie over it.
- Added by Claude, not asked for: the title has a thin black edge (`.logo`), since the middle piece runs behind "TIVE" and is as light as the letters. It is only seen where the title crosses the flower.

Checked in a picture at 1280 x 720. Not checked: Firefox, her computer, the other colors.

### 1.147 No lines in the petals, their edges fade to black (1 January 2027)

*"remove the black lines, make that gradient black"*

- *"the black lines"*: read as the ink strokes of 1.145. They are gone, and so is the script that made them. The black edge round the title (1.146) was left, as the letters are lost in the middle piece without it; she was told.
- *"make that gradient black"*: the soft edge of the petals is black now, fading inward, at .8 so that the petals keep their shape on the black page. Stronger than that they turned into blobs.

Checked in a picture at 1280 x 720. Not checked: Firefox, her computer, the other colors.

### 1.148 The flower comes from the top right corner (1 January 2027)

*"mirror it and face it from the top left corner"* was first read as: in the top left corner, turned over top to bottom. That was live for a few minutes and was wrong: *"no, not like that / other side, the stem pieve not curving that way"*.

- *"other side"*: the flower is in the top **right** corner, its center near the corner, so the corner cuts some petals off.
- *"the stem ... not curving that way"*: it is mirrored left to right, not top to bottom, so the stem (the middle piece) keeps its arch. It comes out to the left, through the open space beside SYLENT, and down toward the middle of the page.
- One transform, `translate(840 125) rotate(-24) scale(-1.15 1.15) translate(-620 -272)`, in front of the old one on all four of its shapes in `index.html`.
- It is held to the corner of the window, not of the menu, so it is in the corner on wide and on tall windows too.
- The black shape behind it (1.143) was taken out: the page is black, so it could not be seen.

Checked in pictures at 1280 x 720, 1600 x 600 and 900 x 1000. Not checked: Firefox, her computer, the other colors.

### 1.149 The soft edge on the stem too (1 January 2027)

*"add the gradient around that stem piece too"*. The stem has the same black edge fading inward as the petals (`.ink .stem`), a little narrower, or its thin ends would go dark. It looks round now. It is still in the accent color.

Checked in a picture at 1280 x 720. Not checked: Firefox, her computer, the other colors.

### 1.150 The theme moved to the song menu, the griptape line is gone; the name is Riff Rat (1 January 2027)

**Live:**

- *"we'll move the theme settings to the play a song menu"*: the two color squares are gone from the start menu. In the song menu, under the two rows that open songs, are "Wallpaper: Red" and "Buttons: Silver"; each press takes the next of five. It is kept in this browser (`manca-theme`) and used by the start menu, the song menu and the highway; before, it went back to red with every visit. The lists and the code are in `game/play/wall.js` (`theme`); `index.html` has a short copy, so that the start menu loads nothing of the game.
- *"The griptape (throughout, I hate the line)"*: the cream cut across the grip near the tail is gone from the board in songs (`skin.js`). The sandbox's board never had one. Nose and tail look alike on top now.

**Decided, not live:** *"Riff Rat it is, but we need a better font and look/logo/ cover"*. The game's name is **Riff Rat**. Names passed over on the way: Shredder (too near the snowboarding game Shredders), Riff Rider (a guitar app of 2013; Riff Racer on Steam), Fret Board and others. Only the web was searched, not trademark records. The name is **not yet** anywhere in the site or the code, which still say Manca and Sylent Interactive.

**In work, shown to her as pictures only.** *"Why so quick to push logo changes?"*: the logo, the name and the new start screen do not go live until she says so. The pictures are made outside the repo. State of it, in her words:

- Lettering: *"Eater or number 1"*, then *"do the other font"*: number 1, UnifrakturCook (SIL Open Font License), drawn as shapes. *"put Riff Rat side by side"*: on one line.
- Picture: *"I need something better than a flower for the cover"*, *"The guitar neck / We can have it angled so it's on the screen / and the skateboard is grinding a string"*, *"Make the largest string the rail"*, *"The trucks still aren't ON the rail"*, *"Have it show from the other side, doing an overcrook off the side"*. The game's own board, front truck on the low E, nose down, tail out past the neck's edge.
- Sparks: *"They CLEARLY"* (clipped the neck), *"Angle them up so they don't go through the binding"*, *"they don't look to be coming from the truck and the sparks go theough the back of the board"*: thin slivers that burst from the truck, over the binding, under the tail. Judged by how it looks on the screen, not by whether they touch in 3D.
- *"Make the neck fade toward the back properly"*: it fades with distance. *"The angle of the neck makes the string action look bad"*: the strings are just over the frets.
- Red behind it: tried as wedges, as the wallpaper, and as a stripe along the neck; then *"remove the red"*. Plain black.
- *"Move the buttons up / And remove the <Sylent99>"*: both in the picture.

Checked: the theme at 1280 x 720 through both menus and a reload; Master of Puppets by script. Not checked: Firefox, her computer.

### 1.151 The Riff Rat start screen is live (1 January 2027)

Asked *"Want me to put this start screen on the live site, with the Riff Rat name in the browser tab too?"* she said *"yes"*. This ends the hold described in 1.150 for the logo, the cover, the start screen and the tab's name. It was asked about those only; other places that say Manca are listed below.

**The last changes to the picture, in her words:**

- *"Make the low E string look like it's being fretted"*: the string was pressed to the wood behind a fret and bent sideways.
- *"Make it more subtle and rely more on the vibration of the string"*: the sideways bend cut to about a quarter; the string rings instead, a standing wave: solid in the middle, still at the truck, see-through copies swelling out to both sides.
- *"mirror the fretboard/strings / so it's on the high E"*: the order of the strings is mirrored, the board and the camera stay where they were. It grinds the **high E** now; the wound strings are on the far side. (So "the largest string the rail" in 1.150 is out of date.) The strings were lowered once more, since the thick ones hid the far edge of the neck.
- Her verdict: *"yeah now it's literally shredding"*.

**How it is built, all in `index.html`:**

- `img.cover`: `assets/ui/media/riff-rat-cover.webp`, 2560 x 1440, 181 KB, clear background. A render of the game's own board on a guitar neck, made outside the repo in three.js. It is held to the window's bottom right corner; in windows as tall as wide or taller it is drawn larger and runs off to the left. It fades out with the menu when a game loads; the loading screen is as before.
- `img.logo`: the lettering as shapes inside the page, from UnifrakturCook (copyright 2010 j. 'mach' wust, 2009 Peter Wiegel; SIL Open Font License 1.1). No font is loaded.
- Buttons higher (26.6cqw); `<Sylent99>` gone from the credit line, whose two halves are in the window's corners now.
- Tab and link text: "Riff Rat — Sylent Interactive".
- The flower, its petals, its gradients and the SYLENT INTERACTIVE lettering are out of the page; commit 64a7b34 has them.

**Still says Manca:** under the board in songs, the comments and names in the code (`manca-theme`, `manca-go` and others, which must not be renamed by halves), the sandbox's description, older notes. She has not been asked about these yet.

Checked by script at 1280 x 720, 1920 x 1080, 2560 x 1080, 1000 x 1000, 390 x 844 and 844 x 390, and both buttons. Not checked: Firefox, her computer, a real phone.

### 1.152 The star cursor on every page (1 January 2027)

*"Make the cursor show up everywhere past the play a song menu"*. Read as: her star cursor, which was only in the start menu, should be in everything that opens from it. The song menu, the songs, the sandbox and the garage are pages of their own inside the start page, and a page does not pass its cursor on.

- `assets/ui/cursor.js` (new) holds all of it: the star, its arms easing out over anything that can be pressed and in while the mouse is held, and the ring of a click. It was moved there from `index.html` unchanged, which now loads it too, as do `game/play/`, `game/world/` and `game/vehicle/`.
- It wins over the plain hand cursors the sandbox's menus asked for.
- While the sandbox holds the mouse to look around, the browser shows no cursor; that stays so, and no ring is drawn then. In a song it stays visible.

Checked by asking the browser which cursor each page shows (start, song menu, in a song, garage, sandbox), and that the arms move over a row of the song menu. A script's picture does not include the cursor, so nobody has looked at it with eyes in the new places. Not checked: Firefox.

### 1.153 The road to the bottom, a video of your run, a narrower multiplier (1 January 2027)

- *"Cab you make the highway extend to the bottom of the screen"*: the road and its two faint lines go on to the lower edge of the window (`LOOK.TAIL` in `highway.js`; they stopped a little above it). Notes, line and board are where they were.
- *"And make the so people can record their run"* (a word is missing; read as: make it so that people can record a run): a **video file** of a run, picture and sound. In a song's menu, "Record your run: off/on". While it is on, playing a song films it, with a small red dot in the corner that is not in the video. After the run, or after stopping in the middle, the menu has "Save the video (3:12)", which downloads "Riff Rat - (song).mp4" or ".webm". If it was not what she meant (a run that can be played back in the game, say), it is this section to change.
  - `game/play/record.js` (new). The screen is five layers and a browser can record only one canvas, so every picture is put together again on one, at most 1280 x 720, 60 a second, about 5 Mbit/s (about 37 MB a minute at most). No "share your screen" question, and nothing leaves the computer.
  - Stopping pauses the film, "Go on" continues it; "From the start" or another song throws the old one away. It ends by itself 5 seconds after the song. Watching a perfect run is not filmed.
  - The sound is what you hear, with the guitar dropping out on a miss, held back by the sound card's delay and the Timing row so that it fits the picture.
  - Chrome: mp4 where it can. Firefox: webm (VP8), the only one it has. Chrome's own VP8 came out too dark in players outside a browser, so it is its last choice.
  - It is only in the song page, not when skating to a song in the sandbox.
- *"can you make the multiplier the same width as the rest"*: the screen with the multiplier is as wide as the strip under it (102, it was 196), `GAUGE.FAR`. Then *"have it fill the box more"*: the figures are measured and made as large as the widest of them fits, each centered by what is seen of it.
- **Found on the way, fixed:** the score and best at the end of a song were never seen: one picture later the text was given the style of the small trick name, with opacity 0. They show now.

Checked by script (`tools/test/rec.mjs`): a file with picture and sound was recorded, saved and opened, its pictures compared with the page; the end screen. **Not checked:** how smooth playing is while recording on a real computer (the test machine has no graphics card; recording took 37 ms a picture there, 29 of them fetching the board's picture, which a graphics card does not need), Firefox, mp4 (the test browser has no encoder for its sound), whether picture and sound fit to the ear.

### 1.154 A larger title and score, the trick names under the meter (1 January 2027)

- *"Have the title and score appear larger"*: the song's title stands on a line of its own at about twice its size, the artist and the part of the song under it smaller (a little larger than before), the score about twice its size. They were fixed sizes; now they grow and shrink with the window. The solo line on the right moved down to make room.
- *"the trick names under the meter"*: they were left of the line; now they are right of the road, under the meter, with the points on a line of their own (`deck.js`, `size`). They scale with the road.

Both are in the recorded video too. Checked by script at 1000 x 600 and 1280 x 720. The longest names (Nollie inward heelflip) were not seen in a picture.

### 1.155 The score and the trick names together (1 January 2027)

*"Put the trick names and score together actually"*. Read as: both under the meter, where she had just asked for the trick names, and not both in the top corner. The score is right under the meter, the trick below it, what it paid below that; all three scale with the road (`size` in `highway.js` and in `deck.js`). In a window with no room beside the road the score stays in the top right corner, and the trick name is not shown there, as before. The solo line took the free corner. Checked by script at 1000 x 600 and 1280 x 720, and in a recorded video.

### 1.156 Score and trick name beside the multiplier (1 January 2027)

*"put it to the right of the 3x multiplier"*: the score stands to the right of the meter's screen, level with it, the trick and what it paid under the score. Under the meter (1.155) was the wrong place. Everything else there is as 1.155 says. Checked by script at 1000 x 600.

### 1.157 What to press, beside the line (1 January 2027)

- *"Make the artist and section bigger"*: from 1.9 to 2.7 hundredths of the window; the title (3.3) is still the largest.
- *"Put a d pad next to where the arrows go"*: a small d-pad left of the road, as high as the arrows of a note that is on the line, each way in the color of its lane (`padPic` in `highway.js`).
- *"and the letter A/Space next to the strum bar"*: "A / Space" under it, as high as the white strip (`aKey`). Both stay for the whole song, scale with the road, are in the recorded video, and are left out in a window with no room beside the road.
- *"and say White strip = strum / No strip = tap notes"*: word for word, in place of the four lines in the lower left corner, which still fade after seven seconds. "Blue: just A" is gone with them: a blue note has a white strip too.

Checked by script at 1000 x 600 and 1280 x 720, and in a recorded video.

### 1.158 The d-pad above the line, A / Space below it (1 January 2027)

*"OI want them above and below the white line, centered"*. Read as: still left of the road, the d-pad just above the height of the white line and "A / Space" just below it, one centered over the other, with the same room to the line. (It could also mean in the middle of the road, where they would lie over the notes and the board; she was told which it is.) Checked by script at 1280 x 720 and in a recorded video.

### 1.159 The title lower, the strum and tap line bigger (1 January 2027)

- *"Can you put the title lower"*: title, artist and section begin 13 hundredths down the window (was 4).
- *"and have the strum vs tap notes bigger"*: "White strip = strum / No strip = tap notes" is nearly twice as large at 1280 x 720 and grows with the window (it was a fixed 15 pixels). It still fades after seven seconds. *"that doesn't look right either"*, and then *"Put the tip bottom right / Recording top right"*: in the lower left corner it crowded "A / Space". The tip is in the lower right corner now, the red dot of a recording in the upper right one, the solo line under that. The longer hints of the other settings keep their size.
- So that it fits at that size, "Longest run" and "Start or Esc: back" at the end of a song are two lines; the last trick's name no longer stays there half faded.

Checked by script at 1000 x 600 and 1280 x 720, in a recorded video and on the end screen.

### 1.160 Lyrics (1 January 2027)

*"where should the lyrics go"*. She was told: at the top center, over the far end of the road, a line at a time, each word lit as it is sung; or in the empty space on the left. *"we can try it"*.

- The words come from the song's own file, on the player's computer: the lyric events of a `notes.chart`, or the PART VOCALS track of a `notes.mid` (`lines` in `charts.js`). Of the 13 songs she has sent, 11 have them; Master of Puppets and Rapp Snitch Knishes do not, and show nothing. No lyrics are in the repo, and none should be quoted in these notes.
- A line is a phrase as the charter marked it; one longer than 36 letters is shown in pieces, or it would reach the title. It comes up to 1.2 seconds before its time, when the one before is over (`sing` in `highway.js`). Sung is cream, to come is gray.
- They are in the recorded video. Not in the sandbox when skating to a song. There is no row to turn them off.

Checked by script: every line of the 11 songs for order, length and leftover marks; how they look, with made-up words. Not checked: by ear, whether the words come on time.

*"And I'm still not sure about title placement and the recording placement"*: unchanged; layouts to choose from were being made when she said where it goes: 1.161.

### 1.161 The title above the multiplier (1 January 2027)

*"maybe put the title above the multiplier / Nice and neat"*: title, artist and section stand on the meter's screen, their left edge on its left edge; under them the multiplier with the score beside it, then the trick. A title that takes two lines grows upward. In a window with no room beside the road it is on the left, as before. "Recording" stays top right; she has not said where else it should be. Checked by script at 1000 x 600 and 1280 x 720. Not seen: a title so long that it wraps.

### 1.162 The section in the top row (1 January 2027)

*"put the section up at the top by the lyrics"*: the part of the song (Pre-Chorus 1) is in the same row as the lyrics, at its left end; the lyrics are in the middle and "Recording" at the right end, all three on one height. Above the multiplier are the title and the artist. In a window with no room beside the road the section stays under the artist. Checked by script at 1280 x 720 and in a recorded video.

### 1.163 The section bottom left, the lyrics a bit lower (1 January 2027)

- *"put the section bottom left actually"*: the part of the song is in the lower left corner, as high as the tip in the right one (1.162 had it at the top).
- *"and lower the lyrics a bit"*: 4 hundredths from the top instead of 1.6. They lie over the far end of the road now, where the notes are still faded.

Checked by script at 1280 x 720 and in a recorded video.

### 1.164 The two lower corners swapped (1 January 2027)

*"hmm, swap the 2 bottom sides"*: the tip (White strip = strum / No strip = tap notes), and the longest run at the end of a song, are in the lower left corner; the part of the song is in the lower right one. Checked by script at 1280 x 720 and in a recorded video.

### 1.165 The controls and the tip together, the left stick's click hides them (1 January 2027)

*"hmm, put the d-pad and A / Space above the tips / And make it LS to toggle, so it shows an LS click there when hidden"*. Before it she had asked how it looks, and was told among other things that the d-pad and A / Space were small and stayed for good.

- The d-pad (larger than it was) with "A / Space" beside it stands on the tip, all in the lower left corner, and no longer beside the line.
- It does not fade after seven seconds any more. **Clicking the left stick** hides it, and only a small picture of the stick being clicked is left in the corner; another click brings it back. Kept in this browser (`tips` in `manca-highway2`), also for the next song. In the sandbox, skating to a song, the left stick and the tip are as before.
- On a keyboard the key is **H**, and the corner shows an H instead of LS when no controller is connected. This was added for those without a stick; she did not ask for it.
- Not written anywhere on the screen while the tip is showing: that LS hides it. She was told.
- This is the one control in a song besides the d-pad, A and Start, at her request; it plays nothing.

Checked by script at 1280 x 720 with a made-up controller and with the key. Not checked: her own controller.

### 1.166 Her picture for the left stick's click (1 January 2027)

She sent `xbox_stick_l_press.svg` with no words, right after 1.165; taken as: use this one for the LS click in the corner. It replaces the one that was drawn for 1.165; its shape is in `highway.js` (`stick`). By its name it is from Kenney's Input Prompts, which are CC0; that was not looked up, and she has not said where it is from. The H for keyboards is as it was.

### 1.167 The LS picture smaller and see-through (1 January 2027)

*"make smaller and translucent since the whole purpose was to hide them"*: a little over half as large as in 1.166, and at 35 %. The H for keyboards likewise. The same in the recorded video.

### 1.168 Lyrics beside the road, the color runs through them (1 January 2027)

*"We just need better lyric placement and for the words to change color as they're sung (i think some songs do this"*. They did change, from gray to cream, a syllable at a time, too faint to notice.

- **Where:** left of the road, against its edge, level with the multiplier and the score; the next line is under it, smaller and gray, if it comes within 4 seconds. That side was empty. She did not say where; this was a proposal, live so that she can try it. In a window with no room beside the road they stay at the top, in the middle.
- **Color:** white, and the orange of the sparks as it is sung. It runs through each syllable from its time to the next one's, at most half a second, so it moves through the word and waits at its end when a note is long (the charts do not say how long a syllable is held).
- Lines are at most about 26 letters now (36), to fit beside the road; one that is still too wide gets smaller letters. `WORDS` and `sing` in `highway.js`, `WIDE` in `charts.js`.
- In the recorded video too.

- **Found on the way, fixed:** in a window as tall as wide or taller, the song menu had outgrown the height (14 rows now), so that "Play" was off the top of the screen; it is sized by the height too.

Checked by script at 1280 x 720, 1000 x 600 and 700 x 700, with made-up words, and that a real song runs. Not checked: by ear, whether the color is on time.

### 1.169 The title back in the top left corner, the section across from it with Recording under it (1 January 2027)

*"Hmm, there's something off about it / I guess the title back top left? no... maybe idk"*. She was shown four pictures: as it was (title above the multiplier), A with the title top left, B with the section under it too, C with the lyrics at the top center as well. *"swap recording and prechorus 1 or nah? A looks pretty good"*, then *"or should recording be beneath the section?"*: so A, with the section top right and Recording under it, as the artist is under the title.

**Where everything is now, in a window wider than tall:** top left the title and the artist; top right the part of the song, Recording under it while it is on, a solo's line under that; left of the road the lyrics, right of it the multiplier on the meter, the score and the trick; bottom left the d-pad, A / Space and the tip (LS hides them); bottom right nothing.

Checked by script at 1280 x 720. Not seen: the solo's line in its new place.

### 1.170 The board follows the notes, not the thumb (1 January 2027)

*"And make the board line up with the notes regardless of what's pressed because messing up can look sporadic"*. The board used to go to the arrows that were pressed. Now it is over the note that is at the line, hit or not, over the middle of a chord; it leaves for the next one .16 s before that is there, or halfway between the two when they are closer. Open notes go right across, so it stays where it is for them. The way a carve leans is the way it came from; the nose goes up and down with the note. The soft light on the road still shows what is pressed. `spot` in `highway.js`. Checked with nothing but wrong presses (`tools/test/spot.mjs`): off by 0 at every note; and with right ones.

**Asked for in the same message, to be talked over first:** *"we need to make the menu before playing better, make a pause menu, and make the tricks more consistent and discuss the controls"*.

### 1.171 A song's own screen, settings, a pause menu, and a recorder that cannot stop the song (1 January 2027)

*"we need to make the menu before playing better, make a pause menu"*. She saw a picture first and said *"looks great"*. What she changed, in her words: *"for the start song menu, I want your best at the top / the title to be in that green bar / etc"*, then *"put the difficulties to the left of your best and the score (your best moves right) and selecting the difficulty shoes the score for each / Ad have a play button underneath the title"*, *"and make the band name year and charter larger and centered under the album cover"*.

**Before a song** (`.song` in `game/play/index.html`): the cover with band, year and charter centered under it; the difficulties on top at the left, your best at the right, which is that of the picked difficulty; the title in the green bar (a long one is made smaller); Play; then Save the video if there is one, Watch a perfect run, Record your run, Settings. Left and right change the difficulty from any row.

**Settings** has what is set once: part, arrows, strumming, note speed, timing, Forget this song (asks for a second press). Opened from the pause it has only note speed and timing, since the others change the notes.

**Pause** (`.pause`): the song stands still behind it. Go on, From the start, From this section (new: begins two seconds before the part that is playing, with the score from nothing; it is practice and not kept as your best), Save the video, Record your run, Settings, Leave the song. *"pressing B from pause menu resumes"*: so do Start and Esc. Going on still takes you back 1.5 seconds.

The list of songs is as it was; the headings are in the logo's letters (UnifrakturCook, its license is beside it in `assets/ui/fonts`).

*"Make sure there's no possible crashes from trying to record mid-run"* (`record.js`):
- Turned on in the middle of a run, the video begins there (before, nothing was recorded, without a word). Turned off, it waits; on again, it goes on. After saving in the middle, going on begins a new one.
- Everything it does is caught: if the browser fails at recording, the song goes on, what was filmed can still be saved, and the pause menu says what happened. Saving gives up after 8 seconds instead of hanging.
- Two starts at once (B hit twice quickly) cannot make the song run double any more.
- Any other error while a song plays pauses it and is shown, where the picture would have stood still.

Checked by script (`tools/test/menu.mjs`) with a made-up controller and keys: every screen, B, Start and Esc, recording turned on, off and on in the middle, saving and going on, the picture failing and the recorder refusing to start (both forced), three fast Esc, a window resized while paused, From this section. Not checked: her controller, Firefox.

### 1.172 One trick for each kind of note (1 January 2027)

*"make the tricks more consistent"*. Counted over 100 seconds of a perfect Master of Puppets: a right arrow was a carve 63 times, a kickflip 9 times and a nollie tre flip 3 times, and of 628 tricks that were named and paid the board showed 181. She was shown this table and said *"looks great"*:

| Note | Trick |
|---|---|
| A | pop |
| One arrow | carve, always |
| Two with right | kickflip at 1x, varial kickflip at 2x, hardflip at 3x, tre flip at 4x |
| Two with left | heelflip, varial heelflip, inward heelflip, laser flip |
| Hold | grind |
| Fast run | the flips counted: double kickflip and so on |

(The steps at 2x and 3x were not in what she saw, only "growing to".)

- Gone with it: nollies, flips flicked out of a pop, half turns from the note after a flip, and the "Flip out" that every ended hold gave. All in `strike` in `arrows.js`; the order of the notes and how close they are no longer matter.
- The board does every flip (`trick` in `deck.js`): it takes the time there is until the next one, between .13 and .44 seconds, lower when it is quick. So it has landed when the next note comes.
- **Points:** there are fewer now, about a third less for the same playing, so the bests of before could not be reached again. Bests begin anew (`manca-best2|`); the old ones are still in the browser, unused. A laser flip pays as much as a tre flip, 500.
- From 30 notes in a row on, every chord is a tre flip or a laser flip, so a very good run sees little else.

Checked by script (`tools/test/tricks.mjs`): one trick for each kind of note over 70 seconds; pictures of chords .14 s apart, each flipped and landed. Not seen in motion.

**Still to talk about:** the controls. She was asked what feels off: strumming with A, chords on the d-pad, or knowing which notes need A.

### 1.173 The song's title without a box (1 January 2027)

*"make play green and master of puppets not have that box behind it / add a white outline to it and a drop shadow"*: the title stands on the wallpaper, black as before with a white outline and a soft shadow to the lower right, and a third larger; the Play button is green. In `.bar` and `.big` in `game/play/index.html`. Then *"swap the title and the diffulty and score"*: the title is on top, the difficulties and your best under it, right over Play.

### 1.174 The list of songs like the song's page (1 January 2027)

*"We just need the "play a song" list to be like that"*: like the screen before a song (1.171, 1.173).

- Left the cover of the song that is marked, with band, year and charter centered under it; it changes as you go through the list. Right the heading, black with a white outline and a shadow, and the songs as plain rows with the artist at the end, the marked one green.
- All songs are in one list that scrolls, six at a time; it had pages of five. How many there are is in the lower right corner.
- What is not a song (Open .sng files, Open a song folder, Wallpaper, Buttons, Back to the menu) is a small row under them: down from the last song, then left and right.
- Found on the way, fixed on all these screens: a mouse that lay still marked whatever row came or scrolled under it. Now it has to move.

In `game/play/index.html` (`.list`) and `songs.js` (`list`, `add`). The pause menu of the sandbox keeps the old rows. Checked by script with nine songs and with none (`tools/test/list.mjs`), at 1280 x 720 and 700 x 900. Not checked: her controller, Firefox.

### 1.175 Wallpaper and buttons are two squares again (1 January 2027)

*"put wallpaper and buttons squares in bottom left"*: in the list of songs the two are squares in the lower left corner, each in the color it stands for, as they once were on the start screen. A press or a click takes the next color. Which one is marked, and its color's name, is said in the lower right corner. With a controller: from the small row under the songs, right past Back to the menu, or left from its first box.

### 1.176 Room on the list's page; Add Songs and Load Folder (1 January 2027)

- *"move everything up so there's more space between that, make the proportions aesthetically pleasing"*: the cover and the heading begin at one height near the top; the cover is a little smaller (32 instead of 33 hundredths); there is clear room between the charter's name and the two squares; the squares and the line of help end at one height. The page before a song has the same measures, so the cover stays where it is when a song is picked.
- *"And I want underneath the songs list: / Add Songs / and Load Folder"*: two boxes of one size under the list. The box "Back to the menu" is gone: B or Esc, or a click on the line that says so in the lower right corner (it can be clicked on all these screens now).
- *"Add Songs supports both SNG and folder formatted songs"*: it takes any number of `.sng` files, or the files of one song (notes, song.ini, sound, cover) picked together. **A browser's own window picks files or folders, never both**, so a folder itself goes through Load Folder, which takes one folder with any number of songs in it, `.sng` files too. Beyond what she asked: folders and `.sng` files can be **dropped on the page**, mixed.
- Songs that were added are kept in this browser now, up to 30, and not only those that were played; and a second Add Songs no longer drops the ones added before that had not been played.

Checked by script (`tools/test/add.mjs`): three `.sng`; a folder with two song folders and a `.sng`; the files of one song; a reload; a dropped `.sng`. Not checked: a dropped folder, Firefox, her controller (a browser may not let a controller open its file window; the page then says to press Enter or click).

### 1.177 The two squares top right (1 January 2027)

*"hmm, where to put the theme squares / Top right?"*: yes, beside the heading, where there was nothing; the left side is only the cover now. With a controller or keys they are one up from the first song (and one down from the two boxes at the bottom), left and right between them.

### 1.178 Quick rows are grinds, and the grinds are new (1 January 2027)

*"the board flip speeds are too fast to look good / What to do?"*. In 1.172 every flip was made to fit before the next, down to .13 s. Counted in six of her songs: in Master of Puppets 72 % of the notes with two arrows come within .4 s of the next, 31 % within .2 s, usually four in a row. Three ways were put to her; *"sure lets do number 1 and I need you to totally revamp the grinds to match the design philosphy as they aren't properly labeled or have proper animations etc / Doing tricks could also be every 10 streak but take that with a grain of salt"*.

**Number 1:** two arrows that are followed by others sooner than .4 s (`ROOM` in `arrows.js`) are not a flip but a grind, and each of them switches it. The last of such a row has room again and is the flip out of it ("Tre flip out"). Two arrows with room are a flip, as in 1.172. A flip takes at least .38 s, one turn of a held run .45 s; a held run shorter than .4 s is a grind. A row is ground through the open notes in it.

**The grinds**, one rule (`grindOf`): the way that stays down is the rail, the one pressed beside it says how the board leans on it.

| On the rail | by itself | with right | with left |
|---|---|---|---|
| Up (front truck) | Nosegrind | Crooked | Overcrook |
| Down (back truck) | 5-0 | Smith | Feeble |
| Left or right | 50-50 | with up: Nosegrind | with down: 5-0 |
| Two held together | Boardslide, across both | | |

- Gone: Tailslide and Noseslide (the board lay across one rail for a single arrow), and two rails looked like a slide while the name said Crooked.
- `POSE` in `deck.js`: each has its own lean, and is held to the middle of the rail by the truck that is on it, not by the middle of the board. A small hop locks it on and goes with every switch. Sparks from that truck, in the cover's colors; none for the boardslide, which is wood.
- The name stays with what the grind has paid so far beside it. A switch pays 100, times the multiplier, and a grind by the second as before.

**Every ten in a row**, which fills the meter, is a flip as well, as big as the multiplier, on the next note that has room for one. It was a maybe of hers; it gives flips to songs with no two-arrow notes, as Rapp Snitch Knishes. To take it out: `S.ten` in `highway.js`.

Bests begin anew once more (`manca-best3|`), since points are made differently.

Checked by script: a picture of each grind (`tools/test/grinds.mjs`), which trick each note gives (`tools/test/tricks.mjs`), a quick row frame by frame, three songs played. Smith, Feeble and 5-0 need a held down arrow, which is rare with Arrows: which way it goes. Not seen in motion.

### 1.179 DESIGN, partly built in 1.180: how tricks should work in songs (2 January 2027, 00:00 to 00:35)

**What of this is in the game is in 1.180**; when it was written nothing was. It is the talk that followed *"every flip trick still possible?"* (they are, but a good run shows almost only tre and laser flips, for the multiplier picks the size and stays at 4x). The numbers are from her songs on paper (`tools/test/arrows.mjs`, `tools/test/spell.py`).

**Her words, in order, and what came of each**

| She said | What came of it |
|---|---|
| "hmm, we need a way to make it less repetitive" | A fixed, varied plan for each song was offered. |
| "is this the right way to do it? I wonder if there's a way people could have their own style and they choose their own tricks in a run?" | The plan was dropped. Triggers as feet were offered (LT back, RT front, as in the sandbox). |
| "hmm, if kickflip and heeflip feel like default then people really just have to earn star power or something like that to get rotations? or what about shuvs / Damn this is hard" | The triggers were dropped. Plain by default, rotations earned. 12 of 13 of her charts have star power phrases marked. |
| "hmm, and if someone FC's a song, what does that look like then? and what about varials / idk, remember all my old control iterations? there's bound to be something" | Found: her own *"Maybe tricks can be blendable"* (1.78) and *"those are based on the following note pressed right after"* (1.80). |
| "Try studing the kreator song and how someone can get all the different tricks" | In Riot of Violence the open strums come BEFORE the chord (A A A, left and up; A A, left and up; A A, right and up), as the feet set up before the flick. |
| "if up is nollie then explain open strums into up combos / Then it's either nollie or not, but neither fit" | Right, and that rule is out: in a chord, up is not a trick, only the rail. Up by itself is a nose pop. |
| "what do you think would be the ideal setup? Like / Knowing how I set up the stuff in the skate test? and all iterations etc" | Her own trick book of the sandbox: scoop, pop, flick. X, A, B there is left, A, right here. |
| "I also have a sentiment that a song like rap snitch knishes would have a tre flip" | With the scoop read by side it has: 46 of its 85 flips. See the rule below. |
| "It's like it could be based on streak, but if someone FCs a song then it's just a bunch of tre flips or something without variation" | So the streak must not pick the trick; the riff does. |
| "Almost the one / but for stuff that's repeated and 61 percent tre flips, well / certainly it could do grind variations or something different / we can add ramps too idk" | A trick that was done just now goes to a rail the next time, another grind each time. A new section of the song gets a ramp. |
| "Well, what about on ground stuff / no comply / fast plant / reverts / power slides / and fast repeats sounds like a curvy rail or fat 720 in the ait to me" | Right right without A: no-comply; left left: fastplant (B B and X X in her sandbox). Down after a landing: revert. Down held: powerslide. Quick chords: a rail that curves. The same single arrow four times or more: one 720. |
| "hmm, how often do what tricks repeat in rsk" | Too often: 77 % would be carves, no-complys and fastplants, a no-comply every 1.6 s. So the board has to ROLL between tricks. |
| "hmm, so like a stamina meter?" | Yes: notes fill it, tricks spend it, big ones more; if it is low the smaller version of the same trick comes. A perfect run then cannot be all 360s. |
| "So this is great / Now how do we allow people to freestyle things / vibrato? / Idk / I want people to be like "omg how'd you get so good, I wanna be able to do tre flips on this song" / or maybe someone goes for a more no comply surf feel and someone else wants grind tech" | GHOST NOTES: presses between the notes cost nothing today (24 of them over three songs, nothing missed), so they can be the style. A scoop tapped in before a pop turns a kickflip into a varial or a tre; other arrows while a note is held switch the grind (that is her vibrato); taps and holds in the gaps are no-complys, fastplants and slides. |
| "so then it takes premeditation, optimizing lines, etc / In Skate 3 it's about this: / Pumps / Flat / Grinds / Air / Slides / in a tranny contest / You wouldn't want to repeat tricks over and over, / You want to keep your speed / Do things in an order to maximize down time since things take time to do and affect skating / And some tricks are worth more but they're legit harder to do / You want to ride a line that gives you clearance to pop or big air / hardest tricks? / They are 180s, 360s, fold over on themselves rather than spinning the tail the direction (side) that the board rolls (360 inward vs tre flip) / and the grabs were multi-stage setups" | SPEED instead of stamina, see below. |
| "Maybe there will be songs that people are like "do a tre flip here" just like people teach lines in skate" | A song is a spot. Offered: ghost taps are drawn on the road, small and faint, so that they are seen in a video and can be learned; From this section (1.171) to practice one place; later a line saved as its presses, a few kilobytes, that someone else can load and watch over the same song. |
| "Ghost notes are how to get different tricks on repetitive riffs" | So a repeated trick need not go to a rail by itself (point 5 below): the riff repeats, it pays less each time, and the player changes it. Told to her as making the automatic rail unnecessary; she has not said yes to dropping it. |
| "what about FAST repetitive riffs?" | On the same note the left thumb only holds, so it leans: to the other arrows without letting go, which switches the grind. Quick riffs that change notes leave no room, and are where speed is made. |
| "Let's try it" (00:37) | 1.180. |

**Where it stands**

1. **The riff spells the trick**: scoop, pop, flick. Pop: A, or down by itself (tail), or up by itself (nose: nollie). Flick: the side right after it, right a kickflip, left a heelflip. Scoop: the side right before the pop. The same side as the flick, the feet go one way: varial, and with the side twice (or three pops) tre or laser. The other side, the feet cross: hardflip or inward heelflip, 360 hardflip or 360 inward. (In the sandbox X A B, two different sides, is the varial. That book is not changed.)
2. **Ghost notes overrule it.** What is pressed between the notes of the chart counts as scoop, grind switch or ground trick.
3. **Speed** is what is saved and spent. Clean notes pump. Flat flips take a little, big ones more, grinds and slides bleed it. Air needs it: the more speed, the higher, the more time for a 360 or a grab. A miss takes it away.
4. **The hard ones are hard**: those that fold over on themselves (hardflip, inward, 360 hardflip, 360 inward) need the thumb to go to the other side and back, where a tre is the same side again. They pay more.
5. **No repeats**: a trick pays less each time, and goes to a rail when it comes again at once.
6. **Ramps** at new sections, the room for big air; grabs in several steps (pop, hold, let go) belong there.

On paper, everything open, 15 charts: 13 have nine or more different flips, Watch It Crash and bOne(r) all ten kinds. Weak: Santeria (the same flip twice in a row about 40 %, before rails) and Am I Evil by Diamond Head (61 % tre flips).

Not decided: no-comply and fastplant without a skater may not read (a pair of shoes was mentioned); whether the meter beside the road shows the speed; what the multiplier still does.

### 1.180 Lines: the riff spells the trick, ghost notes change it, speed pays for it (2 January 2027)

*"Let's try it"*, after the talk in 1.179. This is the first piece of it. **Not in it:** no-comply, fastplant, revert, powerslide, ramps, grabs, the 720, the curved rail, saving and sharing a line.

**New: `game/play/lines.js`** (the rules are written at its top).

- **Scoop, pop, flick.** Pop: A, or down alone (tail), or up alone (nose, a nollie, unless a down pops after it). Flick: the first side after it, right a kickflip, left a heelflip; two arrows at once are pop and flick in one. Scoop: the sides since the last trick, the last ones that are alike. Same side as the flick: varial, and twice tre or laser. The other side: hardflip or inward, and twice their 360s.
- **A side that flicked is used up**, so that A, right, A, right is two kickflips. That makes kickflip and heelflip the default (*"if kickflip and heeflip feel like default"*) and gives the rest to riffs with sides before the pop, and to ghost notes. It is narrower than what was counted on paper in 1.179: the Kreator verse by itself is kickflips and heelflips now, and not four kinds in a row.
- **Ghost notes:** a press that hits nothing and is let go before its arrow is needed. One that is still down when its note comes was only early, and is none. They are free, count as scoop or pop, and can be a whole trick by themselves where no note with a side is within .6 s. Shown on the road where they were pressed, small, in the color of their lane, also in the video. Not while watching a perfect run.
- **Leaning** on a held note: another arrow switches the grind for as long as it is down (up nosegrind, down 5-0; on up: right crooked, left overcrook). A held run of the same note is a rail now; until today it was flips (Double kickflip and so on), which are gone.
- **Speed**, 0 to 1, is **the orange needle** of the meter beside the road, which showed notes a minute. Hits give it (by their timing, and by the time since the last one, so that slow songs give as much as quick ones); rolling and grinding lose it slowly; a plain flip costs .03, a 180 .18, a 360 .34; a miss takes 60 % of it. Too little, and the same trick comes smaller. More speed, higher flips.
- **The judge:** a trick that was among the last eight pays 70 % of the time before, down to a quarter. Made with a ghost note, half as much again. The ones that fold over pay more: hardflip and inward 400, their 360s 700; varials 300, tre and laser 500, plain 200.
- An arrow that flicks nothing leans the board and has no name any more ("Carve"), nor has the pop. The notes still pay as before. The flip for every ten in a row (1.178) is out, and the multiplier no longer picks the trick; it multiplies.
- Bests begin anew (`manca-best4|`).

**Counted**, perfect runs without ghost notes, 100 s: Rapp Snitch Knishes 51 flips: varial kickflip 21, nollie 360 hardflip 10, tre flip 10, kickflip 9. Riot of Violence 125: kickflip 51, heelflip 26, hardflips 19 and eight other kinds. With ghost taps put in by script (`tools/test/ghosts.mjs`): Santeria 22 of 22 notes, Master of Puppets 35 of 35, Riot of Violence 42 of 42; leaning on the held notes of Riot of Violence, 27 switches, 22 of 22.

**Not checked:** by hand, her controller, a thumb that rolls over other arrows on its way (it can make a ghost note she did not mean), Firefox, how it looks in motion, whether speed comes and goes at a good pace.

### 1.181 The board jerked as it landed on purple; running the game from her own PC (2 January 2027)

**Her words, with a screen recording of Pre-Chorus 2 of Master of Puppets played by her (18 s, a perfect stretch at 4x):** "you can see where the bard jerks around the purple".

**What it was.** Her recording was stepped through frame by frame. After the nollie tre flip that lands on the single left arrow, the board came down leaning right and one frame later leaned left. Two causes, both in `deck.js`:
- the lean into a turn (`swing`, a sine of .38 s) was started by the note, also in the middle of a flip. While a flip is on it is not drawn, but its clock ran on, so when the flip ended it was there at once, half done;
- the lean from sliding sideways (`slide`) came straight from how far the board still had to go, and that distance jumps the moment a new arrow becomes the aim.

**What was done.**
- The lean starts when the board SETS OFF for the arrow (up to .16 s before the note) and not when the note is pressed. A flip, a fast run or a rail ends it. Nothing is waiting behind a flip any more.
- Where it is, how it leans, and the grind poses all go through one critically damped spring (`soft`), so each starts and stops softly. Same places, same times.
- `carve()` only writes the name now.
- Flips, their speed, the names, the score and the highway were not touched.

**Measured** over 168.5 to 190 s of the song at 60 frames a second, all 79 notes hit by script, without the flips themselves: biggest twist in one frame .62 rad (35 degrees) before, .24 after (that one is the grind changing sides in its hop); biggest roll .49 before, .08 after; sideways 182 before, 118 after. `DK.seen` holds these numbers for tests. Pictures of old and new at the same moments were compared. Not seen by me: full speed on a real screen.

**Running it locally.** Her words: "How to run Riff Rat locally?", then "that doesn't get around the issue aforementioned" (the issue: "I wish I could screen record firefox with gamebar"), then "i just wanna run the game locally". She was sent a file, `Play Riff Rat.bat` (not in the repo): it downloads the repo's zip into a folder beside it, serves it from http://localhost:8730 with PowerShell alone and opens it in a window of its own with Edge. It asks before it gets a newer version. Her recording above shows the game in such a window, so it works on her PC. Its songs and bests are kept apart from those of the live site.

**Stopped by her:** a video made by script, first of Evil Riff 1 ("can you get me a video of Evil Riff 1 Am I Evil Metallica so I can share it"), then "master of puppets pre-chorus 1 actually". She recorded her own instead. Not to be taken up again unless she asks.

### 1.182 Trying it: the left stick picks the lane, A plays it (2 January 2027)

**A TRIAL.** It stands beside the d-pad, which works as it did. Whether it stays is hers to say after playing it. This replaces the "do not bring it back" of 1.86, in her own words.

**Her words:** "So from what I feel, d-pad isn't the meta". Three ways were put to her (the face buttons as a second d-pad, the keyboard, d-pad only). She answered with her own: "hmm / Left stick chooses lane and A strums right". It was described back to her as the left hand picking the spot and the right thumb on A playing it, with two things that might have to change (the tips on the stick's click, ghost taps). Then: "hmm, can I try it before messing with changing the tips menu or anything". So ONLY the stick was added. The tips, their LS click, the menus and the pictures of the d-pad are untouched.

**How it differs from 1.86.** There the stick was a second d-pad and every note wanted a new push. Here the lane can be held:
- left, up, right, down, and a slant for two arrows (`stick`, `SLANT`, `STICK` in highway.js). It counts from half way out (`IN`) and lets go nearer the middle (`OUT`); it has to go a little over the line between two directions before it changes (`PAST`);
- a note with a white strip: A, with the stick on the lane. A row of one arrow is A, A, A. The judge already allowed that (a strum takes an arrow that is down);
- a note without a strip: sliding onto it is enough (`slid`). Being there early is as good if the stick came after the note before. A run that stays in one lane rings on as long as its notes are hit, for on a stick there is nothing to press again;
- blue bars: A, wherever the stick is;
- not in "Skate to it", where the stick rides.

**Checked** with a made-up controller whose stick takes time to travel (`tools/test/stick.mjs`): every note hit in Puppets (575, 100 s), Evil (312), Riot of Violence (458, also slower and later), Kreator (47), Santeria (149) and js.sng (355). **Not checked:** a real stick and a real thumb, nor her 8BitDo.

**Known and left:** pressing the stick in still hides or shows the tips, so it can happen by accident. Ghost taps with the stick are flicks toward a lane and back; the made-up stick made a few without meaning to (10 in 100 s of Puppets).

## 2. What the game is

Two long talks on 28 December: 13:21 to 14:39, and 14:49 to 17:27. **Nothing in this section is built.** She called it "a hard brain storm session, but we did actually get somewhere / I'd say we're 90%", and at 17:15: "anyway, i finally felt some excitement today".

### 2.1 Where it landed

This paragraph is Claude's summary. She has agreed to parts of it, not to the paragraph.

The game is **a way of moving**, closer to a dance or an instrument than to a sandbox. One body that is cat-like: loose until it commits, quiet when it lands. Skating is one part of that and driving is another. Getting better means making it look easier, not doing more.
It is good alone and better with someone. With someone it is a session, not a contest: you answer each other and keep it alive. There are no points. Around it is a plain, warm house where you can get lost in things.

### 2.2 Hers, from the second talk

In the order they came. These carry the most weight. "/" marks a line break in what she typed; spelling is hers.

| Her words | What it settles, or points at |
|---|---|
| "exploring houses: lost in diorama / skating: lost in skateboard / midi: lost in music room / racing. lost in RC car / the field: lost in the window / idk" | Five things to get lost in, each something that could be in a real house. The "idk" is hers too: exploring, not decided. |
| "what explains the house being in a field?" | Asked. Claude's answer: nothing has to; old farmhouses stand alone. She did not reply to it. |
| "is the mall accessed via tv or closet?" | Asked. TV was suggested, and everything she said afterwards builds on the TV. |
| "how do i avoid the backrroms/analog horror trope of finding a lost tape or being nostalgia bait" | A limit: no found tapes, no nostalgia bait. |
| "right click, remote pops up, and you can put in digits" | **The remote.** Right click brings it up; you type a channel number. |
| "ah, so it gives some control to look around then you fall into it" | **Falling in.** First you only look around, then you are in it. |
| "you turn the tv off and you're out" | **The way out.** |
| "it just controls the tv, you can flip stations as usual" | The remote is an ordinary TV remote and nothing more. This turned down Claude's idea about pressing power at home. |
| "i don't wanna be s&box or roblox, or Minecraft" | Not a platform where players make the worlds. |
| "hmm I liked Skate 3's setup" / "the creator and share features, but it's just straight up built in-game" | What she liked there. She then moved away from it, next rows. |
| "how do I set myself apart from that ideaa bit, it's very 7th gen" / "I just ant to get away from the park builder skate game trope" | No park builder. |
| "It's just the car version of the park builder trope" | No track builder either (toy track, Trackmania). |
| "that gets really messy / and even if we made it procedural then it feels like channels are minecraft seeds / there's a missing dimension" | No worn-in paths, no procedural places. |
| "if the game is about toys / then how do people have places for them / if having a park builder isn't the point, and we don't want a world were people build stuff in because then it gets flooded with low quality content" | The question behind the missing dimension. No player-made worlds, because of quality. |
| "I don't wanna be Drive Beyond Horizons" | Not a wander-and-make-your-own-fun driving game. |
| "I liked playing Skate 3's spots online / I just don't think I have the ability to curate that many skate spots" | Spots matter to her. Making a lot of them by hand is out. |
| "The problem with physics based games is the often rely on: / The environment shaping the entirity of gameplay / The thing you do, shaping the entirity of gameplay and things become a background" | The two failures to avoid. |
| "that's literally shaped by the entironment and the trick at the same time" | **What a spot is.** Place and trick at once, neither one the background. |
| "but I don't wanna be like thps / fuck this is hard" | She was worn out here. Claude had been piling on ideas. |
| "the problem with a lot of games is how the social aspect is either an afterthought or the whole purpose" / "how can my game be a sandbox but not a sandbox" | Other people should be neither an extra nor the entire point. |
| "Vib-ribbon" / "but what if people want to skate the same place with different songs?" | A reference she likes. |
| "my game has skating and is inspired by skate edits / and maybe it's the fact it needs to be more abstract" | Skate edits are an inspiration. (Not in the November notes by that name. The nearest is `VISION.md`: "like edits cut to a beat that isn't playing".) |
| "Arcade: defined by place / sim: defined by skill" / "DJ Hero / freestyle portions / Known places, same tracks / Then it's defined by who you are" | Known parts, and you are what is different. |
| "It's not defined by the skating, it's defined by where you go" / "The thing is defined by movement" / "it shouldn't be like descenders or other procedural games, it's like / a trick" | Close to it. She said it was "just on the tip of my brain". |
| "loopstations / if the problem is everyone's been everywhere and done everything, then what do they do" | A reference, and the question of why anyone goes back. |
| "skill ceiling / creativity / freedom of expression / improvisation / causation / correlation / performance / mood / creativity / challenge / style / steeze / making things look easy / But things feeling good when we take it easy / dancing / flow state" | **Her list of what the game is made of.** All of it is about how you do a thing, none of it is about places or content. Use it as the check for new ideas. |
| "maybe the problem is who deeply the world has used MUSIC to define everything" | Leans to no score. Same as November: "music video without the music". |
| "how can something feel like rhythm without music / Something feel difficult without killing flow / Yet feel stylish without becoming visually repetitive?" | The three design problems. |
| "I kind of want the skating to be kind of a cat-like movement / or skating is just one dimension to the dancing and expression" | **Cat-like. Skating is one part of it.** |
| "but then, what is the driving good for hmm / combos speed / tech" | See 2.4. |
| "my game is also based on poses and springs" | The method (few poses, springs between them) is already hers. |
| "how can my game give adrenaline / Maybe it should be punishing / But I hated Sessions" | Adrenaline yes; punishing controls no. |
| "if you keep doing the same things, they get better at countering them" (she quoted this from the maker of Overgrowth; not checked) / "NFS Most Wanted, but if the cops knew your route" | Something that learns what you always do, so you have to try something new. |
| "What forces someone to commit?" | See 2.5. |
| "it's either level restarts or rogue-like / idk, but this is all stuff done a million times" | Neither one excites her. |
| "martial arts / skating / cat-like / reflexes / not defined by the track or obstacle, but the objective / but my game has no objective / but I don't want it based on points" | **No points.** |
| "I think what I learnt is there will always be new ideas, we simply cannot predict them" | Her conclusion. It corrected Claude, who had just said there might not be a new idea left. |
| "so it's like "this could have been prevented" russian roulette where you're punished for failing the other person / i... kinda like it" | The stake is letting the other person down. |
| "showing off, but it's high stakes, and it's mutually voluntary" | **What capoeira and skating share, in her words.** The line she got excited at. |
| "if Skate 3 spot battles are fencing / and a game of SKATE is a mix" | Which leaves a third kind, nearest to capoeira. |
| "what matters is: / the physics / the controls / and the feedback (not feelwise but good vs bad) / and the response" | **Her four parts.** |
| "should my game be defined by an opponent system? / I think capoeira also has that feel of not wanting to be overly repetitive / but it still has its importance" | Asked. Suggested answer in 2.5. |

### 2.3 Hers, from the first talk

Exact words, in the order they came.

| Her words | What it settles |
|---|---|
| "how you're normal size in the house and you control an "action figure" to access that world / In there you find there's other "portals" not just within your home" | You stay in the house. Something smaller goes in. |
| "I wanted something refreshing that made people feel like they got a break, not sucked into a whole other world" | It is a toy and a break. |
| "It's more like attaching a camera to a toy, and the scaling pulls you out of that "reality" and the home is just any usual explorable space you'd find from an architect" | The home is plain and real. |
| "something something, non-euclidian, something something, shadow people / And being out of phase with their reality" | Shadow people stay. Her own rule from Ironclad. |
| "how could the player access their world not just through toys, though I love the idea of collecting figurines" | Toys are one way in, not the only one. Figurines are loved. |
| "shadow people are our size is the issue" | Shadow people are human size. The player must not be a giant to them. |
| "Exploring the world, only able to make out details with things that emit wavelengths or are static (standstill)" | How the other side is seen. |
| "We need to go deeper, and when I said I was creeped out, that's good" | Creepy is welcome. |
| "it would be cliche to just put his work into a game for fun, so we'll develop my own, and leave his inspiration at that. An OS developed by one person." | No TempleOS in the game. If there is a computer, its system is her own invention. Do not tie its maker to Terry Davis or to illness. |
| "Look at the black countertops, light wood. It looks like a chemistry lab." | The kitchen can pass for a lab. |
| "this may be getting too sci-fi" | No megastructures, physics lessons or machines that explain things. |
| "idek if I want it to be a robot in the anthropomorphic sense / My aesthetic in ironclad was like a paper character, datamoshing, etc" | No robot. Paper character, datamoshing. |
| "it would sound too childish if they were just playing with a diorama" | It needs a grown-up reason. |
| "right now it's like toy story but that's like the kid's version" / a lucid dream is "the teen's version" / Stranger Things is "the fantasy version, the middle school version" / Nightmare Before Christmas and Monsters Inc are "the parallel universe version" / "But the adult version is what" | The question everything after this answers. |
| "that's the horrror adult version / I'm more of a tribal kind of person / I'd wear a tail and dance around a fire rather than fear that there's another version of me out to get me" | No evil double, no being hunted. Fire, rhythm, dancing. |
| "Spirits, ghosts, that's too fictional though / But gods are too religious / the adult version is getting lost in something / Looking at it too long" | The heart of it. |
| "not "out there" / it's within me" | The other side is not another dimension. |
| "how does something "within" tie into all of this without being something like telekinesis" | No mind powers. |
| "so, the adult way is everything is an analogy" | See "The test" below. |

### 2.4 Driving

> "I also wonder if the "dodge" part of the capoera is where the feel of the driving comes from / The swerve, the countersteer, etc"

Hers, and new. Claude agrees; the reasoning is Claude's. In capoeira a dodge is not stopping: you get out of the way and the same weight carries you into the next move. A swerve does that. A slide is weight that has swung out, and the countersteer is catching it before it goes too far. So the car is the same body as the skater, only heavy: it starts early
and rides it out. A good dodge leaves you with speed and ready for the next one; a bad one leaves you stopped. That is the same good-or-bad test as in 2.5.

What it could mean for `game/vehicle/cars.js`, to check with her: how it feels to go from one slide into the next matters more than top speed, and catching a slide should be a skill the player feels, not something the game does for them.

### 2.5 Suggested by Claude in the second talk, not decided

She did not object to these, and some she built on. None is a decision.

* **One base movement that everything comes out of and goes back into**, like the ginga, the sway in capoeira that never stops. In skating: push, roll, crouch. If that feels good for no reason, the tricks do not have to carry the game.
* **Good or bad without points: could you keep going?** Look at what is left after a move: speed, balance, how soon you can move again. Physics has already judged it.
* **Her four parts, lined up:** controls are what you meant; physics is what happened; feedback is what you have left; response is what the other person can do with it.
* **Three ways to play together:** a spot battle is fencing (beat them), SKATE is the mix (answer them, but stump them), and **a session** is the third (keep it alive). You answer and do not copy, and you want them to land it.
* **Partner, not opponent.** Good alone, better with someone.
* **Commitment:** backing out before the edge is free. After it, being all in is the safest place to be. Hesitating is what hurts.
* **Mistakes make it uglier, not over.** A wobble, a hand down, lost speed. Big falls stay big, but you are up in a second where you fell.
* **The better you are, the less you do.** One trick, late and relaxed.
* **Rhythm comes from moving:** wheels, cracks, landings. **Sound drops out in the air.** No score. The music room is the one place with music, because there you play it.
* **What you can lose is how deep you have fallen in.** A slam snaps you out and the picture is flat again for a second.
* **Your own habit is what knows your route:** your repeated lines play back in your usual spot, only when you go hard. Careful: she does not want an evil double (2.3).
* **A line across places:** pop in one place, land in another, like a cut in a skate edit. She was asked if that was it and did not say.
* **Movement as a loopstation:** your passes repeat and stack up around you. She did not say.

**Borrowing from capoeira:** it was brought in as a comparison. It is a living Afro-Brazilian tradition with a heavy history. Learn from how it works; do not put it in as decoration.

### 2.5b Added at 17:34

She pasted a list, "The Martial Arts & Movement Spectrum", in five steps from pure expression to pure sport: Capoeira Angola; Wushu forms, Krabi-Krabong and Muay Boran; point karate, taekwondo and Capoeira Contemporanea; Muay Thai and Wing Chun's Chi Sao (sticky hands); Olympic fencing and kendo. The list is not her writing and was not checked. Then, in her words:

> "unless if capoeira wasn't about the body / Defining a new game would mean to make it less human idk"

An open thought, not a decision. Claude's suggestion: keep a body, because ease can only be seen in one (shoulders, arms, how a landing is taken), but it does not have to be a human one. Cat-like already points that way, and so does her paper character. Of the list, Chi Sao looked nearest to a session: two people in contact, reading each other, cooperative, no score.

### 2.6 Turned down in the second talk, and why

| Idea (Claude's, unless noted) | Her answer |
|---|---|
| The mall as an old tape | The analog horror and nostalgia trope she wants to avoid |
| Players building stations | "i don't wanna be s&box or roblox, or Minecraft" |
| A backyard park built from ramps, or from junk in the house | "I just ant to get away from the park builder skate game trope" |
| Toy race track through the house (after she said "Trackmania") | "It's just the car version of the park builder trope" |
| Paths worn into the grass by driving | "nah, that gets really messy" |
| Time as the missing dimension (channels go on without you) | "hmm, no lol" |
| Any toy in any place, as a grid | "I don't wanna be Drive Beyond Horizons" |
| Pressing power at home does nothing, as a creepy touch | "it just controls the tv" |
| Trading lines at a spot, as the reason spots were fun | "nah, that's literally shaped by the entironment and the trick at the same time" |
| Spots that nobody placed, found in true-to-life places | "but I don't wanna be like thps" |

### 2.7 The thread from Ironclad

She asked: "Take everything we just talked about and see what I was doing in ironclad and see exactly how one thought leads to another". The word that joins it all is **attention**. This is Claude's reading of her notes. She answered it with the line about analogy, and has not
disagreed with any step.

1. **Paper world:** what is near her and where she looks turns real, the rest stays paper. Looking makes things real.
2. **Camcorder and datamosh:** tape keeps what was looked at and smears the rest.
3. **Shadow people:** "People's regard is what makes you a shadow" (`THE_GAME.md`). Not spirits: people whose attention does not reach you, and yours does not quite reach them.
4. **Corners:** where the way through is thin. The places everybody looks past.
5. **Toys (new):** the same thing turned round. Attention so close to one small thing that you fall in. `PAPER.md` already called the world "a paper diorama you could touch".
6. **Within (new):** nothing in the world changes. How you see it does.

**What Ironclad lacked and this has: a way home.** There, you woke in someone else's life and tried to get out. Here you start somewhere warm, go in because you want to, and can always come back.

### 2.8 The test for any new idea

Everything has to work twice, and the game never says the second part out loud.

| | What it is | What it might be |
|---|---|---|
| The toy car | fun to drive | losing yourself in something you love |
| The shadow person | somebody in the hall | someone you can't quite reach |
| The smearing | an old tape | not quite being here |
| The corner | a way through | the thing everybody looks past |
| The lamp at home | a lamp | someone's waiting up, even if it's you |

The left column must be good by itself. If the car isn't fun, no meaning saves it. Also ask: could it be in a real house?

### 2.9 From the first talk

**Suggested by Claude then, not decided**

* **One action:** stay with something and it opens. Look away or move, and you are back.
* **The other side develops when you stand still** and smears while you move, using the datamosh already in the game. May make people queasy: try it for a minute before building on it.
* **Two households in one house:** you leave a lamp on, the next night a different one is on. Nobody is explained.
* **Shadow people get a little clearer** if you stay with one.
* **A fire and a beat** you can hear from anywhere in there, as the way back.
* **One game with different moods**, not two. A split into a calm game and a creepy one was floated before "attention" joined them.
* **The mall:** no in-between and no road to it. Once found through a toy, the front door can open onto it.

**Dropped then**

A robot with a camera. Coils, nodes, wavelengths as an explanation. Megastructures inside a gap. BARN as the computer's name. The house as a darkroom, and the figure as a photograph. Anyone hunting the player.

**What was in the 12:45 handover about direction**

**The oldest layer, kept for its exact words. Sections 2.2 to 2.8 moved past it: where they differ, they win.**

This is a direction she loved at 13:36, not an order to start. Her words, in order:

> "Ah, because I had the idea that somehow the skybox and world and city would be within the house / So actually to go home, you scale up and it becomes a diorama, but then you want to go "outside" but really you become toy size"

> "Hmm, and within that would you could access other places that would have a diorama, like a mall and then you'd get to race around the mall in RC size"

> "What I mean is how you're normal size in the house and you control an "action figure" to access that world / In there you find there's other "portals" not just within your home, or do you want to combine our ideas"

> "hmm, but this calls for a much smaller scalehmm, what if someone wanted to explore the mall at full size? like they know it's there via toy size / Does that mean that it could be seeked out in the real world? The house functions as a toy hub that can teleport anywhere it wants to make up for the distances? Or is it like, maybe there is no "in-between" in the real world / Maybe it's just somewhere you can go but idk"

> "I love it, it's like an RC game / And also the plans I had for Ironclad not really being a game at all, but a toy even makes more sense. I wanted something refreshing that made people feel like they got a break, not sucked into a whole other world / It's more like attaching a camera to a toy, and the scaling pulls you out of that "reality" and the home is just any usual explorable space you'd find from an architect"

**What is hers and settled:** you are normal size in the house and stay there; you control an action figure (or a car) that goes into the worlds; there are portals in the house and more inside the worlds; it is a toy, not a game;
it should feel like a break; it is a camera on a toy; the home is an ordinary space you can explore.

**Suggested to her by Claude, not agreed one by one** ("I love it" was about the whole, above all the part that gave her earlier ideas a home):
* You can always control something smaller: you, a figure, and in the mall that figure's RC car. No more than two layers. One button always goes one step back.
* Figures that move differently (skater, driver, pilot) and are dressed at a desk; the house fills with places and figures found, which gives the interior designer a purpose. Keep it light, never a chore.
* A figure stays where you let go of it.
* Each world is its own place at its own size, swapped in at the portal, so the model in the house can be any scale and only one place is loaded in full.

**Open, hers to decide:** whether the mall can be visited at full size and how. Claude's suggestion: there is no in-between. Once a toy has found a place, the house's front door can open onto it.

**What already exists for this:** the desk-toy car (`BODY.list`, `stood` in `cars.js`) is the same idea with a car: you stand still, take control, and let go. The looks on V (Film, DV, VHS, Analog) could be the toy's camera picture, with the house seen plain.

**Smallest test:** one figure on the floor of one room, a few boxes and a road, and one portal in there that leads somewhere else. It does not jump the queue in section 1 unless she says so.

### 2.10 Still open

* The base movement: does it feel good in the hands? Talking cannot settle this. **Smallest test: flat ground, one push, one ollie.** If that holds up for ten minutes, the rest can go around it. It can be tried in the house now (section 3).
* How a session works when nobody else is there, and how a second person takes part. There is no server. A turn, or a short recording of someone's inputs, is small enough to send as a link (suggestion).
* Whether the paper figure is you or someone you send.
* How the house, the TV and the movement belong together. They came from two different talks.

---

## 3. The skateboard as a desk toy

### 3.1 Asked for

| Her words | What was done |
|---|---|
| "I'd be down to add the skateboard back as a tabletop toy" (17:27) | A skater on a fingerboard, 1/8 of real size, about 20 cm tall. |
| "and I think there should be a skater?" (17:34) | Yes. It is `assets/models/rider.glb`, the figure from the skate page, whose feet follow the trick book. A stand-in: how it looks is open. |
| "also there's code in Ironclad to make ethe edges" (17:34), then "Ironclad um, the grind code basically turned any edge into a spline / it was when I was messing with the rethwed rewrite" (17:40) | **Nothing was taken from it and her Ironclad folder was not opened**, because of her rule that nothing from THPS or THAW goes in this game. "Any edge becomes a line you can grind" is a general idea, and our own `tools/house-edges.py` already finds the house's edges. |
| "Chi Sao is very compatible with the board moves I think, or at least the controls" (17:40) | Noted, not built. One reading, Claude's: the triggers are already two feet you balance against each other (manuals), so feeling where weight is going is in the controls now. |
| "I think it'd be good to start step 1" (17:40) | Step 1 is on the site. |

### 3.2 How it plays

* **C** opens the list, **Skateboard** is at the top. In full size it goes where you look, if that is flat (a worktop, the floor), up to 3 m away; otherwise on the floor ahead of you. You take control straight away.
* Keys: W rolls, S brakes, A D lean, Space (or K) is A, J is X, L is B, I is Y. R puts it back where it was set down. Enter or F lets go; Enter near it takes it again.
* Controller: as on the skate page with the d-pad layout: left stick rolls and leans, right stick spins, d-pad does the tricks, triggers are the feet. Y or X lets go.
* At toy size (18 cm) the board is your own size. Letting go leaves you beside it if you rolled off.
* You hear the wheels, louder and higher with speed, and **nothing in the air**, then the landing. That is Claude's suggestion from 2.5, put in so she can judge it.
* A worktop's edge is a real drop: roll off the island and you land on the floor.

### 3.3 How it is made

* `game/physics/board.js` (board, skater, controls read-out), `game/physics/controls.js` (the trick book, all rights reserved) and `game/physics/ride.js` (riding, landing, pose) are shared by the skate page and the house. `board.js` and `ride.js` were cut out of `game/vehicle/index.html` without changing what they do.
* `game/player/skate.js` loads all three as text and wraps them in one function, with `HOST` standing in for the page: ground from `BODY_WORLD.floor`, walls from `HOUSE_COLL.solid`, and no ramp, bike, park or walking.
* It runs at real size in a world 1/K as big, like the cars. The group is set to real size while it is worked out and shrunk again for the picture, because the skater's bones are aimed in world space.
* `RIDING()` in the game page means "in a car or on the skateboard". Use it instead of `CARS.on` for anything that should stop while she is in control of a toy.
* Saved settings are shared with the skate page (`skate.*` in the browser), so sliders she has moved there apply here.

### 3.4 Checked

* `tools/test/skate.mjs`: set down on the hall floor and on the kitchen island, push, ollie, kickflip, into a wall for 5 seconds without going through, off the island onto the floor. About 0.2 ms a frame.
* `tools/test/skate-page.mjs`: the skate page after the split (push and ollie); the desk skateboard through the real C menu and keys at toy size; letting go and taking it again; getting into a car afterwards.
* Looked at: standing, mid-pop, on the island, on the floor.

### 3.5 Not checked, not done

* **How it feels.** Nobody has. It was tested by numbers and pictures on a machine that draws too slowly to play.
* A real controller, the sound, night, outdoors on grass.
* **Phone:** it can be set down from the menu but not ridden. No on-screen controls were added, as she wants none; it needs a gesture.
* No grinding yet, so the triggers' grind tricks do nothing. Other toys and cars are not solid to it.

### 3.6 Step 2, grinding

`tools/house-edges.py` has only been run around the fireplace room (14,156 lines). Run it on the whole house, join pieces on the same line, keep the long and fairly level ones with room above them and air on one side, and hand them over as `LINES` (each with `a`, `b`, and `obs`, the direction into the furniture). `tryLock` and `grindMagnet` in the shared files then work as they are. Not tried.

---

## 4. The state of the game

### 4.1 Fixed before 12:45

"Fixed" means built, tested here and on the site. She has confirmed only the ones marked so.

| Her words | What was done |
|---|---|
| "Also when I click the game window it doesn't take control of my cursor anymore" | Clicks ask for the cursor up to ten times, one request at a time. **She confirmed: "Cursor works".** |
| "Also the LOD is backward? the siding has more detail from afar than up close" | The shadow line under each siding board is the same at every distance. |
| "I want no shimmering when I look at the house from the outside from afar" | **Partly.** The drawn patterns (shingles, siding, fence, deck, brick) are calm. Thin shapes: see 4.2.4 and 4.2.5. |
| "image shows where there's clipping and also dark spots on the porch rails" | Planks under the eaves squared up; porch rails take the even light around them. |
| "make every reflection and lighting effect througout the house have no pop-in" | About 40 reflection probes, always loaded, blended and faded. A frame-by-frame walk showed no jumps. |
| "wipe the name from github history" | Done with her yes. Old commits can still be opened by their exact link; only GitHub Support can clear those. |
| "can you make the cars to scale and spawnable in house" | Done, see the next two rows. |
| "the cars spawn outside and are not to scale" | Her browser most likely paired the new game with an old saved `cars.js`. All modules are now asked for with the page's own version (`FRESH`). **Any new module must be loaded the same way.** Also: spawning in mid-jump or on the stairs no longer says "No room". |
| "yes, port movement, the first person camera, and parkour with our own numbers" / "as well as the vehicle camera" | `game/player/move.js`, `game/player/eyes.js`, `camera()` in `game/vehicle/cars.js`. All numbers are ours. |
| "Can we make toy (18cm) the largest RC", then "but I wanted the smaller sizes too...", then "maybe we can have just 2 toy sizes / 1:10 and desk toy / Full size human, car / 1:10 toy, car / Full size human, desktop toy" | Three ways to play, switched with Z or in Settings: full size; Toy 1:10 (18 cm, where a game starts); full size with a desk-toy car. 1:24 for the desk toy was chosen for her (`1/24` in `BODY.list`). |
| "I was wondering which car was closest to the Charger in speed stats" | Answered from the set figures, not timed: Police cruiser (127 mph, 1,650 kg, 500 Nm with boost) against Ironclad's Charger (171 mph, 1,100 kg, about 675 Nm). A car file she loads herself gets 146 mph, 1,450 kg, about 610 Nm. |

### 4.2 Fixed in the afternoon

Asked for with: "Read docs/2026-12-28-handover.md in SYLENT99/sylent99.github.io and carry on from there." Files: `game/world/index.html`, `tools/house-seams.py`, `assets/models/victorian_seams.bin.gz`, `tools/test/`.

#### 4.2.1 "the car inside the house gets pretty laggy lol": on the site
* The branch `wip/window-lag` is finished and merged. Outdoor things are tested against each window's own view, drawn after the walls, and can only paint inside the box the windows fill (`FENCE`).
* Measured with `ab3.mjs`, software renderer, drawing time for one picture, car at toy size:

| View | Before | After |
|---|---|---|
| Hall, car | 2,567 | 613 |
| Front room, car | not measured, the test's time ran out | 2,433 |
| Fireplace room, car | not measured, same reason | 179 |

* These compare old against new. **They are not frame rates, and nothing was measured on her PC.** The front room is still the heaviest of the three, because its windows fill half the picture.
* `N=14 node pc.mjs`: 13 of 14 random views identical with culling on and off, one differed by 1 pixel. `?noportal` still turns culling off.

#### 4.2.2 "the extra lines in the doors": on the site
* Cause: `tidy()` in `tools/house-seams.py` joined a groove to the next one along the same line over gaps up to 20 cm if the wood between was level. It was meant for wall posts. On a door it ran every groove on across the post and rail between the panels, which made a grid.
* Now (`leaf=True`) each door panel keeps its own outline. The innermost outline had only its two sides, because its top and bottom counted as scraps; they are kept. Short upright scraps at a leaf's hinge side are dropped.
* All 35 door parts were rebuilt. The 9,607 lines on the walls and trim are the same as before, number for number.
* Looked at up close: front door, balcony door, back glass doors, games room closets, coat closet, master bedroom. The other doors were rebuilt by the same rule but not looked at one by one.
* The file is asked for with `?v=2`, so an old saved copy is not used. Raise that number when the file changes again.

#### 4.2.3 On-screen buttons: on the site
* The Jump and Duck screen buttons are gone, because she wants no on-screen touch controls. **There is now no way to jump or duck by touch** until she picks a gesture.

#### 4.2.4 "like that new anti aliasing method": on the site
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

#### 4.2.5 "I want no shimmering when I look at the house from the outside from afar": a cause found on the way, on the site
* Short white dashes were scattered over the siding. With 4x MSAA, a pixel on the edge of a board could read its position, facing and light from just outside the board. Those values are now `centroid`, so they are read inside it. Doing it for the light sheet position alone did not help; position and facing were what mattered.
* Bright pixels counted in three zoomed views: 412 to 313, 35 to 4, 17 to 2. Most of what is left in the first view is window trim and the balcony corner, not dashes.
* Left alone: slivers of sun on the board ends beside the balcony, and on the edge of the post there. They look like real sunlight.

#### 4.2.6 "Can we make it so the game loads near instantly like it used to?" (28 December, 18:23): faster, but NOT solved: she still gets about 20 s every time (1.1)
* **The first answer was wrong and is taken out.** It made the home page load the game early, hidden behind the title. Her words, 18:34: "That is NOT what I asked for. / That's not changing load speed, that changes WHEN it loads, and I never wanted it to load when you open the site / Think about it / Anytime someone goes to the site it downloads a whole ass game". **Rule: opening the site never downloads the game. Only New Game does** (`tools/test/hub.mjs` checks it). Opening the site is 0.8 MB.
* **Measured on her PC** (RX 580, built-in browser of the Claude app, the game page alone, files already in the browser's cache), page opened to first picture: see the table at the end of this section.
* **Small files one after another:** pad, cars, move, eyes, skate and physics files each waited for the last, half a second each. All are asked for at once at the start (`EARLY`), about 4 s less. A new file needed while loading belongs in that list.
* **Every shader was made twice:** the warm-up made 45 and 44 were never drawn with, because it made them for the screen (sRGB) and without the world's one light; three.js then made them again. 87 shaders are now 45. `tools/test/shaders.mjs` shows any made for nothing.
* **358 pauses:** `_yield()` always waited, 4 to 15 ms each on her PC. It only pauses now if the page has been busy for 30 ms.
* **Reflection spots:** ten seconds of maths on the test machine at every load, now kept in `assets/models/victorian_probes.bin.gz` (4 KB, `tools/test/probe-map.mjs`). If the house or the spots change, the game notices, warns in the console and works it out itself.
* **`creases()`** did work for an old varnish effect nobody reads any more. Rewritten: 1.9 s to 0.27 s on the test machine, all 5.8 million numbers identical.
* **Smaller:** the house model travels packed, 14.0 MB to 4.3 MB, nothing lost. All downloads: 53.7 to 43 MB. After changing `victorian.glb` or `fixtures.glb` run `tools/pack.py` and raise the `?v=` in `glbPacked` (and in the `EARLY` list), or the old model stays on the site. The 12 MB loading music no longer downloads in full up front.
* **What is left:** the download itself on a first visit, about 40 MB. One reload after a push fetched 35 MB again and another fetched almost nothing; why is not known. `performance.getEntriesByType('mark')` in the console says where a load spends its time.

| Her PC, files already cached | Page to first picture |
|---|---|
| Before this evening's real fixes | about 21 s (worked out: the first picture itself was not timed in that run) |
| Small files all at once | 17.5 s |
| Shaders once, no empty pauses | 10.6 s |
| Grain step rewritten | 8.7 s, then 9.0 s |

One run that downloaded 35 MB took 21.9 s, 11 s of it downloading. Where the last 9 s go: files 1 to 2, trees 1.1, house 1.8, shaders 0.7, first picture 2, the rest small pieces. Next candidates: the first picture (light sheets and shadows are uploaded and drawn in it), then the house. **Not timed: her usual browser, her phone.**

### 4.3 Not fixed

* **Seen, not fixed, and older than today:** some thin window bars glow orange from indoors, and turn dark part of the way down. The live version from before the rail change shows the same. Probably the light sheet lesson again: pieces thinner than a dot. There is also a thin orange outline around some lower sashes from outside.

**The wood panels, "And we'd rebuild the panels..."**
Rebuild as clean geometry, fireplace room first: same layout and measurements, real grooves, on the room's light sheet with all four blended dots written (the lesson under section 12 of the 27 December notes). Put it in her Blender scene to look at.

**Smaller things**
* You walk through trees and parked cars.
* Doors can't be opened from inside a car.
* The sun's compass direction does not match every sky photo (undecided).
* A thin line of hall light shows under a shut door; the upstairs bathrooms' wall panels are still blonde.
* Her Blender addon is out of date (2.2, newest 2.11). She has not been told.

**Bigger builds**
* Backyard skatepark and race track.
* Interior designer, furniture, then the final light bake. Fixtures and furniture in reflections and their own soft shadows wait for it ("good to leave those tasks for when we build the designer").
  Note after the design talk: she wants away from park builders. A skatepark she places by hand in the yard is still on her list; a builder for players is not.

**Later**
* Her own muscle car, a ground-up project.
* The Cruiser's body lines: she is to mark the wrong ones.
* Where the Victorian house model came from, before release.

### 4.4 Not confirmed

* Whether the house feels smoother on her PC (P shows the frame rate), and whether the shimmer is better to her eye.
* Not tried: a phone, night, the lower graphics levels.

From before 12:45:
Built and tested here, but nobody has seen it on her PC, phone or controller, or a check was cut short.
* **How movement feels.** Numbers in `MOVE` and `RUNS` (`move.js`), `EYES` (`eyes.js`), `ROPE` (`cars.js`) are first guesses. Ask: too floaty, too fast, too much shake? "Camera motion" in Settings is full, gentle or off.
* **Frame rate on a real card.** P shows it. Wanted: the hall, and the yard.
* **Controller:** A is now jump, B duck, LB run (A used to be run). Not tried on a real one.
* **Desk toy:** driving off a worktop's edge, changing size while driving, on the lawn (the grass is taller than the car).
* **Toy cars** on stairs and over door sills.
* **Window culling already on the site:** 6 random views compared before, 14 with the branch's version. If something is ever missing through a window, `?noportal` turns it off.
* The cars-outside fix was worked out from the code, not seen on her PC. She has since driven a car in the house.

---

## 5. How she wants the work done

* Push to `main` as soon as a change works, without asking. She only sees the live site.
* Say what is about to run and roughly how long, before long steps. Discuss jobs that would take very long instead of starting them.
* Short, calm replies; long, detailed notes with her exact words.
* She loves the "unreal" look: vivid reflections, light, shadows. Keep it.
* All work stays inside the 1-acre plot until it is up to spec.
* Nothing from Need for Speed: Nitro, THPS, THAW, Skate or other games, code or numbers. **No sizes measured off a real maker's product** (Razor's boards or anyone's; Beatrice, 29 Dec): shapes in general are fine, the numbers are our own. The private kitbashed car is never committed. Her hometown's name never goes in the repo.
* Her Ironclad folder is read only. No chat should push from a clone or backup made before the evening of 27 December: it carries the old history.
* She was told on 28 December that jumping and ducking by touch are gone until she picks a gesture.

**In design talks**
* She thinks out loud, in fragments, and changes direction fast. Follow; don't pile on. In this talk Claude added explanations faster than she could want them, and most had to be thrown out.
* Check her Ironclad design notes before inventing. The answer is often already there.
* Say plainly what is hers and what is a suggestion.
* On the same day it happened again in the second talk: a new idea every couple of minutes, until she wrote "fuck this is hard". What worked was asking one question, using her own words back, and giving a comparison (capoeira) and leaving it alone.
* When she says no, the reason is usually a pattern. Look for what the last few refusals share before offering another idea.

---

## 6. Technical notes that are easy to trip over

* The game is one large module, three.js r128, shaders written by hand. The house shader is at its 16-texture limit.
* `BODY.k` is the player's size, `BODY.c` the cars'. Car physics runs at real size in a world 1/K as big.
* A new depth-reading effect needs `cam.near` through its `npc`, because `near` changes when you drive a desk toy.
* Light bake: never run `prep` casually. After a full bake: `join`, `trim`, `riser`, `rails`, `kicks`. `trim` must start from untouched layers: they are on the branch `bake/untouched-light-layers`.
* Test scripts: `tools/test/`, with a README. Nothing outside the repo survives into the next chat.
* Thin bars: `WIRE` in `game/world/index.html`. Straight pieces under about 6 cm are drawn after the panes, or before them when you are indoors.
* House shader inputs are `centroid`. Keep that for any new one that carries position, facing or light.
* `victorian_seams.bin.gz` is asked for with `?v=2`. Raise the number when the file changes.
