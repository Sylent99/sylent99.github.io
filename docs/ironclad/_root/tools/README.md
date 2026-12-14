<!-- archived from Ironclad; 2 line(s) naming retail games / reverse-engineering sources removed -->
# tools

Python helpers. Run them from the project root.

| Folder | What it does | Launcher |
|---|---|---|
| `board/` | `split_board.py`: splits a board model into parts | |
| `skater/` | `vrm_import.py`: imports a VRM avatar as a skater | `scripts/VRM_SKATER.bat` |
| `trick_facts/` | measure, animate and check trick clips against the trick book | `scripts/PUNK_CLIPS.bat` |

World data checks live in `WORLD/tools/` (`validate_world.py`, `timeline.py`).

Repo-wide checks: `python tools/code_map.py --check` (every source file is assigned to a domain),
`python VEHICLE/tools/snapshot_tuning.py --check` (vehicle snapshots match `car.rs`).
