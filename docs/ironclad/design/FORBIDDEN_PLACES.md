# The forbidden places: lore for Manca (2026-11-30)

Beatrice, from a video about places you cannot go: *"these places all have the exact kind of lore I
want my world to have ... for my world to feel like a lot of these places would be great, especially
Cementland."* Not a list to copy, a **kind of place**: somewhere real, slightly impossible, closed off
or abandoned, with a story people half-know and nobody can check.

## Why this is 555's lore

The game already is this: you are out of phase, you trespass, the world does not explain itself
(`PITCH.md`, `STORY.md`). These places are the map's version of the same thing: **every register of
Manca has places you are not supposed to be, and they are where the phase is thinnest.** Each one
gets:

* **A rule of access**, never a wall: a fence with a gap, a reef with no pass, a tide, a door that is
  lit but shut, a sign that says no. Like the caving grounds, you can always get in. The game just
  never tells you that you may.
* **A half-story** told by the place itself: signs, the state of things, what is left on a table.
  Never a note that explains it (no dialogue, no lore dumps, `THE_GAME.md` §14).
* **One corner.** The shadows use it.

## The map, place by place

Sited by `tools/disc_forbidden.py` at the named places (gray boxes in the game until their
generators exist; `maps/MancaDisc/features.forbidden.jsonl`).

| reference (from the video) | in Manca | where | the rule of access |
|---|---|---|---|
| **Cementland** | a dead cement works someone kept building into a sculpture yard: towers, chutes, a castle of conveyors, a pond, unfinished | Aldford, the steel works | an open gate, no one there; climbable everywhere, the reason to go |
| Church of Ghosts (Lukova) | plaster figures in white sheets fill the pews | Rhosford, the forest hamlet | the church door is unlocked. The figures are the shadow people sitting still, and you never find out which ones aren't plaster |
| Villa Epecuén | the spa town that drowned and came back grey and salted | Low Varne, the drowned valley | drawdown: it is only there when the water is down |
| Centralia | smoke from the caving ground; the ground is warm | Cliffgate | the fence; the vents tell you where the fire is under you |
| Battleship Island (Hashima) | a mining town walled in concrete on a rock, flats stacked to the sea wall | off Redcliff | a boat, or a swim |
| 33 Thomas St | a windowless concrete tower in the middle of the city, lit floors you can't see into | Tormouth | no door at street level |
| Kowloon Walled City | one block built inward on itself, alleys with no sky | Tormouth | every door is the way in |
| Maunsell sea forts | boxes on concrete legs out in the approach, the walkways gone | the sea off Tormouth | by water only |
| Poveglia / North Brother Island | a quarantine hospital the forest took back | Say Island | the ferry stopped running |
| Kola Superdeep Borehole | a welded cap on a concrete pad, the deepest hole ever made | Ore Hollow | nothing stops you; there is nothing to do but listen |
| closed cities | a checkpoint in the wind wall, a town that is not on the map | Ore Hollow | the town is missing from the GPS and the diorama |
| Svalbard vault / Cheyenne Mountain | a lit concrete door going into the hill | Holmstead | shut, until it isn't |
| Petrobras viaduct | a motorway that stops in the air | off Varne Park | drive it |
| Runit Dome | a concrete lid inside a broken crater | the tuff-ring islet in the basalt sound | by water |
| Surtsey | the newest land on Earth, still steaming, nobody allowed ashore | the young black ash cone in the basalt sound | a black-sand beach and a sign |
| Gruinard / Snake Island / North Sentinel | landing forbidden: a sign on the shelf and nothing else | the smallest basalt plateau island | the sign is the only thing there |
| **Sandy Island / Bermeja (phantom islands)** | an island on the map that is not in the world | the basalt sound | it is drawn on the GPS and the diorama; sail to it and there is open water. (Not placed: it lives only in the map data) |
| Lascaux | painted caves | under Fellhollow (the catacombs `PITCH.md` already promises) | a cut in the hillside |

## Lore that belongs to the whole map rather than one place

* **The North Pole never reached, the Pole of Inaccessibility, Inaccessible Island**: Manca's own
  edge (`MAP_EDGE.md`). The place furthest from every road is the centre of the north fray, and you
  cannot get there because you always come back out on the beach.
* **Surtsey's newness**: the basalt sound is the young part of the world: land is still being made
  there, black rock and clear cold water, the place that is newer than the map.
* **The phantom island** is the cheapest and strongest of all of them. It costs one line in the map
  data, and the player will talk about it.
* **Secret archives, vaults, Club 33**: a locked room in an ordinary building. Breaking in
  (`BREAKING_IN.md`) already gives this. One house per district should have the room the street
  doesn't know about.

## Cementland, as the hero

The one she singled out. What makes it work, as rules for its generator:

1. **Industrial bones, art on top.** Real plant parts (silos, conveyor gantries, kilns, chutes) are
   the skeleton. The additions are hand-made: a castle wall of salvaged concrete, a tower with a
   slide, a pond with a boat in it.
2. **Unfinished on purpose.** Half the additions stop mid-air: a stair to nothing, an arch with one
   leg. That matches the viaduct, the caving ground and the drowned town.
3. **Climbable everywhere.** The free-running and skating already in the game make it the map's best
   playground, and the only place that invites you in.
4. **Nobody there, ever.** Tools left out. A radio. Work stopped one afternoon and never restarted.

## Cards

| # | card |
|---|---|
| F1 | Cementland kit (plant skeleton + additions + unfinished pieces), climbable collision |
| F2 | Church of Ghosts interior: pews, sheeted figures (and which of them are shadows) |
| F3 | phantom island: one entry on the GPS / diorama data with no ground under it |
| F4 | sea forts and Hashima island (concrete on legs, concrete on rock) |
| F5 | the warm ground: smoke vents, steam on the young island (one shared particle kit) |
| F6 | the closed city: Ore Hollow left out of the map views |
