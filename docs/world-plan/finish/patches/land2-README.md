# The last land rows, for World-e4

29 December 2026, against `89b6012d` (its builder and plans are the same as at the tip). Seventeen patches: `land2-code.patch` first, then one a land.
All of it lies in the land's build: a land shows it only when built again.

**Second hand-in, 29 December, afternoon: this is the one to take** (it replaces `2c4a96a3` whole). New: the kit's last pieces and Frostpeak's guide ropes, in eight lands. The other eight plans are as they were.
**It needs the kit set `quiet` first** (`take.py` and `kit-quiet.patch`): without it the report says NOT IN THE KIT for those pieces, and the rest of the land builds.
Laid out together with `doors-of-the-new-places`, `one-more-long-look`, `two-houses-at-pickers-row` and `moth-market-keeps-its-hours`.

## What it does

`land2-code.patch` adds one file, `Editor/LandLoose.cs`, and a line in six others (FoothillsDress `DressTile`, FoothillsWilds, FoothillsBuilder `Paint`, LandPlaces, FoothillsLandmarks `NamedPick`, FoothillsPlants `PlantOf`).
A land whose plan has no `"loose"` is built as before.

| Row | In a plan | Lands |
| --- | --- | --- |
| L1327 loose stone at the foot of slopes | `scree` | Frostpeak, Kunlun, Red Dust, Ember, Cloudpiercer, Azure, the Coast, the Isles, Soul Valley, the Wilds, the Battlefield |
| L1323 bare earth on slopes and by villages | `soil` | all but the Sands |
| L1334 forest floor under close trees | `floor` | the wooded lands |
| L1304 bushes before landmarks | `bushes` | all |
| L1300 a landmark for each village without one | `stand` | 54 of them; not in the Sands. No room was found at Lampwick, Goldsteps and Ramstone; Willowmere's town and Pearlhaven have none planned |
| L1594 L1655 F058 the sunken ferry | `drawn` on the place | Willowmere |
| L1856 outer fields of Ember | `crust` | Ember |
| L1891 drying sheds | `stand` | Ember, by the Herb Terraces |
| L2112 scattered dark stones on the sand | `stone`, `alone` | the Sands: sand-coloured, and half of the lone ones gone |
| L2542 Pool of Lights | `stand` with `wet` | the Fens: 19 lamps afloat in two rings, and lily pads |
| L2800 the Wilds look like Venom | `deep` | the Wilds: half of the hanging giants and fan palms in deep wood are broad trees |
| L2813 mossy boulders | `stand` | the Wilds |
| L1786 a merchants' guild (partly) | `stand` | Red Dust: board, scales and banners by one caravanserai |
| L2215 (partly) | `stand` | the Coast: an open shed by the ship slip; the shipwrights are the expansion's |
| L4186 cliffHamlet | `stand` with `sill` | Cloudpiercer, 9031 E, 2987 N, near the Upstruck Stone. The hill is cut down under it; its own rock covers the cut |
| L2754 wellGrotto | the same | Cloudpiercer, 8909 E, 3180 N, at the west foot of the Well Into the Sky |
| L3372 bookPavilion | `stand` | Kunlun, 7449 E, 1626 N, 40 m east of the Rope-Basket Library |
| L1244 tamersFloor | `stand` | Venom, 4628 E, 5177 S, before the Myriad Beast hall |
| L4327 silent scenes | `stand` | mealLeft in Soul Valley (-2391 E, 1533 N), swordByGrave in Blackwind (-321 E, 4689 S), brokenCircle in Kunlun (6312 E, 1425 N) |
| L2926 the white crane | `stand`, 62 paleSlabs | Red Dust, round 2849 E, 9 N |
| L2499 pirateRock, pirateVillage | `stand` with `wet` | the Isles, 8410 E, 2838 S (12 m south of the place kept free), the gate to the shore. No people, trader or words: they wait for the owner |
| L1974 guide ropes | `rope` | Frostpeak: 23 posts by the bell paths, 55 by the pass, only where the ground falls away beside the way |
| L5488 the pit at 3903 E, 2953 N | `evened` | Frostpeak |

**The ferry:** its place, its path and the lair stay where they are. Only the model is drawn 11.5 m further out and 1.45 m lower, half in water.

**Off switch:** take the `"loose"` line out of the plan (for the ferry, `"drawn"`; for the pit, `"evened"`) and build the land again.

## Proven, and not

Laid out outside Unity with and without the patches, houses, roads, kept places, gardens, yards, trees and stones all listed and compared: see the table below.
"New pieces" counts lamps and lily pads too. The tree that stands on a spot in the Wilds is still there, as another kind.
**Not proven:** colours, how the paint looks from eye height, and the frame rate. Nothing here has been in Unity.

| Land | Houses today | Lost or moved | New pieces | Loose stones | Bare earth, ha | Plants and stones gone |
| --- | --- | --- | --- | --- | --- | --- |
| willowmere | 728 | 0 | 7 | 0 | 51 | 4 |
| frostpeak | 492 | 0 | 80 | 14052 | 235 | 5 |
| kunlun | 321 | 0 | 5 | 13864 | 103 | 14 |
| redDust | 1383 | 0 | 73 | 3476 | 18 | 10 |
| emberWastes | 824 | 0 | 5 | 12478 | 34 | 3 |
| mirageSands | 520 | 0 | 0 | 0 | 0 | 2591 |
| azureFoothills | 1564 | 0 | 6 | 1888 | 136 | 5 |
| leviathanCoast | 403 | 0 | 6 | 9013 | 68 | 17 |
| ghostlightFens | 496 | 0 | 27 | 0 | 23 | 2 |
| southernWilds | 338 | 0 | 22 | 7257 | 270 | 61 |
| venomJungle | 556 | 0 | 4 | 0 | 634 | 38 |
| blackwindMarsh | 544 | 0 | 5 | 0 | 35 | 3 |
| cloudpiercer | 510 | 0 | 7 | 14018 | 179 | 37 |
| soulValley | 641 | 0 | 5 | 13956 | 345 | 4 |
| fallenBattlefield | 363 | 0 | 3 | 81 | 24 | 1 |
| thousandIsles | 407 | 0 | 3 | 2475 | 23 | 3 |

"Gone" is meant: bushes before landmarks, what grew under a new piece, and in the Sands half of the lone stones.
In the first try the landmarks went through `stands`, as in the land patches of the 28th. One watch tower then moved Dyke End's well, its notice board and 110,000 plants. That is why `loose.stand` comes last of all.

## Order, and what to look at

Any land by itself; `land2-code.patch` must be in for all. First the ones with a row of their own: Willowmere, Southern Wilds, Ember Wastes, Mirage Sands, Ghostlight Fens, Red Dust, Frostpeak, Leviathan Coast.
Then Venom Jungle, Soul Valley, Kunlun, Cloudpiercer, Azure, Blackwind, Fallen Battlefield, Thousand Isles.

| Land | Look at |
| --- | --- |
| Willowmere | the ferry from -2449 E, -1040 N, looking south: half under, nothing floating; the lair still opens. Dyke End's watch tower, -2006 E, -220 N |
| Southern Wilds | under close trees at 8300 E, -6200 N: earth, not lawn; boulders at 9236 E, -4955 N and 8017 E, -5036 N; does it still look like Venom? |
| Ember Wastes | the outer fields round 6300 E, -1300 N: dark patches, not a chessboard; sheds at 6456 E, -1630 N |
| Mirage Sands | the stones' colour against the sand, noon and evening |
| Ghostlight Fens | the Pool of Lights, -3108 E, -5452 N, at night |
| Red Dust | the caravanserai at 2424 E, -1275 N; foot of the red cliffs |
| Frostpeak | the slope at 3903 E, 2953 N; stones at the foot of the cliffs, under snow; the bell path's end, 4185 E, 2948 N |
| Leviathan Coast | the shed by the slip, 10653 E, 1414 N; the harbour towers at night |
| Venom Jungle | the floor round 4900 E, -5300 N, which has the most bare earth of all; frame rate |
| Cloudpiercer | the hamlet from 9015 E, 3015 N: no gap between its rock and the hill, no hill through a house; walk up to the top shelf. The grotto from 8885 E, 3180 N: one gets in |
| Kunlun | the book pavilion: level, and the room behind the books can be entered |
| Red Dust | the crane from 150 m up over 2849 E, 9 N, and how far off it stays in sight |
| Thousand Isles | the pirates' rock: a boat and a wader get in by the gate and out again |
| Frostpeak | the ropes: they hang from post to post and do not cross the way |
| All | at a border: no line where the bare earth ends. In the report: "set down last of all" with no NO ROOM |

If the earth is too much: `floor` down to 0.5 in that land's plan. If the stones cost frames: `scree` down to 0.3.

## Rows that stand already (from the plans and builds of 28 and 29 December)

- L3068, L1130, L4444 (Azure's part): the house at 109 E, 69 S is `ok` in the room checks. L4444's `hmWildsCottage` is still to be checked.
- F138.5: both caravan yards stand. L1140: `way-home-far-out` is in. L1310: border country is in 15 lands. L1506: the herb lane stands. L3903: every land has its own mine mouth.
- L1214.2: the bell path now ends between the two lanterns (4184.7 E, 2947.7 N). L5375: four heaps of rubble stand under the bridge. L1858: the black crust is in. L1305: the Glass Crater has its own stones, trees and bench.
- L2202: goods are on the quay and the harbour towers have a fire. L2908, and most of L2903: the finds stand where they are searched.
- L2366: no pink bloom hangs in front of the Mother Tree in the newer pictures.
- L1210, L1277, L1280: old camera points, not the land. Take the bell from 4172 E, 2945 N.

They stand in the plan or in a check. Those of the look (L1310, L1858, L2202, L2366, L5375) want one picture each before the row is closed.

## Left out, and why

- L1992 matRing: the main road runs 2 m from where its middle would lie. The seat before the Sage works without it.
- L3369 bonesAtChess: held.
- Beds by the markets: Pickers' Row is prep-code's patch, the Moth Market keeps its hours, and Red Dust's ten have houses beside them that `doors-of-the-new-places` counts.
- L1377 water's edge in steps: changes every land's banks.
- L2907: would move finds of today.
- L2738 falls into cloud: needs water courses in a land that has none. L2220 smugglers' cave: needs a cavern.
- L2071 a passage over a drop: the slope at 7894 E, 1105 N is too gentle, it needs another place.
- L2631 the armies' lines: wants its own page first.
- L5604 the same plaster marks on every wall: nobody has it. L5443 rice steps: the plan line `"riceBanks": "mud"` is in Azure, Blackwind and Willowmere; a picture from the foot is missing. L5439: structures reads e2's pictures as lit.
- L1803 more walkers: people, not ground. F257.2 is the same as L2817.
- L0036, L1151.4: places in rooms and ways that are not reached; each needs its own trace after the build.
