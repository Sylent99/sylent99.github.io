# Physics workshop

A jointed skater simulated in MuJoCo, outside the game. Nothing here is loaded by the site. Notes: docs/ROADMAP.md, 1.12.

    pip install mujoco cma scipy
    python3 iceenv.py                  practice on ice skates (about 5 minutes)
    python3 more.py stride 280 2       more practice, from a standstill and faster starts (or: swizzle 280 1)
    python3 view.py                    records the rides and writes skater.html, to watch in a browser
    python3 env.py                     the caster board: can the skater stand on it (train.py is its practice, not finished)

`ice2_stride.npy` and `ice2_swizzle.npy` are what it has learned so far.
