<!-- archived from Ironclad; 5 line(s) naming retail games / reverse-engineering sources removed -->
# What goes in the public repo

Ironclad follows the Clone Hero model: free engine + open formats, content brought by
players. Reverse engineering tells us **how** a game behaves; it never makes the game's
data ours. This page is the checklist before anything is pushed.

## Public (commit it)

* Our code: engine, sim, app, converters, readers for file formats.
* Specs in `docs/specs/`: behaviour written in our own words, with the numbers and the
  about how a program behaves; that's what we port.
* Our own content: test park, procedural fallbacks, anything made from scratch, CC0 /
  permissively licensed assets (each listed in `assets/CREDITS.md`).

## Never public

* Anything in `assets/private/` (converted parks, skaters, animations, textures,
  sounds, trick lists). It's made on the player's PC from their own install.
* Game files or pieces of them: packs, scripts, `.ska` clips, textures, audio, the exe.
* Encryption keys or tools that get around protection.
* Other games' names, logos or trademarks in the game, its store page or its icons.

## Animations specifically

the plan is:

   blend times, playback speeds, how tricks chain); that's behaviour and goes in specs.
2. Make our own clips (mocap, hand-keyed in Blender, or CC0 packs) on our own skeleton,
   named for the same states, so the engine plays them the same way.
3. The converter path stays as an optional extra for people who own the game.
