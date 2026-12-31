# after-e6-vent-cloud: the Ember Vents blow a cloud and not crumpled paper

**Written on 31 December, row E363.1a, from FAULTS.md. NOT PLAYED.** Compile and tests: SET-7.md.

- **What a player saw:** a stack of white hard-edged lumps, and at the end one thin white thread up into the sky.
- **The mend:** the cloud is drawn with the chimneys' smoke, which the game already has: soft puffs, white, going up as high and in the same time (4.5 seconds in 90). It fades where it stands and no longer grows thin. The sparks stay as they were and go out a little before the cloud.
- **Cost:** one draw of 24 puffs for a vent, only while it blows. Not measured; close by, the puffs cover much of the picture.
- **Files:** `Scripts/Game/School.Shown.Things.cs`, `Scripts/Game/Hearths.cs` (one column that somebody else works; the chimneys' own smoke is unchanged). **Switch:** `-papervents` gives today's look. Sounds, times and what the vents do are the same. No land is built for it, no words, nothing in the save.
- **Look at:** the views `emberVents-south` and `-east`, all eight pictures of each, with and without `-papervents`. Also one chimney, to see that house smoke is as it was.
- **If it is too thin or too wide:** the numbers `0.34f` (how wide it begins) and `14f` (how high) in `Vent`.
