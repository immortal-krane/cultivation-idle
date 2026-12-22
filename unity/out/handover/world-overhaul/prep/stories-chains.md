# stories-queue.patch and stories-chains.patch

Written 2026-12-22, after the owner said yes to chains C2 and C3. **Do not apply `stories-chains` until the single stories have passed their check.**
Side stories only; nothing of the main story.

**Order:** `stories-13-16`, `stories-models`, `stories-queue`, `stories-chains`, one after another. `stories-queue` also goes on by itself, at any time. `stories-chains` needs `stories-13-16` first.

**Checked:** all four go onto today's files in a copy, and the game code compiles with Unity's own compiler, 0 errors. **Not checked:** nothing was played.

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

The patch also changes `stories/story-check.py` (git-ignored). The tour can only make finds in the land it stands in, so the throwaway save of these four lands starts with the far-off finds.

## How to check after a build
`python stories/story-check.py chains frostpeak leviathanCoast ghostlightFens redDust`, from `unity/out/handover`. Six beats should PASS: `bellsFrost/lake`, `bellsTide/tide`, `bellsFen/shrine`, `ledgerDebtHarbour/du` and `/shang`, `ledgerDebtWell/well`. The older stories there must still pass.
By hand: talk to Shang Yinniang and see that each line stays long enough to read; stand at the Debtors' Well and see that the key is offered.
