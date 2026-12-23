# 2026-11-16: Paper figure stays upright, drawing stays true to the camera

File changed: `crates/skate_app/src/paper_figure.rs` (`place_figure`, `PAPER_FORWARD_M`, module doc).
`drawn_card.wgsl` was not touched: step 3b (depth bias) was **not** added. See "Ground cutting".
Not built yet: waiting for Beatrice's `PLAY.bat`.

## What changed

1. **The paper is upright.** Its rotation now comes only from her heading:
   `Mat3::from_cols(Y × heading, Y, heading)`. The pitch term and the camera-side flip are gone.
   The two back-to-back cards each read unmirrored from their own side, so one plane works for
   whichever side the camera is on. From her side it's edge-on, as before.
2. **The drawing is unchanged in spirit.** Her camera still uses the same snapped pitch
   (20° steps, 0–60°) and the same 8 sticky views. **The framing changed:** her camera now aims
   at `feet + pic_up × CENTRE_M`, where `pic_up` is the picture's own up
   (`Y cos p + dir_flat sin p`), not `feet + Y × CENTRE_M`. That puts her feet at the same place
   in the picture at every pitch: centred, `CENTRE_M` below the middle. With the old aim point
   they sat `CENTRE_M × cos p` below the middle, which on an upright paper would float her up to
   0.47 m at 60°.
3. **Feet pinned.** The paper's local point (0, −`CENTRE_M`), where the drawn feet are, goes
   on an anchor at her real feet.

## Ground cutting (step 3a)

A flat slide toward the camera can't fix this. From above, anything below ground level is
hidden wherever it stands. So the anchor slides `PAPER_FORWARD_M` along the **line from her feet
to the game camera**. That lifts the paper's bottom by `PAPER_FORWARD_M × sin(angle down to her
feet)`, and the drawn feet still land exactly on her real feet on screen. The paper is scaled by
`(dist − slide) / dist` so it doesn't grow as it moves closer. The slide is capped at half the
camera distance.

`PAPER_FORWARD_M` went from 0.35 to **0.5 m (PLACEHOLDER, estimate)**. At 60° the board's front
end, wheels and border reach about 0.45 m below her feet in the drawing, and 0.5 × sin 60° ≈
0.43 m of lift covers most of that.

A numeric check (pitches 0/20/40/60, all 8 views, camera 3.5 m away) found the drawn-feet
screen direction equal to the real feet to 1e-16, and lifts of 0.14 / 0.28 / 0.39 / 0.46 m.

**Step 3b (depth bias) not added.** By this estimate the lift covers steep looks. The weak spot
is mid pitches (~40° drawing with a shallow camera), where the lift could fall a few cm short.
If the board's front still gets nibbled there, do 3b next.

## Known limit (by design of "always upright")

Looking down shrinks her twice: once in the drawing (pitch) and once more because the upright
paper is seen from above. At 60° she's about a quarter of her height on screen, and looking
straight down the paper is nearly edge-on. One possible fix, if wanted: stretch the paper's
height by 1 / cos(the camera's angle down onto the paper), capped. That keeps it upright.

## Unverified Bevy 0.19 API

No new APIs. Everything used was already in this file (`Quat::from_mat3`, `Mat3::from_cols`,
`Transform::looking_at`, `Vec3::normalize_or`), except `Transform::with_scale`. That's a
long-standing `Transform` builder, but it was not checked against 0.19 source in this session.

## GPU

No GPU change is expected: same image, same two quads, same material. Before (last lines of
`play_log.txt`, paper look state unknown): gpu 0.9–1.2 ms. After: read it from the build.

## Check after the build

Walk round her (all 8 views) and look straight down, level and up:
- feet stay on her real feet as the pitch steps 0 → 20 → 40 → 60 (no jump at a step);
- the paper never tilts, only turns with her heading;
- the ground doesn't cut the board or the border, especially at mid pitches;
- the paper doesn't show in front of a wall or rail she's against (then lower `PAPER_FORWARD_M`).
