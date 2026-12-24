# Undergrounds: the insides under hills, tombs, the sea and a lake (24 December)

28 insides and one small piece (`coolWallPlug`). Pictures: `UNDERGROUND.jpg`, two of each. **Seen only in Blender. Not yet in Unity, not played.**

- Code: `undergrounds.py` (the set), `underparts.py` (shared parts), `cave_<land>.py`. In `cave_kunlun.py` and `cave_fallenBattlefield.py` the old mines are as they were; the new inside is added below them
- Build: `steamkit/build.py --set undergrounds`. In the kit now: 28 `cavern_<place>.glb`, `coolWallPlug.glb`, `steamKit_undergrounds.png`, `sets/undergrounds.json`. `kit.json` and everything older is byte for byte as before
- Two small hooks in `build.py`: the set's name, and a line that gives a set its own rock colours
- Checked by script for all 28: the shell has no holes, every named spot is inside it, one can walk from the way in to each spot, the headroom fits. Largest mesh 64,374 points (limit 65,535), so add nothing to `streetBehindTheGate`

## The list

Size is width x length x height in metres. Spots: people / things / task marks / places for a crowd.

| Place | Size | Triangles | Spots | What is in it |
| --- | --- | --- | --- | --- |
| Willowmere `sluiceUnderTheDyke` | 67 x 79 x 12 | 32,822 | 0/3/16/0 | brick tunnels in a ring, three gates with wheels |
| Willowmere `tipsyHeron` | 10 x 58 x 6 | 28,220 | 1/4/4/0 | cellar stair, vaults of jars |
| Willowmere `roofsBelow` | 26 x 62 x 9 | 17,906 | 1/6/27/0 | the dry room, a stair through the water, the street: shop, school, kitchen, dry fourth room, two shut houses |
| Mirage Sands `yongsha` | 29 x 63 x 19 | 26,776 | 3/2/18/0 | First Street, the library, the dark lane, the guards |
| Mirage Sands `coolCellar` | 13 x 47 x 7 | 11,082 | 5/4/7/5 | teahouse below ground, sleeping rooms, the ice well |
| Mirage Sands `waterUnderTheSand` | 51 x 58 x 16 | 20,188 | 1/3/6/0 | well shaft, water channels, the parting basin |
| Blackwind Marsh `coldRow` | 53 x 22 x 5 | 12,028 | 5/2/13/8 | nine caves in one hill, joined behind |
| Blackwind Marsh `tombOfTheNinthSerpent` | 14 x 45 x 8 | 9,994 | 0/2/12/0 | rooms of coiled serpents, the dry pool |
| Red Dust `dryAqueduct` | 14 x 66 x 10 | 7,590 | 3/2/20/0 | the tinkers' tank, two breaks, the keeper's room, the sluice |
| Red Dust `tombOfTheTollSaint` | 18 x 29 x 6 | 4,805 | 0/2/8/0 | six rooms, four doors |
| Thousand Isles `unlitSteps` | 35 x 54 x 8 | 20,366 | 4/2/8/6 | the boat cave, the shelf of shoes, the baker's store |
| Thousand Isles `pearlStair` | 36 x 65 x 18 | 26,712 | 5/2/8/4 | shell stair, gate, hall, singing rooms, garden |
| Thousand Isles `tideLockTomb` | 17 x 44 x 14 | 6,864 | 0/5/11/0 | round door, three wheels, the coffin boat |
| Thousand Isles `lung` | 14 x 69 x 8 | 11,188 | 0/1/8/0 | three chambers of a tidal cave |
| Cloudpiercer `sunkenStream` | 25 x 97 x 8 | 18,901 | 1/1/7/0 | dark river, chain, rope, holes; a shelf behind the fall |
| Southern Wilds `drumHoles` | 43 x 37 x 8 | 21,877 | 0/4/5/0 | five sea holes, a dry gallery behind |
| Southern Wilds `galleryOfHands` | 21 x 83 x 7 | 12,302 | 0/3/3/0 | three rooms, footprints, blank walls |
| Southern Wilds `barrowOfTheWoodsBride` | 19 x 26 x 5 | 10,846 | 0/4/4/0 | loom, stores, bed, a window of roots |
| Venom Jungle `greenEar` | 13 x 24 x 4 | 9,788 | 0/3/6/0 | behind a waterfall: mat, shelves of gourds, the seated figure |
| Venom Jungle `envoysTomb` | 20 x 33 x 7 | 7,858 | 0/3/6/0 | seven rooms, the stone clerk, the chairs |
| Venom Jungle `tombWithItsDoorOutside` | 16 x 25 x 11 | 6,835 | 0/4/0/0 | three guard rooms, the coffin's garden |
| Ghostlight Fens `candleCellar` | 21 x 36 x 6 | 7,919 | 4/1/1/1 | five dry rooms, a tunnel to the creek |
| Ghostlight Fens `barrowThatFloats` | 7 x 21 x 3 | 9,780 | 0/2/0/0 | passage, twelve clay oarsmen, Rao Duzi's room |
| Frostpeak `blueThroat` | 23 x 81 x 18 | 10,290 | 0/2/7/0 | ice tunnel, a glove and a leaf in the ice |
| Leviathan Coast `thirdTideCave` | 12 x 79 x 10 | 15,245 | 0/1/3/0 | sea cave, the cradle of whalebone |
| Leviathan Coast `streetBehindTheGate` | 24 x 66 x 15 | 41,665 | 0/4/6/0 | the gate, nine houses, nine lamps; the third and seventh are open |
| Kunlun `wellDiggersHouse` | 11 x 21 x 17 | 5,870 | 0/0/4/0 | the bottom of the ninth well |
| Fallen Battlefield `sappersTown` | 35 x 63 x 15 | 24,619 | 0/5/8/0 | two tunnels that meet, mess, chapel, letters, water |

## Not made here

- `hallOfLevelWater`: not under water in the words. It stands out of the marsh and its floors come out as the water falls. Its buildings are in `wildmire.py` already
- `barrowRooms` in `wildmire.py` is a loose room that the game cannot enter. `cavern_barrowThatFloats` is the one to use; `barrowRooms` can be dropped
- The Grotto Door only gives a secret realm, and the Soul Kilns need five mouths round a yard: neither needs an inside

## Ways in

By `Editor/LandInsides.cs`, a place without a mouth of its own gets cellar doors or a stone stair on the nearest firm ground. For the sunken ones that is far off. Better, with `"down": { "at": [e, n], "facing": f }` in the layout:

| Place | At the surface |
| --- | --- |
| `roofsBelow` | `lakeBoatOars` tied to the one roof with a light in it; the way down is that window |
| `streetBehindTheGate` | end of a `pier`, a boat beside it, a rope over the side (`guideRopePost`). `drownedGate` is what one sees out at sea |
| `pearlStair` | end of the `pearlQuay`, or the `needleLedge` nearest the crack in the sea; `diversHouse` beside it |
| `thirdTideCave`, `sunkenStream`, `drumHoles`, `galleryOfHands`, `greenEar`, `lung`, `unlitSteps` | `caveMouth`: no such model yet, `caveDen` stands in. `caveSpring` suits the Sunken Stream and the Green Ear better |
| `sappersTown` | `tunnelMouth`: no model yet, `mineMouth` stands in |
| `barrowOfTheWoodsBride` | `brideBarrow` |
| `barrowThatFloats` | `floatingBarrow` with `tombMouth` at its `door` |
| `blueThroat` | `iceDen` |
| the other tombs | `tombMouth` |

## Do people, things and marks work in a cavern in Unity?

**In the version before tonight: no.** `Errand.cs`, `Errand.Slips.cs` and `Folk.cs` stopped as soon as one was underground, and everybody stood at a place on the surface.
**Tonight's Unity helper has written it** (`School.Inside.cs`, `Editor/LandInsides.cs`, changes in `RoomPlan.cs`, `School.cs`, `Errand.cs`, `Folk.cs`, `Underground.cs`). It looks things up by the names of these spots. I read it and it fits; it has not been run.

Names: every person, thing, mark, change and event that a layout calls `inside` has a spot of that name, for 22 places. The other six (`sluiceUnderTheDyke`, `tipsyHeron`, `roofsBelow`, `greenEar`, `envoysTomb`, `tombWithItsDoorOutside`) had no `inside` in their layouts when I looked, as those two lands had not been laid out again. Check them after that.

Still for the Unity writer:

1. Lights have an `id` that the game does not use yet: `lamp1` and on, `sea`, and `dim` (dark until one brings a light, if wanted)
2. Doors, gates and wheels are part of one mesh and do not move. `coolWallPlug` is a loose piece, for the hole at the mark `stones` in the Tipsy Heron
3. Water that rises and falls (Lung, Tide-Lock Tomb, the aqueduct) is still. So is falling water
4. `reef`, `guard` and `swell` of the Unlit Steps belong out in the boat. They stand at the quay's edge until there is such a journey

## For the owner

- **Plain panels that wait for your pictures:** Yongsha's wall of fish; the painted sea in the Tide-Lock Tomb (three panels); nine small red hands in the Drum Holes; five walls and the fawn in the Gallery of Hands
- **Shorter than the words:** the Sappers' Town (600 m), the Water under the Sand (2 km), the sluice tunnels (180 m) and the Sunken Stream (120 m). Yongsha is its first street and what joins it, not the city. The Pearl Stair has eight rooms, not fourteen
- Writing on walls is strokes that nobody can read. No words were added
