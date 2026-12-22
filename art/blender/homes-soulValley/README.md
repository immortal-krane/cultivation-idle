# Land 10: Valley of Souls (`soulValley`) - its own houses, shops, barn and shed

The Valley of Wailing Souls' own houses (land 10): ash-grey plaster in black timber under steep violet-slate roofs, a pale
lantern hung either side of every door and yellow paper charms pasted on the door posts, so nothing that wails comes in.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-soulValley/land.py`. Exports: `art/blender/out/homes-soulValley/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesSoul` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py soulValley` copies the models and their sheet `steamKit_homesSoul.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesSoul"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesSoul` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmSoulHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 2100 / 1156 / 28 | 206 | Open + 1 room |
| `hmSoulHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 2292 / 1236 / 28 | 220 | Open + 1 room |
| `hmSoulHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 1822 / 962 / 28 | 179 | Open + 1 room |
| `hmSoulHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 3090 / 2254 / 28 | 323 | Open + 1 room |
| `hmSoulCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 2230 / 1182 / 28 | 214 | Open + 1 room |
| `hmSoulLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the left | resCommonC, wtDustLongHouse | 3732 / 1700 / 28 | 341 | Open + 2 rooms |
| `hmSoulDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 5344 / 3492 / 28 | 528 | Open + 2 rooms |
| `hmSoulTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the right | wtLoftHouse, wtDustTallHouse | 3740 / 1702 / 28 | 346 | Open + 2 rooms |
| `hmSoulHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 6726 / 3962 / 28 | 636 | Open + 2 rooms |
| `hmSoulShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in right of the counter | shopCommonA, wtDustShopLow | 9494 / 1344 / 28 | 554 | Open + 2 rooms |
| `hmSoulShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in left of the counter | shopCommonB, wtDustShopTall | 11866 / 2012 / 28 | 737 | Open + 2 rooms |
| `hmSoulBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 3310 / 1080 / 28 | 243 | scenery |
| `hmSoulShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 1062 / 270 / 258 | 106 | scenery |

41 files, 15.5 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_dfeaf4`, `glow_efe2c0`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_d8cdb2`, `mm_darkTimber`, `mm_darkTimber_2a2528`, `mm_darkTimber_2f2b2d`, `mm_darkTimber_3a3436`, `mm_darkTimber_5d4338`, `mm_darkTimber_8a6238`, `mm_darkTimber_96673a`, `mm_plaster`, `mm_plaster_b39268`, `mm_plaster_bbb8b2`, `mm_redLacquer`, `mm_roofTiles_3f3752`, `mm_stoneFoundation_5f5a62`, `mm_stoneFoundation_706b72`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8e877a`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land soulValley` (about a minute), then
`sh art/blender/landhomes/sheets.sh soulValley`.
