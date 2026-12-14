# A building system reverse-engineered from the Magnolia (Sears No. 2089)

Written 2026-12-02. Source data: `WORLD/domestic/tracts/sears-honor-bilt-1921/magnolia-2089.plan.json`
(36 rooms, 94 openings, 4 stairs, 2 roofs, 50 parts) and `docs/blueprints/plans/sears-magnolia-2089.md`.

## What Beatrice asked, in her words

| Her words | What this document does |
|---|---|
| "Can you reverse engineer a building system for the Magnolia house" | Reads the Magnolia's plan data and pulls out the rules it was built by. Those rules become a building system: a small set of steps a player (or the generator) follows to build Magnolia-class houses. |
| Context from the same afternoon: "maybe it can be more like a draw tool rather than point to point" / "I feel so limited when I could have made something pretty cool in Minecraft" / "Minecraft relies on too much large scale stuff" / "I think the Sims 2 had okay building but meh" | The system below is built around drawing cuts and letting rules fill in the detail, so you get freedom without placing things one at a time and without a 1 m grid. |

## The big finding: the Magnolia is a tree of straight cuts

Every room on the first floor comes from cutting the 40'-0" x 36'-0" box with straight walls that
run all the way across whatever they cut. Thirteen cuts make all fourteen rooms:

```
| x = 23'-8"   (the bearing wall: carried up through every floor)
  — y = 13'-6"
    | x = 16'-4"            -> Dining Room | Reception Hall
    | x = 10'-7"
      — y = 18'-6"          -> Pantry
        — y = 31'-0"        -> Kitchen
          | x = 6'-11"      -> Breakfast Alcove | Refrigerator
      | x = 14'-2"
        — y = 18'-6"        -> Hall Closet | Back Stair passage
        — y = 26'-4"        -> Stair Hall
          — y = 30'-6"      -> Rear Hall | Lavatory
  — y = 21'-6"              -> Living Room
    — y = 26'-6"            -> Nook | Den
```

The second floor shares the first floor's bearing cut (x = 23'-8"). The right half is still plain
cuts (two bedrooms, the sleeping porch and its dressing room). The left half is the one exception:
its closets and baths interlock like a pinwheel, so they can't all come from straight cuts. In
the system, that is a second, smaller tool: carve a closet out of a room's corner.

So the core building action is not "place a wall from point A to point B". It is **draw a line
across a room and it becomes a wall that runs edge to edge**. You can't make a dangling or
crooked wall by accident, and every room stays a clean rectangle.

## The rules the house follows (read from the data)

1. **Shell first.** One main mass (40' x 36') plus wings (the sun room: 11'-1" x 15'-1", flat roof
   with a railed deck). Everything else lives inside a mass.
2. **Measurements are in 3-inch steps.** Every labelled room is a multiple of 3" (15'-6", 7'-0",
   12'-9", 20'-9", 10'-0", 12'-0", 8'-9"). Exterior walls are 16.5 cm, partitions 14 cm. The
   builder snaps to 3" and shows feet and inches.
3. **The front is symmetrical bays.** The front of the house is wide-narrow-wide
   (15'-6" | 7'-0" | 15'-6"), with the entry in the middle bay. That's the Colonial Revival
   rule: an odd number of bays, entry centred. Other styles get other bay rules (Craftsman can be
   off-centre, Victorian asymmetric).
4. **Rooms fall into two classes, and each class has its own finish.**
   - Public rooms (dining, reception hall, living, nook, stair hall) get oak floors and birch trim.
   - Service rooms (pantry, kitchen, alcove, closets, back stair, rear hall, lavatory, den) get
     pine floors and pine trim.

   Tagging a room's kind is enough; the finishes follow.
5. **Openings between rooms come from the pair of room kinds.**

   | Between | Opening seen in the Magnolia |
   |---|---|
   | public and public | wide: French door pair 5'-0" (dining/hall, hall/living, living/sun room), cased opening 5'-0" (hall/stair hall), colonnade with two columns (living/nook) |
   | public and service | single swing door 2'-8" (dining/pantry) |
   | service and service | narrow cased opening 3'-0" or a door (kitchen/alcove) |
6. **Windows come from the outside walls.** Each room's outside wall gets windows centred in it.
   Front rooms on the first floor get a triple window (9-over-1, 1-over-1, 9-over-1) under a
   transom band. The second floor gets 9-over-1 sash. Side and back walls get typical sizes. The
   front entry gets a Colonial door with sidelights and an elliptical fanlight.
7. **Floors are stacked by height, not drawn.** Floor-to-floor is 319 cm. The stair works itself
   out from that: 17 risers of 18.76 cm, as a dog-leg with a half-landing at 244 cm. Anything under
   the landing automatically gets a 219 cm ceiling (that's why the rear hall and lavatory are low).
8. **The roof comes from the mass.** Main block: a hip roof at 7.5:12 with a 61 cm overhang, cut off
   flat into a railed deck. Wing: a flat roof with a railed deck.
9. **Ornament hangs on anchors.** Each part sits on a named spot, so it's placed automatically:

   | Part | Anchor |
   |---|---|
   | portico with six giant Corinthian columns | the entry bay |
   | corner pilasters | the mass corners |
   | belt course | the second-floor line |
   | cornice with modillions and dentils | the roof base |
   | turned balustrades | every deck and terrace edge |
   | dormer with a pediment | the centre of the front roof slope |

## The building system, as the player would use it

1. **Shell.** Drag out the main box, then drag wings onto it. Pick a style; it sets the bay
   rule, pitch, finishes and ornament set.
2. **Cut.** Draw a stroke across a room. It straightens itself into a wall running edge to edge,
   snapped to 3". This is the drawing feel she asked for: freehand strokes, clean result. Drag a
   wall to slide it; the rooms on both sides resize.
3. **Carve.** For closets and baths: drag a small box from a room's corner or edge to carve it out.
4. **Tag.** Click a room to name its kind (kitchen, bedroom...). Finishes, door types and
   furniture follow from that.
5. **Everything else is automatic, and you can override any of it.** Doors between rooms come
   from the opening table. Windows come from the outside walls. The stair fits to the floor height
   in the hall you pick. Then roof, porch, cornice and the rest of the ornament. Click any of them
   to swap or delete.
6. **Next floor.** It starts as the floor below's shell with its bearing cut already drawn.
7. **Save.** The builder writes a `*.plan.json` in the format the game already reads. Dropping it
   into `WORLD/domestic/tracts/` makes it a playable house with no code changes (that's how the
   Magnolia gets into the game today).

## Why this fits Ironclad

- It is the "procedural architect" written as rules, but you drive it, so it isn't AI-like.
- The generator can use the same steps: pick a style, cut the box per the style's typical cut
  trees, tag, then let the auto rules run. Traced catalog plans like the Magnolia become cut-tree
  examples to learn from, which is the ~1000-plan library idea.
- Every result is already valid for `house_plan`: rectangles, measured walls, stairs that fit.

## Next step, if wanted

Build a small playable version of steps 1–5. Load the Magnolia as its cut tree, so you can slide
its walls, re-cut rooms, re-tag them and watch doors, windows and the roof update. Then export a
plan.json and walk it in Ironclad.
