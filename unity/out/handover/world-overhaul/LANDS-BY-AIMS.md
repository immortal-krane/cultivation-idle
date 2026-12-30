# The lands by the thirteen aims (Part 17.4)

27 December 2026. Written from reports, check logs, code and pictures. No game, Unity or Blender was started. A picture proves no motion and no sound. No sound has been heard: only the owner can do that.

States: **there, checked** (a check or a picture names it), **there, not checked**, **weak**, **missing**. "Checked" does not mean played by hand or judged as good.

Short names for proof: "report" is `unity/out/<land>-report.txt`; "f1/..." and "e1/..." are under `unity/out/overhaul/`; "batch x" is a picture in `unity/out/batch-<land>-views-<land>/`; named documents are in this folder or `f1/look/`; L numbers are rows of FINISH-LEDGER.md.

## Table 1: 16 lands by 13 aims

### 01 Azure Cloud Foothills (`azureFoothills`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Walled Cloudrest, the sect above it, the Patriarch’s Pine | there, checked | PLACES-REST 8 calls Azure, Willowmere and Blackwind hard to tell apart; the sect stair and city do set it apart (f1/lighter/sect-gate.png, batch fly-town-00) |
| 2 principal settlement | Cloudrest City (1005 people) | there, checked | village check in the report; batch fly-town-00; VISUAL-AUDIT found the inner half empty lawn (older) |
| 3 supporting settlements | Riverside, Merchant, Farming, Hunter, Mountain, Mining | there, checked | report village check: none walks into anything (1 in Cloudrest) |
| 4 exploration route | Road up to the sect and the Cliff Stair | there, checked | road and way checks (report); SESSION 6 den check; not walked by hand |
| 5 underground or concealed destination | Spring Cave, Wolf’s Den, Hermit’s Cave, Foothills mine (four caves) | there, checked | f1/under.txt.log PASS all four; some cave mouths still torn (ledger L5584) |
| 6 side-story chain | The Cup Still Warm; Hua Lian’s Rope; What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | Eight named people, among them Hua Lian and Sect Head Lu Changfeng | there, checked | f1/folk.txt.log, e1 (154 PASS); whether they are memorable is not judged |
| 8 enhanced hidden place | The Hermit’s Empty Cave (tea still steaming) | there, checked | f1/sites.txt.log PASS; wonders check knows the cave; Wonders.cs HermitsTea |
| 9 terror encounter | Greymane, the Wolf Who Waits, at his den | weak | Lair check passes (f1 hunts and den checks); its fight habit is venom tide, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Disciple’s cairn, urn among the pine’s roots, fisherman’s box | there, checked | f1/sites.txt.log; folk check searches the cairn |
| 11 region's own sound | Knock of bamboo, sect bell; dawn chorus, thrush, birds | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Market at night, lit lanterns | there, checked | f1/lighter/market-night.png; shop lamps mended on E1 (e1/JUDGED.md) |
| 13 cultivation opportunity | Nine seats; Hua Lian’s needles seat has a story beat | there, checked | sites.txt.log PASS seats; story-azureFoothills huaLianRope/needles PASS |

### 02 Willowmere Plains (`willowmere`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Water town, paddies, willows | weak | PLACES-REST 8: hard to tell from Azure and Blackwind; my look: white houses and lawn (batch willowmere-town) |
| 2 principal settlement | Willowmere town, ringed by its canal (285 people) | weak | VISUAL-AUDIT and SECOND-LOOK-1-5 finding 9: rows of like houses; streets at dusk look good (willowmere-street) |
| 3 supporting settlements | Reed Landing, Paddyford, Dyke End, Millrace, Goosewater | weak | village checks pass, but one house style (waterTown); more styles are owner question 21 (ledger L3882) |
| 4 exploration route | Path to the sunken ferry (610 m) and the willow road | weak | Session 13 built the path; no one great way is named (L3883); roads cross bare lawn (VISUAL-AUDIT) |
| 5 underground or concealed destination | None. A mill cellar room is built in the kit, no mouth leads to it | missing | report: no "lies behind" line; Editor cavern table has no mill entry (hollows.py cavernMillCellar) |
| 6 side-story chain | The First Bowl; What the Mill Grinds; What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | No named person | missing | NPCS.md: no named person stands here; none found |
| 8 enhanced hidden place | The Miller’s Silent Wheel (stones grind, flour drifts) | there, checked | f1/sites.txt.log PASS; story millGrinds passed; Wonders.cs SilentMill; sound not heard |
| 9 terror encounter | Mud-Jaw, Eater of Ferries | weak | Lair check passes (f1/lairs.txt.log); its fight habit is venom tide, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | First bowl, miller’s strongbox, shepherd’s lookout | there, checked | f1/sites.txt.log |
| 11 region's own sound | Frogs; landing, geese, hens, night river | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Rice Mother’s bowl at dawn; mill at dawn; lamps at dusk | there, checked | story beats firstBowl/dawn, millGrinds/dawn passed |
| 13 cultivation opportunity | Five seats; water at the lake and willow bank | weak | sites.txt.log PASS seats; no story beat sits at any of them |

### 03 Blackwind Marsh (`blackwindMarsh`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Stilt halls, boardwalks, reeds, mud villages | weak | from the air and the shrines it reads; on arrival it does not (batch blackwindMarsh-arrive); PLACES-REST 8 hard to tell apart |
| 2 principal settlement | Reedmoor Landing (86 people) | weak | L3880 names it weak; arrival shows a fenced mud yard and plain houses, little water (batch blackwindMarsh-arrive); SECOND-LOOK-1-5 liked it from the air |
| 3 supporting settlements | Rushlight, Cinnabar Ford, Eelgrass | there, checked | own marsh houses, Session 16/17 checks and pictures; Eelgrass not seen |
| 4 exploration route | The boardwalks to the four landmarks over water | there, not checked | Session 17 planks to each; SECOND-LOOK-1-5: the long walk not seen |
| 5 underground or concealed destination | None | missing | report: no "lies behind" line; bog-iron mine left out on purpose (Session 17) |
| 6 side-story chain | Who Trims the Lamp; The Scout’s Cache; What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | Eight named people, among them Mu Chengfeng the ferryman and the Blood Moon | there, checked | f1/folk.txt.log, e1 (154 PASS); whether they are memorable is not judged |
| 8 enhanced hidden place | The Shrine in the Reeds (kept lamp, wet footprints) | there, checked | f1/sites.txt.log PASS; story trimsLamp passed; lamp not seen across water (QUESTS build-first table) |
| 9 terror encounter | Old Sunken-Eye | weak | Lair check passes (f1/lairs.txt.log; its roof reeds not seen); its fight habit is venom tide, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Bones in the reeds, offering jar, scout’s cache | weak | PLACES-REST 3: marshBones lies in open meadow, not reeds |
| 11 region's own sound | Frogs, creaks; frog loop at night, crows | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Lamp out in the third hour; frogs at night | there, checked | story trimsLamp/dark and seat beats (2.5 to 4 o’clock) passed |
| 13 cultivation opportunity | Five seats; the seat in the reeds | there, checked | sites.txt.log PASS; story-blackwindMarsh trimsLamp seat beat |

### 04 Red Dust Crossroads (`redDust`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Red earth, flat earth houses, mesas, drum tower | there, checked | batch redDust-town and -street; PLACES-REST 8 finds parts like Ember and Kunlun |
| 2 principal settlement | Red Dust City (729 people) | there, checked | batch redDust-street (tower at dusk); SECOND-LOOK-1-5 "what looks good" |
| 3 supporting settlements | Ochre Wells, Mapleford, Kilnrow, Cinnabar Cut, Saltgate, Caravan Rest | there, checked | Session 19 pictures and checks; Caravan Rest has a 2 m step by its back street (AFTER-16-LANDS) |
| 4 exploration route | Caravan road of red arches; milestone to customs house | there, checked | story tollKeeper 4 of 4 walks milestone, banners, house |
| 5 underground or concealed destination | Cinnabar diggings and Kilnrow’s own diggings | there, checked | f1/under.txt.log PASS both |
| 6 side-story chain | A Coin for a Debt; The Toll-Keeper’s Last Day; The Ledger and the Debt; What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | No named person | missing | NPCS.md: no named person stands here; none found |
| 8 enhanced hidden place | The Debtors’ Well (full of coins) | there, checked | f1/sites.txt.log PASS; story coinForDebt; batch sites picture hpDebtorsWell |
| 9 terror encounter | Red Ledger, the Bandit Lord | weak | Lair check passes (f1/lairs.txt.log; PLACES-REST: a plain block wall at the lair); its fight habit is stone shell, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Customs strongroom, caravan master, smuggler’s jar | there, checked | f1/sites.txt.log; strongroom chest seen in no picture |
| 11 region's own sound | Chain clank; wagon, camels, horse | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Lit street at dusk; a far lantern on a height | weak | batch redDust-street; KNOWN-ISSUES: the lantern will hardly ever be seen |
| 13 cultivation opportunity | Five seats; the old arches, the Dust River | weak | sites.txt.log PASS; no story beat sits at any of them |

### 05 Ember Wastes (`emberWastes`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Ash ground, dark slopes, furnaces and lava | weak | PLACES-REST 8: hard to tell from Red Dust and parts of Kunlun; the city street is brown (f1/lighter ember arrive); the crater and lava do read (SECOND-LOOK-1-5) |
| 2 principal settlement | Cinderforge City (674 people) | there, checked | f1/lighter/emberWastes street at dusk; SECOND-LOOK-1-5 best picture from the crater rim |
| 3 supporting settlements | Slagfoot, Cooling Ford, Emberhook, Saltash | weak | checks pass; they share the earth-house family with Red Dust (plan style dustVillage) |
| 4 exploration route | Road past the Ash Colossus to the south pass | there, checked | story yearlyMeasuring 4 of 4 |
| 5 underground or concealed destination | Scorch-iron diggings (same cave shape as other mines) | weak | f1/under.txt.log PASS; it is the shared cavernMine with its own rock and ore. A cold furnace room is built, not connected |
| 6 side-story chain | Five tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | An Qiyue and the Hundred Pills: Wen Shuyi, Gao Bai, Pei Ruolan | there, checked | f1/folk.txt.log, e1 (154 PASS); whether they are memorable is not judged |
| 8 enhanced hidden place | The Glass Field (shows the duel) | there, checked | f1/sites.txt.log PASS; story glassRemembers; Wonders.cs GlassField |
| 9 terror encounter | The Cinder Widow | weak | Lair check passes (f1/lairs*.txt.log dens); its fight habit is last stand, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Stash under the furnace, prospector, surveyor’s cairn | there, checked | f1/sites.txt.log; the chest is seen in no picture (n16a) |
| 11 region's own sound | Smith’s hammer, vents; steam, mud, far thunder | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Lit windows and lanterns at dusk | weak | f1/lighter ember street; no tale, call or wonder of its own for the night |
| 13 cultivation opportunity | Five seats; the top of the south pass | there, checked | sites.txt.log PASS; story yearlyMeasuring/pass |

### 06 Frostpeak Range (`frostpeak`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Snow, frozen lake, log houses, the sage in ice | there, checked | PLACES-REST 8 "known at once"; batch frostpeak arrive and town-air |
| 2 principal settlement | Frostmarch Hold (163 people) by the lake | there, checked | batch town-air; arrival now on the lake road (session 22) |
| 3 supporting settlements | Pinewatch, Coldforge, Warmwater, Snowmelt | there, checked | own log houses, session 22; Pinewatch windows dark at night (SECOND-LOOK-6-8) |
| 4 exploration route | The pass with its cairns | there, checked | story cairnsEnd 3 of 3 |
| 5 underground or concealed destination | Coldforge frost-jade mine (same cave shape as others) | weak | f1/under.txt.log PASS; shared cavernMine. An ice den room is built, no mouth in the cavern table |
| 6 side-story chain | Five tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | Kong Jue, Jing Yuan, Mo Gang, Bai Luoxue, Luo Qingtian | there, checked | f1/folk.txt.log, e1 (154 PASS); whether they are memorable is not judged |
| 8 enhanced hidden place | The Bell Under the Ice (rings at dawn) | weak | story bellRingsOnce passed; VIEWS bell-stand shows a lone rock lump and no bell |
| 9 terror encounter | Whitefang of the High Pass | weak | Lair check passes (f1 dens; e1 perch picture); its fight habit is venom tide, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Talisman, ice-walker’s cairn, jar in the snow | weak | PLACES-REST 3: frostUrn lies on green forest floor, not snow |
| 11 region's own sound | Ice cracking; wolves at night | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Dawn note on the ice; fog at the sage’s mouth at night; bell struck thrice a day | there, checked | story beats bellRingsOnce/dawn, sagesBreath/night passed |
| 13 cultivation opportunity | Five seats; the seat by the frozen lake | there, checked | sites.txt.log PASS; story bellRingsOnce/dawn |

### 07 Kunlun Highlands (`kunlun`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Golden grass, stone peaks, the fallen sword sect | there, checked | batch kunlun town-air, f1 site kunlunGate; PLACES-REST 8: parts like Red Dust and Ember |
| 2 principal settlement | Ramstone Camp (172 people) | there, checked | batch kunlun arrive (horned flat houses, peaks behind) |
| 3 supporting settlements | Hornfold, Underfall, Seafoot | weak | session 22: Ramstone and Hornfold look much alike; Seafoot’s road lies in a trench |
| 4 exploration route | Gate, sword cliff, First Step through the ruin | there, checked | story wentRound 3 of 3 |
| 5 underground or concealed destination | Ramstone diggings, with its own cave | there, checked | f1/under.txt.log PASS (cavern_kunlun) |
| 6 side-story chain | Five tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | No named person | missing | NPCS.md: no named person stands here; none found |
| 8 enhanced hidden place | The First Step (a print answers) | there, checked | f1/sites.txt.log PASS; VISUAL-AUDIT: two flat slabs by day (older) |
| 9 terror encounter | The Hollow Swordsman | weak | Lair check passes (f1 dens; a fix for the wrong beast waking came after e1); its fight habit is stone shell, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Gatehouse cache, the disciple who went round, miners’ cairn | there, checked | f1/sites.txt.log |
| 11 region's own sound | Falling stone; eagle, clash of metal, sheep | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Lit windows at Ramstone | weak | SECOND-LOOK-6-8: windows glow; no hour in any tale, call or wonder here |
| 13 cultivation opportunity | Five seats; where the bell can be heard | there, checked | sites.txt.log PASS; story bellPutDown/rain |

### 08 Mirage Sands (`mirageSands`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Mud brick and domes, dunes, the lying Watcher | there, checked | AFTER-16-LANDS Mirage table; PLACES-REST 8 "mostly" known |
| 2 principal settlement | Ninewells Oasis (289 people) round the lake | there, checked | AFTER-16-LANDS; a lantern hung before the head in the bazaar (patch then) |
| 3 supporting settlements | Palm Gate, Potters’ Shade, Glasswind, Saltferry, Green Edge | there, checked | n16a pictures; Potters’ Shade shows no kiln |
| 4 exploration route | The nine wells | there, checked | story nineWells 9 of 9 |
| 5 underground or concealed destination | The Buried Court; sun-gold cuttings | there, checked | f1/under.txt.log PASS both; the court is a cave of its own |
| 6 side-story chain | Six tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | No named person | missing | NPCS.md: no named person stands here; none found |
| 8 enhanced hidden place | The Caravan That Arrived (bell staves, bells under sand) | there, checked | f1/sites.txt.log PASS; story facesOasis; sand heaps were hard and pale (AFTER-16-LANDS) |
| 9 terror encounter | The Thirst That Walks | weak | Lair check passes (f1 dens); its fight habit is soul backlash, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Watcher’s offering, second-oasis man, grave robber’s stash | weak | sandUrn stands inside the Watcher and was in no picture (session 22, n16a) |
| 11 region's own sound | One camel bell of its own; camels as in Red Dust | weak | book.txt: the only recording is Red Dust’s camel, pitched lower; not heard |
| 12 day and night change | Noon and midnight at the Dead King’s Sundial | there, checked | story noonTomb 4 of 4 (noon, midnight, tomb) |
| 13 cultivation opportunity | Six seats; the Watcher’s shoulder | there, checked | sites.txt.log PASS; “From Her Shoulder” seat beat |

### 09 Leviathan Coast (`leviathanCoast`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Dark timber fishing villages, the great bones, the harbour | there, checked | AFTER-16-LANDS |
| 2 principal settlement | Tidewatch Harbour (93 people) | weak | L3880 names it weak; air view is a grid of small dark houses round a round lagoon; the street shows no sea (batch town-air, town-net) |
| 3 supporting settlements | Ribstead, Dewfield, Saltgrass, Stoneshelf, Gullwatch | there, checked | own tarred houses; n16a |
| 4 exploration route | The shore from the pier to the Great Jaw and Tide Bell | there, not checked | stories visit each; no check walks it as one way |
| 5 underground or concealed destination | Dragonvein cuttings (shared cave shape) | weak | f1/under.txt.log PASS; shared cavernMine. A cave under the Jaw is built, not connected |
| 6 side-story chain | Seven tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | Shang Yinniang and Du Zhanhun | there, checked | f1/folk.txt.log, e1 (154 PASS); whether they are memorable is not judged |
| 8 enhanced hidden place | The Drowned Gate | there, checked | f1/sites.txt.log PASS; story lowestTide; VIEWS: too far to see its shells |
| 9 terror encounter | The Tide That Remembers | weak | Lair check passes (den check; the block test broke in the check itself, lairs-rest.txt.log); its fight habit is venom tide, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Sea chest, what the jaw guarded, the hunter | weak | PLACES-REST 3: coastBones lies on inland grass |
| 11 region's own sound | Creaking timber, surf; gulls, whale | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Boats out by night with a lamp, home at dusk | there, checked | f1/wonders.txt.log boat checks |
| 13 cultivation opportunity | Six seats; over the harbour | there, checked | sites.txt.log PASS; story blankPlanks/dusk |

### 10 Valley of Wailing Souls (`soulValley`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Grey-violet grass, dead trees, stone needles, soul gates | there, checked | AFTER-16-LANDS; PLACES-REST 8 "known at once" |
| 2 principal settlement | Lantern Rest (114 people) | there, checked | SECOND-LOOK-9-12: good; arrival looks up the lane |
| 3 supporting settlements | Gorgehead, Plumbank, Lampfold | there, checked | own ash houses, n16a |
| 4 exploration route | The funeral road with its halts and drifting lights | there, checked | f1/wonders.txt.log: 13 of 63 lit at ten at night |
| 5 underground or concealed destination | Gorgehead jade workings, with its own cave | there, checked | f1/under.txt.log PASS; very dark at the stream (e1/JUDGED) |
| 6 side-story chain | Four tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | Shen Yue, Geng Wuyou and the Nine Star pavilion | there, checked | f1/folk.txt.log, e1 (154 PASS); whether they are memorable is not judged |
| 8 enhanced hidden place | The Stone of the Last Word | there, checked | f1/sites.txt.log PASS; story lastWord; Wonders.cs LastWord |
| 9 terror encounter | The Weeping Magistrate | weak | Lair check passes (f1 dens); its fight habit is soul backlash, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Thirteenth stone, quiet cairn, formation kit | there, checked | f1/sites.txt.log |
| 11 region's own sound | A hush with almost a voice; loon, dread drone | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Funeral lights at night; the pool at dusk | there, checked | wonders check; “The Moon Oracle’s Pool” dusk beat passed |
| 13 cultivation opportunity | Five seats; the seat that faces the Circle | there, checked | sites.txt.log PASS; “Count the Stones” seat beat |

### 11 Myriad Venom Jungle (`venomJungle`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Giant trees, coiled idol, palm-roofed houses | there, checked | AFTER-16-LANDS; PLACES-REST 8: hard to tell from the Southern Wilds |
| 2 principal settlement | Nineleaf Camp (100 people) | there, checked | SECOND-LOOK-9-12: good; dark at night (AFTER-16-LANDS) |
| 3 supporting settlements | Fernwater, Mistpen, Saltvine | there, checked | own houses, n16a |
| 4 exploration route | Trail past the beast pens into the deep wood | there, checked | “The Body Cultivator Who Went Deep” passed |
| 5 underground or concealed destination | None | missing | report: no "lies behind" line; green-copper mine never built |
| 6 side-story chain | Five tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | Tuoba Ye, Lan Ruoxi and Myriad Beast | there, checked | f1/folk.txt.log, e1 (154 PASS); whether they are memorable is not judged |
| 8 enhanced hidden place | The Hanging Garden (still in flower) | weak | f1 QUIET flag 7: one arrives before a bare smooth rock wall |
| 9 terror encounter | Nine-Sting Grandmother | weak | Lair check passes (f1 den passes; two wall tests fail, lairs-rest.txt.log); its fight habit is venom tide, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Idol’s bowl, the Mother Tree’s gift, the body cultivator | there, checked | f1/sites.txt.log |
| 11 region's own sound | Drips, high frogs; jungle night, growl, birds | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | The idol’s bowl full at dusk, empty at dawn | there, checked | “Where the Venom Goes” dusk and dawn beats passed |
| 13 cultivation opportunity | Six seats; facing the Mother Tree | there, checked | sites.txt.log PASS; “Barefoot to the Mother Tree” seat beat |

### 12 The Thousand Isles (`thousandIsles`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | White and shell-pink houses, coral arches, the turtle island | there, checked | AFTER-16-LANDS "the strongest"; PLACES-REST 8 "known at once" |
| 2 principal settlement | Pearlhaven (161 people) | there, checked | SECOND-LOOK-9-12: good |
| 3 supporting settlements | Goldsteps, Netmend, Lotus Ring | there, checked | own houses, n16a; Netmend’s halt cramped |
| 4 exploration route | Boats and the divers’ boardwalk between isles | there, checked | f1/wonders.txt.log: boat way 476 m clear |
| 5 underground or concealed destination | None. Wreck holds are built in the kit, no mouth leads to them | missing | report: no "lies behind" line; delves.py cavernWreckHold is in no cavern table |
| 6 side-story chain | Five tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | No named person | missing | NPCS.md: no named person stands here; none found |
| 8 enhanced hidden place | The Island That Breathes | weak | f1/look/VIEWS: it rises only a few pixels |
| 9 terror encounter | Grandfather Reef | weak | Lair check passes (f1 dens); its fight habit is venom tide, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Pirate’s chest, founders’ jar, the diver | there, checked | f1/sites.txt.log; the diver’s bones lay on a hill (AFTER-16-LANDS, patch then) |
| 11 region's own sound | Harbour bell and creak; gulls as on the Coast | weak | book.txt: its one recording is the Coast’s gulls; not heard |
| 12 day and night change | Boats home at dusk; touching the figurehead by night | there, checked | wonders boat checks; story touchNose/night passed |
| 13 cultivation opportunity | Seven seats; across from the island | there, checked | sites.txt.log PASS; “The Island That Breathes” breath beat |

### 13 Ghostlight Fens (`ghostlightFens`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Lantern tree, white arches, lamps over black water | weak | fine at night (VISUAL-AUDIT); by day a blue lake with plain houses (f1/lighter lamp-air) |
| 2 principal settlement | Lampwick (72 people) | weak | L3880 names it weak; grey-green roofs and white houses, little lamp to see by day (batch lamp-st1) |
| 3 supporting settlements | Paleford, Tallow End, Last Light | there, checked | own fen houses; report village check |
| 4 exploration route | The Bridge of Lanterns and the causeway | there, checked | “Do Not Follow the Lights” and “The Face That Looks Up” passed |
| 5 underground or concealed destination | None | missing | report: no "lies behind" line; clay pits wait for the owner |
| 6 side-story chain | Six tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | No named person | missing | NPCS.md: no named person stands here; none found |
| 8 enhanced hidden place | The Bridge of Lanterns (lights go on past its end) | there, checked | f1/sites.txt.log PASS; Wonders.cs LanternBridge; n16a day and night pictures |
| 9 terror encounter | The Bride of the Lanterns, by night | weak | Lair check passes (f1 dens; her tale is night only); its fight habit is soul backlash, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Reliquary, lamp-maker’s hollow, the traveller | there, checked | f1/sites.txt.log |
| 11 region's own sound | Drips, a low bell at night; ghost call, dread drone | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Lantern tree, service hours, the Bride at night | there, checked | story beats with night hours passed |
| 13 cultivation opportunity | Six seats; facing the white arches | there, checked | sites.txt.log PASS; story serviceHours/seat |

### 14 Battlefield of Fallen Gods (`fallenBattlefield`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Red ground, the fallen god, banners and swords | there, checked | PLACES-REST 8 "known at once" |
| 2 principal settlement | Banner’s Rest (73 people) | there, checked | f1/lighter fallenBattlefield arrive: dead trees, spear racks, red earth; small for a main town |
| 3 supporting settlements | The Iron Line, Last Well | there, checked | own field houses; n16a |
| 4 exploration route | The war road past siege bows and spear lines | there, not checked | road checks only; no tale walks it as one way |
| 5 underground or concealed destination | Black-iron trenches, with its own cave | there, checked | f1/under.txt.log PASS |
| 6 side-story chain | Five tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | Feng Xiao, Wei Zhaoyan, Qiao Wanqing | there, checked | f1/folk.txt.log, e1 (154 PASS); whether they are memorable is not judged |
| 8 enhanced hidden place | The Banner That Will Not Fall | there, checked | f1/sites.txt.log PASS; story twoBanners; VISUAL-AUDIT: stood small in green (older) |
| 9 terror encounter | The General Who Would Not Lie Down | weak | Lair check passes (f1 den passes; two wall tests fail); its fight habit is stone shell, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Unrusted sword, paymaster’s chest, standard-bearer | there, checked | f1/sites.txt.log |
| 11 region's own sound | Far clank, creak; raven, crows | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | A battle at nightfall on the general’s hill | there, checked | the General’s tale, night beat, passed |
| 13 cultivation opportunity | Seven seats; the seat in the skull | there, checked | sites.txt.log PASS; story seatInSkull; companion stands in a chest there (PLACES-REST) |

### 15 Cloudpiercer Peaks (`cloudpiercer`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Pillar peaks, the long stair, halls above cloud | there, checked | batch cloudpiercer town-air; VISUAL-AUDIT |
| 2 principal settlement | Cloudsaddle (110 people) | weak | L3880 names it weak; white houses with blue roofs on flat green, like any land; the street hides the peaks (f1/lighter arrive, batch town-air) |
| 3 supporting settlements | Pinegate, Saddlefields, Starsilver Rest, Seaward | there, checked | own cloud houses; n16a |
| 4 exploration route | The Long Stair | there, checked | the cup and Stair-Breaker tales passed |
| 5 underground or concealed destination | Starsilver mine (shared cave shape) | weak | f1/under.txt.log PASS; shared cavernMine |
| 6 side-story chain | Four tales | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | No named person | missing | NPCS.md: no named person stands here; none found |
| 8 enhanced hidden place | The Well Into the Sky (noon sky at midnight) | there, checked | f1/sites.txt.log PASS; “Look Down the Well”; Wonders.cs SkyWell |
| 9 terror encounter | The Stair-Breaker | weak | Lair check passes (den passes; block test not played (QUIET)); its fight habit is stone shell, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Pilgrims’ cairn, climber without the stair, monks’ jar | there, checked | f1/sites.txt.log |
| 11 region's own sound | Deep bell; cranes, high wind | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Cold air at the cloud edge before sunrise; the well lit at night | there, checked | “Look Down the Well” edge beat (4.5 to 7) passed |
| 13 cultivation opportunity | Five seats; the edge of the cloud | there, checked | sites.txt.log PASS; “Look Down the Well” edge beat |

### 16 The Southern Wilds (`southernWilds`)

| Aim | What there is | State | Proof or gap |
| --- | --- | --- | --- |
| 1 visual identity | Thatch, red cords, the elder trees | weak | PLACES-REST 8: hard to tell from the Venom Jungle |
| 2 principal settlement | Redcord Watch (106 people), its stockade | there, checked | f1/lighter southernWilds arrive and watch-st1: yellow thatched houses, spear racks |
| 3 supporting settlements | Cordhaven, Reedmere | there, checked | own wild houses; n16a |
| 4 exploration route | The line of the last red cords | there, checked | “Past the Last Red Cord” passed |
| 5 underground or concealed destination | None | missing | report: no "lies behind" line; no mine |
| 6 side-story chain | Five tales and What Is Gone | there, checked | QUESTS.md "Played on E1": every beat passed; how it reads is not judged |
| 7 memorable character | No named person | missing | NPCS.md: no named person stands here; none found |
| 8 enhanced hidden place | The Watcher’s Platform (drum, page, leaves) | weak | f1/JUDGED: smooth plain-brown tree with a tree right before it |
| 9 terror encounter | Antler-Crown, the Old Wood’s Anger | weak | Lair check passes (f1 dens); its fight habit is venom tide, one of four that all bosses share (bossHabits.ts; ledger L3888: own habits are only drafts) |
| 10 extra small discoveries | Hunters’ hoard, the hunter past the cord, egg box | there, checked | f1/sites.txt.log |
| 11 region's own sound | Something large calling; forest, bellow, night jungle | there, not checked | LandSound.cs calls and book.txt recordings; not heard |
| 12 day and night change | Last night’s meat gone from the idol at dawn | there, checked | “The Face on the Idol” dawn beat passed |
| 13 cultivation opportunity | Six seats; before the Elder | there, checked | sites.txt.log PASS; “What the Elder Is Given” seat beat |

## Table 2: visual identity of the lands AFTER-16-LANDS.md has no table row for

That file already has rows for Leviathan Coast, Soul Valley, Venom Jungle, Thousand Isles and Mirage Sands, so those are not repeated. I looked at three pictures a land (two for towns from a batch or f1/lighter set, one place), small, on contact sheets. Older written judgements are marked.

| Land | Does it read as itself? | What a player would notice first as wrong | Judged from |
| --- | --- | --- | --- |
| **Azure Foothills** | Yes: walled city, the long sect stair, the old pine among halls | The city is a flat carpet of like roofs on flat green | batch fly-town-00, f1/lighter/sect-gate, f1/sites/site-patriarchPine |
| **Willowmere** | Only partly: canal, willows and paddies, but the town could be any town | Rows of the same white house on lawn | batch willowmere-town, -street; site-grandmotherWillow; SECOND-LOOK-1-5 finding 9 |
| **Blackwind Marsh** | Yes from the air and at the shrines; weakly on foot in Reedmoor | One arrives before a fence and bare mud, with little water to see | batch blackwindMarsh-town, -arrive; site-drownedShrine |
| **Red Dust** | Yes: red earth, mesas, red gate tower at the end of the street | Grey tiled roofs cover much of a dust city | batch redDust-town, -street; site-hpDebtorsWell |
| **Ember Wastes** | Partly: dark mountains and furnace smoke; the streets are plain brown | The Ash Colossus, met close, is one black mass | f1/lighter ember arrive and street; site-ashColossus |
| **Frostpeak** | Yes, at once: snow, the frozen lake, the sage in ice | The ice's cracks are a very regular net, its far edge a saw | batch arrive, town-air; site-frozenSage; VIEWS.md |
| **Kunlun** | Yes: pale ground, horned flat houses, tall stone peaks | The village stands bare and even on sand-coloured ground; from the air it is small boxes | batch arrive, town-air; site-kunlunGate |
| **Ghostlight Fens** | At night and at the lore places; by day only weakly | By day a bright blue lake and ordinary houses: no ghost light | f1/lighter lamp-air, batch lamp-st1, site-poolOfLights; VISUAL-AUDIT (older) |
| **Fallen Battlefield** | Yes: red ground, dead trees, weapon racks | The red is one flat colour; at the Fallen God's own stand one sees mostly ground, not a god | f1/lighter arrive, rest-st2; site-fallenGod; VISUAL-AUDIT (older) |
| **Cloudpiercer** | Yes from afar (the pillars), no in Cloudsaddle's streets | The town's houses and grass could be Willowmere's | f1/lighter arrive, saddle-st1; batch town-air |
| **Southern Wilds** | Partly: thatch and great roots, close to the Venom Jungle | The Elder of All Trees is smooth tan shapes with no bark | f1/lighter arrive, watch-st1; site-elderOfTrees; f1/JUDGED.md |

### The four towns named as weak (L3880 names them; the reasons are my reading of newer pictures)

L3880 judged from e1/folk-pics, which I did not open for this.

- **Reedmoor** (batch blackwindMarsh-arrive, -town): at eye height it is a fenced mud yard, thatched sheds and the common white house. The water and boardwalks that make the marsh are out of sight. From the air it is good (SECOND-LOOK-1-5).
- **Cloudsaddle** (f1/lighter cloudpiercer-arrive, -saddle-st1; batch town-air): white walls, blue-grey roofs and level grass. Nothing in the street says mountain pass or cloud; it looks like a lowland town.
- **Lampwick** (f1/lighter ghostlightFens-lamp-air; batch lamp-st1): the same white and timber houses, grey-green roofs, blue water. By day nothing says lamps or ghosts beyond a few lanterns.
- **Tidewatch** (batch leviathanCoast town-air, town-net): from above, small dark houses in a grid round a very round lagoon; in the street, white walls and lanterns. Only a few rib arches say "leviathan", and the sea is not in the view.

## Table 3: one quiet seat a land with a reason to sit there

Today's rules treat every seat alike: `src/steam/places.ts` asks only whether the place is a seat, and qi comes by the land or home, not the seat (`engine/systems/abode.ts`, qiDensity). What differs by place: the look of the motes by ground (`QiSigns.cs`, sight only) and the story lines that answer a sit (`Stories.Book.cs`). `doorSit.ts` is about seclusion, and `Rest.cs` about stools and benches; neither touches these seats. No new gain and no new words are proposed.

| Land | Seat (id, name) | Why there and not elsewhere | How it differs from the land's others | Do today's rules treat it differently? |
| --- | --- | --- | --- | --- |
| Azure | seatSpires, the seat among the stone needles | Hua Lian’s tale: the rope heard below the needles | The only Azure seat a tale asks for; sees 420 m | Story line only |
| Willowmere | seatWillowBank, the seat on the willow bank | Water, a view of 388 m, Grandmother Willow about 190 m off | Has a landmark close by; Mud-Jaw’s lair is also about 130 m off | Water motes only; no story |
| Blackwind | seatReeds, the seat in the reeds | Sit in the third hour, while the shrine’s lamp is trimmed | Has an hour (2.5 to 4). The shrine is about 560 m off and the lamp was not seen from here | Water motes; story line |
| Red Dust | seatArches, the seat under the old arches | The old road’s red arches overhead | The only one of the five named for a built thing; no tale, no special ground | No |
| Ember | seatPass, the seat at the top of the south pass | One sees the giant and the town at once | High ground (241 m), tale asks for it | Height motes; story line |
| Frostpeak | seatLakeIce, the seat by the frozen lake | At a still dawn one note comes from the ice | Two tales use it; it sees only 100 m | Snow motes; story lines at dawn and by day |
| Kunlun | seatBell, the seat where the bell can be heard | In rain, the Westwind Bell answers (about 460 m off) | Furthest from a road (402 m); wants wet weather | Height motes; story line |
| Mirage | seatWatcher, the seat at the watcher’s shoulder | See what the Queen sees: the oasis | About 160 m from the great statue, far out (364 m from a road) | Story line only |
| Coast | seatSeaGate, the seat over the harbour | At dusk the boats come in, and they really do | An hour (17.5 to 19.5) joined to the fishing boats | Story line at dusk |
| Soul Valley | seatCircle, the seat that faces the Circle | Look at the twelve stones and the one outside | Right beside its landmark (under 30 m); all seats here are "spirits" ground | Story line only |
| Venom | seatMother, the seat facing the Mother Tree | Sit with no beast; a root beside one is hollow | At the land’s greatest tree, which is still drawn torn close by | Story line (only without a beast) |
| Isles | seatBreath, the seat across from the island | Count the island’s breath for half a minute | Longest sit asked (30 s); water; the rise is very small to see | Water motes; story line |
| Fens | seatShrine, the seat facing the white arches | By night in still weather somebody keeps the hours | Two tales, night only (20.5 to 3.5) | Story lines |
| Battlefield | seatSkull, the seat in the skull | Inside the god’s head; rain outside, or light through the eye | The only seat inside the god; answers both wet and dry | Story lines; the companion stands in a chest (PLACES-REST) |
| Cloudpiercer | seatCloudSea, the seat at the edge of the cloud | Before sunrise the cloud sea is grey and cold air rises | An hour (4.5 to 7); the Well Into the Sky about 125 m off | Story line at dawn |
| Wilds | seatElder, the seat before the Elder | Sit before the tree nobody cuts | At the Elder of All Trees (about 115 m) | Story line only |

Seat places, heights and view lengths are from the reports' "seat:" lines; distances to landmarks are reckoned from those lines. Seat names and hours in tales are from Stories.Book.cs.

## Counts of states by aim

| Aim | there, checked | there, not checked | weak | missing |
| --- | --- | --- | --- | --- |
| 1 visual identity | 11 | 0 | 5 | 0 |
| 2 principal settlement | 11 | 0 | 5 | 0 |
| 3 supporting settlements | 13 | 0 | 3 | 0 |
| 4 exploration route | 12 | 3 | 1 | 0 |
| 5 underground or concealed destination | 6 | 0 | 4 | 6 |
| 6 side-story chain | 16 | 0 | 0 | 0 |
| 7 memorable character | 8 | 0 | 0 | 8 |
| 8 enhanced hidden place | 12 | 0 | 4 | 0 |
| 9 terror encounter | 0 | 0 | 16 | 0 |
| 10 extra small discoveries | 12 | 0 | 4 | 0 |
| 11 region's own sound | 0 | 14 | 2 | 0 |
| 12 day and night change | 13 | 0 | 3 | 0 |
| 13 cultivation opportunity | 14 | 0 | 2 | 0 |
| **All 208** | 128 | 17 | 49 | 14 |

## The five weakest cells

1. **Willowmere, supporting settlements.** One house style for the town and all five villages, on flat lawn and water that already look like the neighbours. Nothing tells a village from the next, and more styles wait on the owner (question 21).
2. **Willowmere, cultivation opportunity.** Five seats, none with a tale, on the land already hardest to tell apart. Nothing but water motes marks one from another.
3. **Cloudpiercer, principal settlement (Cloudsaddle).** The land's peaks are its whole identity and its town neither shows nor echoes them.
4. **Ghostlight Fens, principal settlement (Lampwick).** A town named for lamps in a land of lights that by day is an ordinary waterside village; the land also has no cave and no named person.
5. **Southern Wilds, memorable character.** Nobody there has a name and the tales are told by “the towns”. Eight lands lack a named person; this one also has no cave, and its Watcher’s Platform is weak, so little is left to remember.

Behind these, the widest gap is one row long: all 16 terrors fight with one of four shared habits (venom tide 8, stone shell 4, soul backlash 3, last stand 1).

## Not verified

- Nothing was played by hand, seen moving or heard.
- "Memorable", how stories read, and whether a route feels like a great way are judgements no check makes.
- "Built, not connected" cave rooms: I found no code that leads a mouth to them; I did not look in the built lands.
- The documents' older faults were not all rechecked on the newest build.

## One answer a land, 29 December 2026 (L3880 to L3889)

O/ is `unity/out/overhaul/`, T/ the same folder of the `world-save` tree. Written by two helpers from reports, logs and file names; one in ten checked. "Place check" sets somebody down at a place: it proves neither the walk nor the look. NONE means no answer was found, not that nothing may stand there.
The fights were met and fought by `O/e1/keep-World.report.txt` and their kinds seen by `O/e1/hunts-kinds.txt.log`; no log names a terror's own way line by line.

### Look

| Land | Answer and proof |
| --- | --- |
| azureFoothills | Walled Cloudrest under its sect; O/f1/lighter/sect-gate.png |
| willowmere | Water town and paddies (weak); unity/out/batch-willowmere-views-willowmere/willowmere-town.png |
| blackwindMarsh | Dark stilt halls and reeds (weak on arrival); unity/out/batch-blackwindMarsh-views-blackwindMarsh/blackwindMarsh-fog.png |
| redDust | Red earth, flat houses, drum tower; unity/out/batch-redDust-views-redDust/redDust-town.png |
| emberWastes | Ash, lava and furnaces; O/f1/lighter/emberWastes-emberWastes-street.png |
| frostpeak | Snow, frozen lake, log houses; unity/out/batch-frostpeak-views-frostpeak/town-air.png |
| kunlun | Golden grass, stone peaks, fallen sword sect; unity/out/batch-kunlun-views-kunlun/town-air.png |
| mirageSands | Mud brick, domes, dunes, lying Watcher; unity/out/batch-mirageSands-views-mirageSands/town-air.png |
| leviathanCoast | dark timber villages, great bones, harbour (O/f2/lands-noon/coast-high-noon-clear.png) |
| soulValley | grey-violet grass, dead trees, stone needles (O/f2/lands-noon/soul-high-noon-clear.png) |
| venomJungle | giant trees, coiled idol, palm roofs (O/f2/lands-noon/jungle-high-noon-clear.png) |
| thousandIsles | white and pink houses, coral arches, turtle island (O/f2/lands-noon/isles-high-noon-clear.png) |
| ghostlightFens | lantern tree, lamps over black water; weak by day (O/f2/lands-noon/fens-high-noon-clear.png) |
| fallenBattlefield | red ground, fallen god, banners and swords (O/f2/lands-noon/battle-high-noon-clear.png) |
| cloudpiercer | pillar peaks, long stair, halls above cloud (O/f2/lands-noon/cloud-high-noon-clear.png) |
| southernWilds | thatch, red cords, elder trees; near to Venom (O/f2/lands-noon/wilds-high-noon-clear.png) |

### Main town: what one remembers

| Land | Answer and proof |
| --- | --- |
| azureFoothills | Cloudrest: lit night market; O/f1/lighter/market-night.png |
| willowmere | Willowmere: canal ring, dusk street; unity/out/batch-willowmere-views-willowmere/willowmere-street.png |
| blackwindMarsh | Reedmoor Landing (weak); unity/out/batch-blackwindMarsh-views-blackwindMarsh/blackwindMarsh-town.png |
| redDust | Red Dust City: tower at dusk; unity/out/batch-redDust-views-redDust/redDust-street.png |
| emberWastes | Cinderforge: city in a crater; O/f2/look2/ember-rim.png |
| frostpeak | Frostmarch Hold: the great bell; T/e2/play-frostpeak-10/places-frostpeak-townFrostmarch.png (town; bell: O/f1/sites/site-hpFrozenBell.png) |
| kunlun | Ramstone Camp: quarry town, horned roofs; unity/out/batch-kunlun-views-kunlun/arrive.png |
| mirageSands | Ninewells: lake, cloths over the street; T/e1/plan-rows/mirageSands-1-30.png |
| leviathanCoast | Tidewatch Harbour; one thing remembered: NONE (T/e2/play-leviathanCoast-10/places-leviathanCoast-townTidewatch.png) |
| soulValley | Lantern Rest; bowls set out at doors at dusk (T/e2/plan-front/soulValley-front-1a-onionBowl-0.png) |
| venomJungle | Nineleaf Camp; fires and lamps kept at night (T/e2/play-venomJungle-10/places-venomJungle-townNineleaf.png) |
| thousandIsles | Pearlhaven; the Pearl Palace (O/b3a/views-thousandIsles/pearl-front.png) |
| ghostlightFens | Lampwick; lamp makers' hall (O/b3b/views-ghostlightFens/lampHall.png) |
| fallenBattlefield | Banner's Rest; one thing remembered: NONE (T/e2/play-fallenBattlefield-10/places-fallenBattlefield-townBannersRest.png) |
| cloudpiercer | Cloudsaddle; one thing remembered: NONE (T/e2/play-cloudpiercer-10/places-cloudpiercer-townCloudsaddle.png) |
| southernWilds | Redcord Watch; the stockade (O/b3b/views-southernWilds/town-air.png) |

### Villages, and what each is for

| Land | Answer and proof |
| --- | --- |
| azureFoothills | Riverside fishing, Merchant road trade, Farming rice, Hunter hides, Mountain wood and stone, Mining ore; T/village-check.txt (walking only) |
| willowmere | Reed Landing fishing, Paddyford rice, Dyke End farms, Millrace mill, Goosewater geese and inn; T/willowmere-village-check.txt (walking only) |
| blackwindMarsh | Rushlight rush lamps, Cinnabar Ford merchants, Eelgrass eels, Wick hamlet; T/blackwindMarsh-village-check.txt |
| redDust | Ochre Wells water, Mapleford maples, Kilnrow kilns, Cinnabar Cut cinnabar, Saltgate salt, Caravan Rest carriers; T/redDust-village-check.txt |
| emberWastes | Slagfoot smelting, Cooling Ford farms and spring, Emberhook scorpion hunters, Saltash salt; T/emberWastes-village-check.txt |
| frostpeak | Pinewatch timber, Coldforge frost jade, Warmwater hot spring, Snowmelt terraces; T/frostpeak-village-check.txt |
| kunlun | Hornfold herders, Underfall the falls, Seafoot carters; T/kunlun-village-check.txt |
| mirageSands | Palm Gate caravans, Potters' Shade clay, Glasswind sun-gold, Saltferry salt and ferry, Green Edge fields; T/mirageSands-village-check.txt |
| leviathanCoast | Ribstead bone and hunters, Dewfield fields, Saltgrass shore, Stoneshelf jade cutters, Gullwatch lookout (T/e2/play-leviathanCoast-10/places-leviathanCoast-townRibstead.png) |
| soulValley | Gorgehead jade, Plumbank rice and plums, Lampfold hunters and herbs (T/e2/play-soulValley-10/places-soulValley-townGorgeHead.png) |
| venomJungle | Fernwater river, Mistpen beast pens, Saltvine rice and salt (T/e2/play-venomJungle-10/places-venomJungle-townMistpen.png) |
| thousandIsles | Goldsteps rice terraces, Netmend fishing, Lotus Ring lotus (T/e2/play-thousandIsles-10/places-thousandIsles-townNetmend.png) |
| ghostlightFens | Paleford the ford, Tallow End tallow, Last Light fishing (T/e2/play-ghostlightFens-10/places-ghostlightFens-townTallowEnd.png) |
| fallenBattlefield | Iron Line black iron, Last Well the only water (T/e2/play-fallenBattlefield-10/places-fallenBattlefield-townIronLine.png) |
| cloudpiercer | Pinegate timber, Saddlefields terraces, Starsilver mine, Seaward coast road (T/e2/play-cloudpiercer-10/places-cloudpiercer-townPinegate.png) |
| southernWilds | Cordhaven fishing, Reedmere reeds and terraces (T/e2/play-southernWilds-10/places-southernWilds-townReedmere.png) |

### The great way to walk

| Land | Answer and proof |
| --- | --- |
| azureFoothills | Road to the sect and Cliff Stair; T/place-check.txt, "ok the path to the Cliff Stair" |
| willowmere | Path to the sunken ferry; T/willowmere-place-check.txt, "ok the path to the sunken ferry" (weak) |
| blackwindMarsh | Plank walks to the landmarks over water; T/blackwindMarsh-place-check.txt, "ok the walk to the Nine Serpents" |
| redDust | Caravan road: milestone, banners, customs house; O/f1/qi-redDust.txt.log (toll keeper) |
| emberWastes | Road past the Ash Colossus to the south pass; O/f1/qi-emberWastes.txt.log |
| frostpeak | The pass with its cairns; O/f1/qi-frostpeak.txt.log (cairns story) |
| kunlun | Gate, sword cliff, First Step through the ruin; O/f1/qi-kunlun.txt.log |
| mirageSands | The nine wells; O/f1/qi-mirageSands.txt.log |
| leviathanCoast | NONE |
| soulValley | funeral road with lights (O/f1/wonders.txt.log) |
| venomJungle | trail past the pens into the deep wood (O/f1/qi-venomJungle.txt.log) |
| thousandIsles | boats and boardwalk between isles (O/e1/boats.txt.log) |
| ghostlightFens | Bridge of Lanterns and causeway (O/f1/qi-ghostlightFens.txt.log) |
| fallenBattlefield | NONE |
| cloudpiercer | the Long Stair (O/b3b/views-cloudpiercer/longStair.png) |
| southernWilds | line of the last red cords (O/f1/qi-southernWilds.txt.log) |

### Hidden or underground

| Land | Answer and proof |
| --- | --- |
| azureFoothills | Spring Cave, Wolf's Den, Hermit's Cave, mine; O/f1/under.txt.log |
| willowmere | Mill cellar (built, nobody walked it: T/willowmere-report.txt); Sluice Under the Dyke, place check: T/e2/play-willowmere-10/places-tour.txt, PASS willowmere:sluiceUnderTheDyke |
| blackwindMarsh | Bog-iron Diggings, place check: T/e2/play-blackwindMarsh-10/places-tour.txt, PASS blackwindMarsh:bogIronDiggings.tie; hidden reed way, T/e2/plan-front.log |
| redDust | Cinnabar and Kilnrow diggings; O/f1/under.txt.log. Customs passage built, unwalked |
| emberWastes | Scorch-iron diggings; O/f1/under.txt.log. Cold furnace room built, unwalked |
| frostpeak | Coldforge mine, O/f1/under.txt.log; ice room behind Whitefang, T/e1/lairs/lair-cavernIceDen-1-inside.png |
| kunlun | Ramstone diggings; O/f1/under.txt.log |
| mirageSands | Buried Court and sun-gold cuttings; O/f1/under.txt.log |
| leviathanCoast | dragonvein cuttings (T/e2/under.log PASS); Third Tide Cave (place check: T/e2/play-leviathanCoast-10/places-tour.txt, PASS leviathanCoast:thirdTideCave) |
| soulValley | Gorgehead jade workings (T/e2/under.log PASS); Tomb of Eleven Swords (place check: T/e2/play-soulValley-10/places-tour.txt, PASS soulValley:tombOfElevenSwords) |
| venomJungle | Tomb with Its Door Outside (place check: T/e2/play-venomJungle-10/places-tour.txt, PASS venomJungle:tombWithItsDoorOutside) |
| thousandIsles | Tide-lock Tomb (place check: T/e2/play-thousandIsles-10/places-tour.txt, PASS thousandIsles:tideLockTomb) |
| ghostlightFens | Candle Cellar (place check: T/e2/play-ghostlightFens-10/places-tour.txt, PASS ghostlightFens:candleCellar) |
| fallenBattlefield | black-iron trenches (T/e2/under.log PASS) |
| cloudpiercer | Starsilver mine and Leopard's Three Doors (T/e2/under.log PASS) |
| southernWilds | Gallery of Hands (place check: T/e2/play-southernWilds-10/places-tour.txt, PASS southernWilds:galleryOfHands) |

### Story of more than one step

| Land | Answer and proof |
| --- | --- |
| azureFoothills | Hua Lian's Rope, The Cup Still Warm; O/f1/qi-azureFoothills.txt.log |
| willowmere | The First Bowl, What the Mill Grinds; O/f1/qi-willowmere.txt.log |
| blackwindMarsh | Who Trims the Lamp, The Scout's Cache; O/f1/qi-blackwindMarsh.txt.log |
| redDust | A Coin for a Debt, Toll-Keeper's Last Day; O/f1/qi-redDust.txt.log |
| emberWastes | Yearly measuring and four more tales; O/f1/qi-emberWastes.txt.log |
| frostpeak | The bell rings once, the cairns' end; O/f1/qi-frostpeak.txt.log |
| kunlun | Went round, the bell put down, names face down; O/f1/qi-kunlun.txt.log |
| mirageSands | Nine wells, noon tomb, faces at the oasis; O/f1/qi-mirageSands.txt.log |
| leviathanCoast | Gives on the Third Try (O/f1/qi-leviathanCoast.txt.log) |
| soulValley | The Last Word (O/f1/qi-soulValley.txt.log) |
| venomJungle | Where the Venom Goes (O/f1/qi-venomJungle.txt.log) |
| thousandIsles | Cut Your Own (O/f1/qi-thousandIsles.txt.log) |
| ghostlightFens | The Service Hours (O/f1/qi-ghostlightFens.txt.log) |
| fallenBattlefield | Two Banners (O/f1/qi-fallenBattlefield.txt.log) |
| cloudpiercer | A Cup at the Foot of the Stair (O/f1/qi-cloudpiercer.txt.log) |
| southernWilds | The Watcher's Book (O/f1/qi-southernWilds.txt.log) |

### Somebody to meet again

| Land | Answer and proof |
| --- | --- |
| azureFoothills | Hua Lian; O/f1/folk.txt.log |
| willowmere | Mistress Ying of the Tipsy Heron; place check: T/e2/play-willowmere-10/places-tour.txt, PASS willowmere:tipsyHeron.ying |
| blackwindMarsh | Mu Chengfeng the ferryman; O/f1/folk.txt.log |
| redDust | Grandmother Hu; place check: T/e2/play-redDust-10/places-tour.txt, PASS redDust:winterFursCamp.hu |
| emberWastes | An Qiyue of Hundred Pills; O/f1/folk.txt.log |
| frostpeak | Bai Luoxue; O/f1/folk.txt.log |
| kunlun | Dou Jin of the Iron Wool clan; place check: T/e2/play-kunlun-10/places-tour.txt, PASS kunlun:douIronWoolClan.jin |
| mirageSands | Wick, the boy with questions, at Yongsha; place check: T/e2/play-mirageSands-10/places-tour.txt, PASS mirageSands:yongsha.wick |
| leviathanCoast | Shang Yinniang (O/f1/qi-leviathanCoast.txt.log) |
| soulValley | Shen Yue (O/f1/folk.txt.log) |
| venomJungle | Tuoba Ye (O/f1/folk.txt.log) |
| thousandIsles | Granny Lotus-Boat (place check: T/e2/play-thousandIsles-10/places-tour.txt, PASS thousandIsles:townLotusRing.paddle) |
| ghostlightFens | Grandfather Peat (place check: T/e2/play-ghostlightFens-10/places-tour.txt, PASS ghostlightFens:grandfatherPeatsFarm.peat) |
| fallenBattlefield | Wei Zhaoyan (O/f1/folk.txt.log) |
| cloudpiercer | Brother Wuyin (place check: T/e2/play-cloudpiercer-10/places-tour.txt, PASS cloudpiercer:townCloudsaddle.wuyin) |
| southernWilds | Mrs Sang (place check: T/e2/play-southernWilds-10/places-tour.txt, PASS southernWilds:townReedmere.sangwife) |

### How its terror fights

| Land | Answer and proof |
| --- | --- |
| azureFoothills | Greymane: circles, every third blow a charge; Circle/Charge (TREE HerdWays.cs); met and fought: O/e1/keep-World.report.txt; no run of the way itself found |
| willowmere | Mud-Jaw: snaps, every third blow heavy; Snap/Heavy (TREE HerdWays.cs); met and fought: O/e1/keep-World.report.txt; no run of the way itself found |
| blackwindMarsh | Sunken-Eye: snaps, every third blow a charge; Snap/Charge (TREE HerdWays.cs); met and fought: O/e1/keep-World.report.txt; no run of the way itself found |
| redDust | Red Ledger: heavy blows, every third one quick; Heavy/Quick (TREE HerdWays.cs); met and fought: O/e1/keep-World.report.txt; no run of the way itself found |
| emberWastes | Cinder Widow: snaps, every third blow heavy; Snap/Heavy (TREE HerdWays.cs); met and fought: O/e1/keep-World.report.txt; no run of the way itself found |
| frostpeak | Whitefang: snaps, every third blow heavy; Snap/Heavy (TREE HerdWays.cs); met and fought: O/e1/keep-World.report.txt; no run of the way itself found |
| kunlun | Hollow Swordsman: duels, every third blow a charge; Duel/Charge (TREE HerdWays.cs); met and fought: O/e1/keep-World.report.txt; no run of the way itself found |
| mirageSands | The Thirst: duels, every third blow a passing run; Duel/Pass (TREE HerdWays.cs); met and fought: O/e1/keep-World.report.txt; no run of the way itself found |
| leviathanCoast | Snap; third blow Heavy (code HerdWays.cs; ledger L3486; lair check O/g2-play/lairs-leviathanCoast.txt.log PASS; no line names the way) |
| soulValley | Pass; third blow Heavy (code HerdWays.cs; ledger L3487; lair check O/g2-play/lairs-soulValley.txt.log PASS; no line names the way) |
| venomJungle | Snap; third blow Quick (code HerdWays.cs; ledger L3488; lair check O/g2-play/lairs-venomJungle.txt.log PASS; no line names the way) |
| thousandIsles | Snap; third blow Heavy (code HerdWays.cs; ledger L3489; lair check O/g2-play/lairs-thousandIsles.txt.log PASS; no line names the way) |
| ghostlightFens | Duel; third blow Pass (code HerdWays.cs; ledger L3490; lair check O/g2-play/lairs-ghostlightFens.txt.log PASS; no line names the way) |
| fallenBattlefield | Heavy; third blow Charge (code HerdWays.cs; ledger L3491; lair check O/g2-play/lairs-fallenBattlefield.txt.log PASS; no line names the way) |
| cloudpiercer | Heavy; third blow Charge (code HerdWays.cs; ledger L3492; lair check O/g2-play/lairs-cloudpiercer.txt.log PASS; no line names the way) |
| southernWilds | Charge; third blow Heavy (code HerdWays.cs; ledger L3493; lair check O/g2-play/lairs-southernWilds.txt.log PASS; no line names the way) |

### Small finds

| Land | Answer and proof |
| --- | --- |
| azureFoothills | Cairn, urn, fisherman's box; O/f1/sites.txt.log. Also 7 hidden marks in code, unseen |
| willowmere | First bowl, strongbox, lookout; O/f1/sites.txt.log (the lookout has no room today, willowmere-report.txt). Also 19 hidden marks in code, unseen |
| blackwindMarsh | Bones, offering jar, scout's cache; O/f1/sites.txt.log. Also 8 hidden marks in code, unseen |
| redDust | Strongroom, caravan master, smuggler's jar; O/f1/sites.txt.log. Also 11 hidden marks in code, unseen |
| emberWastes | Furnace stash, prospector, surveyor's cairn; O/f1/sites.txt.log. Also 2 hidden marks in code, unseen |
| frostpeak | Talisman, ice-walker's cairn, jar in snow; O/f1/sites.txt.log. Also 12 hidden marks in code, unseen |
| kunlun | Gatehouse cache, disciple who went round, miners' cairn; O/f1/sites.txt.log. Also 5 hidden marks in code, unseen |
| mirageSands | Watcher's offering, second-oasis man, grave robber's stash; O/f1/sites.txt.log. Also 7 hidden marks in code, unseen |
| leviathanCoast | rock pools (T/e1/plan-rows/leviathanCoast-1-30.png) |
| soulValley | onion bowls, empty chair (T/e2/plan-front/soulValley-front-1b-onionBowl-0.png) |
| venomJungle | orchids like a mask or a spider (T/e2/plan-front/venomJungle-front-2a-orchidSpider-0.png) |
| thousandIsles | rock pools (T/e1/plan-rows/thousandIsles-5-30.png) |
| ghostlightFens | NONE |
| fallenBattlefield | NONE |
| cloudpiercer | NONE |
| southernWilds | NONE |

**Without an answer:** a great way in the Leviathan Coast and the Battlefield, weak in Willowmere; what one remembers of Tidewatch, Banner's Rest and Cloudsaddle, weak in Willowmere and Reedmoor; small finds in no list in the Fens, the Battlefield, Cloudpiercer and the Southern Wilds. Weak to look at: Willowmere, Blackwind on arrival, the Fens by day, and the Southern Wilds, which are near to Venom Jungle.
