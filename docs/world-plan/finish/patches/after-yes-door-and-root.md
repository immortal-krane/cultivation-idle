# A door that asks (MA11, E256.1b) and a stone that knows one's root (G36, L3403)

**THE OWNER SAID YES (1 January 2027)**, with other words for the knock, the ice and the wind; they are in. Mended the same evening after ex-lands-2 found three tests red. Compiled with the 81 of set-10 and the six other patches after it (0 errors); `src/steam/checks`, mapMarks, engine, lands, gate, faults and doorSpot: 1852 of 1853 pass, and the last (kunlunPieces, `hornPost`) waits for the kit. Not seen in the game yet.

- At the steps of the Blood Moon's great hall (`blackwindMarsh:moonIsland`, thing `hall`) one can knock. The door asks, and there are five answers. The hall itself now opens only to its own disciples, Outer or higher; whoever is in may always leave. Until now anybody could walk in; the owner agreed to the rule.
- Uncle Yin of the Lamps (`azureFoothills:azureSupreme`) lets one hold the old testing stone. It is one button, and the root decides which of the eight answers follows.
- The fifth answer at the door, the red string, comes with the second layer of the island, where its task is.
- The hall's door is no longer a `changed` thing, which is for what lasts. It is a `doors` entry: it follows the sect and the rank of the moment, shuts again for whoever leaves or falls, and is read anew when a save is loaded. Whoever stands inside can always get out (`Doorway.cs`, read in the code, not played).

**All the words are in one new file, `src/steam/spots/doorAndRoot.ts`.** A changed line is changed there.

After it goes on: `node scripts/ship-spots.mjs`, for both places are approved and the engine reads only what that writes. No land is built again and nothing new is saved.
New for other places too: a thing can have `asks`, as a person has; `under` puts one of them on the page of another; and `{ root: 'heavenly', as: 'ice' }` is something a line can wait for. `by` lets one button's answer go on by what one is.

Also here: the approval tool (`close.ts`) now names a place's second layer when somebody of the first layer only brings a thing by it (approval.test.ts, throws 5 and 11). No player could notice that one: with everything approved, nothing is held back.

Switch in the game: `-nobar` (the door is open to all). Files: types.ts, run.ts, close.ts, faults.ts, doorSpot.ts and its test, lands/sects.ts, more/blackwindMarshSect.ts, more/waiting/lay.ts, works/types.ts, works/merge.ts, checks/reach.ts, new doorAndRoot.ts; Doorway.cs, new Doorway.Barred.cs.

Tests: `npx vitest run src/steam/doorSpot.test.ts -t "a door that asks" --maxWorkers=2`, then `src/steam/spots/gate.test.ts` after the ship script.
To look at: the hall's door as a stranger and as an Outer Disciple; coming out again; townsfolk who go in and out.
