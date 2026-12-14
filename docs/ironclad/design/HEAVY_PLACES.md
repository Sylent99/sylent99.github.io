# The heavy places: mines, the drowned valley, the industrial park, concrete in the forest (2026-11-30)

Beatrice, 2026-11-30: *"think of old mining towns, places that got forever flooded by water, or
industrial parks, or a community megastructure like you see in Sweden."* Asked which, she chose
**iron range underground** and **copper / stamp mill** mining; for the flooded place **see it from
above, wade the shallows, and drawdown**; for the megastructure **all of them**: Erskine's wind wall,
the town in one building, the Million Programme estate, *"and also Freeway Park, the Barbican estate,
Sergio Musmeci's bridge, MFO Park, the Tamina bridge, the Verzasca dam, anywhere that's brutalist and
forest-like."* Placement: **both** (re-job some of the 22 places and add new ones).

Sited by `tools/disc_heavy_places.py` on the disc's own ground (`sheets/heavy_places.json`,
`sheets/heavy_places.png`); in the map as `maps/MancaDisc/features.places.jsonl`, appended to
`features.jsonl`. src: spec; every number PLACEHOLDER.

## The one idea under all of them

**Heavy things that outlived, swallowed or replaced their town.** A headframe over a street that
was fenced off when the ground sank. A church spire standing out of a lake. A truck court lit all
night for nobody. A housing block a kilometre long built so a town could stand in the wind. Concrete
with a forest growing on it.

That is 555's subject in architecture: places that are still standing after the reason for them is
gone, which is exactly what a corner is. These are where the phase is thin. Each of these places
should have one corner the shadows use.

## 1. The iron range towns: Cliffgate (re-jobbed) and Ore Hollow (new)

**References:** the Marquette Iron Range (Negaunee's and Ishpeming's *caving grounds*: whole
streets abandoned and fenced when the mines under them collapsed); Kiruna (the town being moved
block by block off its own ore body); Svappavaara (Erskine's wind wall, below).

| layer | rule |
|---|---|
| work | 3 headframes on the ridge over the lode (steel A-frame or concrete shaft house, 38–50 m), each with an engine house; a dry house; an ore dock or a rail spur |
| town | company houses: one 1½-storey type in five variants, on a tight grid downhill from the headframes, a company store, a miners' hall, a church |
| **the caving ground** | the blocks over the old workings: chain-link round them, streets running in with kerbs and sidewalks, foundations, steps up to nothing, trees grown through the asphalt, sinkholes. Walkable through a gap in the fence. |
| sound | the hoist's electric whine, the shaft's air, wind on the fence |
| phase | the caving ground is the thin place: the street that "used to go there" goes there |

**Cliffgate** was the quarry: its rock face is the outcrop, and now the mine follows it down. **Ore
Hollow** sits on an exposed shelf 111 m up, open to the 250° wind, which is why it has the wall.

## 2. The copper town: Redcliff (new)

**References:** the Keweenaw (Quincy's hoist house, Calumet, the stamp mills at Freda and Gay, the
black stamp-sand beaches).

* The **stamp mill** stepped down the slope to the shore, roofless in parts; the sand chutes.
* **Stamp sand**: a dark, wrong-coloured beach that has grown out into the water, nothing grows on it.
* **Hoist houses** on the ridge with cable lines running down to the headframes.
* Poor-rock piles, a smelter stack, rows of company houses.

Sited where the Blender rock faces are thickest on a shore: the lode is in the cliff wall and the
mill stands at its foot.

## 3. The drowned valley: Low Varne (new), behind its arch dam

**References:** the church tower of Curon/Graun standing in Lake Resia; Vilarinho da Furna and
Mardale Green (drowned villages that come back in droughts); the Verzasca (Contra) dam as the wall.

* **The solve is real.** Every gorge narrow enough to close was tried, the water was flood-filled
  upstream to the level each dam can hold (no leak to the sea, nothing touching the map's edge), and
  the one that drowns the most land behind the shortest wall won: **a 390 m wall, 0.33 km² of lake,
  13 m deep on average**, water at 38.9 m above sea level, the crest at 44.9 m and the valley floor at about 10 m.
* **What drowned:** a village on the basin's flattest, lowest ground: five streets, about forty
  house foundations, a tertiary road running in from both shores, and a **church whose spire stands 9
  m out of the water**.
* **See it from above:** the water is the new see-through water, so the streets show through it.
* **Wade the shallows:** the upper end of the basin is shallow; the streets come up out of the water
  there with their kerbs.
* **Drawdown:** `heavy_places.json` carries `level_drawdown_m` (the water at 45% of its depth).
  Lowering it at runtime (by the five times of day, or as an event) is card H4; until then the lake is
  always full.

## 4. The industrial park: Varne Park (new), served by Torholm (re-jobbed)

Not the old brick Valley (Aldford keeps that job): the **post-war light-industrial park**. Tilt-up
concrete boxes with ten loading docks each, truck courts, a loop road with cul-de-sacs, retention
ponds, berms with young trees, chain link, a flagpole, sodium lights over empty courts all night.
The liminal place in daylight: everything is open, nobody is there.

Sited on the flattest ground 1.8 km from Tormouth and 1.5 km from the shore. Torholm's junction
becomes its truck route. In the middle, an **MFO-style trellis park**: a steel frame 18 m tall that
climbing plants have taken over.

## 5. Concrete in the forest: the megastructures

The rule for every one of them: **brutalist and forest-like**, so concrete carries planting. Trees
grow on it, through it and over it. A megastructure without green on it is a parking garage.

| structure | reference | where | why there |
|---|---|---|---|
| wind wall | Erskine, Svappavaara (1963) | Ore Hollow, a 13-segment arc on the windward side, 4–9 storeys stepping up to the middle | the town can only live on that shelf behind it |
| town in one building | Begich Towers, Whittier | **Holmstead** (new), a flat under rock on the north shore of the strait | a cove with no room and hard winters: school, shop and 14 storeys of flats in one block |
| linked slabs on a car-free deck | Miljonprogrammet | Tormouth's edge, the flattest ground 0.9–1.7 km out | the port city's housing boom |
| towers and terraces round water | Barbican | Tormouth centre: 3 towers of 120 m, 4 terraces, a water garden | the city's own heavy heart |
| forest lid over a motorway | Freeway Park, Seattle | the trunk road 700 m from Tormouth's centre | the road cut the city in two, and the park puts the two halves back together |
| shell bridge | Musmeci, Basento bridge | where a trunk road crosses Tormouth's lake | the longest stretch of road over water |
| single arch over a gorge | Tamina bridge | the deepest narrow valley left in the north | the road to the uplands |
| arch dam | Verzasca | Low Varne | the dam that drowned it |
| trellis park | MFO Park, Zurich | Varne Park | a green room in the middle of the warehouses |

## What is in the game tonight

Every structure is a **placement** (`pl`) at its real size: in game it is a labelled **gray box**
until its generator exists, which is the palette test's to-do list working as designed. The
reservoir is drawn as water flat at its level (`ironclad_city::ground_view`, the `reservoir:<cm>`
kind), and the drowned streets and foundations are under it.

**To see the north**, the loaded square has to reach it: `DISC.bat` loads 3 km round the spawn, which
is only Tormouth's side. To fly over everything, set `PUNK_CITY_HALF=16500`, a fly-over and not a
game. The far view shows the land out there at any size, but not the boxes.

## Honest limits

* **The terrain is too low for the two heroes.** The disc tops out at 155 m. The best gorge only
  takes a **35 m** dam (Verzasca's is 220 m) and the best Tamina gorge drops **26 m** (the real one,
  about 200). Both are sited correctly but at a fraction of the scale. They become what you pictured
  once the highlands are lifted in Blender (`DENSITY.md` D2). Re-run the tool after that and the same
  rules will find deeper gorges.
* **No roads reach the new places yet.** The street tool builds streets for the 22 places in
  `districts.json`. The five new places need adding there and the network rebuilding (card H8).
* **The drowned streets are real roads**, so the street-life pass may put lamps on them, under the
  water. Either keep that (lamps lit under a lake at night) or filter `drowned` roads out of `life`.

## Cards

| # | card | done when |
|---|---|---|
| H1 | headframe + engine-house kit (steel A-frame, concrete shaft house) | the 6 gray headframe boxes are buildings |
| H2 | caving grounds: fence, abandoned streets, foundations, sinkholes, trees through asphalt | a walk through the fence gap reads as a street that used to be there |
| H3 | stamp mill (stepped), stamp-sand beach material, hoist houses with cable lines | Redcliff from the water |
| H4 | reservoir drawdown at runtime, and the mud, stumps and foundations it exposes | full by day, drawn down at dawn (or by event) |
| H5 | arch dam mesh (curved, downstream face, crest road) and its collision | the dam reads as Verzasca from below |
| H6 | concrete megastructure kit with planting (deck, slab, tower, terrace, lid, trellis) | all nine read as concrete in a forest |
| H7 | industrial park lots: `industrial_park` row in `WORLD/_shared/districts/use.json` | Varne Park's warehouses on real lots off a loop road |
| H8 | roads to the five new places, with these places' streets | none of them unreachable by car |
| H9 | lift the highlands (Blender), then re-run `disc_heavy_places.py` | a dam over 150 m and a gorge over 120 m deep |

## Questions back to Beatrice (the quiz)

1. The drowned village: what era is it, and does anything still *live* there, like lights in the
   church at night?
2. Should the caving grounds still have their houses (empty and leaning), or only foundations?
3. The town in one building: is it lived in now, or the one megastructure that has been emptied?
4. Drawdown: by time of day, by the five-day cycle, or as a one-time event the player causes?
5. Which of the nine megastructures is the one you would put on the box art?
