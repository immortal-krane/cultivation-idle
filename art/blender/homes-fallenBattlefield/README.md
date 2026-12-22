# Land 14: Fallen Battlefield (`fallenBattlefield`) - its own houses, shops, barn and shed

The Fallen Battlefield's own houses (land 14): low houses of dark field stone and rust-brown boards mended with whatever the
field gave up, under charred shingle weighted with stones, a deep roof over the door for the rain, old shields and spears
leaning by it and a tattered banner on a pole.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-fallenBattlefield/land.py`. Exports: `art/blender/out/homes-fallenBattlefield/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesField` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py fallenBattlefield` copies the models and their sheet `steamKit_homesField.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesField"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesField` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmFieldHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 2026 / 1126 / 28 | 197 | Open + 1 room |
| `hmFieldHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 2438 / 1246 / 28 | 229 | Open + 1 room |
| `hmFieldHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 1448 / 892 / 28 | 151 | Open + 1 room |
| `hmFieldHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the left | farmHouseD, cabinB, minerB | 1894 / 962 / 28 | 183 | Open + 1 room |
| `hmFieldCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 2454 / 1274 / 28 | 232 | Open + 1 room |
| `hmFieldLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the left | resCommonC, wtDustLongHouse | 4092 / 1722 / 28 | 367 | Open + 2 rooms |
| `hmFieldDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 5364 / 3436 / 28 | 528 | Open + 2 rooms |
| `hmFieldTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the left | wtLoftHouse, wtDustTallHouse | 3912 / 1682 / 28 | 355 | Open + 2 rooms |
| `hmFieldHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 7182 / 3730 / 28 | 659 | Open + 2 rooms |
| `hmFieldShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in left of the counter | shopCommonA, wtDustShopLow | 10588 / 1344 / 28 | 674 | Open + 2 rooms |
| `hmFieldShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in right of the counter | shopCommonB, wtDustShopTall | 9778 / 1992 / 28 | 594 | Open + 2 rooms |
| `hmFieldBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 4830 / 1080 / 28 | 356 | scenery |
| `hmFieldShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 1374 / 270 / 258 | 132 | scenery |

41 files, 15.3 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_efe2c0`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_6e2a24`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_d8cdb2`, `mm_darkTimber`, `mm_darkTimber_3a302a`, `mm_darkTimber_4f3f34`, `mm_darkTimber_604c3e`, `mm_darkTimber_6b4f38`, `mm_darkTimber_8a6238`, `mm_darkTimber_96673a`, `mm_plaster`, `mm_plaster_8c7c68`, `mm_plaster_b39268`, `mm_redLacquer`, `mm_roofTiles_4b4745`, `mm_stoneFoundation_55534f`, `mm_stoneFoundation_615f5c`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8e877a`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land fallenBattlefield` (about a minute), then
`sh art/blender/landhomes/sheets.sh fallenBattlefield`.
