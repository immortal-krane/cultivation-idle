# Fourth wave, 29 December: leftovers at the mines, for World-e3

Seen in Blender only (`lamps-and-floor.jpg`, before and after). **Nothing has been in Unity or seen in the game. No land build is needed for these three.**

1. `python <main>/unity/out/handover/world-overhaul/prep/kit-d2/eleventh/fourth/take.py <your checkout> --write` (3 models, 3 rows of `kit.json`, no sheet; without `--write` it only tells). It stands on the kit as it is at `686c3ecb`.
2. Patches in `docs/world-plan/finish/patches/`, each with its note: `two-mine-lamps` (only keeps the code in step), `hermit-floor` (one line of `FoothillsPlants.cs`: put it in **before** the import) and `mine-board` (`Underground.cs`). The C# is not compiled.
3. Import `cavernHermit`, `cavern_fallenBattlefield`, `cavern_kunlun` and make their three rooms anew.

| Row | What | Look at |
|---|---|---|
| L5387 | The two lamps hung on the very line between the camera and the miner. Each hangs about 2 m aside now, Kunlun's also 0.8 m higher. The Battlefield's cannot go higher: the roof there is 3.3 m. A third one, at the Battlefield's old wall, touched a miner's hat and hangs 0.8 m higher. Every other lamp in both caves was checked and is clear. | `under-fallenBattlefield-mine-4-stand`, `under-kunlun-mine-5-stand`, `under-fallenBattlefield-mine-7-stand` |
| L5393 | The board was blank because the script that letters boards knows gates, halls and shops, but no mines. It says "Foothills Mine" now, the name the game already tells on finding it. No new words. | `under-mine-mouth` |
| L5584 | The blotches are most likely the daylight from the split in the roof, shining back from a wet floor: that floor is dry now, in the same brown. Its edge follows the foot of the rock instead of the corners of the carving. | `under-hermitCave-0-arrive`, and that the hollow's water still looks right |
| L5572 | Not here: the expansion's patch `mine-yard-stones`. That one **does** need a land build: Red Dust, Ember and the Battlefield with World-e3, Kunlun and Frostpeak with their next. | |

Standing places, collision boxes, all other lamps and the order of the materials are the same as before. The hermit's floor has a new material name, `own_caveFloor_dry_57503f`; without the patch it only stays as wet as it was.

The models wait in main's `art/blender/out/fourth-wave` (this PC only, not in git).
