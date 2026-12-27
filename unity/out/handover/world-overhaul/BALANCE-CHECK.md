# Balance and pacing, measured (27 December 2026)

By prep-6-8, for ledger rows L3907 and L4035. Measured only: no number in the game was changed.
Tools: `npm run balance` and `npm run pacing`, each played by a bot with three seeds. The "second life" part of the pacing report was not run (very long). `docs/PLAYED_PACING.md` is from 5 December and was read, not run again.

## 1. Did the Steam work change the economy or the pace? No (L4035)

The same two reports on three private copies of the code:

| Copy | What it holds | Balance report | Pacing report |
|---|---|---|---|
| today | `4443c119` | | |
| before the doors | the commit before `e9411f36` (24 December) | the same, every figure | the same, every figure |
| before the Steam work | the commit before `0a04d9be` (15 December) | the same, every figure | the same, every figure |

The copies do hold different code: 122 files under `src/engine` and 35 under `src/data` differ between the first and the last, 4 engine files between the doors and today.

**What this does not show.** The bots meditate, break through, fight and gather by the clock. They never walk, hunt with the sword, search a find, finish a side story or press a button in a door. So the core is unchanged, and what those things add is not measured here. By hand in the game a Grey Foothill Wolf takes 15 to 22 s and 31 to 44 presses and pays 1 or 2 spirit stones (`e1` and `f1` hunts checks); the report's idle fighter fells one in about 5 s. For that beast, hunting by hand is not the faster way to stones.

The reports kept in `docs/` are older than all three copies and differ from them: pages open up to a quarter of an hour sooner today than `docs/PACING_REPORT.md` says. They want one new run at the next release.

## 2. Difficulty by the order of the lands (L3907)

A land's place in the order is the realm of its weakest beast. "Reached" is when the bot of `PLAYED_PACING.md` stands in that realm.

| Step | Lands | Beasts from, to | Reached | Beasts felled a minute, first to king |
|---|---|---|---|---|
| 1 | Azure Foothills | Body Tempering to Qi Refining | at once | 19.4 to 2.9 |
| 1 | Willowmere | the same | at once | 19.3 to 2.8 |
| 2 | Blackwind Marsh | Qi Refining to Foundation | 0.2 h | 6.6 to 0.9 |
| 2 | Red Dust | the same | 0.2 h | 8.7 to 0.7 |
| 2 | Soul Valley | the same | 0.2 h | 5.3 to 0.7 |
| 3 | Ember Wastes | Foundation to Core Formation | 1.1 h | 2.1 to 0.7 |
| 3 | Frostpeak | the same | 1.1 h | 1.3 to 0.1, lost |
| 3 | Venom Jungle | the same | 1.1 h | 2.5 to 0.7 |
| 3 | Kunlun | the same | 1.1 h | 3.0 to 0.8 |
| 3 | Mirage Sands | the same | 1.1 h | 3.4 to 1.0 |
| 4 | Leviathan Coast | Core Formation to Nascent Soul | 3.9 h | 0.9 to 0.2, lost |
| 4 | Fallen Battlefield | the same | 3.9 h | 0.7 to 0.0, lost |
| 4 | Thousand Isles | Core Formation | 3.9 h | 1.5 to 0.2, lost |
| 4 | Ghostlight Fens | Core Formation | 3.9 h | 2.7 to 0.7 |
| 5 | Cloudpiercer | Nascent Soul | 26 h | 2.7 to 0.5 |
| 5 | Southern Wilds | Nascent Soul | 26 h | 2.3 to 0.2, lost |

"Lost": at the king's own rank, in common gear, the fighter is beaten within 6 to 13 minutes.

**What holds.** The lands climb in five steps with no gap: each step begins in the realm where the one before it ends. In each land the king is the slowest fight, or level with the slowest. Every land has beasts one can beat at their own rank.

**What does not look right.**

1. **The last step is easier than the one before it.** The common beasts of Cloudpiercer and the Southern Wilds fall at 1.8 to 2.8 a minute; those of the Coast and the Battlefield, a whole realm lower, at 0.4 to 0.9. For a player who comes from the Battlefield the last two lands are about three times softer.
2. **All sixteen lands are behind a player early.** Their strongest beasts are of Nascent Soul, and the bot leaves that realm after 2.3 to 3.2 days of play, of the 44 to 75 days it needs to the peak of Great Ascension. After that no beast in the walked world is of the player's own rank. The website goes on with higher regions and the World Below, which have no land to walk in. A person who fights and wanders is slower than the bot, by how much nobody has measured.
3. **Five lands open together** at Foundation (1.1 h), and the four after them at 3.9 h: more to see than there is time to be the right rank for. Choice, not a fault, but most players will see Ember, Frostpeak, Venom, Kunlun or Mirage with its beasts already too weak.

The terrors are not in these reports (four times the king's vitality, half as strong again), nor are fights by hand.

## 3. Proposals, for the coordinator and the owner. Nothing is done

- **For 1:** raise the vitality of the common beasts of Cloudpiercer and the Southern Wilds until they fall at about 0.5 to 1 a minute at their own rank. It changes the website too, since the figures are shared.
- **For 2 and 3:** no change of figures now. It is a question for the owner what brings a player back to a land they have outgrown: the terrors, stories, finds and seats do so today. A later answer could be stronger beasts in old lands for higher realms, which is new design.
- Run the two reports into `docs/` at the next release.
