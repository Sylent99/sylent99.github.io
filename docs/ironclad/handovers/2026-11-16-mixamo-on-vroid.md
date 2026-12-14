<!-- archived from Ironclad; 7 line(s) naming retail games / reverse-engineering sources removed -->

metres), so joint angles carry over exactly whatever the proportions; hips movement is scaled by
hips height. Bones match by the `.skater.json` roles plus VRoid finger names (52 on the test VRoid).
Per-clip manifest options: `trim`, `fit` (to the sim move's length), `hands_at` /
`hands_at_start` (hang clips lifted so the higher hand is on the ledge, 1.95 m = `HANG_DROP`),
root `climb` (the clip's ups and downs without its overall rise).
* `skater_anim.rs`: `punk_<skater>@<tag>.glb` files merge into that skater's clip set, after the
  plain one (their clips win).
* `freerun.rs`: `PULL_UP_TIME` 0.6 -> 1.1 s (the pull-up clip is fitted to it); two tests wait
  for it.

**Checked here** (sandbox, her real `vroid.glb` and downloads): 6 clips written; stick-figure
the pull-up starts there and ends standing (hips at rest height). `cargo test -p skate_sim`: the
same 5 old failures only (car x3, style x2).

**Unverified**: the app build (`skater_anim.rs` loader change, no new Bevy API) and how it looks in
game. Feet aren't pinned yet (IK is the next step), so some foot slide / float is expected.
Next: foot IK, hand IK on ledges, spring bones (hair / clothes) from the VRM data.
