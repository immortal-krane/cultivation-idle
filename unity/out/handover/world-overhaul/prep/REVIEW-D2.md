# The second round: what is cleared, and in which order it goes on

Read by "clean up lands 1 to 4", from 25 December, against main at `39c55495`. Paper and a compile outside Unity only: **nothing here has been seen in the game.** The first round is `REVIEW-D1.md`.

| # | Draft | Verdict |
| --- | --- | --- |
| 1 | `home-and-sound/home-1-engine` | cleared |
| 2 | `home-and-sound/home-1b-button` | cleared, after 1 |
| 3 | `home-and-sound/home-2-unity` | cleared, after 1 and 2. The hall has to be in the kit first (end of `REVIEW-D1.md`) |
| 4 | `lairs/lairs-unity` | cleared as cut again in `9ec0bca8`, after 3; `lairs/build-set.patch` goes on today's `build.py`. Then the kit, and Frostpeak and Mirage built again |

All four go on in this order and compile together as game, editor and pack with 0 errors, also with any one of them left out. Taken out again, today's files are back byte for byte.

## 4. Rooms behind Whitefang's den and the noon tomb

**What was asked, as read in the code:**

| Asked | Found |
| --- | --- |
| One can always come out | Yes. The way out asks only where one stands: no hour, no terror. One comes out at 2.4 m before the tomb's door and 0.9 m before the den's middle, both clear of what takes one in |
| After a save made inside | Yes. A save made below is kept as standing before the mouth, so it opens outside, also after 13:00 |
| Nobody gets in while the terror fights | Yes, by the rule that is there (`Hunts.Pinned`). While one is below, the terror goes to sleep, and is not set down in sight when one comes out |
| The tomb by the clock, 11:30 to 13:00 | Yes. The sand is all the way down for that whole time |
| An old save never inside an unbuilt room | Yes. No save holds a place below, and a mouth has no way down until its land is built with the room in the kit |
| The save's shape | Not touched |

The nearest other cavern is some 800 m from the tomb and there is none in Frostpeak's plan, so no two caverns lie in each other.

**Went back to structures, and all three are mended in `9ec0bca8`** (what was wrong then):
1. **Two checks in the game stop the clock at 10:00, when the tomb is shut.** `CavernTour.cs` walks into every way underground and would say FAIL "was not taken in" at the tomb. `HuntsTour.cs` with `-lair mirageSands` would say FAIL at "with it dead, the same mouth takes them in"; and its refusal before that would PASS for the wrong reason, since the clock keeps them out and not the terror. Both need noon at this mouth.
2. **No check of its own.** Nothing tries the tomb at 11:00, 12:00 and 13:30, or coming out after 13:00. `PLAN.md` names these for the pictures; they belong in `CavernTour.cs`, so that they fail without the patch.
3. **`build-set.patch` and the hall's `hall/build-set.patch` do not go on together:** both add their line at the same place in `build.py`. One of them has to be cut on the other.

**Small, mended too:** in the condition the hour could be asked before `Hunts.Pinned()`. As it stands, somebody in the shut tomb's doorway with the terror on them is told "Not with a beast at your heels", as if it were open.

**To look at in the first pictures:** where the fade begins at both mouths (the den's dark is a painted cup), and whether walking to the tomb's black wall feels like walking into a wall.

Not tried: Unity, the game, the paper check of the rooms (the author ran it), and the two models, which were only read.

**Read again, `9ec0bca8`:**
- The caverns check stands in the tomb's doorway at 11:00 and 13:30 and must be refused, goes in at 12:00 and walks out at 13:30. It says FAIL if Frostpeak or Mirage is in the game and its room was not entered, so it fails without this patch, and also until those two lands are built again.
- The terror check sets this mouth to noon before it tries the refusal.
- `Hunts.Quiet_` is called by the caverns check alone; the game never calls it. With it no beast is on them in that check, at any cavern. That a terror keeps them out is tried by the terror check, with it awake.
- Small, not in the way: `Quiet_` does not take down a hunt's words that stand on the screen at that moment (`Hush()`), and while `Says` is true nothing below is asked to be looked at. It can only happen if the check starts beside a beast, and would then be a false FAIL.
- Compiled again with the home's three: 0 errors as game, editor and pack. None of the checks has been run in the game.
