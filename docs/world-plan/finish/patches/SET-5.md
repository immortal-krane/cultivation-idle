# The set for World-e5

Gathered by prep-code, 29 December 2026, late evening. Order: `set-5.txt`, 39 patches, top to bottom, on `bba45229` (today's web release is in it). Four lie on main under the path given. Open until Wednesday 30 December, 14:00.

**Three things kept apart.** *Compiled*: all 39 together, 30 December, outside Unity: Core, game, editor and pack, 0 errors. *Tested*, in the engine alone, after `ship-spots`: every test file in `src/steam` and the order tests pass (the first full run had found five faults in the words; `e5-words-mended` mends them). That run was on 35 patches; after it only C# and check scripts changed, and the five test files that read the C# pass again on all 38 (70 cases). Two website tests in `src/data` could not run here, because this copy has neither the art nor `public/`. **The C# patches have no tests of that kind: they are compiled and no more.** The project's typecheck has not been run by prep-code. *Seen in the game*: nothing.

Shaders (`Qi.shader`, `Plaster.shader`, `Air.shader`) are compiled by Unity only, so nothing is known of them. `e5-hunters-dare` has Windows line ends in this checkout; it goes on here as it is, and elsewhere after `tr -d '\r'`.

## What each needs

| Patch | From | Needs | Look at |
| --- | --- | --- | --- |
| `e5-take-back-one-rule` | prep-code | the engine built; opened by `e5-orders-and-two-lines` | the tests |
| `e5-words-with-a-yes` | prep-code | `node scripts/ship-spots.mjs`, then the engine built | below |
| `e5-typecheck-tests` | prep-code | tests only | the tests |
| `e5-season-of-a-task` | prep-code | the engine built | the harvest cart is offered in autumn only |
| `e5-new-words-check` | prep-code | check only | `-only newwords` |
| `e5-words-mended` | prep-code | `ship-spots`, then the engine built | the tests |
| `e5-orders-and-two-lines` | prep-code | the same | `-only newwords`: takeBack, ironShoes, mirrorKnows |
| `e5-false-map`, `e5-watchers-book` | prep-code | pack | `-savecheck stories -stories -only mapOneLie`, and `watchersBook` |
| `e5-boatyard`, `boatyard-round-the-house` | ex-shared, structures | the engine built, Leviathan Coast built | the build's two lines, `doorRoom.test.ts -t "at the shipwright"` |
| `e5-calm-qi` | living-world | shader import | `-only qishapes -shots`, also with `-calm` |
| `e5-clip-hooks` | living-world | pack | `-only bow` as before |
| `e5-cheaper-mist`, `e5-night-mist` | living-world | shader import; **both off** without `-lowmist`, `-nightmist` | `-only lowmist -shots`, first thing and in quiet |
| `e5-watch-drum` | living-world | pack | `-only watchdrum` |
| `e5-hammer-on-iron` | living-world | pack | `-only openforge -shots`; `-oldsmith` must FAIL |
| `e5-embers-and-flakes` | living-world | pack; after `e5-calm-qi` | `-only qishapes -shots`; `-lavaonly` must FAIL |
| `e5-daywalked-door` | living-world | pack, a check only | `-only daywalked`: six of six |
| `e5-worked-seams`, `e5-mines-walked` | lands-6-8 | pack | `-only mines` |
| `e5-hunters-dare` | living-world | pack | `-savecheck herdlife` in three lands |
| `plaster-marks` | structures | shader import, the kits built | its note |
| `untouched-flowers` | structures | the Battlefield built | its note |
| `kunlun-open-walk` | structures | `cliffWalkOpen` in the kit, then Kunlun built; without the piece leave it out | its note |
| `canal-runs` | prep-6-8 | Willowmere built | its note |
| `no-loose-boards` | ex-lands-3 | **Blackwind Marsh built** | its note: 20 loose lengths of boardwalk fewer |
| `new-lights` | prep-6-8 | pack | `-only roomlamps -shots`, `-only sageseat -shots` |
| `walk-checks` | prep-6-8 | checks only | `-only sidecaves` and its second |
| `shared-flight-learnt` | ex-shared | pack; **off** without `-learnflight`. The owner said yes to its one line; flying stays as it is until every early route is walked | nothing changes without the flag |
| `shared-use-key-waits` | ex-shared | pack | its note |
| `e5-hunt-checks` | living-world | checks only | `-only huntplayed`, `-only huntplaces`, account `hunter` |
| `rooms-journey`, `pages-despite-camera` | prep-6-8 | checks only | `-savecheck rooms -pages` |
| `camera-every-picture` | prep-6-8 | pack; its cost in frame time is not measured | `-savecheck rooms -from 2533,-1064 -only resRichC -pages -shots`; with `-lateview` it must FAIL |
| `e5-piers-not-lintel` | prep-code | pack | `-savecheck stories -stories -only lowestTide` |
| `e5-between-two-lives`, `e5-between-lives-words` | living-world | pack; a **fresh** copy of the account `next` | `-only nextlife`, then `same-save.cjs` once the game has closed |
| `tour-asks-and-opens` (3784042e) | ex-lands-3 | pack; a readied account with some thousands of stones | `-places -account <dir> -out <dir> -land <land> -use -asks -pagepics`, one land first. A check only: no player's game comes to it. Added on 30 December; it is the last in the list, so it comes out by leaving that line away |

`CanalLeaves.cs` and the scripts of `walk-checks` come without a `.meta`; Unity writes them at the import, commit them then.

**Left out:** `e5-near-sounds`, whole (the owner: all sounds are made after the expansion). Do not run `far-sounds.mjs` or `-only nearsounds`. `e5-watch-drum` stays: the same drum at the same tree, only beaten earlier. The beasts are left out too. The first `e5-night-mist` too (over the limit); the one in the list is the new one, which is off unless it is asked for. Whoever would rather leave both mists out takes the two lines away: nothing rests on them.

## Which run plays which words, and what the account needs first

**Three runs, on throwaway accounts only:**

- **A**, a land's tasks, orders, loans: `-places -land <l> -play -rounds 6 -use -pages`. First `node docs/world-plan/finish/test-account.mjs <account> ready <l>`, between sittings `... next <l>`. `ready` gives the land's sect at rank 5, a beast to ride, the crafts and the goods that tasks ask for.
- **B**, what A does not press: `-savecheck lastlands -only newwords`. A presses works and tasks. It does not press a question ("ask:"), a seat, or the trade at a counter, and it never goes into a house.
- **C**, that one can stand at the thing in a house or cave and that its page opens: `-savecheck rooms -pages`, `-savecheck under`. It presses nothing on the page.

A group counts as played only when its run says so. `SHUT`, `NOT OPEN` or "not now" is not played: that group waits, and its name comes out of `list.ts` or `waiting.ts`.

### Places

| Group | Run | Place | The account needs first |
| --- | --- | --- | --- |
| nightInTheStable | A | redDust:townCaravanRest | a beast to ride (`ready`), 16 to 22 |
| riders | A, **not** readied | redDust:townCaravanRest | **no** beast to ride: the stable says so |
| stripInTheWindow | A | redDust:townRedDustCity | one `xuan_sheet` (`ready`) |
| boxInTheVault | A | redDust:ironAbacusHall | its `mule` done |
| redWindfall | A | redDust:arrowOrchard | its `bank` done; every tenth day (`next`) |
| eelSupper | A, then B | willowmere:townReedLanding | its `eels` done, 15 to 21; for the question the sleeve lent (B borrows it) |
| loadTheCart | A | willowmere:townPaddyford | its `furrow` done; **autumn** (`next`, up to 45 days of the walk) |
| fieldLunch | A | willowmere:townPaddyford | its `pots` done, 9 to 13 |
| dressTheStone | A | willowmere:townMillrace | its `start` done |
| rodAndNet | A, then B | willowmere:heronwatch | a `hand_net` to give; the rod lent (B borrows it) |
| supperOfRazors | A | leviathanCoast:townSaltgrass | its `razors` done |
| lampOfBone | A | leviathanCoast:townRibstead | its `healed` done; the goods for the order |
| lettingOut | A | frostpeak:townWarmwater | one day in seven, 17 to 23 (`next`) |
| atHerFeet | A | venomJungle:townSaltvine | its `vine` done, 5 to 9; the order wants its goods |
| doorInLine | A | venomJungle:tombWithItsDoorOutside | its `gate` done |
| throughTheDoor | A, then B | venomJungle:beastHead | of the Myriad Beast sect, rank 4 (`ready`); its `long` done; the question after its `audience` |
| lampsOfTheGuests | A | soulValley:townLanternRest | 9 to 19 |
| shardThatSweats | A, then B | mirageSands:townPottersShade | its `jar` done, 5 to 11; then the same account to the Foothills' Blue Bowl Kiln for the question |
| postsAsYouLike | A | azureFoothills:azureTrial | 6 to 20. That one can leave in the middle is for the owner's walk |
| theGoodColumn | A | blackwindMarsh:moonPiles | of the Blood Moon Palace (`ready`) |
| priceInSilk | A | blackwindMarsh:quietLoomHouse | standing 2 with the house, and the silk |
| greyToWhite | A | emberWastes:townSaltash | its `rake` done |
| twineOnTheNail | A, then B | thousandIsles:townNetmend | the order: its `hole` done, and fur; the question: nothing |
| ownBeastInThePens | A, then B | southernWilds:hallOfSharedBreath | its `chosen` done, a beast of one's own |
| offTheCart | B | emberWastes:townCinderforge | nothing. Her line about the shelf: four days since they met |
| lentInTheHills | B | four places of the Foothills | nothing given; B borrows each thing. What is lent only to a sect's own wants `ready` |
| lentAndUseful | B | four places of the Soul Valley | the same, from the Borrowers' Market |
| fiveThingsTold | B | Cinderforge, Tidewatch, Gullwatch, Sand Readers' Tower, Netmend | nothing |
| sluiceIsTold, lowestStep | B | Willowmere, the Tipsy Heron and Goosewater | nothing. The seat itself (c25) is for the eye |
| vinegarToOrder | A | redDust, the yard of the Zhuo family (Zhuo Xiaomai) | the turning of the jars done, `spirit_rice` and stones; the order takes 12 h or more, so fetching it needs a second sitting |
| takeBack | B | azureFoothills, the smithy: one order given and taken back within the hour | stones, and what one order of the smith takes (`ready`) |
| ironShoes | B | azureFoothills:townMountain, Lou Qing | nothing; B borrows the shoes |
| mirrorKnows | B after A | soulValley:lampMirror | its `face` done |
| gateIsOpen | B | azureFoothills:witheredBoneGate | a time at which the Withered Bone realm is open |
| redSnowInWinter | B | frostpeak:redSnow | **winter**, and a day since they met |

### Houses and caves, all run B, and C for reaching the thing

| Group | The account needs first |
| --- | --- |
| bookStall, plays, teaQuestion, craftLessons, shrineBlessing, sideChambers, cavesApart, denBeasts | nothing |
| pledges, furnaceForHire | stones, and for a pledge something to leave |
| viewingTheSale | an hour at which the sale lets one in |
| merchantAtTable | the travelling merchant in the land |
| rareOre | a land that has rare ore for them |
| elderHour | of the sect that holds the land (`ready azureFoothills`) |
| permit | known in the town for 3 days: at a home's door on 3 days |
| supper | known for 6 days, 17 to 21 |
| craftToCraft | forging 30, alchemy 36 |
| seasonDishes | each of the four in its own season: four visits |

The false map and the watcher's book: `-savecheck stories -stories -only mapOneLie` and `watchersBook`. The two bare caves (c64): `-savecheck under`.

The owner's limit still holds: the stable, the rider's words and the bone gate go in or stay out together.
