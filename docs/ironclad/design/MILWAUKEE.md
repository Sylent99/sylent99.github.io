> **The place is Manca** as of 2026-11-28 (`docs/design/MANCA.md`). This file keeps its old
> name because the handovers point at it; everywhere below, "Milwaukee" is the city now called
> Manca, or the real data it is built from.

# Milwaukee is the game (decided with Beatrice, 2026-11-16)

Ironclad has one map: **Milwaukee**, built from OpenStreetMap and the ground's real heights.
Everything the driving test held moves into it, and the other maps go.

## Decisions (Beatrice, 2026-11-16)

* **Milwaukee is the main and only map.** The test skate park, the driving test ground, the house
  plan maps and imported `.pcmap` parks are **deleted** from the game (not hidden). The sim keeps
  its built-in test park for `scenario_tests.rs` only.
* **Skate parks go on the real ones:** the driving test's park pieces (wallride wall, quarter
  pipes, funbox, rails) are fitted onto the skateparks OpenStreetMap maps in Milwaukee
  (`leisure=skatepark`, `sport=skateboard`).
* **Every house is enterable.** Each OSM house footprint becomes a period house (style from its
  year, interior generated from the footprint, its own voice). The real plans (Magnolia, the
  heroes, the traced Sears houses) go where a footprint fits them.
* **Start by picking on a map.** The loading screen shows Milwaukee; you choose where to drop in.
* **It loads fast and shows loading screens.** No black window, no 3-second frames.
* **The pause menu gets an overhaul.**
* The bar for the city's look is earthng (below): roads and buildings as good as that, in our
  paper style.

## What earthng does better (github.com/mitzracing/earthng, MIT; read 2026-11-16)

earthng builds BeamNG maps from the same sources we use (OSM + Terrarium heights), in Lua with a
Python preparation step. Ideas worth taking (behaviour and design only; our code stays our own):

| Area | earthng | Ironclad today | Lesson |
|---|---|---|---|
| Loading | country pre-cut into **500 m tiles** offline; the game streams tiles in near / far / horizon rings with a fixed **per-frame budget** (≤3 new mesh pieces a frame while driving) | parses all 150 MB each start, builds the whole 8 km square in one go | tile cache (done, M1), then stream with a budget (M7) |
| Junctions | a **junction polygon** where 3+ roads meet (hull of the road mouths), roads trimmed to it, one height per junction | overlapping road ribbons | M3 |
| Ground under roads | the ground is **pulled to the road** from 12 m (fully) to 70 m (not at all) off its edge; roads never float or sink | roads draped, ground untouched | M3 |
| Sidewalks / verges | cut against the asphalt (12.5 m bins) so they never cover a road | sidewalks drawn on top | M3 |
| Markings | decals: centre lines, edge lines, crossings, with wear | dashed centre lines on through roads | M3 |
| Building heights | `building=yes` guessed from footprint and use (garages 2.7 m, small homes one floor, 140–260 m² sometimes two, ...) | levels or a default | M4 |
| Facades | houses: wall material by hash (siding, brick, plaster colours), **windows and a door as their own quads**, plinth, roof by footprint frame (hipped / gabled, pitch varies); offices and shops: facade families by height | extrusions with lit windows | M4 |
| Street life | lamps, bus stops, parked cars, trees with density rules; their own "gaps" doc says independent placers fight over space: **one shared occupancy mask** first | none | M11 |
| Collision | only near what can be reached; far tiles have none | the whole square | M7 |

**Our versions, 2026-11-16 (late):** tile cache (M1), converter (M2), junctions, ground pulled to
roads, sidewalk cuts, kerbs, markings, crosswalks (M3, `city_layout::streets`), recognised and
dated houses, heights, gable / hip roofs on the footprint's frame, finishes, windows, doors, garage
doors, shopfronts, porches (M4, `city_layout::dress`), streaming with a per-frame budget (M7,
drawing only), lamps, trees, parked cars, stops, signs with one shared space check (M11,
`city_layout::life`), ground kinds (M12). Not yet: collision only near you (the region's collision
is still built whole at load).

Milwaukee's data (`maps/Manca`, 2026-11-16): 592k buildings (561k just `building=yes`,
10k `house`, 5k `detached`, 5k `garage`, 3k `apartments`), 227k roads (91k service, 77k footway,
24k residential), 45k areas, 3.4k buildings with a year. So houses must be **recognised**
(footprint size and shape in residential zones) and **dated** (the year by neighbourhood).

## The shape of the game

```
Start ─► Loading (progress) ─► Pick (map of Milwaukee) ─► Drop in (tiles round the point load)
          ▲                                                      │
          └────────────── pause menu: Map (pick again) ◄──── Play (tiles stream as you move)
```

**Tiles and rings** (500 m tiles, `city_layout::tiles`):
* **Near** (the 3×3 tiles round you, ~750 m): full meshes, collision, interiors, voices, lights.
* **Far** (to ~3 km): roads and building shells only, no collision, no interiors.
* **Horizon**: terrain and the painted haze (`painted_air`).
* Everything for a tile is built on a background thread; the frame only spawns finished pieces, a
  few per frame. Nothing is built mid-frame (CLAUDE.md performance rule).

## Cards

On the task board as lane **M** (`docs/TASKS.md`). Order: M1 → M2 → M7 → M8 → M9, then M3 / M4 /
M5 / M6, with M10 (pause menu) in parallel at any time (different files).
