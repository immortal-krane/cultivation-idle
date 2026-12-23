# stories-queue.patch (in the game), stories-chains.patch and stories-chains-check.patch

Written 2026-12-22, after the owner said yes to chains C2 and C3. **Cut again 2026-12-23** for today's files. C4 is not agreed and is not in it.
Side stories only; nothing of the main story.

**To put in, for part A, group 7:** `stories-chains`, then `stories-chains-check`, both with plain `git apply` from the repo's root (the second is for `stories/story-check.py`, which git does not keep, so `--index` refuses it). `stories-13-16`, `stories-models` and `stories-queue` are already in the game: do not put them on again.
The old cut stopped fitting because the line before `bellsTide` was mended since. The words, hours and distances of the five entries are the same as before, letter for letter.

**The single stories passed first**, as asked: Frostpeak 0 wrong of 14, Leviathan 0 of 20, Fens 0 of 13 (run `n16a`, 23 December), Red Dust 0 of 7 (`x1f`, 22 December).

**Checked on the new cut:** both go on today's files, and no patch in part A touches either file. The game's code compiles with it, 0 errors. The packed engine opens the check's throwaway save in all four lands and says "done" to the far-off finds in it, and "not done" without them. **Not checked:** nothing was played.

## stories-queue: a line waits for the one before it (`Stories.cs`)
**Read in the code, not seen:** when two story lines are due at once, the second replaces the first one frame later. The first is never read, and does not come back until the next sitting. The drafts say such lines wait for each other; they do not.
It touches stories already in the game: Shang Yinniang answers for `thirdTry` and `blankPlanks` together, Du Zhanhun for `blankPlanks` and `lowestTide`. The chains add more such meetings, so this patch goes in first.
In the story check the wait is 1 second, so the check hardly slows.

## stories-chains: five entries (65 before, 70 after)

| Chain | Entry | Land | Shows when | Changed from `QUEST-DRAFTS.md` |
| --- | --- | --- | --- | --- |
| C2 | `bellsFrost` | Frostpeak | on the lake seat, 8:00 to 18:00, Westwind Bell found | the hours keep it clear of the dawn bell; "they say", as the bell in the ice may not be found yet |
| C2 | `bellsTide` | Leviathan | at the Tide Bell, bell in the ice found | "in the turf", "in the sand" and "no rope" are out: the models hang in an arch and between two ribs, and the Tide Bell has a rope |
| C2 | `bellsFen` | Fens | on the shrine seat, still night, Tide Bell found | nothing |
| C3 | `ledgerDebtHarbour` | Leviathan | Du Zhanhun, then Shang Yinniang, Debtors' Well found | "Saltash" is no place in the game: now Saltgrass |
| C3 | `ledgerDebtWell` | Red Dust | a look at the coins, Du Zhanhun met | asked with the use key, so it does not talk over the well's own discovery; line shortened |

They pay nothing.

`stories-chains-check.patch` changes `stories/story-check.py` (git-ignored). The tour can only make finds in the land it stands in, so the throwaway save of these four lands starts with the far-off finds.

## How to check after a build
`python stories/story-check.py chains frostpeak leviathanCoast ghostlightFens redDust`, from `unity/out/handover`. Six beats should PASS: `bellsFrost/lake`, `bellsTide/tide`, `bellsFen/shrine`, `ledgerDebtHarbour/du` and `/shang`, `ledgerDebtWell/well`. The older stories there must still pass.
By hand: talk to Shang Yinniang and see that each line stays long enough to read; stand at the Debtors' Well and see that the key is offered.
