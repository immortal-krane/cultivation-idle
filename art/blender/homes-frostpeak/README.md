# Land 6: Frostpeak Range (`frostpeak`) - its own houses, shops, barn and shed

Frostpeak Range's own houses (land 6): dark squared logs and grey fieldstone under steep roofs with the snow lying on them,
a stone chimney through each, firewood stacked at the back and snow banked against the walls. Hunters and miners live here.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-frostpeak/land.py`. Exports: `art/blender/out/homes-frostpeak/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesFrost` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py frostpeak` copies the models and their sheet `steamKit_homesFrost.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesFrost"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesFrost` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmFrostHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 3314 / 1230 / 16 | 279 | Open + 1 room |
| `hmFrostHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 3298 / 1270 / 16 | 279 | Open + 1 room |
| `hmFrostHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the left | farmHouseD, cabinB, minerB | 2670 / 946 / 16 | 227 | Open + 1 room |
| `hmFrostHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the left | farmHouseD, cabinB, minerB | 3584 / 1644 / 16 | 310 | Open + 1 room |
| `hmFrostCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 4194 / 2006 / 16 | 364 | Open + 1 room |
| `hmFrostLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the right | resCommonC, wtDustLongHouse | 4024 / 1724 / 16 | 350 | Open + 2 rooms |
| `hmFrostDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 5516 / 2652 / 16 | 471 | Open + 2 rooms |
| `hmFrostTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the right | wtLoftHouse, wtDustTallHouse | 4230 / 1696 / 16 | 373 | Open + 2 rooms |
| `hmFrostHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 6268 / 2984 / 16 | 539 | Open + 2 rooms |
| `hmFrostShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in left of the counter | shopCommonA, wtDustShopLow | 9094 / 1388 / 28 | 562 | Open + 2 rooms |
| `hmFrostShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in left of the counter | shopCommonB, wtDustShopTall | 12972 / 2036 / 28 | 796 | Open + 2 rooms |
| `hmFrostBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 3246 / 1100 / 16 | 249 | scenery |
| `hmFrostShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 2482 / 270 / 258 | 195 | scenery |

41 files, 16.0 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_efe2c0`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_d8cdb2`, `mm_darkTimber`, `mm_darkTimber_46352a`, `mm_darkTimber_5b4636`, `mm_darkTimber_6a5038`, `mm_darkTimber_8a6238`, `mm_darkTimber_96673a`, `mm_doorsShutters`, `mm_plaster`, `mm_plaster_b39268`, `mm_plaster_cfd0c8`, `mm_redLacquer`, `mm_stoneFoundation_77797c`, `mm_stoneFoundation_7b7f85`, `mm_stoneFoundation_868a8f`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8e877a`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land frostpeak` (about a minute), then
`sh art/blender/landhomes/sheets.sh frostpeak`.
