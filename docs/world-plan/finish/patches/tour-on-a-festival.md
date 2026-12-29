# The checks on a festival day

- **Rows:** the 21 tasks that are there only on a festival of the real calendar, and what waits for them (E126, E127, E269 among them).
- **Files:** `EngineHost.cs` only (one line in `Load`, one new function).
- **What it does:** `-wallday 2027-02-06` together with `-account` and `-places` or `-savecheck`: the engine's own clock stands at noon of that day. The PC's clock is not touched. Without the word, nothing at all is different.
- **Which days:** `node docs/world-plan/finish/test-account.mjs <account> festivals <land>` prints them, with the tasks.
- **Use it last for an account, and in the order of the dates:** a save that has seen a day has it as its last moment, so afterwards plain sittings give no time until that day has come.
- **Off switch:** leave the word away.
- **Tried:** compiled outside Unity with all the other patches, 0 errors; the clock itself in Node, and the engine with it in Red Dust, Blackwind Marsh and the Azure Foothills (rehearsed). Not run in the game.
