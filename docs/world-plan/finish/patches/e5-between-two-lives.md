# A cultivator between two lives: nothing breaks, nothing goes on, nothing is written

For World-e5, asked for by the coordinator. C# only: `Core/Account.cs`, `EngineHost.cs`, `SaveKeeper.cs`, the check `nextlife` in `LastLandsTour.LifeWheel.cs`, and `unity/tools/same-save.cjs`. No change to `engine.ts`, to the save, or to a land. **Not compiled or run.**

**Who it is for.** Somebody steps on the wheel at the website and opens the Steam game before the next life is chosen there. World-e4 took them for living, threw 848 errors in 14 s, and wrote the save (a new stamp, an empty Steam record, a new checksum; the life itself was not touched).

**Now**

- The engine opens the save, sees that nobody is born, and stands still (`EngineState.Unborn`): no tick, no view, nothing asked of it. Everything that waits for somebody living stays quiet, as it does while a save is being opened.
- **Nothing is written over the save.** The lock is in `SaveSession.LeaveAt`, the one door every write in the walking game goes through, and it goes by the save itself, so it holds even if the engine stops or is missing. The minute's save, leaving the window, closing and asking all end there. There is no cloud write in this build.
- A page opens once the ground is in: "Reincarnation", "The soul drifts toward the wheel of reincarnation.", with "Save and leave the game" and "Close". The key for cultivation brings it back and shuts it. Settings lead out as always. They can walk about. The sentence is from the Chronicle, the first button from the settings.
- The card names the place only, not a cultivator without a name. No place is said to be "found", for none is kept.

**To know**

- **The Steam game has no choice of cultivators to go back to.** It opens the first slot, or the one of `-slot`. So the way out is out of the game.
- "Save and leave the game" is said although nothing is saved. A truer button would be new words.
- No switch turns this off: without it the save is written.

**The owner's line has its yes** (29 December, word for word, relayed by the coordinator): "This cultivator is between two lives. Choose the next life on the website, then come back here." Apply `e5-between-lives-words.patch` straight after this one; the page then says that line in place of the Chronicle's.

**To play.** On a fresh copy of the account `next` (`unity/out/e4/lives/next`), never on one that was played before:

1. `-savecheck lastlands -shots -account <the copy> -only nextlife`, about four minutes: the check first waits two minutes for somebody living, as every part does.
2. When the game has closed: `node unity/tools/same-save.cjs unity/out/e4/lives/next <the copy>`. It must say PASS and nothing else.

The check reads the save before the game wakes, presses eleven keys and both mouse buttons, asks for a save in every way there is, waits past the minute's save, and compares byte for byte. The tool does it again after the real closing. Tried here on World-e4's own two folders, the tool says FAIL, as it should, and PASS on an untouched copy.

Pictures: `nextlife-1` the page, `-2` the world, `-3-settings` the settings.
