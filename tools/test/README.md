Page tests used on 27 and 28 December 2026, copied as they were. They run the real game in headless Chrome with a software renderer: right for pictures, collisions and old-against-new comparisons, useless for real frame rates.

They expect to live in `/home/claude/work` with `playwright-core` installed there, Chrome at `/usr/bin/google-chrome`, the repo at `/home/claude/repo` (or `ROOT=...`), a folder `st/` for pictures, and `three@0.128.0` unpacked at `/tmp/t128/node_modules/three`
(the shell cannot reach the CDN). `mv.mjs` writes `_srv.mjs`, which `lag`, `lagb`, `ab3` and `desk` need, so run it first. Run one Chrome at a time.

| Script | What it does |
|---|---|
| `still.mjs`, `six.sh` | still pictures of given spots |
| `mv.mjs` | every move at given sizes, then tens of thousands of random steps |
| `sp2.mjs` | spawns every car in many rooms |
| `cv.mjs` | the car camera through a drive |
| `cpu.mjs` | time per frame for the car's own work |
| `lag.mjs`, `lagb.mjs`, `ab3.mjs` | what a frame costs on foot and in a car, by material, and geometry against pixels |
| `pcheck.mjs`, `pc.mjs` | pictures with the window culling on and off, compared pixel by pixel (`N=14 node pc.mjs`) |
| `desk.mjs` | the desk-toy mode, start to finish (`TOP=2.9,-3.6,1.5708,-.62` for the kitchen island) |
| `full.mjs`, `lock.mjs` | the game played from the home page |
| `ld.mjs` | the loading screen |
| `syn.sh` | syntax check of the game page |
| `thin.mjs` | flicker of thin things: the same view nudged by part of a pixel, thin-bar smoothing off and on. `V='[["name",[camera],[look at],[[x0,y0,x1,y1],...]]]'`, house metres and picture pixels; saves both pictures in `st/` |
| `skate.mjs` | the desk-toy skateboard, stepped by hand: floor, kitchen island, push, ollie, kickflip, a wall, off the edge (run it before `skate-page.mjs`, it writes the server that one uses) |
| `skate-page.mjs` | the skate practice page, then the desk skateboard through the real menu and keys, at toy and full size |
| `load.mjs` | what the game downloads, how big, and when its first picture is drawn (run `skate.mjs` first: it writes the server this one uses; so for `hub.mjs`) |
| `hub.mjs` | the home page: opening it loads no game, New Game loads and starts it, quitting goes back |
| `shaders.mjs` | every shader made while loading, when, and how often it is drawn with: finds ones made for nothing or made late |
| `probe-map.mjs` | works out the reflection map and saves it (needs `_srv.mjs`, written by `mv.mjs`) |
| `srv.mjs`, `speed.mjs` | the speed test (Settings > Speed test) run through the real pause menu; about 5 minutes in the software renderer. `srv.mjs` is its server and expects the repo at `/home/claude/sylent99.github.io` (`ROOT` at the top) and three in `/home/claude/work/node_modules` |
| `shots.mjs` | six views of the house and lawn at a fixed hour, `node shots.mjs new 8221`; run again with `ROOT=` an older copy (a git worktree) and a different port to compare |
| `gripcheck.mjs` | the shared grip (ROADMAP 1.37): skates turning and stopping, the powerslide, the old-grip setting. `ROOT=` an older copy to compare |
| `drift.mjs` | the held drift and the handbrake for four cars. `ROOT=` an older copy to compare |
| `snkopt.mjs` | searches the snakeboard's body timing again (2 minutes): needed whenever the grip changes |
| `rc.mjs` | the small cars: pull, brakes, steering, drifts, drives through the rooms. `ROOT=` an older copy to compare |
| `challenges.mjs` | the kitchen's race and the way round the counters, played by scripts |
