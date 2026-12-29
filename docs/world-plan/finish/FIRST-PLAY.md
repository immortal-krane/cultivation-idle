# First play of the expansion's first pack (World-e1, 28 December 2026)

Pack: 35 minutes, 0 errors, 5.6 GB, 2,360 scenes, none torn. Throwaway accounts only.
Said by: X = the expansion, L3 = ex-lands-3 on the pictures. A fault leaves this list only with where it was mended and in which pack it was seen mended.

## Faults

| # | Where | What | Whose, how |
| --- | --- | --- | --- |
| 1 | Soul Valley, The Master's Tower | the dark house right of the steps hangs over the slope at its front right corner, a gap under the plinth (L3, seen by X) | layout: the house to the slope or stone under it |
| 2 | 14 of the 73 houses | nothing was put in: they still read as homes (Frostpeak's bath counts the water jar as its pool) | written, tried on the real rooms outside Unity: 13 of 14 get their telling piece, the other 60 unchanged (`patches/x-houses-telling-piece.patch`); Cloudrest's bounty office has no room for one. Not seen in the game |
| 3 | rooms everywhere | 80 warnings "BoxCollider does not support negative scale" in Azure's round alone: pieces in mirrored rooms and shop doors | RoomDress: set the piece down outside the mirrored parent |
| 4 | the winged tiger | the tip of its tail goes through the ground and comes up behind it, on snow and on planks | the mount's standing motion; is it so in main as well? |
| 5 | Frostpeak | three lanes stop at a stair: The Nine Hundredth Step (-240.9/1951.9), The Elder's Larder (4208/2006), The Blue Throat (5754/2991, and falls on the way back) | layout |
| 6 | Frostpeak | three townspeople's walks touch something (two at new places, one in Frostmarch Hold) | find out what |
| 7 | places by a border: `willowmere:shrineOfTheWhisker`, `venomJungle:rustwater`, `redDust:dustDevilsParliament`, `kunlun:ropeBasketLibrary`, `azureFoothills:azureSeclusion`, `leviathanCoast:orderBrokenOar`; and where one is set down over the border: `keelrest`, `envoysTomb`, `fordkeepersRest`, `orderVermilionInk`, `orderSunkenDrum` | the game goes by the land of the tile under one's feet, so the place's people and pages are gone for a player who stands over the line; the places tour then lost all later places of the land as well (said by prep-6-8, the cause found by X) | School: within the reach of a place its own land stays in charge; PlacesTour asks for the place's land |

**What the places tour does not prove:** it presses only works, not tasks, and only at 10 in the morning. So tonight's PASS lines mean: one is set down on dry ground and the pages open. No task is played by it. `patches/tour-plays-tasks.patch` does that from the second pack on.

## To look at again

- Red Dust, the auction house as a debating hall: not a missing door, I asked for the wrong name (great buildings say their use: `auctionHouse (auction) at 2356 E`). To be walked through in the next round.
- Cloudrest, `resCommonE` at 54/-176: "The wall of bounties" is offered, a stove and a bed are seen, no board. The report said NO PLACE for the shelf.
- Coldforge, the smithy's upper floor: the part in the picture is bare.
- The boat of the five: only there once the step `harpoon` at the House Under the Pines is done, so rightly absent on a new account. To be proved by playing that step (E397.1e).
- The six houses from the street at eye height, 8 m before the door, with the sign; one picture from the keeper's place; one of its page.
- Lowthaw's pond (`3945 664 4 316 12`), Warm Snow Hermitage from lower down.

## From the places tour, seen by L3 on about 130 pictures and looked at again by X

No place stands in the air, in water or without its buildings.

- **8. Fallen Battlefield, Pickers' Row:** the earth roof of the dugout by the way in is a flat bright green on red ground (`dugTurf` in wildsouth.py). Dry red-brown instead; structures, with the next kit.
- **9. Ghostlight Fens, the Candle Cellar:** a plain brown open box by the burnt posts; it reads as a crate, not as a cellar's mouth.
- **10. Soul Valley, Lantern-Vixen Wood:** a black picture and the only true FAIL ("set down there"): the first place of its tour. To be played once more by itself.
- Ember, the Salamander's Ember Tomb: one picture towards 5681/-1268 (E364.1c).
- Four order houses (Red Ladle, Vermilion Ink, Sunken Drum, Nightwater) stand in the land and the engine does not know them: known, they wait behind their gate.
- **11. Blackwind Marsh, the Poison Eaters' Raft and the Eel-Lantern Market:** one is set down on the lake's bed under the rafts, or deep in the water. `patches/not-under-the-raft.patch` (Rig.cs), and a way in on the deck where the layout has room.
- **12. Beasts that should sleep stand awake** (the three crocodiles at the Basking Banks, the serpent at the Shed Skins): bodies without legs have no lying pose. After Thursday, unless somebody has it.
- Frostpeak, Thunder Iron, "three dark frames": no fault. They are lifting stones with a grip hole, in three sizes, by the Weight House.
- Coast, the Woman Who Fishes Without a Line: set down in the sea, her marks are 12 m up on the stack (10709/1509); one is meant to fly there. One picture from the top.

## Second checks of the lands (number 85), as they come

- **Frostpeak:** 210 lone ways, 0 cut short; 4 roads cut short at 3 lanes, mended in the plans, not built.
- **Ember Wastes:** 172 lone ways, 3 cut short; 198 roads, 6 cut short, all at the lane to Twin Basin Baths. It gets a course along the slope in place of one flight; in the plans, not built. 0 of 658 people without a way home. No room is newly wrong.
- **Blackwind Marsh:** 322 lone ways, 208 roads, 1 cut short by 0.6 m (Rope Shrine). The Drowned Shrine's walk ends at its offering jar, which is meant to be there. 21 rooms wrong, 30 before; one new: `stiltHouseB` at -2712/-3279, turned with its house.
- **Soul Valley:** 170 lone ways, 3 cut short, all at the Master's Tower's stairs: its landing now gets level ground under it; in the plans, not built. 276 roads, 2 cut short (Lip Where Names Come Back, Array Works). 0 of 345 open buildings wrong. 0 of 210 people without a way home.

## Under the ground (tour `under`)

- Five mouths walked to that did not take one in: the Leopard's Three Doors, the Grotto Door, the Throat, the wreck's holds, the Court of Small Foxes. With L3.
- The cave under the Great Jaw has fewer than three things to look at. With L3.
- The hollow root: not tried, that account had no Venom Jungle. Once more with it open.
- `under-hermitCave`: a loose pale wedge on the floor. `under-den-1-lair`: the wolf's bed is a flat pale disc.
- Ten mine mouths with the same grey door: `mine-mouths` mends it, in with the second pack.
- `last-clever`: "its tracks lie on the road, with a spot off it to watch from" fails. `last-bystanders`: no such place near the arrival in Azure for the show. Both to be looked at.

## The night's round is through (29 December, 00:56): no exception in any run

- Lairs 4 of 4, birds 9 of 9, the Moon Duel and the House Under the Pines 4 of 4 each.
- Open, with L3: the clever beast's tracks; the show in Azure ("no such place near the arrival"); a hunter in the Wilds that crept up 0 times.
- Divers: 21 degrees too far in one frame. Unity was building beside it; once more alone.
- Frostpeak is built with the first set (number 86): 226 houses of today, all as they were, 83 new spots, 14 footpaths as today, 369 people with a way home. A step of 0.75 m is left in the lane at the Blue Throat (5757/2993).
- Ember Wastes is built with the first set (86): 547 houses of today, all as they were, 90 new spots, 358 trees and bushes off the lava's edge. Two people outside the city have no home within reach at night (6432/-1544, 5633/-1400).
- The show in Azure: Cloudrest has no restaurant, and had none in any report since mid-December (its plot does not fit). After Thursday. The check goes to Cinderforge City.
- Seen by prep-6-8 for a later land build: Frostpeak's path to the bell ends in the snow just before its lantern; the stone wedge at the Red Dust end of the Kunlun bridge; Slagfoot's slag heap reads as a tent; Kunlun's plank walk lies on the slope.
- **Red Dust City's debating hall had taken the auction house** (2356/-1089): the rule took the most central building on a noble plot. It now takes a rich family's house in the centre; the auction keeps its own. Changed before Red Dust was built (86). The other 72 were looked through: none took a building with a job of its own.
- The 96 places the first tour lost are played (`places-<land>-2`): 0 lost, one failure, `thousandIsles:lateBoat` not on dry ground. The auction house itself: in, up, out, shut at 23:00, its people at home at night.
- Isles, the Late Boat: one stood on the sea's bed under the boat. `patches/set-down-on-the-deck` (to go in at the next start of Unity). Once more at dusk in rain, when it is out.
- Venom Jungle, the Salt-Frog Farm: tips of a fern's leaves stick out of the sand. The plant lies under ground that was raised for the farm. To be seen in the Jungle's build whether others lie so.
- Rain makes no rings on water: `patches/rain-rings-on-water.patch`, not compiled yet. No spray at the lower fall in the Foothills (582.6/680.9): cause not known.

## Built with the first set (number 86), compared with today's game

| Land | Houses of today | New spots | People in the country, before | No way home |
| --- | --- | --- | --- | --- |
| Frostpeak | 226, all kept | 83 | 369 (339) | 0 |
| Ember Wastes | 547, all kept | 90 | not noted | 2 |
| Azure Foothills | 1,349, all kept | 49 | 443 (399) | 0 |
| Red Dust | 1,113, all kept | 148 | 435 (389) | 14 |
| Blackwind Marsh | 156, all kept | 84 | 277 (239) | 2 |
| Soul Valley | 204, all kept | 169 | 300 (256) | 5 |
| Willowmere | all kept, 8 in Reed Landing changed on the owner's word | not noted | 775 (742) | 2 |
| Ghostlight Fens | 143, all kept | 73 | 249 (258) | 3 |
| Mirage Sands | 331, all kept | 12 | 349 (319) | 0 |
| Kunlun | 184, all kept | 35 | 302 (287) | 2 |
| Leviathan Coast | 258, all kept | 35 | 349 (368) | 2 |
| Cloudpiercer | 228, all kept | 95 | 340 (334) | 0 |
| Southern Wilds | 122, all kept | 61 | 240 (227) | 0 |
| Thousand Isles | 225, all kept | 60 | 248 (253) | 2 |
| Venom Jungle | 157, all kept | 149 | 322 (278) | 23 |
| Fallen Battlefield | 81, all kept | 77 | 168 (157) | 9 |

All sixteen are built, joined (04:25) and their borders looked at: 386 edges, 0 with a step over 2 cm, the worst 1.0 cm. Every link finds its model. The second pack, World-e2, was started at 04:28 with set 1 (58), the second round (12), both kit lists, the rain rings and the mended falls.

The Coast has 19 people fewer in the country (ten in the fields, ten in the yards, one more on the roads). Cloudpiercer: the Foot of the Long Stair stands 6 m and the monks' jar 3 m from today's spot, as in every build since number 65.

The Fens have nine people fewer in the country (five in the yards, three in the fields, one on the roads). Fens: 46 clumps of reed found no room, as before.
