# Physics workshop

A jointed skater simulated in MuJoCo, outside the game. Nothing here is loaded by the site. Notes: docs/ROADMAP.md, 1.12.

    pip install mujoco cma scipy
    python3 iceenv.py                  practice on ice skates (about 5 minutes)
    python3 more.py stride 280 2       more practice, from a standstill and faster starts (or: swizzle 280 1)
    python3 view.py                    records the rides and writes skater.html, to watch in a browser
    python3 env.py                     the caster board: can the skater stand on it (train.py is its practice, not finished)

    python3 feet.py "[([(1.5,1,6),(2.5,2,6)],150,.3)]" feet.npy     the real stride, by placing the feet: more practice (seconds, 150)
    python3 lift.py feet.npy           when each foot leaves the ice
    python3 view2.py feet.npy          records the stride for the page

    python3 hand.py                    the stride set by hand, nothing learnt: this is the one to use
    python3 measure.py                 how efficient each version is
    python3 cast.py                    the caster board, set by hand
    python3 cg3.py, cg4.py             tilt, plate angle and rake compared
    python3 view4.py                   records them for the page

`feet.npy` is the real stride (the squat); `feet_v2.py` with `feet_v2.npy` the upright one before it. `ice2_stride.npy` and `ice2_swizzle.npy` are what it has learned so far.

All of them with the same skater (ROADMAP 1.32):

    python3 boards.py                  the skateboard and the snakeboard: checks
    python3 opt.py                     searches the snakeboard's timing (8 minutes), writes snake_x.npy
    python3 opt_push.py                balances the skateboard push, a lunge (4 minutes), writes push_k.json
    python3 opt_carve.py               tries to learn the carve with loose feet (slow; not working yet), writes carve_loose.npy
    python3 opt_slide.py               tries to learn the powerslide with loose feet (not working yet), writes slide_loose.json
    python3 view5.py                   rides everything, prints the table, writes the page
    python3 snake.py                   the small snakeboard model behind the game's (3 minutes)

On the skateboard and speedboard the shoes stand by weight and grip tape. `Rig('skate',strap=True)` straps them on, as they were before; the carve and `slide_k.json` still need that (ROADMAP 1.36).
