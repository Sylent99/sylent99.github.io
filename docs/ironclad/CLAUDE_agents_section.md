## Agents and cards (add to CLAUDE.md)

* One chat, one card. Cards live in `docs/TASKS.md`; each domain folder has an `AGENT.md` saying
  what it owns and how to check it. Claude (lead design) keeps `docs/design/VISION.md` and the board.
* Routine cards can run on a cheaper model. Every card ends with a dated handover.
* House plans: `crates/house_plan`, plans in `WORLD/domestic/**/*.plan.json`, each loads as three
  maps (as built / remodeled / abandoned) through `skate_app/src/house_view.rs`.
