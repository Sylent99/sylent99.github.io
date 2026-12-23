# Density: 100 sq mi of Manca at the detail of GTA VI and a Minecraft map (2026-11-30)

Beatrice, 2026-11-30: *"I need the quality ramped way up. Think about every detail and aspect that
Minecraft and GTA VI have and how my game's that detailed and beautiful … a 100 sq mile map that's as
dense in detail as GTA VI, procedurally generated."*

Read with: `RELEASE_AGENDA.md` (Mistral's plan for today), `handovers/2026-11-29-m13h-leonida-world-fill.md`,
`MANCA_DISTRICTS.md`, `MAP_GEOGRAPHY.md`, `CONTRACTS.md` §2 (palette). src: spec. Every number marked
PLACEHOLDER is a starting guess to be replaced by a measurement.

## 1. Where the disc actually is (looked at, not assumed)

* `sheets/preview_3d_street.png`: a grey road, flat green ground, **untextured boxes and cone trees**.
  No kerbs, sidewalks, driveways, fences, poles, markings, signs, roofs, windows.
* `sheets/preview_disc_small.png`: one landmass shape and roads only in the southern third. M13g's own
  audit: **71% of land is more than 2 km from a street.**
* Terrain tops out at 155 m (`MANCA_DISTRICTS.md`). No mountains, no rivers, no rain shadow yet, though
  `MAP_GEOGRAPHY.md` designs all three.
* Performance: M13f measured **46–54 fps at spawn on the RX 580** with the disc nearly empty. The
  budget is 120 fps (8.3 ms worst frame). Density will cost frame time, so this gap comes first.
* `sheets/leonida_stats.json` comes from **4 of 16 windows; 12 were sea or void; 3.03 km² of land.**
  The "reference fabric" numbers in the agenda rest on about 1% of the Leonida world.
* `Leonida-world` is a fan recreation of GTA VI's Leonida, built through Arnis. Its silhouette matches
  that map, not real Homestead. **Use it for statistics only. Never ship its geometry, and keep it out
  of the public repo.** That matches the private "GTA VI benchmark" rule.

## 2. Review of today's RELEASE_AGENDA (Mistral)

**Right:**
* The root cause it names is the right one: **one fabric record per place, with every layer derived
  from it and an audit that fails when layers disagree** (R4). Keep it, and do it first.
* Clutter must be instanced and streamed, never one entity per object.

**Off:**
1. **It is a release plan, not a density plan.** R1, R2, R5, R7 and R8 (build, licence, menu,
   README, zip) are about half the cards. They are fine for parallel chats, but none of them makes a
   square metre more detailed.
2. **R3's target contradicts itself.** The card says "6 detail kinds per km²", but the agenda's own
   numbers say about 1 object per 60–90 m² of built land, which is roughly 10 000 per km². Read R3 as
   "6 *kinds*, at about 10 k objects per built km²".
3. **It excludes the things that make GTA VI look like GTA VI:** mountains and relief, water (shoals,
   canals, docks, boats), and life (traffic, people, birds). Those are deferred cards, but the plan
   should say they are on the critical path to the look.
4. **Perf comes last (R6, block 3).** At about 50 fps on an empty disc, the perf gate has to be the
   *first* measurement. Otherwise every density card ships against a budget that is already blown.
5. **Buildings stay boxes.** No card in the plan touches facades, roofs or signage. From the street,
   boxes are the single biggest difference between this disc and either reference.

## 3. Why the references read as detailed: the layer stack

Detail is not one thing; it is a stack of scales, and a world looks rich only when **every** scale is
filled. One empty scale (the 1 m layer here) is enough to make it look like a prototype.

| scale | what fills it (GTA VI / a 1 m MC map) | Manca now | generator needed |
|---|---|---|---|
| **10 km** silhouette | mountains, a skyline, a coast with bays, keys and inlets, rivers you can see from anywhere | a blob coast, 155 m hills | macro terrain pass (D2) |
| **1 km** districts | each district *looks* different: canal suburbs, downtown towers, strip malls, swamp, airport, docks, farms | 22 places with jobs, mostly unbuilt | district looks (D3, D7) |
| **100 m** blocks | lots, **parking lots** (a huge share of a Florida town), alleys, yards, pools, canals behind houses | lots exist (M13e2) but not in the shipped map | frontage (D4) |
| **10 m** buildings | massing and roofs, windows, awnings, signs, AC units, balconies, colours per district | boxes | facade kit (D7) |
| **1 m** street | kerbs, sidewalks, markings, lamps at spacing, poles and wires, signs at junctions, hydrants, mailboxes, fences, hedges, bins, benches, bus stops | none | street kit (D5) + decor tables (D6) |
| **10 cm** ground | cracks, oil stains, leaves, manholes, puddles, worn grass paths, sand blown onto roads | none | ground decals (D8) |
| **life** | traffic, pedestrians, birds, boats, lit windows at night, flickering signs | none | D12–D13 (later) |
| **time** | weather, wet roads, golden hour, night lights | sky, clouds, sun | already partly there |

**The Minecraft lesson:** every 1 m column is *decided*, nothing is left as default ground. Arnis
gets there because one OSM row drives road, building, landuse and the flowers on it. Luanti games get
there through **decoration tables** (below).

**The GTA lesson:** nothing is random. Every object **belongs to someone**: a lot, a street, the
city, or nobody (wild). The owner decides what is there. A mailbox is on the kerb because a house
owns it, a lamp is every N metres because the city owns the street, and a shopping cart is in the
parking lot because the store owns the lot. That is what makes density read as *coherent* rather
than sprinkled. It is the same idea as R4's fabric record, extended to every object.

## 4. What the Luanti games teach (read from the installed mods)

* **Asuna** (`mods/biomes/*/mapgen.lua`): density is pure data. Each `register_decoration` holds
  `place_on` (surface), `biomes`, `fill_ratio` (e.g. 0.0094 per node), a schematic and
  `rotation = "random"`. Five tree variants with slightly different ratios already break the
  repetition. → **Ironclad decor tables:** `WORLD/_shared/decor/<surface>.json` rows of
  `{kind, owner, surface, per_m2 or every_m, near (spawn_by), variants, yaw_rule}`.
* **The Forests / rpgmapgen** (`mapgen.lua`, `map_parameters.lua`): an **authored macro shape**
  (`map_height(x, z)`) plus noise octaves (500/100/50/10 m) plus **paths that carve and flatten**
  plus **level grounds** (guaranteed flat circles for story places) plus slope adjustment. That is
  the right split for Manca: Blender/hand for the 10 km shape, noise for everything under 500 m, and
  places and roads flatten their own ground.
* **Build a City** (`mods/city`): a modular road **kit** (straight, corner, junction, crossing ×
  plain/lit/raised) and building prefabs. A small kit with variants beats bespoke geometry. Use the
  same approach for kerb, corner and junction pieces (D5).
* **ikea / backroomtest:** liminal interiors from a few repeated modules. Worth a look later for
  the uneasy-interiors mood, not for density.

## 5. 100 sq mi in numbers

100 sq mi = **259 km²**. Rough counts at reference density (PLACEHOLDER until D1 measures more of
Leonida):

| layer | rule | count over the map |
|---|---|---|
| buildings | ~24% of *built* land, ~118 m² median footprint, if ~35% of land is town | ~40–60 k |
| 1 m clutter | 1 per 60–90 m² of built land | ~1 M |
| street furniture | lamps every ~30 m, signs per junction, poles every ~40 m, on ~1 500 km of street | ~150 k |
| trees and shrubs | canopy share by district; forests dense | several M |
| ground decals | per m² of paved ground | effectively infinite: generate, never store |

**This only works if placement is a pure function:** `exists(kind, x, y) = hash(seed, cell, kind) <
density(surface, owner, district)`. Nothing is stored except the fabric record. Any tile can be
rebuilt identically in the background as you approach it, and cached to disk like a Minecraft chunk
(that matches "houses load like assets"). The same function also feeds R4's audit, so it can check
every rule without the world existing.

### Rings (spend unevenly, per `GPU_BUDGET.md`)
| ring | what is drawn |
|---|---|
| 0–40 m ("real", first person) | everything: decals, clutter, full collision, sound sources |
| 40–200 m | buildings full, street kit, trees instanced, clutter fades out by size |
| 200 m–1.5 km | house LOD shells, tree impostors, lamps as glow points |
| 1.5–3 km (`VIEW_M`) | terrain, building blocks merged per tile, painted far shadows |

Clutter is GPU-instanced per kind per tile (one draw per kind per tile), built on a worker thread at
tile load, never in a visible frame.

## 6. Map size: decided (Beatrice, 2026-11-30)

**Keep `SPAN` = 19 km: 109.5 sq mi total, 80.7 sq mi of land.** "100 sq mi" in the ask meant the
whole disc, water included. GTA VI is about 70, so the land is already bigger than the target; the work
is density, not area. The §5 counts were worked at 259 km²; at 80.7 sq mi of land (~209 km²) scale them
by about 0.8.

## 7. Cards: the D lane (density), in order

Release cards R1, R2, R5 and R8 can keep running in other chats; they don't conflict with these.

| # | card | done when (measured) |
|---|---|---|
| **D0** | **Perf baseline first:** why an empty disc runs at ~50 fps; name the top 3 costs | 120 fps / ≤ 8.3 ms worst frame at spawn on the RX 580 *before* density lands, quoted from a play log |
| **D1** | **Fabric record + audit** (= R4), plus Leonida stats over **all** land windows, not 4 | `disc_audit.py` non-zero on any contradiction; reference numbers from ≥ 50 km² of Leonida land |
| **D2** | **Macro terrain** (her Blender map): highlands to real mountains, rivers to the sea, rain shadow east, keys and shoals; span stays 19 km (§6) | the 10 km silhouette reads from the fly cam at 3 km; rivers drain downhill (audit) |
| **D3** | **Fill the north:** ~9 more places, road lattice, loops | < 5% of land more than 2 km from a street |
| **D4** | **Frontage:** per lot driveway, walk, fence or hedge by era, mailbox, yard trees, pool and parking by use | every lot has a driveway that meets its street; 0 lots without frontage (audit) |
| **D5** | **Street kit:** kerbs, sidewalks, corners, crosswalks, markings, lamps at spacing, poles and wires, signs at junctions, hydrants | a 100 m residential street carries ≥ N objects (N measured from Leonida, PLACEHOLDER 40) |
| **D6** | **Decor tables** (R3, upgraded): owner and surface rules per §4; flowers, bins, beds, debris, weeds | ~1 object per 60–90 m² of built land within 200 m; ≤ 0.5 ms for the layer |
| **D7** | **Facade kit:** walls, windows, roofs, awnings, signs, AC units per district and era, in the paper materials (`PAPER.md`) | 0 untextured boxes visible from any street (gray-box count = 0) |
| **D8** | **Ground decals:** cracks, stains, leaves, manholes, sand drift, worn paths | paved ground has no 10 m² patch without a decal (sampled) |
| **D9** | **Vegetation, three owners:** street trees (spacing), yard trees (lot), wild (noise + slope + register) | canopy share per district within ±20% of target |
| **D10** | **Water:** depth-tinted shoals, canals with bridges, docks, moored boats | canal km per land km² within ±30% of reference |
| **D11** | **One landmark per register** (`MAP_GEOGRAPHY.md`): fjord bridge, lighthouse, hill town, etc. | each visible from ≥ 2 km |
| **D12** | **Night:** lit windows by use and hour, signs, lamp glow | a town reads from 1 km at night |
| **D13** | Life: traffic and pedestrians (T10/T11) | deferred, as in the agenda |

**The yardstick for every card:** a 200 m drive down one street in Tormouth, in the fly cam and on
foot, side by side with the same kind of street in Leonida-world (privately). If the Leonida street
has a category of thing that Tormouth doesn't, that is the next card.

## 8. Honest limits

* GTA VI's density comes from years of work by a very large team. A procedural map can match its
  **coherence and fill**, every scale occupied by the right owner. It will not match hand-placed
  storytelling in every alley. The landmarks (D11) and the "Gone Home" houses are where hand work goes.
* 120 fps on an RX 580 with this much on screen is the hardest constraint in the project. It is
  reachable only with instancing, rings and impostors, and only if D0 runs first.
