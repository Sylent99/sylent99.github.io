# House textures, pass by pass (26 Dec 2026)

Step 2 of the plan in `2026-12-26-crosshair-controller-and-plan.md`. Beatrice sent one message with 14 pictures and the
`stacked_stone_wall_2k` material. Every line of it is quoted below with what was done. "Group" is the order she was told:
1 = indoors, 2 = outside, 3 = closets and frames.

| Her words | Group | State |
|---|---|---|
| "If the house is facing north, then the east side fence texture is botched. Here's both east facing surfaces" | 2 | **Done early.** The boards were lit from behind on every face looking toward +x or -z (triangle winding was trusted over the normals). Fixed for the whole house |
| "lighting issue in the back area and the steps should be long planks running along the length (no short pieces), meeting at the corner, 45 degree cut" | 2 | **Done.** Full-length boards along each edge, mitred at the corner. The column and beam are modelled inside out, so the bake had lit their hollow insides; re-baked |
| "The underside of the roof could use a texture (soffit) (it's typically like aluminum "planks" running perpendicular unlike stairs, and sometimes it has holes" | 2 | **Done.** Cream folded aluminium planks running out from the wall, every third one with vent holes; re-baked, because half the soffit faces the attic in the model |
| "The textures need a depth pass, especially the bricks. Even though it's a flat surface, work on the Magnolia (for some reason its textures are missing currently) has shown on the siding with substance" | 2 | **Done for brick** (fireplace, chimney): walked through a height map, with its own shadows. Siding already had this. Trim, plaster and roof tiles have not been given depth. **Magnolia fixed:** the Victorian's paint rules were being applied to it |
| "also attached is stacked stone material for foundation" | 2 | **Done.** On the foundation, with real relief from the material's own height map |
| "then shown is how the back porch is confused for an interior / It has no soffit, and the textures assumed interior rules like the windows" | 1 | **Done**, soffit included |
| "When we make it into the house, we find that appliances like the stove and mirrors are made of wood" | 1 | **Done.** Cream enamel stove with dark iron, real mirrors. Ceiling lamp shades, light switches and shower trays were wood too |
| "and there's these horrible black spaces where pieces come together, but you notice them most in between two rooms. and the diagonal walls and windows show it like stepping" | 1 | **Done** |
| "As for the wood paneling, some of it shows gloss, but most doesnt" | 1 | **Done.** One satin for all upright wood, also in rooms you are not standing in |
| "ignoring all of the off baked lighting and shadows, dark areas under cabinets, in the stairwell" | - | Left alone on purpose. It belongs to the light bake, step 3 of the plan |
| "Several wood doors went super glossy" | 1 | **Done.** Same satin as the paneling |
| "The second floor where you can see the side of it uses the floor texture rather than painted wall or wood grain" | 1 | **Done.** Dark wood grain, same as the railings |
| "the textures on the interior steps needs reworked (they should all be the darker brown, including the landing" | 1 | **Done** |
| "The kicker for each step should be painted rather than the wood panel texture" | 1 | **Done.** Cream |
| "and I want the upstairs floor and trim to match the steps and railings" | 1 | **Done.** Floor, skirting and cornices upstairs. Wall panels in the upstairs bathrooms are still blonde |
| "I'd like the fireplace mantle to match the windows" | 1 | **Done.** The dark window frame wood |
| "the closet doors: this is not a texture issue, though they should be bifold, or if not bifold, then they should open outwards from the closet if it's not a walk-in" | 3 | **Done.** Bedroom 3 and games room pairs are bifold. Single closets and the two narrow pairs (hall, small upstairs one) open into the room. Walk-ins unchanged |
| "The double door handles should be metal" | 1 | **Done.** All handles and knobs. Metal now reflects the room |
| "Also a note for stuff like exterior steps, the lines in between the boards should be visible on the ends and line up" | 2 | **Done**, front porch and its steps too: one formula colours the tops and the ends |
| "Also the garage stairs and railing are all off" | 1 | **Done.** Dark treads and railing, painted sides |
| "And front door frame/window trim" | 3 | Looks right in stills since the indoors map and satin were fixed. **She needs to say whether anything is still off** |

## How it works now (all in `game/world/index.html`)

* **Indoors** used to mean "under a ceiling", read from a 10 cm plan of the ceilings. A doorway has no ceiling over the wall's thickness,
  so it counted as outdoors: no lamps, no wood, almost black, in 10 cm steps on slanted walls. A roofed porch counted as indoors. Now each
  storey's walls are drawn into the plan with doors and windows shut, and the open air is flooded in from the edges. What it can't reach is
  indoors (`H.inMap`: red = ground floor, green = upstairs). `roomMap` makes the empty map, the rooms block fills it.
* **Paint** is chosen by `vicPaint` from the part's name and the model's own material name, and only for the Victorian. New finishes in `VIC`:
  `kicker`, `floorDark`, `edge`, `mirror`, `enamel`, `iron`, `shade`. Pattern 20 is a mirror, 21 is metal, 3.3 is the dark floor.
* **Splitting** (`layered`): both floor meshes give their cut sides to `edge`; the stairs' landing is part of the ground floor mesh;
  the bottom step and the garage steps get tread tops and painted sides.
* **Mirrors** show the room's photograph (256 px, taken once per room), so they are soft and do not show you or moving doors.
* **Normals** face whoever is looking, instead of trusting the model's winding.

## Outside pass and closets

She approved it with: "Go for it, I set you to medium since it will be faster and you've got everything planned".

While it was being finished: "make front porch top level go left to right righter than front to back / Keep up the great work". Read "righter" as
"rather". The top level first ran front to back; it now runs left to right, full length, the same way as its steps, with the seams showing on the left and right ends.
The balcony still runs front to back.

* **Slanted steps, second cause:** which lamps reach a spot is also read from a 10 cm plan. `finePlan` redraws both plans three times finer and straightens slanted
  boundaries. A thin line of hall light still shows under a shut door.
* **Stone and brick** (patterns 30 and 31): `tools/house-masonry.py` packs them. Stone is the CC0 Poly Haven material she sent, at 1024 px; the brick was drawn from
  scratch by that script. Both live in the same layered texture as the woods, because a material may only use 16 textures. That texture is now 8 layers
  (about 43 MB of graphics memory, was 21).
* **Soffits** (pattern 32): `eaveLines` finds which way the eave runs for each triangle; both porch ceilings run front to back.
* **Porch boards** (pattern 33): `deckBoards` stores two distances in from the outer edges. The smaller one picks the board, which gives the mitre.
* **Bifold doors**: cut in half when the house is built; `d.fold` is the outer half. The closet side of a door is the smaller space next to it.
* **Light bake**: re-run `tools/bake-victorian.py` if the model changes (about 10 minutes on 2 cores).

## Checked

Stills in a headless browser at 10:30, not on a real graphics card: stairs, landing, upstairs hall, stove, fireplace, upstairs bathroom mirror, front door,
back porch, garage, both rooms' doorways, east fence, Magnolia. The indoors map was drawn and looked at: both porches are outdoors, every
room is indoors. Every floor still holds you up. **Not checked:** sunset light like her pictures, the games room, bedrooms and closets, phone speed.
