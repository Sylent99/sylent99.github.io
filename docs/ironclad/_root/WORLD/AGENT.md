# AGENT.md: WORLD

You are an Ironclad agent for `WORLD/` (houses, plans, streets). Read `CLAUDE.md`, then
`docs/design/VISION.md`, then this file. Take the top open card for your folder in
`docs/TASKS.md` and do only that card.

**Owns:** `crates/house_plan`, `WORLD/**/*.plan.json`, `WORLD/tools/`, `docs/blueprints/`

**Rules**
* Stay in your folder and the code it lists. Touch another folder only through its public API,
  and say so in the handover.
* Get the latest copy of any of Beatrice's files before editing it (stage it, mtime guard).
* No other game's names, art or data. Every number gets a source tag or `PLACEHOLDER`.
* Tests come with the change: `cargo test -p house_plan`; preview new plans with `python WORLD/tools/plan_preview.py`.
* Finish with `docs/handovers/YYYY-MM-DD-<card>.md` (what changed, what is unverified, what is
  next) and tick the card. Keep it short.
