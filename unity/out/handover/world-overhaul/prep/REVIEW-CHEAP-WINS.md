# Review: smoke, Fen lights, the noon tomb and the boat

By `cleanup-1-4`, 2026-12-22, of `15e60803`. By reading only: nothing applied to a live file, compiled or seen.

**Verdict:** smoke, Fen lights and boat may go in as they are. Mend one thing in the tomb first. I found no compile fault. Nothing touches the save, rewards or pacing.

## To mend first

**The tomb: which way the sand faces** (`NoonTomb.cs`, `Look`, `frame = Quaternion.LookRotation(fore)`).
It takes the door's direction from where one stands. But the builder moves that place when something is in its way (`FoothillsSites.cs`, `StandClear`, the lines that report "is come to from ... degrees round"). A rebuild can then turn the sand through the pillars, with nothing said. Mirage Sands has no tiles on disk as I write, so it seems to be in rebuilding now.
Take the direction from the plan instead (`tombMouth`, `facing` 170), or from the model itself. At the least, show no sand and log a line when the two differ by more than some 5 degrees.

## Answers to the four questions

1. **Can the boat leave a player without a body, or stranded?** No. Every way out of `Leave` comes back into `Sail`, and `Teleport` gives the body back. It runs on the rig, so the landing may go out of the world. No beast can strike meanwhile, no other key acts, and the save takes no place (`Ferry.Sailing` stops all three). It could only stick if the rig itself went, as today.
2. **Can the sand block anything?** No. It has no collider, and the find, the terror and its fight do not ask about it. It is down by 11:30 and stays down until 13:00. If the clock jumps into that hour, it takes two seconds.
3. **Compile faults:** none found.
4. **Frame costs:** the berth is the only one to measure. At its worst it is about 1,800 rays and as many looks at the water in one frame, but most tries end at the first dry spot. If it hitches, try one distance (`off`) a frame.

## Small

- **Boat:** `Berth` looks along two lines, 1.3 m to each side, every 2 m. A thin post in the middle, or between two looks, is not seen. Add the middle line.
- **Tomb:** at the middle of the door the sand ends about 16 cm under the lintel (3.34 m of 3.5), so a black strip may show. Drop the `0.94`.
- **Smoke:** the places of the kiln's, smelters' and restaurant's chimneys agree with the Blender code.

## Order

On a throwaway index of HEAD all four go on after everything in `REVIEW-ORDER.md`, groups 1 to 4. They share no file with each other or with any other draft.

## Read again, mended (`11d83eb1`), 2026-12-22

**All four are cleared, by reading.** Tomb: place and direction now come from the model itself (its name is kept by `KitStreet.Place`, it stands at its own size, and it is looked for again when its tile comes back). Without it there is no sand and one warning. Boat: the middle line is looked at too, and one distance at a time, for some 19 s at the most.

## Found on the way: 16 places are come to from behind (not part of these drafts)

By the build reports on disk, `StandClear` (`FoothillsSites.cs`) set the standing place 180 degrees round, straight behind, at: the Fallen God; Whitefang of the High Pass; the Bride of the Lanterns; the Gate of the Fallen Sect, the Sword-Planted Cliff and the Hollow Swordsman; the Half-Buried Gate, the Queen's Watcher, the Caravan That Arrived and the Thirst That Walks (the noon tomb); the Old Customs House; the Weeping Magistrate; the Elder of All Trees and the Beast Ancestor's Idol; the Mother Tree and the Hanging Garden.

- **Why:** it tries every direction at one distance before it goes half a metre further, so a free spot close behind wins over one a little further out in front.
- **What it does:** the key for a place is offered before "its face", which is counted from this spot (`Folk.Find`), and a terror's lair is this spot (`Hunts.Den`). The path leads to the true front. So at the tomb the terror waits behind it. At a large place the key may not be offered in front.
- **Not seen in the game.** Some of these may have no real front (a tree, a cliff).
- **A mend to weigh:** try the front half first, out to some 10 m further, and only then the rest. It changes where things are in those lands, so it needs them built again, and the checks for finds, terrors and paths. Whoever holds the build decides.
