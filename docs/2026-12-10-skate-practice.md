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
