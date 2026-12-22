# Land 11: Myriad Venom Jungle (`venomJungle`) - its own houses, shops, barn and shed

Venom Jungle's own houses (land 11): split-bamboo and woven-mat walls on posts off the wet ground, under tall olive palm
thatch with deep eaves and crossed poles on the ridge, creeper up the corners and herbs and gourds drying along the beam.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-venomJungle/land.py`. Exports: `art/blender/out/homes-venomJungle/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesJungle` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py venomJungle` copies the models and their sheet `steamKit_homesJungle.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesJungle"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesJungle` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmJungleHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 4100 / 2016 / 16 | 335 | Open + 1 room |
| `hmJungleHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 3446 / 1290 / 16 | 262 | Open + 1 room |
| `hmJungleHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 3348 / 1808 / 16 | 285 | Open + 1 room |
| `hmJungleHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 2250 / 986 / 16 | 189 | Open + 1 room |
| `hmJungleCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 4032 / 2208 / 16 | 349 | Open + 1 room |
| `hmJungleLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the left | resCommonC, wtDustLongHouse | 5834 / 2654 / 16 | 462 | Open + 2 rooms |
| `hmJungleDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 5090 / 2730 / 16 | 421 | Open + 2 rooms |
| `hmJungleTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the right | wtLoftHouse, wtDustTallHouse | 4556 / 1706 / 16 | 356 | Open + 2 rooms |
| `hmJungleHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 6136 / 2992 / 16 | 509 | Open + 2 rooms |
| `hmJungleShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in left of the counter | shopCommonA, wtDustShopLow | 10442 / 1378 / 28 | 597 | Open + 2 rooms |
| `hmJungleShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in right of the counter | shopCommonB, wtDustShopTall | 12308 / 2046 / 28 | 780 | Open + 2 rooms |
| `hmJungleBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 5276 / 2016 / 16 | 373 | scenery |
| `hmJungleShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 1126 / 270 / 258 | 109 | scenery |

41 files, 16.1 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_efe2c0`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_d8cdb2`, `mm_darkTimber`, `mm_darkTimber_4a3a24`, `mm_darkTimber_5c4c30`, `mm_darkTimber_8a6238`, `mm_darkTimber_96673a`, `mm_darkTimber_a99b57`, `mm_doorsShutters`, `mm_plaster`, `mm_plaster_8f8050`, `mm_plaster_b39268`, `mm_redLacquer`, `mm_stoneFoundation_5f6152`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8e877a`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land venomJungle` (about a minute), then
`sh art/blender/landhomes/sheets.sh venomJungle`.
