# Ironclad: vision (lead design, 2026-11-15)

**Beautiful to look at, uneasy to be in, and every bit of the unease is real.**

Ironclad is a reality viewer: real houses, real eras, real materials. It is not a horror game. It
never invents a monster. The unease comes from what real places already do to people, amplified a
little and never explained.

## The feeling: a camcorder music video without the music (Beatrice, 2026-11-16)

In her words: a music video made with **old camcorder footage, datamoshing, weird dreamlike places,
a weird sense of uncanny detail, yet a general notebook doodle, paper pastel vibe**, with
datamoshing holding it together. No song, but cut and shot like there is one: that missing beat
is where the dreamlike, liminal unease lives.

The two sides it plays against each other:
* **Doodle and paper:** the world is a notebook drawing in pastels. Simple, soft, handmade.
* **Uncanny detail:** here and there something is too real or too precise for a doodle (a real
  material, an exact outlet cover, a perfectly measured room). It shouldn't be that detailed,
  and it is. (This is "first person is real": up close, the drawing turns real.)
* **Datamosh and camcorder** sit over both: the footage is old, compressed and smearing, so even
  the uncanny parts feel like a memory recorded on tape.

Influences, and what each one does in the game:
* **Old YouTube videos:** the camera is a held camcorder (`camcorder.rs`); auto-gain mic, compressed
  and crunchy far sound (`mixer_core`'s `unreal`), datamosh smearing the far city. Found footage:
  real, but blurry and a little wrong.
* **Emo art:** the palette and the line. Pastel goth colours, hand-drawn ink, the paper skater.
  Melancholy made pretty (pillar 1: rich, never ugly).
* **Abstract art:** how the world comes apart with distance. Flat cel bands, texels into blocks of
  colour, the far city dissolving into haze. Real up close, abstract far off ("first person is
  real", `GPU_BUDGET.md`).
* **Trance:** rhythm and repetition. Long builds, hypnotic loops, the drive at 3 a.m., the hall
  that is longer than it was. It carries you along while the world stays quietly wrong; euphoria
  with something off underneath, never a party.
* **Older stylised games, Hylics, Poco:** painted, handmade, low-fi on purpose.

What this means for anyone building:
* **Rhythm without a song.** Camera moves, light flicker, wind gusts, footsteps and the house's
  voice can fall into a pulse, like edits cut to a beat that isn't playing. Never a literal beat.
* **Shots, not just a view.** Framing, lingering, the occasional cut; the camera has taste.
* **Mood over story.** Nothing is explained; images and sounds are chosen for how they feel.

## Pillars

1. **Liminal maximalism.** Rooms can be rich, ornate, layered; they are never an eyesore. The
   discomfort is in proportion, emptiness and silence, not in ugliness.
2. **Gaudiness is a claim bigger than what carries it.** Six columns on a simple pyramid roof. Fake
   marble that turns out to be paper. Measure it per house: context, era ceiling, claim vs means,
   ornament with no job, collage of styles, fake materials, no place to rest. Material quality and
   stylistic quality are separate axes (the Magnolia: real materials, spectacle style).
3. **The body finds the lie, not the eye.** You learn the column is hollow by knocking on it. You
   never learn why the foyer was so big; you just feel it walking across.
4. **The 3 a.m. bathroom walk.** Empty houses at night are where everything starts to sound
   alarms. Darkness, distance between light switches, a hall that is longer than it was.
5. **Impossible but deniable.** Light under a door, and the room is pitch black when you open it.
   An echo from a room with nothing in it. Never twice in a row, never on camera, never explained.
6. **Age is a house's voice.** Old houses talk (settling, creaks, drafts, slams, mice, radiators,
   flicker). New houses are quiet and sterile, and that hum is its own unease.
7. **Every house has three lives.** As built, remodeled, abandoned. Remodels are where taste goes
   wrong in very specific, very dated ways.
8. **Families pick furniture, not taste.** Generated households furnish with what they could
   afford when they moved in; the house's style and the family's things never quite agree.
9. **Time dilation is layered.** Street, house and room can each sit in a different year.
10. **Each house has its own kind of unease.** A long skinny one, one with a confusing layout, a
    Victorian with a hidden room, a big one where you are always too far from the door.

## Rules for anyone building content

* No other game's names, art or data in the repo or in releases.
* Plans are measured, not guessed. Record where every number came from (catalog page, survey,
  `PLACEHOLDER`).
* A new effect must be explainable by something real (wind, wiring, water, animals, settling,
  acoustics) even if the game never explains it.
