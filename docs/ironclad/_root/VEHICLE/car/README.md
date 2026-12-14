# VEHICLE / car

Four-wheeled vehicles. They share one physics engine (`car.rs`) and differ only in their `CarSpec`.

| Folder | What | Status |
|---|---|---|
| `charger/` | '69 muscle car, rear-wheel drive, 3-speed. The one car we build on. | tuned against the reference |
| `racer/` | Ironclad's own small car. Runs the Charger's laws with its own size. | placeholder |
| `challenger/` | A second muscle car, 4-speed, heavier, lower top speed. | placeholder, by feel |

Add a car: copy `../_TEMPLATE/`, add a `CarSpec` in `car.rs`, add it to `VEHICLES` in
`VEHICLE/tools/snapshot_tuning.py`, run the script.
