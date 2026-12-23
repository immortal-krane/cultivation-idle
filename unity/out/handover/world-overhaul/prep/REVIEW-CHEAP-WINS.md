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
