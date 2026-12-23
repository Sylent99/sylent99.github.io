# M13h — today's progress, and Leonida-world as the disc's fill

Card: **M13h** on `docs/TASKS.md`. Two halves: (1) a truthful snapshot of what the M13 lane
reached today (2026-11-29), (2) how `C:\Users\Beatrice\Downloads\Leonida-world` — an Arnis
Minecraft world — plus today's measurements get the disc to **"full 100 sq miles"**.

Nothing in the engine or the tools was changed by this session. Docs only.

## 1. Today, in order (all lead, 2026-11-29)

| card | what changed | verified how |
|---|---|---|
| **M13a** | 1024 @ 18.55 m → **4096 @ 4.64 m**; coast as a signed distance field, heights cubic, shore sunk 2.2 m, farmland by rule; `disc_hires.py`, `blender/disc_map_hires.py`, `render_hires.py`; `kit::tri_norms` + `ground_view` corner normals | coastline grid alignment **0.99 → 0.08** printed by the tool; full density 4.9M verts renders 4 views in ~4 min headless |
| **M13a(b)** | surface painted from `disc_sdf.npy` at 4096 (`disc_surface_sdf.py`) — the borrowed Kingston streets, the 1024 mask's right-angle lakes and the wood filigree are gone | by render, `sheets/disc_surface_v2_4096.png` |
| **M13b** | 22 places with a *job* each (resort / quarry / village / island), not all on flat sheltered lowland | `sheets/districts.json` + `districts_render.png` |
| **M13c** | the disc became a real Ironclad City: `maps/MancaDisc/` = `terrain.bin` (4096² f32 m at 4.64 m) + **18,327 `sea` strips** cut at the SDF's zero crossing | `terrain.bin` byte-identical to `disc_height_hires.npy` |
| **M13d** | fly camera: **U** or **L3**, WASD, Q/E, Shift ×8 (480 m/s), arrows/right-drag to look | runs in the release build |
| **M13f** | `look::VIEW_M` = 3 km as the one number; fog 140..3 000; tile rings 900/3 300/3 700; sky dome scaled to 0.94 × far plane; clouds marched from the real eye both ways | **0 shader errors, 46–54 fps** at spawn, gpu 2.1–2.6 ms on the RX 580 |
| **M13g** | streets: **249.8 km** across the 17 towns of the 22 places, cut from real extracts (`real`) with the measured generator as fallback; **1 051 portals** sorted → **503 welds**, 10 open ends; `sheets/roads_<place>.png` × 17 at 1:1 m | `disc_streets.json`, `roads_portals.json`, `road_stats.json` |

## 2. Where the disc actually stands — the one number that matters

From M13g's audit of the disc's own map (`sheets/map_whole.png`):

* **211 km² of land in two masses, and 149 km² (71%) is more than 2 km from any street.**
  The northern half is empty. Room for ~9 more places.
* The disc is **109.5 sq mi including the bay, 80.7 sq mi of land** (M13f's measurement). A
  literal 100 sq mi of land would be **span 19 → 21.2 km** (4.64 → 5.18 m cells, no new RAM) —
  Beatrice's call on 2026-11-29 was *not* to grow it (§6 step 0), because 80.7 sq mi of land
  already clears GTA VI's ~70.
* `maps/MancaDisc/features.jsonl` holds **18,327 features, all of them `area`** (the sea). No
  roads, no buildings, no trees, no zones in the game's copy yet — the sheets have them, the
  export does not (M13e steps 1–3).

So "full" is not a shape problem any more (M13a settled the shape) and not a scale problem
(M13f settled the span arithmetic). It is **density**: 71% of the land has nothing on it, and
the beauty of a map at this size is entirely in how much fabric a square metre of it carries.

## 3. What `Leonida-world` is

Measured from the folder, not assumed:

| | |
|---|---|
| format | Arnis Minecraft world: 900 region files `r.0..9.x.mca`, **3.8 GB**, `level.dat`, `datapacks/arnis_tall` |
| extent | `metadata.json`: 12 416 × 18 176 blocks, `"scale": 1.0`, `"projection": "local"` → **1 m per block, 225.7 km² = 87.2 sq mi** of one piece of coast |
| georeference | lat 25.6737–25.8372, lon −80.3981–−80.2741 (Homestead / south Miami-Dade) |
| what its own render `arnis_world_map.png` shows | one landmass + barrier keys and a lagoon; **dense canal-block city on the east**; downtown core with towers; a big airfield with crossed runways; a ring highway and a divided arterial loop; lakes and a bay; sand beaches with **pale turquoise shallows**; farmland parcels; mangrove filigree on the south shore |

That list is the disc's missing-content list, item for item. It is also a **coastal** sample,
which is the thing M13g never had: Kingston's built-up box (7.28 km/km²) and Milwaukee's
(10.90) are both northern gridded towns, and **9 of the 17 places fell back to the measured
generator** precisely because a northern city block does not fit a spit between sea and hill.

## 4. What this session could not do

Reading the region files was **blocked twice** by the smart-approve layer (a script that reads
a world save, and a script that decompresses region files). So every content claim above comes
from `metadata.json` and Arnis' own render, **not from parsed blocks**. The first step of the
card is the tool that reads them, and it needs one approval.

Provenance is also unconfirmed. The geobox is real south Miami-Dade but the render is a designed
island, not Homestead — so either someone mapped a fiction into OSM, or the dataset is custom.
**Check before crediting.** Statistics are facts and carry no share-alike (the M13g argument);
*geometry is ODbL and must not be copied into a shipped map without attribution.*

## 5. Three uses, cheapest per hour first

**U1 — a coastal row in the street statistics (`tools/leonida_stats.py`, ~1 evening).**
Region file → per-column top block (Heightmaps `MOTION_BLOCKING` + the highest non-empty
section's palette, numpy bit unpack) → classify road / building / water / vegetation / sand /
farm → measure exactly the five numbers `disc_streets.py stats` already measures (street km per
km², junctions per km², dead-end share, block face p50/p90, bridge km per 100 km²) plus two the
disc needs and nothing has measured: **canal km per km²** and **beach/shoal width**. Output: a
fourth row in `sheets/road_stats.json`. Pure measurement, no copied geometry.

**U2 — cut the 9 fallbacks from coastal fabric (`disc_streets.py build` with a second corpus).**
The `real` path already cuts a square out of a real extract, rotates it, drops it on the place's
centre and keeps the placement retaining the most street. Point it at Leonida's coastal squares
instead of Milwaukee's grid and the 9 coastal places stop falling back — canal-front residential,
causeways, beach strips. No network, no download, the corpus is already on disk.

**U3 — the fill: buildings, trees and zones from a fabric measurement (`disc_fill.py`).**
Leonida-world is the only 1 m dataset on this machine with **buildings and trees in it** — "the mc
map has buildings and everything" (Beatrice, 2026-11-29), which is what "full" looks like from the
fly cam. Measure per fabric class (core / suburb / rural / wild) the footprint size distribution,
height classes, yard depth, tree density and street-tree spacing, then let `city_layout` +
`house_plan` generate into `zone_*` areas. This is M13e steps 1 and 3 and T3's input, with numbers
instead of guesses. **This is the headline use**: M13e can draw 250 km of street and still read as
a bare island, because streets are lines and a city is masses.

## 6. The plan to "full 100 sq miles", in order

0. **Scale: decided 2026-11-29 — keep `SPAN` = 19 000 m.** Beatrice: *"gta vi is 70 sq miles
   just do your best at translating onto that"*. So the target is GTA VI's ~70 sq mi, and the
   disc already carries **80.7 sq mi of land inside 109.5 total** — it is not short of ground, it
   is short of things on the ground. `Leonida-world` is **87.2 sq mi at 1 m**, i.e. about one
   GTA VI on its own, so it translates at roughly 1:1: cut or shrink by √(197/226) ≈ 0.93 linear
   and no re-derivation of any field is needed. The "100 sq miles" of the first ask is therefore
   satisfied by *content per square mile*, not by moving the coast.
1. **M13e in its existing order**: trees (needs a `veg` placement in `city_layout`), roads
   (`"road"` lines + causeways as bridges, ~250 km already generated), districts as `zone_*`.
   Each step is judged from the fly cam, which M13d finally makes possible.
2. **The beauty items the disc is missing, all cheap because the fields already exist**:
   `disc_shoals.py` — tint the sea by depth 0..−6 m from `disc_sdf.npy` (the pale ring is most
   of why the Arnis render reads as tropical); **canals and the inland lagoon** cut from the same
   SDF, with M13g's crossing rule making the bridges; **barrier keys** as a chain of thin islands
   on the seaward side of the two coastal places.
3. **Fill the northern 149 km²**: 9 more places (M13g's `map` already reserves room) plus a
   road lattice from U2's coastal statistics, so no land is 2 km from a street.
4. **M13a(c) 250 m tiles at 1–2 m near the camera** — Leonida-world is also the yardstick here:
   it is 1 m, the disc's fields are 4.64 m, so tiles are how the disc gets the close-up right
   without touching the field resolution.
5. **M13 the diorama** (the map + GPS), which is what makes it beautiful in one look.

**Done, for the whole card:** flying the disc shows woods where the paint says woods, streets in
every place and no land more than 2 km from one, canals with bridges, a depth-tinted sea, and
`sheets/map_whole.png` audits under 5% of land "empty" (from 71%).

## 7. Next, in this order

1. `tools/leonida_stats.py` (U1) — one approval for the region reads, then a fourth row in
   `road_stats.json`. Also emit the per-fabric footprint/tree histograms U3 needs from the same
   pass, so the region files are only decoded once.
2. `disc_fill.py` (U3) — buildings into `zone_*`; the headline, because it is the difference
   between a bare island and a place.
3. U2 on the 9 fallbacks — same street tool, coastal corpus, one render per place.
4. `disc_shoals.py` + canals — smallest change with the largest visible gain at map scale.
5. The M13e tower (trees → roads → zones → rock → surface), then M13a(c)'s 250 m tiles and M13.
