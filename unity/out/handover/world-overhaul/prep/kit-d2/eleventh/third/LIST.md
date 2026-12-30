# Third wave, 29 December: for World-e3

All seen in Blender, in the pictures beside this list. **Nothing has been in Unity or seen in the game.**

1. `python <main>/unity/out/handover/world-overhaul/prep/kit-d2/eleventh/third/take.py <your checkout> --write` (5 models and one sheet, 5 rows of `kit.json`; without `--write` it only tells). Import only, no room and no land. Goes on before or after the second wave.
2. Patches in `docs/world-plan/finish/patches/`, each with its note: `frost-on-panes`, `sun-bleached-timber` (they keep the kit's code in step with the models) and `watchers-bow` (`Wonders.cs`, not compiled).
3. Look for, in this order:
   - The two bleached houses near by: does each part wear its own material? The order was kept on purpose, but this is the one thing only Unity can show.
   - Frost on the panes, by day and with light behind.
   - The bow on the deck.

| Row | What | Picture |
|---|---|---|
| F258.1, L2833 | A pale, strung bow leans on the post by stool and book. It was in the script all along, dark and half inside the post. | `bow.jpg` |
| L1969 | Frost on the front windows of three kinds of house in Frostpeak, and nowhere else. | `frost-and-timber.jpg` |
| L1446 | Pale timber on `wtBleachedHouse` and `wtBleachedCottage`. The order said "the lost caravan"; the row means these two houses, and the wagons stay as they are. | `frost-and-timber.jpg` |

The models wait in main's `art/blender/out/third-wave` (3 MB, this PC only, not in git). `steamKit_weathered.png` is the finished sheet with three squares pasted in; a build of the set gives the same with a little noise in the others.
