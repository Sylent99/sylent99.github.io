# M13g — street networks, averaged from real Toronto-area and Kingston fabric

**Card.** Beatrice, on the first road render: "Not quite. Try to take like 100 sq miles of road
networks from Toronto and kingston area and try to average that, bridges and all. Not dissing your
city and villages though. The roads don't look super convincing in the render you gave, maybe do 1
render per city/town."

So: measure real networks, rebuild the disc's 17 places from the measurements, and render one sheet
per place at 1:1 metres.

## What was measured (`tools/disc_streets.py stats` → `sheets/road_stats.json`)

From the OSM extracts already on disk — Kingston's 12 tiles (`downloads/osm/KingstonDisc`, fetched
2026-11-29) and KingstonFull, plus Milwaukee's 7 tiles:

| sample | city box | km of street per km² | junctions/km² | dead ends | bridge km per 100 km² |
|---|---|---|---|---|---|
| KingstonFull (built-up) | 18.7 km² | **7.28** | 46.4 | 17.9% | 0.19 |
| Milwaukee (dense grid) | 124.5 km² | **10.90** | 83.3 | 22.4% | 1.67 |
| KingstonDisc (all harbour and farmland) | 228.1 km² | 3.85 | 12.9 | 13.9% | 0.31 |

The average of the two **city** boxes is what the generator uses: **9.1 km of street per km², blocks
124 m (from the junction spacing), 20% of streets just ending, 0.93 km of bridge per 100 km²**.
`KingstonDisc` is deliberately left out — averaging a harbour and farmland into a city density is
what made the first numbers useless.

Two metrics had to be fixed before they meant anything, and both are recorded here because they are
easy to get wrong again: counting *nodes* with one use says "78% of streets are dead ends" (it is
counting every interior node), and measuring block faces node-to-node says "blocks are 14 m" (OSM
puts a node every few metres on a curve). Junctions are nodes used by two or more ways; a block face
is the run between them.

**Not the 100 sq mi asked for.** On disk there is 143 km² of city = 55 sq mi (Kingston 18.7 +
Milwaukee 124.5). Toronto is not fetched: it needs one Overpass query, bbox `43.60,-79.46,43.72,-79.32`
(≈50 sq mi of downtown and inner suburbs), highways only, about 10 MB into
`downloads/osm/Toronto_roads.osm`. With that the sample reaches ~105 sq mi, and — more importantly —
Toronto brings the fabric Kingston and Milwaukee do not have: offset grids, crescents, streetcar-era
irregularity.

## What was built (`build` → `sheets/disc_streets.json`)

Each of the 17 places gets a network from those numbers: through routes on the measured arterial
spacing, a local grid on the measured 124 m block, alleys at the measured `service` density (3.3
km/km² — most of what makes a block look built up from above), dead ends at the measured rate,
clipped to dry ground under an 11% slope, anything crossing up to 90 m of water marked a bridge, and
the regional links kept, smoothed (Chaikin — they were A* staircases) and classed by what they join.

| | |
|---|---|
| street in the 17 places | **226.5 km** (was zero: the map had only 16 regional links, 30.8 km) |
| per place | 3.2 (Corstrand) to 13.1 (Marmouth) km/km² |
| regional links | 30.0 km, now trunk/secondary/tertiary by what they connect |
| bridges | 0–2 per place; harbour towns stop at the water, which is what they do |
| determinism | every choice from a hash of the place name; a rebuild is the same map |

Licensing, on purpose: the networks are **generated from statistics, not copied**. OSM is ODbL and
its database is share-alike; statistics are facts and are not. The game stays MIT with its own street
geometry. This is also why the tool measures instead of stamping real linework.

## Renders

One per place at **1:1 metres** (a pixel is a metre, so a street is drawn at the width it will be
driven), relief and water under it, a 200 m scale bar, and the class hierarchy visible:
`sheets/roads_<place>.png` × 17, plus `sheets/roads_sheet.png` with all 17 captioned.

Checked by eye on Tormouth (city) and Aldford (town) and iterated four times to get there:
1. first pass: parallel lines running out into open country, no alleys, 14 streets — a skeleton;
2. elliptical footprint + alley spurs attached to their street (they floated at first) + density
   budget split between through streets and alleys;
3. density thinned by *core* rather than uniformly — a uniform thinning is what made it look ruled,
   and the measured 9.1 km/km² is a box average including river, park and industry, not what a
   residential block looks like;
4. a bug that made every street touching the shore a "bridge" (a whole bay crossed in Kelhaven's
   sheet), and a missing `length > BRIDGE_LONGEST` test after the crossing filter was restructured.

## Open, and the honest limits

- **Toronto.** Allowed but not fetched (the download needs approval). It is the half of the sample
  that would bring irregular fabric; Kingston and Milwaukee are both gridded towns, so the disc's
  towns are gridded towns. Crescents and offset grids are the next generator feature.
- **Not in the game yet.** The networks live in `sheets/disc_streets.json`; they need exporting as
  `"road"` features (plus `zone_*` areas) in `disc_export.py` before anything is drivable. That is
  M13e step 3 and it is export work only — no engine change.
- **No buildings, no footpaths, no sidewalks** in these sheets: kerbs and sidewalks are `roads_view`'s
  job once the roads exist, and junction geometry is card T1.
- Villages at 3–5 km/km² are thinner than the measured average; that is the slope and shoreline
  clipping, and it may be right (a coastal village on a hill is thin) or may want relaxing.

## Second pass — cut from the real layouts, and the Blender scenery in the picture

Beatrice: "idk cut parts of the actual city layouts, sorry but these aren't it ... The shading of
grass is there. but you left out all the rock faces and stuff; check blender please".

**Streets now come out of real city layouts.** `build` defaults to `real`: each place's network is a
square cut (2.6 × its own radius) out of a real extract on disk — Tormouth from Milwaukee's grid,
towns from Kingston's built-up box, villages from the wide Kingston extract — rotated to the place's
own angle, dropped on its centre, clipped to its footprint, its dry ground and its 11% slope, water
crossings bridged. `build <place> generated` still gives the measured-statistics version.

Cutting a real city layout onto this coast needed three fixes, all of them mine:
1. **No footprint clip** — a village got a whole downtown (Fencove at 73 km/km²).
2. **One steep segment deleted a whole street** — six places came out with no roads at all; the steep
   stretches are now cut *out of* a line instead of taking it with them.
3. **A patch dropped on a coastal spit is mostly harbour** — the tool now tries the centre plus 32
   offsets round it and keeps the placement that retains the most street.

That still leaves **9 of the 17 places falling back to the measured generator** (Aldford, Marmouth,
Kelhaven, Aldwick, Torholm, Havmere, Belridge, Linstead, Marhaven, Rincrest): their buildable area is
a strip between the sea and a hill, and a real city block does not fit inside it. Each sheet says
which it is, and so does `disc_streets.json`'s `from` field. 249.8 km of street in the towns.

**Licensing, changed by Beatrice's call**: these are now real OSM linework, so `disc_streets.json`
carries the ODbL attribution and the map must too when it ships. The measured path stays in the tool
for anyone who wants the MIT-clean version.

**The renders now show the Blender scene**, not just streets: the painted surface
(`disc_surface_v2_4096.png`) under a hillshade as the ground, the rock faces from `disc_rock.npz` as
their own coloured polygons along the cliff coasts, and the 110,000 tree placements from
`disc_trees.npz` as crowns. That is what "check blender please" was: my previous sheets were a relief
tint with roads on it, so the strata, the woods and the paint were simply absent.

## Still not in the game — the honest gap

The sheets above are the *Blender* model with streets on top. In game the disc still draws as bare
procedural-tinted ground with sea, because:
- **the painted surface has no path into `ground_view` at all** — the engine tints ground
  procedurally; there is no texture hook, so no grass shading, no sand, no stone;
- **the rock faces have nowhere to go** — the city format's features are areas, lines, points and
  placements; there is no mesh kind, so a 147k-vertex strata wall cannot be a `road` or a `bld`;
- **trees** need a placement that carries per-tree yaw and scale (a `pt` point cannot), which is
  M13e's first item.

So the next three engine items are: a ground texture hook, a mesh/rock feature, and the tree
placement. Everything above is upstream of those.

## Third pass — the ones she picked, and two bug finds

Beatrice, on the contact sheet: "These my favorite" — over the **KingstonDisc** real cuts (Rhosford at
95 streets / 15.2 km, and the fabric crop beside it). So the answer to "these aren't it" is not a
better generator: it is to get that fabric into the places that could not take a plain cut.

Two bugs, both found with a `probe <place> [source]` command rather than by guessing, and both of them
mine from the second pass:

1. **`densest_windows` returned the geometric centre of a 2.6 km cell.** In a cell that is mostly
   harbour the streets sit in one corner, so a 1.9 km patch cut on the cell centre contained nothing —
   which is why six places came out with exactly zero streets while `patch_roads` called directly on
   their own centre returned 44–58 lines. It now returns the **centre of mass of the street** in the
   cell.
2. **A circular footprint for a strip-shaped town.** The coastal villages are spits between sea and
   hill; clipping a 900 m spit with a 280 m circle rejects nearly all of a real patch. The fitted
   attempt now uses an **ellipse from `land_fit`** (the principal axes of the dry ground at the place),
   with the patch stretched along the strip and squeezed across it.

Result: **13 of 17 places are real cuts** (was 8), 256.6 km of street in the towns. Still generated:
Aldford, Kelhaven, Marhaven, Rincrest — four sites where a real patch retains under 40% of the city
density even fitted. Their `from` field says so, and every sheet prints it.

Side effect worth flagging: Rhosford's cut moved to a denser part of Kingston (108 streets / 28 km,
was 95 / 15.2) because windows are now street-centred. If the sparser one was the favourite, the tool
can pin a place's window — not done, because it is only worth doing if she says so.

`probe` is kept in the tool: it prints a place's radius, land fit, the chosen window, how many points
of a patch land inside the footprint / the strip / dry ground, and what `patch_roads` and `fit_patch`
return. That is the instrument that should have existed before the second pass.

## Fourth pass — portals, and the whole map on one page

Beatrice: "All roads must go somewhere unless they're based on a real place like the bridge in the
amazon or the bridges that don't meet is a funny one too, but I'd add a portal for players sake that
still allows them to connect, but I think the nonsense gives it heart. May I see a render of the whole
map."

So **nothing is deleted, straightened or cleaned**. The third pass's honest complaint was that streets
end in fragments; the fix she asked for is not to rebuild the graph but to give every loose end a way
through. `portals` measures every street end against the nearest street it does not touch and sorts it:

| kind | distance | what the game does |
|---|---|---|
| `weld` | ≤ 2.5 m | it *is* one junction drawn twice — join it at export, no portal geometry |
| `join` | ≤ 60 m | a portal |
| `missing-bridge` | ≤ 120 m | a portal, at the funny bridge that does not meet |
| `leap` | ≤ 250 m | a portal |
| `open` | > 250 m | a real cul-de-sac: keep it, that is the 20% every city has |

Result on the current network: **1051 portals, 503 ends welded, 10 open dead ends** across 17 places.
The welded count is the important one — it says most of what the audit called a "dead end" was a
T-junction into another street's interior, which endpoint-matching never saw. `audit` now scores with
that knowledge (`junc/km2` counts welds, `dead%` counts only `open`), and the picture changes
completely: Tormouth 60.2 junctions/km² (reference 65), Dungate 62.9, Rhosford 64.0, against a claimed
2/10 topology a pass ago. The suburbs at 4.9–7.3 are the ones a portal edges but no junction does —
that is the remaining real work, and it is now measured per place instead of guessed.

Also new: `map [px]` writes `sheets/map_whole.png`, the whole disc at 1 px per cell — every town's
streets, the trunk links, a dot per portal, the place names, a 2 km bar. What it shows, in numbers:

* land **211.2 km²** of the 283.5 km² disc, in **two big masses** (110.9 + 95.9 km²) and nine islands;
* land is clipped by the frame at the **north (1.13 km) and west (1.86 km)** borders — the straight
  edges in the top-left of the render are the disc running out of grid, not a coastline;
* **149.2 km² — 71% of the land — is more than 2 km from any street.** Only 24% is within 1 km. The
  towns are a string along the southern and eastern shore and the whole northern half has no network
  at all. At the current 9.1 km/km² that empty ground is room for roughly nine more places.

The wet roads are still the one defect, unchanged: Dungate 6.77 km wet with a 453 m run, Marmouth
4.10 / 433 m, Linstead 3.68 / 346 m, Tormouth 1.68 / 450 m. Beatrice's reading of the water town —
"maybe the sea level rose or a glacier melted and it's forever flooded" — is better than a bug report,
but it needs quays and harbour walls to read as flooded, because right now it is a road surface at sea
level with no bank either side.
