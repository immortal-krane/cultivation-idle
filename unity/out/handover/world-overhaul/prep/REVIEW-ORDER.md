# Drafts on the same files, and the order they go in

By `cleanup-1-4`, 2026-12-22. Only drafts not yet in the live code. Look again when a draft changes.

> **2026-12-24: everything below is in the code but `home-1-engine` and `home-2-unity`.** `home-2-unity` no longer fits. What comes after the lands, and in which order: `RUN-LIST-AFTER-LANDS.md`.

| File | Drafts that change it | Order |
| --- | --- | --- |
| `Underground.cs` | `insides-great`, `home-2-unity`, `mine-rock-by-land` | `insides-great` first; the other two either way round |
| `Acts.cs` | `insides-great`, `crafts-elsewhere`, `sit-in-caves` | As written |
| `Rig.cs` | `insides-great`, `home-2-unity` | As written |
| `Hunts.cs` | fights 1, fights 2, `player-motions/2-idle-jobs` | As written |
| `Figure.cs` | fights 1, `player-motions` 1 and 2 | As written; without fights 1 the second does not go on |
| `Walker.cs` | `sky-and-beyond/2-soft-edge`, `player-motions` 1 and 2 | Either way round |
| `SaveCheck.cs` | `living-world` 1, 2 and 3, `player-motions/3-check` | Any order, as of `b48c9588` |
| `Beast.cs` | fights 2; later life in the world, release 4 | Fights first |
| `Herd.cs` | none now; later life in the world, release 4 | After fights |
| `Soundscape.cs` | `sound-1-lands`, `sound-2-actions` | As written |
| `LandSound.cs` (new) | `sound-1-lands`, `sound-5-nature` | As written |
| `SoundFolk.cs` (new) | `sound-4-folk`, `sound-6-fright` | As written; 6 also needs `living-world/1-people-mind` |
| `Cultivation.cs` | `home-2-unity`, `sound-2-actions` | As written |
| `Folk.cs` | `sound-2-actions`, `player-motions/2-idle-jobs` | Either way round |
| `HandSound.cs`, `QiSigns.cs`, `MapScreen.cs`, `unity/.gitignore` | `sound-2-actions` | Alone |
| `FoothillsSites.cs` | `crafts-elsewhere`, `stand-in-front` | As written |
| `Crowd.cs` | `living-world/1-people-mind` | Alone |

**Mended 2026-12-23:** `insides-great` must go in before `mine-rock-by-land` and `sit-in-caves`; after them it no longer fits (`CavernTour.cs`, `Underground.cs`). The order with checks and times: `RUN-LIST-NEXT-ROUND.md`.

**One order that works for the files above:**
1. `insides-great`
2. `home-1-engine`, `home-2-unity`, `sound-1-lands`
3. `crafts-elsewhere`, `star-terrace-name`, `mine-rock-by-land`, `sit-in-caves`
4. `living-world/1-people-mind`
5. fights 1, 2, 3, 4, then `player-motions` 1, 2, 3 (`REVIEW-PLAYER-MOTIONS.md`)
6. `cheap-wins`: `roof-smoke`, `fen-lights`, `noon-tomb`, `boat-leaves`, in any order; they share no file with any other
7. `caves-and-crafts/caverns-kit` (the kit only: `build.py`, `caves.py`), after `insides-great`; also `mill-in-canal` and `insides-parts` before it. It needs `mine-rock-by-land` in the game. Cleared for Blender in a private copy, not yet for the kit: `REVIEW-INSIDES.md`, part 15
8. `living-world/2-fireflies-butterflies`, `living-world/3-small-birds`, any time after `1-people-mind`
9. `sound-2-actions`, `sound-3-monsters`, `sound-4-folk`, `sound-5-nature`, `sound-6-fright`, in that order
10. `living-world/3b-bird-wings`, only after both `3-small-birds` and `home-and-sound/sound-2-actions`: it does not compile without them
11. `sky-and-beyond` 1, 2 and 3, in any order; `DayLight.cs` is also changed by fights 3 (`3-night-figures`), and that goes on after the clouds too. See `REVIEW-SKY-AND-BEYOND.md`

**Tried:** 1 to 4 and 6 in this order, on a throwaway index of HEAD: all go on. The fights were tried apart, on copies of the working files, with the first of life in the world: they go on too. They share no file with 1 to 3.

This says only that the patches fit. It does not say that they compile together, or that they are cleared: see each review.

**Cleared by reading, 2026-12-22:** fights 1 to 4, `living-world/1-people-mind`, `home-and-sound`, `caves-and-crafts`, `cheap-wins`.
