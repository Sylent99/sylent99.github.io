# Skate practice page (2026-12-10, late afternoon)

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
| Y / Y Y | Chinese nollie / Nollie | pop ×0.6 / pop, nose snaps down |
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
