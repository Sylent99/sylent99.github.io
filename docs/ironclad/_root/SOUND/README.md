<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# SOUND

Everything you hear: music, engine, skate effects, the mixer.

## Where it is today (full list: `docs/CODE_MAP.md`)

| Part | Code |
|---|---|
| Mixer engine (plain Rust, no Bevy) and its game side | `skate_app/src/mixer_core.rs`, `mixer.rs` |
| Skate sound effects: cue list → free library (Kenney CC0 + own recordings) | `skate_app/src/sounds.rs`, `assets/sounds/cues.json`, `assets/sounds/own/`; check: `python SOUND/tools/check_sounds.py` |
| Music links and the built-in web player | `skate_app/src/music.rs`, `web_player.rs`; list in `assets/music_links.txt` |
| Echoes: sound answers what you can see | `skate_app/src/echoes.rs` |
| Houses' and buildings' voices (house maps: `house_view.rs`; Elm Street and the generated interiors: `world_voice.rs`), who owns them (stops on leaving), footsteps by floor | `skate_app/src/house_view.rs`, `world_voice.rs`; sounds in `house_plan::synth`, voices in `house_plan::voice` |
| Music camera (bass moves the camera) | `skate_app/src/music_pulse.rs` (also `CAMERA/`) |
| Engine sound for driving | `skate_app/src/car_sound.rs` (homed in `VEHICLE/_shared`) |

Engine and effect recordings converted from games you own live in `assets/private/` (git-ignored); converters:

## Planned shape

`SOUND/music/`, `SOUND/effects/`, `SOUND/mixer/`, each with a `notes.md`. Music stays links only: it plays in
the player's browser and is never bundled.
