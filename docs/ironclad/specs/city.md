# Ironclad City (`city.json` + `features.jsonl`), format 1

A real place's streets, buildings, water and parks, as an open format the engine loads directly.
`osm2city` writes it from OpenStreetMap (a Geofabrik `.osm.pbf` extract cut to a box with
`--bbox`, or Overpass `.osm` tiles); anything else (a hand-drawn town, another open data set)
can write the same files. Code: `crates/city_layout` (reader, writer, converter, collision world),
`crates/skate_app/src/osm_view.rs` (drawing), `maps.rs` (loading). src: spec.

## Folder

`maps/<name>/` (or `assets/private/maps/<name>/`) holding:

* `city.json`: the header (one JSON object).
* `features.jsonl`: one feature per line (JSON object), any order.

Converted OpenStreetMap cities are git-ignored (`/maps/*/city.json`, `features.jsonl`): they are
large and anyone can rebuild them with `scripts/OSM_CITY.bat`.

## Ground heights (optional)

`terrain.json` + `terrain.bin` beside the features: a height grid in the city's plane.
`terrain.json` holds `format` (1), `x0`, `y0` (cm, the south-west sample), `step` (cm between
samples), `cols`, `rows` and `source`; `terrain.bin` is `rows × cols` f32 little-endian metres
above sea level, rows south to north, each west to east. Between samples the ground is the two
triangles of each cell split from its south-west to its north-east corner (the same triangles the
collision and the drawing use). `osm2city terrain <map> <tiles>` builds it from AWS Terrain Tiles
(terrarium PNGs: height = R·256 + G + B/256 − 32768 m), which `tools/terrain_fetch.py` downloads.

## Units

Centimetres, x east, y north (z up where it appears), measured from the header's `origin`.
Points are flat arrays of whole numbers: `[x0, y0, x1, y1, ...]`. Lat/lon map to the plane by an
equirectangular projection about the origin: `x = R·Δlon·cos(lat0)`, `y = R·Δlat`, R = 6 371 008.8 m
(scale error under 0.3 % across a metro area).

## `city.json`

| key | meaning |
|---|---|
| `format` | `1` |
| `kind` | `"ironclad-city"` |
| `name` | display name |
| `origin` | `[lat, lon]` of x = y = 0 |
| `spawn` | optional `[x, y]`: where the game starts |
| `bounds` | optional `[x0, y0, x1, y1]`: the area converted |
| `source`, `license`, `attribution` | where the data is from; the game shows `attribution` in the map's name |

## Features (`t` = type)

| `t` | keys |
|---|---|
| `road` | `k` class (OSM `highway`: `residential`, `primary`, `footway`...), `w` width cm, `l` lanes, `n` name, `o` one-way 0/1, `b` bridge 0/1, `lay` OSM layer, `sw` sidewalks (bit 0 left, bit 1 right of the drawing direction), `p` centre line |
| `bld` | `k` kind (OSM `building`), `h` wall height cm (ground to eave or parapet), `roof` (`flat`, `gabled`, `hipped`...), `y` year built (optional), `n` name (optional), `lv` levels, `mat` / `col` / `rcol` building material, colour, roof colour, `shop` 1 when a shop, office, café, bank... is in it (all optional), `p` footprint ring |
| `pt` | `k`: `lamp`, `tree`, `bus_stop`, `signals`, `stop`, `crossing`, `bench`; `p` one point (OSM tagged nodes) |
| `area` | `k`: `water`, `sea` (lake / sea from the coastline), `green`, `wood`, `sand`, `pitch`, `skatepark`, `parking`, `plaza`, `zone_residential` / `zone_commercial` / `zone_retail` / `zone_industrial` (not drawn: for the district generators); `p` ring |
| `line` | `k`: `rail`, `tram`, `river`, `stream`, `canal`, `drain`; `w` width cm; `b` bridge 0/1, `lay` layer; `p` polyline |

Rings don't repeat their first point; either winding is accepted. Unknown keys and types are
ignored, so later versions can add to a line without breaking this one.

## Loading (the game)

Only a square of the city loads: `PUNK_CITY_HALF` metres each way (default 4000 = an 8 km square)
round `PUNK_CITY_AT=lat,lon`, else the header's `spawn`, else the origin. Roads and lines are cut
at the square's edge, areas clipped to it, buildings kept whole if their middle is inside. The
square is then moved so its centre is the world origin (f32 stays precise anywhere in a metro).

The collision world (`city_layout::to_world`): flat ground over the square; every building solid
(walls take wallrides; roofs flat, or a gable on a rectangular footprint with a pitched roof);
drivable roads' centre lines in `World::roads` (drift assist); restarts on the biggest roads,
at most one per 500 m cell; the `sea` shore as kill curtains. Rivers and ponds are drawn only.

## Conversion defaults (`osm2city`, all PLACEHOLDER until measured)

* Road width: the `width` tag, else `lanes` × 3.4 m (+ 1–2 m), else by class (residential 9 m,
  service 4.5 m, links 6 m, paths 2 m).
* Wall height: `height` (×0.72 under a pitched roof), else `building:levels` × 3.2 m, else by kind
  (house 6 m, garage 2.7 m, apartments 10.2 m, shop 4.8 m, industrial 8 m, church 13 m) or, for
  plain `building=yes`, by footprint area.
* Pitched roof (gable, pitch 0.62 rise per half-span) by default on houses, garages and untagged
  buildings under 250 m².
* Tunnels are left out. Bridges (`b` = 1) keep their `layer`.
* Building kinds `bridge`, `roof`, `carport`, `canopy` are left out (not solid from the ground).
* A water multipolygon cut off by the data's edge (Lake Michigan) is closed along the edge, on the
  side with fewer buildings and roads; a cut-off lake becomes `sea`.

## What the game adds at load (`City::load`)

* **Streets as built** (`city_layout::streets`): a junction where 3+ drivable ground-level roads
  meet (the hull of the road mouths, one height), roads cut into pieces and trimmed to the mouths,
  sidewalks cut where they'd lie on other asphalt, kerbs, markings (double yellow on arterials,
  dashed yellow on other two-way through roads, white lane and edge lines) and crosswalks (at
  mouths with sidewalks, and at OSM `crossing` points).
* **The ground pulled to the streets**: fully to the road's height within 12 m of its edge,
  fading out by 70 m (collision and drawing).
* **Every building dressed** (`city_layout::dress`): use (houses, garages, sheds, flats, shops,
  offices, industry, churches, schools, civic) from the kind, footprint and land-use zone; year
  (OSM, else by distance from the map's origin, Milwaukee's growth rings); period style
  (`skate_sim::style`); height for untagged buildings from use and footprint; gable / hip roofs on
  the footprint's frame (when it fills 80 % of it), flat with parapets on blocks; finish (siding,
  brick, cream city brick, stucco, wood, stone, glass, panel, metal); plinth; windows, doors,
  garage doors, shopfronts, porches.
* **Street life** (`city_layout::life`): mapped lamps, trees, stops, signals, stop signs and
  benches, then lamps on the verges, street trees on residential verges, park and wood trees on a
  jittered lattice, parked cars at residential kerbs; one shared check keeps them off roads, out of
  buildings and water and off each other. Lamps, signals, signs and bus shelters collide.
* **What's underfoot** (`life::GroundIndex`): asphalt, sidewalk concrete, paths, grass, dirt, sand.

## Tile cache (`tiles.bin`, `city_layout::tiles`)

Beside `features.jsonl` the game keeps `tiles.bin`: the same features cut into 500 m tiles in one
binary file, so a region reads only the tiles under it (Milwaukee: 2 s to read the JSON lines
whatever the region; from tiles, 8 km square 0.19 s, 3 km 0.06 s, 1 km 0.03 s). It is made the
first time a map loads after a convert (Milwaukee ~3 s, 75 MB, 9,854 tiles) and remade whenever
`features.jsonl` changes (it is stamped with that file's size and time). Git-ignored like the
features. Roads and lines are clipped to each tile they cross; areas are clipped to each tile
they cover (their cut edges lie on the tile grid and are not shores); buildings are kept whole in
the tile holding their centroid. Layout: see the module doc.

## Heights (`city_layout::heights`, at load)

Roads and rails are densified to 10 m. Every point not on a bridge sits on the ground. Bridge
points must stand at least `min(clearance, 7% × distance from where the bridge leaves the
ground)` over the ground (clearance 6.5 m on layer 1, +6.5 m per layer above), then are smoothed
along the network (300 passes, never below that). Roads meeting at a point share its height, so
stacked interchanges come out as ramps. Buildings stand on their footprint's lowest ground; their
walls rise from there to the highest ground plus their wall height.
* Multipolygons: outer rings only (courtyards are filled in).

## Licence

OpenStreetMap data is © OpenStreetMap contributors under the Open Database License 1.0. A city
converted from it keeps `"license": "ODbL-1.0"` and the attribution, the game shows the attribution
in the map name, and a city shared with others must say where it came from (and stay ODbL as a
database). The format itself and Ironclad's code are MIT.
