# Hero houses: style guide

Status: Beatrice's answers (2026-11-15 quiz), plus what the game's look already does. The brief for
every hand-made "hero house" and, later, for the generator. Plans: `crates/house_plan`, `WORLD/domestic/tracts/`.


> **Beautiful to look at, uneasy to be in, and every bit of the unease is real.**
> The look (pastel bend, cel shading, amber light, gaze-sharpened detail) keeps even a maximal room
> lovely; the unease comes only from true things: real proportions, real emptiness, real lies told
> by real buildings. Nothing is made ugly or fake-scary.

## What makes a place gaudy
What it claims is bigger than what it can carry. The gap comes from:
1. **Context:** the same portico is dignified on a courthouse, showy on a house; measured against
   the neighbours, the region and its year (time dilation moves the yardstick).
2. **The era's ceiling:** each period's sense of "enough".
3. **Claim vs means:** status signs bigger than the building's size, budget or purpose.
4. **Ornament with no job:** columns that hold nothing, shutters that can't close.
5. **Collage:** parts from traditions that fight.
6. **Fake materials:** the claim gets louder as the gap gets wider.
7. **No rest:** so many focal points the eye never lands.

**Liminal maximalism:** abundance with nobody to enjoy it (a hotel lobby at 4 a.m., a mall fountain
at closing, a model home, the empty Magnolia). Rich and even beautiful; unsettling because it's real.

**Ugly is just off-putting, and these houses do it casually.** A fake marble column takes the idea of
something solid and structural and turns it into paper, and nobody in the house acts like that's
strange. You start to ask what it was trying to prove.

**The lie gives itself away through the body, not the eye.** A surface looks like what it claims and
behaves like what it is: the marble column is a hollow knock and a light thud when your board hits it;
faux stone sounds like plastic; real oak and real brick sound and feel solid. Materials carry two
parts: what they look like (the palette role) and what they are (sound, weight, give).

## How uncanny: the 3 a.m. walk to the bathroom
It cannot be understated: being in these houses should feel deeply uncanny, maybe not at first.
The model is how real empty homes feel in the dark, when every sense starts sounding alarms.
**Nothing is ever explained**: you will never learn why the foyer was so big or why the marble is fake.

The real things that do it:
- **Sound:** the house settling as it cools (ticks, creaks), ducts knocking, a fridge compressor
  kicking on, a clock; and your own sounds far too loud. Big rooms hold them; carpet swallows them.
- **Light:** dark doorways, a door left ajar, light under a door, appliance glows and night-lights;
  at night the windows turn into black mirrors that show you and the room behind you.
- **Space:** rooms you pass with your back to them, long sightlines down halls, mirrors, stairs
  going up into the dark.
- **Seeing:** the corner of the eye can't resolve detail in the dark, and the game already works
  that way (clean LOD: sharp where you look, coarse in the periphery), so shapes at the edge of
  vision stay unsure until you turn to them.
- **Presence without anyone:** everything set out for people, and nobody there.

## What the game already is (from LOOK, city, liminal, echoes)
Pastel gothic (bone, dusty pink, lilac, sage, slate, plum; shadows painted plum and lilac; nothing
pure white, only cream). 90s pre-rendered clay: low-res picture, cel-shaded flat tones, 1 px ink.
Textures sharpen where you look and fall to flat colour far away. NaissanceE liminal kit at the
edges; warm porch lamps at dusk. Quiet unease: the far city smears and lags; echoes go robotic with
distance; sometimes a sound comes back from where there is no wall.

## The brief
| Question | Answer |
|---|---|
| First feeling inside | **Dreamlike / uncanny**: real at first, then subtly wrong |
| Palette | **Bend toward the pastel gothic mood**: real period colours, shifted |
| Interiors | **Full detail**: furniture, fixtures, objects, every room complete |
| Life cycle | **States**, not a toggle: lived in / preserved, remodeled, abandoned / skated (and being built, as a maybe) |
| Uncanny kinds | **Memory blur** (details soften like a half-remembered home), **too perfect** (spotless, every lamp on, nobody there), **non-Euclidean** |
| Light | **Late afternoon**: long amber sun through the windows, dust in the air |
| Sound | All of it: room tone, distant period music, the room's own acoustics, and near silence; GPU sound design does the rest |
| First houses | **Victorian**, **'90s neo-deco**, **'70s shed-style cedar** (the Magnolia is done) |
| Scale | **A real mix along a street**: a small house can feel grand, a grand house can feel gaudy |
| Grounds | **Period gardens and trees**, **details of life** (mailbox, hose, bike, chimes) |
| Cars and neighbours | Depend on the place and how "time capsule" it is |
| Time | **Time dilation, layered**: regions, streets and houses each pull on the year (pockets stuck in a year, places that age faster, a house with its own clock) |
| Who lived there | **Generated families**: procedural owners whose taste and life shape each house |
| Textures | **Tied to focal distance**: detail where you look (real material close up), flat colour in the corner of your eye and far away; the clean-LOD gaze system already does this |
| Bad taste | **Gaudiness is liminal, not personal**: an amplification of '90s remodels and McMansions that reads as horror (see below). Not tied to families: taste down a family line is too complex to model honestly |

## Non-Euclidean: each house's standout feature becomes its unease
| Strength | Fits | Example |
|---|---|---|
| Barely noticeable | long, narrow houses | the hallway is one step longer than it was |
| Noticeable, rare | houses with confusing layouts | a door opens somewhere it shouldn't |
| A feature you find | old Victorians, smugglers' dens | hidden impossible rooms to discover |
| Grows over time | large houses | normal at first, stranger the longer you stay |

## Gaudiness as horror
The Backrooms are gaudy in their own right: builder-grade yellow wallpaper, damp carpet, a fluorescent
hum. The house version is the '90s remodel and the McMansion pushed past real: luxury faked with cheap
materials, scale that doesn't fit people, rooms with no purpose.

- **The vocabulary:** two-storey foyers that echo, arches and columns that hold nothing up, faux marble
  and faux brass, mirrored walls, wall-to-wall carpet running into rooms it shouldn't, a formal living
  room nobody has ever sat in, the "bonus room", too many recessed cans, ceilings that step up for no reason.
- **It's fixed, not growing.** A house that changes while you stay was tried as an idea and dropped:
  it would lose its effect. The unease is built into the house as it stands.
- **Borrowed grandeur on a plain box.** Gaudiness is ornament that doesn't belong to the structure:
  columns that carry nothing, a temple portico on a box with a simple pyramid roof, scale that
  makes a person feel small for no reason. The Magnolia is the first example: six giant
  Corinthian columns on a 40' x 36' box. Sears sold it as a Colonial mansion by mail order, with
  a catalog line comparing it to Longfellow's house. The same move as the McMansion seventy years
  later: status signs bolted onto cheap massing.
- **It starts from what's real:** the house as designed (the Magnolia) or as remodeled (the '90s
  owner who added the great room and the arches). No effect is laid on top: the discomfort is the
  real proportions, lit and heard honestly in a big quiet house.

## Two kinds of quality
Material quality and stylistic quality are separate, and a house can have one without the other.

| | Coherent style | Incoherent style |
|---|---|---|
| **Good materials** | honest craft (a Craftsman bungalow) | **spectacle** (the Magnolia: oak, birch, real millwork, a costume) |
| **Cheap materials** | honest and plain (a builder ranch) | **gaudy** (the McMansion: faked luxury, faked style) |

The Magnolia is a spectacle, not a McMansion: everything is real and well made, staging something it isn't.

**Gaudy is relative to its period.** Each era had its own "too much": Victorian gingerbread on every
edge and pattern on every surface (encaustic tile, wallpapered ceilings); 1920s tile rooms, Spanish
Revival tile everywhere; '50s pink and black tile bathrooms; '70s shag and harvest gold; '90s brass,
columns and arches. Each style's notes should list its own excess.

**Incoherence is usually a collage.** The Magnolia's parts each work alone: a hip-roofed Georgian box
is a good house, and a Greek Revival temple front is a good building. Put together, they fight. So
each part in the vocabulary carries the tradition it comes from (Georgian, Greek Revival,
Craftsman...), and coherence is how well a house's parts agree.

## What this asks of the systems
- **Plans:** a state per house (`lived_in`, `preserved`, `remodeled`, `abandoned`), with remodels as
  layered changes (vinyl over clapboard, carpet over oak, dropped ceilings), and decay as wear.
- **Families:** generated owners (era, size, money, hobbies) that pick furniture and clutter.
- **Grandeur check:** the builder can say how much ornament is structural and how much is applied,
  and how far a house's scale is from a person's, so the generator can make a gaudy house on purpose.
- **Time:** the year comes from region, street and house layered, not one global number.
- **Impossible space:** a plan can hold rooms that don't fit outside (portals between rooms at
  the doors); a per-house "unease" setting picks which of the four kinds and how strong.
- **Light:** a late-afternoon default sun, warm interior lamps, dust in the beams.
- **Sound:** room tone and acoustics from each room's materials; a distant era radio.
- **Palette:** colour sets per period, run through the pastel-goth bend.

## First three hero houses
1. **Victorian** (1880-1905): turret, wraparound porch, tall dark rooms, wallpaper. Unease: hidden rooms.
2. **'70s shed-style cedar** (1970-1985): clashing shed roofs, dark cedar and stone, finished
   walkout basement with a wet bar, sconce-lit halls, recessed cans. Unease: confusing layout.
3. **'90s neo-deco** (1988-1998): earth-tone stucco, two-storey great room, curved stair, brass,
   glass block, an indoor water feature. Unease: grows over time (it's large).
