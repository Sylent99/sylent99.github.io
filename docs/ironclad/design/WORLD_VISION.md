<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# Manca: how the world is made (Beatrice, 2026-11-30)

> "Procedurally generate everything natural and housing and building wise, then the game has places
> based on real landmarks, hero houses, and real road layouts based on real cities that match the
> criteria for each location."

This is the plan the other design docs build on (`DENSITY.md` for the numbers, `HEAVY_PLACES.md`
and `FORBIDDEN_PLACES.md` for the sites, `VISION.md` for the feel). The map is the 19 km disc
(`maps/MancaDisc`, 80.7 sq mi of land). It is built in five layers. Each layer is either **made by
rule**, so it reaches every corner, or **placed by hand**, so a place is memorable. Nothing in it is
copied from another game.

## The five layers

| # | layer | how | where it lives | status |
|---|---|---|---|---|
| 1 | **The earth**: rock, relief, rivers, lakes, sea floor, coast | by rule: stream-power erosion, glacial opening, talus, depression lakes, bathymetry | `terrain.bin`, `tools/disc_geology.py`, `disc_seabed.py`, `disc_basalt.py` | done (peak 922 m, 33 rivers, 14 lakes + reservoir) |
| 2 | **Nature**: ground cover and every plant on it | by rule: painted cover + Luanti-style decorations | `cover.bin` (`tools/disc_cover.py`), `foliage.json`, `city_layout::foliage` | in the game, near tiles (`docs/specs/foliage.md`) |
| 3 | **Ordinary buildings**: houses, garages, shops, sheds, farms, period by period | by rule: lots from streets, houses from `house_plan` (1890–1995) | `features.lots.jsonl`, `city_layout::lots`, `house_plan` | running: 22,886 lots on the disc, each with its building |
| 4 | **Road layouts** | real street plans from real cities (OpenStreetMap, ODbL), chosen per place by criteria | `city_layout::osm` (`osm2city`), `disc_streets.json`, `districts.json` | Kingston, Toronto and Milwaukee are in; matching per district is next |
| 5 | **Landmarks and hero houses** | by hand: original buildings modelled on real types and places (Barbican, Freeway Park, Cementland, the Swedish slab blocks, headframes, the arch dam), plus hand-made hero houses | `pl` placements (gray boxes now), `docs/design/HEAVY_PLACES.md`, `FORBIDDEN_PLACES.md` | sited: 144 boxes; models to come |

Rule layers go first and fill everything. Hand layers go on top. Every hand-placed thing reserves
its ground, and the rule layers leave that ground alone.

## Layer 4: which real city goes where

Each district already has a role inferred from its ground (`tools/disc_districts.py`, the `why`
field in `sheets/districts.json`). A real street plan is picked to fit that role, then cut and
fitted to the terrain, the way Kingston's grid was placed on the disc:

| district role (examples) | criteria | donor street plans to look for (OSM) |
|---|---|---|
| port city (Tormouth) | flat shore, sheltered harbour, 19th-c. core | Kingston ON, Marquette MI, Duluth MN, Sault Ste. Marie |
| steel and heavy industry (Aldford) | flat ground on navigable water | Gary IN, Hamilton ON (bayfront), Ashtabula OH |
| fishing village (Marmouth, Kelhaven, Linstead) | shore road, slipways, small grid | Bayfield WI, Grand Marais MN, Nova Scotia harbours |
| stores and services (Torholm, Belridge) | a junction on a small flat | crossroads towns in Wisconsin (the `wisconsin-latest.osm.pbf` on disk) |
| farm and forest hamlets | one road, scattered farms | rural Wisconsin, Upper Peninsula townships |
| mountain resort (Highmoor) | high shelf, one road in | Banff, Lake Placid, Åre |
| quarry, mine and company towns (Cliffgate, Ore Hollow, Redcliff) | rock face, rail, hoist | Calumet and Ishpeming MI, Kiruna, Butte, Røros |
| megastructure estates | car-free decks, slab blocks round a centre | Tensta, Rinkeby, Thamesmead, the Barbican |

A district takes the plan's streets and blocks. Our own lots and buildings fill them (layer 3).
OSM data needs its attribution kept with any map we share (`.gitignore` already keeps converted
cities out of git).

## What the references are for

* **The Leonida Minecraft map** (Arnis) and the **GTA VI** fan maps are private references for
  density, measured as numbers and kept in `sheets/` (`leonida_stats.json`, the crown counts in
  `foliage.md`). Their renders stay in git-ignored `sheets/leonida/`. No geometry, layout, building
  or road network from them goes into Ironclad (CLAUDE.md hard rule 1).
  specs. It is never a source of data for the map, and nothing is extracted from its files into the
  game.
* **Luanti games** (`asuna`, `the_forests`, ...): the decoration model (`register_decoration`) is
  what `city_layout::foliage` implements. We use the idea and the shape of the table, not their files.
* **OpenStreetMap**: real, open data (ODbL). It is the one outside source whose geometry we do use,
  for layer 4, with attribution.

## Order of work from here

1. Foliage close ring and far impostors; collision for trunks and boulders (`foliage.md` "Next").
2. District → donor-city matching (table above), then re-route the regional roads over the new
   terrain (they still follow the pre-geology routing).
3. Models for the 144 sited places, starting with the ones you can see from far away: the arch dam,
   the headframes, the slab blocks, Cementland.
4. Hero houses: a short list, hand-made, each with its own lot reserved.
