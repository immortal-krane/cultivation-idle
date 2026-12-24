# The Returning Lamp Soul Sect: its building models

Written 2026-12-24. For the sect in [sects.md](sects.md), stage 1, with the limits of [technical.md](technical.md).

**Drawn once, plainly:** [the outsides](lampsect-outside.jpg) and [the rooms](lampsect-rooms.jpg), in flat colour with stand-ins for the shared materials. The owner said on 2026-12-24 to keep this look. Not in the kit or in Unity yet. Sizes, weights and ways in are checked.

The code is `art/blender/steamkit/lampsect.py` (buildings, lamps) and `art/blender/steamkit/lamprooms.py` (rooms).

## The pieces

Sizes are width x depth x height above the ground, in metres. Triangles near, middle and far. Points: what the near model holds as a file. The limits are 60,000 triangles a building and 65,535 points a mesh; all are under both.

| Piece | Size | Near | Middle | Far | Points, near |
| --- | --- | --- | --- | --- | --- |
| `lampNameHall` | 30.3 x 30.0 x 20.2 | 17,526 | 9,398 | 532 | 24,716 |
| `lampGalleryA` | 28.0 x 8.2 x 6.3 | 16,847 | 3,368 | 426 | 28,708 |
| `lampGalleryB` | 28.0 x 8.2 x 6.3 | 16,804 | 3,368 | 426 | 28,739 |
| `lampGate` | 27.3 x 5.3 x 9.5 | 15,873 | 7,704 | 672 | 23,964 |
| `mournersInn` | 25.2 x 16.9 x 10.4 | 11,350 | 6,494 | 160 | 15,558 |
| `needleHouse` | 13.0 x 13.8 x 10.0 | 8,800 | 5,024 | 230 | 13,749 |
| `lampChainHead` | 5.2 x 2.2 x 2.6 | 526 | 286 | 94 | 632 |
| `incenseHouse` | 17.6 x 13.7 x 8.2 | 7,048 | 4,912 | 112 | 9,854 |
| `orchidShade` | 16.4 x 7.0 x 4.5 | 11,272 | 1,632 | 506 | 22,072 |
| `lampChainA` | 24.2 x 2.5 x 1.2 | 4,332 | 928 | 220 | 8,476 |
| `lampChainB` | 38.2 x 2.5 x 2.7 | 6,776 | 1,520 | 364 | 13,232 |

- **Hall of Names.** Two storeys on a terrace, and on the ridge an open cage round the lamp that never goes out. Four name steles in front.
- **Lamp galleries.** A roof over a wall of 270 lamps, open in front. In A one lamp burns with no name under it (a secret in the plan); B has none.
- **Gate.** The middle way is 6.3 m wide and 4.5 m high under its lamps, the two side ways 2.1 by 3.7 m. A wall of lamps each side.
- **Chain bridges.** Two samples. The real ones are drawn once the needles are measured, as Azure's are. `lampChainHead` is where the chains are made fast.
- **Needle house.** The collar goes 7 m down round the rock. It needs a flat top of about 13 by 14 m. No needle was measured for it.
- **The Lamp Well is not drawn.** The plan says to ask first.

### Lamps and small things

Lit and unlit have the same shape and the same foot, so one can take the other's place. An unlit niche lamp lacks only its flame. All are glowing paper, not real lights.

| Piece | Size | Triangles | Points |
| --- | --- | --- | --- |
| `lampRoadLit` | 0.72 x 0.72 x 2.78 | 106 | 212 |
| `lampRoadUnlit` | 0.72 x 0.72 x 2.78 | 106 | 212 |
| `lampHungLit` | 0.40 x 0.38 x 0.68 | 164 | 181 |
| `lampHungUnlit` | 0.40 x 0.38 x 0.68 | 164 | 181 |
| `lampNicheLit` | 0.25 x 0.24 x 0.30 | 67 | 120 |
| `lampNicheUnlit` | 0.25 x 0.24 x 0.15 | 50 | 111 |
| `lampHandLit` | 0.26 x 0.25 x 0.57 | 176 | 205 |
| `lampHandUnlit` | 0.26 x 0.25 x 0.57 | 176 | 205 |
| `lampFloatLit` | 0.44 x 0.42 x 0.26 | 68 | 69 |
| `lampFloatUnlit` | 0.44 x 0.42 x 0.26 | 68 | 69 |
| `lampStele` | 1.22 x 0.67 x 2.40 | 42 | 84 |
| `lampIncenseRack` | 2.10 x 0.64 x 1.50 | 496 | 1016 |

## The rooms

| Room | What it is | Triangles | Points |
| --- | --- | --- | --- |
| `lampNameHallRoom0` | the names: stele, oil bowl, lamp walls, registrar, rolls | 20,411 | 34,588 |
| `lampNameHallRoom1` | over it: copyists, old rolls, the lamp's foot | 9,367 | 16,225 |
| `mournersInnRoom0` | common room, cold lamps, kitchen | 16,986 | 21,312 |
| `mournersInnRoom1` | five guest rooms and a hallway | 8,045 | 14,900 |
| `needleHouseRoom0` | where the elder receives | 4,327 | 7,144 |
| `needleHouseRoom1` | the bedroom over it | 2,716 | 4,679 |
| `incenseHouseRoom0` | grinding, rolling, drying, the furnace | 8,280 | 14,002 |

The whole Hall of Names with both rooms is 47,706 triangles. The gallery, the gate and the shade house are open: one walks through them and they need no room.

**Doors.** All four are 1.9 x 2.5 m; the kit's own double door is 1.8 x 2.5.

**Reached.** The kit's paper walk (`prep/insides/walk.py`) was run from the ground outside on all four houses. Every room, both upper floors and every place for a person were reached. The needle house was walked on flat ground; in the world one comes by the bridge.

**Checked beside it.** Nothing drawn stands across a way. Four notes are left, all from the kit's shared stairs: two about 2.0 m of headroom under the hall's stair (a body is 1.94 m), two about the sloping sides of the front steps, as on every terrace.

### What one can use

Each has a lasting name, a verb, where it is, where one stands and which way one looks, as `technical.md` asks ("Thing in a room"). One can stand at every one of them.

| Where | Things |
| --- | --- |
| Hall of Names, below | `steleOfNames` read, `lampBowl` light, `incenseBurner` offer, `mat0` to `mat3` sit, `lampNiche0` to `lampNiche3` light, `registrarDesk` ask, `nameRolls0` to `nameRolls2` read, `rollTable` search |
| Hall of Names, above | `copyDesk0` to `copyDesk2` work, `oldRolls` read, `firstLamps` look |
| Mourners' inn, below | `innCounter` rest, `teaTable` sit, `coldLampShelf` take, `houseAltar` offer, `innBench` sit, `innStove` cook |
| Mourners' inn, above | `guestLamps` light, `guestBed0` to `guestBed4` sleep |
| Needle house | `elderDesk` ask, `elderShelf` read, `elderTea` sit, `elderLamps` light, `elderBed` sleep, `quietMat` sit, `elderChest` store |
| Incense house | `incenseFurnace` work, `rollingTable` work, `herbQuern` grind, `dryingRack` take, `herbDrawers` search, `incenseBook` read |
| Outside | hall: `nameStele0` to `nameStele3` read. Gallery: `lampNiche` light, `namelessLamp` look (A only), `mat0`, `mat1` sit. Gate: `gateStele` read, `lampNiche` light. Inn: `coldLamps` take, `bench0`, `bench1` sit. Shade house: `orchidBed0` to `orchidBed3` gather, `rainTub` water, `pottingBench` work |

The marks on the steles are strokes, not words. No name, text or board was written: the owner reads the lore first.

## What it takes to put them in

None of this was done. In this order, after the owner has seen pictures:

| File | Line |
| --- | --- |
| `art/blender/steamkit/build.py`, after the other `SETS[...]` lines | `SETS['lampsect'] = ()  # the Returning Lamp Soul Sect (lampsect.py)` |
| new `steamkit/in_lampNameHall.py` | `from lamprooms import HALL as HOUSE` |
| new `steamkit/in_mournersInn.py` | `from lamprooms import INN as HOUSE` |
| new `steamkit/in_needleHouse.py` | `from lamprooms import NEEDLE as HOUSE` |
| new `steamkit/in_incenseHouse.py` | `from lamprooms import INCENSE as HOUSE` |
| `steamkit/rooms.py`, the return of `inside` | add `'things': getattr(r, 'things', [])` beside `'use': use` |

Then `build.py -- --set lampsect` for the buildings, and one build without `--set` for the rooms, which wear the shared kit's colours. Until the four `in_` files exist no other build picks the rooms up. Unity does not read `things` yet.

**Colours.** One sheet of the sect's own, `steamKit_lampsect`, 40 colours: the valley houses' ash, black, plum and violet slate, the valley's stone, one warm glow. The rooms use only colours the shared sheet has. The sheet itself was not laid out: that is a step of the real build.

**`art/models/steam/kit/`** then gets `<name>.glb` for each name below, `steamKit_lampsect.png` and `sets/lampsect.json`. **`art/blender/out/`** gets only the build's own previews; no line is needed there.

**`kit.json`** is written by the build. It gets one line in `sheets`, `{"name": "steamKit_lampsect", "file": "steamKit_lampsect.png", "size": <set by the build>}`, and these in `variants` (the build adds sockets, materials and bytes):

```json
{"name": "lampNameHall", "kit": "land", "w": 30.0, "d": 26.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 17526, "LOD1": 9398, "LOD2": 532}, "sheet": "steamKit_lampsect"},
{"name": "lampGalleryA", "kit": "land", "w": 27.0, "d": 6.4, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 16847, "LOD1": 3368, "LOD2": 426}, "sheet": "steamKit_lampsect"},
{"name": "lampGalleryB", "kit": "land", "w": 27.0, "d": 6.4, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 16804, "LOD1": 3368, "LOD2": 426}, "sheet": "steamKit_lampsect"},
{"name": "lampGate", "kit": "land", "w": 25.0, "d": 4.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 15873, "LOD1": 7704, "LOD2": 672}, "sheet": "steamKit_lampsect"},
{"name": "mournersInn", "kit": "land", "w": 24.0, "d": 15.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 11350, "LOD1": 6494, "LOD2": 160}, "sheet": "steamKit_lampsect"},
{"name": "needleHouse", "kit": "land", "w": 13.0, "d": 13.6, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 8800, "LOD1": 5024, "LOD2": 230}, "sheet": "steamKit_lampsect"},
{"name": "lampChainHead", "kit": "land", "w": 5.2, "d": 2.2, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 526, "LOD1": 286, "LOD2": 94}, "sheet": "steamKit_lampsect"},
{"name": "incenseHouse", "kit": "land", "w": 17.0, "d": 12.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 7048, "LOD1": 4912, "LOD2": 112}, "sheet": "steamKit_lampsect"},
{"name": "orchidShade", "kit": "land", "w": 16.0, "d": 7.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 11272, "LOD1": 1632, "LOD2": 506}, "sheet": "steamKit_lampsect"},
{"name": "lampChainA", "kit": "land", "w": 24.0, "d": 2.4, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 4332, "LOD1": 928, "LOD2": 220}, "sheet": "steamKit_lampsect"},
{"name": "lampChainB", "kit": "land", "w": 38.0, "d": 2.4, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 6776, "LOD1": 1520, "LOD2": 364}, "sheet": "steamKit_lampsect"},
{"name": "lampNameHallOpen", "kit": "land", "w": 30.0, "d": 26.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 17928, "LOD1": 9800, "LOD2": 532}, "sheet": "steamKit_lampsect"},
{"name": "mournersInnOpen", "kit": "land", "w": 24.0, "d": 15.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 11416, "LOD1": 6560, "LOD2": 160}, "sheet": "steamKit_lampsect"},
{"name": "needleHouseOpen", "kit": "land", "w": 13.0, "d": 13.6, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 8926, "LOD1": 5150, "LOD2": 230}, "sheet": "steamKit_lampsect"},
{"name": "incenseHouseOpen", "kit": "land", "w": 17.0, "d": 12.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 7088, "LOD1": 4952, "LOD2": 112}, "sheet": "steamKit_lampsect"},
{"name": "lampRoadLit", "kit": "prop", "w": 0.8, "d": 0.8, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 106}, "sheet": "steamKit_lampsect"},
{"name": "lampRoadUnlit", "kit": "prop", "w": 0.8, "d": 0.8, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 106}, "sheet": "steamKit_lampsect"},
{"name": "lampHungLit", "kit": "prop", "w": 0.4, "d": 0.4, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 164}, "sheet": "steamKit_lampsect"},
{"name": "lampHungUnlit", "kit": "prop", "w": 0.4, "d": 0.4, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 164}, "sheet": "steamKit_lampsect"},
{"name": "lampNicheLit", "kit": "prop", "w": 0.3, "d": 0.3, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 67}, "sheet": "steamKit_lampsect"},
{"name": "lampNicheUnlit", "kit": "prop", "w": 0.3, "d": 0.3, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 50}, "sheet": "steamKit_lampsect"},
{"name": "lampHandLit", "kit": "prop", "w": 0.3, "d": 0.3, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 176}, "sheet": "steamKit_lampsect"},
{"name": "lampHandUnlit", "kit": "prop", "w": 0.3, "d": 0.3, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 176}, "sheet": "steamKit_lampsect"},
{"name": "lampFloatLit", "kit": "prop", "w": 0.45, "d": 0.45, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 68}, "sheet": "steamKit_lampsect"},
{"name": "lampFloatUnlit", "kit": "prop", "w": 0.45, "d": 0.45, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 68}, "sheet": "steamKit_lampsect"},
{"name": "lampStele", "kit": "prop", "w": 1.3, "d": 0.8, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 42}, "sheet": "steamKit_lampsect"},
{"name": "lampIncenseRack", "kit": "prop", "w": 2.2, "d": 0.8, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 496}, "sheet": "steamKit_lampsect"},
{"name": "lampNameHallRoom0", "kit": "room", "w": 30.0, "d": 26.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 20411}},
{"name": "lampNameHallRoom1", "kit": "room", "w": 30.0, "d": 26.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 9367}},
{"name": "mournersInnRoom0", "kit": "room", "w": 24.0, "d": 15.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 16986}},
{"name": "mournersInnRoom1", "kit": "room", "w": 24.0, "d": 15.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 8045}},
{"name": "needleHouseRoom0", "kit": "room", "w": 13.0, "d": 13.6, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 4327}},
{"name": "needleHouseRoom1", "kit": "room", "w": 13.0, "d": 13.6, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 2716}},
{"name": "incenseHouseRoom0", "kit": "room", "w": 17.0, "d": 12.0, "storeys": 1, "wealth": 0, "triangles": {"LOD0": 8280}}
```

## What today's kit already covers

Not made again. The sects.md count for stage 1 is 57 buildings; seven of them are new here (gate, inn, hall, four galleries).

| Needed | Use |
| --- | --- |
| 18 dormitories | `sectDorm` |
| Refectory, mission hall, lecture hall, outer treasury, copyists' hall | `sectHall`, by its room |
| Infirmary, drill hall, discipline office, guest hall, registry | `sectHallSide`, by its room |
| 2 kitchens, bath, washhouse | `hmSoulHall`, `hmSoulLongHouse`; no room of theirs has a bath |
| Porters' houses | `hmSoulCottage`, `hmSoulHouseA`, `B`, `D`, `F` |
| Tea house, lamp-oil shop | `hmSoulShopTall`, `hmSoulShopLow` |
| Stable, stores | `hmSoulBarn`, `hmSoulShed`, `countryStore` |
| 2 gatehouses | `hmSoulTallHouse`, or `compoundGate` where a wall has a way through |
| Shrine, 2 side shrines | `soulPavilion`, `sectPavilion` |
| Bell house | `wardBellTower` or `bellTemple` |
| Well house | `wardWell` |
| The old stele, ruins | `weepingStele`, `ruinHall`, `ruinHut` |

Still to make, later stages: ward tower, mirror hall.

## For the owner

1. **Look at pictures first.** The hall's lamp from far off matters most.
2. **Azure's halls are red and grey.** `sectDorm`, `sectHall` and `sectHallSide` would stand red-lacquered among black and violet. Same shapes in this sect's colours is a small job. Without it the outer court will look like Azure's.
