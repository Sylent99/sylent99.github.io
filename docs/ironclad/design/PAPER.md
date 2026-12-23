# The paper world (decided with Beatrice, 2026-11-16)

The world is a **paper diorama you could touch**: cut-paper layers with real thickness and tiny
shadows between them. The paper should come off as **real paper**, and each sheet carries a **real
image printed on it** (a photo of brick, wood, carpet, printed onto paper stock). That is the
"uncanny detail" in `VISION.md`: a doodle-soft world whose surfaces are oddly real prints.

## Paper stock per material
Each material keeps its real photo texture (ambientCG, CC0), printed onto a paper stock:

| Real material | Paper | What the stock adds |
|---|---|---|
| Glass, windows | **tissue paper** | see-through, crinkled, light glows through it; stacked layers darker; lit windows at night = lamplight behind tissue |
| Brick, masonry | **construction paper** | matte, coarse fibres, a little faded; each brick a cut strip with a hairline shadow |
| Wood (floors, siding, doors) | **kraft paper / corrugated card** | brown fibre, card edges showing |
| Metal (pipes, appliances, car bodies) | **foil** | flat sheet, glossy (the facet crumple read as a mosaic over everything, so it is off: `crumple` = 0) |
| Fabric (carpet, curtains, furniture) | **felt** | soft, fuzzy, sheen at grazing angles |
| Ground (grass, roads, dirt) | **paper too** | big flat sheets (crumple off, as foil) |

Printed, not painted: the photo sits *in* the paper (ink soaked into fibre: blacks lifted a
touch, colour a little washed, the paper's grain showing through), not on top of it.

## Outlines: the cut edge, not ink
No drawn ink lines and no cel tone bands. A shape reads from its **cut-paper edge**: where one layer
sits over another there is a soft dark shadow on the layer behind and, on the cut itself, a thin
lighter line (the paper's core). The depth-edge detection `clean_lod.wgsl` already does for ink
becomes this edge.

## Light
**Soft and real**, like a paper model under a lamp: gentle Phong-style shading, real cast shadows
(the extreme shadows in `GPU_BUDGET.md`), light passing through thin paper (tissue most).

## Lamp light: bloom and light rays (important)
Light should feel like a lamp in a paper model: it **glows** and it **throws rays**.
* **Bloom:** lamps, lit windows (lamplight behind tissue), headlights and the sun glow softly into
  the paper around them. Today bloom is off whenever `look::RETRO` is on (`main.rs` only adds
  `look::bloom()` without RETRO); turn it back on for the paper look. Bevy's bloom is a chain of
  ever-smaller passes, so it is one of the cheaper screen effects: measure it on the gpu line.
* **Light rays:** sunbeams through windows and trees, moonbeams, headlight and lamp cones. Painted
  shafts (see `GPU_BUDGET.md`, fog), drawn in one low-resolution screen pass (rays streaking out
  from each bright light, blocked by what's in front) instead of the raymarched volume.
* Both are part of the camcorder look: an old camera's lens blooms and streaks around lights.

## Replaces (in `clean_lod.wgsl`)
Cel bands, ink line art, crosshatch and dot "marks" retire. The texel LOD, the dissolve into haze,
the "real within reach" layer and night windows stay.

## Cost
Paper is cheap: one tiling CC0 paper-fibre texture (detail normal + grain) shared by every stock,
a per-material stock number, and the cut edge reusing the existing depth taps. Measure it on the
`perf.rs` gpu line like any effect.
