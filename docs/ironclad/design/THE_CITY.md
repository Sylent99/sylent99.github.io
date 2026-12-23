# The city: what competes with GTA VI (lead, 2026-11-28)

Beatrice: "we're using Leonida to train a procedural generator to make an equally detailed map with a
layout that feels like a mix between Milwaukee, Brazil and Leonida — but we need a map that competes
with GTA VI."

## The comparison that can be won

Not scale. Leonida is 209 GB, 25,642 archetypes and years of art; a bigger map loses on every axis
we can't buy. What a player can actually compare, standing on one street, is **detail per square
metre**: plans that fit their lots, doors where people walk, rooms with a reason, a district that
smells like itself. So the bar is density, not area — beat it in five blocks and the game reads as
richer, not smaller. That is also the only bar Ironclad's renderer is built for.

## The idea: not a blend — a seam

A melange of Milwaukee + Brazil + Leonida reads as an art dump. A **seam** reads as a place.
Purgatory is assembled from memory, so the city is two fabrics that do not belong together, meeting
along one hard line — a river, an overpass, a retaining wall — and the game lives at the seam:

* **Side A, the grid: Milwaukee + Detroit** (Beatrice, 2026-11-28), both on the same 1/8-mile
  Midwest plat, and the city's face is **old architecture**: Richardsonian Romanesque, Beaux-Arts,
  Art Deco, terracotta on brick. Milwaukee gives the cream brick, the Polish flats, the corner tavern
  with the door on the chamfer, the German Romanesque city hall. Detroit gives what Milwaukee lacks:
  **a radial plan laid over the grid** (Woodward's spokes), the Art Deco tower, the two-storey brick
  commercial strip with a cornice and a painted ghost sign, and the century of ruin — Michigan
  Central, the Packard plant, the theatre with the car park inside it. That ruin is 555's stage
  ladder already built, at 1:1.

  Five archetypes carry the whole city's face: **the brick commercial block** (2–3 storeys, cornice,
  storefront, transom, ghost sign), **the flat** (two-storey, side entrance, one unit up one down),
  **the church or hall** (spire or gable, stone steps), **the Art Deco or Beaux-Arts tower** (5–12
  storeys, terracotta, the one landmark on a corner) and **the shed** (garage, workshop, yard
  building) — the five of every block.
* **Side B, the hill:** Brazilian luso-colonial. Streets that follow the land, walls at the kerb,
  tiled roofs, colour on plaster, steps instead of ramps, one church on the high point, laundry and
  wires overhead.
* **The coast: Normandy chalk** (Beatrice, 2026-11-28 — *instead of the beaches*: "catacombs and
  cliffs, it's gotta be France"). Étretat's white chalk, the Porte d'Aval arch and L'Aiguille
  needle, the *valleuses* (dry valleys that cut to the sea), flint bands, grazing on the plateau.
  Grey-green sea, rain, fog. Chalk is the single best material this game could have been given: it
  *is* paper, it bands like a print, and it goes grey in the wet.
* **The mood still comes from the north** (Beatrice, 2026-11-28, kept): fog that owns half the frame,
  sea that is never warm, ambient light nine days out of ten, a working coast rather than a resort.
  The industrial language stays: quay, fish market, ice plant, boatyard, ferry landing, nets and
  crates on the cobbles, a lighthouse on the outer mole.
* **The seam is vertical, in three tiers.** Chalk country stacks: **the plateau** (fields, wind, a
  chapel, the edge fenced off), **the valley town** (the grid, the harbour, the fishing terraces),
  **the quarries** (catacombs: the same chalk, mined). The cliffs above and the tunnels below are the
  *same rock*, so the underground is a consequence of the geology rather than a fantasy — and it is
  literally true: Paris's catacombs are old limestone quarries, and Reims' champagne cellars are
  chalk *crayères*. A town in this landscape has catacombs the way a mill town has a river.
* **Erosion is the stage ladder.** Chalk retreats about a metre a year in places and drops without
  warning: a road that ends in air, a house behind a fence, a garden with half a garden left. 555's
  five stages are already in the ground, so the unease needs no monster.

  Why this is a better picture than a beach: overcast light makes the *look* do the work it was built
  for (cel bands, ink, texel LOD, fog dissolve, the paper stocks going cool and soft) instead of the
  sun doing it; and a cold coast is the honest backdrop for "uneasy, never horror" — nothing there is
  trying to look nice.

Why this beats the blend: each side stays internally coherent, so the rules stay simple and the
generator stays honest; the incongruity is the *content*, not a compromise — exactly the project's
"uneasy, never horror", and exactly what a remembered city looks like.

## Three rule tables, one seam rule

| | Grid (Milwaukee) | Hill (Brazil — optional, the one warm district) | Chalk coast (Normandy) |
|---|---|---|---|
| Street | orthogonal, 660 ft blocks | contours, 6–9 m wide, steps | terrace along the shore, stairs between, quay at the bottom |
| Lot | 9–12 m frontage, alley behind | wall at the kerb, 4–6 m frontage | narrow, deep, wall at the kerb; the cliff owns the back |
| Building | timber and brick flat, gable, 2–3 storeys | tile roof, plaster colour, stepped | chalk and flint, slate roof, shutters, 2–4 storeys, tall windows |
| Underground | none | none | **the quarry**: chalk galleries, pillars, the ossuary, a stair from a cellar |
| Materials | 5 exterior, 5 shingle (grey / cream / oxide) | 5 tile, 5 render (the only saturated set) | 5 chalk / flint / slate / oxide / grey-green |

A third tier is a third set of rules — and it is the cheapest tier of all, because a chalk gallery is
a box with pillars, and it is the one place in the game where the paper look and the real geology are
the same thing. Chalk *is* the paper stock.

Brazil survives as **the cannery quarter**: narrow lanes of colour wedged into the grey, the one warm
thing in the frame. Subordinated rather than blended — when the palette is cold, a single warm lane
reads louder than a whole tropical city, and it gives the work force its own territory.

`DISTRICTS.md` holds these; A13 measures them; A16 supplies the door rhythm.

## Using the reference as training data (the honest version)

Fit *distributions*, not placements (A16's rule, `PROVENANCE.md`'s meter). What is worth learning
from a finished AAA map is the **density curve**: doors per 100 m of frontage, plans per block,
props per 10 m of kerb, storeys per district, how quickly a street's character changes. Those are
numbers, they are ours to use, and a generator fitted to them produces cities that *feel* like
theirs without containing it.

## What to build, in order

1. The **seam** generator: the tideline, where the plat stops and the rock starts. Nothing else until
   that edge is convincing.
2. The **density curve** from the fitted numbers, checked on one 500 m × 500 m square.
3. Interiors and doors (M5a/M5c) so the density is enterable, which is where the comparison is won.

## Reference shores (2026-11-28)

What "rocky, unforgiving" actually looks like, and what each one gives the generator. Three are
enough to build from; the rest are for texture and mood.

| Place | What it gives |
|---|---|
| **Juneau and Sitka, Alaska** | the grid pinched between cliff and water: streets that end in stairs, the cannery waterfront, gold-rush brick two blocks from rock. The tideline seam, exactly. |
| **Lofoten and the Faroes** (Svolvær, Gjógv, Saksun) | vertical rock straight out of the sea, villages of ten to forty houses, turf and grey timber, 200+ rain days. The shore that cannot be platted. |
| **Chiloé, Chile** | *palafitos*: stilt houses over the water with tile roofs and colour. The cannery quarter's Latin bridge, so the warm district is not invented. |
| **Tongass / Haida Gwaii, BC** | temperate rainforest to the waterline: black spruce, moss, deadfall, the treeline deciding where a town can sit at all. |
| **St Kilda, Skye, Hoy** (Scotland) | cliffs with abandoned stone rows on the slope — a village already at the end of its stage ladder, which is 555's own subject. |
| **Vestrahorn, Látrabjarg, Westfjords** (Iceland) | black basalt and black sand: the palette's darkest end, and the wet sheen the paper stocks should copy. |
| **Newfoundland, Cape Breton** | grey sea, grey rock, painted wood houses in faded oxide and cream: the licence to keep colour in a cold place. |
| **Kenai Fjords, Prince William Sound, Aleutians** | fjord walls a thousand metres up out of the water; then treeless wind-scour as the northern extreme. |

Useful axis for the district rules: **forest → wind-scoured**, from Tongass to the Aleutians —
vegetation as a district knob, not decoration. And the rock's colour varies by source (black basalt,
pale granite, green-black wet stone), so five ground materials cover three continents' worth of shore.

## Germany and Belgium: flat, and held back (2026-11-28)

Neither has an unforgiving rocky coast, and pretending otherwise would be the one thing wrong with
the idea. Germany's coast is Wadden mudflat, dune and sand; Belgium's is 65 km of beach from De Panne
to Knokke with a seawall at Ostend. The two exceptions are islands and worth having as landmarks:
**Jasmund's chalk cliffs on Rügen** (white chalk, beech on top) and **Heligoland's red sandstone**
(Lange Anna).

What they give instead is better for a cold working coast: **the sea that has to be held back.**

* **Dikes, sea walls, breakwaters, moles, tetrapods, sluices.** Zeeland, the Ostend seawall,
  Zeebrugge's mole, Bremerhaven's locks. A town whose edge is *built* — and inhabited: stairs, lamps,
  benches, a promenade, fishing from the top of it.
* **Brick and steel.** Flemish and Dutch row houses, Charleroi and Liège's slag heaps (*terrils*),
  the Ruhr's Zollverein and gasometers: the industrial vocabulary the mill town needs, in brick and
  corrugated iron rather than concrete.
* **Water infrastructure as architecture**: the pumping station, the lock gate, the sluice house.

Production consequence, and it is a good one: **a dike is cheaper than a cliff.** A rock face has to
be authored terrain; a dike is a rule-built box with stairs, lamps and a rail, and it reads as
unforgiving precisely because the water beyond it is doing the threatening. So the seam has two
legal forms — *rock* (Alaska, Lofoten) and *revetment* (Zeeland, Ostend) — and the second is the one
to build first, because it proves the seam's rules without waiting on terrain.

## The map's composition (Beatrice, 2026-11-28)

Her list: **Everglades, Tongass, alpine, Étretat and the catacombs**, at GTA VI detail and coherence.
Four climates that do not touch anywhere on Earth. What is missing is not a fifth biome — it is the
things that make four into one place.

### 1. The thread (the missing fifth)

One line that runs the whole map and is crossed a hundred times: **the coast road + the river it
follows + the rail line beside it.** Swamp delta at the mouth, forest in the hills, the chalk coast
where it meets the sea, the alpine pass where it starts. Every biome is *a stretch of the same road*,
which is exactly how Rockstar makes their maps cohere. It is also the game's loop: you drive the
thread, and the thread changes under you.

### 2. The proportions (do not build four maps)

ISO detail is a per-square-metre budget, so four biomes at full detail is four games. One **core**,
three **fringes**:

* **Core — the chalk coast and the catacombs.** The only biome with three tiers stacked (plateau,
  town, quarry), the built seam, and the cheapest third tier in the project. This is where the game
  is set; everything else is reachable.
* **Fringe — the Everglades delta** at the river mouth: water, sawgrass, stilts, heat, mosquitoes.
  The south end of the thread.
* **Fringe — Tongass** in the hills behind the town: rainforest, deadfall, logging roads, rain.
* **Fringe — alpine** as the far ridge and the pass: the treeline, the funicular, the snow.

Each fringe is a *narrow band* along the thread, 300–600 m deep — enough to be a change of world, not
enough to be a second game. That is how one person ships four climates.

### 3. What is still missing, by category

* **Water as a system** — rivers, lakes, tide, flood, marsh: three of the four biomes are water
  biomes and nothing in the code models water yet beyond `water` areas drawn flat.
* **A settlement per biome** (5): chalk harbour town (core), logging camp (Tongass), alpine hamlet
  and funicular station (alpine), stilt fishing hamlet (delta), and the mill/quarry village between.
* **An industry per biome** (5): fish quay and ice plant, sawmill and log booms, quarry and lime kiln,
  peat and phosphate, cable car and hydro.
* **Weather per biome** (5): sea fog, rainforest rain, alpine snowline, delta humidity and storms, and
  the flat grey calm that belongs to none of them.
* **The transitions** (4 seams + the tideline): swamp→forest (bog and beaver meadow), forest→alpine
  (treeline), alpine→chalk (a gorge through the plateau), chalk→delta (the drowned valley at the
  river mouth). Each seam is a rule, and each one is where the player will actually spend time.

### 4. The one honesty check

Swamp and Tongass cannot be neighbours in the real world — a 1,500 km latitude stretch compressed
into one map, which GTA does too. In 555 it has a better justification than geography: the map is
assembled from memory, so climates collide at seams, and a fog bank or a tunnel is where you change
world. Say it in the fiction and the incoherence becomes the subject instead of a flaw.

## The mountain roads: real engineering, free swoop (Beatrice, 2026-11-28)

"I want the realest street layouts possible, but with some nice swoopy race tracks snuck into the
more mountainous regions to encourage exploration."

The two halves have different rules, and that is the whole trick:

* **In town, real.** Milwaukee's and Detroit's layouts come from OSM — every block is where a block
  actually is. Nothing invented, nothing swooped; a city street that bends for fun looks wrong to
  anyone who has walked one.
* **In the mountains, real *engineering*.** Real mountain roads are already swoopy, and not because
  anyone designed a track: **grade limits force the line.** A road may not exceed 8–10 % (alpine
  passes go to 12 %), so it follows contours where it can and stacks **hairpins** where the slope
  beats it. Copy the constraints and the fun appears by itself.

### The constraints that make it feel real

| Thing | Value | Why it reads right |
|---|---|---|
| Max grade | 8 % (10–12 % on a pass) | forces contour running and switchbacks |
| Sweeper radius | 60–200 m over 8–12 % grade | the "swoop" is a long radius with the ground falling away |
| Hairpin radius | 8–12 m, stacked 3–6 | the classic stack, one above the other, with a retaining wall |
| Lanes | 2 × 3.25 m, no shoulder, guardrail on the drop side | cheap and instantly believable |
| Cut and fill | cut bank uphill, retaining wall downhill | the road's *signature*: rock face one side, drop the other |
| Bridge / viaduct | over the ravine, 80–200 m | the one place the road can be seen from outside |

### The five devices (the five of everything, in road form)

1. **The switchback stack** — five hairpins in a row, each with a wall to look down onto the one below.
2. **The cliff ledge** — cut into the chalk or the alpine rock, guardrail, drop, sea or valley below
   (Chapman's Peak, the Amalfi road, the Route de la Corniche).
3. **The viaduct** — a curve carried over a ravine on arches, visible from the valley floor.
4. **The tunnel** — through the ridge, an entrance you can see from three hairpins away.
5. **The closed circuit** — an old logging or quarry loop that happens to close on itself: 5 roads and
   5 hairpins, faded paint, barriers, no crowds. The 555 version of a race track: a hill climb that
   was quarantined, not built.

### How to generate it, and why it is cheap

1. Terrain first (F1's heights or the alpine heightfield).
2. A least-cost path with the **grade constraint as the cost**, weighted by scenery (a cliff edge is
   expensive to build, so the road hugs it only where the alternative is worse — which is exactly why
   real cliff roads exist).
3. Where the constraint cannot be met: insert a **hairpin stack**, sized to the drop available.
4. Extrude the ribbon with the two profiles (cut uphill, wall downhill), and the road is done.
5. Place the **five vista points** where it exits a cutting or crosses a viaduct — car park, a rail,
   a bench, a sign. That is the exploration reward, and it costs nothing: a wide spot and a view.

Reference roads, all real: the Tail of the Dragon (318 curves in 11 miles), Stelvio's 48 hairpins,
Trollstigen, the Nordschleife (a public road that became a circuit — the model for device 5),
Chapman's Peak, the Amalfi road, the Col de Turini, and the Route des Crêtes in the Vosges.

One warning: a swoopy road is *fast*, so the mountain is where the frame budget goes. The Nordschleife
look is achieved with long sightlines and few draw calls, not with dense roadside detail — the far
hills are `clean_lod`'s blocks, and that is the only way it holds 60 on the 580.

## Backwardness, and the hilly town (Beatrice, 2026-11-28)

*"That sounds too much like GTA V, it was ass. This needs more like backwardness — maybe cliffside
cities and a hilly city, not like San Francisco."*

So: not the sunny Californian hill town — no painted ladies, no cable cars as an attraction, no
pastel postcard. **Backwardness**: a town built for a world that no longer exists, with everything
since retrofitted badly. The car arrived and the town never agreed to it.

### The rule

* **The town predates the car.** Lanes are too narrow for two, stairs stand in for ramps, the only
  through-road is forced along the shore. A vehicle can come in and immediately regrets it; a
  skateboard or a pair of legs is faster above the harbour. That makes the sim's two halves *mean*
  something, which no flat grid can.
* **Nothing has been rebuilt properly.** Walls propped by other walls, a corrugated patch over a
  stone one, a house holding up the road above it, a stair rebuilt in 1973 out of what was on the
  skip. The detail budget goes on *patches*, not ornament — and patches are cheap to generate.
* **The wrong side is up.** The wealth is at the bottom by the harbour; the top of the hill is the
  side the town doesn't talk about. Services arrive last where the climb is longest.
* **No views gifted.** No axial boulevards, no symmetrical façades, no vista framed for you. You
  climb a stair between two walls and the reward is a sliver of sea between the buildings and
  someone's washing.

### The models

* **Valparaíso, Chile — the primary.** 42 *cerros* above a port, **funiculars** (*ascensores*) as
  public transport, **stairs that are streets with names and addresses**, corrugated tin and paint,
  houses on stilts stacked up the ravines, no grid anywhere. This is the town, not San Francisco.
* **Guanajuato, Mexico** — houses stacked in a ravine, alleys that are staircases, and the river
  covered over to make **tunnels under the city** (which pairs with the chalk quarries perfectly).
* **Clovelly, Devon** — the extreme: one cobbled stair of a village, no vehicles at all, goods moved
  by sledge and donkey. The "backward" end of the spectrum, worth one district.
* **Naples and the Amalfi towns** — Mediterranean verticality, stairs as public right of way.
* **Bergen, Norway** — the cold, wet, wooden version, which is the closest cousin to the chalk coast.
* Keep the **Hong Kong monster-building pack** in mind as the opposite morphology: verticality as a
  stack instead of a hill.

### The five devices of backwardness

1. **The stair-street** — a street with a name, an address, a handrail, and a gradient no wheel
   survives; deliveries by hand-truck.
2. **The funicular** — half working: one car, two stations, a timetable nobody keeps, the lower
   station built into a wall.
3. **The too-narrow alley** — a shortcut a person takes and a car cannot; the map's fastest route is
   the one you can't drive.
4. **The hole in the wall** — a 19th-century retaining wall with a doorway cut through it in 1950,
   which is now the main way into the oldest quarter.
5. **The house that holds up the road** — a building whose roof is the terrace of the street above;
   the road's retaining wall is somebody's living room.

### What happens to the swoopy road

It stays, minus the racing. A hairpin stack in a backward town is not a circuit — it is the
**quarry road**, the **pilgrim road**, the **coal road**: the only way up, built for carts, with a
sledge rail beside it and a wall to look down onto your own chimney. Same geometry, opposite
feeling: nobody built it to be fun, which is exactly why it is.

San Francisco is the one hill town *not* to copy: it is the hill town with the money, the grid and
the postcard. This city is the one that kept the stairs.

## The two registers: the drive, and the megastructure (Beatrice, 2026-11-28)

*"Maybe the missing piece is Norway — since I'm actually trying to design the driving part and
megastructures, not the small stuff which is like France."*

That reorders everything, and it is the right order. France (chalk town, shutters, catacombs) is the
**small register**: a place to stand in. The game she is actually designing is the **large register**:
distance, structure, and the thing you drive through. Two registers, and each has its own country.

### Register 1 — the drive: Norway

Norway is not a scenic addition, it is the *catalogue of road engineering*:

| Type | The real thing | What it gives the game |
|---|---|---|
| **Fjord ferry** | the crossing every 20 minutes, cars nose to tail, the ramp that lifts | the one place driving stops and the game can breathe; a moving platform with a view |
| **Subsea tunnel** | Lærdal (24.5 km), the Atlantic's subsea links | the long dark; lighting as rhythm; the exit as an event |
| **Suspension bridge** | Hardanger (1,310 m span), the fjord crossings | the hero shot of the map, and the only place you see the whole valley |
| **Switchback pass** | Trollstigen (11 hairpins), Geiranger, the Atlantic Ocean Road | the swoop, with a reason: the only way over |
| **Interchange / tunnel portal** | any Norwegian town's edge | the seam between the drive and the town |

Everything she wants from driving is in that table, and none of it needs inventing. Norway also
settles the road *width* question: two lanes, a guardrail, a rock cut on one side, water on the
other — the same cabin the 580 can afford.

### Register 2 — the megastructure: the thing that outlived its purpose

Norway gives the *infrastructure*; purgatory gives the **reason**. In a backward place, a
megastructure is never built for the future — it is what is left when the future didn't arrive:

1. **The dam** — a concrete wall across a valley with no water behind it, and a road along the crest.
2. **The mine head** — the winding tower, the headframe, the portal into the chalk (this is where the
   catacombs and the megastructure become one system).
3. **The silo / grain terminal / container stack** — the vertical volumes that read as architecture
   but are not buildings (the Hong Kong pack's logic, ours).
4. **The interchange** — four levels of concrete with three lanes in use and a sign pointing at a
   town that is no longer there.
5. **The housing stack** — the *mikrorayon* / monster-building form: one block, five entrances, five
   stairwells, barely inhabited. This is the same object as the five-storey walk-up in the city and as
   the monster building on the coast.

Reference register: NaissanceE (already the model for `liminal.rs`'s backdrop ring), Kowloon Walled
City, Archigram's plug-in city, Soviet *mikrorayon*, Habitat 67, cooling towers, the motorway
interchange as landscape.

### What this changes on the board

* **The city is background, not the subject.** It is where you start and where you end; the drive and
  the structures between are the game. So M5a/M5c (enterable houses) stay, but they are not the
  headline — the headlines are the road network and the five megastructures.
* **Distance becomes the budget.** A driving game needs 10–30 km of road, so streaming (T18) and the
  diorama map (M13) stop being nice-to-haves and become load-bearing.
* **`liminal.rs` is already the megastructure system** — the kit of blocks, pillars, cornices, light
  cubes and voids, placed by rule, in white and grey. That is register 2, already written. It needs
  the five types above, and it needs to be *reachable* rather than only a backdrop.
* **France stays, demoted.** The chalk coast, the catacombs and the stair-streets are the small
  register: the place you drive *to*, get out, and walk. Which is the right reason to have them.
