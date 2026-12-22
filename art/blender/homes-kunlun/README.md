# Land 7: Kunlun (`kunlun`) - its own houses, shops, barn and shed

Kunlun Range's own houses (land 7): thick whitewashed stone under flat roofs, a dark red band round every roof's edge, lines of
small flags from a corner pole, a ram's horns over the door and a heap of flat stones beside it. Miners and herders live here.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-kunlun/land.py`. Exports: `art/blender/out/homes-kunlun/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesKunlun` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py kunlun` copies the models and their sheet `steamKit_homesKunlun.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesKunlun"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesKunlun` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmKunlunHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 1508 / 434 / 20 | 134 | Open + 1 room |
| `hmKunlunHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 1396 / 394 / 20 | 124 | Open + 1 room |
| `hmKunlunHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the left | farmHouseD, cabinB, minerB | 934 / 324 / 20 | 88 | Open + 1 room |
| `hmKunlunHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the left | farmHouseD, cabinB, minerB | 1124 / 394 / 20 | 106 | Open + 1 room |
| `hmKunlunCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 1340 / 404 / 20 | 121 | Open + 1 room |
| `hmKunlunLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the right | resCommonC, wtDustLongHouse | 2546 / 864 / 20 | 223 | Open + 2 rooms |
| `hmKunlunDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 2128 / 794 / 20 | 189 | Open + 2 rooms |
| `hmKunlunTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the right | wtLoftHouse, wtDustTallHouse | 3102 / 1134 / 20 | 277 | Open + 2 rooms |
| `hmKunlunHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 3536 / 1196 / 20 | 293 | Open + 2 rooms |
| `hmKunlunShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in right of the counter | shopCommonA, wtDustShopLow | 8370 / 798 / 20 | 505 | Open + 2 rooms |
| `hmKunlunShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in right of the counter | shopCommonB, wtDustShopTall | 9394 / 1444 / 20 | 574 | Open + 2 rooms |
| `hmKunlunBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 1362 / 314 / 10 | 109 | scenery |
| `hmKunlunShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 451 / 134 / 122 | 57 | scenery |

41 files, 11.8 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_efe2c0`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_d8cdb2`, `mm_darkTimber`, `mm_darkTimber_3b2b24`, `mm_darkTimber_5a4636`, `mm_darkTimber_96673a`, `mm_doorsShutters`, `mm_plaster`, `mm_plaster_b39268`, `mm_plaster_b88c58`, `mm_plaster_dedad0`, `mm_redLacquer`, `mm_roofTiles_4d5258`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8e877a`, `mm_stoneFoundation_8f897c`, `mm_stoneFoundation_a59f92`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land kunlun` (about a minute), then
`sh art/blender/landhomes/sheets.sh kunlun`.
