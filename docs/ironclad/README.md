# docs

| Folder / file | What it is |
|---|---|
| `CODE_MAP.md` | every source file and the domain it belongs to (generated: `python tools/code_map.py`) |
| `OPEN_SOURCE.md` | what may and may not go in the repo (read first) |
| `RE_NOTES.md`, `research/` | reverse-engineering notes and research |
| `specs/` | behaviour and format specs (tricks, skater, camera, map, city, QB VM, walking...) |
| `blueprints/` | the Blueprints Book: sourced architecture eras, parts vocabulary, data model (feeds `WORLD/`) |
| `handovers/` | dated session hand-offs, `YYYY-MM-DD-topic.md`. Newest file is the current state; older ones are history |
| `reports/` | longer write-ups (for example the texture crate integration report) |
| `etrick.json`, `movement_defaults.json`, `skateboard_cmc_props.txt` | data tables kept for reference |

Handover rule: when a session ends, write one new file in `handovers/` with what changed, what is
unverified, known gaps and the agreed plan. Do not overwrite older ones.
