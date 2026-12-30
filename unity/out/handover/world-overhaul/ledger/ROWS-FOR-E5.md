# Which open rows World-e5 should close, in the order to play (30 December 2026)

For whoever orders the play once the pack stands. By prep-6-8, from `rows.json` as it is after tonight, the set `set-5.txt` (39 patches; Kunlun,
Battlefield, Willowmere, Leviathan Coast and Blackwind Marsh built again) and what World-e4 showed. A row is named only where a run can
prove what it asks. Times are reckoned, not measured. "FAIL" means: this second run must fail, or the first proves nothing.

## What the "uses" runs closed: nothing by themselves

All sixteen (eight lands, two visits) are good, and they closed 15 rows of the expansion. On this side only two rows lean on those fifteen,
L2935 and L3055, and both need more; the uses stand in their evidence now, and in that of L4452 and L4268.
**What holds the tied rows is the expansion's `.play` rows: 472, none done.** They ask for one place played whole: found, entered, all of it done, left,
come back to, saved, opened again, pictures by day and by night. See part 3.

What was closed tonight came from World-e4's other runs, which nobody had judged yet for this list: 18 rows. Eleven are the people without a way home
(L1130 to L1134, L1136, L1138, L1139, L1141 to L1143: 0 in the reports of all lands but the Venom Jungle, 17). The other seven:
L2848, L4163, L3446, L3452, L3459, L3460, L3595.

## 1. First, in quiet, right after the pack (about 40 minutes)

| | Run (`-savecheck lastlands -shots` before each `-only`) | Account | Min | Closes, if it passes | Look at |
| --- | --- | --- | ---: | --- | --- |
| 1 | `-only huntplayed`, then `-only huntplaces` | `hunter` | 6 | L3453 L3458 L3545; L3593 if the mount keeps out of the eye's way | the wood: in World-e4 the winged tiger stood before the fight. L3457 only if a bridge or stair is found by a ground; there was none in two lands |
| 2 | `-only openforge`; FAIL with `-oldsmith` | any | 4 | L1872, and L1523 if Kilnrow's and Ember's smiths are among them | hammer on the iron, both arms, the tongs |
| 3 | `-only roomlamps`; FAIL with `-lampsbywalls` | any | 5 | L5580, L4456. Helps L1416 | no burnt patch on a wall by the door |
| 4 | `-only sageseat`; FAIL with `-nosageseat` | any | 2 | helps L1992: the seat. The ring of old mats is a model and a build of Frostpeak | |
| 5 | `-only qishapes`, and with `-calm`; FAIL with `-lavaonly` | any | 6 | L3421, once the owner likes the look | `qishapes-fire-10`, `-20`; the flakes on snow |
| 6 | `-only daywalked` | any | 3 | L3121 | they come out by their own door and go in by it |
| 7 | `-only lowmist`, two rounds, nothing else running | any | 4 | L1710 only when the mist is on for everybody, so with the pack after. L2294 and L2554 wait for the owner's taste | three TIME lines under 0.1 ms |
| 8 | `-only nextlife`, then `same-save.cjs` | a fresh copy of `unity/out/e4/lives/next` | 3 | none: L3413, L3507 and L4462 also need a page for a life that ends. It proves the save is left alone | the save the same, byte for byte |
| 9 | `-only threeshops` | the purse of `doors-check.py --save` | 4 | L3857 in part (the journey itself is walked by hand); stop w-A | |
| 10 | `-only sidecaves` | one that has been in Willowmere and Ember | 5 | none whole; answers stops w-B and w-2. L1551: that one can walk in behind the great fall | |

`-savecheck rooms -from 2533,-1064 -only resRichC -pages -shots`, about 5 minutes; FAIL with `-lateview`: the first half of **L0905**. The second half is the
same run on the five doors left of F3 (two `wtLoftHouse`, two `wtDustTallHouse`, one stair of `crossTower`): give it their places and L0905 can close;
L3549 and L3064 move with it. Then `-from 6180,-466 -only resRichA` for `page-chest`.

## 2. The five lands built again (about 25 minutes)

Look first at their reports: **"with no way home" must still be 0** in all five, or the row of that land opens again (L1131, L1132, L1136, L1138, L1143).

| Land | Run | Closes, if it is seen | Else |
| --- | --- | --- | --- |
| Willowmere | the four films `willowmere-w2-…` of `prep/views/walk-e4.txt` | **L1379**: water, leaves and wheels go one way. A film shows it, a single picture does not | the canals' walls (L5442): look for the dark piers |
| Willowmere | one picture each, spots in `prep/d2` | L1613 L1614 L1642 L1618 L1599 L1615 F046.2: built on 28 December, no picture judged yet | |
| Battlefield | `untouched-flowers`: one picture at 2460 E, 4189 S, from 25 m | **L2661** | L2640 L2646 L2651 L2653 L2655 by the spots in `prep/d2` |
| Blackwind Marsh | `blackwindMarsh-w3-gate`, `-yard`, and one of the eel traps | L1702; the fault of stop w-3 is mended if no red rail stands in the mud. No line `country: boardwalkRed` in the report | L1700 |
| Kunlun | the planked walk at 9290 E, 882 N from both ends, and behind the Westwind Bell (7894 E, 1105 N) | none: L2071 stays partial | `-only mines` with `kunlun`: black iron is taken |
| Leviathan Coast | the boatyard at 9923 E, 278 N, and its button | none here; the expansion's | |
| any of them | two long walls by day, from 12 m, plaster | **L5604** | no crack comes back at the same step along a wall |

## 3. The long play: `.play` rows, best lands first

`-places … -land <land> -use -asks -pagepics` on a stocked account closes the expansion's `ready` rows (`test-account.mjs <account> stock <land>` before it).
It does **not** close `.play` rows: no run saves in a place, opens the game again there and takes it by day and by night. If a run is to be written, it is this one.
With both, a place done brings the rows of this list with it:

| Land | Rows | Rows of this list | Places, those with most rows first |
| --- | ---: | --- | --- |
| Venom Jungle | 16 | F181.4 F182.2 F182.3 F182.4 F184 F185 L2378 L2379 L2380 L2387 L2394 L2396 L2404 L2928 L2995 L2996 | High Loosetop (3 rows), the Green Ear (2), the tomb with its door outside, the Green Eye |
| Mirage Sands | 14 | F140.5 F140.6 F145.1 F145.4 F147.1 F147.3 L2131 L2136 L2161 L2164 L2944 L2994 L3001 L3788 | **Yongsha (6), the Water Under the Sand (4)**, the Second Oasis (2), the Red Awning People (2): four places close all fourteen |
| Thousand Isles | 12 | F198.1 F199.1 F199.3 F199.6 F208 F209.3 L2448 L2464 L2468 L2479 L2480 L2507 | the Lung (2), Keelrest (2) |
| Ember Wastes | 10 | F097.1 F098.3 F099.1 F100.1 F100.2 F105.1 L1890 L1893 L1894 L1896 | the Herb Terraces (2), the Testing Court |
| Red Dust | 8 | F081.2 F081.4 F082 L1787 L1789 L1790 L2918.3 L3265 | Iron Abacus Hall (2), the Under-Arch Market (2) |
| Soul Valley | 8 | F167 F174.2 L2295 L2301 L2310.2 L2310.3 L2310.4 L2332 | the Pavilion Terraces (2) |
| Willowmere | 7 | F046.4 F048.1 F057.1 L1622 L1640 L1649 L3274 | Hoofmarsh Stud (2) |
| Battlefield | 7 | F229.4 F230.3 F230.5 F234.1 L2644 L2648 L2671 | the Gravedigger General's Rows (2), the Parley Table |
| Cloudpiercer | 6 | F241.4 F243.1 F243.3 F244.1 F248.1 L2736 | |
| Southern Wilds, Frostpeak | 4 each | F256.7 F257.4 L2825 L3000; L1972 L2929 L2997 L3175 | the Drum Holes (2) |
| Fens; Marsh, Kunlun; Azure; Coast | 3; 2 each; 1; 0 | F216.2 L2583 L3045; L1703 L3790, L3267 L3792; L3181 | |

- **Only `.play` left, so the shortest way:** F181.4 L2995 L2996; F140.5 F147.1 L2136 L2161 L2164; F199.1 L2448 L2468; F099.1 F100.2 L1893; L2671; F216.2 L2583.
- **No place to visit, only an expansion row to judge (28):** F200.2 F200.3 L2485.2 L2916 L3117 L3123 L3124 L3126 L3129 L3134 L3187 L3188 L3300 L3301 L3303 L3304
  L3307 L3308 L3309 L3311 L3312 L3405 L3407 L3415 L3423 L3611 L3614 L3618. Work at the desk for whoever has the S and W rows; none hangs on more than three.
- **Play cannot close them yet (9), a part is not made or held:** F199.7 L2476 L2581 L2594 L2938 L2989 L2999 L3002 L3789.
- The rest of the 180 open ones lean on more than one land.
- **L4452 and L4268** close on this side with the second PC's eight lands and one `-asks` round in every land.

## 4. Not for World-e5's order yet: the second PC has them in World-e4

Its parts `patches`, `checks` and `more` have not reported. Play them here only if it says it will not:
`ferryride` (3 min: F200.1 L1098 L2485.1 L4658, the most rows for a minute there is), `followed` (8 min: F025.1 L1520 L1620 L1791 L1895 L3128 L3176 L4274),
`mountways` (5 min: L1159 L1968 L3589 L3591 L3594), `bodyways` (2 min: L3533 L3534), `swordways` (4 min: L3568 L3572 L3573), `beastsheet` (6 min: L3466),
`bytheway` and `bouts` (L1522 L1528 L1529 L1797 L1799 L4262 L4263), `strange` (L3177).

## 5. No run of World-e5 closes these

- **L3411**, the heavenly storm: told on a page and stood through, but the world shows no dark sky and no bolt, only a ring and sparks afterwards. Code, no new sound.
- **L3413 L4462**: when a life ends nothing says so. Code and words.
- **L1140**, the Venom Jungle's 17 people without a door: more beds near 6258 E, 5977 S and 6833 E, 6832 S; the pack after builds that land.
- Everything in Azure and Soul Valley that needs a build; the cave mouths and the hollow tree (`cave-mouths-dark`, `lair-tree-and-throne-2`): the pack after.
- What only the owner can say: how it sounds, how it feels, whether it pleases, the walk's own stops.
