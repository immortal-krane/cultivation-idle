# Thousand Isles: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east of Cloudrest's square, and south (S) of it.

## Must exist first, for structures

**First of all, the stair to the cliff pagoda, which is in the patch.** Dry run, which writes the stair's measure into `sectspans.json`; then `sectspans.py` makes `thousandIslesStair_cliffStair_0` in Blender and it goes into the kit; then the build. Without it the stair can be walked but shows as plain beams. If the stair is changed, make the piece again.

The rest is not in the patch, so the land can be built without it; each needs its line there once it is built. Best first.

| Piece | Row | What waits for it |
| --- | --- | --- |
| Two holds inside the wreck, with light through the ribs | L2497 | The Wreck Pool, now that a boat goes there |
| `seaFort` | L2471 | The headland over Pearlhaven's channel |
| A pirates' village in a hollow rock | L2499 | Behind the Pirate Cove; dear |

**Grandfather Reef (L2512):** `land-stands.patch` now builds it as a thing that can move. It lies still until a later pack shakes it, and that pack must come after this build.

**Must be in Unity's kit before the build:** from main `wreckBow`, `wreckStern`, `wreckRibs`, `tidePool`, `tideLine`, `driftwoodA`, `driftwoodB`, `stakesRow`, `cageIron`, `cageWicker`, `clothTornRed`, and the lake pagoda with its roofs closed; from the expansion `netRack`, `boatBench`, `watchTower`.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [thousandIsles-plan.patch](thousandIsles-plan.patch), which also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2487 | A small boat from the shore by the Lotus Pavilion to the divers' stage at the wreck, and back. The last place that needed a sword | 9549, 3037 S to 9521, 3011 S |
| L2472 | A pagoda on a shelf above the north shore, with a stair of 46 m up to it and a lane from the north road | 9309, 1682 S, 24 m up; stair from 9296, 1621 S |
| L2469 | A wreck in three pieces in the shallows, reached by wading, with crates washed up beside it | 9543, 2262 S |
| L2450 | Two meeting places: Netmend's net yard, with a long table between the racks, and benches, a tea table and lamps at the harbour bell | 8847, 1998 S; 9288, 2265 S |
| L1386 | Tide lines and driftwood on five beaches, and three rock pools | East road, ring island, Pirate Cove, north shore |
| L5436 | The pagodas' roofs close under each storey | By the new kit piece alone |

**Partly:** L2454 and L2470, a camp round the hulk: fires, three more tents, stolen goods, two cages, stakes, and a lookout tower at 8424, 2690 S. The five or six people are a pack.

**Comes with the expansion, so not planned again:** the lashed market, Keelrest, the School of Nine Sails, Pearlhaven's own changes, the unlit steps and the nine posts.

## Who gives way

The expansion never moves. None of its places or lanes lies near the new pagoda, the wreck, the net yard or the cove. The hulk looks for its own place in each build, and its camp goes with it; the tower does not.

## What the check afterwards must show

1. **The pagoda on its shelf, the riskiest part.** Ground is raised and cut to 24 m there. The report must not show the stair as plain beams. Climb it and come down, on foot and mounted; the house at 9283, 1630 S must still have its door and level ground. If not, take out four things together: `cliffPagoda`, `cliffStair`, `cliffLane` and the mound at 9309, 1682 S, with nothing else touched.
2. **The boat to the wreck.** The report must not say "a landing under water". One stands on the divers' stage, not inside the hull, can walk to the figurehead and can sail back. If not, take out `poolShore` and `poolWreck`, always both.
3. The story at night there (touch the figurehead) still works on foot.
4. Wading to the wreck in the east without being carried under.
5. The hulk stands where it stood (8402, 2731 S). If it moved, the tower and the camp must still belong together. The cove's hunt and its king are not hemmed in by tents.
6. The net yard leaves the ways through Netmend free.
7. "NO ROOM FOR" in both "set down by the plan" lines.
8. Ways home (L1151.4): the last report had one person at 9269, 1990 S with something in the way. Read it again.
9. Ways, roads, villages and cameras with no more faults than before.

**Still open:** divers at work (L2465) and the two fishermen who bow at dawn (L2510), both a pack. The water's edge (L4448), a pack for the shader.
