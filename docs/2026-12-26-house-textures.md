# House textures, pass by pass (26 Dec 2026)

Step 2 of the plan in `2026-12-26-crosshair-controller-and-plan.md`. Beatrice sent one message with 14 pictures and the
`stacked_stone_wall_2k` material. Every line of it is quoted below with what was done. "Group" is the order she was told:
1 = indoors, 2 = outside, 3 = closets and frames.

| Her words | Group | State |
|---|---|---|
| "If the house is facing north, then the east side fence texture is botched. Here's both east facing surfaces" | 2 | **Done early.** The boards were lit from behind on every face looking toward +x or -z (triangle winding was trusted over the normals). Fixed for the whole house |
| "lighting issue in the back area and the steps should be long planks running along the length (no short pieces), meeting at the corner, 45 degree cut" | 2 | Not started. The black column and beam are partly the baked light |
| "The underside of the roof could use a texture (soffit) (it's typically like aluminum "planks" running perpendicular unlike stairs, and sometimes it has holes" | 2 | Not started |
| "The textures need a depth pass, especially the bricks. Even though it's a flat surface, work on the Magnolia (for some reason its textures are missing currently) has shown on the siding with substance" | 2 | Depth not started. **Magnolia fixed:** the Victorian's paint rules were being applied to it, so all of it fell back to plain trim |
| "also attached is stacked stone material for foundation" | 2 | Not started. Read as: the house's foundation, now brick |
| "then shown is how the back porch is confused for an interior / It has no soffit, and the textures assumed interior rules like the windows" | 1 | **Done** (it is outdoors now). Its soffit is group 2 |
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
| "the closet doors: this is not a texture issue, though they should be bifold, or if not bifold, then they should open outwards from the closet if it's not a walk-in" | 3 | Not started |
| "The double door handles should be metal" | 1 | **Done.** All handles and knobs. Metal now reflects the room |
| "Also a note for stuff like exterior steps, the lines in between the boards should be visible on the ends and line up" | 2 | Not started |
| "Also the garage stairs and railing are all off" | 1 | **Done.** Dark treads and railing, painted sides |
| "And front door frame/window trim" | 3 | Not started |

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

## Checked

Stills in a headless browser at 10:30, not on a real graphics card: stairs, landing, upstairs hall, stove, fireplace, upstairs bathroom mirror, front door,
back porch, garage, both rooms' doorways, east fence, Magnolia. The indoors map was drawn and looked at: both porches are outdoors, every
room is indoors. Every floor still holds you up. **Not checked:** sunset light like her pictures, the games room, bedrooms and closets, phone speed.
