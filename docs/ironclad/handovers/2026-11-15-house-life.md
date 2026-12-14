# 2026-11-15: houses come alive (lead catch-up pass)

## What changed
* `house_plan`: `build_with(Options)` and `variants()`: every plan builds three lives (as built,
  remodeled ~35 years on, abandoned 2026). New modules `lights` (era fixtures), `synth` (every house
  sound made in code, 44.1 kHz mono, deterministic), `voice` (a house's age and materials → events
  and loops). Door leaves swing (`Built::leaves`). 15 tests pass.
* `skate_app/house_view.rs`: each plan is three maps; door leaves are entities with collision that
  turns off while open; outside doors shut behind you; era lights on at dusk with flicker; the voice
  plays through the mixer with distance and pan; footstep creaks; drafts slam doors you are not at;
  at night, now and then, light under a far door; open it and that side is dark for 90 s.
* `mixer.rs`: `Mixer::play_samples(data, rate, params)`.
* `main.rs`: `.add_plugins(house_view::plugin)`.
* Docs: `README.md` (GitHub), `docs/design/VISION.md`, `docs/TASKS.md`, an `AGENT.md` in each
  domain folder.

## Not built here (Bevy can't compile in the sandbox): check these first
* `commands.remove_resource::<T>()`, `Cuboid::new` as a mesh, `LinearRgba::rgb`, `Assets::get_mut`
  returning a guard or `Option<&mut>` (adjust the `let Some(mut mat)` line), `with_children`.
* `run_house` takes `ResMut<crate::Sim>` and `Res<crate::ParkMaterials>`: if a system conflict shows
  up, order it after `step_sim`.
* `PointLight.intensity` scale (`LUMEN_SCALE` is a PLACEHOLDER).
* `main.rs` and `maps.rs` here were patched from my last copy of yours: if yours changed, apply just
  the one `.add_plugins(house_view::plugin)` line and the `play_samples` method.

## Next
L2 in `docs/TASKS.md`: build, send me the errors, tune by eye and ear.

## GitHub
`gh repo create Ironclad --private --source . --push` from the repo root (check `.gitignore` covers
`assets/private/`, `local/`, `target/` first).
