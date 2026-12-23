# Gaudiness (src: spec)

A claim bigger than what carries it. `house_plan::gaudy::Gaudiness::of(plan, built)` scores
each measure 0 (honest) .. 1 (all claim); `dump` prints it for every life of a house.

| measure | what it counts |
|---|---|
| ornament | trim share of wall surface (0.1 plain box .. 0.6 painted lady) |
| claim_vs_means | show parts (columns, porticos, towers) against roof planes |
| fake | surface pretending to be something else (vinyl, paneling, gilt, foam stucco after 1980) |
| collage | different outside claddings on one house |
| no_rest | floor only for passing or showing (halls, foyers), tall rooms count double |
| era | ornament beyond what its era carried |

Material truth (`house_plan::truth`): every role is Hollow, Solid, Glass or Metal; O knocks.

First readings: Magnolia 1918 0.46, Neo-Deco 1994 0.41, Queen Anne 1891 0.29 (no spindlework
yet), Cedar Shed 1976 0.20. Remodels always score higher than the house as built.
Known gaps: collage counts porch bases and chimneys; curves are PLACEHOLDER.
