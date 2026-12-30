# The set for World-e5

Gathered by prep-code, 29 December 2026, late evening. Order: `set-5.txt`, 25 patches, top to bottom, on `bba45229` (today's web release is in it). Two lie on main under the path given. Open until Wednesday 30 December, 14:00.

**Three things kept apart.** *Compiled*: all 25 together, outside Unity: game, editor and pack, 0 errors. *Tested*: nothing yet, the tests wait until the game is quiet. *Seen in the game*: nothing.

Shaders (`Qi.shader`, `Plaster.shader`, `Air.shader`) are compiled by Unity only, so nothing is known of them. `e5-hunters-dare` has Windows line ends in this checkout; it goes on here as it is, and elsewhere after `tr -d '\r'`.

## What each needs

| Patch | From | Needs | Look at |
| --- | --- | --- | --- |
| `e5-take-back-one-rule` | prep-code | the engine built; **shut** (c65, and c40 with it) | the tests |
| `e5-words-with-a-yes` | prep-code | `node scripts/ship-spots.mjs`, then the engine built | below |
| `e5-typecheck-tests` | prep-code | tests only | the tests |
| `e5-season-of-a-task` | prep-code | the engine built | the harvest cart is offered in autumn only |
| `e5-new-words-check` | prep-code | check only | `-only newwords` |
| `e5-false-map`, `e5-watchers-book` | prep-code | pack | `-savecheck stories -stories -only mapOneLie`, and `watchersBook` |
| `e5-boatyard`, `boatyard-round-the-house` | ex-shared, structures | the engine built, Leviathan Coast built | the build's two lines, `doorRoom.test.ts -t "at the shipwright"` |
| `e5-near-sounds` | living-world | `node scripts/far-sounds.mjs` before Unity opens | `-only nearsounds` |
| `e5-calm-qi` | living-world | shader import | `-only qishapes -shots`, also with `-calm` |
| `e5-clip-hooks` | living-world | pack | `-only bow` as before |
| `e5-cheaper-mist`, `e5-night-mist` | living-world | shader import; **both off** without `-lowmist`, `-nightmist` | `-only lowmist -shots`, first thing and in quiet |
| `e5-watch-drum` | living-world | pack | `-only watchdrum` |
| `e5-worked-seams`, `e5-mines-walked` | lands-6-8 | pack | `-only mines` |
| `e5-hunters-dare` | living-world | pack | `-savecheck herdlife` in three lands |
| `plaster-marks` | structures | shader import, the kits built | its note |
| `untouched-flowers` | structures | the Battlefield built | its note |
| `kunlun-open-walk` | structures | `cliffWalkOpen` in the kit, then Kunlun built; without the piece leave it out | its note |
| `canal-runs` | prep-6-8 | Willowmere built | its note |
| `walk-checks` | prep-6-8 | checks only | `-only sidecaves` and its second |
| `shared-flight-learnt` | ex-shared | pack; **off** without `-learnflight`. Its one line has not been read by the owner | nothing changes without the flag |
| `shared-use-key-waits` | ex-shared | pack | its note |

`CanalLeaves.cs` and the scripts of `walk-checks` come without a `.meta`; Unity writes them at the import, commit them then.

**Left out:** the beasts. The first `e5-night-mist` too (over the limit); the one in the list is the new one, which is off unless it is asked for. Whoever would rather leave both mists out takes the two lines away: nothing rests on them.

## Which check plays which words

A group counts as played only when the run says so. What is `SHUT`, `NOT OPEN` or `not now` was not played: that group waits, and is taken out of the list in `list.ts` or `waiting.ts` by name.

- **`-places -play -use` presses it (24):** nightInTheStable, stripInTheWindow, supperOfRazors, lettingOut, boxInTheVault, atHerFeet, lampsOfTheGuests, postsAsYouLike, theGoodColumn, redWindfall, loadTheCart, dressTheStone, fieldLunch, greyToWhite, doorInLine, priceInSilk, lampOfBone; and riders, whose line is what the stable says to somebody without a mount. In part, the rest by `newwords`: eelSupper, throughTheDoor, shardThatSweats, twineOnTheNail, rodAndNet, ownBeastInThePens.
- **`-only newwords` alone (9):** lentInTheHills, fiveThingsTold, lowestStep, sluiceIsTold, mirrorKnows, lentAndUseful, offTheCart; and two that wait for a day: gateIsOpen (while the Withered Bone Forest is open), redSnowInWinter (winter).
- **`-only newwords` for the houses and caves (18):** merchantAtTable, supper, denBeasts, furnaceForHire, viewingTheSale, sideChambers, rareOre, bookStall, pledges, cavesApart, craftToCraft, seasonDishes, elderHour, teaQuestion, shrineBlessing, craftLessons, permit, plays. That one can stand at the thing is for `-savecheck rooms -pages` and `-savecheck under`.
- **Expected to stay shut on a new save:** supper, elderHour, craftToCraft, permit (one must be known, of the sect, or skilled), and three of the four season dishes. Up to chance: the merchant, a sale.
- The false map and the watcher’s book: `-savecheck stories`, `mapOneLie` and `watchersBook`. The two bare caves (c64): `-savecheck under`, which presses every thing below.

The owner's limit still holds: the stable, the rider's words and the bone gate go in or stay out together.

Places for the first run: `redDust:townCaravanRest,redDust:townRedDustCity,redDust:ironAbacusHall,redDust:arrowOrchard,willowmere:heronwatch,willowmere:townReedLanding,willowmere:townPaddyford,willowmere:townMillrace,venomJungle:beastHead,venomJungle:townSaltvine,venomJungle:tombWithItsDoorOutside,thousandIsles:townNetmend,leviathanCoast:townSaltgrass,leviathanCoast:townRibstead,frostpeak:townWarmwater,soulValley:townLanternRest,soulValley:lampMirror,mirageSands:townPottersShade,azureFoothills:azureTrial,southernWilds:hallOfSharedBreath,blackwindMarsh:quietLoomHouse,blackwindMarsh:moonPiles,emberWastes:townSaltash`
