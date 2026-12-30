# The tour asks, opens what is kept, works at the benches, and takes pictures of pages

A check only: no player's game comes to any of it. For World-e5 if it is compiled in time, else for the pack after it. **Not compiled and not played yet** (30 December).

- **Rows:** the 155 of `PAGES-READ.md`: 17 want a question asked, 20 something opened that somebody keeps, 80 something done on a page that was only opened.
- **Files:** `PlacesTour.Uses.cs` (six small changes), new `PlacesTour.Asks.cs`, new `Folk.Drawn.cs` (two methods that only the tour calls: they draw a page the engine has told already with the code a player's page is drawn with). Needs nothing else, and no layout or engine change.
- **What `-use -asks` does more than `-use`:**
  - every question to somebody, and what they have heard, is asked once;
  - every service is opened and one small thing done there: one good bought at a counter or market, a dish and a tea ordered, the talk listened to, a request taken from the board, wounds seen to, a night slept, a union's or a caravan's goods looked at and one bought. The boats, the sky and every hidden way in are only opened;
  - at a bench it goes the way of a player: the page, the first recipe that can be made, "go", and it stays until something is made (two minutes at most, twelve benches a land). Then it walks away and the work is laid down.
- **What it leaves alone:** nothing is sold, bid on, joined, given up, handed over or gone into.
- **New switches, each only with `-use`:** `-asks` all of the above; `-pagepics` one picture of each kind of page (whose it is, what was pressed, which sorts of buttons it has); `-allpagepics` every page, 400 at most; `-noworks` (with `-asks`) for a land where `-use` was played already, like Azure: works are opened and benches worked at, the rest of them is left.
- **What it writes:** in `places-uses.txt` the lines `ASKED`, `SERVES`, `SERVED`, `MADE` (or `BENCH` with why not) and `PICTURE`, with the page's height against the screen's. Pictures: `page-001-<kind>.png`.
- **What the pictures do not show:** the person asked. Behind the page is the way into the land, where the tour stands. The page itself is as a player has it.
- **How to run it:** a readied account with some thousands of stones: `-places -account <dir> -out <dir> -land <land> -use -asks -pagepics`. One land first. Mining, woodcutting, fishing and farming have no such bench; they are told as `NO PAGE`.
- **Off switch:** `-use` by itself does what it did before, press for press and line for line; without `-pagepics` no pictures.
