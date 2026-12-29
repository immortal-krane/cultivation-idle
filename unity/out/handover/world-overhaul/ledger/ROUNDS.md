# The two rounds until Thursday: what to run, what to look at, what it closes

By prep-6-8, 28 December 2026. For both lists: ours (`rows.json`, L… and F…) and the expansion's (`docs/world-plan/finish/rows/` on `steam-lore`, E…, S…, W…). Nothing here has been run. Where it says "not measured", the first run gives the time: write it in.

**The first pack** is the expansion's own, perhaps tonight. **The second** is Wednesday's, with the set of patches of Tuesday night in it. A run that passes in the first round and whose code and land did not change is not played again in the second, except for the short list at the end.

## How one look closes a row in both lists
1. The expansion's row gets `done` with build, evidence and seen, in its own list, by its session.
2. Then in the main folder: `node unity/out/handover/world-overhaul/ledger/parts.mjs` says what that closes with us, `--write` writes it, `ledger.mjs check` after it.
3. 180 of our open rows close wholly that way (`tie: full`). 214 more get only their share; what is left stands in their `next`. In `parts.mjs --land <land>` those have a star.
4. 219 heading rows close by themselves with the last of their parts, by the same script. They are no work of their own, so count them apart.

`node …/ledger/parts.mjs --land venomJungle` lists place by place what to look at there and what each closes. Use it as the paper beside the pictures.

```bash
export PACK=<the whole path of the pack> FRONT=0           # from the main folder
Q="python unity/out/overhaul/c1/quiet.py"; H=unity/out/handover; V="$(cygpath -m "$PWD")/$H/world-overhaul/prep/views"; X=overhaul/x1-play
```

# First round: the expansion's first pack

Best first: from the top down, stop anywhere. Main PC = M, second PC = S. Each PC runs one game at a time. The second PC starts with one run of the main PC's as well (step 1): it must say the same before anything from there counts. Runs that need the front window, the ear or quiet are the main PC's.

| | Run | PC | Time | Look at | Closes |
| --- | --- | --- | --- | --- | --- |
| 1 | `node unity/tools/kit-links.mjs .claude/worktrees/world-save` before the pack, then `$Q tour $X/places-<land> -places -land <land> -pages -shots`, **one land a run**, in the order below | M and S, shared below | not measured | `places-tour.txt`: every FAIL. Then every picture: is the thing there that one presses, does it stand on the ground | with the reading of steps 2 and 3 the 180 full ties and the shares of 214; the expansion's `.play` rows but for "left, come back, opened again" |
| 2 | `$Q tour $X/next-rows -savecheck views -views "$V/next-rows.txt"` and the same with `next-rows-expansion.txt` | M | about 15 min and 2 min, and the looking | the tables in `NEXT-PACK-ROWS.md`, group 2 and second list; leave out `drifts-pine` and `drifts-open`, closed on G2. The points are main's: where a wall or tree stands before one, move it and play that one again with `-only <name>` | about 40 of ours: hidden places, porters, children, water, steam, pools, camps |
| 2b | First `node $H/world-overhaul/prep/views/land-plan-rows.mjs` (it leaves out what is closed), then `$Q tour $X/plan-rows -savecheck views -views "$V/land-plan-rows.txt"` | S | 250 pictures, two sides each; not measured | above each pair stand the rows and the things that must be there. Missing: look under "NO ROOM FOR" in the land's report. Points are reckoned, none tried | up to 108 of ours: what the land plans put down. 90 more stand in those lands without a spot by row: look for them in the pictures of step 1 (`next` in the list; land by land in `finish/patches/land-README.md` on steam-lore) |
| 3 | `$Q tour $X/lands-c -savecheck views -views <steam-lore>/docs/world-plan/finish/proof-lands-c-views.txt` | S | not measured, 42 pictures twice | the table B in `PROOF-lands-c.md` | 14 rows of the expansion |
| 4 | `$Q tour $X/lairs -savecheck lairs -shots`, then `$Q run $H/hunts/lairs-check.py --kings` for all sixteen lands | S | 35 min or so for the terrors on G2; the kings not measured | "0 wrong" and four PASS for the two new rooms (then `-savecheck hunts -lair frostpeak` and `-lair mirageSands`); the KING lines; the picture of each king | L0047; the rooms behind Whitefang's cave and the noon tomb |
| 5 | `$Q tour $X/under -savecheck under -shots`, **twice on one account that has the Venom Jungle open** | S | 14 min each | is the way in seen in each of the five mines; the room under the Mother Tree; the picture `-stroke` | L1412, L2406, L2979, L3018, L5576, L5584, L3220 |
| 6 | `$Q tour $X/rooms-<land> -savecheck rooms -shots`, the lands with new houses first: Red Dust, Willowmere, Azure, Soul Valley | S | known by land from F3 | an open great tent; the lamp in the caravanserai; two more arrangements; no man in a table | L1307, L1441, L5387, L5595; E456 to E472 as far as a check can; S1405, S1407, S1585 |
| 7 | No run of its own for most: the street pictures of steps 1 and 6. For Azure and Willowmere also `-savecheck views -views "$V/g-look.txt"` (its azure- and willow- views) | M | not measured | streets of Azure, Red Dust and Willowmere: moss on no more than one roof in three, roof beasts, painted beams, awnings, crafts by the door; no arch stone in the air under the drum tower | F017, L1430, L1431, L1433, L1438, L1442, L1445, L1448, L5386, L2813 (Wilds) |
| 8 | `$Q tour $X/bystanders -savecheck lastlands -only bystanders -shots`, then `-only clever`, then `-only divers` | S | 3 to 5 min each | the show by a restaurant one can enter; the clever beast on a road of the Wilds; a diver in the picture, not behind the player's head | L1797, L2848, L2465 |
| 9 | `$Q tour $X/herd-wilds -savecheck herdlife -land southernWilds -shots`, then `-land redDust`; `$Q tour $X/birds -savecheck birds -shots` | S | 10 min each, birds 4 to 8 | a head down to the grass; one at the water; a bird that lands and one that takes off | L3157, L3159, L3161, L3163, L3160 |
| 10 | `$Q run $H/hunts/faults-check.py -shots`, `$Q run $H/hunts/stir-check.py -shots`. **Keep the logs** | S | 3 and 6 min | a burst without qi takes nothing and says why; the water stirs before its terror | L1260 and with it L1248 and L0095; L1739, L2253 |
| 11 | `$Q run $H/doors/doors-check.py folk`; then `… doors-check.py` whole | S | 8 min; the whole one by night | nobody walks through a wall; the pages open | L3539; W07 to W09, S1614, L2898 in part |
| 12 | `$Q tour $X/long -savecheck lastlands` in one piece | M, at night | 96 min on G2 | its bell, jars, motes and secondact fail there by the order of the checks alone, until `j-order` is in: play them apart with `-only harbourbell,jars,motes` and `-only secondact`. The rest against G2's 251 PASS and the 17 known ones (`g2/JUDGED.md`): only what is new | nothing new; shows what the join broke. First of the night if there is only one night |
| 13 | the journey through all lands, `$H/journey/journey-check.py -shots` | M, at night | known from F3 | the borders, Kunlun and Ember at 6912/11 first (48 cm) | W13, W14, L3898 in part |

## Step 1, land by land: shortest way first

"Full" and "part" are our rows; "ready" the expansion's rows that only the pack still proves. If the places tour takes longer than half an hour a land, take the places with a number first, with `-only`.

| | PC | Land | Places | Full | Part | Ready | Look first at |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | **both** | Mirage Sands | 17 | 18 | 12 | 77 | yongsha (7), waterUnderTheSand (5), secondOasis (3), redAwningPeople |
| 2 | M | Thousand Isles | 17 | 16 | 11 | 71 | tideLockTomb (4), keelrest, isleWithNoName, lashedMarket, lung, pearlStair (3 each) |
| 3 | S | Venom Jungle | 36 | 25 | 16 | 168 | highLoosetop (5), beastKennels (4), beastTrack (3) |
| 4 | M | Willowmere | 22 | 12 | 13 | 155 | sluiceUnderTheDyke (4), hoofmarshStud (3) |
| 5 | S | Red Dust | 27 | 12 | 14 | 109 | ironAbacusHall, underArchMarket (3 each) |
| 6 | M | Fallen Battlefield | 18 | 9 | 11 | 29 | gravediggerGeneralsRows, pickersRow, parleyTable, shrineOfBothArmies |
| 7 | S | Ghostlight Fens | 19 | 9 | 10 | 32 | hallOfLevelWater, paperProcession, townLampwick |
| 8 | M | Ember Wastes | 26 | 12 | 11 | 140 | pillTerraces, twinBasinBaths (3 each) |
| 9 | S | Soul Valley | 42 | 18 | 14 | 196 | ninefoldArrayField, starTerraces (3 each) |
| 10 | M | Cloudpiercer | 23 | 10 | 14 | 92 | lowcloudLanding (3), undercliff, sunkenStream |
| 11 | S | Southern Wilds | 20 | 8 | 9 | 36 | drumHoles, upperleaf, barrowOfTheWoodsBride |
| 12 | M | Kunlun | 18 | 7 | 9 | 39 | westDoor |
| 13 | S | Frostpeak | 35 | 11 | 18 | 161 | manWithThePaperUmbrella, redSnow, lastchimney |
| 14 | M | Azure Foothills | 22 | 5 | 5 | 128 | azureSpur |
| 15 | S | Blackwind Marsh | 32 | 5 | 6 | 52 | otherLampwick |
| 16 | M | Leviathan Coast | 18 | 2 | 25 | 82 | streetBehindTheGate, manWhoOwesABoat |

Houses (17 kinds: 8 full), days (47: 3 full) and rumours (16) are not in the tour's lands: houses with step 6 and one press in each kind, days and rumours by the engine's checks and one day of each kind by hand.

**Our rows that hang on the shared rows** (28 full, 20 in part) close when these are done: S1213 to S1215, S1227, S1229, S1235, S1237, S1300, S1301, S1305, S1326, S1343 to S1347, S1357, S1360, S1361, S1409, S1475 to S1490, S1531, W02, W19, W22, W26. Most are seen by the way in steps 1, 2 and 11: note them while there, not in a run of their own. W22 is on paper already.

## By hand, one person at the keys (main PC, about two hours, best first)

On a test save, never the owner's. If the owner plays the pack themself, their word is worth more than all of this: ask them only for A and D.

| | What | Closes |
| --- | --- | --- |
| A | The first journey: Cloudrest, the sect road, the sect, back after dark; buy at three shops, sit once, fly once | L0043, F030, L1536, L3855, L3856, L3857, L3859, L3862, L3864, L3865, L3867, L3870 |
| B | One place of each land to its very end: found by its clue, everything done, left, back the next day, saved, opened again. Ride one ferry on the way and look at it leave | stands for the last part of `.play`; F200.1, F200.2, L2485.1, L2485.2, L1098, L4658 |
| C | Table C of `PROOF-lands-c.md` | 17 rows of the expansion |
| D | With headphones: one stop in each land by day and by night, the harbour bell, E252.r1, E326.r1, E341.r1 | the owner only: S1440 to S1469, W23, L3351, L0096, L3017, L3245, L3451 |
| E | `NEXT-PACK-ROWS.md` group 4, sitting "Walking, stairs, sword and mount" | 26 of ours |
| F | The same, "A fight, a death, a next life" | 12 of ours, S1606 to S1618 |

## In quiet, main PC only

The five single costs of G2 first (`cost.sh` waits by itself). Then the expansion's pack against G2 at the same settings: `prep/F-LOOK.md` D1 to D3. Closes L3715, L3735, L3739, L3740, L3741, L3745, L3747, L3748, L3760, L3835, L4006, W24.

# World-e4: who plays what (29 December, 14:30, by lands-13-16)

World-e4 comes about 20:00. All first sittings were played in World-e3 on the main PC. The second PC's folder is `F:/AscendantDao-second-pc-e4` (scripts in `unity/out/second-pc-e4/`); it brings the main PC's test cultivators of its eight lands along. Agreed with the expansion (14:40):

| PC | Sittings 2, 3 and later of |
| --- | --- |
| Main | Venom Jungle, Red Dust, Fallen Battlefield, Soul Valley, Azure Foothills, Ember Wastes, Kunlun, Leviathan Coast |
| Second | Mirage Sands, Ghostlight Fens, Blackwind Marsh, Southern Wilds, Thousand Isles, Cloudpiercer, Frostpeak, Willowmere |

| Second PC, in this order | What | Steps below |
| --- | --- | --- |
| `stops` | the owner's walk, stop by stop: `STOPS-9-16.md` | |
| `patches` | the overhaul's and the people's patches, never run | 1, 1b, 1c, 1d |
| `tasks` | sittings 2 and 3 of its eight lands | |
| `checks` | bouts (and once without `bout-farther`), e3's six new checks, the pages and ways of `e4-checks`, the second PC's one-picture views; last the long ones | 1h, 1i |
| `more` | sitting 4 and the festivals | |
| `lands`, `houses` | sites, folk, stories, herds, weather, rooms: all sixteen lands are built anew | 6, 9, 10, 11 |
| `long`, `walks` | two hours; the roads between lands, the long stair, the lairs of its eight lands | 7, 1j |
| `uses` | what the pages offer (`-use`), only after the main PC has tried one land | |
| `mouse` | only on the owner's word | 4 |

The main PC keeps World-e4's new checks, because mends for World-e5 hang on them (clever, junglevoices, openforge, gale, lowmist, qishapes, sageseat, roomlamps, lives-played, daywalked, the border places, the shelters, two houses with `-pages`, one-main, e4-again, the stones before and after); of the walks sect, marsh, causeway and the lairs of its eight lands; the trial lands at eye height, `keep-round.mjs` (it needs the website's own code), sound, frame times and the journey.

# World-e3: who plays what (29 December, 07:00, by lands-13-16)

World-e3 comes about noon, with `tour-goes-round`: the tour stays in a land until nothing new opens. So each land is played **twice on one account**, at least 25 minutes apart, and the 21:00 runs of e2 fall away. The owner carries this pack's folder, not e2's. If e2's was carried all the same, the second PC plays only `first` and `patches` of it.

| PC | Lands | Tasks |
| --- | --- | ---: |
| Main | Venom Jungle, Red Dust, Fallen Battlefield, Soul Valley, Azure Foothills, Ember Wastes (the six built anew), Kunlun, Leviathan Coast | 913 |
| Second | Mirage Sands, Willowmere, Frostpeak, Blackwind Marsh, Cloudpiercer, Southern Wilds, Thousand Isles, Ghostlight Fens | 919 |

Agreed with the expansion. Mirage Sands is played first on both, to compare; the second PC's counts. **Changed on 29 December, 12:30, by the coordinator:** the main PC plays first sittings until 14:50 (its own lands, then Willowmere, Frostpeak, Cloudpiercer, Isles, Wilds, Marsh, Fens) and then builds World-e4. The second PC begins with Mirage Sands and comes from the other end (Fens, Marsh, Wilds, Isles, Cloudpiercer, Frostpeak, Willowmere). Who played what stands under "Lands played in e3" in `Reference/Second-PC-checks.md`; the second PC's script reads it and leaves out what the main PC has. Whoever plays a land's first sitting plays its second, on the same account.

**The order of sittings is the same on both:** the first plain one for all lands, the second for all, then the readied 3 and 4 (`docs/world-plan/finish/test-account.mjs` on steam-lore: `ready` once, `next` before each), then one for each festival. A copy of the account is kept before each. The second PC plays `patches` (with `strange` and `junglevoices`) between the plain and the readied ones; then `lands`, `houses`, `mouse` and `long` as in the table for e2 below. What is done is read from the save by `unity/out/second-pc-e3/tasks.py`; its lists come into the notes as `Reference/E3-tasks.md`.

# World-e2: who plays what (29 December, by lands-13-16)

World-e2 (`steam-lore` ee8d74ca) holds set 1, the thirteen land patches, and `over-01` to `over-25` with `people-1` to `people-6`: most of what the table below calls the second round. The main PC's order is the expansion's: views, `under`, the mended places, then every task of every land at 10:00, then at 21:00. The second PC takes what that order reaches last or not at all. Its folder is `F:/AscendantDao-second-pc`, results under "E2" in `Reference/Second-PC-checks.md`. It finishes G2 first.

| Second PC, in this order | What | Steps here |
| --- | --- | --- |
| `first` | Mirage Sands' tasks at 10:00, on both PCs, to compare; the two shelters of Willowmere, twice | 1f |
| `patches` | the overhaul's and the people's patches, each alone, and five old ways that must FAIL; map, doors, acts, sway, dusk | 1, 1b, 1c |
| `tasks` | every task of every land at **21:00**, from Leviathan Coast back to Mirage Sands: the main PC's order turned round | 1, 3 |
| `lands` | sites, folk, stories in all sixteen lands, keep, faults, stir, herds, birds, weather, moves, gaits | 9, 10, 11, 6 |
| `houses` | one house of each kind and arrangement | 6 |
| `mouse`, only when nobody uses the PC | hunts, den, every king, every terror's lair | 4 |
| `long`, by night | two hours | 7 |

The main PC keeps: 10:00 in all lands, the views, `under`, `fallspray`, `clever`, `bystanders`, `divers`, the last lands in one piece, frame times, sound, the journey. **When it comes to 21:00, look under "E2" first**: a land that stands there is played.

# Second round: Wednesday's pack

First what is new, then what changed ground, then the short list. **When the set is closed on Tuesday night, each patch's own line "what to look at" is added here; the lands built anew are played again in step 1.**

| | Run | PC | Look at | Closes |
| --- | --- | --- | --- | --- |
| 1 | The fourteen patches of the overhaul (`over-01` to `over-14` in `finish/patches/`): `unity/out/overhaul/g3/play.sh`, a draft that was never run. It has them all, then the old ways, which must FAIL. Set its PACK and its folder first. Its `den` wants a still PC, so that one on M | S | `h-door-view` and `h-angry-wood` first: they are the ones that may have to come out | L1415, L2728, L2752, L2855.1, L2976, L3064, L3549, L3638, L4164, L1881 |
| 1b | The five patches of living-world (`docs/world-plan/finish/patches/people-and-beasts.md` on steam-lore): `-savecheck lastlands -only bytheway`, then `bystanders` again, `grazing`, `leadbird`, `wolfprints` (on High), `idoleyes`, each with `-shots` | S | not measured | the last column of that file: hands on broom, pot and flute; the mount's neck; does one follow the bird; prints beside the path; lights in the eyes. How the flute sounds only the owner hears | L1522, L1528, L1529, L1799, L2200, L4292, L3597, L3376, L1554; in part L1826, L2841 |
| 1c | `people-6-pond-life`, the sixth of the same file: `$Q tour $X/pondlife -savecheck lastlands -only pondlife -shots` (sets High itself) | S | about 15 min, reckoned | `pondlife-dragonfly-`, `-frog-`, `-leapt-`, `-moths-` for venomJungle (the land of L2385 and L2386), blackwindMarsh and ghostlightFens, and `pondlife-old-frog`: is a frog known for a frog from two metres, does it leap into the water, do the moths keep out of wall and paper, does the old frog sit well on its rock by the first fishing place of the Foothills (a rock that stands there already, no land build). The plop only the owner hears | L2386, L3377; L2385 with a look at venomJungle:loomTrees |
| 1d | `people-7-strangers` (needs `people-1` first) and `people-8-jungle-voices`, same file: `$Q tour $X/strange -savecheck lastlands -only strange -shots`; `-only bytheway` (step 1b) only once this one is in, as they share a file; `-only junglevoices` | S | not measured | `strange-hurt`, `-hurt-near`, `-hurt-met`: splint on the shin, bandage on the arm, hurt and not only tired; `-stuck-gathers`, `-stuck-lost`, `-stuck-stone`: is it plainly a failure, are the strokes understood; `-angler-far`, `-angler-on-water`, `-angler-bank`: on the water and not in it, feet not sunk at the bank. The jungle's voices have no pictures: only the owner hears them | L3177, L3366, L3370; L2390 only by the owner's ear |
| 1e | What the second PC saw in G2: `$Q tour $X/again -savecheck views -views "$V/again.txt"`, then the same with `again-2.txt` in `$X/again-2` | S | not measured | `fen-walk-*`: boards on the mud, not under it (no rail on dry ground is meant so); `spray-near`, `fall-close`: threads and no slanted bands, only with `prep/faults/fall-threads.patch` in; `garden-front`: the garden from before, not its roof; `ripples-rain-near`: rings; `deck-a`, `deck-b`: the bow | L1380, F258.1, L2833; L1383 with `-only fallspray` |
| 1f | Two shelters of Willowmere, twice, nothing beside it: `$Q tour $X/shelters-1 -savecheck sites -land willowmere -only shelter_willowmere -shots`, then `$X/shelters-2` | S | not measured | `shelter_willowmere_4` and `_5` stood 1.8 and 2.0 m off the written ground in G2, and passed on D1, E1, F1 and F3. More than 1.2 m is a FAIL. If one fails again: on what does the player stand in its picture (bench, roof, bank)? | none; a FAIL twice goes to the land's builder |
| 1g | What `plan-again` missed (its eyes stood 4.8 m too high, over roofs and leaves): `$Q tour $X/plan-front -savecheck views -views "$V/plan-front.txt"` | S | about 5 min (32 views) | Played in World-e2 (132 views, 16 rows closed). Now only what was moved since (steam-lore f897f419): play it in a pack that has the Foothills built after that; and the third list (prep/kit-d2/eleventh/third): the bow on the deck, a frosted window by day and night, both bleached houses near and far; a pearl diver from the side (L2465). A door or roof of those two in the wrong stuff: leave the two models out. `prep/views/plan-front.mjs` says why the heights in the file are below nought |
| 1h | One picture for each row that lacks one: `$Q tour $X/one-main -savecheck views -views "$V/e3-one-picture-main.txt"` on the main PC, `$Q tour $X/one-second -savecheck views -views "$V/e3-one-picture-second.txt"` on the second | both | about 17 min (104 views) and 14 min (82 views), reckoned; best lands first, so it may be cut short | the row number is in each file beside its views | 136 rows, list in `OPEN-BY-WHAT-CLOSES.md` |
| 1i | Only if `prep/checks/e3-more-checks.patch` is in the pack: `$Q tour $X/more -savecheck lastlands -only beastsheet -shots`, then `ferryride`, `mountways`, `bodyways`, `swordways`, `followed`, one each | S | 2 to 8 min each, reckoned; never played | what each proves: `prep/checks/README.md` | about 25 rows, some in part |
| 1j | Walks: `$Q tour $X/road-sect -savecheck road -route "$V/../routes/routes.txt" -only sect -every 40`, again with `-hour 20`; then `marsh`, `causeway`, the 16 `lair-<land>`, and the `road-<land>-<land>` in spare time. Without the patch leave out `-every` and `-hour`: it still says the minutes and where one sticks | both | sect 8 min both ways, the lairs under 2 min each, the border roads 4 h one way in all | stuck at a lair of the Coast or the Isles is no fault: they lie in water | L1536 L1714 L3851 L3902 L1173 L1188 and others |
| 2 | `$Q tour $X/lastlands -savecheck lastlands`: with `j-order` in, in one piece; without it in short groups, as `g2/lost.sh` has them | M, night | under "left them with the sword drawn" any name but `atnothing` is worth a look; the bell, the jars, the motes and the second act pass in one piece now; `below` and `divers` without their own FAIL | L2909 with a save that has made the journeys |
| 3 | Step 1 of the first round for the lands built anew on Tuesday night, only the places that changed and those that failed | both, as before | what the first round called wrong | the failed ones |
| 4 | `$Q tour $X/moves -savecheck moves -shots` at 1280 by 720 and at 2560 by 1440 | S | words whole, none over another | L3630, L3637, L3641 |
| 5 | Ember's road from the air, one view; the wet edge of the Isles; every view of the first round whose point stood wrong | M | two wheel tracks from the air; no squares | L1302, L2456 and what was left |
| 6 | Rooms, folk, stories of the lands built anew | S | no new line against the first round | W14 to W17 |
| 7 | `$Q run $H/journey/long-check.py -minutes 120` | S, last at night | memory level after the first round | L4461 |
| 8 | The same test save in Unity, on the web and back | M | nothing twice, nothing lost | L3911, L4034, L0035, W10 |

**The short list, on Thursday's last pack, whatever else happens:** it starts, an old save opens with nothing lost, one hunt, one shop, one place of the expansion, the map, save and open again; `lastlands` in one piece; `kit-links` PASS.

## What neither round closes
- Words, clips, money and "do you want this" from the owner: they stay open or held, each says which.
- What needs a land or a kit piece that is not handed in by Wednesday 14:00 (World-e4 builds as many lands as need it): "after Thursday", said in its row.
- The way to Frostpeak's great bell (L1207): no footpath of today moves this week. Its picture (L1209) is taken from 4172 E, 2945 N.
- 44 of the rows that were waiting for the expansion have **no** answer in it (six of them, L2057, L2130, L2132, L2213, L2218 and L2472, stand in the lands by the overhaul's own plans). That was found today by reading its rows; each says now what it needs. Most are one short story each: L1736, L2003, L2162, L2416, L2768, L2851, L2853, F090.2, F222.3 and others, all with words for the owner.
