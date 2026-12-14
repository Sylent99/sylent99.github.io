# Districts: five kinds of place (lead, 2026-11-28)

Milwaukee 555 has five districts and five of each thing in them. The city file already
*contains* four of the five — the work is rules for filling lots, not more data.

## What the city file already holds

All numbers from `maps/Manca/features.jsonl` (2026-11-28):

| Feature | Count | Notes |
|---|---|---|
| roads | 226,955 | 24 classes: `service` 91,573 (alleys, driveways), `footway` 77,045, `residential` 24,296, `secondary` 7,367, `primary` 6,071, `tertiary` 5,239, `motorway` 1,155, `path`, `cycleway`, `steps`… |
| buildings | 592,430 | `yes` 561,440, `house` 10,453, `detached` 5,305, `garage` 5,142, `apartments` 2,846, `retail` 1,288, `industrial` 1,018, `commercial` 718, `shed` 499, `school` 357, `static_caravan` 241, `church` 186 |
| zones | 6,610 | `zone_residential` |
| zones | 1,657 + 1,379 | `zone_commercial`, `zone_retail` |
| zones | 756 | `zone_industrial` |
| the in-between | 18,160 `green`, 8,779 `parking`, 3,256 `pitch`, 2,390 `water`, 1,581 `wood`, 300 `plaza`, 10 `skatepark` | the biggest fabric in the file |

Roads already carry width (kerb to kerb), lanes, oneway and **sidewalk**; `streets.rs` has a
sidewalk band and a verge; `dress.rs`'s `Zone` already picks the building use from the zone and
the footprint (house under 320 m², flats above; shop under 4,000 m², office above; industrial).

## The five districts (municipal added 2026-11-28; the in-between is not one)

| District | Street class it grows on | Frontage | Setback | Lot depth | Around the house |
|---|---|---|---|---|---|
| **Residential** | `residential`, `service` alleys behind | 12–15 m | 6–9 m | 30–38 m | lawn, drive to the side, garage or shed at the back, street trees in the verge |
| **Retail strip** | `primary` / `secondary`, parking on one side | 20–30 m | 6 m parking apron, or 0 with parking behind | 40 m | a sign at the kerb, lamps, one loading bay, dumpsters behind |
| **Industrial** | `unclassified` / `secondary` + rail where it exists | 30–60 m | 10–15 m | 60–100 m | yard, fence, hardstanding, a chimney or silo at the back, no sidewalk |
| **Countryside** | not in this extraction — see below | 40 m | 30 m | 100 m | field, tree line, ditch for a verge, gravel route, no kerb |
| **Municipal** | `primary` / `secondary`, set back behind a lawn | 25–40 m | 15 m | 50 m | flagpole, steps, a drop-off loop, no shopfronts, one sign board; schools 357 and churches 186 in the file |
| **The in-between** *(not a district)* | any; parking rows, parks, plazas, ballfields | — | — | — | the connective tissue between the five, and 555's home ground: light poles, empty rows, a fence, the odd skip |

All the numbers are **PLACEHOLDER** starting guesses, to be replaced by A13's measured rows.

## Five of each, and the 125 question (Beatrice, 2026-11-28)

Five districts × five building types × five variants is 125 buildings if a variant is a model. It
is not, and it must not be: **a variant is a parameter, not an asset.** The budget has three tiers,
and only the first is authored.

**Tier 1 — 25 kits, the shipped variety.** One kit per district × type, each built by rule and
parameterised five ways (size, frontage, roof, colour, signage/door count). Houses are plans
(`house_plan`) with the room ladder; everything else is a part kit like `dress.rs` already builds
from a footprint. 25 kits ≈ 125 visible buildings.

| District | The five types |
|---|---|
| Residential | house, duplex, apartment block, garage, shed |
| Retail strip | storefront, big-box, fast food, gas, office |
| Industrial | warehouse, workshop, silo, yard building, plant office |
| Municipal | school, church, hall/courthouse, library, fire station |
| Countryside | farmhouse, barn, silo, machine shed, crib |

**Tier 2 — 5 heroes, one per district**, hand-authored and remembered: the Queen Anne, the dead
mall, the grain elevator, the courthouse, the substation on the edge of town. Optional, and the
only places unique art goes.

**Tier 3 — the generator's own variation**, which already exists: 592,430 footprints, dressed by
kind, height and footprint area. Free.

**What is actually on the ground** decides where the effort goes (`features.jsonl`): house 10,453,
detached 5,305, **garage 5,142**, apartments 2,846, retail 1,288, residential 1,163, industrial
1,018, commercial 718, **shed 499**, school 357, static_caravan 241, church 186. Sheds and garages
outnumber schools and churches by an order of magnitude — the humble kits get seen more than the
heroes, which is the argument for spending the days there first.

## The two real gaps

1. **Lots and blocks (T3) are the spine.** Roads and buildings are extracted independently, so
   there is no plot yet: no setbacks, driveways, yards, parking rows or alleys. T3 already says
   "lots split by district rules (frontage, depth, setbacks, driveways, alleys)"; this page is that
   card's input. Everything here is a rule on a lot, never a hand-placed building.
2. **Countryside is not in this bbox.** Milwaukee's crop has no farmland — `green` and `wood` are
   city parks. Rural fabric must be extracted separately (`osm2city --bbox`, the converter already
   takes one) and dressed by its own rules: no sidewalk, ditch for a verge, gravel, wider setback,
   blocky farm buildings. Until then the map has four districts and a city edge.
