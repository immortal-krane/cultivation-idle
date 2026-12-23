# Review of the drafts for home and sound (`7cbe2e04`, three patches), 2026-12-22

By `cleanup-1-4`, by reading only: the patches, the code they touch, and the website's own room (`RoomMode.tsx`). **Nothing was compiled, seen or heard, and the six engine tests were not run again.**

**Verdict: the plan is right. `home-1-engine` can go in as it is. Mend 1 to 4 in `home-2-unity`, and 5 in `sound-1-lands`.** The save's shape does not change.

### Home: mend first
1. **All the furniture faces backwards.** The website turns every model half round as it loads it ("A generator's model faces +z; the room's pieces face the door, at -z"). Unity's importer turns only x about and leaves z. So each model must be turned 180 degrees inside its template, before it is centred. The old hall never did it, so it is no guide. It shows on the bed, shelves, stove, desk and screen. The place, the mirror on x and `Put` are right, and so is the room turned half round.
2. **One can be carried home much later, without asking.** `Enter()` sets `called`, and it waits until it is allowed. Mount, take off or get into a fight before the hall is in, and one is taken home the moment that ends. Drop the call after a few seconds, or when they are no longer able to go.
3. **If the hall's prefab is missing, the way home stays shut.** `Arrive` switches itself off, `way` is never cleared, and every later try says "Come out from under the ground first". The game must be started again. Clear `way` and say what is wrong. The same words also come up on a second press while the hall is loading.
4. **"Arrange your hall" stays on the screen after leaving.** `LateUpdate` stops writing, but nobody wipes the line: Acts and Folk wipe only what they wrote themselves. Say nothing once, on the way out.

### Home: small
- **Esc can put a piece back on top of the player.** While it is in hand one can walk into its old place, and then its box is there again. The bed or the shelf could hold them. Leave its box off until they have stepped out.
- Two of the same kind: between putting one away and the engine's new list, the menu still counts by the old one. A quick press could move the other lantern. Open no menu until the list is back.
- If the engine fails on a question, `asking` stays on and the piece cannot be set down (Esc still works). Folk gives up after 5 s: do the same.
- **A likely hitch:** all 41 kinds are in one prefab, from masters of up to 4.5 MB each, and it is stood up before the fade begins. Measure that frame. The website's shipped copies may be the better source for this alone.

### Your questions
1. **`AbodeEdit.cs` stays out:** right. What the game saves is the engine's whole copy, so a write beside it would be lost.
2. **Stuck behind the fade:** no, the fade always ends. **Losing a piece:** no. The engine is told only when it is set down, so leaving, quitting or travelling with one in hand changes nothing. A piece from the ring stays in the ring until then.
3. **`AbodeHall.cs`:** see 1.
4. The use key, Esc and the ferry: Esc does not also open the settings, since `SaveKeeper` looks before the piece is let go. A landing overhead does not take the key: it measures height too. Hunts, folk and wonders all keep still underground.

### Sound
5. **Every cave drips, also the driest.** Mirage, Ember, Red Dust and the Battlefield have dry mines, and `caves-and-crafts` makes Mirage's bone dry. The buried court in the sand has "cavern" in its name too. Let the land say whether it drips.

Otherwise sound:
- **Hitching:** the sums are off the main thread and only a copy is left on it. The surf makes some 15 MB of waste to clear once, on the first beach: look at that frame.
- **Where it should not sound:** not at home, not under a roof, not in a fight, not high up. The surf is asked for only in the two sea lands, and hot water does not count. A lake at sea level near those shores would count.
- The two bare lands keep their birds and fields as they were.

### Order with the other drafts
Tried on a throwaway index of HEAD: `insides-great`, then these three, then caves and crafts: all go on. With `mine-rock-by-land` in before it, **`home-2-unity` fails** in `Underground.cs` (the fields at the top). So home goes first, or its patch is made again. No other draft I have read changes `Soundscape.cs`.

**Not judged from paper:** whether any made sound is pleasant, how the hall looks, a controller, the size of the pack.

## Read again, mended (`3a5e8b59`), 2026-12-22

**Cleared, by reading.** All five things to mend are mended, and the small ones but one.

- Furniture is turned half round before it is measured, so it faces the door and stays in the middle of its place.
- They go home the moment the hall is there or not at all: what stops them is asked again on every picture, and after 10 s they are told that it could not be opened.
- A hall that does not come in no longer blocks the next try.
- "Arrange your hall" is wiped when they leave, open a menu or pass the door.
- Caves drip only in wet lands. A spring drips anywhere, a buried court nowhere.
- A piece put back where somebody stands holds nobody until they have stepped out. An old list is not chosen from, and a question to the engine is given up after 5 s.
- **Left:** the hitch when the hall is stood up. Only the game can measure it.

**The mended check for mines** (`88bdfed6`, `a2b15936`) is right too: it now fails for a mine in the wrong land's rock, in every land. With that, `caves-and-crafts` is cleared by reading.

**Later (`88bdfed6`):** `mine-rock-by-land` was made again and no longer stops `home-2-unity`. Either may go first.
