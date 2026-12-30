# Leviathan Coast: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east of Cloudrest's square, and south (S) of it unless north is written (north is above the line of the square).

## Must exist first, for structures

All built (sets four and five) and now in the patch.

`ribSands` stands on the spot of `leviathanRibs` by the key `"on"`, which is in [land-stands.patch](land-stands.patch). The cave behind `mouthJaw` is in [rooms.patch](rooms.patch); without that patch the way in under the jaw is a dark hole that leads nowhere.

**Must be in Unity's kit before the build:** from main `wreckBow`, `wreckStern`, `wreckRibs`, `tidePool`, `tideLine`, `weedLine`, `driftwoodA`, `driftwoodB`, `saltPan`, `saltShed`, `paperOnStick`, `paperScraps`, `clothTornRed`, `roadShelter`, `hmCoastShed`, `boneHut`, `boneBench`, `sailFrame`, `salvageRaft`, `bonesSunkA`, `bonesSunkB`, `ribSands`, `barnaclesA`, `barnaclesB`, `mouthJaw` with its room `cavernJaw`; from the expansion `driftShrine`, `crabPot`, `netRack`, `saltHeaps`, `brineTubPan`, `woodPile`.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [rooms.patch](rooms.patch) (once for all lands), then [leviathanCoast-plan.patch](leviathanCoast-plan.patch), which also switches the expansion on in this land (`"spots": ["all"]`). **`prep/faults/tidewatch-channel` is inside this patch: do not put it on as well.**

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| E1-ORDER, Tidewatch's boats | A channel through the bar, 16 m wide and 2.6 m deep, so that the boats lie at the pier again | 10108, 118 north to 10146, 62 north |
| L2211 | A shrine of driftwood under the ribs, with stone lanterns, papers on sticks and what the sea brought it; a lane runs beside the bones, past the carver, about 21 m west of the shrine | Shrine about 10735, 830 north; lane from 10685, 900 to 10731, 765 north |
| L2250 | Three old hulls: ribs on the sand, a stern and a bow in the shallows | 10786, 924; 10818, 890; 10826, 948, all north |
| L1386, L2198, L2225 | Weed, driftwood and tide lines along the black sand, Tide Flats, Ribstead and the ferry shore | Mainly 722 to 1250 north; ferry shore 9150 to 9215, 717 S |
| L2224 | Five rock pools | 10783, 690; 10787, 972; 10778, 1010; 10790, 1026; 10807, 837, all north |
| L2218 | A salt works at Saltgrass: four pans, a shed, two heaps, a tub, wood | 10440 to 10492, 1585 north |
| L2240 | A cave under the Great Jaw: a low mound of sand covers the lip of the lower jaw, one walks over it between the teeth and down at the back of the skull | 10727, 796 north |
| L2210 | Two huts of bone and hide by the ribs, open to the land | 10761, 846 and 10760, 868, both north |
| L2228 | Sand heaped at each rib's foot, and the stains of the tide on it | On the ribs, 10735, 850 north |
| L2212 | The carver's bench with a half-made comb, in the yard by the shed | 10707, 858 north |
| L2213 | A raft with a winch and what it has lifted, in water one can wade | 10694, 536 north, 32 m from the hull |
| L2216 | A sail on a frame, half mended | Tidewatch, 9927, 292 north |
| L2223 | Shells grown in the Sea Gate's passage, six patches at the water's edge | 10152, 56 north |
| L2221 | A roof on the open sand with a fire, for whoever is caught by weather | 10768, 752 north |

**Partly:** L2200, three lots of half-sunk bones (10768, 880; 10757, 742; 10772, 905, all north) and the yard at 10700, 866 north, but nobody at work (a pack). L2249, a hull with crates at 10676, 563 north; its tale is a pack. L2220, bales by the Third Tide Cave at 10554, 435 north.

**Comes with the expansion, so not planned again:** Ribstead's street of ribs, the weighing house, the ship on the hill, the shed skins' pools, the Third Tide Cave and the boat of the man who owes.

## Who gives way

The expansion never moves. My pieces keep at least 2 m from its lanes; the new lane ends at 765 north, clear of the jaw's lamps. One salt pan was left out for want of room. Two views, toward the ribs, keep trees out and move nothing.

## What the check afterwards must show

1. **The channel, the riskiest part.** The boats check's LOOK line says whether the boats lie at the pier. Walk the bar on both sides: nobody may be caught in the cut. If it goes wrong, take out the channel's one entry in `"marsh"`; the rest stands without it.
2. **The lane beside the ribs.** It climbs at up to 1 in 5. If it cuts the sand badly, take out `bonesWay` and leave the shrine.
3. The hulls: they stand out of the water, and the fight where the sea draws back is not touched by them. If it is, take out the stern and the bow.
4. "NO ROOM FOR" in both "set down by the plan" lines, and the line that says what ground was levelled.
5. The hunts, seats and marks in the same places as before.
6. The salt works: four pans level, not stepped, and Saltgrass's people still reach their doors.
7. **The cave under the jaw:** the rock is hidden by the skull from outside, one walks in over the mound of sand at the snout and out again the same way, and the chest at 10724, 786 north can still be reached. If not, take out `jawCave` and the mound at 10730, 777 north.
8. The new pieces: no hut across the lane beside the bones, the raft level on the water with its deck in reach from it, the shells flat on the gate's stone and no boat caught there, the sail's frame in nobody's yard.
9. Ways, roads, villages and cameras with no more faults than before.

**Still open:** barnacles on the stacks and on wooden posts (round and uneven, so each must be measured in Unity). People at work (L2215, L2200), a pack. The straight cut in the foam (L1377, L5600), code. L5598 and L5601 need only pictures. A moving tide (L2242): the owner said not now.
