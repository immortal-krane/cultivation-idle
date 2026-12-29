# The tour that plays goes round again

`Scripts/Game/PlacesTour.cs` only. Goes on top of `set-down-near-side`. Off unless one writes `-rounds 6`; without it the tour does what it did, but for one mended line (below). Compiled outside Unity with 0 errors, **not run in the game**. No land build, nothing saved, no words, nothing a player meets.

**Why.** The first `play-` runs meet a fifth to a half of a land's tasks and end about a tenth. That is no fault of the game: most tasks open only when another is done, at their own hour, or after a cup has been drunk. The tour came by once, at one hour, and did not wait.

**What it does with `-rounds 6`.** After the first look round it stays in the land and asks everybody again at eight hours of the day, takes up what has opened, waits for a mark that says "Not yet", goes to the hour a mark wants, and finds the right turns of a puzzle by trying. It stops when a whole round brings nothing new. What never ended is told once, with why.

**The mended line, also without `-rounds`.** What can be done again tomorrow never says "Done.", so the tour called it "out of hand again". Now it counts as played.

**Rehearsed** outside the game, the same steps against World-e2's own `engine.js` (this proves the steps and the engine, not the picture):

| Land | Tasks | After one sitting | Two | Three, by the save |
| --- | --- | --- | --- | --- |
| azureFoothills | 125 | 67 | 81 | 93 |
| blackwindMarsh | 143 | 90 | 103 | 108 |
| cloudpiercer | 98 | 53 | 70 | 77 |
| emberWastes | 102 | 78 | 88 | 90 |
| fallenBattlefield | 87 | 46 | 69 | 76 |
| frostpeak | 150 | 79 | 102 | 108 |
| ghostlightFens | 80 | 53 | 61 | 68 |
| kunlun | 76 | 47 | 55 | 63 |
| leviathanCoast | 77 | 51 | 60 | 68 |
| mirageSands | 84 | 55 | 65 | 68 |
| redDust | 128 | 76 | 92 | 98 |
| venomJungle | 147 | 104 | 125 | 135 |
| soulValley | 171 | 100 | 129 | 146 |
| southernWilds | 95 | 58 | 75 | 83 |
| thousandIsles | 88 | 48 | 54 | 63 |
| willowmere | 181 | 72 | 118 | 134 |
| **16 lands** | **1832** | **1077** | **1347** | **1478** |

**What it costs.** By the rehearsal 5 to 15 minutes of waiting a land and sitting, and some thousand questions to the engine on top; allow 25 minutes a land.

**Two or three sittings.** What says "come back tomorrow" needs another day of the game, which is 24 minutes. Play the same land again with the same `-account` folder (another `-out`) at least 25 minutes later: do all 16 lands once, then all of them again. That also proves that the save is opened again as it was left.

**How to play it.** `-places -land mirageSands -play -rounds 6 -pages -account <dir> -out <dir>`, no `-hour 21` runs needed beside it.

**Rows.** All that say "play it in the expansion's pack". The save in the account's folder is read afterwards (`known.steps`), so no row hangs on the tour's own word.

## Between the sittings: `test-account.mjs` (needs no build)

Two plain sittings leave 536 of 1,832 tasks in rehearsal (it was 485 the time before: guesses are chance). Nearly all of them want days to pass, goods, a rank, a craft or a certain day. So after the plain sittings, for one account at a time, with the game closed:

1. `node docs/world-plan/finish/test-account.mjs unity/out/e3/sittings/<land> ready <land>` once: a rank in the land's sect, the crafts, the tasks of other lands that this one waits for, 60 of all that is asked for, and the lamps and coats that are lent elsewhere. It never touches the land's own tasks.
2. `... next <land>` before each further sitting: it looks 30 days ahead and has the save wake on the day on which most is offered. No waiting of 25 minutes.
3. `... festivals <land>` last: the dates for `-wallday` (tour-on-a-festival), one sitting for each.

The first call writes `plain.json` beside the save: what was finished before anything was given. Leave it there, and in the copies: by it `close-from-saves.mjs` keeps the rows proven by plain play apart from those proven only with a readied cultivator.

It refuses anybody whose name does not end in "(test)", keeps `slot0.before.json`, and marks the save as edited, openly.
