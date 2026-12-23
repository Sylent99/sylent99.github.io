# M13d, second pass — the lens actually comes off, and the bindings stop colliding

**Card.** Beatrice's report, in her words: the debug camera "still sees fog and post effects", and it
must not "fuck up any other bindings". She also settled two things by hand: the debug camera is
**LS (L3) on the pad** — not the push — and it needs a keyboard key, because F8 and V are both taken.

The first pass (handover `2026-11-29-m13d-fly-camera.md`) was wrong in three places, two of them
things it claimed. This pass fixes them.

## 1. The lens was only a quarter off

`look::plain` removed `Bloom`, `DistanceFog` and `ColorGrading` and called it a day. The game runs
`RETRO = true`, and three of its effects are **passes of their own**, not components:

| pass | why it still drew over the bare map |
|---|---|
| `painted_air` | ground mist and painted haze strokes, refed every frame from `DistanceFog`'s own numbers when it is there and from defaults when it is not (35..520 m) |
| `datamosh` | holds far blocks and smears them; from 3 km *everything* is far |
| `panini` | first-person only, but the holder can still be first person when you take off |

Fix: one flag, `look::Lens { plain }`, set by `plain()` / `full()`, read by every pass:

- `painted_air`: the three amplitudes (mist density, mist most, haze strokes, plus the glow) are
  multiplied by `on`, where `on = 0` when the lens is plain **or** `perf.no_air`.
- `datamosh`: a plain state — far and fully-moshed distances at 1e9/2e9 m so the shader's
  `smoothstep` is 0 for every pixel, burst 0, turn 0, no wind step, grade zeroed. The pass stays on
  the camera: the panini's own comment records that removing a pass leaves the render world's copy
  behind and the picture is drawn through a stale one, so "off" is values, not removal.
- `panini`: `fp = holder.holding(...) && !lens.plain`.

**And the fog is never removed, only pushed out of sight** (start 1e5 m, past the fly camera's 60 km
far plane). This was the regression: `plain()` used to `remove::<DistanceFog>()`, and
`clean_lod.wgsl` imports `bevy_pbr::mesh_view_bindings::fog`, which Bevy only binds while the view
has a `DistanceFog`. Removing it failed **every clean-LOD material** to compile — 21 pipeline errors
in one run, "no definition in scope for identifier `bevy_pbr::mesh_view_bindings::fog`" — so the
whole map drew as flat grey. Beatrice's words: "a lot of graphical issues, and I can't even see
anything other than gray in debug". `look::daylight` owns the falloff and rewrites it every frame, so
it holds the fog out of sight itself while `lens.plain`; a one-off push in `plain()` would last a
frame. **Rule for this engine: a component a `.wgsl` binds is never removed — it is given values that
mean "off".**

The camera's own tonemapping is also left alone now (the first pass swapped it to
`Tonemapping::TonyMcMapface` on the way in and `KhronosPbrNeutral` on the way out, which is a
different picture curve mid-flight and another regression waiting), and `full()` no longer inserts a
`Bloom` in RETRO, where `look::camera` never had one.

**Bug found on the way**: `perf.no_air` (F10) set `up.w` on the painted air, and `painted_air.wgsl`
never reads `up.w` — it only uses `up.xyz`. So F10 never turned the air off, for anyone, since it was
written. The amplitudes gated in Rust are what the shader actually uses, so F10 works now too.

`camcorder::put_on` stands down while flying: no sway, and the zoom motor no longer creeps the field
of view in while you hang still over a hillside.

## 2. The bindings

The keys the first pass took, and what they were also doing:

| | was | now |
|---|---|---|
| keyboard toggle | **V** — also the car's side camera while driving | **U**, the one letter key nothing else uses (every F-key is spoken for, Tab cycles maps) |
| pad toggle | **L3** — also the Punk Board's step-off | **L3**, alone; the board steps off with Y / Enter, which already did it two branches below |

And while flying, the whole keyboard and pad are the camera's: `step_sim` (already), plus
`cars::car_controls` and `marker_controls` now return early on `fly.on`, so W A S D cannot drive the
car under you and F5/F6 cannot drop a marker. `pick_skater` and `switch_map` are untouched — they
use keys the camera does not (P, Tab).

**Pad map, after this pass** (nothing else moved):

| | |
|---|---|
| L3 | fly camera |
| R3 | focus |
| X / A / B / Y | jump / sprint / crouch / plant (on foot), tricks once skating |
| RT / RT2 | grab (with the right stick) / revert |
| LT / LT2 | spin left / revert left |
| left stick | steer · **push has no pad button by design** (Beatrice, 2026-11-29); Shift still pushes |

## Verified

`cargo check -p skate_app` clean, 28 warnings — the same 28 as before this pass, none of them new.
`cargo build --release -p skate_app` green in 1m26s (the `PLAY.bat` profile).

**The grey regression is verified fixed by running it, not by reading it.** A temporary hook forced
the plain lens on at startup (the view layout that used to fail), `PUNK_MAP=MancaDisc`, 25 s, then
the log was read: **0** shader errors of any kind (against 21 in Beatrice's run), 52–57 fps, and
`play_log.txt` showing `main_opaque_pass_3d` drawing with `painted_air`, `datamosh` and `panini`
absent from the pass list. The hook is removed from the tree; the release binary in `target/` is the
final build without it.

**Still not verified by hand**: flying it, at altitude, with a pad. What to check there: the ring the
streamer draws is ±2.2 km of 250 m tiles around the camera's *horizontal* position (`stream.rs` uses
`Vec2(eye.x, eye.z)`, so altitude does not unload it) — at 1–3 km up that fills the screen, but past
that the horizon is the unloaded void, which is M13a's **tiled LOD** item, not this card. At 480 m/s
the tiles may not keep up; that is the untested half of M13d and it is unchanged by this pass.

## Open

- The drawing of the disc's *content* is untouched by this card: the map still has bare ground, sea
  and the terrain's own shapes. The next card (M13e) is the roads, districts, trees, rock faces and
  a surface texture, in that order of what unblocks the most looking.
- A "go to place" from `places.json`, and a speed stepped on the wheel.

## The right stick is first person's, not nearly

Beatrice, after flying it: "make the debug look with rs same as first person". The fly camera had
its own stick look — a per-axis 0.15 dead zone, no curve, one 2.2 rad/s rate for both axes, and
`pitch -=` where everyone else does `pitch +=`, so pushing the stick up looked *down*.

`holder::stick_turn(stick, dt)` is now the one place the right stick is read: radial dead zone
rescaled so its edge is zero, `STICK_CURVE` 1.6, then `YAW_RATE` 2.6 and `PITCH_RATE` 1.6 rad/s.
`holder::look` and `flycam::drive` both call it, so the two cameras cannot drift apart again. Each
camera applies it in its own yaw convention (`holder` subtracts from yaw, `flycam` adds: yaw 0 faces
-Z and +X is right either way), and the furthest-pushed pad wins, as first person picks it.

Two tests, both green: `holder::tests::the_right_stick_looks_round_at_first_persons_rates` (dead
zone, the two rates, the curve, radial rather than per-axis) and
`flycam::tests::the_right_stick_turns_the_way_first_person_does` (right looks right, up looks up).
`cargo test -p skate_app`: 35 passed. Release green in 1m29s.

The fly camera keeps its own **pitch limit** (±1.53 rad rather than -0.9..+1.3): from up there you do
want to look straight down. The mouse rate is still its own (0.0022 vs 0.0025 rad/px) — nobody asked,
and it is one line if it reads as different in the hand.
