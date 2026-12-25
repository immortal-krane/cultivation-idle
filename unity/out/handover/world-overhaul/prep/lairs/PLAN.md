# Two rooms underground: Whitefang's cave and the noon tomb

By structures, 25 December. The plan is in `prep/KIT-D2.md`, read and agreed by the coordinator. **Built in Blender, in a copy only. Nothing of it is in the kit or the game.** Pictures: `ice-den.jpg`, `noon-tomb.jpg` (Blender's light, not Unity's).

| Model | Behind | Triangles | Lamps |
| --- | --- | --- | --- |
| `cavernIceDen` | `iceDen`, Frostpeak | 16,160 | 6 |
| `cavernNoonTomb` | `tombMouth`, Mirage Sands | 9,408 | 8 |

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
| `build-set.patch` | two lines in `build.py`: the set, and two colours of icy rock that no other piece uses |
| `lairs-unity.patch` | which mouth leads where, the noon rule, the eight lines |
| `try.sh`, `lairs_check.py` | the check on paper, about two minutes |

## To put them in

1. A yes to the pictures, and `lairs-unity.patch` read and compiled by cleanup-1-4.
2. `lairs.py` and `build-set.patch`, then `build.py -- --set lairs`. Put `kit.json` back in its old order, as after the wayside set.
3. Sync, *Check the caverns*, `lairs-unity.patch`.
4. Build **Frostpeak and Mirage** again: a mouth gets its way down when its land is built.
5. In the game: both ways in; refused while the terror fights; the tomb at 11:00, 12:00 and 13:30, and coming out after 13:00; `every-lair`.

## Not known yet

- Nobody has compiled the patch or been in either room in Unity.
- Where the fade begins at each mouth is measured from the models, not tried. `iceDen` begins at 1.6 m in and not at 2.6 as the plan had it, so that one does not see that its dark is a cup.
- `NoonTomb.cs` said "there is no room in it". The patch corrects that remark.
