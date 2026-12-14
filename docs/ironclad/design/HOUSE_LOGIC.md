# House logic: how Ironclad designs a house

Ironclad's houses are designed, not modelled. The **procedural architect** lays a house out the
way real houses were built: site, brief, the box, outer walls, inner walls, stairs, storage, then
style. Every decision is learned per style and decade from a library of real floor plans, and every
rule carries the evidence that supports it, so a generated house never does something no real
house of its kind did unless we break a rule on purpose (that is where the unease comes from).

Three parts:
1. **The library**: real plans from 1890 to 1995, read into skeletons (research, not content).
2. **The architect**: learns from the library, designs new houses step by step.
3. **The inspector** (`Plan::audit`): every house holds up as a real house: floors under every
   room, clear doorways, nothing misplaced, every room reachable.

---

## Part 1: how a house gets designed

1. **Site.** Flat lot, hillside (walkout basement, split level), narrow city lot (long and thin),
   corner lot (two fronts), waterfront (stilts, the living floor up). The site comes first.
2. **Brief.** Square feet, stories, bedrooms, baths, extras (office, sewing room, garage), budget,
   year. The budget is the hidden driver: it sets the size, how simple the shape is and what is
   cut first.
3. **Box.** The cheapest shape that holds the brief: one rectangle; bumps, bays and wings only when
   the budget or the style pays for them.
4. **Zones.** Public (foyer, living, dining, kitchen), private (bedrooms, baths), service
   (laundry, pantry, garage, basement). Small two-story houses put the public rooms down and the
   bedrooms up; the master may stay down.
5. **Rooms by feel and travel.** Size rooms by use; place them so the most frequent trips are the
   shortest (bed → bath, kitchen → dining, back door → kitchen). This is why the master gets its
   own bath, why plumbing stacks, why small, tight houses go open plan.
6. **Paths stay clear.** Every room is reached without crossing another room's furniture zone;
   halls only as long as the layout needs; nothing in a doorway. What is *not* there matters as
   much as what is.
7. **Stairs** join the floors where both can use them, usually off the entry.
8. **Storage last.** Closets fill leftover corners (under the stair, between bedrooms, beside the
   chimney). The kitchen is the exception: its storage is designed first.
9. **Heights and ceilings by style.** Walls are laid out from the plan, but how tall they are and
   what the ceiling does come from the style and decade: Victorian first floors of 10–12 ft and
   shorter upper floors; bungalows and Craftsman houses at 8–9 ft, often with beamed or coved
   ceilings; story-and-a-half houses with sloped ceilings and knee walls under the roof; ranches at
   8 ft, flat; split levels with half-flights between floors; '70s and '90s houses with vaulted,
   cathedral or tray ceilings over the great room and a two-story foyer. A traced plan rarely
   prints heights, so the architect supplies them per style (and per room: the parlor taller than
   the kitchen), from the data sheets.
10. **Style and era dress it.** Trim, windows, roof and materials from the parts kit. Porches,
   patios, terraces and balconies get rails where a room would get walls.

**The uncanny** is a step broken on purpose: a foyer far too big for the budget, a bath reached
only through a bedroom, a hall twice as long as it needs to be. The architect knows the rule, so
breaking it reads as deliberate, never as a bug.

---

## Part 2: reading a plan (shape first)

Old scans are often unreadable as text. Plans are read like a dungeon map: by shape, by what is
drawn in each room, and by how the rooms connect. Text is only a cross-check.

**Shape.** Thick strokes are walls. A gap with a quarter-circle arc is a door. Thin double lines
in an outside wall are a window. Enclosed space is a room.

**Scale without numbers.** Doors are nearly always 2'6"–3'0" wide; stair treads about 10" deep.
Measuring a dozen doors and treads on a plan gives its scale. Square footage, where printed, also
gives it.

**Context.** The front door opens to a hall or living room. The biggest front room is the living
room or parlor. The room between the kitchen and the living room is the dining room. Upstairs
rooms with closets are bedrooms; the small one with fixtures is the bath. Fixtures (tub, toilet,
range, sink) confirm what context suggests, but are not copied: the architect places its own.

### Reading the stack

A house is a stack of floors, and the stack explains itself.

* **Stairs.** A strip in the same place on both floors, running the same way, is usually a stair;
  upstairs it shows as an open well with a rail. Where it ends says which way it climbs. Shapes:
  straight run, L (quarter landing), U or dog-leg (half landing), winders in the turn, spiral,
  split-entry (half a flight up and half down from the door), boxed between walls or open on one
  or both sides, a back (servants') stair beside the main one. Not every long two-floor strip is
  a stair; context decides (a hall upstairs over a hall downstairs is just two halls).
* **Chimneys.** A small solid block in the same place on every floor, basement to roof.
* **Plumbing.** The upstairs bath sits over the kitchen, the downstairs bath or the laundry: one
  pipe stack is cheaper. A small room over the kitchen is probably a bath.
* **Bearing walls.** Long walls that line up floor to floor carry the house. Walls that don't line
  up are light partitions, the ones a remodel takes out first.
* **Roof views.** The roof plan drawn on an upper floor shows the porch and bay roofs below it, and
  its lines give the roof's shape: diagonals into the corners are hips, a line down the middle is a
  ridge (gable ends at its ends), diagonals inward are valleys where roofs meet.

---

## Part 3: accuracy without re-checking everything

* **Raw evidence is kept; everything else is recomputed.** Page renders and OCR (slow) are done
  once and stored. Walls, rooms, scale, doors and skeletons are code over that stored data
  (milliseconds a plan), versioned per stage, so a better tracer re-runs the whole library in
  minutes and only the stages that changed.
* **Variations are never stored.** A variation is a real skeleton plus a seed, made at load time;
  fixing the skeleton fixes all its variations.
* **A golden set.** About 50 plans checked carefully once. Every tracer change is scored against
  it (rooms found, sizes within 5%, connections right); a change that lowers the score does not
  ship. The error rate is a known number that only goes down.
* **Independent checks give confidence.** Printed sizes and square footage agree with the trace,
  floors stack, stairs and chimneys line up, labels agree with shape, the inspector passes, every
  room is reachable, proportions sit inside the range for the decade. Plans that pass enter the
  library; the rest wait in quarantine and are promoted automatically when a re-run passes them.
* **Hand fixes survive.** A correction is saved as a small note tied to the source page and is
  applied after every re-trace.
* **Confident plans fill in for weak ones.** An unknown room gets the likeliest answer for its
  decade, style, size and place, from the plans that passed.

### Data sheets

Every rule the architect uses has a sheet: the rule, the numbers (median, range), how many plans
support it, which catalogs, by decade and style. A generated house that does something no plan in
the library did has slipped, and the inspector can say so. Keep the whole range, odd plans
included: averaging alone makes average houses.

---

## Part 4: from a few hundred plans to thousands of houses

Each real skeleton seeds believable variations, the way builders reused plans: mirrored,
stretched a few feet, a bay or porch added or dropped, a den swapped for a bedroom, dressed in
another style of the same decade. The inspector rejects any variation that breaks a rule.
300 real plans × 10 variations = 3,000 houses that each trace back to a real one; meanwhile the
data sheets grow into the full architect.

## The library

* Sources: public-domain plan books (APT Building Technology Heritage Library on archive.org),
  HABS measured drawings, government housing guides after 1963 (facts, not drawings).
* Tools: `WORLD/tools/trace_catalog.py` (find plans, store their evidence),
  `WORLD/tools/plan_read.py` (walls, rooms, names from context, stairs, pairing and stacking),
  `WORLD/tools/export_traced.py` (green houses → `.plan.json`, gated by the inspector:
  `cargo run --release -p house_plan --example inspect -- <folder>`), `scripts/get_plan_library.ps1`.
* Catalogs live outside the repo (`Downloads\plan_library`); only skeletons and sheets come in.
