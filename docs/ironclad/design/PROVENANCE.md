# Starting with Leonida, ending with ours (Beatrice, 2026-11-28)

The plan, in her words: **start with Leonida and Milwaukee together; the layout changes, the level
of detail and the assets don't; by the end it is ours completely.** That is a sound way to build, and
it has exactly one hard rule and one measurable guard.

## The rule

* **Phase 1 — the reference build (private, local, never published).** Leonida's layout, our detail:
  our houses, our rooms, our materials, our foliage on top of the reference massing. Legitimate on
  her own machine with her own copy (`CLAUDE.md`'s converter pattern; git-ignored; never hosted,
  streamed, screenshotted into the repo, or sold). At this moment the *content* is 90 % ours and the
  *layout* is 100 % theirs. It must never leave the machine.
* **Phase 2 — the morph.** District by district, the reference fabric is **replaced**, not blended:
  the original footprints in that district are deleted, and generated fabric takes the space, seeded
  from A16's door distributions, A13's measurements and Milwaukee's own grid. The detail level never
  drops, because the generator is what supplies it.
* **Phase 3 — ours.** No reference placement survives. The seeds, the plans, the meshes and the
  numbers are ours; the city is a *consequence* of the rules, not a copy of a place. Only this phase
  can ship, be streamed, or be shown in a store page.

The trap is Phase 1's polish: it is the version that looks best earliest, and it is the one that can
never be published. Every hour spent beautifying it has to be an hour spent on the generator instead.

## The guard: a provenance meter

One tool, one number, so "by the end it's ours" is a measurement instead of a feeling.

* Sample 1,000 points over the walkable city.
* For each, ask the reference data for a building within 10 m whose footprint area is within 20 %
  and storeys within 1 — a *match*.
* Report `matched / sampled` and the district it comes from.
* **Ship threshold: 0 matches outside chance adequately explained by the grid**, i.e. no point in our
  city is where one of theirs stood with a similar building on it. Anything above that means a
  district has not been morphed yet.
* Also report: `blocks whose street network came from the reference` — a block network can carry
  provenance even when every building is new.

The meter runs from Phase 2 onward, and it is the gate on M14 (the second city) shipping at all.

## What is already on the board

M14 (a second city from public data), A16 (door distributions), A13 (measured rules), T3 (lots),
M5a/M5c (houses and shops you can enter), M13 (our own maptiles for the horizon). The morph needs
nothing that is not already carded; it needs the order to be respected.
