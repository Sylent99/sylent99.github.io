# Foliage: every plant of the natural ground, by rule

Status: in the game (near tiles), 2026-11-30. Code: `city_layout::foliage` (placement, tested),
`ironclad_city::foliage_view` (drawing). Data: `maps/<map>/foliage.json` (rules) and
`maps/<map>/cover.bin` (ground cover, from `tools/disc_cover.py`). src: spec.

## The idea (Luanti's, with paint for biomes)

Luanti places decorations per map chunk from a table: each decoration names the ground it grows on,
a density that is either a constant (`fill_ratio`) or `offset + scale * noise`, height limits and
an optional "next to water" condition. We use the same table shape, with two changes:

* **The biome is painted, not noise.** `cover.bin` holds one class per terrain cell (4.64 m),
  classified from the painted surface that Blender and the game share (`surface.rgb`), refined by
  height, slope, water, rivers and towns. Paint a hillside dark green in Blender, rerun
  `disc_cover.py`, and a forest grows there in the game.
* **One plant per cell per layer.** Each layer is a jittered grid (`cell_m`); in each cell the
  decorations that grow on that cover are stacked and one roll picks at most one. Trees never
  stand inside each other, and a density of 0.03 per m² on 5 m cells fills 75 % of them.

Grids are anchored in the map's own coordinates, so a plant is the same wherever the loaded region
is centred, and any rectangle (a 250 m tile) gets exactly the plants the whole map has inside it.
Tests: `cargo test -p city_layout foliage`.

## Cover classes (`cover.json`)

| id | class | from |
|---|---|---|
| 1 | water | height ≤ 0, lakes, reservoirs, rivers |
| 2 | beach | pale paint at the shore (under 6 m) |
| 3 | rock | grey paint on steep ground; anything steeper than 1.1 |
| 4 | scree | grey paint on gentler ground; brown paint above 450 m |
| 5 | snow | near-white paint above 300 m |
| 6 | alpine | green paint above the tree line (600 m) |
| 7, 8, 9 | conifer, mixed, broadleaf | dark green paint, split by height, northness and a 220 m noise |
| 10 | meadow | mid green paint |
| 11 | field | olive or brown paint, low |
| 12 | marsh | olive paint under 10 m near water |
| 13 | riparian | within 35 m of a river or lake shore |
| 14 | town | lots and buildings, widened 4 cells |
| 15 | basalt | the map's `rock` areas and near-black paint |
| 16 | heath | brown paint from 120 m |

## The rule table (`foliage.json`)

```json
{"density": 1.0, "layers": [
  {"name": "canopy", "cell_m": 5,
   "clump": {"offset": 1.0, "scale": 0.9, "spread_m": 35, "octaves": 2, "persist": 0.5, "seed": 501},
   "decorations": [
     {"name": "sugar_maple", "model": "broadleaf", "covers": ["broadleaf", "mixed"], "size": [0.8, 1.35],
      "slope_max": 1.1, "noise": {"offset": 0.012, "scale": 0.012, "spread_m": 250, "octaves": 3, "persist": 0.66, "seed": 101}},
     {"name": "trembling_aspen", "model": "aspen", "covers": ["broadleaf", "mixed", "meadow"],
      "noise": {"offset": 0.0, "scale": -0.012, "spread_m": 250, "octaves": 3, "persist": 0.66, "seed": 101}}
  ]}
]}
```

Per decoration: `model` (below), `covers`, `fill` or `noise` (plants per m²), `y_min` / `y_max`
(m above sea level), `slope_max` (rise over run), `near_water_m`, `size` (a range of multipliers),
`clear_m` (room from roads and buildings, default 1.5). Per layer: `cell_m` and an optional `clump`
noise that multiplies every density (glades and thickets). Unknown models are skipped, so an older
build reads a newer table.

**Paired noises** (Luanti's apple / aspen trick): two decorations with the same `seed` and opposite
`scale` take turns, stand by stand: maple where the noise is high, aspen where it is low; spruce
and balsam fir likewise.

Layers in the Manca table: canopy (5 m), understory (3 m), ground (2.5 m: ferns, tussocks,
wildflowers, cattails), debris (10 m: logs, stumps, snags, boulders, stones).

Models: `broadleaf oak birch aspen spruce fir pine cedar tamarack willow shrub juniper fern grass
reeds flowers log stump snag boulder pebbles`.

## Calibration

* Great Lakes mixed woods: 250–350 canopy trees per hectare. The table gives about 280–330/ha on
  lowland forest and 300–500/ha (counting young firs) on the conifer slopes
  (`cargo run --release -p city_layout --example foliage_preview -- maps/MancaDisc <x m> <y m> <size m> out.ppm`).
* Towns: yard trees at 35 per ha of yard, with the existing street and park trees
  (`city_layout::vegetation`) on top. Leonida's Arnis suburbs measure 57 crowns/ha including street
  trees, wild land 97/ha at 33 % cover, downtown 20/ha (`tools/leonida_render.py` tiles; private
  numbers only, nothing from that map is shipped).
* Cost: about 5–10 ms to place a 250 m tile on one worker thread; 3,000–4,500 plants per near tile.

## In the game

* Placed and drawn for near tiles only (900 m), on the stream's worker threads, merged into the
  tile's bark / leaves / rock batches like the street trees.
* Kept off drivable roads (half width + `clear_m`) and buildings, and 3.5 m from the street, park
  and mapped trees that are already there.
* `PUNK_FOLIAGE=0.5` halves every density; `0` turns foliage off.
* The disc's older generated tree points outside towns (123,583 of them) were removed from
  `features.jsonl` when this went in (backup: `features.pre_foliage.jsonl`); the 5,154 in towns stay.

## Next

* A closer ring (about 150 m) for the ground layer, so tussocks and ferns can be denser near the
  camera without paying for them out to 900 m.
* Far tiles: canopy-only impostors (one quad or a cheap cone per tree) out to `FAR_M`, then the
  painted far field.
* Collision for trunks and boulders (thin cylinders and boxes in the sim `World`).
* Wind sway in the vertex shader; autumn tint by species.
* Blender: show the canopy as instanced points in `sync_from_game.py`, so the scene there matches.
