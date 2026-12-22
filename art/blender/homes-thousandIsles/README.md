# Land 12: The Thousand Isles (`thousandIsles`) - its own houses, shops, barn and shed

The Thousand Isles' own houses (land 12): whitewashed and shell-pink coral stone, pale palm thatch on the fishers' houses and
turquoise glazed tile where the pearl trade has paid, turquoise doors, a pale cloth shade over the door, glass floats and jars.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-thousandIsles/land.py`. Exports: `art/blender/out/homes-thousandIsles/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesIsles` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py thousandIsles` copies the models and their sheet `steamKit_homesIsles.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesIsles"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesIsles` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmIslesHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 3808 / 1946 / 16 | 315 | Open + 1 room |
| `hmIslesHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 2464 / 1280 / 16 | 216 | Open + 1 room |
| `hmIslesHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 3106 / 1728 / 16 | 266 | Open + 1 room |
| `hmIslesHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the left | farmHouseD, cabinB, minerB | 2000 / 902 / 28 | 165 | Open + 1 room |
| `hmIslesCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 3360 / 2628 / 28 | 355 | Open + 1 room |
| `hmIslesLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the left | resCommonC, wtDustLongHouse | 5168 / 3316 / 28 | 506 | Open + 2 rooms |
| `hmIslesDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 5180 / 3492 / 28 | 511 | Open + 2 rooms |
| `hmIslesTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the right | wtLoftHouse, wtDustTallHouse | 5276 / 3546 / 28 | 534 | Open + 2 rooms |
| `hmIslesHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 6678 / 3962 / 28 | 636 | Open + 2 rooms |
| `hmIslesShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in right of the counter | shopCommonA, wtDustShopLow | 9416 / 1344 / 28 | 550 | Open + 2 rooms |
| `hmIslesShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in left of the counter | shopCommonB, wtDustShopTall | 11944 / 2002 / 28 | 777 | Open + 2 rooms |
| `hmIslesBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 4968 / 1936 / 16 | 385 | scenery |
| `hmIslesShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 892 / 270 / 258 | 94 | scenery |

41 files, 16.7 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_efe2c0`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_d8cdb2`, `mm_canopyFabric_e9e1cd`, `mm_darkTimber`, `mm_darkTimber_96673a`, `mm_darkTimber_9a7a52`, `mm_darkTimber_a8845a`, `mm_darkTimber_b89c74`, `mm_plaster`, `mm_plaster_b39268`, `mm_plaster_e3bba6`, `mm_plaster_f0e8d8`, `mm_redLacquer`, `mm_roofTiles_2f8a8c`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8e877a`, `mm_stoneFoundation_c9bda6`, `mm_stoneFoundation_d6cab5`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land thousandIsles` (about a minute), then
`sh art/blender/landhomes/sheets.sh thousandIsles`.
