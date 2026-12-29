# The check that walks the three mines (card c69)

- **Files:** a new `LastLandsTour.Mines.cs`. A check only: nobody who plays meets it. A pack, no land. Off: leave it out.
- **What it does**, for the mine of the land the save counts them in, on foot all the way:
  1. `-only mines`: from the nearest road to the mouth, in, round the whole route and back; every seam walked up to, worked until something is in the bag, asked once more; out into the daylight. Then off the path at the places where one could be shut in, and home again. Saved before the mouth.
  2. `-only mines-again`: a second start on that save. The same round; each seam must be told as taken and look taken.
  3. `-only mines-later`: a third, three days on. Each must be whole again and be worked again.
- **It fails, and says NO ORE TAKEN,** wherever a seam was not worked, whatever the reason: the mining level, the wrong land, not asked for, not reached, nothing in the bag, or no seam in the mine at all. In a full `lastlands` run without `-only` it only says that it was not run.
- **It never helps itself in silence.** Held up, they try a step to either side, three times at the most, and that is said (LOOK). Stuck after that is a FAIL with the spot; only then are they set down at the next point, so that the rest is still tried.
- **Needs:** `e5-worked-seams`, or the looks of the seams fail, as they should. In Kunlun, the small vein of black iron in the lower hall (asked of structures): until it is in, Kunlun fails with "there is none to take".
- **How to run it**, one account a mine, never the owner's:

```
node docs/world-plan/finish/mines-account.mjs <account> ready <land>
AscendantDao.exe -savecheck lastlands -account <account> -out <out>/<land>-1 -only mines -shots
AscendantDao.exe -savecheck lastlands -account <account> -out <out>/<land>-2 -only mines-again -shots
node docs/world-plan/finish/mines-account.mjs <account> later <land>
AscendantDao.exe -savecheck lastlands -account <account> -out <out>/<land>-3 -only mines-later -shots
```

  `<land>` is `kunlun`, `fallenBattlefield` or `soulValley`. The accounts are copies of `unity/out/e3/sittings/<land>`.
- **Proven:** it goes on steam-lore's tip, alone and with `e5-worked-seams`. The account tool was run on a copy of a test save: it refuses when nothing is picked, and three days later the engine calls the vein whole.
- **Not proven:** not compiled and never run. The points of the routes are from the caves' plans. A first FAIL at a point may be my point and not the mine: look at the picture and the spot it names first.
