# The shape of Manca (Beatrice, 2026-11-28)

Not an island. **A coast with land beyond it, and the land beyond frays.** Walk far enough inland and
the world stops being a place — it thins, loses its detail, and puts you back on the beach. Cross the
water and it does the same thing. There is no wall and no edge; there is one door, and it is the shore.

## The shape

* **East: the lake.** The city is a crescent along the water; the coast is the one honest boundary.
* **North, south, west: the fray.** 400 m of the world coming apart — density dropping, roads turning
  into tracks, tracks into ruts, props ending, the fog rising with distance instead of with weather.
* **East again, over the water: the same fray, wet.** Swim or fly out and the far side of the lake is
  never reached; the fog takes you and the beach is where you are.
* **The beach is the only arrival.** Every way out of Manca returns to the shore — one long beach, one
  skyline, and you always come back facing it, whichever direction you left in.

The world is therefore a bowl, and its rim is a beach. It is not a boundary you can find on a map
because it is not a line: it is a *gradient*, and the gradient is the whole design.

## The five ways the world refuses to end

The 555 rule applied to the edge. Never a message, never a wall, never a loading screen.

1. **The fog.** The simplest: distance fog thickens from 200 m out, and the last 150 m is a wall of it.
   Inside the fog you keep walking; outside it you are somewhere else.
2. **The road that turns back.** A street that runs west simply stops being a street: no asphalt, no
   kerbs, then grass, then the same street again, pointing east, with the city on the horizon.
3. **The dead end that reopens.** A cul-de-sac with one house, and the house is one you have already
   broken into.
4. **The beach.** The arrival: you come out of the fog onto sand, and the skyline is on your left.
5. **The lake.** Water that never gets deeper, and a horizon that never gets closer.

## What it costs and what it buys

Costing almost nothing: the fog is a distance curve the renderer already has; hiding distant geometry
is the LOD system; the wrap is a position offset and a one-second fade. What it buys:

* **No invisible wall in the whole game.** The most immersion-breaking object in a city game simply
  does not exist here.
* **A loop with a myth.** The player will work out that the world repeats — and the correct reaction
  is not "bad boundary" but "the place does not let you leave", which is the game's subject.
* **The shadow goes through too.** It can be waiting on the beach before you get there, which is only
  possible if the world is a loop.

## The steady state

* Fray band: **400 m**, starting at 200 m from the rim.
* Fog: from **200 m**, opaque at **50 m** inside the band. No wind sound past the band, only a low
  tone: the city's noise floor pulled out from under you.
* The wrap: cross the rim, position mirrored to the opposite side, **1.2 s** fade through the fog, put
  the player **facing the skyline** with the beach underfoot. No penalty, no load, nothing lost.
* The sheet (M13, `map_sheet`) draws the rim as a soft gradient out to nothing, not a dashed border.
