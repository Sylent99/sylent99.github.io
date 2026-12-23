# 2026-11-15 (night): traced Sears houses on Elm Street

Worked the "Next, in order" list of `2026-11-15-plan-library.md` on the 1908 Sears catalog
(`modernhomes00sear`), run end to end in the cloud (Tesseract there differs from Beatrice's, so
her numbers will differ a little).

## What changed
* **Tracer in two stages** (`WORLD/tools/trace_catalog.py` + new `WORLD/tools/plan_read.py`).
  Stage A (slow, once): page OCR and, per PLAN caption, the window above it + its OCR words in
  `traced/raw/`. Stage B (fast, `--relabel`, ~20 s a catalog): everything else. Old outputs are
  re-made automatically (evidence version 3). `--workers N` (default half the cores), `--fast`.
  `setup_tracer.ps1` passes `-Workers`, `-Fast`, `-Relabel`.
* **Crop**: the drawing is the ink cluster ending nearest its caption (no more neighbour plan or
  house picture in the crop).
* **1. Pairing**: the caption floor is read from the word(s) just before PLAN only ("FLoor PLAN"
  is unread, no longer ROOF). Two plans on a page: FIRST + other = SECOND (and back); unread pairs
  go by drawn rooms, else left = first. A lone SECOND pairs with the lone plan on the facing page
  (many 1908 houses are spread over two pages: p18+19, p23+24, p88+89 ...).
* **2. Scale**: readings come from each room's own printed size (stored words) and the size OCR;
  two or more readings that agree set the page scale (some pages are drawn at 18-23 px/ft), lone
  or wild ones are ignored, else the book's 15.
* **3. Names from context** (`name_floor`): kitchen at the back off small rooms (and under the
  bath), hall holds the stair or is a narrow passage, parlor the big room on the front wall before
  1915 and the living room next, dining between kitchen and living, bath the small room over the
  kitchen/pantry, chambers the rest upstairs. The print confirms or makes exact; a disagreement is
  noted (`*` in the review). Halls the trace chopped up are re-cut from the leftover floor.
* **Inside/outside**: the outside must come in through a gap wider than a window (bays no longer
  flood the parlor); a printed room name counts as inside; upstairs, what isn't over the house
  below is roof.
* **4. Stairs**: runs of 4+ evenly spaced tread lines; the floors are stacked on their walls and
  runs within 5 ft on either floor are one stair; climbs the way the treads say.
  **Inspector**: `Plan::audit` now fails any room not reachable from the front door (A9). It found
  the Queen Anne's cellar has no stair: marked `"unreachable": "draft: no cellar stair drawn yet (W1)"`
  (also in `author_heroes.py`). `Flight` can climb along x (`"axis": "x"`). New tests:
  `a_stair_can_climb_along_x`, `the_inspector_finds_a_sealed_room`; 21 pass in the cloud.
* **5. Export** (`export_traced.py`, rewritten): green houses → `WORLD/domestic/traced/sears-1908-p<page>.plan.json`.
  Floors stacked; rooms snapped to shared partitions; doors chosen like a builder (halls first,
  one door into a closet, never onto the stair); a straight flight placed from the traced stair;
  one-storey parts get their own block and shed roof; front porch with rails, steps and roof when
  the print says PORCH; heights from the page when printed. Checked like the game, then the game's
  own inspector (`cargo run --release -p house_plan --example inspect`, new); failures go to
  `WORLD/quarantine/traced/`. Reasons for houses not written: `<traced>/export.txt`.
* **Elm Street** (`house_view::street`): lots as wide as each house (50 ft minimum), packed east;
  `DRIVE_HOUSE_STRIP` now 450 m long (to x = -20 m). Not compiled in the cloud (no Bevy).

## Cloud result (1908 catalog)
39 houses: 7 green, 12 amber, 20 red. Six green houses pass the inspector and are in
`WORLD/domestic/traced/` (p12 No. 132, p21 No. 178, p44 No. 119, p47 No. 156, p63 No. 121,
p76 No. 241); p45 (No. 120) has no room for a straight flight. With `--amber`, p42 and p89 also pass.

## Next
* Beatrice's run: re-trace (stage A again), export, `cargo test -p house_plan`, drive Elm Street.
* L/U stairs (a landing room at mid height) so hall stairs stay in the hall.
* Red houses: small-scale pages (p41, p107) and thin-walled drawings (p46) trace poorly.
* Golden set (A4) to tune the context rules; chimneys and plumbing in the stack (A6).
