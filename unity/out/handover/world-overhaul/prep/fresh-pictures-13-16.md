# Fresh pictures of lands 13 to 16, as they are now

Written 2026-12-21. The present pictures are from 12-17 and 12-18, and all four lands were rebuilt after them. This takes 78 new ones **before** the new plans go in, so faults already gone are not chased, and there is a before to lay beside the after.
List: `prep/views/fresh-13-16.txt`. Every line is copied from the land's own list, so the same names (without the land's prefix) come back after the build.

## Run it
From the next good pack, with no other copy of the game and no Unity work going on. About 15 to 20 minutes (guess). From `unity/`:
```bash
bash out/handover/game.sh overhaul/fresh-13-16 -savecheck views -views "$(cygpath -m "$PWD")/out/handover/world-overhaul/prep/views/fresh-13-16.txt"
```
Pictures and `savecheck-views.txt` land in `unity/out/overhaul/fresh-13-16/`. One land only: add `-only fens-` (or `field-`, `cloud-`, `wilds-`). It must say 78 lines and no `Exception`.

If time is short, take the four in bold first (`-only cloud-`).

## What to look for
"Known" faults are cured by the new plan: note only whether they are still there. Anything else is new: write it in the land's sheet before the build.

| Pictures | Known fault | Look for |
| --- | --- | --- |
| **`cloud-seaward-air`, `cloud-longStair`, `cloud-cloudSea`, `cloud-wide`** | none any more | **whole pine woods, no black squares, no dark red smears.** The cause was fixed on 12-17; `longStair` and `wide` have not been taken since |
| `cloud-town-air`, `cloud-arrive`, `cloud-saddle-st1` | black and brown roofs, acid-yellow grass | how the town sits on the saddle |
| `cloud-pine-st1`, `cloud-fields-st1` | log cabins; Azure houses | - |
| `cloud-b-frost`, `cloud-b-kunlun`, `cloud-b-sea` | nothing marks the border | is there room for an arch and a halt; steps in the ground |
| `cloud-stairFoot`, `cloud-monastery`, `cloud-skyHall`, `cloud-wellBridge` | none | good before; still good |
| `cloud-upstruck`, `cloud-hermitage` | alone on lawn | where the path really comes in |
| `cloud-pavilionB-road` | the pavilion is not here yet | is the cloud in view from this road? The pavilion moves here |
| `cloud-seatSea` | none | are there cliffs to the south-west, as the climber's story says? |
| `fens-lamp-air`, `fens-lamp-st1`, `fens-lamp-front`, `fens-lamp-night` | Azure houses on bare mud | - |
| `fens-pale-st1`, `fens-tallow-st1`, `fens-last-st1` | lawn, bamboo, firs | - |
| `fens-wide`, `fens-causeway-air`, `fens-mudflats` | pink trees, flat brown slabs | - |
| `fens-b-tallow`, `fens-b-shore` | nothing marks the border | does the shore lane have room for the narrow arch? |
| `fens-shrine`, `fens-ringEast`, `fens-tree` | bare brown disc | good before; still good |
| `fens-pool-night`, `fens-lanternBridge-night` | lights but no town | how clear the water is today |
| `fens-seawardNorth`, `fens-seawardSouth` | no stair on the sea side | - |
| `fens-southLane` | walkers stuck at (-2180, -5151) | **what stands there: the cause is not known** |
| `field-godAir`, `field-red-air`, `field-wide` | one flat orange-red, pink trees, dark banyans | - |
| `field-arrive`, `field-rest-st1`, `field-iron-st1`, `field-well-st1` | log cabins, firs, cabbages | - |
| `field-b-redDust`, `field-b-mirage`, `field-b-fensShore` | nothing marks the border | hard bands of colour |
| `field-fallenGod`, `field-godHand` | the skull is solid | is the ear side, by the open hand, free for the way in? |
| `field-swordGrave`, `field-lastBanner`, `field-generalsSeat-night`, `field-generalsMound` | red trees before the swords | good before; still good |
| `field-cairn`, `field-seatScarlet` | none | is the cairn uphill and west of the wood, as the story says? |
| `field-seatSand-banner` | no banner here yet | is there open red ground with sand behind, at about 190 m? |
| `wilds-town-air`, `wilds-arrive`, `wilds-watch-st1`, `wilds-watch-st2` | one log cabin 44 times, firs | - |
| `wilds-cord-st1`, `wilds-reed-st1` | Azure houses, bamboo, lawn | - |
| `wilds-wide`, `wilds-gold-air`, `wilds-country2` | pink trees; acid yellow | - |
| `wilds-b-mirage` | jungle up to the sand | - |
| `wilds-gateNorth` | none | the stockade closed, the gate open |
| `wilds-elder-road`, `wilds-stump`, `wilds-idol`, `wilds-redCord` | trees before the thing itself | from which side it is free |
| `wilds-watcher` | trees before it | knots on the bark, a deck with room for a book |
| `wilds-stoneRing`, `wilds-pavCape`, `wilds-seatReeds` | the cape pavilion stands alone | good before; still good |
