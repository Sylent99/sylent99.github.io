# Landscape: far view, Blender rock faces, real water (2026-11-30)

Beatrice: "the most realistic terrain possible with the rock faces from blender", "real water", "a
super far render distance with the fog way down". Frame rate is deliberately later.

**Not built or run here.** Bevy can't compile in the cloud sandbox: every Rust change below parses
(rustfmt) and was read against the repo's own Bevy 0.19 usage; `StandardMaterial::uv_transform`
(`Affine2`) was checked against Bevy's source. First `cargo build` is the real test.

## Run once before playing

```
uv run --no-project --with numpy --with scipy python tools/disc_seabed.py maps/MancaDisc
```

8 s. Gives the sea a floor (it was flat at 0 m): 0.6 m at the shore, a shallow bench out to ~60 m,
the shelf, the deep (max 45 m), sandbars in noise. Idempotent; re-run it after any `disc_export.py`.
(The sandbox's copy measured: median depth 11 m, 7% of the sea under 3 m.)

## What changed

| | |
|---|---|
| far view | `look::VIEW_M` 3 → **28 km**; day haze `FOG_START_M` = 1.5 km (was 140 m) to 28 km; night scales as before |
| far field | new `ironclad_city::landscape`: the folder's *whole* `terrain.bin` (not the 8 km crop) at 37 m cells in 1 km chunks, min-sampled and 0.6 m under the true ground so streamed tiles always win; a chunk the tiles fully cover is hidden (`hide_covered`); far sea on top |
| rock faces | `tools/disc_rock_export.py` → `maps/MancaDisc/rock.bin` (147k verts, 65k quads from `sheets/disc_rock.npz`, the Blender scene's cliff walls); drawn by `landscape` in 1 km chunks at any distance, double-sided rock, casting shadows |
| water | `CityLook::water` is see-through (alpha 0.58), glassy (roughness 0.05) with a seamless ripple normal map drifting with the wind (`animate_water`); new `WaterSurface` marker, and `clean_lod::convert` leaves those alone so water stays PBR, not paper |
| sea floor colour | `ground_view::underwater`: ground below 0 m goes pale-cyan in the shallows to ink in the deep, which is what shows through the water |
| sea level | `stream::sea_level`: maps whose ground goes below 0 m have their sea at 0 m (was the lowest ground under any sea strip, which would put the water on the new sea floor). Milwaukee keeps the old rule |
| sand line | `kind_of` now gets heights above sea level (the crop's heights + `base`); it used to get heights relative to the spawn's ground |
| app hook | `maps::current_city_dir()`; `osm_view::spawn` starts the landscape; leaving a city removes it |

## Check by eye (DISC.bat)

1. The far coast and the other landmass visible from the spawn, faint haze, no hard edge at 3 km.
2. Cliff walls with ledges along the north-east coasts; none floating, none sunk.
3. A pale ring in the shallows, dark water offshore, the ripples moving, the sun's glint.
4. At 3.3 km round you: no seam where the far field meets the tiles (a darker water band there is
   two water layers overlapping: known, small).
5. Fly cam (U): the whole disc, rock and sea, out to 28 km.

## Known limits / next

- The water has no sky reflection (needs an environment map or its own shader) and no shore foam.
- Far field is ground and sea only: no far towns, trees or roads yet (impostors next).
- Rock faces only on the coast cliffs `disc_rock.py` found; inland steep ground is still textured
  terrain.
- Roads from more cities: `downloads/osm/wisconsin-latest.osm.pbf` (296 MB) is on disk, so
  Wisconsin's coastal towns (Door County, Sheboygan, Port Washington, Green Bay, Superior) can join
  the `disc_streets.py` corpus with no download.
- Frame rate: a 28 km far plane grows the depth/normal prepass; measure in `perf.rs` when the
  frame-rate card starts.
