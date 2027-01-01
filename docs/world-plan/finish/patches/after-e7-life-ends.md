# after-e7-life-ends: when a life ends of old age, the game says so and stops asking for more

**Written on 1 January, row L4462. Compiled with World-e7's code: 0 errors. NOT PLAYED.**

- **What a player saw:** nothing. Their years ran out, one line stood in the Chronicle, and they went on pressing buttons: gathering even began again.
- **Why:** the engine tells `ended`, and nothing in the game read it.
- **The mend, in the game:** their own pages close and the page "Reincarnation" opens, the one a save between two lives has already. It says the Chronicle's own line of their death, and under it the line the owner approved on 29 December: "This cultivator is between two lives. Choose the next life on the website, then come back here." Their key opens it again. They can walk, and leave. People, hunts and work no longer answer them, as with one who is not born yet.
- **The mend, in the engine:** once a life is over, no press begins anything.
- **The save:** the end is written once, at once, and then the game leaves the save alone, so that it does not stand in the way of the choice on the website. Its shape is unchanged. A write that fails is tried again.
- **No new words.** Both lines are in the game or approved.
- **Files:** `Scripts/Game/SaveKeeper.cs`, `Cultivation.cs`, `LastLandsTour.LifeWheel.cs` (the check looks at the page and uses the key), `src/steam/engine.ts`, `engine.test.ts`. The engine is built again for the pack. **Switch:** `-silentend` gives today's game; the engine's half has none.
- **Proven:** `npx vitest run src/steam/engine.test.ts`: 16 passed; the new case fails without the mend. Types: only the two known `supabase/` lines.
- **Play:** `-savecheck lastlands -only lifeend -account <..>/oldage -shots` (made by `test-lives.cjs`): three PASS. Then `-only nextlife`, which must be as before. By hand: an old cultivator who dies while away sees the page of the time away first, then this one.
