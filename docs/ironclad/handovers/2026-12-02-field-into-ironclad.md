# Handover 2026-12-02: The Field pushed into Ironclad, Manca's roads and buildings removed, Leonida out

Card: her three requests, done in one sitting. No Rust changed; this is data, assets and deletions.

## 1. "Push everything to Ironclad"

The Field already lived at `tools/the_field/` (the page from `2026-12-02-the-field.md`). The copy in
`Downloads\The Field` was compared file by file against it:

| Files | Result |
|---|---|
| `index.html` | byte-identical to `tools/the_field/the_field.html` — no second copy kept |
| `footstep_grass_00{0..4}.ogg` | identical, already in place |
| 12 `.jpg` (bark, bark2, bark_h, dirt, dirt_n, grass001, grass004, leafy, leafy_n, litter, litter_n, rough) | **different** — these are now the ones in `tools/the_field/` |

So the folder now matches the download exactly (17 images/sounds + `the_field.html`), verified with
`cmp` on every file. The 12 replaced JPEGs are backed up in `cache/the_field-2026-12-02/` (git-ignored,
safe to delete once she is happy with the new ones). The new JPEGs are smaller than the ones they
replaced, so if a texture reads soft, that folder is where the old ones are.

## 2. "Remove the roads and buildings from Manca"

Her clarification: *"make them not show up on the map"*. That is the disc's map data, not the `sheets/`
OBJ exports — those are untouched.

`maps/MancaDisc/features.jsonl` rebuilt without its `road` and `bld` lines:

```text
grep -v -e '"t":"road"' -e '"t":"bld"' features.jsonl
```

- **before:** 72,721 features — 1,169 road, 22,886 bld, 22,886 lot, 19,937 area, 5,154 pt, 512 blk,
  144 pl, 33 line.
- **after:** 48,666 features — 0 road, 0 bld. Everything else unchanged.
- original kept as `maps/MancaDisc/features.pre_field.jsonl` (the `pre_*` convention already in that
  folder), so restoring is one `cp`.

Verified by execution with `target\release\examples\city_info.exe maps/MancaDisc 3000`:

- before: `Manca: 104 roads, 1084 buildings, 9471 areas, 44 lines; 3380241 collision triangles`
- after: `Manca: 0 roads, 0 buildings, 4209 areas, 6 lines; 3359232 collision triangles; load 188 ms`

Ground, sea, land-cover areas, the 5,154 trees and the collision terrain all stay: the 3.36 M collision
triangles are terrain, so there is still something to stand on. Nothing was needed in the renderer:
`stream.rs` early-returns only when `ix.seg` is `None`, and it is always `Some`; `streets::driveways`
returns empty once no lot has a street to face, and `plan_houses` is driven off buildings, so no
houses appear either.

Two things worth knowing:

- `tiles.bin` was stale before this card (it held a bigger area than `features.jsonl` did: 9,471 areas
  against 4,209 from a full parse). The first `DISC.bat` now rebuilds it from the new file
  (`ensure_tiles`, about 20 s) and the numbers will agree.
- **Rebuilding from the parts brings the roads back**: `cat features.base.jsonl features.content.jsonl
  features.lots.jsonl > features.jsonl`. `features.content.jsonl` (roads) and `features.lots.jsonl`
  (`blk`/`lot`/`bld`) were left untouched on purpose — the filter lives in this note, not in a script.
  The 22,886 `lot` and 512 `blk` lines stay in `features.jsonl`; they draw nothing.

## 3. "Remove the Leonida maps"

Deleted, on her word ("Delete permanently"):

| Path | Was |
|---|---|
| `assets/private/maps/LeonidaMC` | 104 MB, the Leonida map folder |
| `assets/private/maps/LeonidaPaper` | 14 MB, the paper-style build |
| `cache/leonida` | 58 MB, the region `.npz` cache |
| `sheets/leonida` | 21 MB, the renders (git-ignored study material) |

**Kept:** `sheets/leonida_stats.json` and `sheets/leonida_roads.json` (the measured numbers, which
`.gitignore` already says are fine to keep and which `streets.rs` cites), and `tools/leonida_*.py`
(they read `Downloads\Leonida-world`, not these folders, so M14 can rebuild). No code referenced any of
the four deleted paths — only docs and a `.gitignore` line, so nothing broke. This also puts Ironclad
back on its own hard rule: no game-derived map data in the repo.

## Next

- She wants the natural world first, one town kept for later, hand-designed places after. The disc is
  now that natural world; the town in the mountains (Gwinn, MI layout) is still to do.
- Nothing is built or played on the new Manca yet: `DISC.bat` is the check (it rebuilds `tiles.bin`
  and prints `0 roads, 0 buildings`), and it opens the game window, so it is hers to run when she is
  at the machine.
