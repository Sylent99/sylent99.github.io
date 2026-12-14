# Ironclad vehicle design language

How Ironclad's cars and trucks look, so ~200 of them stay coherent and tasteful. Written from Beatrice's first
car (the Charger R/T slot custom car, 2026-11-17/18), whose every proportion and line was her decision. Each new
vehicle's recipe should follow this; when one breaks a rule on purpose, say so in its recipe. Method and tools:
the `kitbash-car-builder` skill; car #1's history: `docs/handovers/*custom-car*.md`.

## 0. Before and after

`assets/private/custom_car/refs/kitbash_first_assembly.png` is car #1 when its donors were first put together
(coloured by donor: Charger body, Falcon roof, Mach 1 clip, Javelin nose), at their own proportions. Compare it
with the car now: everything that changed is one of her choices below. A new vehicle's first assembly will look
like that too; the work is getting it from there to here.

## 1. Proportion first

The stance and silhouette are decided before any detail. Car #1, as built (metres):

| measure | car #1 | note |
|---|---|---|
| length / width (with flares) / height | 4.445 / 2.093 / 1.153 | |
| wheelbase | 2.572 (0.58 of length) | 35 cm taken out of the middle of a '72 Charger |
| front / rear overhang | 0.882 / 0.991 (rear 1.12x front) | front clip shortened, tail 7 cm shorter |
| belt (bottom of side glass) | 0.848 | |
| greenhouse height | 0.305 (0.36 of the belt height) | chopped, low and long roof |
| windshield | 32 deg | stood up from 25 |
| cowl | 0.72 of the wheelbase from the rear axle | long hood, cabin pushed back |
| wheel | r 0.342 (diameter 0.64 of the roof height); rear 1.24x wider | |
| door | 18 cm longer at the back than the donor | long door, short rear quarter |

What she did: shortened the wheelbase and both overhangs, chopped the greenhouse, stood the windshield up and
lengthened the door. Treat these as the starting point for new cars, and confirm with her where a new one differs.

## 2. Mix donors by signature, not by panel

Car #1's components: Javelin AMX grille and nose, Mach 1 / GTO-style front fenders (the fender top dropped into
the nose), '72 Charger body, Mercury Cyclone-style fastback roof (hatch glass running back to the deck lid), '68
Charger-style long sloping quarter window with an upright divider on the door seam, and Javelin mirrors.
Car #1 keeps to one era (late 60s to early 70s American muscle). Each component is picked for what makes a car
recognisable: face, roof and quarter-window shape, fender line, tail.

## 3. Body lines tie it together

Lines are what make mixed donors read as one designed car: car #1's main line runs nose to tail across three
donors. Every line has the same anatomy (her shading key):

- **peak** (white): the widest point, a soft highlight;
- **slope in** (black): the face in shadow below it, recessing about 1-4 cm;
- **lip** (dark red): a sharp step back out at the bottom.

Lines are measured from her sketch, never invented: car #1's sketch is `assets/private/custom_car/refs/
sketch_body_lines.png` and the measured tables are in `build_v11.py` and `build_v13.py`. **Where a line starts,
ends and leads matters as much as its height**:

- main line: peak 0.686 nose to tail; its lip slopes down from the tail to the rear arch, then swoops up across
  the door (the coke-bottle hip) and runs flat to the nose;
- rear spear: an even band (~9 cm) from the tail that sweeps down and lands on the belt crease at the door seam;
- fender line: starts at the door's front seam, arcs (highest over the front wheel), dies before the headlight;
- rocker cove: a recessed band along the doors whose front turns up into the front arch;
- rear low line behind the rear wheel; nose line that widens as it climbs to the nose.

## 4. Arches and flares

The tops of the wheel arches protrude (car #1: 3.5 cm at the top, fading to nothing down the sides, blending
over ~9 cm); the dark line under a flare is part of the look. Arches follow their own measured shape, not a
circle about the axle. Wells are black.

## 5. Finish

- No seams or holes anywhere; body panels line up with even, minimal panel gaps (3-4 mm shut lines).
- Surfaces read as metal: long, even reflections (the zebra check), no lumps or facets.
- Chrome where the era had it (bumpers, divider, mirrors); black wells, underside and seals.
- Her wishes for car #1 still open: a straighter, more modern rear bumper.
- No real brands: no badges, emblems, script or real model names.

## 6. For every new vehicle

Write its recipe against these sections: proportions (and how they differ from car #1), components by
signature, its line set (templates from section 3, tuned), flares, finish. Preview sheets are judged against
this file and her paint-overs; when she makes a new choice that should hold for other cars, add it here.
