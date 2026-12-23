# Sculpting Manca's ground in Blender (Beatrice, 2026-11-28)

The map's ground is one heightfield: `terrain.bin` (f32 metres above sea level, 15 m a cell, rows
south to north, columns west to east) plus `terrain.json` (origin and step). Blender is where a coast
gets *chosen*, so we go round trip through a plain OBJ grid.

The starting mesh is real: Milwaukee's own ground, 24 km square, at 50 m a vertex. That is "the Manca
from before" — the shape we keep — and from there the landscape is hers to change.

## 1. Get the ground out

```
target\release\terrain_obj.exe export maps\Manca sheets\manca_terrain.obj 50 24000
```

481 × 481 vertices, 24 km across, metres, X east, Y up, Z south. Heights are absolute metres, so the
lake is at 0 and downtown Milwaukee is around 180.

## 2. In Blender

* **File → Import → Wavefront (.obj)** → `sheets/manca_terrain.obj`. One object, a regular grid.
* Viewport: clipping is the first fight at this size. Set the view clip end to **50 km** (N → View →
  Clip End) and work in orthographic top view (Numpad 7), where 24 km fits in one look.
* **Keep it a grid.** Proportional editing, the sculpt brushes, a Displace modifier or a texture all
  work; adding vertices does not hurt as long as the result is still a lattice — the importer reads it
  as one and samples it bilinearly.
* Sculpt the six registers (`MAP_GEOGRAPHY.md`): fjord inlets, the chalk scarp, the archipelago, the
  granite domes, the city's flat lakefront.
* **Water is height 176 m, not 0.** The map's heights are metres above sea level and Lake Michigan's
  surface is about 176 m, so the lake sits at 176. Milwaukee's ground runs 175–256 m over the whole 24
  km — 80 m of relief across the entire map, which is why a cliff has to be *cut*, not shaded. Set the
  lake's water plane at 176 and sculpture the coast below/above that line.
* Anything not sculpted stays exactly as Milwaukee was, which is the point: you are editing a place,
  not starting from a blank.

## 3. Bring it back

* **File → Export → Wavefront (.obj)**, select the terrain only, *Selection Only*, axis **Y up, -Z
  forward** (Blender's default) so the axes come back the way they went out.
* ```
  target\release\terrain_obj.exe import sheets\manca_terrain.obj maps\Manca
  ```
  This writes `terrain.bin` + `terrain.json` for the authored square, on the map's own frame.
* Rebuild and play: `PLAY.bat`. Collision and the drawn ground both follow the file.

## What this does not do yet

The **city does not move with the ground**. Roads and buildings sit where the data put them; if the
ground under a street is lifted 40 m, that street is now on a hill and the buildings float or sink.
So sculpt the landscape *first* (`MAP_GEOGRAPHY.md`: everything outside the city), and let the city be
generated onto the final ground afterwards — that is what T3 (lots and blocks) and the district rules
are for. Lifting the ground under downtown is the last thing to do, not the first.

## Verified

Round trip on the real map, 400 random points inside 6 km: median error **0.08 m**, p95 **1.1 m**, max
10.8 m (a bluff sampled at 50 m against the file's 15 m). The authored square comes back as **1601 ×
1601 cells at 15 m**, origin (-12 km, -12 km) — 10.2 MB, and the game's 8 km window sits inside it.
