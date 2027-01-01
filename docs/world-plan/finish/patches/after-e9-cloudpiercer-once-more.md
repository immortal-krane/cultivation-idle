# after-e9-cloudpiercer-once-more: a stair that goes down, drops on the nets, a tree out of the way

All that is left to build in Cloudpiercer's own plan, in one patch, so that the land is built once. **Not built, not seen.** No new kit piece, no new words, nothing saved.

| What was wrong | The mend |
|---|---|
| **The Stair That Goes Down (E183):** two ready-made stairs, each 38 m long and 10 m high, stood on its level floor and climbed into the open air (`unity/out/e7/r2-cloudpiercer`, stairThatGoesDown-10 and -22). Their foot stones were the "loose stones on the grass". The task counts steps on a stair that one could not go down | One stair goes down the slope to the east: three flights of 2 m with a landing after each, from 97.1 m to 91.1 m. At its foot is a level landing with the door in its rock. The brooms hang on a post at the head, as the words say; the tablet, the seat, the ninth step and the marks of the tasks lie along it |
| **The Dew Garden (E174.1b):** nets, and no drop on them | 140 drops that glint, seven to a net, from half past four to nine in the morning. They are the small lights the places already have (`tips`); under 10 cm they no longer light what is round them |
| **Undercliff:** a pine stands in a townswoman's way at 7753.5/1584 (`ways-clear`: the one thing wrong in this land) | that tree is not planted; nothing else moves |

- **Measured on the land as built:** the ground falls by itself from 97 m to about 91 m over the length of the stair. The twenty net racks all stand where the layout has them, so no drop hangs in the air.
- **Tests, on a copy:** all of `src/steam/checks`, 530 of 530, with the new `stairDown.test.ts` (every piece begins where the one above it ends). The C# was not compiled: three short lines in `School.Motes.cs`.
- **Files:** `shared/world/spots/cloudpiercer.json`, `scripts/spots-layout/cloudpiercer.json`, `Regions/cloudpiercer.json`, `School.Motes.cs`, the test. The layout is changed by hand: if `spots-layout.py` writes it again, the stair and the drops must be put back.
- **Do not split it, and use `git apply` without `-C` or `--3way`:** much in the layout files reads the same. In a first try, as two patches, the stair was put into the Field of Empty Robes and git said nothing. The test finds that.
- **To look at:** the stair from its head and from its foot, by day; that one walks down and up; the door; `brooms`, `tablet` and `landing` can be used. The nets from two metres at half past five.
- **Open:** whether the houses of Old Cloudsaddle look bare (E175.1) needs a picture of a whole room first. The cliff with the straight cut ("near 1240" in `cloud-clear-240`) could not be found by its place in the picture.
