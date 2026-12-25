# Leviathan Coast: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east of Cloudrest's square, and south (S) of it unless north is written (north is above the line of the square).

## Must exist first, for structures

None of these is in the patch, so the land can be built without them; each needs its line there once it is built. Best first.

| Piece | Row | What waits for it |
| --- | --- | --- |
| Houses that lean on the ribs (`boneHut`) | L2210 | A few by Ribstead; the expansion's street of ribs comes first |
| Ribs stained and worn, some sunk, with sand heaped at their feet | L2228 | The Leviathan's Ribs |
| `boneBench`, half-sunk bones | L2212, L2200 | The carver's yard has a mat and loose bones until then |
| `salvageRaft` | L2213 | The hull in Drowning Reach |
| `sailFrame` | L2216 | Tidewatch |
| A cave under the Great Jaw | L2240 | The jaw |

**Must be in Unity's kit before the build:** from main `wreckBow`, `wreckStern`, `wreckRibs`, `tidePool`, `tideLine`, `weedLine`, `driftwoodA`, `driftwoodB`, `saltPan`, `saltShed`, `paperOnStick`, `paperScraps`, `clothTornRed`, `roadShelter`, `hmCoastShed`; from the expansion `driftShrine`, `crabPot`, `netRack`, `saltHeaps`, `brineTubPan`, `woodPile`.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [leviathanCoast-plan.patch](leviathanCoast-plan.patch), which also switches the expansion on in this land (`"spots": ["all"]`). **`prep/faults/tidewatch-channel` is inside this patch: do not put it on as well.**

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| E1-ORDER, Tidewatch's boats | A channel through the bar, 16 m wide and 2.6 m deep, so that the boats lie at the pier again | 10108, 118 north to 10146, 62 north |
| L2211 | A shrine of driftwood under the ribs, with stone lanterns, papers on sticks and what the sea brought it; a lane runs beside the bones, past the carver, about 21 m west of the shrine | Shrine about 10735, 830 north; lane from 10685, 900 to 10731, 765 north |
| L2250 | Three old hulls: ribs on the sand, a stern and a bow in the shallows | 10786, 924; 10818, 890; 10826, 948, all north |
| L1386, L2198, L2225 | Weed, driftwood and tide lines along the black sand, Tide Flats, Ribstead and the ferry shore | Mainly 722 to 1250 north; ferry shore 9150 to 9215, 717 S |
| L2224 | Five rock pools | 10783, 690; 10787, 972; 10778, 1010; 10790, 1026; 10807, 837, all north |
| L2218 | A salt works at Saltgrass: four pans, a shed, two heaps, a tub, wood | 10440 to 10492, 1585 north |
| L2221 | A roof on the open sand with a fire, for whoever is caught by weather | 10768, 752 north |

**Partly:** L2212 and L2200, the carver's yard at 10700, 866 north has a place but nobody at work (a pack). L2249, a hull with crates at 10676, 563 north, with no salvage raft. L2220, bales by the Third Tide Cave at 10554, 435 north.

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
7. Ways, roads, villages and cameras with no more faults than before.

**Still open:** barnacles on posts (L2223; the cards exist, but each post must be measured in Unity). People at work (L2215, L2200), a pack. The straight cut in the foam (L1377, L5600), code. L5598 and L5601 need only pictures. A moving tide (L2242): the owner said not now.
