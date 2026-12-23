# Damage: the contract (one page)

What a crash does to a car, stated as laws Ironclad owns. Structure only - no values from any other
game, nothing copied. Units as the sim: cm, s, kg, Z up, 60 Hz ticks.

## Where it stands (2026-11-27)

* `Car.damage: f32` - one scalar, 0..1, raised by ram and body impacts (`car.rs:2716`, `:2754`) and
  used for camera shake past `DAMAGE_SHAKE`. A reset takes it to 0.
* `CarEvents.dent` - the single hardest body hit of the tick, kept if it is over `DENT_MIN_IMPACT`
  (`:757`). One dent per tick, newest wins.
* `clay_damage.rs` - the GPU side: each dent is a bowl with a raised lip, wobbling on a damped spring,
  capped per car, cleared when `damage` drops.

So a crash today is: one number for the whole car, and the last thing that hit it.

## The four things that are missing

**1. Zones, not a scalar.** Front, rear, left, right, roof - each with its own integrity and its own
dent budget. A car bent at one corner is the whole read of a crash; a single percentage is not.

**2. Typed impacts.** Every hit arrives as an event: `{ cause, point, normal, closing speed, mass }`,
where cause is at least *world*, *ram* (another car), *wheel or kerb*, *projectile*. Damage reacts to
the cause, not only the number: a wheel-first hit is not the same event as a door hit at the same
speed. (The engine being studied models damage the same way - as a family of typed events feeding one
system - which is the only thing worth taking from it.)

**3. Deformation that bites back.** Past a zone's budget:
* the springs on that corner change (a bent mount pulls the wheel and the car tracks crooked),
* the tyre on that corner loses grip,
* past a worse threshold the car smokes, then burns.

**4. Breakables are not dents.** Glass, lenses, mirrors, bumpers and the exhaust do not crumple -
they *leave*. They need their own threshold and their own state (attached / cracked / gone), and the
mesh and its shadow go with them.

## Laws

1. A dent never heals except on reset. Cosmetic work never touches handling.
2. Handling only changes through a zone passing its budget, so the two are separately tunable.
3. Deformation is monotonic within a zone: a second hit near the first deepens it rather than adding
   a new one (the clay shader already does this for a single bowl).
4. Any event under the threshold is a scrape: sound and sparks, no geometry.
5. A reset restores zones, breakables and the clay, and is the only way back.

## Tests to write first (`a_*`, as the rest of the sim)

* `a_side_ram_bends_the_near_zone_and_not_the_far_one`
* `a_roof_landing_crumples_the_roof_and_leaves_the_floor`
* `a_wheel_first_hit_at_scrape_speed_dents_nothing`
* `a_zone_past_its_budget_pulls_the_car_to_that_corner`
* `a_shattered_lens_is_gone_and_stays_gone`
* `a_reset_restores_every_zone_and_every_part`

## Order of work

1. Zones + typed events in the sim (pure logic, testable at once, no rendering).
2. Wire the existing clay dents to zones, several per car rather than one per tick.
3. Breakables: lenses and glass first, since `TailLens` already exists as an exclusion.
4. Handling consequences, smoke and fire last.
