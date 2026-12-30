# Review: six small drafts of lands 9 to 12 (`79a6d4f5`)
By `cleanup-1-4`, 2026-12-23. By reading, by trying the patches on copies, and by measuring the 3,657 glowing parts in today's kit models. Nothing was built or run. All six go on today's files together; `fire-light` goes on before or after the clouds and the night figures.

| Draft | Verdict |
| --- | --- |
| `fire-light` | **cleared by reading**, as mended in `bf206947`. The first draft lifted the light out of stone lanterns too |
| `giant-roots` | **cleared by reading**; look at the tree in Blender before the kit takes it |
| `story-check-quay` | **cleared by reading**, as mended in `bf206947` (the height of the boards) |
| `lan-story-save` | **cleared**, can be used at once |
| `isles-halt-and-diver` | **cleared for the dry run**, with two things to read in its report |
| `jungle-lamps` | **cleared**, but only if the camp is still too dark after `fire-light` |

## `fire-light`
The cause is right: a camp fire's light lies 9 cm under the ground. But the ray starts 0.7 m over the light and also takes ground up to 0.7 m **below** it, so it catches lights that are fine today:
- **Every stone lantern.** Its light sits at 0.92 m; the ray starts over its roof (solid to 1.6 m) and puts the light at **2.5 m**, over the lantern, with half as much reach again. They stand in nearly every land.
- **Most glowing ore, herbs and mushrooms** (some 40 kinds): a wide lamp-coloured light 0.9 m over the ground, or at 2.05 m over some crystals.
- Pearl Quay's lamps (3.47 to 4.8 m), the lighthouses, the tide tower, the stockade tower.
- The camp fire itself: its own solid box is 0.5 m high, so the light goes to 1.4 m and not to the 0.9 m meant.

**Way out: lift only a light that is under something.** Start 0.35 m over the light and go down 0.35 m, no further. Measured on the same models: the fire's light goes to 0.9 m; stone lanterns, the quay, the towers and all ore stay as they are. Still lifted, because their light lies under a floor today: the teleport arrays (0.97 to 2.1 m, in a plinth of 1.2 m), some lamps of the bride's shrine and the trial ring, ten kinds of felled glowing wood and the nine-leaf clover. Look at one array, one shrine and one such log at night.

The questions asked: **hanging lanterns** are not lifted by it: eaves, awnings and cloths are shapes for the camera alone, which the ray leaves out. **Ground not loaded yet:** the light then stays where it is until it is given to another lantern. A tile's lanterns and its ground come together, so this should be rare; no mend needed.

## `giant-roots`
- **The number holds.** Today's model ends at -1.0233; -1.02 is 3 mm off, some 4 mm on the tallest tree. Its top does not move either: the new wings draw the same four numbers from the dice as the old, so the crown stays the same. Lands already built keep their size and place.
- **The faces look outwards**, reckoned through: flanks to their own side, the back up. At the last ring the foot (-2.5) lies above the wing's edge (-2.68), so a sliver is inside out there, a metre and a half under the ground. Nobody sees it.
- The wings now come out of the ground up to about 0.6 m further from the trunk, and are not solid, as today.
- **To look at in Blender's picture:** the foot of the trunk, where the old and the new piece of it lie nearly in each other for 0.3 m above the ground.

## `story-check-quay`
Right to begin on the boards: the shore 3.6 m beside them can be walked. But the place is given with height 0. The game looks for a floor from 1 m up first, and the boards lie at 1.35 m; so near the shore it may set the player on the sea's bed **under** them, if the water there is less than 1.15 m deep. *Way out:* `-onto.x, 1.35f, -onto.y`. Then the boards are the first thing it meets.

## `lan-story-save`
Not a weaker check: that the box can be found is still proved in the Southern Wilds' own run, and Lan's line is still asked for in the jungle. It must only never be read as proof of the box.

## `isles-halt-and-diver`
- **The diver:** a terror wakes at 70 m. The point is 100 m from Grandfather Reef, but the search may choose anywhere within 25 m of it, so 75 m at the worst. Read the distance in the dry run: **at least 80 m**, else make `within` 15.
- **Both must be in the report.** The halt may now be looked for only within 3 m, the diver only within 25. If there is no room, the place is left out and the report says so ("no room for ..."); it does not stop the build.

## `jungle-lamps`
The lamp post is used the same way in Soul Valley's towns. The places stay the same, only which thing stands there changes.

## Second reading (`bf206947`)
Both mends are in as asked, and both patches go on today's files. What is said above of `fire-light` and `story-check-quay` is about their first draft. Still to be seen in the game: the night pictures and the quay's PASS, as `AFTER-16-LANDS.md` lists them.

# Two more, for Soul Valley (`21dcf680`)
Read 2026-12-23. By reading, and by throwing the wall's dice again on paper. Nothing was built or run by this session.

| Draft | Verdict |
| --- | --- |
| `rock-specks` | **cleared by reading** |
| `armoury-walls` | **cleared by reading**, as mended in `cbdab28b`. Blender's picture (`structures/emptyArmoury.jpg`, `a6f65f01`) looked at: no fault, the kit may take it. In the game: the plaster is left out of the far model, so see whether the walls change colour noticeably on walking up |

## `rock-specks`
- **Every other land is painted as before.** The sum was only moved into `SteepRock`. It now stops early at a slope of 0.4 or less, where both its parts were nought already. Without "specks" the list is empty.
- **It cannot leak into the next land.** `Specks()` empties the list first, and nothing asks `Paint` between a land's start and that line: only the tiles, the grass, the seams and the far ground do, all later. When the lands are joined there is no field, and `Paint` is not asked.
- **The flood is sound.** Each cell is taken once. A spot that touches a neighbour's tile, or the last row or column, is left as it is, so no seam changes. The two lists take some 30 MB while the land is built, no more.
- **The number may differ**, as its author says. The size also counts the faint rim of a spot (anything over 5% rock), so what goes is a little smaller than 80 m2 of dark rock.
- **To look at:** the small banks get ground colour and, where they were bare rock, some grass. `green-gate-back`, and one road bank near by.

## `armoury-walls`
The shape is good, and the picture shows the ranks from the side as meant. The posts keep their dice, near and far.

**Mended in `cbdab28b`, read again:** the plaster stops 2 cm short at both ends of every length, the dice are as before, and the proof no longer asks for a way through. Its author searched the paper model for faces in one plane and found none left on the walls. What was said of the first draft:

**1. Flicker.** The plaster stands 2.5 cm proud of the wall's faces, but **ends in the very plane where the stone ends**. Wherever a length ends in the open, two colours lie in one plane and flicker. With the draft's own dice that is 9 ends. The corner posts hide five; **four show**: three beside the low lengths (up to 0.64 m high) and one at the doorway, on its east side (0.59 m). The paper drawing cannot show this. Way out: let the plaster stop 2 cm short at the two ends of each length, as the loose top course does already. No dice are touched.

**2. To put right in the text: nobody steps through.** The low lengths are 0.68 m high, and the terrace before them another 0.5 m. The player steps up 0.3 m and cannot jump. So the proof "one can step through the low length" would fail, though nothing is broken. A low wall one looks over is fine; the way in is the front steps. The kit and the land still belong together, or an unseen wall stands over the gap.

**Order:** Blender, `sync-models.mjs`, then Soul Valley's build, as in the run list.
