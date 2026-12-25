# Two rooms underground: Whitefang's cave and the noon tomb

By structures, 25 December. The plan is in `prep/KIT-D2.md`, read and agreed by the coordinator. **In the kit since 25 December; no other piece changed. Not synced and not in the game: they go into Unity with the rebuild of Frostpeak and Mirage.** Pictures: `ice-den.jpg`, `noon-tomb.jpg` (Blender's light, not Unity's).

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
| `lairs-unity.patch` | which mouth leads where, the noon rule, the eight lines, and the checks below. Goes on with or without the home patches; if with them, after them |
| `try.sh`, `lairs_check.py` | the check on paper, about two minutes |

## To put them in

1. Done: the coordinator's yes to both pictures; `lairs-unity.patch` read and cleared by cleanup-1-4.
2. Done: `lairs.py`, its two lines in `build.py`, and `build.py -- --set lairs`.
3. Sync, *Check the caverns*, `lairs-unity.patch`.
4. Build **Frostpeak and Mirage** again: a mouth gets its way down when its land is built.
5. In the game:
   - `-savecheck under`: both rooms, in and out. At the tomb it stands in the doorway at 11:00 and at 13:30 and must be refused, goes in at noon, and comes out at 13:30. It sends the beasts home first, since a terror stands before both mouths. Without the way in, or without the noon rule, it says FAIL.
   - `-savecheck hunts -lair mirageSands` and `-lair frostpeak`: refused while the terror fights, let in once it is dead. The tomb is tried at noon, so that it is the terror that keeps them out.

## Not known yet

- The patch compiles outside Unity as game, editor and pack, 0 errors, alone and after the home patches (25 December). Nobody has run its checks or been in either room.
- Where the fade begins at each mouth is measured from the models, not tried. `iceDen` begins at 1.6 m in and not at 2.6 as the plan had it, so that one does not see that its dark is a cup.
- `NoonTomb.cs` said "there is no room in it". The patch corrects that remark.
- The tomb's walls are its own stones, laid one by one: the shared stone has broad pale joints that read as a net. That took it from 9,400 to 24,800 triangles, all of it out of sight until one goes in.
