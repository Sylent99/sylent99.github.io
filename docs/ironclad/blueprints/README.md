# The Blueprints Book

The texture toolkit has a catalogue (ambientCG ids -> palette roles). This is the same idea for
architecture: a written, sourced archive of how buildings were laid out, trimmed and finished in each
era, kept in a form the procedural generator can read.

Two layers, kept in step:

1. **The book** (this folder, Markdown): studies, layout rules, dimensions, trim and finish notes,
   each with a source. Written for people. This is where the research lives.
2. **The data** (`assets/blueprints/*.json`, see `DATA_MODEL.md`): the same rules as parameters and a
   parts list the generator reads, the way `assets/palette.json` feeds the texture roles.

If a rule is in the data, it must be in the book with a source. If it is in the book and not yet
the data, mark it `todo-data`.

## Ground rules

- **Never copy a plan or its text.** Modern plans and book text are copyrighted. We record facts
  (room order, proportions, dimensions, which trim goes where, what year it appeared) in our own
  words, and our generator makes the plans.
- **Every entry has a source and a licence line.** Public domain (US pre-1930 publications, US
  government works such as HABS/HAER drawings) is preferred. See `SOURCES.md`.
- **Status on every claim:** `draft` (from general knowledge, nobody has checked it), `checked`
  (matches a named source), `measured` (taken from a measured drawing).
- Units: centimetres in the data (like the sim); feet and inches may appear in the book next to them.

## Layout

- `SOURCES.md` - where we study from, and what we may use.
- `VOCABULARY.md` - the parts list: roofs, porches, trim, windows, doors, stairs, cladding.
- `DATA_MODEL.md` - how the book becomes generator data.
- `eras/<name>.md` - one file per era or style, from the template below.

## Era entry template

```
# <Style>, <years>
Status: draft | checked | measured     Sources: <ids from SOURCES.md>

## Where and who      (regions, builders, how common, rich or modest)
## Massing and roof   (footprint ratio, storeys, roof type and pitch, chimneys)
## Plan rules         (room order from the front door, stair type and position, kitchen, bath)
## Exterior           (cladding, porch, windows, doors, trim parts from VOCABULARY.md)
## Interior           (ceiling height, floors, wall finish, trim, fixtures)
## Colour and finish  (period palettes, paint versus stain, sheen)
## Variation          (what changes between two houses of the same type)
## Generator notes    (what to build, what to skip)
```
