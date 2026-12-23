# Vocabulary: the parts list

Every visible detail the game can draw must exist here first, then as a generator part. If it is
not in this list the game cannot make it. All entries start as `draft`.

Fields: **Part** - what it is. **Anchor** - what it attaches to. **Eras** - rough years of use.
**Build** - how the generator makes it (box, extrusion, repeat, cutout texture).

## Roofs
| Part | Eras | Build |
|------|------|-------|
| Gable (front or side) | all | two sloped planes, ridge, gable end wall |
| Cross gable | 1880-1910, 1990s | two gables meeting at right angles |
| Hip | 1900-1930, 1950s on | four planes |
| Pyramid hip (foursquare) | 1900-1930 | four planes to a point |
| Gambrel | 1900-1930 | two planes per side |
| Mansard | 1860-1890, 1970s commercial | steep lower plane plus shallow upper |
| Flat with parapet | commercial, deco | slab plus raised edge |
| Shed | 1960s-70s | one plane |
| Conical or polygonal turret | 1880-1905 | cone over round or octagonal tower |

## Porches and entries
| Part | Anchor | Eras | Build |
|------|--------|------|-------|
| Wraparound porch | front and side walls | 1880-1910 | deck, posts, rail, roof plane |
| Full-width porch | front wall | 1890-1930 | deck, posts, rail, roof |
| Tapered column on brick pier | porch deck | 1910-1930 craftsman | boxes tapering up |
| Stoop | door | all | stepped box |
| Portico | door | 1950s on | small gable on posts |
| Recessed entry | storefront | 1900-1980 | cut into facade |

## Trim and ornament
| Part | Anchor | Eras | Build |
|------|--------|------|-------|
| Gingerbread (spindlework) | porch top, gable | 1870-1900 | row of turned spindles under a rail, plus fretwork brackets |
| Fretwork bracket (sawn) | post to beam, eave | 1870-1900 | cutout texture on a thin quad (alpha mask) |
| Gable bargeboard / vergeboard | gable edge | 1860-1900 | cutout panel along the rake |
| Fish-scale shingle band | gable, upper wall | 1880-1905 | texture panel |
| Corbel / eave bracket | under eave | 1880-1930 | stepped boxes, repeated |
| Exposed rafter tails | eave | 1905-1930 craftsman | repeated beams |
| Knee brace | under gable | 1905-1930 craftsman | angled box |
| Cornice | roof edge, storefront top | 1880-1940 | stepped extrusion |
| Window hood / pediment | above window | 1860-1900 | extruded profile |
| Corner board / belt course | walls | all | thin boxes |
| Dentil course | under cornice | 1880-1930 | repeated small blocks |
| Stepped parapet, chevron panel | facade top | 1925-1940 deco | stepped boxes, zigzag texture |

## Windows
| Part | Eras | Build |
|------|------|-------|
| Double-hung, 2 over 2 | 1860-1900 | tall frame, one rail |
| Double-hung, multi over 1 | 1905-1930 | upper muntins |
| Picture window | 1950s on | wide fixed pane |
| Bay window | 1880-1910, 1990s | three-sided projection |
| Round or oval window | 1880-1910, 1990s | disc cut |
| Storefront glass with transom | 1900-1960 | big pane, bar, upper lights |
| Glass block | 1930-1950, deco | grid texture |

## Doors
| Part | Eras | Build |
|------|------|-------|
| Panel door with transom | 1870-1930 | frame, panels |
| Craftsman door (glazed top) | 1905-1930 | frame, upper glass |
| Flush door | 1950s on | slab |
| Double glass storefront | commercial | two leaves |
| Garage door (sectional) | 1950s on | ribbed slab |

## Stairs
| Part | Eras | Notes |
|------|------|-------|
| Straight run | all | rise about 18-20 cm, run about 24-28 cm (modern codes: max rise 19.7 cm, min run 25.4 cm); older stairs are steeper |
| L with landing | 1880 on | quarter-turn landing |
| U with landing | larger houses, commercial | half-turn landing |
| Winder | tight spaces | wedge treads |
| Central hall stair | Victorian | front stair visible from the door |
| Basement stair | all | under the main stair or off the kitchen |

## Cladding
Clapboard (horizontal wood siding), shingle, board and batten, brick (common bond, running bond),
stucco, stone veneer, vinyl lap (1960s on), aluminium, brick with stone trim.

## Dimensions to confirm from sources
Standard door about 203 x 81 cm (older doors vary); ceiling heights: 270-330 cm Victorian,
about 244 cm postwar; porch depth 180-300 cm; rail height 90-107 cm. All `draft`.

## Colonial Revival parts (added with the Magnolia, 2026-11-15; built by `crates/house_plan`)
| Part | Anchor | Eras | Build |
|------|--------|------|-------|
| Giant-order column (Corinthian, fluted) | portico floor to entablature | 1895-1930 | plinth, turned base, fluted lathe shaft with entasis, bell capital, abacus |
| Ionic / Tuscan column | porch, porte cochere, colonnade | 1895-1940 | as above, shorter capital |
| Pilaster (corner, wall) | wall | 1895-1940 | flat box with base and capital |
| Entablature with railed deck | over a portico | 1895-1930 | architrave, frieze, dentils, corona; deck and balustrade on top |
| Cornice with modillions and dentils | eave | 1880-1940 | frieze band, bed moulding, dentils, modillions, corona to the overhang |
| Hip roof with railed deck (widow's walk) | top of the house | 1895-1930 | four planes to a flat deck, balustrade, urn posts |
| Pedimented dormer | roof slope | 1895-1940 | face, cheeks, gable roof, pediment, window |
| Colonial door, sidelights, elliptical fanlight | front wall | 1895-1940 | leaf, sidelights, half-ellipse fan |
| Door hood with balcony | over the front door | 1895-1930 | pilasters, entablature, railed balcony on top |
| Triple window with transom band | wall | 1900-1930 | three sash units, mullions, band of small lights |
| Turned balustrade, pedestal / urn / ball posts | terrace, deck, balcony | 1880-1940 | rails plus lathe balusters; top rail is a grind rail |
| Porte cochere | side of the house | 1895-1930 | flat railed deck on columns and the house wall |
| Flat-roofed wing with railed deck | sun room | 1905-1930 | wall mass, frieze, corona, deck |
| Sleeping porch | upper floor | 1905-1930 | room with sash on its outside walls |
| Cellar hatchway | back wall | all | sloped bulkhead |
