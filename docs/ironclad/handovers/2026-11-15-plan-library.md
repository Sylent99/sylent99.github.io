# 2026-11-15 (evening): the plan library and the tracer

## Where things stand
* Design: `docs/design/HOUSE_LOGIC.md` (how a house is designed, reading a plan shape-first,
  reading the stack, heights by style, accuracy without re-checking, variations). Cards A1–A12
  in `docs/TASKS.md` (LIBRARY).
* Library: `Downloads\plan_library` (outside the repo), 15 catalogs' text, 5 PDFs
  (`scripts\get_plan_library.ps1`; `-MaxPdfMB 1000` for the rest).
* Tracer on Beatrice's PC: `scripts\setup_tracer.ps1` (installs Python packages + Tesseract, then
  runs `WORLD\tools\trace_catalog.py` over the library). `--relabel` re-derives corrected floors
  and room labels from the stored OCR text without re-tracing. Output per catalog:
  `<catalog>\traced\p<page>_<n>.json/.jpg` + `review.html`.
* First full catalog (Sears Modern Homes 1908): 120 pages in ~8 min, 75 plans;
  after relabel 29 green / 30 amber / 16 red.
* Export: `WORLD\tools\export_traced.py` → `WORLD/domestic/traced/sears-1908-p12.plan.json`
  (in game, no stairs yet).

## Next, in order
1. Caption pairing: on a page with two plans, if one is FIRST the other is SECOND ("IND FLOOR"
   matched MAIN on p12).
2. Ignore per-room scale readings far from the catalog scale (some read 31–38 px/ft vs 15);
   add `--fast` (skip per-room size OCR) and `--workers`.
3. Context rules for room labels (A8): size, position, neighbours, the stack; text only confirms.
4. Stairs from the striped fragments + floor overlap (A6); reachability rule (A9).
5. Pair and stack both floors per page; export all green houses to Elm Street.
