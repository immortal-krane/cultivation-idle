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

# The four new sound drafts, 2026-12-23

By `cleanup-1-4`: `sound-2-actions`, `sound-3-monsters`, `sound-4-folk`, `sound-5-nature` (`62c0db26`), and `sound-6-fright` (`54b1d67a`). By reading only: nothing compiled, run or heard.

**Verdict: well made, and no blow, timing or save hangs on them. Mend 1 to 4 before they go in.** I found no C# mistake and no wrong member name.

## To mend first
1. **Doors, stall keepers and far beasts are often dulled as if behind a wall.** `SoundBook.Behind` asks `Weather.Sheltered` of the sound's place. Two things go wrong:
   - That map covers 64 m round the camera and wraps (`Weather.Cell`). Beyond some 32 m it answers for another place. Beasts are heard to 67 m and calls come from 24 to 46 m off, so there the dulling is chance.
   - A door lies under its own eaves and a stall keeper under a cloth. Heard from the open street, both come at a third of their loudness.
   *Way out:* no wall beyond about 28 m. Nearer, ask whether the **listener** is indoors (`Doorway.Occupied`) and the sound is not, or the other way round. For a door never a wall: it is the opening.
2. **The map's own sound is never heard.** `MapScreen.Showing` needs the sheet, which is fetched anew at every opening and let go at closing. `Pages` looks in the one frame the menu opens, when it is not in yet, so a page is heard both times. *Way out:* ask whether the map is open, not whether it is drawn: a small `Open_` on `MapScreen` (`root != null`).
3. **A thud after a journey.** `Fall` counts the time off the ground also while the player is held: fast travel, the first loading, a ferry. `isGrounded` is false after a `Teleport` until the next step, so arriving would sound like a long fall. *Way out:* `aloft = 0` while `!w.enabled` or `rig.Holding`.
4. **The day's traveller has no voice when spoken to.** Their key is `traveller|<land>` (`Folk.cs:265`), and `Spoken` compares it with their id. *Way out:* ask `key[0] == "traveller"`.

## Smaller
5. `Cultivation.cs`: call `engine.Use(id)` first and the sound after it, so that a fault in a sound can never cost the deed.
6. `HandSound.Ready` no longer makes the old sound beforehand where the list has a line. If the recording is late or missing, the first stroke makes it on the spot. Make both, or only skip it once the recording is in.
7. A recording that fails to load is never marked missing, so `Take` says "on its way" for ever and the land's made voice does not come back. Treat `AudioDataLoadState.Failed` as missing.
8. **The 25 Park Service cuts:** git ignores them only where they lie now. Copied into `Assets/Sounds` they are not ignored. Add a rule for `Assets/Sounds/**/nps-*` before the copy, and check it with `git check-ignore`.

## Asked
- **Blow, timing, save:** no. They read what is shown, and nothing waits for a sound.
- **Does fetching make the game wait:** not by itself. Recordings come in the background, and whoever asks is told no until then. The first of each kind is therefore silent unless it was sent for (`Ready`). Measure a town and a hunt's start all the same: a hunt sends for all its breeds at once.
- **12 voices:** holds. At most 2 of people and 5 of beasts; a greater one takes the place of a lesser. The cultivator's own 4 sources, the loops and the rivers come on top, well inside Unity's 32.
- **Roof rule:** does not hold, see 1.
- **Too often:** people, named people, beasts and calls have sound rests. **Doors have none:** by day each home's door opens as one comes within 3.2 m, and as people go in and out, so a run down a street may creak all the way. A rest of 1 to 2 s between any two doors would do.
- `sound-6-fright`: right as it stands, after `1-people-mind`.

**Tried** on copies of the working files, all go on in this order: `insides-great`, `home-1`, `home-2`, `sound-1`, `living-world` 1, 2, 3, `sound-2` to `sound-6`, `3b-bird-wings`. `check-book.mjs`: 686 lines, 736 recordings, 0 wrong.

**Later, from the author:** `home-1` and `home-2`, `sound-1` to `sound-6`, `living-world` 1 to 3b and fights 1 to 4 were compiled together in a private copy outside Unity: 0 errors. Not with `insides-great`, `caves-and-crafts` or `cheap-wins`. The four mends above are about behaviour and stay.

## The sound drafts, mended (`d6201d99`), 2026-12-23
**`sound-2` to `sound-6` are cleared by reading.** All nine points are mended; only what changed was read. The author compiled them outside Unity with the other waiting drafts, 0 errors. Never run or heard.
- Walls are now asked of the buildings themselves (`Doorway.Inside`), which is better than what I proposed: it holds at any distance, and eaves and awnings no longer count.
- **Not needed first:** a shop's front stands open by day, yet its keeper would sound as if behind a wall from the street. No wall for a `Kind.Shop` that is `Trading` would put that right.
- **Order on the day:** put `sound-2-actions` on **before** `sounds/Assets` is copied in. The rule that keeps the 25 Park Service cuts out of git is in that patch.

# The home, cut again after the doors (`52503285`), 2026-12-24

By `cleanup-1-4`, by reading: `home-1b-button`, what is new in `home-2-unity`, and the hall's script. Nothing was compiled, tested, built or seen by me. The owner has not said yes to the home.

**Verdict: `home-1b-button` is cleared. `home-2-unity` is NOT cleared yet: mend 1 and 2, both small. The hall's script may go to Blender on the owner's yes.**

## To mend first
1. **The doors' check goes blind.** In `DoorTour.cs` the new remark `// going home is AbodeHome's own check` stands in the middle of the line, so all behind it is a remark too: the press one deeper, its "Fits" and its picture. It compiles, and says nothing. It is lost for all eleven own pages, not for the home alone. *Way out:* the remark on a line of its own above, or at the very end.
2. **It does not go on together with `faults/doors-mend-A`** (Folk and DoorTour, the same lines, in either order). That one mends something already in the pack, so it goes first and `home-2-unity` is cut again on it. **Do not only move the line:** in `Folk.Answer` the way home must ask the new `Listens` too, `if (!Listens) return;` where `if (busy) return;` stands now. "Go home" is the first button of its page, so a quick second press on "Your home" would otherwise carry one off unread. In `DoorTour` keep both: `yield return Read();` and the name left out.

## Small, not needed first
- **In a mask the page says "you cannot come home", with a working "Go home" under it.** The website has the same two side by side. Kinder: another line under the button while masked, such as "You may look in and arrange it". The rule stays as it is.

## Read and right
- The press is caught in both ways to the page (`go`, `home>go`), and by nothing else. To an engine without the home it says so. "You are at home" comes before everything else, and work, a story's question, air, mount, boat, fight and cave each refuse with their reason, asked again until the hall is in.
- `AbodeHall.cs`: the kit's hall comes in at (0, 3.8) and is left at 7.7, where the website has its door once the room is turned about, so the test for it passes. Furniture stands under the turned `Room`; it is still turned half round before it is measured.
- The hall is walked on as drawn (its rock is its floor and walls, as in the other caverns), so the porch needs no boxes of its own. It drips nowhere: `abodeHall` is not named as a cave.
- Picture sizes: the names match what `sync-models.mjs` writes (`cushion-tex0.jpg`). The models are ignored by git.
- All that asks for `Underground.Now` today (map, save, mount, hunts, birds, weather) treats home as it treats a cave.
- `abode.py`: `--set abode` finds it by its name, as `court.py`; the back wall is solid right across, so nobody and no camera goes through the window; the lanterns hang from beams that are there.

**Only the game or Blender can say:** how it looks and is lit, the frame in which it comes in, the camera in the corners, a controller, the pack's size.

## The home's two mends (`472c395b`), 2026-12-24, 23:10
**Both mends are right, and `home-1b-button` with its new line for a masked cultivator is cleared again.** By reading.
**`home-2-unity` must be cut once more, for one line only:** `faults/use-key-in-the-dark`, cleared for tonight's pack, changes the same line of `Rig.cs` (the use key). In the joined line both stay: `else if (!AbodeHome.Press() && !Ferry.Sailing && !Curtain.Closing && !Hunts.Press() ...`. Put `!Curtain.Closing` before `!AbodeHome.Press()`, so that the key does nothing at home either while the picture goes dark. Cut it when C2b is in main; nothing else of it clashes with tonight's sixteen.
