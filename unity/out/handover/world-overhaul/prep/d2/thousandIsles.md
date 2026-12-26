# Thousand Isles: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east of Cloudrest's square, and south (S) of it.

## Must exist first, for structures

**First of all, the stair to the cliff pagoda, which is in the patch.** Dry run, which writes the stair's measure into `sectspans.json`; then `sectspans.py` makes `thousandIslesStair_cliffStair_0` in Blender and it goes into the kit; then the build. Without it the stair can be walked but shows as plain beams. If the stair is changed, make the piece again.

**The way into the wreck** is in [rooms.patch](rooms.patch) (`hullDoor` to `cavernWreckHold`); without that patch the door is only a dark hole. One steps out at 9531, 3015 S, on the planks: they must be solid there, or one lands on the sea bed.

**The pirates' village** (L2499, `pirateRock` and `pirateVillage`) is not in the patch. Its place is kept free: 45 m round 8410, 2826 S. Its line, people, trader and words are in [pirates-village.words.md](pirates-village.words.md), for the coordinator to read and then the owner.

**Grandfather Reef (L2512):** `land-stands.patch` now builds it as a thing that can move. It lies still until a later pack shakes it, and that pack must come after this build.

**Must be in Unity's kit before the build:** from main `wreckBow`, `wreckStern`, `wreckRibs`, `tidePool`, `tideLine`, `driftwoodA`, `driftwoodB`, `stakesRow`, `cageIron`, `cageWicker`, `clothTornRed`, `barnaclesA`, `barnaclesB`, `seaFort`, `hullDoor` with its room `cavernWreckHold`, and the lake pagoda with its roofs closed; from the expansion `netRack`, `boatBench`, `watchTower`.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [rooms.patch](rooms.patch) (once for all lands), then [thousandIsles-plan.patch](thousandIsles-plan.patch), which also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2487 | A small boat from the shore by the Lotus Pavilion to the divers' stage at the wreck, and back. The last place that needed a sword | 9549, 3037 S to 9521, 3011 S |
| L2472 | A pagoda on a shelf above the north shore, with a stair of 46 m up to it and a lane from the north road | 9309, 1682 S, 24 m up; stair from 9296, 1621 S |
| L2497 | The wreck can be gone into: a hole in her side, reached by planks from the divers' stage, and two holds behind it | 9530, 3016 S |
| L2471 | A small sea fort on the headland east of Pearlhaven's harbour, over the way in. One can go up and round its walls; a lane climbs to it from the east road | 9397, 2157 S, 22 m up; lane from 9404, 2287 S, about 145 m |
| L2469 | A wreck in three pieces in the shallows, reached by wading, with crates washed up beside it | 9543, 2262 S |
| L2450 | Two meeting places: Netmend's net yard, with a long table between the racks, and benches, a tea table and lamps at the harbour bell | 8847, 1998 S; 9288, 2265 S |
| L1386 | Tide lines and driftwood on five beaches, and three rock pools | East road, ring island, Pirate Cove, north shore |
| L2223 | Shells grown on both sides of Pearl Quay, seven patches at the water's edge | 9202 and 9208, 2130 to 2142 S |
| L5436 | The pagodas' roofs close under each storey | By the new kit piece alone |

**Partly:** L2454 and L2470, a camp round the hulk: fires, three more tents, stolen goods, two cages, stakes, and a lookout tower at 8424, 2690 S. The five or six people are a pack.

**Comes with the expansion, so not planned again:** the lashed market, Keelrest, the School of Nine Sails, Pearlhaven's own changes, the unlit steps and the nine posts.

## Who gives way

The expansion never moves. None of its places or lanes lies near the new pagoda, the fort, the wreck, the net yard or the cove. The hulk looks for its own place in each build, and its camp goes with it; the tower does not.

## What the check afterwards must show

1. **The pagoda on its shelf, the riskiest part.** Ground is raised and cut to 24 m there. The report must not show the stair as plain beams. Climb it and come down, on foot and mounted; the house at 9283, 1630 S must still have its door and level ground. If not, take out four things together: `cliffPagoda`, `cliffStair`, `cliffLane` and the mound at 9309, 1682 S, with nothing else touched.
2. **The boat to the wreck.** The report must not say "a landing under water". One stands on the divers' stage, not inside the hull, can walk to the figurehead and can sail back. If not, take out `poolShore` and `poolWreck`, always both.
3. **The fort.** The headland is filled by up to 15 m on its harbour side and cut back behind the gate: look at it from Pearl Quay and from the air. The lane should come out at about 22%; its sides are cut or banked by under 2 m. The shelf's own sides are 55 to 70 degrees, so it looks like a cliff or like a heap. Walk in, up, round the walls and out. If it looks heaped, take out three things together: `seaFort`, `fortLane` and the mound at 9397, 2157 S, with the pavilion's own trail left as it is.
4. **The planks and the hole in the wreck.** From the boat along the planks to the hole, in, and out onto the planks again, not into the sea. The hole must show dark, with none of the ship's planks in it. Its frame may stand half a metre over the ship's side; if that shows badly, or the way fails, take out `wreckHold` and `wreckWalk`, always both.
5. The story at night there (touch the figurehead) still works on foot.
6. Wading to the wreck in the east without being carried under.
7. The hulk stands where it stood (8402, 2731 S). If it moved, the tower and the camp must still belong together. The cove's hunt and its king are not hemmed in by tents.
8. The net yard leaves the ways through Netmend free.
9. "NO ROOM FOR" in both "set down by the plan" lines.
10. Ways home (L1151.4): the last report had one person at 9269, 1990 S with something in the way. Read it again.
11. Ways, roads, villages and cameras with no more faults than before.

**Still open:** divers at work (L2465) and the two fishermen who bow at dawn (L2510), both a pack. The water's edge (L4448), a pack for the shader.

## Found in E1's pictures (25 December 2026)
- **The lair's island ends in a cut edge.** From the shore opposite the lair (`stir-isles`, 31 m off) its beach stops in a straight, dark, square ledge above the water: it is the side of the lair's own island piece, not a seam in the ground and not a shadow. When the land is built again, let the beach of that piece run down under the water on every side (its rim at least half a metre below the water line), or lay the ground up over it. Look again from the same place: `unity/out/overhaul/e1/crop-isles.png` is the picture before.
