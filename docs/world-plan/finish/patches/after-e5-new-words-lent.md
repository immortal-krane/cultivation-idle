# after-e5-new-words-lent: the check of the new words borrows as a player does

By prep-code, 30 December. One check file (`LastLandsTour.NewWords.cs`); the game itself is not touched. It fits on World-e5's code and after the whole of `set-6.txt`.

**The 16 that failed in World-e5 were the check's fault or its account's, not the game's.** Read from the account's save, and played outside the game against World-e5's own packed engine on a copy of it:

| What failed | Why |
| --- | --- |
| Eight in the Azure Foothills | The account came with three borrowed things from the Venom Jungle's chest. Three is the most the game lends, so "Borrow it" was shut: "You have 3 borrowed things already. Bring one back first." The check took the page of the thing for the loan |
| Rod, sleeve, spoon, umbrella, whistle, key | Their lenders lend only after a task: Yan Popo's nets, Bian's eels, the old woman's loan. The account had done none of them |
| Supper at the farm's table | The table is laid for those the town knows. A stranger is told so, and gets no button at all |
| Mu Ying's counter | It has goods and prices, and no text. The check looked for text only |

**Also mended:** the old check went on to the next hour after borrowing, and there pressed "Give it back". It also borrowed eight things and brought none back, though three is the limit.

**What it does now:** it opens the thing's page, presses "Borrow it", asks, and brings the thing back. It looks on every page of a list. A refused loan is a LOOK with the game's reason; a press that lends nothing, or a thing that is lent and still not asked about, is a FAIL as before.

**Before playing it,** with the game closed (the tool is in the tree already):

    node docs/world-plan/finish/test-account.mjs <account> words azureFoothills

It brings back what is borrowed, gives the three tasks (named in `plain.json` under `given`, for they prove nothing), and lets Azure's town know them for six days. Without it the six lenders that wait for a task still FAIL, and the line says why.

**What to expect:** all 14 lending questions pass. That is what the same steps gave on World-e5's packed engine (14 of 14; as the account was, 0 of 14). Mu's counter passes with three goods. One of the two suppers passes; the second says that one has eaten today, a LOOK. Compiled with the whole set: 0 errors. **Not played in the game yet.**
