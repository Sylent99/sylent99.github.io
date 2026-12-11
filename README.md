# Sylent Interactive

Games and toys by **Sylent99**, made in the browser with three.js. Everything here runs straight from
the website, with no install: **https://sylent99.github.io**

![Manca](media/manca-hero.jpg)

## What's here

| | Folder | What it is |
|---|---|---|
| **Forbidden Fields** | `forbidden-fields/` | A quiet first-person walk through Manca: a soft, furry world of wind, grass, trees and birds. Plays from the home page. |
| **Skate practice** | `skate/` | A skate game built around its own control scheme: tricks spelled with the face buttons, triggers as your feet. Includes a park editor, a vert ramp and an electric BMX. |
| **House Maker** | `architect/` | Draw and build houses for the world. |
| **Anarchy: Drive** | `drive/` | The cars out for a spin. Coming soon. |
| **Anarchy** | `engine/` | The engine behind the demos: sky and day/night, terrain, sea, foliage, film looks, camera, sound and UI. |

## Forbidden Fields (Manca)

- **Ground:** fur grass. Real strands up close, shell fur beyond, combed by the wind.
- **Trees:** leafy trees with furrowed bark, roots and fluttering leaf clumps, plus spruce pines.
- **Sky:** a deep blue summer sky with cumulus clouds that shade themselves.
- **Sound:** wind, grass rustle and birds following one gust signal, plus footsteps.
- **Camera looks:** Film (halation, grain, gate weave), DV, VHS and Clean.

**Controls:** WASD walk · Shift run · mouse look (click to capture) · C camera look · H hair panel.

## Skate practice

Best with a controller.

| Input | Does |
|---|---|
| RT / LT | gas (push) and feet: part-way = manual / nose manual, all the way = nollie / big prep |
| A / Y | pop off the tail / nose |
| B, X, Y, A after the pop | the flick: the order spells the trick (A B = Kickflip, X A = Pop shove-it, X A Y = Impossible…) |
| Left stick at the pop | spin (part-way 180, all the way 360) |
| LT + stick flick | revert (quick) or powerslide (held) |
| LT / RT / both near a ledge or rail | 5-0, nosegrind, 50-50; X / B at the lock change it |
| V / View | switch to the e-BMX |
| Build button | the park editor: place, move and turn ledges, rails, banks, kickers and stairs |

The full trick list is in [`docs/skate-trick-names.md`](docs/skate-trick-names.md).

## Running it yourself

Everything is static files with relative paths. Serve the folder with any web server (for example
`python -m http.server`) and open it; GitHub Pages serves it as-is. On Windows, `forbidden-fields/PLAY.bat`
does this for the walk. Pages need the internet only for three.js and the web fonts.

## How it's made

Each page is one HTML file with its script inline (three.js r128 from a CDN, WebGL shaders, WebAudio),
except the skate controls, which live in their own file, `skate/controls.js`. Every change gets a line in
the newest handover in [`docs/`](docs/), with the request in Beatrice's own words next to what was done.

## License

The world, the tools and the physics are **MIT**: free for anyone to use. The skate control scheme
(`skate/controls.js`) is **all rights reserved**: you can read it and play it, not reuse it. Docs are
**CC BY 4.0**. The names and logos are reserved, and third-party assets keep their own licenses.

Details: **[LICENSING.md](LICENSING.md)**.
