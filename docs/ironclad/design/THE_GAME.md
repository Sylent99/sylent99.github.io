# 555 — the whole game (Beatrice, 2026-11-28)

The one-page version is `PITCH.md`. This is everything it left out.

## 1. Who you are

No name, no gender, no voice that carries. A body with weight — you knock things over, you leave
footprints in dust, you get tired — and a camcorder. You are not a ghost in this world: you have mass,
the doors you open stay open, and the only thing that fails to cross is *attention*. People's regard is
what makes you a shadow. Nothing about you is explained.

## 2. The verbs

Walk, run, crouch, climb, squeeze, jump a fence, wade. Drive. Open, force, cut, break — five ways in
per house, and the way you choose is the way the scene plays. Carry one object at a time. Hold the
camera up. Record, stop, rewind, watch, leave the tape. Knock. Move a chair. Breathe on glass. Stand
still. Look away.

That is the whole input set. No inventory screen, no crafting, no levelling. The verb list is short on
purpose: everything in the game is one of those twelve.

## 3. The camera is the interface

The camcorder is how the game talks to you. Look through it and the world gets an edge — framing
lines, a battery, a timecode, gain that climbs in the dark. Things you film are *recorded*: the tape
remembers what the street looked like at 3:41 a.m., and you can put the tape in a machine and watch it
back, which is the only way the game ever shows you something you did not notice at the time. The one
shadow person you catch on tape is still there when you rewind it. The room behind them is not the
room.

It is also your only voice. You cannot speak; you can leave a tape where the friend will find it.

## 4. The map, in tiers

**The city — 5 × 5 km.** Manca, built on 592,430 real footprints: 6,610 residential zones, 1,657
commercial, 1,379 retail, 756 industrial. Real street geometry, the radials and the grid, the
warehouses and the brick. Five districts — residential, municipal, industrial, retail, countryside —
each with five building kits and one hero building, 125 kinds of building before variation, and the
hands of the generator on top of that (DISTRICTS.md).

**What's enterable.** Not everything, and the game never pretends otherwise: about 1,800 shop and civic
footprints qualify near you, and the rule is honesty — if there is a door you can open it, and if you
can open it there is a room. The rest of the city is a wall you can lean on.

**The country.** Past the last street the ground changes register: chalk cliffs into grey water,
fjords with megastructures strung between them, black spruce, catacombs under a town that should not
have them, and the swoopy mountain roads that exist to be driven. One landscape in five moods.

**The diorama.** The whole region as a single object you can fly around — the map the HUD needs, and
the shot that makes the game legible in one look. Its own card (M13), generated from our data.

## 5. The houses

Five house stages. Five generations of house. Five houses each. Five rooms a floor, with the ladder
5 / 10 / 15 for one, two and three storeys — and the basement counts (four rooms up, one down; or
three up, two down), including the under-house garage, which is the basement in the styles that have
one. Ground level matters: a house whose living floor is a step above the street is a different house
from one you walk straight into.

Plans are real: 97–252 m² footprints, and 87,035 of the city's footprints fit a plan within a metre
per axis. Twenty room kinds; seven to eleven rooms count as real after circulation and storage are
stripped out. Every enterable house gets a plan, a facade, a door, props, lights, and a voice.

## 6. Five times of day

Five, not a cycle: small hours, dawn, noon, dusk, night. Each one is a different city — different
traffic, different people in windows, different sound floor, different number of lit rooms. The light
rule (dark houses are enterable) makes the small hours the game's real daytime.

## 7. Driving

The second verb, and half the game's geography exists to serve it: five car types, five colours,
manual, weight, momentum. The city is drivable at speed because the streets are real, and the
"Driving test" map is not a separate level — it is folded into Manca as a road you can find and
drive. Beyond the city: switchbacks, hairpins, a megastructure bridge with nothing under it, and the
long empty roads that make the car worth having.

## 8. The people

Five reactions — the stare, the freeze, the outcast, the oblivious, the reroute — plus the warmth
valve: the half-asleep, the hospitable, the denier, the comer-back, the unbothered dog. Attention, not
agency. Nobody chases you. The gaze rule holds everything still while you watch it. No dialogue exists
in the game at all; speech crosses the phase as pressure and wrongness, both directions.

## 9. The shadow people

You see them as silhouettes with the depth wrong. They stand in corners. When a corner is right they
flatten — a billboard snap, poster coming unstuck — and are gone. They are not hostile and not your
enemies; they are the residents of the other phase, going about their night, and the game never
resolves which side is which.

## 10. Progress

Five tapes. Five found objects. One prepared corner. One marker on the map, ever, and it marks the
corner. The friend's notes are readable in fragments — never more than a line at a time, always
slightly wrong. The provenance idea (PROVENANCE.md) is the spine: what you carry is what proves you
were there, and the meter of it is what the ending turns on.

## 11. Consequences

Five echoes, and none of them a person: the porch light left on, the chair moved back, the window
closed, the dog at the door, the tape gone. Nothing attacks you. The world does small things back.

## 12. Sound

No score. A house has a tone: refrigerator, settling timber, a pipe. The street has a floor of noise
that thins as you go deeper in. Speech is unparseable by design, so the entire game is carried by
foley, room tone, and the camcorder's own mechanism. The radio in a car is the only music in the game,
and it works, and that is the joke.

## 13. Shape of a night

No fail state, no health bar, no timer. A night is: pick a district, find a door, get inside, film what
is there, take one thing, leave by a corner. Save by standing in a corner. Quit whenever. The game
never asks you to be good at it.

## 14. What it is not

No combat. No dialogue. No quest log. No pronoun. No cutscene that explains the phase. No minimap
crowded with icons. One corner.

## The city is one city (correction, Beatrice, 2026-11-28)

She was right that the design had stopped being one place. The fix, and it is a rule now:

**The city is Manca (`MANCA.md`), and nothing else is the city.** The five districts are its own —
residential, municipal, industrial, retail, and the county past the last street. Its street layout and
its buildings are Milwaukee's, converted from OpenStreetMap and attributed; its name is hers. Brick, terracotta,
load-bearing walls, the Valley's viaducts, the coal docks, the lake.

**The cliffs and the fjords are not in Wisconsin. They are on the other side of the phase.** The same
land as it stands when you are out of phase with it: chalk where there is limestone, water where
there is a river, the ground opened up. Nothing about them is a biome added to the map — they are
Manca's geography, wrong: Milwaukee's land, out of phase. That keeps the scale she wants without turning the city into a stew of
every landscape she likes.

**The megastructures are the city's own, seen out of phase.** The Valley's steel, the hoists, the
grain elevators, the harbour walls — the same structures at the wrong size, strung out over nothing.
Not Norwegian bridges: the Valley's industry with the city gone from around it.

Which means the map has one place, and two aspects of it, and the corner is the door between them.
