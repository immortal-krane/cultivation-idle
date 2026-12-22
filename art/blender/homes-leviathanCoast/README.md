# Land 9: Leviathan Coast (`leviathanCoast`) - its own houses, shops, barn and shed

Leviathan Coast's own houses (land 9): tarred black boards and sea-grey stone under low grey-green slate roofs weighted with
stones against the gales, a pair of whale ribs set as an arch at the better doors, split fish drying on a line and glass
floats hung at the corner.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-leviathanCoast/land.py`. Exports: `art/blender/out/homes-leviathanCoast/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesCoast` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py leviathanCoast` copies the models and their sheet `steamKit_homesCoast.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesCoast"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesCoast` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmCoastHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 3500 / 2460 / 28 | 356 | Open + 1 room |
| `hmCoastHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 2406 / 1250 / 28 | 223 | Open + 1 room |
| `hmCoastHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 1952 / 1016 / 28 | 194 | Open + 1 room |
| `hmCoastHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the left | farmHouseD, cabinB, minerB | 2856 / 2140 / 28 | 301 | Open + 1 room |
| `hmCoastCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 3796 / 2544 / 28 | 378 | Open + 1 room |
| `hmCoastLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the right | resCommonC, wtDustLongHouse | 4198 / 1714 / 28 | 370 | Open + 2 rooms |
| `hmCoastDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 5590 / 3430 / 28 | 534 | Open + 2 rooms |
| `hmCoastTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the left | wtLoftHouse, wtDustTallHouse | 3714 / 1676 / 28 | 337 | Open + 2 rooms |
| `hmCoastHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 6932 / 3656 / 28 | 641 | Open + 2 rooms |
| `hmCoastShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in right of the counter | shopCommonA, wtDustShopLow | 10286 / 1368 / 28 | 622 | Open + 2 rooms |
| `hmCoastShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in left of the counter | shopCommonB, wtDustShopTall | 10996 / 2026 / 28 | 695 | Open + 2 rooms |
| `hmCoastBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 4626 / 1080 / 28 | 352 | scenery |
| `hmCoastShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 1638 / 270 / 258 | 137 | scenery |

41 files, 16.3 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_efe2c0`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_d8cdb2`, `mm_darkTimber`, `mm_darkTimber_2f2b28`, `mm_darkTimber_3d3935`, `mm_darkTimber_4a443e`, `mm_darkTimber_7a5a3e`, `mm_darkTimber_96673a`, `mm_plaster`, `mm_plaster_b39268`, `mm_plaster_cbd1cb`, `mm_redLacquer`, `mm_roofTiles_5b6b66`, `mm_stoneFoundation_6f7876`, `mm_stoneFoundation_7f8886`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8e877a`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land leviathanCoast` (about a minute), then
`sh art/blender/landhomes/sheets.sh leviathanCoast`.
