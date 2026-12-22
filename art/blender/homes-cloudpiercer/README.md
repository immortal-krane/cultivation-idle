# Land 15: Cloudpiercer (`cloudpiercer`) - its own houses, shops, barn and shed

Cloudpiercer's own houses (land 15): white plaster and pale cedar on pale granite, under slate-blue glazed tile whose corners
sweep up hard, a gilt ball at each end of the ridge, cream lanterns at the doors and a long white banner on a pole.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-cloudpiercer/land.py`. Exports: `art/blender/out/homes-cloudpiercer/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesCloud` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py cloudpiercer` copies the models and their sheet `steamKit_homesCloud.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesCloud"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesCloud` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmCloudHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 3338 / 2574 / 28 | 356 | Open + 1 room |
| `hmCloudHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 3728 / 2900 / 28 | 395 | Open + 1 room |
| `hmCloudHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 1680 / 952 / 28 | 169 | Open + 1 room |
| `hmCloudHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 2934 / 2278 / 28 | 313 | Open + 1 room |
| `hmCloudCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 3682 / 2734 / 28 | 383 | Open + 1 room |
| `hmCloudLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the right | resCommonC, wtDustLongHouse | 5276 / 3392 / 28 | 517 | Open + 2 rooms |
| `hmCloudDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 5338 / 3502 / 28 | 529 | Open + 2 rooms |
| `hmCloudTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the right | wtLoftHouse, wtDustTallHouse | 5558 / 3536 / 28 | 552 | Open + 2 rooms |
| `hmCloudHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 6570 / 3942 / 28 | 627 | Open + 2 rooms |
| `hmCloudShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in left of the counter | shopCommonA, wtDustShopLow | 9690 / 1440 / 28 | 600 | Open + 2 rooms |
| `hmCloudShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in left of the counter | shopCommonB, wtDustShopTall | 11094 / 2108 / 28 | 704 | Open + 2 rooms |
| `hmCloudBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 3526 / 2592 / 28 | 352 | scenery |
| `hmCloudShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 1062 / 270 / 258 | 106 | scenery |

41 files, 17.3 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_efe2c0`, `glow_f2e6c4`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_d8cdb2`, `mm_canopyFabric_eeeae0`, `mm_darkTimber`, `mm_darkTimber_8a5a3a`, `mm_darkTimber_8a6238`, `mm_darkTimber_96673a`, `mm_darkTimber_b28c5c`, `mm_doorsShutters`, `mm_plaster`, `mm_plaster_b39268`, `mm_plaster_f1efe8`, `mm_redLacquer`, `mm_roofTiles_5b7590`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8e877a`, `mm_stoneFoundation_b5b3ac`, `mm_stoneFoundation_c9c7c0`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land cloudpiercer` (about a minute), then
`sh art/blender/landhomes/sheets.sh cloudpiercer`.
