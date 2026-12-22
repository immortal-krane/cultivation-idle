# Land 16: Southern Wilds (`southernWilds`) - its own houses, shops, barn and shed

The Southern Wilds' own houses (land 16): amber clay daub and reed-mat walls between dark posts, under tall weathered-gold grass
thatch with a thick red cord bound along the ridge, knotted red cord along the front beam and a hide stretched on a frame
at the side of the house. Hunters and amber diggers live here.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-southernWilds/land.py`. Exports: `art/blender/out/homes-southernWilds/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesWilds` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py southernWilds` copies the models and their sheet `steamKit_homesWilds.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesWilds"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesWilds` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmWildsHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 2212 / 1120 / 16 | 203 | Open + 1 room |
| `hmWildsHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 2298 / 1250 / 16 | 212 | Open + 1 room |
| `hmWildsHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 1848 / 956 / 16 | 173 | Open + 1 room |
| `hmWildsHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the left | farmHouseD, cabinB, minerB | 3124 / 1680 / 16 | 268 | Open + 1 room |
| `hmWildsCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 2492 / 1236 / 16 | 225 | Open + 1 room |
| `hmWildsLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the left | resCommonC, wtDustLongHouse | 4132 / 1724 / 16 | 340 | Open + 2 rooms |
| `hmWildsDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 4276 / 2620 / 16 | 389 | Open + 2 rooms |
| `hmWildsTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the left | wtLoftHouse, wtDustTallHouse | 3508 / 1718 / 16 | 325 | Open + 2 rooms |
| `hmWildsHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 5574 / 2990 / 16 | 492 | Open + 2 rooms |
| `hmWildsShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in left of the counter | shopCommonA, wtDustShopLow | 9418 / 1338 / 28 | 545 | Open + 2 rooms |
| `hmWildsShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in right of the counter | shopCommonB, wtDustShopTall | 13534 / 2068 / 28 | 885 | Open + 2 rooms |
| `hmWildsBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 2878 / 1104 / 16 | 223 | scenery |
| `hmWildsShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 1126 / 270 / 258 | 109 | scenery |

41 files, 15.0 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_efe2c0`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_d8cdb2`, `mm_darkTimber`, `mm_darkTimber_4a2f22`, `mm_darkTimber_6a4a32`, `mm_darkTimber_8a6238`, `mm_darkTimber_96673a`, `mm_darkTimber_9d8752`, `mm_doorsShutters`, `mm_plaster`, `mm_plaster_8a5a3a`, `mm_plaster_b39268`, `mm_plaster_c99b4c`, `mm_redLacquer`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8a7a62`, `mm_stoneFoundation_8e877a`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land southernWilds` (about a minute), then
`sh art/blender/landhomes/sheets.sh southernWilds`.
