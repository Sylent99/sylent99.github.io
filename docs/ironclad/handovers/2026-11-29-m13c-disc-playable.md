# M13c — the disc becomes a place you can stand on

**Card.** Can the disc be played in Ironclad with no roads yet? It could not: the disc had never been
exported as an Ironclad City. It now can.

Files written: `tools/disc_export.py`, `maps/MancaDisc/` (`city.json`, `terrain.json`,
`terrain.bin`, `features.jsonl`), `DISC.bat` (a launcher). Files read, not changed:
`crates/city_layout/*`, `crates/skate_app/src/maps.rs`, `ground_view.rs`. The engine needed no
change: every problem below was in my export, except one stale assumption of my own about the frame.

## What the game needs

`maps/<name>/` with `city.json` + `features.jsonl` (that pair is what `maps::is_city` looks for), and
optionally `terrain.json` + `terrain.bin` (f32 metres, **rows south to north**, x0/y0/step in cm).
`tiles.bin` is a cache the game makes from `features.jsonl`; it is stamped with the features file's
size and time, so a stale one is rebuilt, not trusted.

The disc's own array is row 0 = north, so the export flips once: `h[::-1, :]`. Verified byte-for-byte
against `disc_height_hires.npy` (`np.array_equal` true, max abs diff 0.0).

## The water had to be written out

The ground is drawn from the terrain grid with a *procedural* tint (`ground_view::ground_tint`),
so with no features the whole bay draws as flat green ground at 0 m and you skate on the sea. The
game draws water only from `"sea"` areas (`Kind::Water`, levelled at `ix.sea_level`). So the sea is
emitted as 18,327 scanline strips, ends interpolated to the true zero crossing of the distance field
at the terrain's own 4.64 m pitch: no grid staircase in x, and the shoreline is as smooth as the
heightfield it lies on. 1.6 MB.

**Bug worth remembering.** The first version dropped 3,684 strips silently: a run of water that
reaches the last column of the grid has no crossing there, so interpolating between two wet columns
divided by zero, produced `nan`, and `nan > 0.35` is false — the guard that was meant to skip
sub-cell slivers quietly ate every strip that touched the east edge. Now a run that reaches the edge
uses the edge. Checked on 6,000 random samples: **0 of 3,332 land points wrongly under water**, 2 of
2,168 water points left dry (single wet cells narrower than a cell).

## Measured, through the game's own path

`City::load` + `to_world_near` at `WINDOW_HALF_CM` = 900 m, exactly as `maps::load_city` does it:

| | |
|---|---|
| header read | 0.3 ms |
| region load (whole disc, 4072 × 4045 at 4.64 m) | 187 ms |
| collision window ±900 m | 305,762 tris, 15 MB, 105 ms |
| spawn | 40 cm above the ground at the disc's middle |

**My own false alarm.** `to_world_near` reported 0 tris at first and I nearly "fixed" the engine. The
real cause: `finish` → `crop_and_centre` moves every feature by `-centre`, sets `offset = centre` and
rewrites `header.spawn` into that moved frame. I was passing the *world* spawn to a function that
wants the *moved* one. Passing `city.header.spawn` (the app's own line) gives the numbers above. The
engine was right; the harness was wrong. Worth remembering because a spawn far from the origin is
new: her Milwaukee map spawns at [0, 0], where the two frames coincide and the mistake is invisible.

## Spawn: the middle, not the port

The loader reads a square of `PUNK_CITY_HALF` around the spawn (±4000 m by default). A spawn at
Tormouth (443, −6631) spends half that square on the sea south of the map and loads only the
southern 12.4 km; the northern forest and the resort never arrive. So the spawn is the isthmus
nearest the disc's centre that is dry land above 8 m: (−123, 244), 19.5 m up, 251 m inland. With
`PUNK_CITY_HALF=9500` the whole 19 km loads. Set `spawn` to `[44299, -663098]` in `city.json` to
start at the port instead, and expect the north to be cut.

## How to play it

`DISC.bat` (sets `PUNK_MAP=MancaDisc`, `PUNK_CITY_HALF=9500`, builds, runs). In `PLAY.bat`, **Tab**
cycles maps — the list now carries *Manca Disc* beside *Manca* and *Driving test*. The map sheet for
the loaded region also works: `cargo run --release -p city_layout --bin map_sheet -- maps/MancaDisc
sheets/manca_disc_sheet.bmp 2400 4000 400`.

Name: the folder is `MancaDisc` and the header name is `Manca Disc`, because `maps/Manca` is already
the Milwaukee import and two entries called "Manca" in the map list would be a trap.

## What it will look like, honestly

Bare ground, water, and the terrain's own shapes: hills, coast, islands, lakes, the two landmasses.
There are **no roads, no buildings, no trees and no painted surface** — the engine tints the ground
procedurally, so the disc's grey rock faces, sand and grass from `disc_surface_v2_4096.png` do not
appear in game. What you can judge today is scale and landform: whether 19 km reads as a region on
foot, whether the hills are hills, whether the coast has places to stand.

## Next

1. Roads: write the 16 existing links + the 3 new ones as `"road"` features (kind, width, lanes,
   sidewalk bits) and the causeways as bridges; then the car has something to follow.
2. Districts and places as `zone_*` areas + placement points, so the generators have somewhere to
   put buildings.
3. Wood/green areas from the canopy mask so `vegetation_view` plants trees; sand from the surface
   palette.
4. A ground texture for the painted surface (the engine has no hook for one yet — that is a change to
   `ground_view`, not to the map).
