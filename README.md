# Sylent99 — website

The site root (`index.html`) is the landing page; the game lives in `forbidden-fields/`.

# Forbidden Fields

A quiet first-person walk through a soft, furry world: wind, grass, trees, birds. It started as
"The Field", a prototype page. The game is Forbidden Fields; the world inside it is Manca.

- **Live page:** https://claude.ai/artifact/NtDSmTWZbJfeHxrg2iurUD (this repo is what that page serves)
- **As a website:** this folder is a self-contained static site (index.html at the root, all paths
  relative). Host it anywhere static files are served — GitHub Pages, itch.io, or a Netlify Drop —
  and it just works; visitors need internet only for the three.js CDN and fonts.
- **Play in a browser:** double-click `PLAY.bat`. It serves this folder with Python at http://localhost:8018,
  because the textures and sounds can't load from a plain `file://` page.
- **Built with:** three.js r128 (loaded from cdnjs), WebGL shaders and WebAudio, all in `index.html`.

## Controls

WASD walk · Shift run · mouse look (click to capture) · C camera look (Film / DV / VHS / Clean) ·
H hair panel (length, sway, stiffness, drag, brownian, density, clumping).

## What's in it

- **Ground:** fur grass. Real strands within ~7 m, shell fur beyond, combed by the wind.
- **Trees:**
  - leafy trees with furrowed bark that has real relief and self-shadowing, roots, branches, and
    blotchy leaf clumps that flutter;
  - spruce pines made of layered needle sprays.
- **Sky:** deep blue summer sky with cumulus clouds that shade themselves, and dark-silhouette
  distance.
- **Sound:** wind, grass rustle and birds following one gust signal, plus footsteps.
- **Camera:** Film camera look (halation, grain, gate weave) and DV / VHS options.

## Files

| Path | What |
|---|---|
| `index.html` | the whole game (shaders inline: the live artifact page is a single self-contained file) |
| `map/` | `manca.json` + `manca_h.png`, `manca_cover.png`, `manca_colour.jpg` (the disc, downsampled from Ironclad's `maps/MancaDisc`) |
| `textures/` | ground textures (ambientCG / Poly Haven, CC0): grass, dirt, litter, leafy, bark, rough + normal maps |
| `houses/` | `magnolia` + `house_*` plan `.json` + render `.png` pairs (Ironclad's `house_plan` cache) |
| `audio/` | `cues.json`, `footstep_grass_00*.ogg`, `kenney/` sound pack + `CREDITS.md` |
| `docs/` | handovers: every request in her words, next to what was done |

## Working on it

Changes are made to `index.html`, checked (syntax plus every shader compiled in WebGL2), published to
the live page, and copied here. Every change gets a line in the newest `docs/` handover.
