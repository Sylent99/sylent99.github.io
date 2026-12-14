# Cities: what to read, and what to take from it (lead, 2026-11-28)

Beatrice's question: "is there anything as detailed as I'm aiming for?" Three separate bodies of
work, and they answer different parts. The honest headline: **nobody has published a city generator
at houses-and-interiors fidelity.** The closest work stops at facades; interiors and era-correct
rooms are still hand-built by studios. So the reference to beat is *measured data*, not clever
algorithms — which is what A13 is.

## 1. How real American towns are laid out (the rules)

* **Form-based codes / the Transect (T1–T6).** The published version of the district table in
  `DISTRICTS.md`: per zone, a frontage, a setback, a height, a build-to line, what may sit at the
  kerb. Take: the *format* of the table (numbers per zone, not prose), and the transect idea that
  density rises by degrees rather than jumping.
* **Milwaukee's own fabric** (the map we ship): the plat is a 1/8-mile grid (≈660 ft blocks), lots
  30–40 ft wide (9–12 m), 16–20 ft alleys behind, garages on the alley. Polish flats: a two-storey
  brick duplex with a side entrance, one unit up one down, which is the *apartment block* in the
  residential five. Corner taverns and corner stores with the entrance chamfered. This is the
  material culture the district tables are describing, and it is the difference between a generic
  American town and Milwaukee.
* **Sanborn fire-insurance maps** (1867–1970s, US): every block drawn with footprints, storeys and
  **materials** (brick, frame, iron-clad), lot by lot, decade by decade. Take: the closest thing to
  a ground-truth dataset for "what stood on this lot in 1925 and what was it made of" — the source
  the era rules should be checked against, and freely available for most cities.
* **HABS / HAER** (Library of Congress): measured drawings of real buildings — plans, sections,
  elevations, to the inch. Take: plans at tracing quality without the OCR problems the Sears
  catalogues have, already public domain.

## 2. Procedural city generation (the algorithms)

* **Parish & Müller, "Procedural Modeling of Cities" (SIGGRAPH 2001).** L-system road growth with
  population-density-driven extension, then lots by subdivision. Take: the lot-subdivision step
  (recursive splitting with a frontage rule) — it is exactly T3's job and it is twenty lines of
  logic per split.
* **Müller et al., "Procedural Modeling of Buildings" (CGA shape grammars, SIGGRAPH 2006).** A
  grammar of mass → facade → window/ground-floor rules, split by proportions. Take: facades as
  rules over a mass, which is how 25 kits can give 125 buildings without 125 models — and the
  "split" vocabulary (axis splits, repeats, floors) that makes a storefront kit parameterisable.
* **Inverse procedural modelling** (Aliaga et al. 2007; Vanegas et al. survey 2010; later work
  estimating shape grammars from images). Take: the *method* for A2/A13 — estimate the rules from
  the examples you have (plans, catalogues, Sanborn) instead of inventing them.
* **Alexander, "A Pattern Language" (1977).** 253 patterns, each a numbered rule with forces and a
  diagram ("Light on Two Sides of Every Room", "Degrees of Publicness", "Arcades", "Alcoves").
  Take: the house rules of `HOUSE_LOGIC.md` are patterns already; the book is the shape to write
  them in, with the forces stated, and it is a better source of unease than anything invented
  (a hall longer than it needs to be is a pattern, not a trick).

## 3. How cities feel (the selection)

* **Kevin Lynch, "The Image of the City" (1960).** Paths, edges, districts, nodes, landmarks — the
  five elements people actually navigate by, from interviews. Take: it is *five* categories, it is
  the reason a city reads at a glance, and it is why M13's diorama and the HUD map are not
  decoration.
* **Gordon Cullen, "Townscape" (1961)** — serial vision, enclosure, "here/there" — and **Jane
  Jacobs, "The Death and Life of Great American Cities" (1961)**: the sidewalk ballet, eyes on the
  street, the four conditions for diversity. Take: what makes a street worth walking (mixed use,
  short blocks, old buildings), and the vocabulary for why an empty lot with a fence is unnerving.
* **Kostof, "The City Shaped" / "The City Assembled"**, and **J.B. Jackson, "Landscape in Sight"**:
  the forms towns take and the ordinary landscape (the strip, the culvert, the lot line). Take: the
  in-between is a subject, not filler.

## What this means for the cards

T3's lot splitter is Parish & Müller's subdivision with Milwaukee's frontage numbers. The 25 kits
are CGA-shaped: a mass rule plus a facade grammar over it. `HOUSE_LOGIC.md`'s rule sheets follow
A Pattern Language's format. Era rules get checked against Sanborn, not guessed. Nothing here
replaces A13: the numbers still have to be measured, and cited.
