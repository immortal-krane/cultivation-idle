# The places tour plays the tasks too

`Scripts/Game/PlacesTour.cs` only. A check, no part of the game: nothing a player sees changes, so it needs no off switch.

**Why.** The tour presses only the buttons whose id begins with `work:`. What can be taken up at a place has `task:`, and the tour passes it by without a word. In Mirage Sands on 28 December it tried 13 things at 17 places. About 1,800 rows wait for "play it in the pack", and this tour cannot close them as it is.

**What is new**
- `-play`: every task offered is taken up and played to its end by the packed engine's own answers. Each mark has to be in the land, each page has to answer.
  - PASS: played to its end, with the last words.
  - FAIL: a mark is not in the land, a page has nothing to press, no answer comes.
  - LOOK: it wants goods, another day or a right guess, or it was let go undone.
- `-hour 21`: the hour it all happens at (10 without it). Whoever is only there in the evening is found with 21, those of the early morning with 6.
- Without these two the tour does what it did before.

**What it does not prove.** It does not walk to the marks (the place checks do), and it plays no game with the hands.

**Run**, once per land and hour:

    AscendantDao.exe -savecheck places -land mirageSands -play -pages -shots -hour 10 -account <new folder> -out <folder>

The account must be new each time, or what was done once stands as "Done.".

- Before each place it goes back into the land, if the last one put it down over the border. In the first pack this ended the tours of Red Dust, Willowmere, the Isles and the Venom Jungle early ("there is no way into it").

**State.** Applies to the tip of `steam-lore`. Compiles with the first set, by prep-code (28 Dec). **Not run.**
