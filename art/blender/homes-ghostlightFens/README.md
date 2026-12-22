# Land 13: Ghostlight Fens (`ghostlightFens`) - its own houses, shops, barn and shed

Ghostlight Fens' own houses (land 13): pale clay daub between black tarred posts, on stilts over the wet, under grey-green
reed thatch gone soft with damp, a corpse-pale green lantern either side of each door and white paper charms on the posts.

Made ahead of the land's session by `art/blender/landhomes/build_land.py` (Blender, by code). **Not in the kit, not in Unity, not
placed anywhere.** Sources: `art/blender/homes-ghostlightFens/land.py`. Exports: `art/blender/out/homes-ghostlightFens/`. Pictures:
`sheet-front.jpg` (every model from the front), `sheet-back.jpg` (from the back, two far models, one walk-in house).

## To use them

First apply `unity/out/handover/world-overhaul/prep/shared-homes.patch`: it adds `homesFens` to the kit's sets and teaches Unity the names.
Then `python art/blender/landhomes/install.py ghostlightFens` copies the models and their sheet `steamKit_homesFens.png` into `art/models/steam/kit`
and joins the set into `kit.json`. A town or the farms take it by `"style": "homesFens"` in the land's plan
(`unity/out/handover/world-overhaul/prep/shared-homes.md`). Each model stands on the plot of the house named under "stands in for".

## The models

Every model: origin at the middle of its footprint on the ground, front and door facing -Y (Blender; the kit's own way), width
along X. Each `.glb` holds `<name>_LOD0`, `_LOD1`, `_LOD2` and `COL_*` boxes, wears sheet material `steamKit_homesFens` and, near by,
the kit's `mm_` materials by name. Houses and shops also have `<name>Open.glb` (a real doorway) and `<name>Room<i>.glb`, as
Unity asks of every house (`FoothillsKits.cs`: "one can go into every house").

| model | kit | w x d (m) | storeys | door | stands in for | triangles LOD0 / 1 / 2 | KB | inside |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hmFensHouseA` | res | 8.4 x 5.6 | 1 | front (-Y), middle | farmHouseA, cabinA, minerA | 3582 / 1926 / 16 | 320 | Open + 1 room |
| `hmFensHouseB` | res | 10.4 x 6.0 | 1 | front (-Y), middle | farmHouseB, cabinC, minerC | 3040 / 1300 / 16 | 262 | Open + 1 room |
| `hmFensHouseD` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 2152 / 956 / 16 | 191 | Open + 1 room |
| `hmFensHouseF` | res | 6.4 x 5.0 | 1 | front (-Y), 1.60 m to the right | farmHouseD, cabinB, minerB | 3244 / 1748 / 16 | 290 | Open + 1 room |
| `hmFensCottage` | res | 9.4 x 5.8 | 1 | front (-Y), middle | farmHouseE | 3892 / 2140 / 16 | 350 | Open + 1 room |
| `hmFensLongHouse` | res | 12.0 x 6.5 | 1 | front (-Y), 1.50 m to the left | resCommonC, wtDustLongHouse | 4960 / 2556 / 16 | 432 | Open + 2 rooms |
| `hmFensDeepHouse` | res | 8.4 x 9.0 | 1 | front (-Y), middle | resCommonF, wtDustDeepHouse | 4764 / 2692 / 16 | 422 | Open + 2 rooms |
| `hmFensTallHouse` | res | 6.5 x 8.2 | 2 | front (-Y), 1.62 m to the right | wtLoftHouse, wtDustTallHouse | 3964 / 1746 / 16 | 356 | Open + 2 rooms |
| `hmFensHall` | res | 16.0 x 8.0 | 1 | front (-Y), middle | resRichC, wtDustHall | 5596 / 2944 / 16 | 488 | Open + 2 rooms |
| `hmFensShopLow` | shop | 6.0 x 11.0 | 1 | open front (-Y), way in right of the counter | shopCommonA, wtDustShopLow | 9614 / 1378 / 28 | 574 | Open + 2 rooms |
| `hmFensShopTall` | shop | 6.5 x 12.0 | 2 | open front (-Y), way in right of the counter | shopCommonB, wtDustShopTall | 11058 / 2056 / 28 | 698 | Open + 2 rooms |
| `hmFensBarn` | land | 9.0 x 6.2 | 1 | open front (-Y) | countryBarn | 5336 / 1936 / 16 | 417 | scenery |
| `hmFensShed` | land | 4.6 x 3.0 | 1 | open front (-Y) | countryShed | 3058 / 270 / 258 | 221 | scenery |

41 files, 15.9 MB, sheet 2048 px. Near materials asked of Unity by name: `glow_bfe8b0`, `glow_efe2c0`, `mm_canopyFabric_3f5873`, `mm_canopyFabric_4f6470`, `mm_canopyFabric_5d6b4a`, `mm_canopyFabric_5d6b55`, `mm_canopyFabric_5f6e7a`, `mm_canopyFabric_7a3b34`, `mm_canopyFabric_7a4f5a`, `mm_canopyFabric_8f6a4a`, `mm_canopyFabric_a8864a`, `mm_canopyFabric_c2b28a`, `mm_canopyFabric_d8cdb2`, `mm_darkTimber`, `mm_darkTimber_2c2a26`, `mm_darkTimber_35332f`, `mm_darkTimber_5e4a36`, `mm_darkTimber_8a6238`, `mm_darkTimber_96673a`, `mm_plaster`, `mm_plaster_9c967c`, `mm_plaster_b39268`, `mm_plaster_c3c3ac`, `mm_redLacquer`, `mm_stoneFoundation_63665c`, `mm_stoneFoundation_8a6a58`, `mm_stoneFoundation_8e877a`
(tinted copies are made from the name, `FoothillsKits.cs` `KitMaterial`).

## To build again

`blender --background --factory-startup --python art/blender/landhomes/build_land.py -- --land ghostlightFens` (about a minute), then
`sh art/blender/landhomes/sheets.sh ghostlightFens`.
