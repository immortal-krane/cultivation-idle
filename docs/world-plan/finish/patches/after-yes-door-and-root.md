# A door that asks (MA11, E256.1b) and a stone that knows one's root (G36, L3403)

**WAITS FOR THE OWNER'S YES to its words: not before.** They are on the owner's page of words. **NOT COMPILED AND NOT TESTED YET** (1 January): too little memory was free beside a build.

- At the steps of the Blood Moon's great hall (`blackwindMarsh:moonIsland`, thing `hall`) one can knock. The door asks, and there are five answers. The hall itself now opens only to its own disciples, Outer or higher; whoever is in may always leave. **Until now anybody could walk in: that is a question to the owner of its own.** Look first whether anything to do inside that hall is meant for visitors.
- Uncle Yin of the Lamps (`azureFoothills:azureSupreme`) lets one hold the old testing stone. One of eight answers is shown, by the root.

**All the words are in one new file, `src/steam/spots/doorAndRoot.ts`.** A changed line is changed there. A no to the Pseudo Root's end: take its last two sentences away there. A no to the shut door: leave out `Doorway.cs` and `Doorway.Barred.cs`, and the line `changed` in `sects.ts`, and the answer `wait`.

After it goes on: `node scripts/ship-spots.mjs`, for both places are approved and the engine reads only what that writes. No land is built again and nothing new is saved.
New for other places too: a thing can have `asks`, as a person has; `under` puts one of them on the page of another; and `{ root: 'heavenly', as: 'ice' }` is something a line can wait for.

Switch in the game: `-nobar` (the door is open to all). Files: types.ts, run.ts, close.ts, faults.ts, doorSpot.ts and its test, lands/sects.ts, new doorAndRoot.ts; Doorway.cs, new Doorway.Barred.cs.

Tests: `npx vitest run src/steam/doorSpot.test.ts -t "a door that asks" --maxWorkers=2`, then `src/steam/spots/gate.test.ts` after the ship script.
To look at: the hall's door as a stranger and as an Outer Disciple; coming out again; townsfolk who go in and out.
