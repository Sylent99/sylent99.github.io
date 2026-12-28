# Skate practice page (2026-12-10, late afternoon)

**28 December 2026:** the page now lives at `game/vehicle/index.html`. Its board, skater and riding code moved to `game/physics/board.js` and `ride.js`, shared with the desk-toy skateboard in the house. See section 3 of `docs/ROADMAP.md`.

**STATUS:** pushed. New page `skate/index.html` (it replaces the "Anarchy: Skate — coming soon" placeholder), linked from the home page hero as a "Skate practice" button next to "Architect". The Manca game itself is unchanged by this card. Everything in it is original. Nothing comes from THPS, Skate, THAW or Ironclad's `skate_sim`: no code, numbers or names of engine parts. The trick book is Beatrice's own control scheme (from her design notes, the table in Ironclad's `ironclad_controls`); its physics numbers are new and tuned by feel.

## Requests, word for word, and what was done

| Beatrice's words | What was done |
|---|---|
| "Let's make a skateboard demo with a floating skateboard and stuff" / "and yes, it's like I want to test inputs and animations without being attached to a world / like the practice mode from trials fusion" | A practice space with no world. It has a dark endless grid floor (1 m lines, brighter 10 m lines, fog), a floating board hovering at `hover` m with a slight bob, and a soft shadow under it so height reads. There's a chase camera: drag to orbit (grab-style), scroll to zoom, and the right stick tilts the view when not grabbing. There's an input display like a practice mode: A/B/X/Y light up, LT/RT bars, both sticks. The trick name shows big with its button chain under it, plus a history list (top right) and a HUD with speed, air time, controller/keyboard, stance and the chain in progress. |
| "Yeah so imagine every skateboarding game has a car feeling board / That's not what we want / But we still want momentum / though it should feel airy" | Movement model, written from scratch: stick up pushes up to `push` m/s (6.5); above that only momentum. Stick back slows. Rolling loss is small (`coast` 0.18 m/s² + a little air drag). Steering **carves the heading**, and the travel direction only swings toward the nose at `grip` (2.4/s), keeping its speed. So the board drifts and slides like it's on air instead of gripping like a car. Rolling backwards stays backwards. In the air the stick turns the board slowly (60 %). Gravity is low (`grav` 5.2 m/s², real is 9.8) with extra float near the top (`hang`: gravity × 0.67 while vertical speed is under 1.1 m/s). The board leans into carves. All of these are sliders in the Tune panel. |
| "Um, I'd like to redefine the skateboard movement and on foot movement" | Skate movement: above. On-foot movement in Manca: see `2026-12-10-controls-and-perf.md` (hold-to-cruise, Shift ×8). She hasn't said yet how she wants on-foot movement redefined beyond that. |
| (earlier) "I did design my own control scheme which I did want to keep (the skateboard tricks were mirrored though so that needs patched.)" | Her trick book on A/B/X/Y. See the table below. The chain logic: each face press adds a token, and when no longer chain starts with what's there, it resolves at once. Otherwise it waits `seq` (0.18 s) for the next press. If X or B is still held when A comes and was held ≥ `hold` (0.17 s), it becomes the 360 version (`Xh`/`Bh`). While a lone first X/B is still held, the window doesn't run out. B or X alone does nothing. **Mirrored tricks:** the Tune panel has Goofy (mirrors everything), "Mirror all tricks", and a per-trick **flip** and **spin** direction toggle (saved in `localStorage`), so she can fix any trick that turns the wrong way and tell us which. Base convention: kickflip = +roll about the board's nose axis, heelflip = −roll; backside shove = +yaw, frontside = −yaw. Still unconfirmed which way is right. |

## Trick book (as built)

| Buttons | Trick | Board motion |
|---|---|---|
| A | Ollie | pop |
| A A | Big ollie | pop ×1.35 |
| A B / A X | Kickflip / Heelflip | roll +360 / −360 |
| X A / B A | Shove-it / Frontside shove-it | yaw +180 / −180 |
| B B | No-comply | pop ×0.75, little side roll |
| X X | Fastplant | pop ×0.85, nose-up tilt |
| X A B / X A X | Varial kickflip / Inward heelflip | yaw +180 with roll +360 / −360 |
| B A X / B A B | Varial heelflip / Hardflip | yaw −180 with roll −360 / +360 |
| X held, A | 360 shove-it | yaw +360 |
| B held, A | Frontside 360 shove-it | yaw −360 |
| X held, A, B / X held, A, X | Tre flip / 360 inward heelflip | yaw +360 with roll +360 / −360 |
| B held, A, X / B held, A, B | Laser flip / 360 hardflip | yaw −360 with roll −360 / +360 |
| Y / Y Y | Crack nollie / Nollie | pop ×0.6 / pop, nose snaps down |
| RT held in the air (+ right stick left / right) | Indy / Tuck knee / Melon | name + small board tilt (no rider yet) |
| LT just before or within 0.3 s after landing | Revert | board turns 180 over 0.35 s |

Flips and spins run over `flipT` (0.42 s) with ease-in-out. Landing before that shows "sketchy". After a 180 spin the board rolls on backwards (fakie).

## Controls
Controller (standard mapping: A 0, B 1, X 2, Y 3, LT 6, RT 7, sticks 0–3) or keys: W push · S slow · A/D carve · K = A (also Space) · L = B · J = X · I = Y · H = RT grab (with ←/→ for tuck knee / melon) · G = LT revert. Quick key taps are latched until a sim step has seen them, so no tap is missed at any frame rate. The sim runs at a fixed 120 Hz.

## Checks
- `node --check` on the script: clean.
- Ran in headless Chrome (SwiftShader, three r128 from npm in place of the cdnjs copy): no page errors. Scripted inputs gave `X*AB Tre flip`, `XA Shove-it`, `Y Chinese nollie`, `BB No-comply`, and `AB Kickflip` earlier. Screenshots show the board mid-trick with the input display and labels.
- Not tried with a real controller here.

## Not done / next
- No rider (paper character) yet: grabs, no-comply and fastplant only show as labels plus a board tilt.
- On-foot movement redesign: waiting on her description.
- Phone: no touch controls on this page (she doesn't want on-screen controllers). Needs a gesture design if she wants it.
- Later: bring the board into Manca (ride the terrain).

## Evening update: faster landing, pop + flip combos

| Beatrice's words | What was done |
|---|---|
| "The skate test and its controller support works" | Confirmed by her on a real controller. |
| "Make it land faster" | New air defaults: gravity 8.5 m/s² (was 5.2), float at the top 0.3 (was 0.55), pop 3.4 m/s (was 3.1), so the jump height stays near 0.7 m. Flip time 0.36 s (was 0.42). A plain ollie is now about 0.8 s in the air (was about 1.3 s). Old saved slider values for gravity / float / pop / flip time are dropped once (`skate.feelV` = 2) so the new landing applies; her other saved sliders stay. |
| "and I want to be able to do no comply tricks / so its / BB then you should be able to do something like / BB X (held) then a then b / And that should be a no comply tre flip / something like that at least / Or if it could be like if you hold LT then it anticipates extra inputs? / what's the smartest way to do this" | Chose **pop, then flip** over an LT "anticipate" mode. Holding LT would make every trick wait longer and clash with LT = revert. Now any pop (ollie, nollie, no-comply, fastplant) takes a flip or shove chain entered right after it, within `addWin` (0.3 s, a new slider "Add a flip after the pop"). In the air, A is the flick, not a second pop. So **B B, then X held · A · B = No-comply tre flip** exactly as she typed it. Y Y then A B = Nollie kickflip. X X then a chain = Fastplant + trick. A then a chain after it resolved = "Late" + trick. Names are built as pop name + trick name. The flip starts when its chain resolves (`t0`), with a small lift (`vy ≥ 0.35·pop`) so it has time to finish. The ground book is unchanged (A B is still a kickflip, with no added delay). One add per pop. The per-trick direction toggles apply to the added trick. Tested headless: `BB+X*AB No-comply tre flip`, `YY+AB Nollie kickflip`, `AB Kickflip`. |

## Evening fixes: varial/tre misreads, no-comply rocket, nollie flips

| Beatrice's words | What was done |
|---|---|
| "Uh so sometimes varials and tres register as kickflips" | Two causes, both fixed. (1) A lone X or B isn't a trick, so the 0.18 s chain window ran out before A came. The chain resolved to "nothing", then A B read as a kickflip. Now when the chain so far isn't a trick by itself, it waits `max(0.45, 2.5·seq)` s for the next button. (2) Holding X/B and letting go before pressing A started that same short window from the original press, so it had already expired. Now releasing a lone X/B that was held ≥ `hold` turns it into the held (360) token and restarts the wait. Tested headless: X, 300 ms gap, A B = Varial kickflip; X held 250 ms, released, 80 ms, A B = Tre flip. |
| "and no comply should make the board look more rocketed so it looks as though the rear foot could scoop it and then after the trick (or no trick) is the level out" | The no-comply pose now rockets the board nose-up to about 66° within 0.1 s. It's raised `0.4·sin(angle)` so the tail stays low, where a back foot could scoop it. With a trick added, it levels out over the trick's flip time while the trick turns. With no trick, it holds through the add window and then levels out over 0.22 s (smoothstep). The old small side-roll is gone. Screenshot checked: board nose-up mid no-comply. |
| "and nollie flips should be YY X YY XA YY B YY BA" | After a nollie pop (Y or Y Y), the in-air flick needs no A: **X = nollie heelflip, B = nollie kickflip, X A = nollie shove-it, B A = nollie frontside shove-it** (`NOLLIE_AIR` book; a held X/B counts the same). The A-led chains (varials, tres…) still work after a nollie too. Which of X/B is kick vs heel was my reading: B = kick, X = heel, matching the ground book (A B kickflip, A X heelflip). Needs her confirmation. Tested headless: YY+X Nollie heelflip, YY+B Nollie kickflip, YY+XA Nollie shove-it, YY+BA Nollie frontside shove-it. |

## Stance correction (goofy is the book as designed)

| Beatrice's words | What was done |
|---|---|
| "Misunderstood the nollie flips, let's go over it / so, Y is a chinese nollie but you need a crack or lip for that, so on its own it does nothing / Why? Nollie tricks are hard and need more focus / YY is a Nollie / Now for simplicity, we shouldn't be flicking off the back of the board, but it needs a specific prep, because prepping for a nollie comes first / YY then X is a nollie heel in goofy / YY then B is a nollie kick flip / YY then XA is is a nollie varial heel / X then Y would be a shuv it / Is this sensical?" | Y alone no longer pops. It shows "Chinese nollie, needs a crack or a lip" (`needs` flag; the practice space has no terrain). Y Y = nollie, then Y Y X = nollie heelflip and Y Y B = nollie kickflip (in goofy). That was already the mapping. **Still open:** she listed "YY then XA = nollie varial heel" and "X then Y = shuv it". I asked whether, once prepped for a nollie, Y should take A's job (mirroring the normal book) or A stays for varials, and whether X Y comes after the Y Y prep. Not built until she answers. |
| "So, every control we've gone over is for goofy" / "So, the game says controller - regular / But in regular a kickflip is AX not AB" / "STOP / The game's controls and rotation we good for GOOFY / now for regular, you swap X and B" | The default stance is now **goofy**, with the trick book and its rotations exactly as before. The old "Goofy (mirrors every trick)" checkbox is replaced by **"Regular"** (new `skate.regular` key, default off, so old saved `skate.goofy` values are ignored). Regular swaps X and B for the trick logic (`li` = input with X↔B, fed to the sim) and mirrors every flip and spin, so a regular A X kickflip turns as the mirror image of goofy's A B kickflip. The HUD shows "goofy"/"regular". The trick name subtitle and history show the buttons actually pressed (X/B swapped back for display); the pad display always shows the real buttons. Tested headless: goofy A B = Kickflip; Y alone = "needs a crack or a lip"; regular A X = Kickflip; regular Y Y X = Nollie kickflip. **Assumption to confirm:** that regular should also mirror the rotations; she only said to swap X and B. |

## Working trucks and spinning wheels

| Beatrice's words | What was done |
|---|---|
| "Can you port the skateboard model and its working trucks from Ironclad / and the spinning wheels" | **The model was not ported.** Ironclad's board (`assets/private/boards/punk_board.glb`, made by `tools/board/split_board.py`) is the Powell Peralta "Ray Barbee Vintage" from Sketchfab, under the Sketchfab Standard licence. Ironclad's own notes say it's "the player's own copy, written to assets/private only, never committed or shipped", and it carries a real brand. That conflicts with her rule of no licensed material, so it stays out of the site. **The truck rule was ported** (written fresh from the description in `board_rig.rs`, which is Ironclad's own design) onto the page's own built board. The board was split into parts: the deck keeps the baseplates, angled kingpins and bushings (new amber bushing material); each **hanger** is its own group (neck, hanger bar, axle) near the pivot, and each **wheel** is its own group (tire, dark hub, a small dark mark so the spin reads) inside its hanger. Each frame: `steer = atan(wheelbase·yawRate / (2·max(speed, 0.6)))`, `lean = atan(tan(steer)/tan(33°))` clamped to ±16°, then steer recomputed from the clamped lean (what the bushings allow). The deck rolls by the lean, each hanger counter-rolls to stay level on the ground and yaws its axle (front one way, back the other). In the air or during a revert, everything springs back to centre. Wheels roll at the board's forward speed (`ω = −v/r`, r = 0.027 m) and spin down slowly in the air (`exp(−0.6·dt)`). The old stick-based lean was removed; the lean now comes only from the trucks. Headless check: carving right at 21 km/h gave a deck lean of 7.3°, truck steer of 4.8° and wheel spin of 177 rad/s, and the screenshot shows the leaned deck with wheel marks. |

## Nollie book: A and Y swapped, after the Y Y prep

| Beatrice's words | What was done |
|---|---|
| "Nollie tricks swap A and Y except they're preceeded with YY / Fair?" | Answered yes: it's consistent. The nollie book is now generated from the normal book (`NOLLIE_AIR`): A and Y are swapped, and since the Y Y prep is the pop, a chain that started with A drops it. Only flip/spin tricks carry over. In a nollie, Y also does A's job for the held-360 rule (`popKey`). The A-led chains no longer apply after a nollie. This replaces the earlier hand-made nollie map (that one had X A / B A for shove-its and A-led varials). Regular stance still swaps X and B on top of this. Tested headless (goofy): YY+B Nollie kickflip, YY+XY Nollie shove-it, YY+XYB Nollie varial kickflip, YY+X(held)YB Nollie tre flip; A B is still a kickflip. |

Nollie book (goofy; regular swaps X and B):

| After Y Y | Trick |
|---|---|
| B / X | Nollie kickflip / Nollie heelflip |
| X Y / B Y | Nollie shove-it / Nollie frontside shove-it |
| X Y B / X Y X | Nollie varial kickflip / Nollie inward heelflip |
| B Y X / B Y B | Nollie varial heelflip / Nollie hardflip |
| X held, Y / B held, Y | Nollie 360 shove-it / Nollie frontside 360 shove-it |
| X held, Y, B / X held, Y, X | Nollie tre flip / Nollie 360 inward heelflip |
| B held, Y, X / B held, Y, B | Nollie laser flip / Nollie 360 hardflip |

## Nollies redone: hold Y, let go, then 0.5 s for any trick

| Beatrice's words | What was done |
|---|---|
| "Uh how do we map nollie shuvs? / Maybe it's just that every nollie trick is preceded by holding Y and then you have .5 sec to do the nollie variant trick?" | Replaced the Y Y nollie book (and its A/Y swap) with her rule. **Hold Y** for at least `hold` (0.17 s) to set up, **let go**, then for `nollieWin` (0.5 s, a new slider "Nollie window after letting go of Y") **any trick from the normal book comes out as its nollie version**: A = Nollie, A B = Nollie kickflip, X A = Nollie shove-it, X held A B = Nollie tre flip, and so on. The window starts on release because one thumb covers all four face buttons. While Y is still held long enough, a trick also counts as a nollie (in case she uses two fingers). The nollie pop is 0.92× height, the nose snaps down, and in-air adds after it are named "Nollie …". A quick Y tap (< 0.17 s) is a Chinese nollie: "needs a crack or a lip", no pop. Y Y is no longer a trick. The HUD shows "nollie ready" with the seconds left. History marks nollie tricks with `Y~`. Tested headless: Y~A Nollie, Y~AB Nollie kickflip, Y~XA Nollie shove-it, Y~X*AB Nollie tre flip, Y tap = Chinese nollie message, and waiting 0.7 s after the prep gave a plain Ollie. |

## Nollies corrected: hold Y, then A and Y swap

| Beatrice's words | What was done |
|---|---|
| "No, Y held then swap A and Y" | Corrected the previous card, which let the normal A-based inputs come out as nollies. Now holding Y (≥ `hold`, 0.17 s) and letting go sets up the nollie. For `nollieWin` (0.5 s) **Y does A's job**, and any chain that uses that Y comes out as the nollie version: **Y = Nollie, Y B = Nollie kickflip, Y X = Nollie heelflip, X Y = Nollie shove-it, B Y = Nollie frontside shove-it, X Y B = Nollie varial kickflip, X held Y B = Nollie tre flip**, and so on. A chain that starts in the window keeps it (`chainInWin`), so X then Y works even if the Y lands after 0.5 s. **A in the window is a normal trick** (A B = plain Kickflip). Outside the window, a quick Y tap is still the Chinese nollie ("needs a crack or a lip"). How it works: `pressTok()` handles all face tokens; a Y press in the window becomes an `A` token with `chainNollie` set. The trick name subtitle shows "Y held, then Y · B", history shows `Y~YB`, and the HUD shows "nollie ready (Y = A)" with time left. Tested headless (goofy): Y~Y Nollie, Y~YB Nollie kickflip, Y~XY Nollie shove-it, Y~X*YB Nollie tre flip, A B in the window = Kickflip, Y tap = Chinese nollie message. |

## Skater on the board, big flips

| Beatrice's words | What was done |
|---|---|
| "Can you add a skater to the board / The trick mappings match exactly what the skater's feet do" | Added a simple original figure (cylinder limbs, sphere joints and head, box shoes; pastel shirt, dark pants, light shoes). No imported model. Legs are two-bone IK (thigh and shin 0.44 m) onto targets, with knees bending toward the toe side. Arms are two-bone IK too. The rider stands sideways on the deck, facing its toe side: **goofy faces −z, regular +z**. Feet sit on the deck via the board's live transform (front at rider x 0.17, back on the tail at −0.30, deck height from the kick curve). Each foot blends between "on the deck" and a free target. **Feet follow the trick book:** A = back foot pops the tail while the front foot slides up toward the nose. B / X after A = the front foot flicks out to the side the board's flip turns toward (so the flick side follows the validated rotation), then both feet lift (knees up) and come back down to catch. X / B before A = the back foot scoops the tail toward the spin side. B B (no-comply) = the front foot steps off on the heel side to a virtual ground 0.32 m below the deck (the board floats, so real ground is out of reach) while the back foot rides the rocketed tail, then it steps back. X X (fastplant) = the back foot plants behind on the heel side and the front hand goes to the nose. Y nollie = the front foot pops the nose while the back foot slides toward the tail. Grabs: Indy = back hand to the toe edge between the feet, Melon = front hand to the heel edge, Tuck knee = front hand to the toe edge with the knees pulled higher. Ollies keep the feet on the board while the knees tuck. Landing adds a crouch. The torso leans toward the toes with the crouch; arms swing out for balance and lift a little in the air. **Shoves don't turn the rider:** when the board's spin is folded into its heading on landing, `RIDER.yawOff` takes the opposite turn, so the rider stays facing the same way and the front foot now stands on the board's physical tail. Reverts do turn the rider (they turn the rider frame with the board). The camera now follows the direction of travel (or the rider's facing when slow) instead of the board's nose, so shove-its don't swing it round. It's higher (target 0.8 m) and further (3.4 m) to frame the rider. **Assumptions to confirm:** which side the no-comply foot steps to (heel side used) and the fastplant plant side. Headless screenshots: rolling stance, kickflip in the air, no-comply with the rocketed board, ollie + Indy with the back hand at the board. |
| "And can you add big ollies, big kickflips / So it's like AA B AA X" | Added `AAB` = Big kickflip and `AAX` = Big heelflip (both with pop × 1.35 like the big ollie). A A now waits the chain window (0.18 s) for a B or X before popping a plain big ollie. Tested headless: `AAB Big kickflip`. |

## Nollie animation follows the controls

| Beatrice's words | What was done |
|---|---|
| "So for nollie tricks, the board animation should match the controls" | My reading: under the A↔Y swap the feet swap jobs, so the board should move the way those feet would make it. **Feet:** in a nollie the front foot pops the nose (already), the **back foot does the flick** (out to the same side the flip turns toward) and the **front foot does the scoop** at the nose; the leading foot leaves the board first. **Board:** a scoop from the nose turns the board the opposite way to the same scoop from the tail, so **nollie shove-it spins are reversed** (`spin × −1` when the trick is a nollie, in `pop()` and in-air `addFlip()`). The front foot sweeps toward the same side the back foot would have. Flips keep their roll direction (the flick still leaves the same edge, now from the tail). The per-trick direction toggles still apply on top. **Needs her check:** whether reversing the nollie spins is what she meant, and whether nollie flips should also roll the other way. |

## Every trick starts as a rocket; side camera

| Beatrice's words | What was done |
|---|---|
| "Okay, so you know how no complys have that rocket shape? That's how ollies start too, and they get leveled out, it's also what makes stuff like kickflips possible / So, how can we make the animations better? / All tricks consist of pop, the board tilts, and then the foot for ollies and kickflips goes outward to level it out, etc / sound familiar?" | Yes, that's how an ollie works. **Every pop now has three phases:** (1) **pop**: the popping end snaps down and the board rockets up to `rocket` (0.95 rad ≈ 54°) over `rocketT` (0.08 s), raised by `0.4·sin(angle)` so the popping end stays low; (2) **level-out**: the board returns to flat over `levelT` (0.22 s), eased, while the front foot slides up and out along the deck (+0.12 m; for nollies the back foot slides back); (3) the trick. **Flips start as the level-out starts** (`t0 = 0.75·rocketT`), so the flick happens while the foot levels the board. Shove-its rocket at half height (the scoop keeps the board lower), fastplants at 0.6. The no-comply keeps its own longer rocket. `lead` sets which end rises: the end under the rider's front foot for normal pops (follows `RIDER.yawOff` after shoves), the opposite for nollies. The old small 0.42 rad tail snap is gone. New Tune sliders: "Rocket angle at the pop", "Pop snap time", "Level-out time". Headless slow-motion check (phases stretched for the screenshots only): standing; rocketed board with the back foot on the low tail and the flip starting; board upside down mid kickflip with the feet up; caught. |
| "And can we put the camera over the board or make it feel like it's just off to the side of it?" | Camera modes, picked in Tune ("Camera › View") or cycled with **C**, saved per browser. **Side (the new default):** just off the board on the rider's heel side, a little behind, 2.7 m out, aimed at 0.75 m (whole rider in frame), low pitch, snappier follow. **Over the board:** high and close, looking down at the board. **Chase:** the old view. Drag-to-orbit and scroll-zoom still work on top of each mode. |

## Push direction after a 180

| Beatrice's words | What was done |
|---|---|
| "Okay so we need to figure how we want the skatboard to be / It seems to be propulsed, as when you spin it 180 and try to move forward it, goes the other way until you do another 180" | Bug: pushing always added speed along the board's physical nose (`fwd`). After a 180 the nose trails, so a push fought the roll and sent you backwards. Now a push adds speed **the way you're already rolling**, along the board, nose or tail first, whichever leads. From a stop (< 0.3 m/s) it pushes toward the rider's front foot (board nose, or tail when `RIDER.yawOff` is π). Tested headless: rolling +x at 3.0 m/s, shove-it (board yaw now π), push → +x at 5.3 m/s. The broader "how we want the skateboard to be" is still open for her to describe. |

## Feet: scoop goes back, no crossing

| Beatrice's words | What was done |
|---|---|
| "okay so another thing is the feet / When doing an inward heelflip for example, the feet criss cross / But really it should be / XA (the back foot moves back, and scoops it) then the X (is the front foot moving the front foot of the left side of the board for the heelflip / make sense?" | The scoop foot used to swing 0.24 m sideways toward the spin side while the flick foot went out the other side (inward heel: back foot toward +z, front foot toward −z), so the legs crossed. Now **the scoop is mostly backwards**: the back foot slides 0.17 m back off the tail, a little down, and drifts only 0.05 m toward the spin side. For nollies the front foot slides forward off the nose instead. **The flick is unchanged:** the front foot goes out to the side the board flips toward. For goofy that's the toe side (−z, the board's left when rolling nose-first) on heelflips, and the heel side on kickflips. So in X A X the back foot scoops back, then the front foot kicks out the left side. Not checked by screenshot. |

## Feet go to whichever end is under them

| Beatrice's words | What was done |
|---|---|
| "well technically the back foot goes right / But i think the feet still cross / it's because they're trying to land on nose and tail, but that changes depending on the board's orientation" | Right, that was the cause. The catch targets were fixed to the board's physical nose and tail for the whole trick, so after a 180 the front foot reached for the nose, which was now behind it. Now `riderPose` works out how the board is turned under the rider at that moment (`spinNow` = the trick's eased spin, compared with `RIDER.yawOff`). The front foot always goes to whichever end is in front and the back foot to whichever is behind, for attaching, catching, grabs and flick sides. **The scoop goes back and to the right:** the back foot moves 0.13 m back off the tail and 0.17 m toward the side the board turns. For goofy on a backside scoop that's +z, the board's right when rolling nose-first. Frontside scoops go back-left, and nollie scoops go forward off the nose the same way. The "Over the board" camera moved higher and further (pitch 1.2, 3.8 m, aimed at 0.3 m) because the rider blocked the board. Headless slow-motion X A X frames show the feet back on the board after the spin, but from the old close over-camera the legs were hard to judge. |

## No-comply: front foot stays planted until the catch

| Beatrice's words | What was done |
|---|---|
| "So for no comply the right foot should stay planted on the ground until the trick is ready to catch (finish, land)" | The no-comply front foot (the right foot for goofy) now stays planted until the catch. Before, it went back to the board as soon as a trick was added, or after the add window. **With a trick added** (e.g. no-comply tre flip), it holds until the trick is 72 % done, then comes back over the last part of the trick (`kt` 0.72→0.92). **With no trick**, it holds until you're coming down, then comes back over the last 0.25 m above landing height. The no-comply case now always overrides the flip weights for the front foot. Since the planted front foot can't flick, **the back foot does the flick** in no-comply flips (and still scoops). It still steps to the heel side, onto the virtual ground 0.32 m below the deck. Not screenshot-checked. |

## No-comply: the skater stays down

| Beatrice's words | What was done |
|---|---|
| "So for no comply tricks the skater shouldn't be jumping like that / And I think it's because of where the board goes / But when you do no comply tricks, the back foot kind of stays but the body is rotated, which makes the front of the board pop, but the skater stay down, since the height is tied to the pop until the trick is ready to catch (the hop if the board is high up)" | The skater's hips used to ride with the board, so the rider jumped with it. Now, while the no-comply front foot is planted (`ncHold`, the same hold used for the foot), **the hips stay low at the ground level** (0.7 m above the hover height, a bent planted leg). They blend back up to the board only as the foot comes back for the catch, so when the board is up high the rider hops up to it. **The body turns** up to 0.6 rad (~34°) to open toward the nose while planted; the hips, chest, shoulders and head use the turned frame, the shoes keep pointing the normal way. The back foot stays on the rocketed tail. The board still pops and holds its rocket; its rise is lower now (no-comply pop 0.55, was 0.75) so the back foot "kind of stays". Headless check (gravity lowered for the screenshot): the rider stays crouched low while the rocketed board is up beside them. |

## First person with shoes

| Beatrice's words | What was done |
|---|---|
| "Hey, not bad! / Let's discuss having a better looking skater or something or about first person (where only shoes would be needed)" | Laid out three options: first person with shoes only (recommended), a better third-person skater (code-built, or her own VRoid character; no Mixamo, since it's licensed material), or a paper cutout. |
| "Let's try #1 / And where to get a good looking cc0 sneaker?" | **First person is now the default camera** (new key `skate.cam2`, so old saved camera choices don't override it). C still cycles First person → Side → Over the board → Chase, and Tune › Camera has "First person (your shoes)". In first person, everything above the knee hides (torso, head, arms, thighs, knee balls); **the shoes and shins (a bit of pant leg) stay**. The camera sits at the rider's eyes (head + 6 cm toward the toes) and aims at a spot 0.62 m past the board centre toward the front foot, so the shoes and nose are always in view. It dips with the pop and lifts a little while coming down. Drag, the right stick, and scroll adjust the look offsets. FOV is 72° (55° in the other modes). **Sneaker hook:** a `GLTFLoader` (three r128, jsdelivr) tries `skate/shoe.glb`. If it's there, one shoe is used for both feet (mirrored for the second), sized to 28 cm, turned so its long side points at the toes, with the sole at the old sole height. If it isn't there, the box shoes stay. **Where to get a CC0 sneaker:** Poly Haven has no sneakers (its apparel category only has rubber boots). Best bet: Sketchfab's search with the license filter set to CC0, checking each model for brand logos (trademarks, even on CC0 scans). Kenney / Quaternius (CC0, low-poly) are the other route. Or I can build a better sneaker in code. Headless first-person screenshots: shoes, shins and board in view while rolling, and the rocketed board during a slowed kickflip. |

## Chains register every time when pressed in order

| Beatrice's words | What was done |
|---|---|
| "We need um, varials, tres, etc / to be recognized as long as they're pressed in order, needs to be registered every time" | Reworked the chain so timing gaps can't break it. **A (or Y-as-A in a nollie) now pops the moment it's pressed**, with whatever came before it (X, B, X held, B held). **Buttons after the pop upgrade the trick in order** (`tryUpgrade`), for up to `upWin` = 0.55 s of air (new slider "Finish the chain after the pop"): A → A B Kickflip, A → A A Big ollie → A A B Big kickflip, X A → X A B Varial kickflip / X A X Inward heelflip, X held A → X held A B Tre flip, B A → B A X Varial heelflip, nollie Y → Y B Nollie kickflip, and so on. On an upgrade, the new flip or spin starts from that moment (separate start times `ft0` / `st0`, so a spin already under way isn't restarted). A second A adds pop height if you're still rising, and a late upgrade gets a little float so it can finish. The trick name and the top history line update in place. A lone first X or B now waits up to 1 s for the A (was 0.45 s). The no-comply / fastplant add chains (`addWin`, slider renamed) are unchanged. Root bug found on the way: the in-air guard returned before upgrades for any trick that already had a spin. Headless test with deliberately slow gaps (120–300 ms between presses): AB Kickflip, XAB Varial kickflip, XAX Inward heelflip, X(held, released, 300 ms)·A·B Tre flip, AAB Big kickflip, BAX Varial heelflip, Y~YB Nollie kickflip, BB No-comply, BB+X*AB No-comply tre flip — all registered. **Note:** the 360 versions still need X/B held ≥ 0.17 s before A; a quick tap of X then A B is a varial, not a tre. |

## Slow is fine: your pace sets the trick speed

| Beatrice's words | What was done |
|---|---|
| "Make it so you don't have to do it so damn fast, and have the speed of doing it be the animation speed" | **The trick's speed now comes from your pace.** Each flip or spin lasts `paceDur(gap) = clamp(0.6·flipT + gap·pace, 0.24 s, 1.1 s)`, where `gap` is the time since the previous button: the pop for an upgrade (A → B), the previous upgrade for later ones, and the chain's first button for pre-pop spins (X → A). `pace` = 1.1, a new slider "How much your pace sets the trick speed"; at 0 every trick takes about the same time. Separate durations `fd` (flip) and `sd` (spin) replace the fixed `flipT` everywhere: board pose, feet timing, catch / "sketchy" check, no-comply level-out. **More time to press:** the chain can be finished up to `upWin` = 0.9 s into the air (was 0.55 s; the slider now goes to 1.5 s), and a lone first X or B waits up to 1.5 s for the A. **The board waits for the trick:** while a flip or spin is still turning, gravity on the way down drops to 30 %, so even slow tricks finish before landing. A plain ollie isn't held up. Headless check: A·B with 60 ms gaps → Kickflip with a 0.33 s flip; with 450 ms gaps → 0.78 s flip; X·A·B at 80 ms → 0.40 s; at 400 ms → 0.73 s spin and flip. All landed clean, none "sketchy". |

## Double flips

| Beatrice's words | What was done |
|---|---|
| "Make it so you can also do x a (held) then B and it does double kickflip, etc / Or is that one not so great" | Said it works, with one catch: holding A also makes the press slower, so the flip comes out slower under the pace rule. A double gets 1.6× its paced time to make up for it. Added two ways to get doubles. (1) **Her way: A still held (≥ 0.2 s since it went down) when the flick comes** makes it a double: A held → B Double kickflip, X → A held → B Double varial kickflip, and the same for heelflips and the rest. (2) **The same flick again adds a turn**, up to three: A B B Double kickflip, A B B B Triple, X A B B Double varial kickflip. It only applies when that button doesn't continue a real chain (`tr.flipKey`), and each extra turn stretches the flip time by (n+1)/n. Names come from `flipName` ("Double …", "Triple …"; nollies read "Double nollie kickflip"). Holding Y for nollies doesn't trigger the A-held double. Headless check: A held 280 ms → B = Double kickflip; A·B·B = Double kickflip; X·A(held)·B = Double varial kickflip; quick A·B = Kickflip. |

| "I don't want people to spam it though which is the issue with BB" | **Removed "the same flick again adds a turn"** (A B B / A B B B), because mashing the flick button would stack turns. Doubles now come only from holding A from the pop until the flick (≥ 0.2 s), which takes a deliberate hold and can't be mashed. That way only ever gives a double; there are no triples. A B B now just reads as a kickflip (the extra B does nothing). |

## Animation audit + one timing window: the way up

| Beatrice's words | What was done |
|---|---|
| "Can you make all the animations correct / Idk how we should make these timing windows" | Before starting, sent her the plan: render every trick, and replace the fixed windows with one window tied to the jump. **Timing:** the flick / scoop / second-A window is now **the way up**: from the pop until the board tops out, plus `apexGrace` (0.08 s, new slider "Flick grace after the top of the jump"). `canFlick()` checks `S.vy > 0` or time since `S.apexT`, which is set in `step()` when vertical speed crosses zero. This replaces the fixed `upWin`. Set-up (a lone X or B, the Y hold) has no rush: a lone X/B waits 3 s for the A. The pace-based speed and the float-until-finished stay. Retested with gaps: all ten chains in the in-order test registered, and 450 ms gaps still land inside the way up (apex ≈ 0.4 s). **Animation audit:** rendered a contact sheet (side camera, sim stepped by hand at 120 Hz, five moments per trick) for Ollie, Kickflip, Heelflip, Shove-it, FS shove, Varial kick, Inward heel, Hardflip, No-comply and Fastplant, and sent both sheets to her (`Trick sheet 1.png`, `Trick sheet 2.png`). Nothing clearly broken showed up at that resolution: rocket and back foot on the tail at the pop, boards turning mid-trick, feet back on for the catch, the no-comply rider low with the board up beside them, the fastplant foot planted. Asked her to point out which frames look wrong, since she knows how the real tricks look. No animation code changed in this step. |

## "The second flip is late"

| Beatrice's words | What was done |
|---|---|
| "Yeah the new tricks still don't look right, it's like the second flip is late" | Three timing fixes in how the board turns. (1) **Flips ease out** (`1−(1−k)^2.2`): fast off the flick, slowing into the catch. Before, the ease-in-out started slowly, so a double's second turn bunched up near the landing. (2) **Doubles get a set time** (1.45 × flip time) instead of the paced time × 1.6. The A hold counted as "slow pace" and stretched the double. (3) **A flip added to a board that's already spinning finishes together with the spin** (and the other way round), so varials, tres and hardflips read as one trick instead of a shove-it followed by a late flip. Whichever part was just added stretches or shrinks to end with the other (at least 0.2 s). Retested: A held → B Double kickflip, A B B Kickflip, X A(held) B Double varial kickflip, A B Kickflip. **Not visually verified at speed**; asked her to check doubles and varials again. |

## Varial double flips

| Beatrice's words | What was done |
|---|---|
| "Mainly varial double kickflips look off / but the double tre (it's actually a 360/tre double flip) looks decent because of the 360" | Cause: in X A (held) B the shove-it spin starts at the pop and was nearly finished (0.32 s) by the time the double flip started (0.25 s in), so the board shoved first and double-flipped afterwards. Now, when a flip joins a spin that's already turning (or the other way round), **the part already turning is re-timed**: it carries on from where it is (`sFrom` / `fFrom` = progress so far) and finishes together with the new part (`retime`). Headless numbers: the varial double flip now has spin and flip both running 0.25 → 0.77 s (before: spin 0 → 0.32 s, flips 0.25 → 0.77 s). Whenever a flip is involved, the spin uses the same ease-out curve as the flip, so they read as one motion. Pure shove-its keep ease-in-out. The rider's feet use the same spin curve. **Names for doubles fixed** with her naming: Double flip (was Double kickflip), Varial double flip, 360 double flip (was Double tre flip), Double heelflip, Varial double heelflip, Inward double heelflip, Double hardflip, Double laser flip, 360 double hardflip, Big double flip; nollies read "Nollie double flip" and so on. An 8-frame slow render of the varial double flip shows the spin and the flips turning together. |

## Trick names checked

| Beatrice's words | What was done |
|---|---|
| "varial double Kick (or heel?) is a dragon flip or a nightmare flip? idk we want all the right trick names" | Looked it up. **Varial double kickflip = Nightmare flip** (Wikipedia: a pop shove-it with a double kickflip at the same time, also called a varial double flip). Renamed: "Varial double flip" → **Nightmare flip**. A 360 shove-it with a double kickflip stays **360 double flip** (also called a 360 nightmare flip). FS shove + double kickflip stays **Double hardflip**. No reliable source found for "dragon flip", so it's not used, and **Varial double heelflip** keeps its plain name. Shove-its renamed to their full names, since every one here pops: **Pop shove-it, Frontside pop shove-it, 360 pop shove-it, Frontside 360 pop shove-it**. The rest of the book was checked against definitions: varial kickflip (BS shove + kickflip), varial heelflip (FS shove + heelflip), inward heelflip (BS shove + heelflip), hardflip (FS shove + kickflip), laser flip (heelflip + 360 FS shove), 360 flip / tre flip, 360 inward heelflip, 360 hardflip. All consistent with their spin directions. |

## A pops on release; doubles are "flick while A is held"

| Beatrice's words | What was done |
|---|---|
| "Don't make A an instant ollie / it should be if you just hold it it doesn't do it / You have to release in a time window" | **A (or Y-as-A in a nollie) now crouches when pressed and pops when released**, if you let go within `popWin` (0.6 s, new slider "Let go of A within (s) to pop"). **Holding longer cancels: no pop** ("held too long: no pop"), and the set-up chain is dropped. The crouch holds while A is down. The spin's pace is measured up to when A was pressed, not how long you crouched (`popPressT`). **Doubles changed to fit:** a flick (B / X) pressed **while A is still held** is queued and comes out on release as a double (`forceDouble`): A held → B → let go = Double kickflip; X → A held → B → let go = Varial double kickflip. A flick after letting go is a single (A, let go, B = Kickflip). The old "A still held in the air" check is gone, since you can't be in the air with A held now. Headless test: A tap → Ollie; A held 0.9 s → no pop; A then B → Kickflip; A held + B + release → Double kickflip; X, A held, B, release → Varial double kickflip; X held, A, B → Tre flip; nollie Y, B → Nollie kickflip. |
| "Most people call them 360 double flip" | Kept **360 double flip**. |
| "2. Yes" (Nollie kickflip spelled out) | Nollie kickflips read **Nollie kickflip** again. |

## Permanent fix: the nose at the back isn't fakie

| Beatrice's words | What was done |
|---|---|
| "The thing that happened to the push direction and the feet criss cross happens to kickflips and heel flips too / We need a permanent fix for anything like that and having the nose in the back doesn't count as fakie" | Root cause: after a shove-it the sim adopted the board's physical nose as its heading (`S.yaw += spin`) and kept the rider turned back with `RIDER.yawOff = π`. Every system that read the board frame then had to correct for it (push, feet, flick side, rocket end, camera), and any one that missed it broke: flips rolled mirrored and the legs crossed. **Fix: the sim never adopts the board's nose.** On landing a 180 / 540 spin, `S.yaw` and the rider are untouched; only the **model** keeps the half turn (`board.rotation.y += π`, inside `trickRot`, so the kicks, stripe and wheels sit where the spin left them). The trucks and wheels read the model's turn (`bc`) so steering, lean and wheel roll stay right. `RIDER.yawOff` is now always 0, so the old corrections are dormant. **Only a revert makes you fakie** (it still turns the rider with the board). Tested by stepping the sim by hand: pop shove-it, then heading still 0 with the model turned π; push → +x speed rising (2.9 → 4.4 m/s); a kickflip right after has the legs uncrossed, the board flipping and caught (4-frame render). |

## Doubles moved to a trailing Y

| Beatrice's words | What was done |
|---|---|
| "I noticed how normals compare to doubles and it made for a lot of misinputs with double flips, and they're too easy, maybe it should be like / X A B Y?" | **Doubles are now the trick plus Y at the end**: A B Y = Double kickflip, A X Y = Double heelflip, X A B Y = Varial double kickflip, X held A B Y = 360 double flip, and so on for every flip trick. The Y counts while the board is still on the way up (`canFlick`) or still flipping; one extra turn, once (`tr.doubled`). `doubleIt()` keeps the flip continuous: the turn so far is carried over (`fFrom` = progress ÷ 2), and the remainder takes `(1−fFrom)·flipT·1.8` (at least 0.26 s). A spin that's still going is re-timed to finish with it, and the board gets a little float. **Removed the "flick while A is held = double"** that caused misinputs: a flick pressed during the crouch now comes out as the normal trick on release (A held, B, let go = Kickflip). Y on the ground still works as before (nollie set-up, Chinese nollie tap, Y-as-A in the nollie window). Headless test: A B Y Double kickflip; X A B Y Varial double kickflip; A X Y Double heelflip; A B Kickflip; A held + B Kickflip; X held A B Y 360 double flip. |

| "It's good, and for nollies it's... drumroll" | Guessed A (A and Y swap for nollies) and built it: **in a nollie, A after the flick doubles it** (Y Y-prep, Y B A = Nollie double kickflip, X Y B A = Nollie varial double kickflip), and Y in the air does nothing during a nollie. It only applies once the nollie has a flip; an A before the flick still works as part of the chain. Not tested separately; same `doubleIt()` path as the Y double. |

| "Yes, but idk if it applied" / "I love that X + A and then B is a tre flip every time / also it did apply, I did a nollie laser double heel!" | Confirmed by her on her own controller: nollie doubles with A work (she landed a nollie laser double heelflip), and X + A then B gives a tre flip reliably. Keep both as they are. (A headless check I started was stopped by her before it reported.) |

## Manuals

| Beatrice's words | What was done |
|---|---|
| "Make A Y and Y A their respective manuals; I thought that LT would work but it would be weird to mirror LT and RT for Manual and grab / But maybe um / LT and RT could both be for balance idk what do you think" | Agreed with triggers for balance: they're analog, each one maps to an end of the board, and they're free on the ground (grabs only use RT in the air; reverts only use LT right after landing). **Entering:** hold A and press Y = **Manual** (the A crouch is cancelled, so no pop); hold Y and press A = **Nose manual** (the Y hold is cancelled, so no nollie set-up and no Chinese nollie). **Balance:** the board tips up on the back (or front) wheels to 0.24 rad, pivoting on the wheels that stay down. The balance value `bal` has positive feedback (it wants to fall one way or the other) plus noise, and gets twitchier over time (×(1+0.18·t)). **LT pushes the tail down, RT the nose** (mirrored for nose manuals). Past ±`manLimit` it ends, showing the time and "tipped too far" or "set it down". **A pops out** (an ollie from the manual), and the manual time goes in the history. LT doesn't trigger a revert during a manual. The HUD shows a balance bar. New Tune sliders: "Manual: how tippy" (1.6), "Manual: trigger strength" (1.4), "Manual: how far it can tip" (0.2 rad). Keys: G = LT, H = RT. Headless test: A held + Y → Manual (balanced with G/H for 3.6 s), A → popped out; Y held + A → Nose manual; left alone it ended after 2.2 s ("set it down"). Screenshot shows the tipped board with the balance bar. Note: the rider's pose doesn't lean back for manuals yet. |

| "Hm, but then it should be just initiated with the triggers / not both; one or the other / Maybe make it an option since it can be difficulty related??" | Added an option in Tune › Manuals, "Start with" (saved as `skate.manStart`): **Triggers (default)**: on the ground, **LT starts a manual, RT a nose manual**, and the same triggers balance it. The press that started it doesn't count as a push for the first 0.2 s, so it doesn't tip straight away. LT within 0.3 s of landing is still a revert, and LT in the air still buffers a revert. **Hold A + Y / hold Y + A (harder)**: the previous scheme; the triggers only balance and don't start manuals. The trick subtitle and history show "LT"/"RT" or "A+Y"/"Y+A" to match. Tested headless: triggers mode LT → manual, RT → nose manual; A+Y mode LT → nothing, A held + Y → manual. |

## Triggers are the feet, bumpers are the hands: catch, stomp, casper, primo, powerslide, grabs

| Beatrice's words | What was done |
|---|---|
| "I need to move grabs to a spot but idk / I do know I want LT or RT in the air to be the like foot catch / And LT+ RT is a stomp / And it's like there's to add: / Primo, casper, and grabs" | Proposed: triggers = feet, bumpers = hands; catching mid-flip gives casper/primo naturally. |
| "Oh and also on the ground / RT and LT are front foot and back foot (stance dependant) / and a powerslide in goofy would be RT (front foot) then LS left or right / and then I'll give it a good ol test" | Built all of it. **Stance:** in goofy RT = front foot, LT = back foot; **regular swaps the triggers** along with X/B (`li`). **Ground:** LT = manual (or a revert within 0.3 s of landing); RT = nose manual, but **RT then the left stick left/right (within 0.15 s, moving > 0.8 m/s) = Powerslide**. The board kicks 83° sideways toward the stick side and scrubs speed (`slideDecel` 5 m/s², new slider); steering is off while sliding; the rider turns about half way with it. Letting go of RT (or stopping) brings the board back straight. **Air:** LT or RT = **catch**. The flip is frozen where it was at the press (a 0.09 s wait to see if the other trigger follows doesn't move the catch point), snapped to the nearest quarter turn, and the spin to the nearest half. Upright = clean catch; **upside down = "… to casper"**; **on its side = "… to primo"**. **LT + RT together = stomp**: snaps upright, slams down (vy ≤ −4.5), "+ stomp". **Casper / primo** land as balance states using the manual balance: casper = board upside down, tail on the ground, back foot on the up-facing underside of the tail, front foot under the nose; primo = board on its side rail, both feet on the upper rail. **A flick (B / X) flips it back over** ("Casper flip out" / "Primo flip out", a 0.3 s roll back). **LT + RT stomps it back** ("Stomp out"). A pops out. Tipping too far = "fell off". **Grabs moved to the bumpers + right stick:** LB (back hand) = Indy, stick down/left = Tail grab; RB (front hand) = Melon, stick up/right = Nose grab, stick down = Tuck knee. Keyboard: Q = LB, E = RB, arrows = right stick, G = LT, H = RT. Revert is no longer buffered from the air (LT in the air is now a catch); it's LT on the ground right after landing. Headless test (sim stepped by hand): kickflip caught upside down → "Kickflip to casper"; B → "Casper flip out"; caught at a quarter → "Kickflip to primo"; LT+RT → "Primo · Stomp out"; kickflip + LT+RT in the air → "Kickflip + stomp"; RT + stick right → Powerslide, ends after letting go; LT on the ground → Manual; A → popped out; LB in the air → "Ollie + Indy". Screenshots of casper, primo, powerslide and Indy checked. **Not yet done:** casper/primo don't have their own feet animation into the catch (feet snap on landing), and there's no "frontside/backside" in the powerslide name. |

## Stomping out of manuals with the opposite trigger

| Beatrice's words | What was done |
|---|---|
| "Make it so you can stomp manuals with the opposite trigger held full without the other" | In a manual (started with LT, the back foot), pushing **RT all the way (> 0.95) while LT is off (< 0.1)** ends it as "Manual … s · Stomp out". In a nose manual it's the mirror: **LT full with RT off**. Partial presses still just balance as before (tested: RT at 0.7 kept the manual going; LT+RT both held kept the nose manual going). Ignored for the first 0.2 s, like the balance push. Regular stance swaps the triggers, so it follows stance. The board slaps flat over 0.09 s instead of snapping. Casper/primo still stomp with LT + RT. Headless test: both cases gave "Stomp out". |

## Tricks out of casper / primo, rail whip, toe spin

| Beatrice's words | What was done |
|---|---|
| "Okay and we need to be able to do tricks out of primo and casper same deal, same controls / The tricks change to add an extra turn or whatever" | While in a casper or primo, the normal trick book works (A pops, chains as usual, nollie too). The pop remembers where the board was (`S.popFrom` → `tr.from`) and every flip gets the extra rotation it needs to come back onto its wheels (`fromTurns`/`boardRoll`): **casper** = flip + ½ turn in the flip's direction (kickflip = 1½ turns); **primo** = flip ± ¼, rounded to land upright, so which way you flip matters (¾ or 1¼ turns). **A alone = "Casper pop out" / "Primo pop out"** (rolls back over the short way). Names are "Casper kickflip", "Primo tre flip", etc. (placeholders). The instant B/X flip-out on the ground was removed so B/X can start chains like always; LT+RT still stomps out. |
| "shuv it by itself in rail (primo) is a rail whip (fair?)" | A shove-it with no flip out of primo keeps the board on its rail and lands back in primo: "Rail whip" (360 version "360 rail whip"). Same thing out of casper lands back in casper: "Casper shove-it". |
| "and I want to add stuff like toe spin (you stand on one wheel and spin in a circle on it" | In a nose manual, **right stick left/right = Toe spin**: the board pivots around the front wheels (the nose point stays put), speed bleeds off, steering is off while spinning, the manual balance keeps going. In a regular manual it's a "Tail spin" around the back. Shows "Toe spin 180/360/540…" live, logs it when you let go. New slider `toeSpin` (9 rad/s). Right stick was used because the left stick already steers manuals. |
| "Um idk what to do about the flips tricks specifically to make it feel realistic or if the same controls is the right move etc" | Went with same controls + automatic extra rotation (above), so nothing new to learn; open to change after testing. |

Headless tests: casper A → "Casper pop out", landed upright; casper A B → "Casper kickflip", upright; primo (both sides) A B → "Primo kickflip", upright; primo X A → "Rail whip", landed back in primo; nose manual + right stick → "Toe spin 360" (430° turned).

## Toe spin correction, catching out of primo

| Beatrice's words | What was done |
|---|---|
| "That's not a toe spin" | The right-stick spin in a manual was renamed **"Pivot"** (back wheels) / **"Nose pivot"** (front wheels) and its slider "Pivot". The name "Toe spin" is now free for the real trick. |
| "In primo, you maybe can double tap b / or something like that? let's discuss" | Not built yet. Under discussion: what exactly the toe spin is (which wheel, which foot, board stays in primo?) and its controls (B B in primo proposed by her). |
| "Also make it so if you flip out of primo, that in order to casper or primo you must manual catch it" | Already how it works; verified headless: primo kickflip with no catch → lands on its wheels; caught (LT) a quarter in → "Primo kickflip to casper"; caught half way → "Primo kickflip to primo"; same from the other rail. Only a shove-it with no flip (rail whip) stays in primo on its own. |
| "Then we'll add air rotations and fakie" | Queued for after the toe spin discussion. |

## Toe spin (X X in primo)

| Beatrice's words | What was done |
|---|---|
| "Should it actually be double tap X (fastplant lets off the back foot like that too)" | Agreed, X X (second X within 0.35 s) while in primo starts the toe spin instead of chaining (so it never fastplant-pops from primo). Regular stance swaps X/B like everything else. |
| "And yeah you spin on the axis of the axle" | In primo the axles stand vertical, so the board spins around the **front axle** (the front axle point stays put in the world, `stepToe`). Front foot stands on the **top front wheel** (checked: the wheel on the up side, ~0.2 m higher than the other), back foot comes off and is held up behind. Spin direction: the way the left stick leans at the start, otherwise your natural way for that rail side. Holding the left stick keeps feeding the spin (capped at 1.6× start speed); otherwise it winds down (start speed `toeSpin` slider, 9 rad/s, ~4 s / ~1080° with no input) and drops back into a plain primo. Balance is much steadier while on the wheel. Shows "Toe spin 180/360/…" live and logs the total. A still pops out, LT+RT still stomps out. The old manual spin now has its own slider (`pivotSpin`). |

Headless: primo → X X → "Toe spin", turning; wound down after ~4 s back into primo, logged "Toe spin 1080"; screenshot checked.

## Toe spin fixed, dark catch, rail catch, primo slide, coconut wheelie

| Beatrice's words | What was done |
|---|---|
| "Should it actually be double tap X (fastplant lets off the back foot like that too) / And yeah you spin on the axis of the axle" | (Previous entry.) X X in primo. |
| "for a toe spin, the board stays stationary and you spin on the wheel" | Fixed: the board no longer turns or moves (yaw unchanged, it just stops); only the rider turns (`toeS.a` added to the rider frame in `riderPose`), standing on the top front wheel with the hips over it and the back foot held up behind, turning with the rider. Tested: board yaw moved 0.0°, rider turned 167° in 0.33 s. |
| "How do we add coconut wheelie?" | Researched (Braille / Freestyle Knowledge Base / Wikipedia): a coconut wheelie is like a primo slide but the board is held up on the edge of its wheels and rolls; the deck never touches. Added as balance type `coco` (board tilted 70° onto its side wheels, rolls without the primo drag). Ways in: **land a rail catch while still holding the catch trigger**, or **in primo, hold one trigger while moving (> 1 m/s)** to rock up onto the wheels. Let go of the trigger → drops down onto the rail (primo). A pops out (counts as from primo), LT+RT stomps out. Open to a different input. |
| "And improve how primo and dark catch work" | **Dark catch:** catching upside down in the air is now named "… dark catch" (e.g. "Kickflip dark catch"), the board stays held upside down under the feet; **in the air, B / X flicks it back over** (kickflip / heelflip way, a half turn over 0.18 s) → "Kickflip dark catch to kickflip"; land it still dark → casper. **Rail catch:** catching on its side is "… rail catch"; B / X in the air flicks it back onto its wheels the short way; land it → primo (or coconut wheelie if the trigger is still held). **Primo:** now a real slide: scrubs speed (`primoDrag` slider, 2.2 m/s²), the board chatters slightly while sliding, balance wobble on the rail halved. |

Headless: toe spin (board still, rider turning); kickflip caught upside down → "Kickflip dark catch" → B → "Kickflip dark catch to kickflip", landed on its wheels; kickflip rail catch with LT held through the landing → coconut wheelie rolling at 2.87 m/s; let go → Primo, slowing (2.09 m/s). Screenshots checked.

## Impossibles

| Beatrice's words | What was done |
|---|---|
| "Okay, so how does the impossible fit into my control scheme?" / "but what about front foot vs back foot impossible, etc? / But A then Y doesn't really signify the 'wrap' / When my game has so far really been a re envisioned flick it system for arcade controls" / "Hmm, could it be like X A Y?" | Discussed: the scoop (X/B before A) continuing into Y = the scoop keeps going and wraps. |
| "XAY back foot impossible / BAY Front foot impossible / and then there's nollie variant too right? / so / Y / then BYA / and XYA" | Built (`impossible()`): after X A or B A (360 versions too), Y in the flick window (on the way up, before any flick) turns the shove-it into a wrap: the started shove is taken back and the board does a full end-over-end turn (0.43 s, ease-out) **about the foot**: X A Y = **Impossible** (back foot, around the popping foot), B A Y = **Front foot impossible** (around the other foot). Nollies: Y held, then X Y A = **Nollie impossible**, B Y A = **Nollie front foot impossible** (A does Y's job, as always; the popping foot is the front one). Feet lift off like a flip while it wraps; gravity eases while it's turning; landing before it finishes = sketchy. Y after a flick is still a double (X A B Y = Varial double kickflip unchanged). Tested all four names + full 360° wrap ending level; plain X A and X A B Y unchanged; screenshot checked. |

## No-comply variations

| Beatrice's words | What was done |
|---|---|
| "Add no comply vars too" | Checked what already worked after B B (no-comply): kickflip, shove-its, varials. Fixed what didn't: **held set-ups** (B B, X held, A = no-comply 360 shove-it; B B, X held, A, B = no-comply tre; B B, B held, A, X = no-comply laser flip) used to run out of time (the board landed before the A and then popped a separate trick). Now the no-comply/fastplant add window is twice as long (0.6 s), the board hangs (gravity ×0.3) while a set-up is being pressed, the added trick gets more lift (pop ×0.55) and its turn is capped at 0.5 s, so held ones land clean. **Names** drop the "pop": No-comply shove-it, No-comply frontside shove-it, No-comply 360 shove-it, No-comply frontside 360 shove-it, No-comply varial kickflip, No-comply tre flip, No-comply laser flip (same for Fastplant …). **Impossibles:** B B, X A Y = No-comply impossible; B B, B A Y = No-comply front foot impossible (a Y while the add is still waiting resolves it first). **Doubles** keep the prefix in front: B B, X A B Y = "No-comply varial double kickflip" (was "Double no-comply varial kickflip"); also fixed for Big ("Big double kickflip"). Tested every combo listed plus the normal ones (A B Y, X A B Y, X A Y, Xh A B) unchanged. |

## Michelle (placeholder skater)

| Beatrice's words | What was done |
|---|---|
| (uploaded `Ch03_nonPBR.fbx`) "Let's do it, it'll be easy as cake / and for now, we'll put Michelle in the game" | Checked the file first: it's Adobe Mixamo's character Ch03 ("Michelle"), not CC0. Flagged that against her earlier rule ("No Mixamo", "I do NOT want licensed material in my game") and that the repo is public. |
| "I think it's okay since it's a placeholder" | Added as a placeholder. Conversion: the FBX was loaded with three.js's own FBXLoader in headless Chrome and exported with GLTFExporter (animation dropped, normal/specular maps dropped, diffuse 1024 px JPEG) → `skate/michelle.glb`, 4.7 MB (84k verts). The 20 MB FBX is **not** in the repo. (A prebuilt FBX2glTF binary from npm was blocked by the session's safety check, so the in-browser converter was used instead.) Driving: `riderPose` now records every joint into `J` (hips, chest, neck, head, both hips/knees/ankles/toe directions, shoulders/elbows/wrists); `michellePose()` aims her bones at them each frame (hips/spine/neck/head turned to the body's facing; upper/lower arm and leg aimed from their T-pose directions; feet aimed toward the toes, a bit down; pelvis placed on the IK hips). She's scaled so her legs match the IK legs (0.88 m). Goofy puts her right foot forward, regular her left. First-person view still shows the box shins/shoes (she's hidden so the camera isn't inside her head). Settings: "Michelle (placeholder skater)" checkbox (store key `michelle`, on by default); off = the old built-in skater. Screenshots checked: standing, other angle, kickflip, nose manual. |

| "Depending which way she's facing on the map, her butt goes flat" | Cause: legs and arms were swung straight from their T-pose world direction, which keeps the T-pose twist (facing +z). When she faced another way the thighs stayed twisted toward +z against the turned hips and the skin around the hips collapsed. Fix (`aimBone(n,dir,qb)`): the rest pose is first turned with the body (hips turn for legs/feet, chest turn for arms), then swung onto the target. Checked headless at headings 0°, 90°, 180°, 270°: identical shape every time. |

## Michelle's feet and the no-comply turn

| Beatrice's words | What was done |
|---|---|
| "First of all, make her feet have realistic placements on board / casper has the front foot under / primo has both feet over the trucks" | Measured her foot at load: ankle 0.14 m above the sole, 0.135 m ankle to ball. Her ankle target is now the standing surface + 0.14 m along its normal, moved back toward the heel by half the foot, so the shoe (not the ankle) is centered where the box shoe was. **Her legs are now solved with their own 2-bone IK** from her real hip joints with her own bone lengths (before, the IK skater's leg directions were copied from his hip positions, which pushed her feet off the heel edge). **Casper:** front foot hooked under the nose (ankle ~5 cm below the grip at 0.22 m, checked numerically), back foot standing on the up-facing underside of the tail. **Primo / coconut wheelie:** both feet on the up-facing rail directly over the trucks (±0.235 m). Riding feet: front just behind the front bolts, back on the tail, now sitting on the deck. Not applied in first-person (box shoes there) or during a toe spin. |
| "And for no comply, she needs to rotate her body a bit" | The planted no-comply body turn is up from 0.6 to 0.7 rad, and her shoulders open a further 0.3 rad toward the nose beyond the hips (`J.nc` → chest facing). |

Screenshots checked: riding (two angles), casper (two angles + numbers), primo, no-comply.

## Flip rolls ("kickflip rotations")

| Beatrice's words | What was done |
|---|---|
| "I wanna add the dorkiest thing ever / Kickflip rotations / ABY double / ABYX triple / AYXA quad / ABYXAB quintuple / then push that then get back to what you were doing" | Read "AYXA quad" as A B Y X A (the roll continued), matching the other lines. After a double, rolling the thumb on around the face buttons adds a flip per press (`rollPress`, `tr.rollNext`): **kickflips roll B → Y → X → A → B**: A B Y = Double, A B Y X = Triple, A B Y X A = Quadruple, A B Y X A B = Quintuple kickflip (max 5). **Heelflips roll the other way** (my extension, not asked): A X Y = Double, A X Y B = Triple, A X Y B A = Quadruple, A X Y B A X = Quintuple heelflip. Works on anything with a flip: varials ("Varial quadruple kickflip"), tres ("360 quintuple flip"), no-complys ("No-comply triple kickflip"), nollies (A and Y swapped as always: Y held, then Y B A X Y = "Nollie quadruple kickflip"). Each added flip re-times the rest of the rotation (≈0.22 s per remaining turn) and adds a bit of float (pop × 0.26 + 0.07 per flip) so a quintuple lands clean off flat. Wrong button in the roll does nothing (A B X stays a kickflip; A B Y Y stays a double). Also fixed: no-comply doubles/rolls named themselves twice ("triple triple") because the base name wasn't kept. Headless tests passed for each line above. |

## Air rotations and fakie

| Beatrice's words | What was done |
|---|---|
| "Then we'll add air rotations and fakie" / (my proposal: left stick in the air spins you and the board; snaps to the nearest 180 on landing; a 180 rolls away fakie; names like Half-cab, Full cab) / "So, air rotation, grinds, and vert" | **Air rotation:** in the air the left stick now spins rider + board together (`S.rot`, up to `airSpin` 7 rad/s ≈ 400°/s with the stick all the way, eases in/out), replacing the old slow air steer. Landing snaps to the nearest 180°; more than ~28° off shows "sketchy: under-rotated". **Fakie:** the sim already kept rolling the way you were going, so after an odd number of 180s you roll backwards; `isFakie()` reads that at the pop. **Names at the landing** (`rotName`): Frontside / Backside 180, 360…; Frontside flip / Backside flip (180 kickflip), Frontside / Backside heelflip; "Backside 180 varial kickflip" etc.; Nollie frontside 180 …; Fakie ollie / Fakie kickflip; **Half-cab = fakie backside 180, Full cab = fakie backside 360** (frontside versions "Frontside half-cab" / "Frontside full cab"), e.g. "Half-cab kickflip". Researched: Wikipedia "Frontside and backside" (riding fakie or nollie keeps the same rotation direction as normal; goofy clockwise = frontside), Wikipedia "Caballerial" and MasterClass (half-cab = fakie backside 180). Frontside/backside is decided by the spin direction for your stance, not by travel. New slider "Air rotation". Headless: ollie + stick right → Frontside 180 → rolling fakie; fakie ollie → "Fakie ollie"; fakie + stick right → "Frontside half-cab" → rolling forward again; kickflip + stick left → "Backside flip". |

## Spin from the pop

| Beatrice's words | What was done |
|---|---|
| "Also can you make spin attached to pop as well" | Holding the left stick as you pop now starts the spin with the pop, at full speed × `popSpin` (1.3, new slider), and keeps that speed while the stick stays held the same way (`S.rot.wind`); in-air stick control still works as before (let go or reverse and it follows the stick). Headless: stick held through the pop turned 52° in the first 0.1 s vs 16° when the stick only came in after the pop. |
| "No / RT + LT does a grind and then the face buttons modify it but then idk there's a gap in consistency between lt and rt for manuals and face buttons for grinds idk" | My grind proposal rejected. Grind controls under discussion, nothing built yet. |

## Grinds and slides

| Beatrice's words | What was done |
|---|---|
| "No / RT + LT does a grind and then the face buttons modify it but then idk there's a gap in consistency between lt and rt for manuals and face buttons for grinds idk" | Proposed closing the gap with one rule: triggers = feet = which wheels carry you (manual on the ground, grind on a rail); X / B = tip the board heel / toe side, the same sides they mean in flips; modifiers only count as you lock on, like catches. |
| "Let's do it" | Built. **The spot:** a concrete slab at wheel height (the board floats above the grid, so the slab sits where the wheels are), a 5 m ledge (0.42 m, angle iron on both top edges, x 4–9, z −2.9…−2.4) and a 6 m flat rail (0.36 m, x 4–10, z 2.6). You can ride and land on top of the ledge and roll off it; you bump off the ledge sides and the rail when rolling into them. **Lock-on** (`tryLock`): falling, over (or crossing) a line, the right height, and the board either aligned (< 34°) or sideways (> 57°). Aligned needs a trigger: **LT + RT = 50-50, LT = 5-0, RT = Nosegrind**; with **X / B held** at lock: back truck → **Smith** (front truck down the outside) / **Feeble** (front truck over the obstacle); front truck → **Crooked** (angled to the outside) / **Overcrook** (angled over it). Which one depends on which way X/B tips you relative to the obstacle (heel side for X, toe side for B, so it follows stance and facing). **Sideways** locks on its own: **Boardslide** (nose over the far side) / **Lipslide** (tail over); with LT / RT → **Tailslide / Noseslide**. Frontside / Backside from whether your toe side faces the obstacle. A board still mid-flip, or caught upside down / on its side, doesn't lock. **While grinding:** the board sits on its truck / deck on the line (5-0 nose up, nosegrind tail up, smith nose down and angled, etc.), slides along it losing speed (`grindFric` 0.6, `slideFric` 1.5 m/s², new sliders), and tips like a manual: the left stick leans against it; past the limit you fall off the side. **Changing triggers switches the grind** (50-50 → 5-0 by letting go of RT); letting go of both keeps what you're in. **A pops out** with any trick chain (A B = kickflip out etc.); running off the end drops you off. The face buttons are normal while locked. Also: a stomp (LT + RT) only slams the board down if it was still turning, so holding both for a 50-50 on a plain ollie doesn't slam you. Headless tests + screenshots: ledge 50-50, 5-0, overcrook (RT + X), smith (LT + B), switch 50-50 → 5-0, kickflip out; rail 50-50 and a sideways lipslide; no triggers = lands on top of the ledge. |

## Spin only from the pop

| Beatrice's words | What was done |
|---|---|
| "I don't want to be able to modify airspins / the rotation from the pop should carry its own momentum" | Removed all in-air stick control of the spin (and the "Air rotation" / "Spin from the pop" sliders). The left stick as you pop picks the spin: past 0.3 = a 180, past 0.85 = a 360, its sign = the direction. The spin leaves at one steady speed worked out from the jump's air time (`airTime`, finishing at 94% of it) and carries through untouched. Headless: half stick at the pop → Frontside 180; full → Frontside 360; stick only in the air → plain Ollie; half at the pop then the opposite way in the air → still Frontside 180; kickflip with half stick the other way → Backside flip. (Off a ledge or later on vert the air is longer than a flat jump, so the board will still be turning at the flat-ground rate; to revisit with vert.) |

## Vert (mini-vert ramp)

| Beatrice's words | What was done |
|---|---|
| "Ha, works for me! let's do all of that and use what can to learn about vert, air control etc https://github.com/SK8-ENGINE/skate-3-rust-engine" | Checked the repo first: it's a function-by-function recreation of Skate 3 from disassembly (source comments cite EA binary addresses, "Verified against both open IDA databases"), licensed GPL-3.0. Told her I wouldn't take code or numbers from it (same situation as the erased THPS port; GPL would also bind her site). |
| "Please learn from the skate 3 repo, it will save us time / Skate is just as generic as thps now" | Read its design notes for **ideas only** (no code, no constants): its `docs/physics/quarter-pipe-transition-input.md` describes leaving a vert wall with the launch aimed up, steered in/out by the stick, with a slight inward bias at rest, so straight airs come back in. Implemented my own version of that idea (below). Its module list also names things worth doing ourselves later: pumping, ground-orientation smoothing, anti-flip, speed wobble. |
| (vert, from the plan she approved: "a big quarter-pipe ramp with real transitions, airs out of the coping, coming back down fakie unless you spin") | **The ramp:** two quarter pipes facing each other behind the start (x −23…−9): 2.4 m radius transitions, 0.3 m of vert, 2.7 m tall, 4 m flat bottom, 5 m wide, 1.2 m decks, steel coping; the flat bottom is open at the sides so you roll in from the side; the slab was extended under it. **On the ramp** the sim runs "unrolled" (S.pos.x = distance along the surface, `S.rm`), so pushing, carving, manuals and every trick work unchanged; gravity pulls along the slope (`g·sin(angle)`); the board and rider are drawn on the real curve, tilted to it (pivot = tilt × heading); the camera and sun follow the drawn board (`WPOS`). Walls at the sides of the transitions; decks are ground; **rolling off a deck over the coping = "Drop in"**. **Leaving:** over the coping, or popping near the top, the launch is aimed up (my version of the idea above): left stick forward leans you out over the deck, back leans you in, at rest a slight lean in; speed is kept and a pop adds 45% of its usual push there. Low on the ramp a pop goes mostly straight up. **Coming back:** wherever the board meets the transition or the wall it re-attaches and keeps the speed that runs along the surface, so a straight air comes back **fakie**, a 180 comes back forward, a 360 comes back fakie. **Spins** still come only from the stick at the pop, but the air time is now worked out by flying the jump ahead to where it really lands (ramp, deck, ledge or flat), so a pop spin finishes on time off the ledge and on vert too. Fakie is read before leaving the ramp. Headless: roll off the coping → 0.4 m air → back in fakie; pop with stick .6 → "Frontside 180", 1.1 m above the coping, lands forward; full stick → "Frontside 360", lands fakie; kickflip at the lip lands. |

## Vert feel pass (ideas from the Skate 3 notes, our own code)

| Beatrice's words | What was done |
|---|---|
| "We aren't taking code from it" | Agreed: reading it to see how things behave, then writing our own. |
| "do both" (a vert feel pass, then the e-BMX) | Studied the repo's pumping and speed-wobble modules for the concepts only (pump force comes from the body working against the curve, scaled by how fast the surface normal turns; wobble is a speed-driven truck tilt). Built ours: **Pumping:** on the curved part of a transition, left stick forward = stand up against the curve, adding speed in the rolling direction at `pump` × stick × speed / radius (new slider, 0.9). Pushing is off on slopes (you can't push on a transition). Headless: from 4 m/s with no input you die out (1.3 m high, 1.9 m/s after 10 s); holding forward pumps you up into airs (4.7 m high, 6.5 m/s). **Landings line up:** at the top of an air the landing is predicted (`predictLand`, same flight as the spin timing), and on the way down the board tips toward that surface's angle, so ramp-to-flat or flat-to-ramp landings don't snap. **Speed wobble:** past `wobbleAt` (7.5 m/s, new slider) the board starts to shimmy side to side, worse the faster; holding the stick back (crouch) calms it to 30%. |

## The 2-stroke e-BMX (first version)

| Beatrice's words | What was done |
|---|---|
| "Maybe an electric BMX that sort of handles like a snowmobile / Could be like a bastardized 2 stroke bmx lol" / "Well, naturally the controls for feet remain LT and RT since the bike has foot controls / Boom" / "nah so RT are like gas , brake, and reverse / because / The face buttons have enough buttons to cover hands too and they just count as tricks" / "Should it be RS to lean" / "Ha, works for me! let's do all of that…" / "do both" | Built on the practice page. **V key / View (Back) button** swaps board ↔ bike (resets any trick state). **Model:** procedural 20" BMX in teal with chrome fork, bars and pegs, a red tank on the top tube, a motor box with a finned "cylinder" at the cranks and a chrome expansion chamber snaking back under the seat (the bastardized 2-stroke look); wheels spin with speed, front wheel turns with the bars. **Controls:** RT = gas, analog, through a two-stroke powerband (`power(r)`: ~22% at low revs, hits hard between 50–78% revs, tails off at the very top; revs chase the trigger quickly, fall slower); LT = brake, held at a stop = reverse (up to 2.4 m/s; it's electric); left stick = bars; right stick = body: pull back = wheelie (power hits also lift the front; gravity holds it until past the ~60° balance point; past 83° = "Looped out"), push forward with the brake on = stoppie (past 60° = "Endo"), sideways = weight thrown for a tighter carve, and **on the gas in the powerband with your weight thrown the back steps out** (tyre grip drops from 10 to 1.3 = the snowmobile slide); locked rear brake at speed also slides. **Air:** right stick tips the bike nose up / down; land too nose-up = "Looped out", too nose-down = "Bailed over the bars"; a small wheelie landing rolls on. **A = bunny hop** (stick back while hopping lifts the front first). Rides the ramp, the ledge top and the slab with the same physics core as the board (ramp unrolling, landing prediction/tilt, decks, drop-ins); no grinds on the bike yet. Camera right-stick look is off on the bike (the stick is your body). **Rider:** Michelle stands on the pedals, hands on the grips (arm IK), leans with the bike and shifts back in wheelies. Sliders: power, top speed, bunny hop. Headless: half gas 1 s → 0.7 m/s (soft), full gas 1.5 s → 7.9 m/s (hits); gas + pull → wheelie → keep pulling → "Looped out"; hop + land; brake to stop then reverse to −2.4 m/s; drift slip 0.52 rad with weight thrown on the gas. Screenshots checked. **Not yet:** face-button tricks (barspin, tailwhip…), peg grinds, engine sound, a better riding pose. |

## Caspers removed

| Beatrice's words | What was done |
|---|---|
| "I'm gonna remove casper tricks, fair?" / "Well, it's also annoying to catch the board and I feel the game could live without caspers almost entirely" / "Idk, it seems to make sense that trying to force a grind before the trick is over would do that" | Kept catching as it is (a trigger mid-trick catches the board, which she agreed makes sense when forcing a grind early). Removed casper: a board caught upside down (dark catch) must be flicked back over in the air (B / X); landing it still upside down is now a bail ("Bailed: landed it upside down", speed cut to 20%) instead of rolling into a casper, so casper and the tricks out of it can't be reached any more. Primo, rail catch, coconut wheelie and toe spin are unchanged. The casper code is left in place but unreachable. |

## Darkslides replace coconut wheelies

| Beatrice's words | What was done |
|---|---|
| "I have an idea / maybe dark slides replace coconut wheelies for rails" | **Coconut wheelie removed** (no more rail-catch-with-trigger-held or one-trigger-in-primo entry; code left unreachable). **Darkslide added:** a board caught upside down (dark catch) that comes down aligned on the ledge or rail locks into a **Darkslide** with no trigger needed: board upside down, grip on the edge, feet standing on the trucks of the upturned board, slides with slide friction and the usual balance. **Out:** A pops it back over ("Darkslide pop out"); any flip out gets the extra half turn automatically (A B = "Darkslide kickflip", 1½ turns), reusing the old "tricks from upside down" logic. Riding off the end still upside down = "Bailed: came off the darkslide upside down" (so does landing a dark catch on flat). Headless: kickflip, LT halfway (upside down) over the ledge → Darkslide; A → Darkslide pop out (lands); A B → Darkslide kickflip (lands); off the end → bail. Screenshot checked. |

## Coconut wheelies back (easier), her tune as the defaults, board on the ground

| Beatrice's words | What was done |
|---|---|
| "No, I want coconut wheelies and casper disasters" | (Casper disasters: looked up, a freestyle trick from a 180 casper gone wrong per the Freestyle Knowledge Base; nothing built yet, waiting on her.) |
| "Sorry, maybe I misread about coconut wheelies / but I do want them to be easier to get in the game and balance them" | **Coconut wheelies restored and easier:** in primo, hold **either trigger** (or both) while rolling faster than 0.4 m/s (was: exactly one trigger, > 1 m/s), or land a rail catch still holding a trigger. Let go of the triggers → back down onto the rail. **Balance:** on its side (primo and coconut) the triggers just hold it up and the **left stick leans against the tip**; a coconut wheelie is steadier (55% as tippy, tips more slowly over time, 1.7× the tip limit). Headless: primo + LT → coconut wheelie; balanced with the stick 5 s+ and still up; with no stick it lasts ~3.8 s. Darkslides stay. |
| (3 screenshots of her Tune sliders) "refer to those images as to what created a 4/10 feel for me but it was the best I could get" | Made her values the **defaults**: push speed 14, push strength 8, rolling loss 1, carve grip 5.9, turn 2.1, pop 6, gravity 12, float 0.7, flip time 0.69, chain window 0.1, rocket 0.85, pop snap 0.12, level-out 0.5, powerslide 5, e-BMX power 18 / top 25 / hop 6, pumping 1.3, wobble at 12, toe spin 18, pivot 9.5, flick grace 0.12, hold for 360 0.14 (the rest were already default). Widened every slider she had pinned at its end: push speed → 24, push strength → 16, rolling loss → 2.5, pop → 10, gravity → 24, level-out → 1, bike power → 40, bike top → 45, bike hop → 10, toe spin → 36. She'd pulled **hover** to its minimum, so the board now sits on the ground (wheels on the floor; the hover slider is removed; the slab, ledge, rail and ramp sit on the floor). Her saved settings on her device are untouched. Asked what still feels off to get past 4/10. |

## Her second tune

| Beatrice's words | What was done |
|---|---|
| (screenshot of her Feel sliders, no text) | Made these the new defaults: push speed 14, push strength 8, rolling loss 1.01, carve grip 8, turn 3, pop 1.5, gravity 11.1, float 1, flip time 0.45, chain window 0.1, rocket 0.65, pop snap 0.15, level-out 0.3, powerslide 1.5. Widened the ones she pinned: carve grip → 16, float → 1.5, pop down to 0.6, powerslide down to 0.2. Asked what's still off. |

## Rapid combos

| Beatrice's words | What was done |
|---|---|
| (asked what still feels off) "rapid combos" / (asked whether she meant chaining back to back or a combo score) "the reason why i tweaked it" | Read as: she shrank the pop and sped up flips only so she could chain tricks quickly, and the game should allow that without having to wreck the feel. Three changes: **1. Landing buffer:** A / B / X pressed on the way down that the air can't use are kept, and anything pressed within `buffer` (0.22 s, new slider) before touching down is replayed the moment you land: A still held = you're crouched ready, let go to pop; A already let go = it pops right on the landing; X / B become the next trick's set-up. **2. Tricks always finish before landing** (`fitToAir`, toggle slider "fit"): the landing time is predicted (same flight as the spin timing) and a flip / shove / impossible that would still be turning gets re-timed from where it is to finish just before touchdown, so small pops never land "sketchy". **3. An A on the way down is no longer a Big ollie upgrade** (only while rising), so it's free to be the next pop. Headless with her tune (pop 1.5, gravity 11.1): five kickflips in a row with the next A pressed in the last few cm of each fall: back in the air 25 ms after every landing, all clean; a tre flip off a 0.52 s jump finished clean. |

## Realistic flip limits

| Beatrice's words | What was done |
|---|---|
| "Limit the amount of kickflips or heelflips per trick realistically / for example / quintuple kickflip / palpable / 360 quintuple flip / less so" | Per-trick caps (`FLIP_CAP` / `flipCap`), applied to doubles and flip rolls: **Kickflip / Heelflip 5**; **Big kickflip / Big heelflip, Varial kickflip / Varial heelflip, Inward heelflip 3**; **Hardflip, Tre flip, 360 inward heelflip, Laser flip, 360 hardflip 2** (my judgement calls); off a no-comply, fastplant, darkslide or primo, 3 at most; nollies use the same caps. Presses past the cap just do nothing. Headless: A B Y X A B = Quintuple kickflip; A X Y B A X = Quintuple heelflip; X A B Y X A stops at Varial triple kickflip; X held A B Y X A B stops at 360 double flip; B A B Y X stops at Hard double kickflip; X A X Y B = Inward triple heelflip; B held A X Y B stops at Laser double heelflip; B B A B Y X = No-comply triple kickflip. |

## Feet stay off through multi-flips

| Beatrice's words | What was done |
|---|---|
| "can you make the feet stay off the board during them too" | The feet's off-the-board timing used the trick's start and the *latest* single flip duration, so after doubles / rolls / re-timing it ran out early and the feet came back down while the board was still flipping. Now it runs from the pop to when the whole trick (every extra flip, spin or wrap) actually finishes (`trEnd`), and with two or more flips (or an impossible) the feet stay off until ~86% of the way (single flips still catch at ~68%); the no-comply planted foot also stays planted while the trick is still turning. Headless: quintuple kickflip, feet stayed 6–35 cm above the deck the whole way until it finished at 0.52 s. |

| "I can still see them wrapping around attached to the top of the board" | Cause: a foot that's only part-way off the board was still blended toward its "on the board" spot, and that spot turned with the flipping board, so the foot got carried round. Now, while the board is flipping or wrapping in the air, those spots are worked out on a level board (only the shove-it turn kept), so the feet hover and come back flat; the flip always ends level, so nothing jumps when it switches back. Screenshots through a triple kickflip: feet stay above the board while it turns under them. |

## Impossible and no-comply animation fixes

| Beatrice's words | What was done |
|---|---|
| "so most of the animations are pretty damn good aside from impossibles, and no complies need more blending when they finish too" | **Impossibles:** the board now turns about a point on the deck exactly under the wrapping foot (back foot for an impossible, the other for a front-foot one; nollies swapped), so that foot is the axle the board wraps round; the wrapping foot stays with the board and the other foot lifts clear (12 cm up) until it's nearly round; the wrap turns evenly (ease in-out) instead of fast-then-hanging. Checked it finishes before landing with her tune (pop 1.5): done at 0.48 s, lands 0.55 s. **No-complies:** the planted foot now stands on the real ground (it was aimed 32 cm below the deck, a leftover from the floating board, which made the leg stiff and straight); the plant and the body turn ease out over the catch and the landing (fast in, ~0.3 s out) instead of snapping back the frame you land, and the planted foot is remembered on the board's frame so it comes back onto the deck as you roll away. Screenshot sequences checked for both. |

## Sketchy instead of bail

| Beatrice's words | What was done |
|---|---|
| "I don't want to bail because of accidental caspers either, though I do want a skill curve" | Landing a board that's still upside down (a dark catch not flicked back, or coming off a darkslide upside down) is no longer a bail. It's a **sketchy** landing: the trick is logged as "… (sketchy)", the board kicks back over under you (0.3 s roll), you crouch and wobble for ~0.6 s, and you keep only `sketchyKeep` of your speed (60%, new slider). The skill curve: flicking it back over yourself in the air (B / X) is the clean version with full speed. Headless: kickflip caught upside down, landed → "Kickflip dark catch (sketchy)", speed 4 → 2.2, wobble fades out within 0.6 s, rolling normally after. |

## Landing into manuals

| Beatrice's words | What was done |
|---|---|
| "And how do we make it so we can land in a manual not just coconut wheelie / It's like I want to land in a manual but I can only engage coco wheelies above ground" | Cause: in the air a trigger is a catch, and on the ground a manual only started on a fresh press (and a fresh LT right after landing is a revert), so a trigger held from the air into the landing did nothing unless the board was on its side (→ coconut wheelie). Now: landing on the wheels with **one** trigger already held from the air goes straight into a **manual (LT, back foot)** or **nose manual (RT, front foot)**, shown as e.g. "Kickflip to manual"; regular stance swaps the triggers as always. Both held (stomp) = no manual. Pressing LT fresh just after landing is still a revert. Not on the ramp or out of a grind. Headless: ollie + LT held → manual; kickflip + RT held → nose manual; kickflip + LT → manual; LT pressed after landing → revert. |

## "Free vert" from her own Ironclad spec

| Beatrice's words | What was done |
|---|---|
| "Can we try a larger skate map btw / and there's stuff for vert and a few other things in ironclad I did write myself like falling back into ramps" | Looked in her local `Ironclad/crates/skate_sim`: most of it is the THPS 3+4 / reTHAWed port (doc comments cite retail function addresses like `0x1414b3680` and `reTHAWed.exe`), so nothing was copied from that; told her so. Took only the parts marked `src: spec` (hers): **free vert**: any face steeper than 50° counts as vert when you leave it going up (new slider `vertDeg`, was a fixed ~52°), the launch drops the speed off the ramp so you go up and come back down (already done this way), and **above the coping you're held on the ramp's side so you fall back in** (her `hold_vert_lip`; ours: `S.vertLip` clamps you 15 cm inside the wall line and kills speed outward while you're above the coping). Leaning out on purpose (stick forward ≥ 0.5 at the lip) still lets you go over onto the deck. Note: with her current tune (rolling loss 1.01, gravity 11.1, pop 1.5) a plain run from the flat bottom no longer reaches the 2.7 m coping; pumping (stick forward through the curve) gets you there. Headless with the old feel values: roll off → back in fakie; pop + 180 → back in forward; lean out → onto the deck. |

## Park as data + sloped ground (started), powerslide side, no-comply tricks

| Beatrice's words | What was done |
|---|---|
| "Can we try a larger skate map btw" | Started a bigger park and the groundwork it needs: everything is now data (`BOXES` flat blocks with optional grindable top edges, `BANKS` flat slopes, `RAILS` flat or sloped bars), ground height = the highest piece under you (`groundH`), sloped ground pulls you down it, the board tilts to it, rolling off the top of a kicker launches you with the rise it gave you, popping going up a bank adds that rise, stairs drop you step by step, and anything more than a 9 cm step higher than where you're rolling blocks you (generic bump replaces the old ledge/rail bumps). Rails can be sloped (handrail): you lock at the bar's height there and gravity pulls you down it. The vert ramp moved to x −20, z −14. Default layout: low ledge, long ledge, manual pad, bench, a platform with five stairs + handrail and a bank up to it, a kicker, a big bank with a deck, a funbox with a rail, two flat rails. |
| "can you swtich the sides powerslides are on" | Powerslide now kicks the board out the other way (stick left/right swapped). |
| "the no comply tricks aren't doing great / like too fast and also how the back foot is attached" | Two causes: the "tricks finish before landing" timing used a landing time cached from before the no-comply trick's extra lift, so it squeezed the flip into ~0.15 s; and the added trick's own duration was capped at 0.5 s. Now the landing time is re-predicted every step, a no-comply / fastplant trick gets real lift (at least 2.4 m/s up) and lasts at least ~flip time, and the back foot (the one that flicks in a no-comply) lifts 16 cm clear and stays off until the board's nearly round. Screenshot sequence checked: flip now ~0.3 s with the foot clear. |
| "also, stop if it's gonna take 2 hours. give me a skate park creator instead, I could place it all myself in like 5 minutes" | Stopped hand-building; the park editor is next (the data model above is what it edits). |

## Park editor ("Build")

| Beatrice's words | What was done |
|---|---|
| "also, stop if it's gonna take 2 hours. give me a skate park creator instead, I could place it all myself in like 5 minutes" | **Build** button (top right, next to Tune) toggles build mode; the skater waits while you build and you pick up where you were (snapped to the ground there) when you press **Play**. The park is a list of pieces saved on the device (`skate.park`), each with a type, spot, quarter-turn and Length / Width / Height; pieces expand into the boxes / banks / rails the physics already uses, so everything placed is rideable and grindable straight away. **Pieces:** Ledge, Box, Manual pad, Platform (all grindable on all four top edges), Rail, Bank, Kicker, Stairs (step count from the height, optional handrail). **Controls:** pick a piece and click/tap the ground to drop it (stays on that piece so you can drop several); Select tool: click a piece to select it (blue outline), drag it to move it (snaps to 25 cm); the panel edits its Length / Width / Height, ⟳ Turn (or R), Copy (places a duplicate beside it), Delete (or Del/Backspace); Esc deselects. View: WASD / arrows move, drag orbits, scroll zooms, double-click recentres. **Park:** Clear all (press twice), Default park (the layout I'd started: ledges, manual pad, bench, platform with stairs + handrail and a bank up to it, kicker, big bank with a deck, funbox with a rail, flat rails), Copy park / Paste park (JSON via the clipboard, to share or back up). The vert ramp stays where it is (not an editor piece yet). Box tops are now grindable on all four edges in any rotation. Headless: default park builds (16 pieces → 13 boxes, 5 banks, 4 rails, 32 grind lines), placing a ledge and turning it works, it saves, grinds on the default ledge and rail still lock. Not yet: touch panning on a phone (orbit and zoom work; moving the view needs keys or double-tap), the vert ramp as a placeable piece. |

## Underflips

| Beatrice's words | What was done |
|---|---|
| "So another discussion is underflips / kickflip underflip / so either single or double only / And then it's / ABAX / or ABYAX" | Researched (Wikipedia "Kickflip": the rider reverses the spin after the board has flipped once; board-crazy tricktionary: the front foot ends up under the board and kicks back up so it flips another full time the other way). Built: while a kickflip (or double kickflip) is still turning, **A** puts the front foot under and the **opposite flick (X)** within 0.4 s kicks it back one full turn the other way: **A B A X = Kickflip underflip, A B Y A X = Double kickflip underflip**. Mirrored for heelflips (A X A B = Heelflip underflip, A X Y A B = Double heelflip underflip; my extension). Only off a plain kickflip / heelflip (also after a no-comply or fastplant), single or double only, not nollie; no more rolls after the underflip. The reverse turn starts at 80% of the forward flip and is fitted into the air like everything else. An A pressed on the way down that isn't followed by the flick still counts for the landing (rapid combos keep working). Headless: A B A X, A B Y A X, A X A B land clean with those names; A B Y X is still a Triple kickflip; A B A alone stays a Kickflip; nothing past a double underflip. |

## Late shove-its and late flips

| Beatrice's words | What was done |
|---|---|
| "Allow late shuvs and kickflips and heelflips in air so / A BA / A B BA / A AB" | Any time in the air, a back-foot scoop or a front-foot flick adds onto what you popped (`lateTry`): **A, then B A = Late frontside shove-it; A, then X A = Late shove-it; A B, then B A = Kickflip late frontside shove-it** (X A for the backside one); **A, then A B = Late kickflip; A, then A X = Late heelflip**. The two presses need to be within 0.3 s; a part that's still turning can't be added to, and a late flip / shove has to go the same way as one already done. The late part turns over ~0.85× flip time (fitted into the air like everything else) and adds a little lift. With her tune the flick window lasts most of the jump, so a B in the air still upgrades to a kickflip straight away; if an A follows within 0.15 s, that flick is undone and it becomes the late shove instead (B A pressed together = scoop). An A ≥ 0.15 s after the flick is still the underflip set-up (A B A X), so the two don't clash: quick B-A = shove, slower A then X = underflip. Presses that don't make a late trick still count for the landing (rapid combos). Headless: A·BA → Late frontside shove-it; A·XA → Late shove-it; AB·BA → Kickflip late frontside shove-it; A·AB → Late kickflip; A·AX → Late heelflip; A B, A B Y, X A unchanged; A B (pause) A X → Kickflip underflip; A B Y (pause) A X → Double kickflip underflip. |

## Nollies with Y held down

| Beatrice's words | What was done |
|---|---|
| "How many tricks does my game have?" | Answered: ~21 base, 23 extra-flip versions, 4 underflips, 2 impossibles, 4 late, ~50 nollie versions, 23 grinds/slides, ~9 manual/freestyle, 8 catches/grabs, 3 bike ≈ 150–200 names; thousands with rotations, fakie, no-comply/fastplant, late and manual combos. |
| "Make it so nollie tricks can be initiated like y held (hold it) then hold X at the same time / So like instead of Y let go then X hold / It can be Y held then X held and then A then X for stuff like nollie 360 inward / Make sense?" | Added: **holding Y down = nollie stance**. While Y stays held, the normal book works with A popping, and everything is a nollie: Y held + X held, A, X = Nollie 360 inward heelflip; Y held + A, B = Nollie kickflip; Y held + X, A = Nollie pop shove-it. Letting go of Y afterwards does nothing extra (no Chinese nollie, no nollie window). The old way (hold Y, let go, then Y does A's job) still works; a quick Y tap is still the Chinese nollie. The HUD shows it as "Y held + X held · A · X". In the air, nollies still double with A (A and Y swapped, as before). Headless: all five cases above. |

## Crack nollie onto ledges (wallie-style)

| Beatrice's words | What was done |
|---|---|
| "Can you make ledges this high work for chinese nollie / it's a like a wally" | A quick Y tap (Crack nollie) now works when there's something to bump up onto just ahead: a step up of 5–70 cm within ~1.1 m in the direction you're rolling (`lipAhead`). The nose hits it and the board bumps up with just enough height to clear it (+12 cm), named "Crack nollie onto the kerb / step / ledge" (by height: < 20 cm, < 35 cm, up to 70 cm). On flat it still does nothing ("needs a crack or a lip"). Also fixed while testing: riding straight at a ledge and getting on top was locking into a lipslide because the board was across the edge; grinds and slides now only lock when you're travelling along the edge (at least ~45% of your speed along it), so straight-on you land on top. Headless: rolling straight at the 0.5 m long ledge, Y tap → on top of it; Y on flat → nothing; ledge and rail grinds still lock. |

## Triggers: part-way = manual, all the way = pop prep (nollie / big)

| Beatrice's words | What was done |
|---|---|
| "How can we make manuals better? …you can only pop a trick on the side you manual on…" / "But then it's like, the manuals do prep for nollie tricks with the a y variant but not lt rt" / "Hmm and RT full would just do a normal nollie prep / but where does the Y nollie prep fit into all of this? …" / "Idk if removing the A Y swap sounds right" | Discussed; she kept the A/Y swap (A = tail pop, Y = nose pop; nollies pop with Y and double with A). |
| "Okay and maybe we need the same for big variants? LT held? it's just about consistency / Or something" | Built (`trigFull` slider, 0.92): **a trigger pulled part-way** (resting there ~0.15 s) = a manual on that end (LT tail → Manual, RT nose → Nose manual), balanced with the pull as before; **pulled all the way** = that end's pop prep, no manual: **RT full = nollie prep**: the normal book with **Y** popping, all nollies (RT full + X held + Y + X = Nollie 360 inward heelflip; shown as "RT + …"); **LT full = big prep**: A pops 35% higher and the trick is the Big version (LT full + A = Big ollie, LT full + A B = Big kickflip, works for any trick). **From a nose manual, Y pops a nollie** (the nose is down); from a manual, A pops off the tail. Landing with a trigger held part-way still goes into that manual; held all the way you land set up to pop. Revert (fresh LT right after landing), powerslide (RT + stick), the Y-hold nollie and A A big ollie are unchanged. Headless: all of the above checked (big ollie 0.24 m vs 0.17 m plain with her tune). |

## Nollie prep no longer powerslides

| Beatrice's words | What was done |
|---|---|
| "Okay and what about the new controls / So no when I try to nollie, I end up power sliding sometimes" | Cause: a powerslide was RT then the left stick sideways within 0.15 s, so steering while pulling RT for nollie prep slid you. Now a powerslide needs a **deliberate flick**: the stick has to be near centre (< 0.3) when RT goes down and then pushed past 0.8, RT must not be pulled all the way (that's nollie prep), and any face press or trick set-up cancels it. Headless: steering + RT full + Y → nollie, no slide; RT full then a stick flick → no slide; RT part-way then a flick → powerslide. Noted to her: a stick held at the pop still sets a spin (part way 180, all the way 360), so steering hard while popping spins you. |

## Weight-based powerslides and reverts

| Beatrice's words | What was done |
|---|---|
| "maybe make it weight based / How does one powerslide and revert on a real skateboard..." | Explained: both are weight on the front foot plus a shoulder turn; the back foot swings the tail out (powerslide ~90°, scrubbing) or all the way round on the front wheels (revert, 180°). |
| "Reverts should be able to be done on flat too / But yeah if we could make these not hurt nollie tricks, that's be good / I kind of feel like I'm ripping off skate 3 again for manuals and trick prep being tied together" | **RT part-way (front foot weighted) + a flick of the left stick from the middle = the tail swings:** let the stick go quickly (within 0.22 s) = **Revert** (anywhere, flat included; turns the way the tail swung), keep it pushed = **Powerslide** (let go of RT to come back). **RT pulled all the way is nollie prep and never swings**, and any face press / trick set-up cancels it, so nollie tricks aren't touched. The old LT-right-after-landing revert still works. RT resting part-way without a flick is still the nose manual. Headless: RT part + quick flick → Revert (rolling fakie after); RT part + stick held → powerslide; RT full + flick → nothing; RT part resting → nose manual. On the Skate 3 worry: answered that weighting the end you pop from is just how real skating works (nobody owns it); what's hers is feet-as-analog-triggers with weight depth, and tricks spelled with the same face-button grammar everywhere. |

| "I don't think it's working" | Likely cause: the stick flick only counted within 0.15 s of pressing RT; after that RT had already turned into a nose manual or nollie prep, so a normal-speed "RT then flick" did nothing. Now **any time RT is held (any depth) and the stick is flicked out from the middle**, the tail swings: let go within 0.25 s = **Revert** (out of a nose manual too), keep it pushed = **Powerslide** (only with RT part-way; RT all the way + stick held is a spin being wound up for a nollie, so nothing). A face press / trick set-up still cancels it. Headless: RT .6 held 0.5 s then a quick flick → revert; RT full held 0.5 s then a quick flick → revert; RT .6 + flick held → powerslide; RT full + flick held → nothing; RT full + stick + Y → Nollie frontside 360 (spin, no swing). Note: on keyboard H is always "all the way", so keyboard can revert but not powerslide this way. |

| "Finicky / maybe since ollie tricks don't really take up the left trigger it might be worth noting they can be split, getting around what skate 3 does" | Moved the swing to **LT (the back foot)**, which plain tricks don't use: **LT held (any depth) + the left stick pushed out from the middle**: let go within 0.3 s = **Revert**, keep it pushed = **Powerslide** (LT part-way only; LT all the way + stick held is a spin wind-up for a big trick, so nothing). Made it less finicky: the flick counts from < 0.4 to > 0.65 (was < 0.3 to > 0.8) and the window is 0.3 s (was 0.22–0.25). RT no longer swings at all, so it's purely nose manual / nollie prep. LT resting part-way without a flick is still the manual. Headless: LT .6 / LT full + quick flick → revert; LT .6 + held → powerslide; LT full + held → nothing; RT + flick → just steering, nose manual; nollie frontside 360 unchanged. |

## Licensing split and repo clean-up

| Beatrice's words | What was done |
|---|---|
| "How to make it so my game is open source / yet people can't blatantly steal my last few days of hard work" / "Can different parts of my game have different licensing / Some things I do want to feel like anyone can feel true freedom / but my boundary starts at proprietary movement based controls that should not be generic" / "How would you recommend it? I'm not entirely sure what would be the most logical or what could be considered less proprietary etc" | Explained and recommended a split: MIT for the generic parts (world, tools, physics), all rights reserved (source visible) for the control scheme, CC BY for docs, names/logos reserved, third-party assets keep their own licenses. |
| "Let's update the licensing and make the repo really nice / this sounds good / I was getting worried someone might steal my ideas before I even got to benefit from them" | **Code split:** the skate controls moved out of `skate/index.html` into **`skate/controls.js`** (loaded between the two inline scripts, so everything shares the same globals; nothing about play changed). It holds the trick book and grammar (BOOK, resolveSeq, pressTok, tryUpgrade, pop, flips, rolls, underflips, late tricks, impossibles, no-complies, nollie / big prep), the triggers-as-feet code (manuals, reverts, powerslides, catches), the rapid-combo buffer and fit-to-air, the grind choice (GR … stepGrind) and the rider animation (riderPose). Its header says: Copyright (c) 2026 Sylent99, all rights reserved, readable but not reusable. Physics, ramps, grinding along edges, slopes, collisions, the park, editor, camera and e-BMX stay in `skate/index.html` (MIT). **Licenses:** `LICENSE` is now MIT, "Copyright (c) 2026 Sylent99" (was "Punk City contributors"), with a note listing the exceptions; new **`LICENSING.md`** has the table (MIT default; `skate/controls.js` all rights reserved; docs CC BY 4.0; "Forbidden Fields", "Manca", "Sylent99", "Sylent Interactive", "Anarchy" and the logos/media reserved; fonts, Michelle (Mixamo placeholder), CC0 textures and the sounds in `audio/CREDITS.md` excluded). **README** rewritten: what's here (Forbidden Fields, Skate practice, House Maker, Anarchy: Drive, Anarchy), the walk, skate controls summary, running it, how it's made, a license summary. **Fixed while re-testing:** a flip roll or a double could be undone by the "quick B→A undoes the flick" rule (A B Y X a B came out as a late shove-it); the undo now clears once you roll or double. Headless after the split: trick sequences (kickflip, tre, impossible, underflip, late tricks, quintuple kick/heel, nollie Y-held), RT/LT full prep, LT swing revert/slide, Y-held nollies, Chinese nollie, grinds, vert, e-BMX, editor, rapid combos all unchanged. Copyright line uses "Sylent99"; asked whether she wants her full name instead. Note: not legal advice; a license protects the code, not the idea of a control scheme. |

## Renamed: Chinese nollie → Crack nollie

| Beatrice's words | What was done |
|---|---|
| "Let's change the term chinese nollie to crack nollie since yeah..." | Renamed everywhere it shows: the trick name in `skate/controls.js` (the Y tap, and "Crack nollie onto the kerb / step / ledge"), the trick list in `docs/skate-trick-names.md`, and this handover's own descriptions. Her quoted words in earlier entries are left as she wrote them. |

## Triggers all the way now show something

| Beatrice's words | What was done |
|---|---|
| "I don't think lt and rt are working" | Checked the whole path in headless Chrome with a fake gamepad (real input reading, real frame loop): LT/RT values come through (the LT/RT bars fill), part-way starts Manual / Nose manual, and RT full + Y nollies / LT full + A big pops still work. The likely problem: pulling a trigger **all the way** (what most people do) gave no feedback at all on the ground, since all the way is pop prep, not a manual. Now a trigger held all the way on the ground shows **"Nollie prep · Y pops"** (RT) or **"Big prep · A pops big"** (LT) and the rider crouches onto that foot. Asked her which part isn't working for her (manuals, grinds, nollie/big prep, the bike, which controller/browser) in case it's something else. |

## Slides, reverts and manuals made easier to trigger

| Beatrice's words | What was done |
|---|---|
| "I still can't slide or revert or manual idk" | Checked the live page in the built-in browser: `controls.js` loads and the code is current, so it wasn't a broken deploy. Found three things that made them hard or impossible with a real controller / keyboard, and fixed them: (1) **Order didn't matter before, now it doesn't again:** a powerslide only counted if LT was down first and the stick was then flicked out from the middle. Now **LT pulled while the stick is already pushed** also powerslides (LT part-way; LT all the way is still big prep). LT first then the stick still works too, and a quick flick-and-release is still the Revert. (2) **Manuals from a light pull:** a manual only armed once the trigger passed half way; now it arms from 30% (part-way, resting ~0.15 s, below "all the way" at 92%). Same for RT nose manuals. (3) **Keyboard:** G / H were always "all the way", so the keyboard could never manual or powerslide. Now **G / H = part-way** (manuals, slides, reverts) and **T / U = all the way** (big / nollie prep); the help line says so. Headless with a simulated controller through the real input path: trigger ramped to .6 → Manual / Nose manual; stick held then LT .6 → Powerslide; LT .6 then stick held → Powerslide; LT .6 + quick flick → Revert; stick held + LT full → Big prep, no slide; RT full nollie, LT full big, plain tricks, late tricks and Y-held nollies unchanged. |

## Manuals = both triggers, balanced between them

| Beatrice's words | What was done |
|---|---|
| "I can so big prep and powerslides now but not manuals / should that be both triggers together depending on how they're balanced? Or do you have a better idea" | Agreed it's the better idea and laid out how it would work (both down = manual, the harder one picks the end, the difference is the balance, let go of either = set down, one trigger alone keeps prep / swing, hold both through a landing, stomp no longer needed). |
| "Yeah, we need to figure out grinding anyway, so might as well do what works" | Built it. **Both triggers down (each past 30%) = a manual:** LT pulled harder → **Manual**, RT harder → **Nose manual** (both full counts as Manual). **Balance = the difference between them**, measured against where you were in the first 0.2 s (so you don't have to hit an exact ratio): leaning more LT tips the tail further, more RT brings it back (mirrored for nose manuals). How hard you pull overall doesn't matter. **Let go of either trigger** (below 15%) = "Set down", cleanly. **One trigger alone never manuals now:** LT alone all the way = big prep, RT alone all the way = nollie prep, LT alone + stick = revert / powerslide (the swing ignores LT while RT is also down). In a manual, the trigger depths are balance, not prep: A pops out of a manual, Y pops a nollie out of a nose manual, and a full RT inside a tail manual no longer turns the pop into a nollie. **Landing into a manual:** both triggers held through the landing ("Ollie to manual"); pressing both in the air still stomp-catches the trick first. The old "opposite trigger all the way stomps the manual" is gone (letting go does it). Primo / coconut wheelie / casper stomps unchanged. Keyboard: G + H = manual. Grinds untouched (they lock in the air off an edge): 50-50 / 5-0 / overcrook / smith / switch / pop-out all still pass. Headless with a simulated controller: LT .7 + RT .4 → Manual; LT .4 + RT .8 → Nose manual; let go of RT → Set down; held steady → tips after ~2.9 s (so you do have to balance); LT alone → nothing; LT + stick → Powerslide; A out of a manual → Ollie; Y out of a nose manual → Nollie; ollie then both held → Ollie to manual; nollie/big prep, revert/slide, trick sequences unchanged. |

## Manuals still off: an old saved setting

| Beatrice's words | What was done |
|---|---|
| "I still can't do manuals..." | Checked the live page in the built-in browser: the both-triggers code is live and loaded. Found the likely cause: Settings has a "Manuals start with" choice (Triggers / Hold A + Y), saved on the device. If it was ever set to **A + Y** (from when she asked for A Y / Y A manuals), every trigger manual is switched off. The setting is now reset once to Triggers for everyone (`skate.manStartV` = 2), and the option now reads "Both triggers (the harder one picks the end, balance between them)"; A + Y can still be picked again on purpose. Headless with "ay" saved beforehand: LT .7 + RT .4 → Manual, LT .4 + RT .8 → Nose manual. Told her to refresh (Ctrl+F5) since GitHub Pages can keep the old files for ~10 minutes. |

## Slow-speed handling (kickturns, tic-tacs), powerslides that turn, falling back into the vert ramp

| Beatrice's words | What was done |
|---|---|
| "I want better handling at slaower speeds id, like fast it feels good, but it's hard to make maneuvers, even the powerslides keep you in a straight line" / "slow speed turning is like kickturns, ticktacking, etc" | **Kickturns:** the slower you go, the tighter the stick turns you, down to turning on the spot when stopped (the turn rate gets up to ×2.6 at a standstill, back to the normal carve from ~3.5 m/s up; was the other way round: slower = weaker turning). The nose lifts while you do it (tail down, wheels pivoting). New slider "Slow-speed kickturn boost" (1.6). Fast carving is unchanged. **Tic-tacs:** when slow (< 3.5 m/s), rocking the stick hard side to side (within 0.6 s per swing) nudges you forward each swing (0.35 m/s, slider "Tic-tac push"); shows "Tic-tac". **Powerslides steer:** the stick now turns you during a powerslide (a bit slower than a carve), and your travel follows, so a powerslide is a scrubbing turn instead of a straight skid. Headless (0.5 s full stick): standing 223° (was 47°), 1 m/s 171° (was 57°), 2 m/s 121° (was 70°), 4 and 8 m/s 86° (unchanged); 8 tic-tac rocks from 1 m/s → 2.4 m/s; a 1 s powerslide from 6 m/s turns the travel 110° (was 46° from the steering before it) and still scrubs speed. |
| "and I don't fall back into the ramp on vert" | Two causes found. (1) Holding the stick forward (which is also push) when leaving the coping counted as leaning out, so pushing up the face threw you onto the deck. Now you always launch leaning in a little, and **leaning out takes a fresh push of the stick forward while in the air** (let go, then push). (2) The vert ramp was only 5 m wide, so any air at an angle carried you off its side; it's now **12 m wide** (still clear of the park). Headless with her tune: straight air holding forward the whole time → back into the ramp, fakie; let go then push forward in the air → onto the deck ("leaned out"); 25° angled air → back in; angled ollie at the lip → back in. The old vert checks (roll off the coping, 180, 360, kickflip at the lip) all come back in. |
| "while there was a lot of code we didn't use from THPS or Sk8 Engine, it is worth mentioning, that my game isn't to be without basic mechanics" | Agreed: basic mechanics (turning, slides, vert, kickturns, tic-tacs) are generic and belong in the game; they're written fresh here, not copied. |

## Vert airs land back on the wall and keep their speed

| Beatrice's words | What was done |
|---|---|
| "The vert is still not working like it used to" / "also my game did have reverse engineered thps code, so it is my code to tune just saying yk, I can't land back into a quarter pipe and get a smooth transition" | Measured it headless with her tune: a straight air at 12 m/s left the coping at 8.1 m/s and came back in at only **4.1–4.8 m/s** with a jolt. Cause: the launch leaned you in (-0.25) and her long hang time (2+ s in the air) let that drift carry you ~1.3 m in from the wall, and the lip hold also kept you 15 cm inside the face, so you came down onto the curve lower down instead of onto the vertical wall, losing most of the speed. Fixed: launched straight up the face with only a hair of lean in (-0.03), held just inside the face (R_OFF + 1 cm), and the vertical part catches you from up to 4 cm in. Now 12 m/s → leaves at 8.1, **comes back in at 8.8 m/s** and carries on to the next wall's air; 10 m/s → 4.9 out, 6.4 in. Old vert checks (roll off the coping, 180, 360, kickflip at the lip, lean out) still return into the ramp. Replied about the THPS code: the reverse-engineered parts were derived from Activision's game (which is why she had them taken out to avoid legal liability); the generic physics (vert, transitions, catching) we're writing ourselves and she can tune freely. |

## Pops and spins on the ramp; grind magnet

| Beatrice's words | What was done |
|---|---|
| "Fix popping and spins on quarter pipes" / "figue out a solution for grinds control and its assist (magnet)" / (interrupting) "Should not be 45 minutes. Let's discuss" | Stopped and laid out what was found and the choices (nothing pushed at that point): popping right at the coping was ignored (the pop landed just after rolling over it); spins were fine on the face; a pop low on the curve threw you out of the ramp. Proposed a grind magnet: only with a grind input (trigger) held, only for an edge you're already close to, lined up with and travelling along, pulling harder the closer and straighter you are. |
| "Yeah, you should be able top pop off of walls and pop before the coping" / "sure we'll try that grind idea" | **Pop before / at the coping:** a pop released up to 0.15 s after rolling over the coping still counts as popping off the top of the wall (adds its pop upward and its spin) (`FEEL.lipGrace`, `S.lipT`; in `pop()` / `resolveSeq()`). **Pop off the walls:** popping on the face launches you up off it and you land back in (already worked from mid-wall up; checked again). **Low on the curve:** the pop is now square to the board (out of the curve) instead of mostly straight up, and you meet the wall again if you run into it while still rising (`rampCatch` and `predictLand` share the rule), so a low pop is a quick hop onto the wall instead of flying out of the ramp; spins time themselves to that hop (min predicted air 0.1 s). Headless at her tune, A released with stick 0 / .6 / 1: at 54°, 86° and right at the coping (90°, 11 m/s; before: no pop at all) → Ollie / Frontside 180 / Frontside 360, landing back in the ramp, speed kept (7.3 → 8.2 at the top). At 29° → short hop back onto the wall (Ollie, 180 clean; a 360 in a 0.1 s hop is under-rotated / sketchy). Vert airs still come back at 8.8 m/s. **Grind magnet** (`grindMagnet()` in `skate/index.html`, MIT physics; slider "Grind magnet (assist)", default 1, 0 = off): in the air with either trigger past 30%, the nearest edge within 0.35 + 0.25 × magnet m sideways, with you at or up to 1.2 m above it, travelling along it (≥ 55% of your speed) and lined up (< 34°) or square across (> 57°), slides you sideways to just over it (staying on the side you came from, so frontside / backside read right), damps your sideways drift, and turns the board toward lined up / square (not while spinning). The pull scales with how close and how straight you are. Locking itself is unchanged (tryLock: triggers pick the grind, X / B modify). Headless, ollie alongside a 0.42 m ledge holding LT + RT, offset from the edge: magnet 0 → no grind at 0.25 / 0.45 / 0.6 / 0.8 m; magnet 1 → 50-50 at 0.25 and 0.45 m, none at 0.6 / 0.8; magnet 2 → 50-50 at all four. No triggers → no grind. The old grind test (which forces a sideways drift every step) now locks on the near edge of the ledge as Frontside (before it skidded across the top to the far edge); grind types, X / B modifiers, switching and pop-outs unchanged. |

## Hold A as long as you like

| Beatrice's words | What was done |
|---|---|
| "Remove "held too long: no pop"" / "make it so you can hold A as long as you'd like then you can tap a to high ollie" | Removed the pop time limit (`FEEL.popWin`, 0.6 s) in both places it cancelled the pop (`releaseA` and the held-A check in the input loop), and its slider "Let go of A within (s) to pop". Holding A now just crouches for as long as you hold it, and letting go pops. The high ollie is still a tap of A after the pop (A · A → Big ollie), however long the first A was held. Headless: tap A → Ollie; hold 1.5 s / 3 s → Ollie (same pop height); hold 2 s, let go, tap A → Big ollie; tap, tap → Big ollie; hold 2 s, let go, A B → Kickflip. |

## Old controls stuck in the browser cache

| Beatrice's words | What was done |
|---|---|
| "still happens to holding A" | The live `skate/controls.js` (checked in the built-in browser with no cache) no longer has "held too long" anywhere, so her browser was still running the old cached copy (GitHub Pages lets browsers keep files ~10 min). `skate/index.html` now loads `controls.js?v=<time>` through `document.write`, so every page load fetches the newest controls. Told her to press Ctrl+F5 once to get the new page itself. Headless: still loads and runs (hold A 3 s → Ollie). |

## Toe spins keep your speed; rail whips turn about the upright axles

| Beatrice's words | What was done |
|---|---|
| "Can you make toe spins not slow you down" | The toe spin was braking you on purpose (speed × e^(−6·dt) every step, "the board stays where it is"). Removed: you keep rolling while you spin on the wheel; only the normal rolling coast applies. Headless: 3.95 m/s into a toe spin → 3.54 / 3.45 / 3.36 / 3.28 m/s over the next second (was down to 0). |
| "and rail whips are on the same axis as toe spin" | Measured the board in the air during a rail whip (X · A out of primo): it did turn about the upright axles, but the normal pop "rocket" (nose up off the tail) tipped that axis up to ~17°, and the whip often landed "sketchy: landed before it finished" because the roll-back timing from primo wasn't being fitted to the air. Now a rail whip (out of primo, no flip) gets no rocket pitch, so it turns flat about the upright axles exactly like the toe spin's axis (board axle line stays vertical within 1–2° the whole way), and `fitToAir` fits the out-of-primo roll timing to the air too, so it lands clean ("Rail whip | X · A", back into primo). |

## Coconut wheelies on X B / B X (no pop)

| Beatrice's words | What was done |
|---|---|
| "Can you change how stomps work too / it should be a fast 100% on both triggers and it's in the legs, not the body / i.e. carpeting in skate 3 / And it shouldn't happen until the end of a rotation / and we need it to be easier to do rotations so / Maybe there's a way to make the control for body rotations better / 180s are hard to do / and also rotations about 360 even in the right contexts feels impossible / we have to do like a prewind system or / maybe you spin the left stick in circles idk" | Discussed only (not built yet): stomp = a fast slam of both triggers to 100% (≈0.1 s from light to full; a slow squeeze stays prep), animated in the legs (knees drive, feet stamp the board flat, upper body still), held until the rotation / flip finishes. Rotations: wind up during the A crouch by circling the left stick (each half circle = 180°, direction = frontside / backside, a quarter circle is enough for an easy 180), shoulders counter-wind to show it, released at the pop at a steady speed fitted to the air; the "stick at the pop" spin goes away. Asked: should 540 / 720 need the air for it (sketchy if it can't finish), and should nollies wind up the same way with Y held. Awaiting answers. |
| "So, there's like one more subset of trick that could fit in A X B / Should it be a hospital flip or something? / Or should that be coconut wheelies idk, I don't know if coconut wheelies would be less points or more, like if it's a small timing window and you can't dark catch by accident without a rail so maybe it's a reward for perfect skating" | Checked: A X B and A B X are free (the last button did nothing). Suggested hospital flips there (B flicks a half kickflip, X drags it back), and keeping coconut wheelies as the primo / rail reward. |
| "Oh maybe coconut wheelies can be just X B or B X, (left and right coconut wheelie) without the A / I don't think it's something you do on accident" | Added to the book: **X · B = Coconut wheelie (one edge), B · X = Coconut wheelie (the other edge)**, no pop: while rolling (> 0.4 m/s) the feet tip the board up onto that edge's wheels. Balance it on the left stick like the primo one; on flat it doesn't need a trigger held (`S.manual.flat`), so it doesn't drop into primo when the triggers are off; A pops out of it; tipping too far drops it back down. Standing still: "needs to be rolling". The primo → trigger → coconut wheelie route is unchanged. Headless: X B → coconut wheelie side 1, B X → side −1, held 3 s untouched → still up, then A → pops out; X A (shove-it), X A B (varial kickflip) and B B (no-comply) unchanged. Hospital flips on A B X / A X B not added yet (waiting for her to confirm). |

## Big batch, part 1 + 2: triggers don't catch, X B / B X catch, stomp = fast slam, hospital flips

Her message (verbatim): "So make LT and RT not catch the board / Instead the manual catch is XB BX / Why: Because the other one was too easy to catch the board the wrong way and it made the balance feel like it was a different system, but the face buttons remove confusion / we'll add a curved balance meter behind the board that looks like an anchor to signify the center of gravity when steering coco wheelies / Yes / sketchy if can't finish / Yes / and we'll add our first minigame / A combo did in 5 seconds is recorded and then the opponent (i.e. yourself) has to copy that same combo, and it shows the control for each trick on the screen until they're done in that order / So like / Kickflip heelflip kickflip / shows controls, shows controls, shows controls / sequentially / Kickflip, done / Next card / Heelflip, it shows AX"

Read as answers to the three open questions: "Yes" = hospital flips on A B X / A X B; "sketchy if can't finish" = big wind-up spins that don't fit the air land sketchy; "Yes" = nollies wind up the same way with Y held. Told her the plan in five parts (catches + stomp, hospital flips, wind-up spins, anchor meter, copy-the-combo minigame; ~1½–2 h, pushing each part).

| Beatrice's words | What was done (parts 1 + 2) |
|---|---|
| "So make LT and RT not catch the board / Instead the manual catch is XB BX" | In the air the triggers no longer catch the board at all (the old LT / RT / both catch in `triggers()` is gone). **X · B / B · X in the air = rail catch** onto that side (`sideCatch`, side +1 / −1, the same edges as the coconut wheelie X B / B X), only once the board has finished turning (`turningNow`), so it can't clash with flicks: you land in a primo, or flick it back over with B / X as before. Note: on a plain ollie inside the flick window, X is still a late heelflip, so X B there is a heelside hospital flip; the catch is for after a trick has finished. **Open question for her:** the dark catch (upside down → casper / darkslide) had only the trigger route, so it can't be done right now. |
| (earlier) "it should be a fast 100% on both triggers and it's in the legs, not the body / i.e. carpeting in skate 3 / And it shouldn't happen until the end of a rotation" | **Stomp** = both triggers slammed to ≥ 95% within 0.15 s of either starting down (`FEEL.stompWin`); a slower squeeze does nothing in the air (it's for grinds). It only counts while the board is turning (flip, spin, impossible, underflip, hospital flip or a body rotation), so slamming both for a 50-50 on a plain ollie still locks the grind; it's queued and happens the moment the turn finishes: the board is driven down (vy ≤ −4.5), a caught board is stamped flat, "+ stomp" is added to the name, and the **legs** kick straight for 0.25 s (hips held up while the board goes down: `S.stompLeg`) rather than the body crouching. |
| "Yes" (hospital flips) | **A B X = Hospital flip, A X B = Heelside hospital flip** (and nollie versions): the other flick while a plain kickflip / heelflip is still in its first 70%: the board goes half way over, the front foot drags it a full turn round, and it comes back over (`tr.hosp`; fitted to the air, part of the landing check). |

Headless (`st66`): A B + fast slam mid-flip → "Kickflip + stomp", driven down (vy −4.8); slow squeeze → plain Kickflip; ollie + LT → nothing; A B X → Hospital flip; A X B → Heelside hospital flip; A B, wait, X B → "Kickflip rail catch" → lands in primo; B X → the other side; A B Y → Double kickflip. Grinds (LT / RT / both, X / B modifiers, switching, pop-out) unchanged; trick sequences, underflips, late tricks, no-comply tricks and long holds unchanged.

## Big batch, part 3: wind-up spins (circle the stick while crouched)

| Beatrice's words | What was done |
|---|---|
| "and we need it to be easier to do rotations so / Maybe there's a way to make the control for body rotations better / 180s are hard to do / and also rotations about 360 even in the right contexts feels impossible / we have to do like a prewind system or / maybe you spin the left stick in circles idk" + answers "sketchy if can't finish" and "Yes" (nollies wind up the same way) | **Wind-up:** while crouched for the pop (A held, or Y held for a nollie, including RT + Y), circling the left stick (pushed past half) stores rotation: a quarter circle = 180, then every further half circle adds 180 (¾ circle = 360, 1¼ = 540, 1¾ = 720 …). The way you circle is the way you turn (clockwise = the same way as pushing right). The HUD shows "Wound up: 360" etc. as you go, and the rider's shoulders wind the other way (up to ~63°) so you can see it. While crouched the stick doesn't steer (it's winding). Let go of A (or pop the nollie) and it turns at one steady speed timed to the air. **Easy 180:** with no circling, the stick pushed past 0.6 to a side at the pop = a 180 that way (the old "stick part way = 180 / all the way = 360" is gone). **Sketchy if it can't finish:** the turn speed is capped (`FEEL.spinMax` 12.6 rad/s ≈ 720°/s); if it lands short of the wound-up amount by more than ~35°, it's forced round on landing, sketchy (speed × sketchyKeep 0.6, wobble). Headless with her tune (flat ollie air 0.54 s): quarter / half circle → Frontside 180; full circle → Frontside 360 (CCW → Backside 360); 1½ → Frontside 540 sketchy; 2 → 720 sketchy; side push without circling → 180; Y held + full circle + A → Nollie frontside 360. Bigger spins need ramp / big-ollie air. Trick sequences, stomp, hospital flips, catches, nollie / big prep unchanged. |

## Big batch, part 4: the anchor balance meter

| Beatrice's words | What was done |
|---|---|
| "we'll add a curved balance meter behind the board that looks like an anchor to signify the center of gravity when steering coco wheelies" | An anchor drawn in the scene (`ANC`, `anchorMeter()` in `skate/index.html`): ring, shank, stock, and a curved arm with flukes, ~0.6 m tall, standing just behind the board (pushed 0.35 m away from the camera and raised 0.38 m), always facing the camera, so the board and rider sit in front of it. A white dot on the curve is your centre of gravity: bottom middle = balanced, along the curve toward either fluke as the coconut wheelie's balance goes toward the tipping limit (±65° along the arc at the limit). Past 70% of the limit the dot and anchor turn red. Shown only during a coconut wheelie on the ground (both the X B / B X one and the primo + trigger one). First tried as a 2D overlay, but it drew over the board, so it's in the 3D scene instead. Checked with headless screenshots at balance 0 and 60%. |

## Big batch, part 5: first minigame, "Copy"

| Beatrice's words | What was done |
|---|---|
| "and we'll add our first minigame / A combo did in 5 seconds is recorded and then the opponent (i.e. yourself) has to copy that same combo, and it shows the control for each trick on the screen until they're done in that order / So like / Kickflip heelflip kickflip / shows controls, shows controls, shows controls / sequentially / Kickflip, done / Next card / Heelflip, it shows AX" | New **Copy** button (top right, next to Build). **Set:** press Copy, and every trick you land that was popped within 5 s of your first pop becomes the combo (a box shows the countdown and the list so far: "Kickflip → Heelflip → Kickflip"). When the 5 s are up and you're on the ground, it switches to **Copy it**: a row of cards for the whole combo, with the current one big, showing the trick and its controls (e.g. "Heelflip / A · X"). Land that trick and the card ticks ✓ and the next one comes up; land a different trick and it says "That was Kickflip" (counted as a miss) and waits. Finished: "Copied it ✓ · 3 tricks in 5.6 s · 1 wrong" with **Again** (same combo) and **New combo**. Stop (the same button) quits. Controls shown come from the trick's buttons (respecting regular / goofy), plus: nollies "Y held / RT all the way + …", spins "stick to the side" (180) or "circle the stick ↻ ¾ while crouched" (360 …), stomps "slam both triggers", rail catches "then X · B / B · X". Sketchy landings still count. The game code lives in `skate/index.html` (MIT); the trick names / controls come from `controls.js`. Headless: Kickflip, Heelflip, Kickflip recorded in 5 s → cards → Kickflip ✓ → a wrong Kickflip ("That was Kickflip") → Heelflip ✓ → Kickflip ✓ → "Copied it ✓". The box sits below the big trick name so they don't overlap. |

## Hospital flip motion, her way

| Beatrice's words | What was done |
|---|---|
| "Hospital flip in goofy: / ABX / Why: / It starts with a kickflip / Then the front foot scoops the front of the board / and then the board is upside down on the front foot / the front foot then swings back, forcing the board to 180" | Re-animated the hospital flip (`tr.hosp` in `pose()`): first 30% = it carries on as the kickflip to upside down (from wherever the flip was when X came); 30–50% = upside down on the front foot (lifted a little); 50–100% = the front foot swings back: the board turns 180 about the front foot (pivot at the front foot's spot on the deck, the back foot's spot for a nollie) while coming back over grip up. It lands the other way round (the model keeps the half turn, like a shove-it). The old version (half a flip + a full 360 drag) is gone. Same for the heelside one (A X B, mirrored). Measured headless (A B X, 0.5 s): k 0.3–0.54 deck facing down; k 0.66 → 0.89 nose swinging round; k 1.0 grip up, nose reversed; landed "Hospital flip". Fixed along the way: the swing's turn was being overwritten by the spin code, now added after it. |

## A menu for the skate page

| Beatrice's words | What was done |
|---|---|
| "The copy minigame works good" / "Make the skating have a menu like the main menu and have you select the challenge or freeskate" | The skate page now opens on a menu styled like the site's main menu (`#menu` in `skate/index.html`): black panel, "Skate" in Eskargot with the red glow, a mint "Forbidden Fields · practice" line, a white rule, **Free skate** as the white keycap button (red glowing label when selected) and, under "Challenges", **Copy** as the red button ("set a 5 s combo, then copy it"; mint border when selected). Space Mono added to the page's fonts for it. Choose with the stick / d-pad (or arrows / mouse), start with A / Enter / click. Free skate closes the menu (and ends a Copy round if one was on); Copy closes it and starts a Copy round straight away. **Start** on the controller, **Esc**, or the new **Menu** button (top right, next to Copy) brings it back; the skater waits while it's open (no steps run), and the button that picked from the menu isn't also taken as a trick press. Esc still just deselects while in Build. Headless: menu on load, sim paused; ↓ + Enter → Copy round recording, sim running; Esc → menu; Enter → Free skate (Copy off); Menu button → menu. |

## Copy cards show the real buttons; rapid-combo nollies stay nollies; menu says Sylent Interactive

| Beatrice's words | What was done |
|---|---|
| (screenshot: "Copy it · 2 of 2", Nollie tre flip ✓, then a card "360 inward heelflip / X held · A · X") "This is all wrong lol, it didn't say the trick controls properly (RT, XYB) and then it didn't read what I did right either" | Two bugs. (1) **The cards' controls** were rebuilt from the trick's book key (normal A-pop form), so a nollie showed "X held · A · X" instead of what she pressed. Now each trick keeps the exact button label the game showed when it was done (`S.trick.ctl`, captured in `showTrick` when the label starts with RT / LT / Y held / a button), e.g. "RT + X held · Y · B", and the card shows that (plus the spin / stomp / catch extras). (2) **It recorded the wrong trick:** in a rapid combo, a Y pressed on the way down was taken as a double of the trick in the air instead of the next trick's nollie pop, and the landing replay always replayed pops as A pops (`fromY` false), so her second nollie trick came out as a regular "360 inward heelflip". Now Y on the way down (past the add window) is saved as the next trick's nollie pop, the replay keeps it a nollie, and an X / B held since the air counts as held (its press time is kept). Matching is also a little more forgiving (case / spaces, "+ stomp" ignored). Headless rapid combo holding RT: RT + X held · Y · B, then on the way down X held · Y · X → recorded "Nollie tre flip — RT + X held · Y · B" then "Nollie 360 inward heelflip — RT + X held · Y · X". The normal Copy round, trick sequences and doubles (A B Y) unchanged. |
| "also that menu should say Sylent Interactive" | The menu's title is now the Sylent Interactive logo (`../logo.svg`, as on the main menu), with "Skate" under it in the red Eskargot glow. |

## Hospital flip swings the other way

| Beatrice's words | What was done |
|---|---|
| "The board spins the wrong way for hospital flips" | Reversed the direction of the 180 swing in the last half of the hospital flip (`ph = H.sg·π·q`, was `−H.sg·π·q`), for both the hospital and heelside hospital flip. Still pivots on the front foot, comes back over grip up and lands nose reversed. Headless: the nose now swings through −z instead of +z (k 0.66: nose 0.82, 0.05, −0.58 → k 1.0: −1, 0, 0), landed "Hospital flip". |

## Hospital flip, take 3: primo catch + reverse front foot impossible

| Beatrice's words | What was done |
|---|---|
| "do it like the board gets caught like it's in primo, but the front foot scoops the griptape and then it's like a reverse front foot impossible" | Re-animated `tr.hosp` again (the 180 swing is gone): 0–25% the kickflip carries on until the board is on its side, like a primo catch; 25–85% the front foot scoops the griptape and the board wraps a full turn end over end around the front foot (pivot at the front foot's spot on the deck, the back foot's for a nollie), the opposite way to a front foot impossible (`+lead` where the front foot impossible uses `−lead`); 85–100% it rolls back flat, grip up, nose the same way it started (so the model no longer keeps a half turn). Heelside version (A X B) is the mirror. Headless (A B X): k 0.3 on its side; k 0.42 → 0.77 nose going up, over to the back, down and round; k 1.0 grip up, nose forward; landed "Hospital flip". |

## Hospital flip feet; a modular limb system (proposed)

| Beatrice's words | What was done |
|---|---|
| "But the back foot should be off yk / Just double check the animation and how the feet are" | The feet code didn't know about the hospital flip at all (its flip is cleared when the hospital starts), so both feet just stayed planted on the deck. Now (`riderPose`) the hospital flip counts as a trick in progress (`flipping`, `trEnd`): the scooping foot (front; back in a nollie) stays with the board as it wraps round it, and the other foot is off the whole time, lifted 16 cm up and 12 cm back off its end, coming back down only at the very end (bump 0 → 0.1 → 0.88 → 0.97 of the trick). Checked with an 8-frame side-view contact sheet (pop, kickflip start, on its side, wrapping round the front foot, back flat, landed): back foot clear throughout, front foot riding the board. |
| "We need to create a system for which way the feet and hands go compared to the board, as every trick can use the same modular pieces" | Proposed (not built yet, it's a refactor of `riderPose`): each trick becomes a short list of beats per limb on the trick's own 0–1 timeline, picked from a small set of pieces (planted on a deck spot, popping, flicking off an edge toward a side, scooping off an end, riding the board round (wrap), lifted clear, catching back on, planted on the ground, hand grab on a deck spot), so tricks are built by combining pieces rather than each getting its own special case. Waiting for her go-ahead. |

## Getting into primo again; toe spins from a coconut wheelie

| Beatrice's words | What was done |
|---|---|
| "I can't do primo a nd rail tricks it just fastplants" | Found two causes. (1) Since the triggers stopped catching in the air, there was no way into primo from flat any more (the old route was an ollie + a trigger catch; X B / B X in the air only works after a flip has finished, and after a plain ollie X is a heelflip). (2) In a coconut wheelie, X X wasn't a toe spin (that only worked in primo), so it went through as a normal X X = Fastplant. Fixed: **from a coconut wheelie, the same X · B / B · X again tips it the rest of the way onto its side = Primo**, and **X X while up on the wheels is a toe spin too** (not a fastplant). So: roll, X B (coconut wheelie), X B (primo), then rail tricks (X A = rail whip, X X = toe spin, …). Headless: X B, X B → Primo; then X A → Rail whip (back into primo); then X X → Toe spin; coconut wheelie + X X → Toe spin; X X on flat still Fastplant. |

## Quiet mode removed

| Beatrice's words | What was done |
|---|---|
| "Yeah idk the stick doesn't feel right at all" / "all of these sound incompatible / We could try one direction to the next but idk" | Explained that direction-to-direction is already how quiet mode does "held" (left, round to down = X held · A), so making it a plain press would break tre flips and every held trick; recommended dropping it. |
| "sure i guess / but then what is the solution" | Reverted the quiet mode commit (17be85e): the setting, the right-stick-as-buttons mapping and the d-pad takeover are gone; buttons only, as before. |

## D-pad tricks and the d-pad layout

| Beatrice's words | What was done |
|---|---|
| "just trust me on the d-pad" (going back to her earlier "Should the controls be / dpad for tricks / left stick for look / right stick to steer?") | **The d-pad now always does the tricks too**, in the face buttons' diamond: **down = A, right = B, left = X, up = Y** (pressing / holding works the same; two at once, e.g. left held + down, is X held · A). Face buttons still work. New **Settings → "D-pad layout"** (saved, `skate.dpadLay`; `DPAD` in `readInput`): **right stick = the body** (steer, wind-up circles, coconut balance, revert / powerslide flicks — everything the left stick did) and **left stick = the camera** (and the right stick's other jobs: manual pivots, grab direction, bike lean). Off = the old stick layout. Headless with a simulated controller: d-pad down, right → Kickflip; left held + down, then right → Tre flip; left, down → Pop shove-it; up tap → Crack nollie; with the layout off the left stick steers (yaw −1.62 in 0.5 s) and the right doesn't; with it on, the right stick steers (−1.82) and the left doesn't. |

## D-pad layout on by default

| Beatrice's words | What was done |
|---|---|
| "steer with right stick / or is something else better" | Confirmed right-stick steering is what the D-pad layout already does and the right fit (left thumb on the d-pad for tricks and the crouch, right thumb on the body incl. wind-up circles, triggers = feet, left stick = camera); offered to make it the default. |
| "yes" | **D-pad layout is now on by default** (`store.get('dpadLay', true)`); anyone who has switched it off keeps their choice. |

## On-screen controller updated

| Beatrice's words | What was done |
|---|---|
| "Update the visual controller" | The on-screen pad (bottom left) now matches the layout: left stick top left, **d-pad** below and right of it, right stick bottom middle, face buttons top right, LT / RT bars above (wider pad, 310 × 170, lifted to clear the keys line). The d-pad shows its trick letters in the arms (up Y, down A, left X, right B) and lights in the button's colour when pressed (separately from the face buttons, which now light only for the face buttons themselves). Each stick is labelled with its job, following the D-pad layout setting: on (default) "look" under the left stick and "steer" under the right; off, the other way round. Checked with a screenshot (d-pad left + face B + right stick + LT half). |

## D-pad layout, take 2: left stick leans, right stick spins

| Beatrice's words | What was done |
|---|---|
| "Huh, maybe tricks and steering on the same side actually makes sense?" / "The D pad for the kind of movements required feels so good" / "Yeah it can get confusing" / "rs to steer" / "the confusing part" | Talked it through: steering with the right stick is the confusing part. Proposed the left stick steers (familiar) and the right stick takes everything that has to happen while the left thumb is on the d-pad. |
| "Yeah so LS for board lean, RS for spin?" | Built that as the **D-pad layout** (still on by default). **Left stick = board lean**: steering / carving, coconut-wheelie and grind balance, powerslide steering. **Right stick = spin**: wind-up circles while crouched, the easy 180 (pushed to a side at the pop), revert / powerslide flicks (with LT), toe-spin direction and speed, manual pivots; and it **looks around** when it isn't busy spinning (camera ignores it while crouched, with LT down, in a manual, revert or slide). Steering is no longer frozen while crouched in this layout (the left stick isn't winding any more). Layout off = the old way (left stick does lean and spin, right stick looks). Inputs now carry a separate spin stick (`sx` / `sy`; `SX()` / `SY()` in controls.js fall back to the left stick). On-screen pad labels: "lean" / "spin · look" (off: "steer · spin" / "look"); settings text updated. Headless with a simulated controller: LS right → turns (yaw −1.50 in 0.5 s); RS right → doesn't steer; d-pad down held + RS full circle → Frontside 360 "wound up"; d-pad down, RS right at the pop → Frontside 180; LS circle while crouched → plain Ollie (no spin); LT .6 + RS quick flick → Revert; LT .6 + RS held → Powerslide. Trick sequences, wind-up on the old layout, coconut / primo / toe spin unchanged. |

## "Perfect controls": each part of the controller is a part of the body

| Beatrice's words | What was done |
|---|---|
| "What do you think the perfect controls for my game would be?" | Proposed: d-pad = feet on the board (the trick grammar), triggers = weight on each foot, left stick = ankles / hips (lean), right stick = shoulders (spin, looks when free), bumpers = hands (grabs), face buttons = getting around (A push, B foot brake, X step off / walk, Y switch stance), so every input means one kind of thing everywhere. |
| "let's try it" | In the **D-pad layout** (default): the face buttons no longer do tricks; **A = push** (a tap is one kick, about 0.35 s of push ≈ +2.2 m/s from a stop; holding keeps pushing; not while in a manual or crouched), **B = foot brake** (drag to a stop); the **left stick no longer pushes or brakes** (it only leans; it still leans you out over the deck on vert). **X and Y** are left free for now (step off / walk needs an on-foot mode; switch stance needs a stance system). With the layout on, **trick labels show d-pad arrows** (↓ A, → B, ← X, ↑ Y), e.g. "Kickflip ↓ · →", in the trick text, the Copy cards and new history lines; the on-screen pad's face buttons read "push" / "brk" / "·" / "·". Layout off = everything as before (face buttons do tricks, left stick pushes / brakes). Keyboard unchanged (W push, S slow, K / L / J / I tricks). Headless with a simulated controller: face A tap from a stop → 2.24 m/s, no ollie; held 1 s → 6.95 m/s; left stick forward 1 s → no push; face B 0.5 s from 5 m/s → 1.25 m/s; d-pad down, right → "Kickflip ↓ · →". |

## Pushing on d-pad left / right (single taps)

| Beatrice's words | What was done |
|---|---|
| "Maybe the pushes should be tied to tricks / Maybe spins can be tied to rb and lb and then grabs can go somewhere like the face buttons" | Discussed: spins on LB (backside) / RB (frontside), one tap per 180 while crouched; grabs on the face buttons in the air (↓ A tail, ↑ Y nose, B toe side indy, X heel side melon); asked what "pushes tied to tricks" meant (trigger tap / d-pad tap / speed from clean landings). Not built yet. |
| "yeah, pushing being on left and right d pad makes sense already" | First try (push only when a lone left / right resolved) was backed out before pushing: a lone left / right waited 3 s for the pop, and alternating pushes chained into coconut wheelies / fastplants. Told her. |
| "but nothing happens when you just 1 tap them" | Built it the other way round. **A tap of d-pad left or right (X / B) on its own is a push: one kick straight away** (0.35 s of push, ≈ +2.4 m/s from a stop; not in a manual / grind / crouch / on the bike), in both layouts. It still sets up a trick, but only for a moment now: **`FEEL.setupWin` 0.35 s** after you let go (was 3 s): left then the pop = shove-it; left left quickly = fastplant; left right quickly = coconut wheelie. **Held** set-ups (left held …, the 360 / tre set-ups) still wait as long as you like. A lone tap that nothing follows ends silently (no "→ nothing"). Face A still pushes in the d-pad layout too. Headless: left, right, left, right half a second apart from a stop → 9.2 m/s, no tricks; left left quick → Fastplant; left right quick → Coconut wheelie; left, down → Pop shove-it; left, 0.3 s, down → Pop shove-it; left, 0.75 s, down → Ollie; left held + down → 360 pop shove-it; left held, let go, 1.7 s, down → 360 pop shove-it. Trick sequences and long holds unchanged. Note: a shove-it's set-up tap now also gives a small push. |

## Catch-up note (12–14 Dec)

Between "Pushing on d-pad left / right" above and the next entry, 35 commits landed from other sessions (some marked as made with Mistral Vibe) that didn't add entries here. In short, from their commit messages: Michelle (Mixamo) replaced by a low-poly rider exported from Blender (`skate/rider.glb`, outfit atlas from `skate/rider-texture.py`); one camera (first person on a "neck", later an intimate third person 0.95 m behind / 0.24 m above the head); the Tune drawer became a three-tab pause screen; the left stick became a motor (forward drives, back brakes, following the stance); kickturns and manual pivots became real pivots; flips finish with air to spare; fixes for an LT + stick freeze and 180 bounceback. Their exact requests aren't recorded here.

## Walking and free running (step 1 of the Ironclad port)

| Beatrice's words | What was done |
|---|---|
| "Well, we still have a lot that hasn't been ported from Ironclad, so list me everything in Ironclad..." | Listed everything in Ironclad by area (world / map generation, houses, skating, on foot, cars, look & camera, sound, UI, the earlier `web/src` port), what's on the site already, and what can't come over clean (THPS / THAW-derived `skate_sim` code, Nitro car models and sounds, the kitbashed car's donor parts, the Leonida map). Suggested next: walking + free running, sound, houses with interiors, car physics (own spec only). |
| "Let's get walking and freerunning / and we'll get a car into the skate demo too / Freeskate and there's one parked, you can enter and drive it / That means / car pysics / parts, damage, dent mesg, etc. all need to be gone through / UI stuff is good, but the model, the damage physics, aren't great / also the architect is able to connect to work with an LLM that has access to the Ambient CG catalog, needs work / Do step 1 / 2 (though the skateboarding needs a complete sound overhaul) / Properly modeled houses with interiors needs proper models and upgraded generation, will need lots of work to get things proper inside and out / And how can we make the car models" | Sent the plan first (step 1 now; sound after, with a skating sound overhaul planned with her; the car as its own job; houses need models + better generation). Car models: recommended building them in Blender in the low-poly style of the new rider (no licensing questions, panels made to dent well), alternatives CC0 / CC-BY models or image-to-3D. **Step 1 built: `skate/foot.js` (new, MIT).** Provenance checked: Ironclad's `freerun.rs` is her own design written from scratch, ported as is (cm → m); Ironclad's `walk.rs` walking numbers were THAW's `walk_parameters`, so they were **not** used: walking got fresh numbers by feel (walk 1.7 m/s, run 5.2, gravity 16 m/s², etc.). **Controls on foot:** X (face, d-pad layout) or F (keys) steps off the board and back on (you carry the board in your left hand; putting it down you step on rolling at your speed, not on the ramp's curve); left stick moves (camera-relative; under half = walk, past half = run; running straight at full tilt for 1 s builds a sprint to 7.6 m/s); right stick turns the camera (third person 2.8 m behind, drifts round behind you as you run); A jumps (hold for higher, tap for a hop; coyote time and a jump buffer); B crouches. **Free running** (all from her spec): **vault** (jump at something 0.3–1.4 m high and less than 0.9 m deep at speed), **mantle** (deeper or slow: up onto it), **wallrun** (jump alongside a wall at ≥ 3.3 m/s, up to 1.2 s; A again = wall jump), **wall climb** (jump into a wall; up to 0.75 s), **ledge hang** (caught automatically in the air for tops 1.2–2.35 m over the feet: A pulls up, stick back + A jumps off, B lets go; too low to dangle → straight to a mantle), **wall jump**, **slide** (B at ≥ 3.5 m/s), **landing roll** (B just before landing from 2.8 m+), **hard landing** (4.2 m+ without a roll). The park is read as a height field (`solidH`: ground, boxes, ledges, banks, the vert ramp's curve and decks), walls are where it steps up (steps up to 0.35 m are walked up). The skeleton is driven by a procedural on-foot pose (walk / run cycle, air tuck, hang, climb, wallrun lean, vault / mantle hands on the top, slide, roll, hard landing) through the same `J` joints → `skinPose()` as skating, with the box rider as the fallback. Hooks in `skate/index.html`: `stepBtn` in `readInput`, `step()` hands over to `footStep()` when on foot, the loop uses `footPose()` / `footBoard()` / `footCam()`; `foot.js` loads with `controls.js` (fresh each load). `LICENSING.md`: `skate/foot.js` listed as MIT. Headless with a simulated controller: walk 1 s at half stick → 1.36 m/s; run → 5.2; sprint → 7.6 after 3 s; jump held peaks 0.99 m; vault the 0.42 m ledge; mantle the 1.2 m platform; wall climb → hang on the 2.7 m ramp back → A pulls up onto the deck; jump at the 1.6 m box → mantle; wallrun along the platform's side; slide; jump off the deck + B before landing → roll; X again → back on the board. Pose contact sheet checked (box rider: standing with the board in hand, running, hanging, vault, slide). |

## On-foot polish (arms, idle, camera, pad)

| Beatrice's words | What was done |
|---|---|
| "What else can you do for 30 minutes / I think you have a pretty good idea of what a polished game looks like, and as long everything we have can be polished / idk / on/off board and vaulting seem to work / Kind of looks like he's jerking off while walking but that's a simple animaton fix / I want to work on this while in my car, so I'll have my phone and the github / idk" | Told her the 30-minute list first, then: **Walking arms:** the hands no longer swing in front of the body. Walking, the arms hang and swing by the thighs (±16 cm); running, the elbows bend and the hands come up toward the chest on the forward swing and back past the hip, always out at the sides; the board hand hangs at your side, bobbing a little with the steps. **Idle:** standing still the chest breathes and the weight shifts slowly side to side; turning on the spot steps the feet round. **On-foot camera:** pulls in in front of anything between it and you (ramp, walls, boxes; never closer than 0.6 m) instead of going through it. **On-screen pad on foot:** face buttons read jump / crch / board, sticks move / look. Checked with headless screenshots of the actual low-poly rider (served over http so `rider.glb` loads): standing, walking, running from the side, front and behind. All free-run moves re-tested (vault, mantle, climb → hang → pull-up, wallrun, roll, slide). |

## Ironclad notes archived + port manifest (14 Dec)

Asked: "Can you actually port everything from Bevy to three js that shouldn't be rebuilt, then we can "disregard ironclad as long as we have all of the converted code and design notes"" and "Idk, there should be a lot of design notes inside of the github too, so double check yk / You might be able to make this about 20 minutes"

Done:
- GitHub: only `sylent99.github.io` and `bevy-texture-crate` are visible to this session, and there is no Ironclad repo among them. The notes were taken from her local `Downloads\Ironclad` instead.
- Copied 122 notes into `docs/ironclad/`, keeping their folder layout: design (35), handovers (48), blueprints, the remaining specs, and the root and folder READMEs under `_root/`.
- Left out 7 specs and research files that are written from THAW/reTHAWed/Skate 3. Never staged the retail files listed in the manifest.
- In 30 files, removed only the lines naming retail games, Ghidra addresses or the converters. Each of those files has a comment at the top that says so.
- `docs/ironclad/PORT_MANIFEST.md`: every `.rs` file marked PORT / REBUILD / DONE / SKIP with a reason, plus a suggested batch order: houses → town → sound → look → car.
- No code ported yet: the actual porting is batches that each need discussing first (each is longer than 20 min).

## Phone: skate button + controller detection (14 Dec)

Asked: "I went sylent99.github.io/skate because there isn't a button for that on mobile yet and it doesn't recognize a controller even though I have one connected"

Done:
- Home page: below 820 px the CSS rule `.btn.alt{display:none}` hid the Architect and Skate practice buttons. They now show full width under the main button.
- `skate/index.html`: new `pickPad()`, used by both `readInput` and `menuPad`. It takes the connected pad that was used most recently, instead of always slot 0. Phones can list an empty or stale entry ahead of the real controller.
- Browsers (Safari on iOS especially) hide a controller from the page until a button is pressed with the page open. A small hint, "Controller connected? Press any button on it.", now shows until a pad appears.
- Checked headless with a fake stale pad plus a real pad: the real one gets picked, the hint goes away, and both home-page buttons display at 390 px wide. Not checked on a real iPhone.

## Controller debug readout (14 Dec)

Asked: "still not working unfortunately / but maybe there is other stuff we can do if we can't get it to work"

Done:
- When the controller is found, the hint now reads "Controller found: <name>" for 4 s before going away. Before, it simply disappeared.
- `skate/?pads` (sylent99.github.io/skate/?pads) keeps a live readout on screen showing:
  - whether `getGamepads` exists, and whether the page is a secure context;
  - for every pad slot: its name, its mapping, the buttons being held, and the stick values.
- Purpose: on her iPhone, see whether Safari reports the pad at all, and in which slot and mapping, before changing anything else.
- Checked headless: the readout lists both fake pads, including the held button.

## Town name removed from the repo (14 Dec)

Asked: "remove all notes of [town name] from the Github if there are any". Her message named the town. The name is replaced here so that this entry doesn't put it back.

Done:
- Six files mentioned the town by name: two of the site's own handovers, two archived Ironclad handovers, the Ironclad TASKS file and PORT_MANIFEST.
- Each mention is now "the mountain town" or "in the mountains". In her quoted words, the name became "[a real town, name removed]".
- The current files now have no mentions. Older commits in git history still contain the name. Removing it from history means rewriting history and force-pushing; that has not been done and needs her yes first.

## Architect: the Magnolia rebuilt from its plan, step 2 of 4 (14 Dec)

Asked: "I have a different idea / I have the architect open / we need to remake the magnolia from the ground up". When asked whether that meant inside the Architect or in the game, she answered: "rebuilding it inside the architect" and "I don't think the architect has been changed in a good minute".

The agreed plan, 4 steps, each pushed:
1. Gather the source.
2. Shell and rooms.
3. Upstairs, stairs and roof.
4. The face: portico, door, cornice, balustrades.

Done for steps 1 and 2:
- `architect/plans/magnolia-2089.plan.json`: Ironclad's measured plan, copied unchanged from `WORLD/domestic/tracts/sears-honor-bilt-1921/` on her PC.
  - Contents: 36 rooms, 94 openings, 4 stairs, plus masses, cuts, porches, wings, roofs, a dormer and 50 parts. Units are cm.
  - Source: the 1921 Sears catalog, which is public domain. A note was added to LICENSING.md.
- `architect/plan.js` (MIT): `planToParts(plan)` builds a house plan into House Maker boxes by rules. Nothing is placed by hand.
  - Walls: each storey's masses minus its rooms, porch cuts and stairwells. Whatever is not a room is wall: exterior walls (siding), partitions (plaster) and chimneys (brick colour).
  - Openings: each one cuts a hole through the walls, using 3D box subtraction.
    - Openings with `side` go through the outside wall of their room.
    - Openings with `between` go through the gap between the two rooms' rectangles.
    - Windows get glass and a sill. Doors get swinging leaves (French pairs get two) that work with "doors open". A colonnade gets its two columns.
  - Floors: a structural slab under each storey, plus one finished floor per room in the room's floor material (oak, pine or wet).
  - The half-landing sits where its flight ends (243.9 cm), not at the storey floor.
  - Stairs: one box per riser (main, back and attic stairs; the cellar is skipped for now). Foundation from grade to the first floor.
- `architect/index.html`:
  - Reads `"kind": "house_plan"` JSON and builds it with `plan.js`. The plan stays the editable source, so editing a room's rect rebuilds the house live.
  - New "House" picker: The Magnolia (the default) or the Starter box. New "Show" cutaway: whole house, first floor, or up to the second floor.
  - Download saves `<id>.plan.json`. Arrow-key moving stays box-models only. `window.HM` exposes the camera and orbit controls for the console.
- Checked headless (three 0.160 served locally): 574 parts, no warnings, no page errors. Screenshots of the whole house and top-down views of both floors look right: rooms, stairs, the rear porch cut, the sun room, windows and doors in place.
- Not done yet: roof, porches and portico, front ornament, cellar, attic. Some door leaves swing outward or the wrong way; that is to be fixed in a later step.

## Architect Magnolia: windows, stairs, door swings checked and fixed (14 Dec)

Asked: "Put attention to where the windows are placed and how the stairs lead to what and which way the doors open"

Done, in `architect/plan.js` (the plan data is unchanged except for one draft window):
- **Door swings** now follow house rules instead of a fixed angle.
  - Outside doors swing in.
  - Between two rooms, the door swings into the room you're entering, never into a hall, passage or landing. A bath always takes the swing. A closet never does; its door swings out into the room. Ties go to the bigger room.
  - The hinge goes at the end nearer that room's corner, so the open door folds back against the wall.
  - French pairs hinge at both ends.
  - Each leaf records which room it opens into; clicking a door shows "door into ...".
  - Checked in node: all 40 leaves, opened, land inside the room they open into.
  - Results: bath doors swing into the baths, closet doors out into the bedroom or hall, the front door into the reception hall, the rear door into the rear hall, the landing's French pair inward, the dining/pantry swing door into the dining room.
- **Front door**: one 91 cm leaf in the middle, glass sidelights either side.
- **Windows** now show what they are: a casing, a sill, a frame between units (the dining and living triples read as three windows), a meeting rail between the two sashes, and the muntins from the plan's lights. So 9-over-1 shows as nine panes over one.
  - Every outside window and door was checked against its room's wall. All sit inside their room's wall, and every door between rooms sits on the wall the two rooms share.
  - Heads line up per storey (213–224 cm), except the kitchen window, which was a draft at 254 cm. Its height is trimmed to 111.8 cm, so the head is at 213. A note is in the plan.
  - The small front window at x 762 sits 9 cm from the bedroom's corner. It mirrors the closet window across the centre bay, which is how the facade is drawn, so it was kept.
  - The landing's French doors to the rear deck now start at the landing's real height (243.9 cm), not the storey floor (319). Same for any opening in a room that sits off its storey's floor.
- **Stairs**
  - Walls are cleared wherever a stair passes: under each pair of treads and 2.1 m of headroom above them, plus the half-landing from its underside up.
    - Before this, the wall between the stair hall and the rear hall cut through the top of the main flight. Walls over the rear porch also blocked the back stair.
  - Steps are now treads with a stringer under them, open below, so you can walk under a stair. Before, they were solid blocks to the floor, which filled the space under the attic stair.
  - Porch cuts are now 3D: the rear porch takes the walls out only from its floor to its ceiling (-7 to 219), and the rear deck from 241 up. The porch and deck get floors.
  - Checked where each flight starts and ends:
    - Main stair: the stair hall (z 0) → half-landing over the rear hall (243.9) → 4 risers back toward the front → the upstairs hall (319).
    - Back stair: the back passage by the kitchen (0) → the servants' stair room upstairs (319). It ends 35 cm from the back wall; you step sideways through the 61 cm door into the servant's bedroom (centre 1050), as the plan says.
    - Attic stair: from the small upstairs hall, through the narrow door at its foot (centre 380, marked tight in the plan), up over the back stair to the attic (608).
- Still open, for step 3: railings around the stairwells and landing (right now you could walk off the edge), the attic and cellar, and the roof.

## Magnolia outside checked against the catalog page (14 Dec)

Asked: "look at all of the inaccuracies / The individual components look great, but just about every part of the house has some kind of sizing or placement issue" (with a screenshot of the portico). She then sent the 1921 catalog page (page 10: elevation, first- and second-floor plans) and a photo of a real built Magnolia.

Findings:
- The plan's measured layout matches the catalog drawing:
  - three giant columns per side in an L (front pair plus one by the terrace);
  - the brick piers flanking the steps;
  - the balcony over the front door;
  - the porte cochere on columns over brick pedestals, and the flat-roofed sun room with a railed deck;
  - the hip roof with a railed top deck, and the pedimented dormer.
- The errors were in how `plan.js` drew the parts the plan only names (column, pier, rail, cornice, pilaster). Fixed in `architect/plan.js`:
  - **Columns**: square plinth, round torus base, the shaft, a neck, then a flared Corinthian capital (three stacked drums) under a thin abacus. Ionic columns (the porte cochere) get a low volute block. Before, the base and capital were plain boxes far wider than the shaft.
  - **Balustrades**: square pedestal posts with caps and ball finials, a heavy moulded top rail, a bottom rail, and fat turned balusters (square foot, round belly, thin neck) at about 15 cm centres. Before, they were thin pickets 12 cm apart, which read as a fence.
  - **Piers** at the steps: 74 cm square brick, a stone cap at railing height, a planter urn with a plant on top (the catalog shows urns with clipped shrubs). Before: 50 cm, too tall, no cap.
  - **Main cornice**: a frieze band (12 cm proud), then a cornice projecting the full eave overhang. The hip roof now starts at the cornice's outer edge, so nothing pokes through the roof.
  - **Portico entablature**: carries the main cornice straight across, so its top now lines up with the house cornice (640 cm rather than the plan's 672), as the catalog draws it. It is split into a set-back architrave and a projecting cornice. The rail sits on top, and the dormer is now visible above it.
  - **Corner pilasters**: an L of two boards wrapping each corner, with a capital. Before, they were mis-sized. Front pilasters behind the columns got a base and a capital.
  - **Dormer** (it was missing): built from the plan's dormer entry. A front wall around the window, glass, a sill, mullions per light group, side cheeks back into the roof slope, the cornice, a gable roof and the front pediment.
- Doors are re-checked: 40 leaves, all opening into their room.
- Not done: modillions and dentils, fluting, the door surround (fanlight and pilasters), the lanterns, window cornice heads. The game still loads the old baked Magnolia; loading from the plan is written but not pushed until checked in-game.

## The game's Magnolia now comes from the plan (14 Dec)

Asked (earlier tonight): "Why would we waste 45 minutes making a walk mode in architect when we have the game that loads the house right there?" and "yes, I need something seriously playable by tonight".

Done, in `forbidden-fields/index.html`:
- `HOUSE_DEFS` magnolia now has `plan:'../architect/plans/magnolia-2089.plan.json'` instead of the baked Ironclad mesh (`houses/magnolia.*` is no longer loaded; the files are left in place).
- New `housePlanMeshes(url)` imports `architect/plan.js` with cache-busting and builds the plan into the game's house meshes, using the same roles, colours and shaders as the other houses:
  - boxes become 6 faces;
  - columns and balusters become 12-sided prisms;
  - the roof's raw triangles have their normals turned up.
  - So editing the plan in the Architect changes the game's house too.
- Role mapping: plaster → `wall.main`, slab → `ceiling.main`, door → `door.leaf`, stair → `stair.tread`, chimney → `cladding.brick`. The rest keep their names.
- Doors are built standing at their open angle, so you can walk through. Door leaves stay out of collision, as before.
- An outside wall is one box, so its faces toward a room are made plaster and only the faces to the open air keep the siding.
- The foundation skirt down a slope now uses the main block's own footprint (`H.footprint`), with its top at local y 0.1, under the first floor. The old version was sized from the whole bounding box including the porches; for this house it would have been a big dark slab across the front.
- `buildHouse` takes either baked meshes (the six abandoned houses) or `H.direct` (plan houses). Floors and walls for walking are rasterised from them the same way as before.
- Checked headless with `?dbgtick` (three r128 served locally): no page errors.
  - From the front, the whole house stands in the field with its portico, porte cochere, sun room, roof deck and chimneys.
  - Inside the hall, the stair, the floors and the plaster walls are in place.
  - Not yet walked through with real input; she should try it on the home page.

## Magnolia in the game: walking fixes (14 Dec, late)

Asked: "None of this is working right". When asked what was wrong, she picked all three: "you get stuck, fall through, or can't get inside", "the house looks wrong in the game or in the Architect", "the layout or proportions still feel off". Then: "Well, I guess this was the necessary taken step for what we're trying to do anyway, so it just means that we're working out the flaws / so logically we should pursue that".

Found with a scripted walk test. `/tmp/walk.py` drives `forbidden-fields/?dbgtick` and probes the game's own house collision (`HOUSE_COLL.floor` / `.blocked`) at:
- the middle of every room;
- every doorway between rooms, plus 40 cm either side of it;
- the front path from the steps to the hall;
- every step of every stair.

`__dbg` now also exposes `HOUSE_COLL`, `HOUSES` and `HOUSE_BUILT` for this.

Fixes:
1. **Falling through every doorway.** The structural slab was given the role `ceiling.main`, and the game leaves ceilings out of walking. The room floors stop at the room edges, so the 14–16 cm wall gap under every doorway had no floor, and you dropped to the ground there.
   - The slab is now role `floor.slab`: walkable, but drawn with the ceiling colour, which is what you see from below.
2. **Back stair top blocked.** The servants' stair room's floor ran over the top of the back stair (floor at 3.21 where steps 13–14 should be 2.79 and 2.99).
   - Room floors now stop at any stairwell coming up through them (`plan.js`), the same rule the slabs already used.

After the fixes:
- Every room and every doorway on both floors is walkable at the right height.
- The front path (portico → terrace → front door → hall) works.
- Every step of the main, back and attic stairs is at its right height.
- Still blocked, as expected: the tiny closets (hat 32 cm, brooms 35 cm, dresses 46 cm, refrigerator alcove, linen). They are narrower than the player (0.22 m radius), so their doors can't be entered. These are the closets the layout simplification is meant to merge.
- Doors re-checked: 40 leaves, all opening into their room.

Still open: "looks wrong" and "layout/proportions feel off". She needs to point at specific spots (screenshots) before more changes.
