# ranked-world-shut: a ranked season refuses the Steam world's way in by its name

30 December. **Not for World-e6, nor for any Steam pack.** It belongs to the day this branch joins main. No player sees it: no words, no save, no balance. Nothing was deployed.

**Files:** `src/engine/rankedAscent.ts`, `scripts/ranked-args.mjs`, `src/engine/rankedArgs.test.ts`. The list itself, `rankedArgs.ts`, stays as it is, to the letter.

**Was it open?** No. `world` was not on the list, so a season refused it, and does so today. But the test asked for the list to be written again, and that would have put `world: [{}]` on it.

**Why the script wrote that:** it lists every public command of the game whose name stands after a dot anywhere in the website's pages. No page calls `Game.world`, but the World page reads `l.world`, and that is enough. `world` is handed a function, a function has no parts, and "a thing with no parts" lets any object through.

**The mend:**
- `world` stands among the commands that are shut by name, so it stays refused even on a list that had it (tested).
- The script leaves out every command that is handed a function. If a thing has no parts to check, it stops with an error and writes nothing.
- `npm run ranked-args` may be run again after this: it makes the list of today.

**Tested:** `src/engine/rankedArgs.test.ts`, one worker: 8 of 8. Before the mend the old case failed and both new ones did. No case was loosened. Types: no error in these files. No other test was run.

**Main:** has no `world` and so not this gap. Of all branches only `steam-lore` has it (since `25178a64`, 24 December). The script, the list and the rules are the same on both, so the script's weakness is on main too, asleep: no command there is handed a function that the list would show (the test passes with the same list).

**The server's copy** (`supabase/functions/ranked-ascent/engine.js`, built from this code):
- For this mend alone it need not go out again. A server built from main has no `world`: it answers "not a command".
- When the website ships from this branch, it must be built and sent out again with it, as for every release that changes the engine: the server has to replay with the same game. That is the owner's to do: `node scripts/build-ranked-engine.mjs`, then the function's deploy.
- **Mind the version:** the server only compares version numbers, and this branch still says 0.2.1, as main does. With the same number it would not notice that page and server differ. Raise it, and settle it with the season that is running.
- Which copy runs on the server now was not looked up.
