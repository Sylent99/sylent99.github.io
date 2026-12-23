# How the map gets designed (lead, 2026-11-28)

Manca is not laid out by hand. 592,430 footprints already exist; 45,527 of them are in the 8 km
square that loads. Nothing on that scale is drawn — it is **constrained**. So the design work is not
"where does this building go". It is:

1. **Which layers do we keep, and in what order** (below).
2. **What one rule per layer says** — a sentence with numbers in it, not taste.
3. **What the exceptions are** — the heroes, the set pieces, the places you remember.
4. **A view to judge each layer in**, because a rule you cannot see is a rule you cannot tune.

## The layers, in order, and what each one decides

| Layer | Input | What the rule decides | Judged in |
|---|---|---|---|
| **L0 Region** | the 5 × 5 km cut | where the city ends and the county starts; the five districts and their weights | the diorama (M13) |
| **L1 Network** | 40,469 OSM streets | which streets survive, the hierarchy, the five radials, where the test track joins | the diorama + a drive |
| **L2 Blocks and lots** | roads | how a block splits into lots: frontage, corner lots, alleys, parking | a block sheet at 1:500 (T3) |
| **L3 Buildings** | lots + OSM massing | which 25 kits stand where, which 5 heroes, which 1,800 shells get replaced | a block sheet |
| **L4 Interiors** | enterable buildings | which plan family, which rooms, which door | walk it (M5a) |
| **L5 Dressing** | interiors + streets | props, lights, five shingles, five storefronts, foliage, signs | walk it / drive it |
| **L6 The phase** | everything above | the same map, wrong: cliffs, megastructures, corners | the diorama, then on foot |

Each layer may only use the one above it. No façade decisions at L2, no lot decisions at L4. That is
what keeps a generated city coherent instead of a pile of nice objects.

## The five district rules (numbers to tune, not to believe)

Every district gets a **lot rule** (frontage, depth, setback, corner handling), a **use mix**, and a
**height**. From the measurements in `DISTRICTS.md`:

* **Residential** — the measured base: 6,610 zones, median footprint 132 m². Frontage 9–16 m, setback
  4–8 m, one to two storeys, alley behind. Plans fit 97–252 m², so a lot is 300–450 m².
* **Municipal** — deep frontage (20 m+), 1–3 storeys, stone and cream brick, no alley, a forecourt.
* **Industrial** — long spans: 30–60 m frontage, height from the OSM `building:levels`, corrugated and
  panel, rail sidings, no setback (the building meets the street).
* **Retail** — the strip: 6–12 m frontage, zero setback, signs and awnings at L5, parking at the rear.
  1,803 of these qualify for interiors today.
* **Countryside** — no lots at all: field boundaries from the OSM landuse, farmsteads as heroes, roads
  that follow the ground.

## The three views, and why they are the design tool

You cannot tune what you cannot see at the right scale.

1. **The diorama** (map 2, M13): the whole region as an object, flyable. Judged here: districts, the
   network, the edge, the phase geography. One look, whole map.
2. **The block sheet**: a top-down orthographic render of one block with its lots and footprints, the
   way a Sanborn sheet draws it, with the numbers printed beside it. This is where L2 and L3 are
   tuned, and it is a *picture per block* the generator can produce on demand.
3. **On foot**: one block, one house, one room. L4–L6 only exist here.

## The loop

Change one number → rebuild → render the same view → compare the picture. A rule that needs three
paragraphs to explain is not a rule; a rule that cannot be seen in one of the three views is
decoration.

## What to do first

**One block.** Not a district, not a filter pass: a single block in residential Manca, five houses
of one generation on real lots, driven past and walked into (M5a). It is the only way to learn whether
the lot rule, the kit and the plan grammar agree — and everything after it is that block repeated
with a different table.
