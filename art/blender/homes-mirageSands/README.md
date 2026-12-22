# Land 8: Mirage Sands (`mirageSands`) - its own houses, shops, barn and shed

Mirage Sands' own houses (land 8): sand-coloured mud brick and whitewash under flat roofs, a plastered dome over the better
rooms, doors painted blue against the glare, a cloth shade on poles over the door and water jars standing in it.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-mirageSands/land.py`. Exports: `art/blender/out/homes-mirageSands/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesMirage` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py mirageSands` copies the models and their sheet `steamKit_homesMirage.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesMirage"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesMirage` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmMirageHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 1478 / 336 / 20 | 115 | Open + 1 room |
| `hmMirageHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 1718 / 430 / 20 | 134 | Open + 1 room |
| `hmMirageHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 1382 / 316 / 20 | 106 | Open + 1 room |
| `hmMirageHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the left | farmHouseD, cabinB, minerB | 966 / 326 / 20 | 96 | Open + 1 room |
| `hmMirageCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 1736 / 440 / 20 | 137 | Open + 1 room |
| `hmMirageLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the right | resCommonC, wtDustLongHouse | 2448 / 806 / 20 | 201 | Open + 2 rooms |
| `hmMirageDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 2342 / 850 / 20 | 196 | Open + 2 rooms |
| `hmMirageTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the left | wtLoftHouse, wtDustTallHouse | 2902 / 1046 / 20 | 246 | Open + 2 rooms |
| `hmMirageHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 3528 / 1272 / 20 | 287 | Open + 2 rooms |
| `hmMirageShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in left of the counter | shopCommonA, wtDustShopLow | 7792 / 720 / 20 | 428 | Open + 2 rooms |
| `hmMirageShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in right of the counter | shopCommonB, wtDustShopTall | 11790 / 1386 / 20 | 706 | Open + 2 rooms |
| `hmMirageBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 2860 / 266 / 10 | 155 | scenery |
| `hmMirageShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 914 / 122 / 110 | 70 | scenery |

41 files, 11.9 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_efe2c0`, `mm_canopyFabric_2f6f88`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_b0452f`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_c9a13c`, `mm_canopyFabric_d8cdb2`, `mm_darkTimber`, `mm_darkTimber_7c5c3c`, `mm_darkTimber_8a6a44`, `mm_darkTimber_96673a`, `mm_doorsShutters`, `mm_plaster`, `mm_plaster_b39268`, `mm_plaster_c99c78`, `mm_plaster_d3ba86`, `mm_plaster_e6dcc2`, `mm_plaster_ece3cb`, `mm_redLacquer`, `mm_roofTiles_2f6f88`, `mm_roofTiles_b0452f`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8e877a`, `mm_stoneFoundation_b9a47c`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land mirageSands` (about a minute), then
`sh art/blender/landhomes/sheets.sh mirageSands`.
