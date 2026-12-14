# Handover 2026-11-23 (later): contracts, template skeleton, T cards

Continues `2026-11-23-game-template-and-roads.md`, section "Next chat: inventory, then cards, then
parallel work". Docs only: no code changed, nothing built.

## What was added
* `docs/design/CONTRACTS.md`: the four shared agreements.
  * **Layout format** = the existing Ironclad City format (`city.md`) plus new `pl` (placement),
    `lot` and `blk` features and optional `id` / `in` / `c` / `seed` / `src` keys on any feature.
    cm, x east, y north, z up; yaw counter-clockwise from +x. No generator for a category → a gray box.
  * **Palette taxonomy**: Ironclad's own dotted category names and the nesting chain
    (district > block > lot > building > floor > room > furniture > clutter; road > part > prop).
  * **RX 580 budgets** per system (GPU ms, main-thread ms, VRAM, RAM; all PLACEHOLDER), against
    today's measured ~20.6 ms frames, ~15 ms of them untimed. No new steady cost until G0b.
  * **File owners**: one card per file; `main.rs` / `osm_view.rs` are split first by T0.
* `docs/design/TEMPLATE.md`: one empty slot per system (questions, sourced reference facts, Ironclad
  status). Filled only with facts already measured in the earlier chat (shader counts, imports).
* `docs/TASKS.md`: new **TEMPLATE** section, cards T0–T19 plus Beatrice cards TB1–TB3.

## Decisions taken here (Beatrice can overturn)
* Repo docs call the console game "the reference game", never by name; its names, layouts and the
  name → category mapping live only in `assets/private/template/`.
* The palette test harness (T19) owns the new feature types in `city_layout::lib`.
* Sound, lighting, weather and UI T cards add new files beside the G / S / M lanes, not over them.

## Not done / open
* PercyStar name exports (TB1) don't exist yet, so the coverage map is empty.
* System RAM is unknown (TB3); the budget table assumes 16 GB.
* T0 (the split) should run before the parallel cards that add views. T1 (roads), T19, T3, T9–T11
  pure-Rust parts and T12 / T17 specs can start now.
