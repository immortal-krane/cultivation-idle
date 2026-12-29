# What the next pack can still close

**The order for the last two rounds stands in `ROUNDS.md` (28 December, evening).** This file keeps the tables: what must be seen in each view, and the sittings by hand. Closed on G2 since: L2192, L2276, L2358, L2444, L1949.1, F195, F202, L2491, F115.

The 240 rows that wanted only a picture, a check or play by hand (rows.json of 28 December), sorted by what one run can show. Each row stands in one group only. Nothing here was played for this list. By prep-6-8.

| Group | Rows | Time |
| --- | --- | --- |
| 1. Checks that exist | 27 | about 1 h 35 without the roads, and the two-hour run by itself |
| 2. One tour of pictures | 43 | about 15 min (reckoned), and the looking |
| 3. In quiet, nobody at the PC | 11 | D3 about 4 min; D1 and D2 not measured |
| 4. A person at the keys | 66 | about 3 h in five sittings (a guess) |
| 5. No game: pictures and papers already here | 31 | looked at, 28 December: 12 done, 1 waits for the owner, 18 open |
| 6. Playing cannot close them: code or land first | 17 | none |
| **Second list:** the expansion's first pack | 45 | tour 2 min; the walks by hand |

A row closes only with its evidence named. A picture proves no motion and no sound; a run of pictures (`burst`) proves motion. Held rows stay held.

```bash
export PACK=F:/AscendantDao-packs/World-<pack> FRONT=0
Q="python unity/out/overhaul/c1/quiet.py"; H=unity/out/handover; X=overhaul/<pack>-play     # from the repository's own folder
```

## 1. Checks that exist (27 rows)

Times are measured on F1 to F3 where a number stands alone; "about" is reckoned from such times.

| Command | Time | Rows | Look for |
| --- | --- | --- | --- |
| `$Q run $H/hunts/lairs-check.py --lairs soulValley,venomJungle,thousandIsles,leviathanCoast -shots` | about 9 min | L2192, L2276, L2358, L2444, L3446 | the Magistrate, the Grandmother, the Reef and the Tide themselves, large enough to know |
| `$Q run $H/hunts/stir-check.py -shots` (new, see below) | about 6 min | L1739, L2253 | "the water stirs before its terror is seen", with no LOOK line that it is not at home |
| `$Q run $H/hunts/faults-check.py -shots` | about 3 min | L1260 | the burst without qi takes nothing and says why. Keep the log this time |
| `$Q tour $X/herd-wilds -savecheck herdlife -land southernWilds -shots`, then `-land redDust` | 560 s, about 10 min | L3157, L3159, L3161, L3163 | a beast with its head down to the grass, one at the water, a mother before her young, one abroad at night. Willowmere and Azure had no drinking place |
| `$Q tour $X/birds -savecheck birds -shots` | 4 to 8 min | L3160 | a bird landing and one taking off |
| `$Q tour $X/under -savecheck under -shots` | 834 s | L3220 | the picture named `-stroke`: pick on the stone, from beside |
| `$Q tour $X/below -savecheck lastlands -only below` | 146 s | L3023.4 | the mount stays above and says so |
| `$Q tour $X/walkers -savecheck lastlands -only walkers` | 242 s | F025.3, L1525 | travellers coming in by a gate; if the picture shows none, the row stays open |
| `$Q run $H/stories/story-check.py next-willow willowmere -- -shots` | about 5 min | L1650 | who brings the Rice Mother's offerings, the tale's last beat |
| `$Q tour $X/camp -savecheck rooms -from 2350,-3790 -only campPavilion,campTent -shots` | 130 s | L3035, L5631 | after dusk nobody is on the way still; the woman in the plain tent has a seat |
| `$Q run $H/doors/doors-check.py folk` | 499 s | L3539 | nobody and nothing walks through a wall |
| `$Q tour $X/roads -savecheck road -route unity/out/true-routes.txt` | not measured since | L3556, L4445 | "the camera is never under the ground", there and back. Six roads only, so L4445 closes for the bridges on those six and no others |
| `F-LOOK.md` C2: `moves -shots` at 1280 by 720 and 2560 by 1440 | 2 times 237 s | L3630, L3637, L3641 | words whole, none over another. Text at 1.6 is by hand, group 4 |
| `$Q run $H/journey/long-check.py -minutes 120` | 7,257 s | L4461 | memory level after the first round. At night, last |

**New: `hunts/stir-check.py`.** The stir check always ran on a save on which the terror was not at home, so nobody could see it begin by itself. This starter makes a save on which it is. The save-making was tried here for both lands and works; the game itself was not started with it.

## 2. One tour of pictures (43 rows)

```bash
$Q tour $X/next-rows -savecheck views -views "$(cygpath -m "$PWD")/unity/out/handover/world-overhaul/prep/views/next-rows.txt"
```

51 views. The points come from the built lands by script, so a few may stand behind a post or a tree: play those again with `-only <name>` and a point moved by hand. The snow drifts need `g1-drifts-seen` in the pack.

| Rows | Views | Land | Hour, weather | Must be seen |
| --- | --- | --- | --- | --- |
| F043 | `hid-mill` | Willowmere | 10, clear | flour drifts from the door, a pale dusting on the step |
| F077 | `hid-well` | Red Dust | 10, clear | coins to the brim that catch the light; now and then one more falls |
| F094, F101, L1902, L1904 | `hid-glass-night` | Ember Wastes | 22, clear | from the mark: fire stands up across the glass, then comes at one and runs out over it (about 6 s in every 24 to 40) |
| F094, F101, L1902, L1904 | `hid-glass-day` | Ember Wastes | 10, clear | the same by day |
| F109, F115 | `hid-icebell` | Frostpeak | 10, snow | one ring runs out through the ice; the snow stops for as long as it lasts, then falls again |
| F124, F129 | `hid-step` | Kunlun | 18.6, clear | the print answers with a ring, a second ring a pace on in the air, then only a little light where the third would be |
| F150 | `hid-gate` | Leviathan Coast | 10, clear | the swell breaks on one pier after another, with rings and drops |
| F162 | `hid-word` | Soul Valley | 22, clear | motes of light gather at the stone's face, it glows, and they are gone |
| F178 | `hid-garden-day` | Venom Jungle | 10, clear | the tree in flower with its hung beds; petals come down |
| F178 | `hid-garden-night` | Venom Jungle | 22, clear | the flowers keep a little light of their own |
| F195, F202, L2491, L2493 | `hid-isle-near` | Thousand Isles | 10, clear | one whole breath: the shore line on its shell 1.6 m higher and lower |
| L2495, F202 | `hid-isle-afar-1` `hid-isle-afar-2` `hid-isle-afar-3` | Thousand Isles | 10, clear | the ring of foam and the breath of mist over it, plain from 320 to 400 m |
| F221 | `fen-lights-still` | Ghostlight Fens | 22, clear | to one who stands still they come nearer, one by one, and brighten |
| F221 | `fen-lights-run` | Ghostlight Fens | 22, clear | from one who runs they are gone |
| F239, F266 | `hid-skywell-day` | Cloudpiercer | 12, clear | a noon sky at the bottom |
| F239, F266 | `hid-skywell-night` | Cloudpiercer | 0, clear | the same noon sky at midnight, light on the stones, air coming up |
| F253, F258, F258.1, L2833 | `hid-deck-1` `hid-deck-2` | Southern Wilds | 10, clear | the stool, the book on its stand and the bow against the post, on the deck's front under the roof |
| F025, F025.1, L1520 | `life-porter-1` `life-porter-2` `life-porter-3` `life-porter-4` `life-porter-5` | Azure Foothills | 10, clear | a porter bends to the goods and lifts |
| F025 | `life-drill-1` `life-drill-2` | Azure Foothills | 10, clear | disciples at their drill, in time |
| F025 | `life-spar-1` | Azure Foothills | 10, clear | two cultivators spar |
| L1620 | `life-farm-load-1` | Willowmere | 10, clear | a farmer or porter lifts a load; if nothing is in the hands it is no carrying, then code |
| L1379 | `water-flow` | Azure Foothills | 10, clear | the stream runs one way, downhill |
| L1380 | `water-ripples` | Willowmere | 10, clear | small ripples that move |
| L1380 | `water-ripples-rain` | Willowmere | 10, rain | rings where the rain falls |
| L1383 | `water-spray` | Azure Foothills | 10, clear | spray at the foot of the fall, moving |
| L1385 | `wet-rock-1` `wet-rock-3` | Thousand Isles | 10, clear | a rock at the water's edge: darker and shining below, dry above |
| L4653 | `steam-spring` | Frostpeak | 7, clear | steam rises over the warm spring |
| L4653 | `smoke-street` | Frostpeak | 11.6, clear | smoke rises from the chimneys and leans |
| L1949.1 | `drifts-pine` | Frostpeak | 10, clear | snow heaped against the pine; needs g1-drifts-seen |
| L1949.1 | `drifts-open` | Frostpeak | 17, clear | low ridges of blown snow; needs g1-drifts-seen |
| L1710 | `mist-reeds` | Blackwind Marsh | 6, mist | mist lies low over the water |
| L1710 | `mist-none` | Blackwind Marsh | 6, clear | the same without, to compare |
| F180, F180.4, L2382 | `pool-a` | Venom Jungle | 10, clear | the venom pool close by: its colour, bubbles, stained edge |
| F180, F180.4, L2382 | `pool-c` | Venom Jungle | 21, clear | the smaller pool in the dark |
| F255 | `cord-1` `cord-2` `cord-3` | Southern Wilds | 10, clear | red cord between great roots |
| L2821 | `hunt-camp-1` `hunt-camp-2` | Southern Wilds | 10, clear | a hunters' camp: tent, fire, hides on racks |
| L5446 | `north-fold-again` | Frostpeak | 10, clear | the mountain past the edge is not drawn out into long folds |
| L5616 | `walkway-low` | Ghostlight Fens | 12, clear | from the walkway: water or mud below, no bare dry hollow |
| L1516 | `temple-front` | Azure Foothills | 10, clear | the Earth God's temple can be told for one |

- **Breathing Isle:** a breath is 14 s, so each run of pictures lasts 16 s. The ring and the mist are drawn only beyond 150 m; the three far points stand at 320 to 400 m.
- **Wet rocks:** the Coast has no loose rocks at its waterline, so the Isles stand for them.
- **A stall keeper touching the goods (L1521): cannot close by playing.** The keeper only bends; by the code nothing is ever in the hand (`Crowd.Trades.cs`). It is not one of the 240; it needs a ware in the hand by code, or the owner's own clip.

## 3. In quiet (11 rows)

Nobody at the PC, no other program at work. Commands in `prep/F-LOOK.md` D1 to D3.

| Bench | Rows |
| --- | --- |
| D1, the flight over three lands | L3715, L3739, L3740, L3745, L3760, L3835 |
| D2, the woods, three times | L3735, L3747, L3748 |
| D3, the market street, 120 s | L3741 |
| Before and after: D1 to D3 on the pack before as well | L4006 |

## 4. A person at the keys (66 rows)

On a test save, never the owner's. The steps stand in `prep/F-LOOK.md` E and F; read "World-f2" there as the newest pack.

| Sitting | About | Rows |
| --- | --- | --- |
| Walking, stairs, sword and mount | 45 min | L0893, L0894, L0900, L1968, L3533, L3534, L3535, L3537, L3538, L3545, L3546, L3547, L3550, L3553, L3567, L3568, L3572, L3573, L3579, L3589, L3591, L3593, L3594, L3595, L4403, L4449 |
| A fight, a death, a next life | 30 min | L3411, L3413, L3449, L3452, L3453, L3455, L3457, L3458, L3459, L3460, L3645, L4171 |
| Pages, prompts, the map and a sect | 25 min | L0888, L0889, L0890, L0895, L3247, L3621, L3628, L3643, L3644, L4270 |
| Out in the lands: the ferry, the bells, the way to the lairs, landmarks, a town left and found again | 60 min | L1098, L1160, L1173, L1188, L1212, L1214.3, L2236, L2485.1, L2918.5, L3350, L3389, L4274, L4658 |
| The same test save in Unity and on the web, and waiting times by the clock | 25 min | L0035, L3834, L3911, L4034, L4485 |

## 5. No game: only looking (31 rows), looked at on 28 December

**Done (12):** F227, L2665, L1616, L3570, L4143, L3112, L3122, L4169, L3241, L2978, L5373, L3043.

**Waits for the owner (1):** L1603. The wheel of the silent mill stands in the water, as the owner asked, and so it looks like any mill. What shows that it is strange?

**Still open (18):**

| Who | Rows | What |
| --- | --- | --- |
| Code | L1881 | cracks in Ember's ground wider and stronger |
| Code | L1961, L2124 | a flag of snow off the far ridges, plumes off the far dunes |
| Code | L2456 | the wet edge of the Isles' beach shows squares (`f3-play/sand/isle-sand-120`) |
| Code | L2976 | another cut of rock for some of the mines |
| A land's build | L1624, L2351 | raised dykes at Paddyford; the frog pools lie far from the middle of their place |
| The next tour of rooms and places | L3048, L3057, L3466, L4446 | an elder's room with its owner; the bell temple's altar and the earth god's shrine from the ground; the 42 kinds, one picture each; the borders on foot |
| Paper, closes with the next pack | L0039, L3826, L3828, L4005, L4036, L4518, L4522 | 24 pairs before and after lie in `before-after/pairs-1.jpg` to `-3.jpg`; lands, terrors, sea and map are not among them |

## 6. Playing cannot close these (17 rows), sorted by who can

| Who | Rows | What |
| --- | --- | --- |
| Code, the checks | L1162, L1163, L3239, L4402 | follow a traveller a whole round; go farther than the land is kept; the foot at each bench; a clock from E to the answer |
| Code, the world | L1415, L2855.1, L4164, L2728, L2752 | lanterns in a storm, an angrier wood, petals by plum and peach, a sea of cloud, depth in the Well Into the Sky |
| Code first, then perhaps larger houses | L3064, L3549 | doors and ceilings, with L0905 |
| Drafted for the next pack | L3638, F258.2 | `map-card-line.patch`, `watchers-book.patch` |
| A land's build | L1618, L1702 | a rice rack at Millrace, an eel trap at Eelgrass |
| The owner's words, then code | L1914, L2248 | the smith's bound hand; the bell cut free |

**The keeper's empty hand (L1521)** waits for the owner's motion clips. The basket the game already draws could hang in the hand, but the hand stays open in both motions and no motion sets the basket down again: it would hang on a flat palm and vanish in the air. No patch.

## Second list: the expansion's first pack (45 rows)

The expansion changes all sixteen lands, so a walk through a land on main would have to be walked again. The 16 field reviews and the first journey belong here. None of the hidden places moves.

```bash
$Q tour $X/next-rows-expansion -savecheck views -views "$(cygpath -m "$PWD")/unity/out/handover/world-overhaul/prep/views/next-rows-expansion.txt"
```

| Rows | Views | Land | Hour, weather | Must be seen |
| --- | --- | --- | --- | --- |
| F136 | `hid-caravan` | Mirage Sands | 10, clear | two files of six small mounds with staves and bells past the wagons, towards the oasis |
| F213 | `hid-lanterns` | Ghostlight Fens | 21, clear | the lanterns go on over the water past the bridge's end |
| L1385 | `wet-rock-2` | Thousand Isles | 10, clear | a rock at the water's edge: darker and shining below, dry above |
| L2821 | `hunt-camp-3` | Southern Wilds | 10, clear | a hunters' camp: tent, fire, hides on racks |
| L1273 | `seaward-again` | Cloudpiercer | 10, clear | no large black areas |
| F025, F025.2, L1524 | `life-play-1` `life-play-2` `life-play-3` `life-play-4` | Azure Foothills | 10, clear | children run after each other |

The children were found in the expansion's own land files; the other points are main's. Build its lands first, then read the points again. Where a row also has views in group 2, either picture may close it.

| By hand or on paper | Rows |
| --- | --- |
| The 16 field reviews, one land each (`F-LOOK.md` F) | L0054, L0056, L0058, L0060, L0062, L0064, L0066, L0068, L0070, L0072, L0074, L0076, L0078, L0080, L0082, L0084 |
| The first journey, Cloudrest to the sect, by day and after dark | L0043, F030, L1536, L3855, L3856, L3857, L3859, L3862, L3864, L3865, L3867, L3868, L3870 |
| Walks to the sects, through the marsh and up the great stair | F066, L1242, L1714, L2746.1 |
| Roads and tales on foot | L3316, L3883, L3902, L4119, L4453 |
| Paper and one picture: the ways home and Willowmere's longest bridge | L0037, L5442 |
