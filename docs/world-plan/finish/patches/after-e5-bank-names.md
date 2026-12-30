# after-e5-bank-names: the fishing page is headed with the bank one stands at

By prep-code, 30 December, at the coordinator's wish. It goes on after `after-e5-shore-below` and comes out alone. **C# and one test: the engine is not changed**, so no new engine file, and nothing of level, time, yield, tasks or saves. The website keeps its heading.

**The fault:** the engine knows a bank only by its kind of water, and each kind bears one name everywhere. So the page said "Cloudrest Stream" at the Green Eye and at Fernwater, and likewise "Willowmere Lake", "Blackwind Marsh Channels" or "The Eastern Shallows" at every bank of those waters.

**The mend:** the client puts the name in that it already has.
- At a bank of the land: the bank's own name from the land's plan, with a capital: "The bank at Fernwater", "The willow bank". The compass has said these since the lent benches.
- At a lent bank or a shore below: the name of the place one is at, "The Green Eye". Within 25 m of the land's own bank it bears that bank's name.
- A bait's page: "The bank at Fernwater: Spirit Worms".
- Before fishing is open, the line at the foot of the screen bears the same name.
- With no name to be had, the engine's heading stays as it was.

The Foothills change too: their five banks now say "The lakeside bank", "The stream bank" and so on instead of "Cloudrest Stream".

**Files:** `Cultivation.cs`, `Acts.cs`, `LentWork.cs`, new `src/steam/bankNames.test.ts`.

**Proven:** compiled outside Unity on all 32 of `set-6.txt` (game 428, pack 428 files, no error). `npx vitest run src/steam/bankNames.test.ts --maxWorkers=1`: 1 passed. It goes through every bank kept in the sixteen lands: each has a name, and the engine's heading is the water alone, or the water with the bait after a colon, which is what the client replaces. **Not seen in the game**, and the test does not run the C# itself.

**To play:** fish at the Green Eye's shore, at the Fernwater jetty and at one bank of the Foothills, and read the heading of the list and of one bait. Then open a forge or a stove: its heading must be as before.

**Mining and woodcutting: not the same fault.** They have no page. The line names the ore or the wood itself ("Mine Spirit Copper"), which is true wherever one stands. The benches are headed by what they are ("The forge"), and the altar and the star terrace are already told apart.
