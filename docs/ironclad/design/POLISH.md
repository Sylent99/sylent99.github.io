<!-- archived from Ironclad; 1 line(s) naming retail games / reverse-engineering sources removed -->
# The polish pass (card L5): from early sandbox to public release

Beatrice, 2026-11-16: "I do have most of a finished sandbox exploration game, early version, it
just needs everything, every detail and aspect super refined and for it to feel like a public
release." The game is there; this pass makes it **release quality**. **No new systems.** Finish,
tighten, connect, and cut what doesn't serve the game.

## Ready to release means

A stranger downloads a zip, unzips it, double-clicks `Ironclad.exe`, and:
* it starts on a mid-range PC (the RX 580 / i7-8700 is the bar) with a title screen and no
  console window, no `cargo`, no Python, no setup steps. Building the city on the first run is
  fine (Beatrice: plenty of releases do) as long as a **beautiful loading screen** covers it, in
  the game's own style (paper, camcorder, the city being drawn), with real progress;
* they understand what to do within a minute (a few unobtrusive hints, a controls screen),
  using a pad or keyboard and mouse;
* they can play for an hour without a crash, a hitch, a stuck camera, a fall through the world,
  a sound that won't stop, an ugly placeholder or a debug key doing something odd;
* every menu works, settings stick between runs, they can quit and continue where they were;
* the look and sound hold together everywhere they can go (day, night, rain, inside, outside,
  on foot, on the board, in the car);
* the credits name every asset and OpenStreetMap; the licences are in the zip (MIT, the GPL
  crate left out of the release build, CC0 / CC-BY rows from `assets/CREDITS.md`, ODbL for the map
  data); nothing private (`assets/private/`, `local/`, other games' data) is in it.

Every finding in the screen is measured against that list.

## How the polish chat works

1. **Read** (in this order): `CLAUDE.md`, `docs/design/VISION.md`, `docs/design/MILWAUKEE.md`,
   `docs/design/GPU_BUDGET.md`, `docs/design/PAPER.md`, `docs/TASKS.md`, the newest handovers
   (`docs/handovers/2026-11-16-*.md`), `docs/README_dev.md` (controls).
2. **Get the facts from Beatrice's PC first:** her latest `play_log.txt`, `crash_log.txt` (and
   `build_log.txt` if the build failed). Ask her for a fresh `PLAY.bat` run if they are older than
   the newest code. Don't polish code that hasn't been built.
3. **Screen** every area below and write `docs/reports/polish-screen-YYYY-MM-DD.md`: one line per
   finding, each with *what's wrong · where (file / key / place in Milwaukee) · how bad (breaks /
   ugly / rough / nit) · fix size (S / M / L)*. Screenshots or a short screen recording from
   Beatrice help for the look; ask for them by name ("one from Water St at dusk").
4. **Interview Beatrice** before fixing anything: she has a lot to say. Ask in rounds
   (AskUserQuestion, up to 4 questions a round, with room for her own answers), as many rounds as
   she wants: design philosophy (what the game is for, how it should feel, what it must never
   be), menus and loading screens (look, sound, motion, what's in them), the first minute, the
   houses and exploring them, skating and the camera, the city, what to cut. Write her answers in
   her own words into `docs/design/PHILOSOPHY.md` and treat them as the brief from then on.
   Anything she doesn't settle: decide and say so.
5. **Fix in small batches**, nearest the player's first minute first (start → load → pick a spot
   → first 5 minutes of play). Each batch: build check with Beatrice, play-log numbers before and
   after, a dated handover, cards ticked. Split anything over a day into its own card.

## What to screen

**The first minute (most important)**
* Start-up: window opens fast, a loading screen with progress (card M8), never a black window or
  a 3-second frame. Play log: every load stage timed.
* The map pick (M8): Milwaukee drawn from the tile cache; choose a spot; drop in; tiles fill
  round you before you can move.
* Milwaukee is the only map (M9): no Tab map cycling, no driving test, no house maps.

**Menus (card M10 and new ones)**
* Title screen: Play · Continue (last spot) · Settings · Credits (`assets/CREDITS.md`, OSM
  attribution) · Quit.
* Pause menu overhaul: Resume · Map (pick to travel) · Look (paper, datamosh, camcorder, mist,
  weather, time of day) · Sound (master / effects / house voices / music) · Controls (a picture of
  the pad, remapping later) · Settings (render scale, vsync, shadows, draw distance, FPS counter)
  · Quit to title.
* Every F-key switch either becomes a menu row or moves to a debug overlay (F1 lists them).
* Settings saved to a file and loaded at start.
* Pad and keyboard everywhere; the cursor never needed; one consistent look (`ui_theme.rs`,
  WAT Studio's style unless Beatrice says otherwise).

**Beatrice's must-fix list (2026-11-16)**
* **Houses, every style** (the plans in `WORLD/domestic`, the generated period houses, the city's
  houses): build cleanly with full collision; no rails or balustrades running through walls, none
  blocking stairs; stairs walkable both ways; no gaps, no floating parts.
* **Houses are furnished:** every room has the objects its kind and era call for (kitchens,
  baths, bedrooms, living rooms, basements), placed so you can walk through. Exploring a house
  should feel like Gone Home without the notes: the rooms tell it.
* **Doors work every time and are easy to use:** one button, a clear prompt when you can use one,
  forgiving reach and angle, never stuck half open, never shutting you in, the same on house
  maps, in the city's houses and in generated interiors.
* **Getting on and off the board** has one cohesive camera move (no snap): the on-foot camera
  and the skate camera blend, the same speed and feel every time, in both directions.
* **Goofy is right:** in goofy every trick goes the way it should (kickflips, heelflips, shove-its,
  grabs, spins mirrored, the board turning to match), and the controls follow the board's
  rotation, so the stick means the same thing to your feet in regular and goofy, forward and
  switch. Check every trick in the trick set both ways.
* **The small stuff:** the screen collects every little thing that makes it feel cheaper than it
  is (a pop, a snap, a wrong sound, a jitter, a misaligned texture, an odd word in the HUD) and
  fixes them in batches. Small things are the job here, not a distraction from it.

**Feel**
* 120 fps target (`GPU_BUDGET.md`): the hitch every second, the untimed 12 ms (G0b), the play-log
  worst frame. A hitch is a bug.
* Camera: no clipping into walls or ceilings (C1), sensible defaults per mode (skate, foot, car,
  first person), smooth hand-offs between them.
* Controls: skate, walk, free-run, drive, get in and out; nothing double-bound; the HUD shows
  the few keys that matter.
* Sound: every action has a sound (footsteps, board, doors, knocks, car), levels balanced (S1),
  nothing keeps playing after it should stop, no silence where there should be room tone.

**Look**
* The paper look from end to end (G4, G5): no leftover ink / cel bands next to paper stock.
* Milwaukee: streets, junctions, markings, buildings, roofs, windows, lamps, trees, parked cars
  (M3, M4, M11): tune the numbers by eye (spacings, shares, window sizes, roof pitches).
* Night: lamps, lit windows, the light budget. Dusk and dawn colour.
* Nothing floating, nothing sunk, no z-fighting, no missing textures (flat-colour fallbacks).

**The world**
* Every house enterable (M5), skate parks on the real ones (M6), the house voices inside.
* Restarts, the marker, falling in the lake, out of bounds: all recover cleanly.

**Release build and first run**
* A release build script (`scripts/RELEASE.bat`): `cargo build --release` without the GPL
  terrain) and the ambientCG textures bundled, everything into `dist/Ironclad-<version>.zip`,
  with a check that no private or other-game file is inside.
* No console window on Windows (`windows_subsystem = "windows"` in release), logs written to a
  `logs/` folder instead, a crash writes `logs/crash.txt` and shows a plain "Ironclad stopped"
  box.
* First run: building the city and fetching textures is allowed, behind the loading screen, with
  progress and no frozen window; with no network it still starts (bundled fallbacks), and later
  runs start fast from the cache.
* Save: where you are, time of day, weather, settings; Continue on the title screen.
* Version shown on the title screen; a short `README.txt` in the zip (controls, credits, licence).

**The repo**
* `cargo test -p skate_math -p skate_sim -p house_plan -p city_layout -p simple_world` green
  (the 3 car tests failing since 11-11 fixed or re-specced).
* `python tools/code_map.py --check` clean; no logs, zips or screenshots in the root; README
  and controls doc match the game.

## Rules for the polish chat
* CLAUDE.md applies: get the latest copy of a file right before editing it, write from fresh
  output paths, re-stage shared files right before changing them, verify after committing.
* Bevy can't build in the sandbox: check API against Bevy 0.19's source, check every edited file
  parses (`rustfmt --edition 2024 --check`), list what's unverified, and stop for her build.
* Report GPU ms before and after for anything visual.
* Ask before cutting a feature; never cut an identity feature (`GPU_BUDGET.md`).

## The card (paste this to start the chat)

```
You're Ironclad's polish lead: card L5 in docs/TASKS.md. The game is an early but mostly
complete sandbox exploration game; your job is to take it to something that feels like a
public release. No new systems: finish, refine, connect, cut.

Read first: CLAUDE.md, docs/design/POLISH.md (the plan, my must-fix list, "Ready to release
means"), docs/design/VISION.md, docs/design/MILWAUKEE.md, docs/TASKS.md, and the newest
handovers in docs/handovers/.

1. Get the facts from my PC: my latest play_log.txt and crash_log.txt (build_log.txt if the
   build failed). If they're older than the newest code, ask me for a fresh PLAY.bat run.
2. Interview me before you fix anything. I have a lot to say about design philosophy, menus,
   loading screens, the houses, skating, the camera and the city. Ask in rounds (up to 4
   questions a round, always leave room for my own answer) until I say I'm done, and write my
   answers in my own words into docs/design/PHILOSOPHY.md. That's the brief from then on.
3. Screen the whole game into docs/reports/polish-screen-YYYY-MM-DD.md: one line per finding
   (what, where, how bad, fix size).
4. Fix in small batches, each built and checked on my PC: my must-fix list first, then the
   first minute (title, loading screen, map pick, Milwaukee only, menus, saves), then every
   small thing that makes it feel cheaper than it is. End with a release zip a stranger can
   unzip and play.

Follow CLAUDE.md's rules for my files (latest copy before editing, fresh output paths, verify
after committing), write a dated handover after each batch, and split anything bigger than a
day into its own card.
```
