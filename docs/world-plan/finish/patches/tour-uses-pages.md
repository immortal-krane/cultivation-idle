# The tour uses what a page offers

For World-e4. **NOT compiled yet and not run:** the compile waits until the coordinator allows one again. It must not go in before this line is gone.

- **Rows:** the 489 open rows that hang on a page or a service (`press` in `row-tasks.json`); 278 of them name their page. So far the tour only opens these pages, which proves that they are there and not that they work.
- **Files:** `PlacesTour.cs` (the class is `partial` now, one call more), new `PlacesTour.Uses.cs`. A check only: nothing in it runs in a player's game.
- **What it does:** with `-use` every work of every person and thing in the land is opened and pressed through once, at 10:30, 15:30, 20:30 and 5:30: orders, beds of earth, kept animals, grounds to sit at, telling one from another, loans, rooms, rides (really taken), libraries, bouts, baths, gifts, supplies, contests. At most 40 presses a work. It comes after the tasks, so that no order takes the goods a task wants.
- **What it leaves alone:** it presses only the words on its list. Nothing is sold, dug up, given up or handed back. A bout fought by hand is asked for and not fought.
- **What it writes:** `places-uses.txt`, one line for each page with its rows and one for each press with the answer. In `places-tour.txt` only what is wrong, each ride, and the count.
- **How to run it:** on a readied account (`test-account.mjs ready <land>`), best as the last sitting of a land: `-places -account <dir> -out <dir> -land <land> -use`. Orders, beds and sittings need time: `test-account.mjs next <land>` and once more, and the second run fetches them.
- **A mend with it:** `soulValley:lanternVixenWood` failed in every run because the tour was too quick. The map screen notices half a second later that the journey is over, and carries whoever already stands elsewhere to the land's arrival town (Lantern Rest, 2.1 km off). The tour now waits for it once in each land.
- **Off switch:** without `-use` nothing changes.
