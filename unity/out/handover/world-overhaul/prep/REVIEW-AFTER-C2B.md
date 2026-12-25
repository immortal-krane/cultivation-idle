# The five mends after C2b (`847fabb2`), read 25 December 2026, 00:30

By `cleanup-1-4`, by reading. Nothing was compiled, run or seen by me. All five go on today's main together, in the order of the table, on a throwaway index.

| Draft in `faults/` | Verdict |
| --- | --- |
| `mount-clear-of-things` | **cleared** as cut again (`25b4c831`) |
| `lanterns-off-the-wall` | **cleared** as cut again (`25b4c831`); look at a lantern in a tight corner, which gets dim |
| `stranger-stands-clear` | **cleared** |
| `mount-driven-off` | **cleared**; its last hole is mended in `mount-clear-of-things` (1 below) |
| `planted-swords` | **cleared** |

**`doors-check-guard` and `folk-check-wait`** (checks only, from lands-13-16): **both cleared.** The first sets the player down 9 m before the guard, back to him, until he is shown: the camera, 6.5 m behind the player, then has him 2.5 m behind it, on open ground too. (Turning round at 3.2 m, as it first was, left him in the picture.) The second gives a land's first talk up to 4 s more, as `StoryTour` does; if the line still FAILs, it is a real fault. Their try on a copy of C2b is told in `C2-LIST.md`.

## To mend (all four done in `25b4c831`)
**`mount-clear-of-things`**
1. `Rig.cs`, both places: where `Park` finds nothing, the old fallback sets the mount down without ending the walk of getting off, so there it still slides back to where they got off. `mount.ReturnTo(side, ...)` instead of `SetPositionAndRotation` ends it.
2. `Put` does not ask `Barred`, as `Behind` does: the ring of 4.5 to 12 m can stand it in another house's doorway or on a stair.
3. `ActsTour`: `Clear` is asked at one moment. Somebody passing by, or the mount on its few steps aside, is a FAIL without a fault. Wait up to 3 s for it to be clear, then judge.

**`lanterns-off-the-wall`**
- The share is reckoned from the nearest wall only, and `go` stops 0.3 m before whatever stands opposite. In a corner (0.35 m from one wall, 0.5 m from the other) the second wall still gets 3.5 / 0.5² = 14, and in a lane 1.5 m wide the opposite wall the same: more than the check's own 9. Way out: in a lane stop half way between the two; and take the share from the nearest wall round the place where the light ends up, not from the one it left.
- Known, no fault: a few lanterns hung together give a wall up to twice 3.5.

## The author's questions
- **The door:** beside it, 2.6 m or more along the wall; the last choice is 6.5 m straight out, which leaves the way in free.
- **Fewer places by the player:** only those whose tail or wings would lie on them; the first ones, 2.4 m to the side, all stay.
- **Moving at once while they work:** right. It does not go to and fro, since a place it walks to is one its tail leaves free.
- **The swords:** the strip lies straight before the cliff (its stand is 16 m out, on the same line), and the cliff's own words begin 9 m out, so they do not take the key from each other.

**Only the game can say:** how the light looks, and the sound of the sword.

## Seen on the way
Fights 6: `2-terrors-habits` had stopped going on, by one line among the imports of `src/steam/engine.ts`. Cut again (`a23b25cc`) with no other change: both patches go on today's main, also with the five above, and stay cleared. They wait for the owner's yes. The home: `home-1-engine` and `home-2-unity` as already told.
