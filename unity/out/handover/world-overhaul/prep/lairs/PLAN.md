# Two rooms underground: Whitefang's cave and the noon tomb

By structures, 25 December; the patch cut anew on 28 December for `steam-lore` (`e3b3713d`). Both rooms are in the kit and are made in Unity there (`Rooms/cavernIceDen` and `Rooms/cavernNoonTomb`, 28 December 08:22). **Not in the game yet: only the patch is missing. No land is built again for it.** Pictures: `ice-den.jpg`, `noon-tomb.jpg` (Blender's light, not Unity's).

| Model | Behind | Triangles | Lamps |
| --- | --- | --- | --- |
| `cavernIceDen` | `iceDen`, Frostpeak | 16,160 | 6 |
| `cavernNoonTomb` | `tombMouth`, Mirage Sands | 24,762 | 8 |

## The eight lines

The coordinator said yes to them on 25 December. They stand in `lairs-unity.patch`, and on the owner's list to read.

**Whitefang's cave**
1. *Look at the wall.* Rubbed smooth on both sides, as high as your shoulder. Something goes in and out here, and it only just fits.
2. *Look at the ring in the ice.* Its own weight wore this into the ice, turn upon turn. It lies down in the same place every winter.
3. *Look at the skin.* Last year's skin, shed whole and torn in two places. You could crawl through it.
4. *Look at the cairn.* A pack, a rope, two staffs, and a cairn as high as your hip. This is the last one. They built it in here.

**The noon tomb**
1. *Look into the jars.* Water jars, more than thirty of them. Every one is dry.
2. *Look at the water skins.* Caravan skins, hung up in a row. Not one of them has a hole in it.
3. *Look at the floor.* A path worn into the stone, round and round the dry basin. One pair of feet made it.
4. *Look at the lid.* The scratches are on the underside. It was pushed off from inside.

## Going in and coming out

- The terror is met outside, as before. Nobody can go in while it fights them; that rule is there already.
- The tomb lets one in from 11:30 to 13:00, **by the clock**. Not by the sand: the sand sinks for whoever stands in the doorway, at any hour, and would have let them in at midnight.
- Coming out has no condition at any hour, in either room.

## Files

| File | What |
| --- | --- |
| `lairs.py` | both rooms. Goes to `art/blender/steamkit/` |
| `build-set.patch` | two lines in `build.py`: the set, and two colours of icy rock that no other piece uses. **Cut on the hall's line, which is in the kit since `e2e10581`: the hall first, then this** |
| `lairs-unity.patch` | `Lairs.cs` gives the two mouths their way in while the game runs, found by the terror's own lair; the noon rule, the eight lines, and the check `LairTour.cs`. For `steam-lore`; two new files, seven changed |
| `try.sh`, `lairs_check.py` | the check on paper, about two minutes |

## To put them in

1. `git apply unity/out/handover/world-overhaul/prep/lairs/lairs-unity.patch` in `steam-lore`; Unity makes the two new files' `.meta`. Nothing else is to be made there: no land, no room, no map.
2. In the pack:
   - `-savecheck lairs [-shots]` (about five minutes, guessed): both rooms twice, with a journey to the Foothills between. In at the mouth, the four things read, a save made there kept at the mouth, out again. The tomb must refuse at 11:00 and at 13:30, lets one in at noon and out at 13:30. The first line must say `0 wrong`, and four lines PASS.
   - `-savecheck hunts -lair frostpeak` and `-lair mirageSands`: refused while the terror fights, let in once it is dead. An untried refusal is only a LOOK line there: look for the PASS line "… in the mouth of … and it does not take them in" in both lands.
   - The picture `lair-cavernIceDen-1-mouth.png`: `iceDenFront` stands on the same spot. By its measures it leaves the way free; nobody has walked it.
3. If it is not sound: take the patch out again. Nothing in the built lands or in a save knows of it.

Only these two mouths: Frostpeak has three more of `iceDen` (the Blue Throat, and two at Winter Seal Hermitage), Red Dust one more of `tombMouth`. None of them is at a terror's lair, and the check says so if another mouth ever leads to one of the two rooms.

## Not known yet

- Read and cleared by cleanup-1-4 on 28 December.
- The tomb is open for 90 seconds of real time with the terror before it, so one mostly beats it first and then waits for noon. At other hours nothing says why the door stays shut; a short line could come later.
- The patch compiles outside Unity against `steam-lore` as game and editor, 0 errors (28 December). Nobody has run its check or been in either room.
- Where the fade begins at each mouth is measured from the models, not tried. `iceDen` begins at 1.6 m in and not at 2.6 as the plan had it, so that one does not see that its dark is a cup.
- `NoonTomb.cs` said "there is no room in it". The patch corrects that remark.
- The tomb's walls are its own stones, laid one by one: the shared stone has broad pale joints that read as a net. That took it from 9,400 to 24,800 triangles, all of it out of sight until one goes in.
