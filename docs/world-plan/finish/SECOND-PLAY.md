# The second pack played: World-e2

Packed 29 December 2026, 04:28 to 05:14, from `ee8d74ca`: 5,748 MB, 0 errors, 2,360 scenes, none torn. How the lands compare with today's game stands at the end of `FIRST-PLAY.md`. Pictures: `unity/out/e2/<run>` in the expansion's checkout. Every run is on a throwaway account.

## Runs

| Run | Result |
| --- | --- |
| start (first views) | exit 0, no exception, 165 s. The worn plaster is seen in Cloudrest |
| plan-again, again, again-2 | exit 0, no exception, 1,069 + 145 + 48 s. Judged by prep-6-8: nine of the overhaul's rows closed. Good: rain rings on the pond, no slanted bands on the Foothills' fall (seen by me too, `again-2/fall-close-03`), the boardwalk on the mud, the garden from the front. Spray at that fall: a small faint cloud at its left half only |
| plan-front, houses-doubt | exit 0, no exception; plan-front judged by prep-6-8: 16 of the overhaul's rows closed. Doubtful houses, day and night: Azure's duelling hall, Red Dust's debate house, Cloudpiercer's temple and house of seclusion look right from outside. Azure's bounty office looks like any house. Not seen, my views met a wall or the gate: Frostpeak's temple, Red Dust's house of punishment, Ember's silent cells |

## Faults

| Fault | Cause | State |
| --- | --- | --- |
| More people without a way home at night than today: Venom Jungle 23 (4), Red Dust 14 (0), Fallen Battlefield 9 (0) | The long look for a door, up to 1,100 m, was only for eight people or fewer left over; the new places brought more | `patches/way-home-far-out.patch`, not compiled; each land needs a build to have it |
| An "eye" view stands 4.8 m higher than its line says | The ray that looks for the ground meets the waiting cultivator's head | ViewTour stays as it is: older lists were set by their pictures. New lists ask for 4.8 m less; done in the views of the doubtful houses |
| Frostpeak, 2 of 314 road ways cut short (4 before): the lane to The Nine Hundredth Step at -238.6/1953.2, the track to The Blue Throat at 5755/2991.5 | Each stops 1.3 m before a flight of steps | open, needs a land build |
| Frostpeak, 2 rooms wrong: cloudPagoda (4619/2855), scriptureTower (4210/2760) | the way from the door ends too soon | open |
| **Buttons without a word** in houses and at places, wherever they lead to the town's market, tea, kitchen, board, auction, unions, caravans or festivals. New in this pack, World-e1 had it right | `doors.ts`, `doorRoom.ts` and `doorSpot.ts` load each other; in the packed engine the list of words was copied before it was there | mended: `src/steam/doorLines.ts`, and `build-steam-engine.mjs` refuses such an engine. House and place tests pass (154). **World-e2's loose `engine.js` was changed for the mended one on 29 December about 06:20**, after start, plan-again, again, again-2, rain-without, houses-doubt and plan-front, while the first `under` ran; as packed it lies beside the pack as `World-e2-engine-as-packed.js` |
| Soul Valley: hmSoulTallHouse beside the Master's Tower's steps (-2697/2379) cannot be walked in | I had turned it on 28 December, so that its corner did not hang over the slope; that shut its inside | turned back, 1.5 m further east than before; the small gap under its corner may be seen again. In the plans, needs a build |
| Soul Valley: the tower's steps (-2709.6/2374.5) and the lanes to The Lip Where Names Come Back (-4214.4/3004.9) and The Array Works (-2002.5/3424.9), each cut short one way, not the other | not found; the ground there is smooth | open, small |
| Ember: the lane to Twin Basin Baths cut short 7 times | short flights on a steep hillside, whose ends did not meet the path | three of the four spots follow the hillside now, without steps (lanes 5, 10 and 17; Steps 3, 5, 9 and 10 left out). The fourth, 6043/360, is cut one way only: open. In the plans, needs a build |
| Ember: the bank at Cooling Ford, 0.6 m short on the way back | not looked at | open, small |
| Azure, inside the east gate (L1489): two carts in a walled yard, the trough on the river bank, two benches on a steep slope with their people in the air | The plan took the ground beside the avenue for level; only its own ten metres are | moved on to the avenue's edge in `foothills.json`; needs a build |
| Azure, the fish rack at 274.5/-51 | stood in the city wall | moved to 268.5/-52.5; needs a build |
| Azure, the courier's bag not seen | It is made to hang on a nail and reaches 0.86 m below it, so it hung under the grass | hangs on `emptyHookPost` now; needs a build |
| Watcher's Platform: no bow (F258.1) | `watchers_tree` in `wildwood.py` has none | open: a small kit piece, if there is time |
| Red Dust's house of punishment (2320/-1397) and Ember's silent cells (6075/-665) are the city gates themselves | The rule took the building furthest out with guards in it | each gets a real house at the city's edge (`of`: resRich, then resCommon, in `shared/world/house-kinds.json`); the other 71 looked through by their models, none is a gate or a wall. Needs a build of both lands |
| Fewer people in the country: Coast 349 (368), Fens 249 (258), Isles 248 (253), Ember 238 (240) | Most likely chance, not proven: one row of dice runs through all fields and yards, so every new thing shifts each throw after it. Twelve lands gained, four lost. The Coast has one field fewer | open; a build throws the dice anew |

Checklist, country people: **not proven**, four lands, at most 19 people; left as it is (coordinator, 29 December).

## The run `under`, judged by prep-6-8

All eleven mine doors and ore carts look like their own land. 3 FAIL, 1 LOOK, no exception.

| Seen | Cause | State |
|---|---|---|
| FAIL: the cave under the Great Jaw and the wreck's holds have fewer than three things to look at | their six lines wait for the owner's yes and are held back on purpose | the check stays as it is; it passes when the lines may be shown |
| FAIL: the hollow root of the Mother Tree cannot be entered | the test cultivator has not made the journey to the Venom Jungle | not proven (L2406); needs a run with a cultivator who has |
| a hung lamp at head height before the miner, Battlefield (mine 4) and Kunlun (mine 5) | it hangs in the cave's own model | moved aside in the kit's fourth list, for World-e3 |
| the Hermit's Empty Cave: a blotched pale patch and ragged floor corners inside the mouth | most likely daylight shining back from a wet floor; the edge followed the corners of the carving | `hermit-floor` and a new model, for World-e3 |
| bright green moss beside the mines of Red Dust (both), Ember, the Battlefield, Kunlun and Frostpeak | the yard's boulders were the same in every land | patch `mine-yard-stones`; three of the lands with World-e3, Kunlun and Frostpeak with their next build |

The run `words`: 11 PASS, every choice at Lowcloud Landing and the Dry Boot opens its page. It photographs no page, so the picture of a mended button is still to be taken.

## The third pack: World-e3

Mends only, gathered until 29 December 18:00, packed on the coordinator's word.

- **Lands to build, at most six:** Venom Jungle, Red Dust, Fallen Battlefield, Soul Valley; Azure Foothills (its seven moved things are ready; the fall's mend if it is written by 18:00); **Ember Wastes as the sixth**: its silent cells are the city gate.
- **First:** compile `way-home-far-out` when Unity's land checks are over, and build Venom Jungle alone as a trial: is 60 enough?
- **Lands, settled with the coordinator:** Venom Jungle, Red Dust, Fallen Battlefield, Soul Valley, Azure Foothills, Ember Wastes; Azure may be swapped for something worse before 18:00.
- **Pictures asked for:** a mended button at a place in World-e2 (run `words`); in World-e3 the house of punishment and the silent cells, with the door tried and their pages (`house-pages`).
- **The kit's third list** (main e2ee9784, `prep/kit-d2/eleventh/third/LIST.md`), taken in when Unity's land checks are over; import only, no land for it. `take.py` was tried without writing. Five models and one sheet: frost on the windows of three Frostpeak houses, pale timber on the two bleached houses of the Mirage Sands. Patches `watchers-bow` (Wonders.cs, the bow at the Watcher's Platform), `frost-on-panes` and `sun-bleached-timber`; all three apply, none is compiled.
  - **Look first in Unity:** does every part of `wtBleachedHouse` and `wtBleachedCottage` as they stand in the Sands wear its own material? If a door or roof is wrong, those two models and the sheet stay out until the Sands are built again.
  - **Then in World-e3:** the panes by day and with light behind, the pale timber, the bow on the deck.
- **From lands-c** (e862af37): `set-down-near-side` and `clever-beast-sees-over-stones`. In World-e3 again: `-places -only thousandIsles:lateBoat,willowmere:shrineOfTheWhisker,soulValley:lanternVixenWood,kunlun:ropeBasketLibrary -shots`, and `last-clever`.
- **All fourteen patches fit on one another** in this order, tried without touching the project: way-home-far-out, people-7-strangers, people-8-jungle-voices, house-pages, mine-yard-stones, watchers-bow, frost-on-panes, sun-bleached-timber, set-down-near-side, tour-goes-round, clever-beast-sees-over-stones, two-mine-lamps, hermit-floor, mine-board.
- **A fifteenth, `bout-farther`** (living-world, 29 December), after the fourteen, which it fits on; compiled outside Unity together with the eight of them that change only the game's own scripts, not run. The bout with staves (L1797) was met nowhere: the sixteen lands have one restaurant, and 34 of its 42 spots lay on the townsfolk's ways. Now it is held near inns, caravan yards and spirit kitchens too, where there is room: by the built lands' own data at 39 of 40 such houses, in six lands. It goes in only if the compile for World-e3 has not begun, otherwise with the next pack. Off: `-noboutfarther`. Look at: `-only bouts`, and `last-bystanders` again.
- **The kit's fourth list** (main, `prep/kit-d2/eleventh/fourth/LIST.md`): three lamps hang out of the way (Battlefield mine 4 and 7, Kunlun mine 5), the board at the Foothills mine says "Foothills Mine" (a name the game tells already), the Hermit's floor is dry. In this order: patches `two-mine-lamps`, `hermit-floor` and `mine-board`; then `take.py` (tried without writing: 3 models, 3 rows); import `cavernHermit`, `cavern_fallenBattlefield` and `cavern_kunlun`; then their rooms anew (`RoomsAgain`). No land for it. Look at with `under`: Battlefield mine 4 and 7, Kunlun mine 5, the Foothills mine's mouth, the Hermit's cave on arriving and its water.
- **The long play** (`tour-goes-round`): every land with `-play -rounds 6 -pages`, then all lands again with the same cultivator at least 25 minutes later. At 25 minutes a land that is about 7 hours a sitting on one PC, 13 for both; an estimate, no land has been played so yet. Without pictures. The accounts stay for lands-c to judge.
- **Before the pack:** the house and place tests, `npx vitest run src/steam/rooms src/steam/doorRoom src/steam/doorSpot src/steam/spots`.
- **Goes in:** `mine-yard-stones`, `house-pages`, `people-7-strangers` and `people-8-jungle-voices`. Only time kept them out. Both apply to the tip, and neither has words a player reads. Played with `-only strange`, `-only junglevoices` and `-only bytheway` again.
- **Second PC:** the overhaul's 25 patches, `over-01` to `over-14` among them, by lands-13-16's split.

## The fourth pack: World-e4

Packed Wednesday evening, 30 December. From living-world, each with its own note in `patches/`; each fits on the tip alone and all six together, in any order; compiled outside Unity over the patches of World-e3, not run. None needs a land build, saves anything or says a new word.

- **`e4-open-forge`** (L1872): somebody forges in the ten open smithies. Off: `-noopenforge`. Play `-only openforge`; look at the arms and the hammer.
- **`e4-leaves-in-a-gale`** (L4163): leaves swing about twice as far in a gale, as before in light air. Off: `-tightleaves`. Play `-only gale`.
- **`e4-low-mist`** (L1710): mist lies low over water round sunrise. Off: `-nolowmist`. Play `-only lowmist`; its cost is not known yet.
- **`e4-qi-signs`** (L3421): embers, flakes, wisps and rings where they cultivate by fire, snow, spirits and water. Off: `-samemotes`. Play `-only qishapes`; the look is a proposal for the owner.
- **`e4-lives-played`** (checks: L3411 L3413 L3446 L3447 L3452 L3453 L3457 to L3460 L3545 L3593 L3595): a hunt, a storm, one death and the next life, and the mount beside a fight. Only ever on the throwaway cultivators its tool makes. `lifeend` and `nextlife` will fail, and rightly.
- **`e4-day-walked`** (a check): one person's day followed on foot, where `followed` only sets the hours. Play `-only daywalked`.

## Judged against the expansion's rows (lands-c, 29 December, 06:50)

Runs `deck`, `words` and `border` (14 pictures, all looked at), and `under`, `start`, `herdlife-azure` and `last-fallspray` on sheets: every cave mouth, the 22 first views, five caverns inside. Pictures are in `unity/out/e2/<run>/`.

**No row is closed.** What the rows about these places still ask for is a task played to its end, a tide, rain at dusk, a day followed, or a way walked. A still, or a page that opens, does not show that.

**Seen mended (faults of FIRST-PLAY.md):**

- 11, both halves: at the Eel-Lantern Market and the Poison Eaters' Raft one stands on boards (`deck`), and Mei Kushen's two pages and her stove answer.
- 8: the dugout roof at Pickers' Row is dry red-brown (`deck`).
- 9: the Candle Cellar is an earth mound with a half-open hatch now, no longer a box (`deck`).
- 7, in part: Rustwater, Dust Devils' Parliament and the Azure Seclusion set one down in their own land (`border`). The Shrine of the Whisker does not, see below.
- The buttons have their words, at Lowcloud Landing and the Dry Boot, 11 of 11 (`words`).
- The five cave mouths that let nobody in (the Court of Small Foxes, the Grotto Door, the Throat, the Leopard’s Three Doors, the wreck’s holds) are gone into and out of (`under`). The Leopard’s Three Doors at 10.8 h only: at 10 a beast lay before it.
- The hunt in Azure happened: crept up four times, rushed twice, the prey ran twice, never nearer than 4.8 m (`herdlife-azure`).

**Faults:**

| Place | Picture | What | Likely cause | State |
| --- | --- | --- | --- | --- |
| `thousandIsles:lateBoat` | `deck` | set down in a street of Pearlhaven, not on the boat | my patch: water is known only near the cultivator | `patches/set-down-near-side`, not run |
| `willowmere:shrineOfTheWhisker` | `border` | set down in Soul Valley, where nobody knows of it | the first landing spot lies over the border | the same patch |
| `soulValley:lanternVixenWood` | `deck`, black | not at the place; the same in World-e1 | not found. The curtain is down in the picture | the same patch makes the tour say where they stand; play it once more |
| `kunlun:ropeBasketLibrary` | `border`, half dark | in a town's street, the plate says Cloudpiercer; it passed in World-e1 | not found. The curtain is moving; perhaps the same as above | as above |
| `ghostlightFens:candleCellar` | `deck` | a bright turquoise pool with hard corners beside grey water, one stands in its edge | a guess: a water of the place itself, in another colour than the fen's | open, look by day from the side |
| `cloudpiercer:lowcloudLanding`, `venomJungle:rustwater`, `azureFoothills:azureSeclusion` | `words`, `border` | one is set down in the trees, the place is not in sight | none of the three has a way in laid out, so a spot in a ring round it is taken | small; a way in with the next build of each land |
| `soulValley:soulKilns` | `under-soulKilns-mouth` | the camera stands in the rock, only grey is seen | the mouth lies close between two rocks | small; walk up to it once by hand |
| The Great Jaw's cave, the wreck's holds | `under` | fewer than three things to look at | the six lines wait for the owner's yes (`WORDS-lands-c-2.md`) | waits, no fault of the build |

`leviathanCoast:orderBrokenOar` is known to the land and not to the engine: it waits behind its gate, as agreed.

### Further runs, 29 December

| Run | Judged |
| --- | --- |
| `last-clever` | FAIL, the game's: the tiger that knows it is followed found no spot to watch from on ten stretches, so there is no beast and no track. Mend, not run: `patches/clever-beast-sees-over-stones`. The seven FAIL lines are one fault: a comment in the check, mine, let it run on |
| `last-bystanders` | three of four right: the scolded alchemist and the puff over the door, the two at the Rice Mother, the two resting by the road. FAIL: the bout with staves before the eating house finds no level, free spot at Cinderforge's restaurant. Open: nobody has looked at another city's restaurant, so whether it is to be met anywhere is not known |

**53 rows waited for a patch that has gone in since** (all 16 lands were built after it). 46 of them are ready now and want to be looked at; seven stay partial, because a part is named for after Thursday.

### The tasks, land by land (`play-<land>-10`, World-e2)

Judged by the save that each run leaves behind: it says which tasks are done. All runs: 0 exceptions, no page without an answer, no mark outside its land.

| Land | Tasks | Met | Done | Faults |
| --- | --- | --- | --- | --- |
| azureFoothills | 125 | 79 | 27 | 0 |
| blackwindMarsh | 143 | 55 | 17 | 0 |
| cloudpiercer | 98 | 54 | 22 | 0 |
| emberWastes | 102 | 57 | 12 | 0 |
| fallenBattlefield | 87 | 27 | 7 | 0 |
| frostpeak | 150 | 61 | 19 | 0 |
| ghostlightFens | 80 | 39 | 17 | 0 |
| kunlun | 76 | 28 | 11 | 0 |
| leviathanCoast | 77 | 31 | 9 | 1 |
| mirageSands | 84 | 19 | 6 | 0 |
| redDust | 128 | 47 | 13 | 1 |
| soulValley | 171 | 65 | 20 | 1 |
| southernWilds | 95 | 29 | 14 | 0 |
| thousandIsles | 88 | 17 | 7 | 2 |
| venomJungle | 147 | 88 | 36 | 1 |
| willowmere | 181 | 47 | 13 | 1 |

**Pictures** (one per place, all looked at): the places stand as they should, nothing broken or floating that should not. `stranglerCourt`, `rustwater`, `windmaneFlats`, `paperProcession`, `warmSnowHermitage` and some town pictures look at a trunk or a wall: set down among trees, as in the table above.

**Faults.** Four places set one down over the border, where nobody knows of them: `thousandIsles:keelrest` (Ember Wastes), `redDust:fordkeepersRest` and `venomJungle:envoysTomb` (Battlefield), `willowmere:shrineOfTheWhisker` (Soul Valley). One cause, and `patches/set-down-near-side` is meant for it. `thousandIsles:lateBoat` as before.

**These runs close few rows, and more runs like them will not close many more.** The tour comes by once at one hour; most tasks open only after another one. `patches/tour-goes-round` (for World-e3) goes round until nothing new comes.

**23 rows closed**: 19 whose every named task the save has as done, and four whose page gave what the row asks (three benches, and the sand of Glasswind). Not closed: rows where only a page opened and the thing itself was not done.

`last-divers` is right: two in the water and one on deck, five dives in 80 s down to 4.3 m, upright, none at eleven at night.

**The second batch** (Soul Valley, Cloudpiercer, Southern Wilds, Kunlun, Frostpeak; pictures all looked at): nothing broken. 11 more rows closed.

- `kunlun:ropeBasketLibrary`: this time the check passed, but the plate in the picture says Cloudpiercer. So one stands over the border here too, which is the likely cause of the fault in `border`. `patches/set-down-near-side` takes the place's own side first.
- `soulValley:lanternVixenWood`: the same as before, a black picture, for the third time. Cause still not found.
- Among trees, the place hardly in sight: `frostpeak:fieldOfUnreturnedSwords`, `frostpeak:sledOfLittleBells`, `kunlun:boneShelf`, `cloudpiercer:nineGaps`, `southernWilds:oysterRacks`, `southernWilds:walkingGrove`, `soulValley:nettleGlen`.

### Four tasks that can hardly be taken up (found by rehearsal, 29 December)

The giver is there for only one hour of the task's own time, which is one minute at the PC a day:

| Task | Its hours | The giver's | Together |
| --- | --- | --- | --- |
| `emberWastes:townSaltash.tracks` | 18 to 23 | yan, 5 to 19 | 18 to 19 |
| `frostpeak:townPinewatch.tracks` | 17 to 21 | shan, 6 to 18 | 17 to 18 |
| `leviathanCoast:townDewfield.snails` | 19 to 5 | lian, 4 to 17 | 4 to 5 |
| `soulValley:lampNames.read` | 5 to 8 | miao, 7 to 20 | 7 to 8 |

Cause: the task's hours are also the hours in which it can be accepted. Mend: let the giver stay two or three hours longer in the draft (`src/steam/tasks/lands`, `src/steam/spots/lands`), then make the shipped files anew. **Mended 29 December** (4b26cbd0): Raker Yan stays until 22, Forester Shan until 20, Lotus Uncle Zhen until 21, Copyist He Miao comes at 5. The engine in World-e3 has these hours. The people standing in the land have them only in Ember Wastes; Frostpeak, Leviathan Coast and Soul Valley get them with their next land build. Until then a tour in those three may still miss its giver: that is known, not a new fault.

### The last three lands (29 December)

Azure Foothills, Blackwind Marsh and Leviathan Coast ran to their end with no exception; all their pictures were looked at. One fault: `leviathanCoast:womanWhoFishesWithoutALine` is set down in the sea and lands where one last stood firm, so its picture (`unity/out/e2/play-leviathanCoast-10/places-leviathanCoast-womanWhoFishesWithoutALine.png`) shows the ship on the hill. Same cause as the Late Boat: the patch `set-down-near-side` is meant for it.

## The fourth pack: World-e4, Wednesday evening

Hand in until Wednesday 14:00, the set closes at 16:00; as many lands as need it. The last pack is Thursday noon, code mends only.

- **living-world, six patches** (35d62075, `patches/e4-*`): e4-open-forge, e4-leaves-in-a-gale, e4-low-mist, e4-qi-signs; checks only: e4-lives-played, e4-day-walked. Three change shaders: watch the import. Low mist stays out if it costs over 0.1 ms. The look of the qi signs is a proposal and waits for the owner.
- **structures, the fifth and last kit list** (`prep/kit-d2/eleventh/fifth/LIST.md` in main, `patches/kit-quiet`, 1dc449ad): `take.py --write` (11 models, one sheet), the kit patch, import ten and ribSands, all BEFORE the lands are built. bonesAtChess is held: no land places it until the coordinator says so.
- **lands-6-8, the last land rows for all 16 lands** (2c4a96a3, `patches/land2-README.md`): `land2-code` first, then `land2-<land>` in its order; a land without its patch builds as today. Changes how every land looks and adds up to 14,000 loose stones, so ONE land is tried first (Willowmere, then a stony one), seen at eye height and measured, before the other fourteen are built.
- **prep-code**, on steam-lore (672a7009): `doors-of-the-new-places` (the search never counted the houses of the new places), `one-more-long-look`; `two-houses-at-pickers-row` (374/-2797, 363/-2803; needs the doors patch in the same build); `moth-market-keeps-its-hours` (tea sellers 20 to 4, guests 21:30 to 2:30; 16 still have no door and leave out of sight, as fits a market where nobody is seen). Look once at noon: steam over the empty tea stands?
- **lands-c**: `tour-uses-pages` (the tour uses orders, beds, loans, rooms, rides, books and bouts with `-use`; 489 open rows wait on it; one land first, on a readied account). It also holds the mend for the set-down at Lantern-Vixen Wood: the map still carries them to the town after the tour has set them down.
- **lands-c**: `set-down-near-side-ways`, one word: ways in on the place's own side of a border come first (Envoy's Tomb, most likely Fordkeeper's Rest and Keelrest too). Look: `-places -only venomJungle:envoysTomb,redDust:fordkeepersRest,thousandIsles:keelrest -shots`.
- **lands-c**: `clever-beast-has-room`, one number; then `last-clever` again.
- **living-world**: `e4-by-the-way`: tea is served at the tea sellers' stands (off: `-noteastands`), and the checks `bouts`, `bytheway` and `strange` look the right way. Compiled, not run; play those three again with `-shots`. Judged below.
- **Venom Jungle, 23 people without a way home:** at least 16 at the Moth Market, twelve stalls with no house near; the longer search (`way-home-far-out`) found no free door. It wants a place to sleep by the market.
- **Soul Valley, 5 without a way home** (today 0): three or four on the paths by the mill at about -3710/1770, one farmer at -3452/552. The long look never ran: more than 60 were left at that point, most of them people who are taken out afterwards. Mend in `FoothillsWays.cs`: one more look at 1,100 m before giving up, however many are left.
- **Red Dust, rooms with places nobody can walk to:** wtDustCottage at the Twin Ropes (3566/414), resCommonG (2327/-1487), resCommonI (2583/-1294). **Venom Jungle:** stiltHouseB (4453/-5090), one way from the door too short.
- **Hours of four givers** (Saltash, Pinewatch, Dewfield, the Lamp of Names): longer in the drafts. The people of Frostpeak and Leviathan Coast get them with those lands' next build.
- **Red Dust, 10 without a way home** (today 0): eight wait together at about 1850/690, one farmer at 3611/319, one old woman at 3824/-2276. The longest look (1,100 m) ran and found no door with room. **Fallen Battlefield, 9** (today 0): at least six at the stalls at about 400/-2795. Same mend as the Moth Market: somewhere to sleep close by.
- **No room found:** Azure: two night stalls by Lantern Row (87/-64, 76/-59), road shrine and fish rack on the east bank (226/-126, 268/-52), wash hooks of the river homes (-570/-257). Red Dust: stallM of the night bazaar (2207/-1095), rubble under the Kunlun bridge (3791/-383), three goods at the Twin Ropes. Ember: a water vat at the Twin Basin Baths (5405/281).

## The third pack: World-e3, 29 December

Packed from bbf42b5f, begun 09:15. Built anew: Venom Jungle, Soul Valley, Ember Wastes, Azure Foothills, Fallen Battlefield, Red Dust. Every house of today stands in all six; 386 border edges, worst step 1.0 cm; 2,143 room and place tests pass. Nothing in it is seen in the game yet.

| Run | What it showed |
|---|---|
| round-mirageSands-1 | 112 PASS, 0 FAIL, 20 LOOK, 0 exceptions; 46 of 84 tasks done by the save after one sitting. tour-goes-round does its work. |
| round-soulValley-1 | 343 PASS, 1 FAIL, 52 LOOK, 0 exceptions; 128 tasks played to their end. The FAIL, `lanternVixenWood`, is the tour's and not the wood's: it is the first place in the land, and the map screen still carries them to Lantern Rest (`MapScreen.Watch`) after the tour has set them down. Confirmed by `vixen-again`: on an account that already stands in Soul Valley the wood passes. Mended in `patches/tour-uses-pages`, not run yet. |
| round-venomJungle-1 | 247 PASS, 1 FAIL, 61 LOOK, 0 exceptions; 105 tasks. The FAIL, `envoysTomb`, sets one down in the Fallen Battlefield: a place with ways in of its own never came to the sorting by side. Mend: `patches/set-down-near-side-ways`, one word, compiled, not run. |
| round-emberWastes-1 | 203 PASS, 0 FAIL, 42 LOOK, 0 exceptions; 76 tasks. |
| round-azureFoothills-1 | 195 PASS, 0 FAIL, 80 LOOK, 0 exceptions; 66 tasks. |
| round-redDust-1 | 183 PASS, 1 FAIL, 61 LOOK, 0 exceptions; 75 tasks. The FAIL, `fordkeepersRest`, is the border again: `patches/set-down-near-side-ways`. |
| round-leviathanCoast-1 | 146 PASS, 1 FAIL, 30 LOOK, 0 exceptions; 55 tasks. The FAIL, `womanWhoFishesWithoutALine`, is the tour's alone: she sits 12 m up on a rock in the sea, one comes by flight or boat, and nothing in the game sets anybody down there. No mend; expect it again. Her three tasks ended. |
| round-kunlun-1 | 119 PASS, 0 FAIL, 27 LOOK, 0 exceptions; 48 tasks. |
| round-fallenBattlefield-1 | 107 PASS, 0 FAIL, 35 LOOK, 0 exceptions; 40 tasks. |
| round-willowmere-1 | 164 PASS, 1 FAIL, 74 LOOK, 0 exceptions; 74 tasks. The FAIL, `shrineOfTheWhisker`, is set down in Soul Valley: the border again, for a place with ways in of its own. So in `set-down` it was carried off, and without that it would have failed too. It needs both `set-down-near-side-ways` and `tour-uses-pages`. |
| round-frostpeak-1 | 199 PASS, 0 FAIL, 58 LOOK, 0 exceptions; 80 tasks, Forester Shan's tracks among them. |
| round-cloudpiercer-1 | 171 PASS, 0 FAIL, 50 LOOK, 0 exceptions; 53 tasks. |
| round-blackwindMarsh-1 | 205 PASS, 0 FAIL, 51 LOOK, 0 exceptions; 86 tasks. |
| round-southernWilds-1 | 164 PASS, 0 FAIL, 29 LOOK, 0 exceptions; 57 tasks. |
| round-thousandIsles-1 | 120 PASS, 1 FAIL, 17 LOOK, 0 exceptions; 48 tasks. The FAIL, `keelrest`, is set down in the Ember Wastes: the border, `patches/set-down-near-side-ways`. The Late Boat passes. |
| round-ghostlightFens-1 | 136 PASS, 0 FAIL, 33 LOOK, 0 exceptions; 52 tasks. |
| set-down | Late Boat: mended, one stands on its deck (picture looked at). Shrine of the Whisker and Rope Basket Library FAIL only because each is the first asked in its land: the map screen carries them off, as at the Lantern Vixen's wood (the third picture says "Your road ends in Willowmere Plains"). Mend in `tour-uses-pages`; run them again after it. |
| last-clever | FAIL, the game's: "no room" on all twelve stretches. The room test touched the ground itself, so no spot could pass. My mistake; mend `patches/clever-beast-has-room`, one number, compiled, not run. |
| World-e4, set-down | 14 PASS, 0 FAIL, 0 exceptions, its five pictures looked at: Shrine of the Whisker, Keelrest, Late Boat, Lantern-Vixen Wood and Rope-Basket Library each stand on their own ground. "Pearlhaven found" in the picture of Keelrest is what the arrival left on the screen; its own two hosts answered in the same visit. `venomJungle:envoysTomb` and `redDust:fordkeepersRest` were seen in their lands' second sittings, below. |
| World-e4, last-clever | 15 PASS, 0 FAIL, 0 exceptions: three tracks, the beast watches from 20 m off (picture looked at: a white tiger at the edge of the wood), goes when one comes near, and is not seen again. Mended. |
| World-e4, walk-e4, the Gate over the Water | The loose red rails in the mud: the district's list counts 20 lengths of boardwalk as houses, and the build sets them about on dry ground, 8 here and 12 in the Outer Quarter. `patches/no-loose-boards`, one line; needs the Marsh built. |
| World-e4, use-azure (`-use`, the first trial of the page tour, readied) | 134 PASS, 0 FAIL, 4 LOOK, 0 exceptions, 90 seconds: 83 works used with 214 presses, 1 shut for the day, 3 rides that ended on dry ground. **`-use` is good; it may be played in the other lands.** Of Azure's 39 rows that hang on pages alone, 22 had every page reached. 11 of them were really used and lack only a second visit to the same account (`uses-again`): E029.2a, E030.2d, E034.2a, E034.2c, E034.2d, E034.2e, E035.1c, E036.1, E041.2a, E046.2, E047.1a. (Put right on 30 December: E033.1a and E041.2c want a question asked and E045.1b a counter opened, and the tour does neither; PAGES-READ.md.) The other 8 had a bench, a hive or a list opened and nothing done at it. 17 rows had a page that nobody came to. None is closed by it yet. |
| World-e4, use-<land> and use-<land>-again in eight lands (`-use`, readied, the second at least 21 game days later) | 16 runs, 0 exceptions, 1 FAIL in each Coast run (the known woman who fishes without a line; neither broke off). About 520 works used in each round. 15 rows closed; what keeps the others open is in PAGES-READ.md. |
| World-e4, round-azureFoothills-2 (second sitting, plain) | 161 PASS, 0 FAIL, 163 LOOK, 0 exceptions; the save opened again with nothing lost, 65 tasks done before and 79 of 125 now. |
| World-e4, round-venomJungle-2 (second sitting, plain) | 193 PASS, 0 FAIL, 181 LOOK, 0 exceptions; the save opened again with nothing lost, 105 tasks done before and 118 of 147 now. The Envoy's Tomb sets one down on its own ground: mended. |
| World-e4, round-redDust-2 (second sitting, plain) | 143 PASS, 0 FAIL, 164 LOOK, 0 exceptions; the save opened again with nothing lost, 76 tasks done before and 94 of 128 now. Ford-keepers' Rest sets one down on its own ground: mended. With it all five faults at the borders are gone. |
| World-e4, round-fallenBattlefield-2 (second sitting, plain) | 110 PASS, 0 FAIL, 81 LOOK, 0 exceptions; the save opened again with nothing lost, 40 tasks done before and 65 of 87 now. |
| World-e4, round-soulValley-2 (second sitting, plain) | 280 PASS, 0 FAIL, 205 LOOK, 0 exceptions; the save opened again with nothing lost, 128 tasks done before and 145 of 171 now. |
| World-e4, round-emberWastes-2 (second sitting, plain) | 171 PASS, 0 FAIL, 116 LOOK, 0 exceptions; the save opened again with nothing lost, 77 tasks done before and 87 of 102 now. |
| World-e4, round-kunlun-2 (second sitting, plain) | 96 PASS, 0 FAIL, 91 LOOK, 0 exceptions; the save opened again with nothing lost, 47 tasks done before and 54 of 76 now. |
| World-e4, round-leviathanCoast-2 (second sitting, plain) | 115 PASS, 1 FAIL, 102 LOOK, 0 exceptions; the save opened again with nothing lost, 56 tasks done before and 61 of 77 now. The FAIL is the known one: nobody is set down on the rock of the Woman Who Fishes Without a Line (10284 E, 620 N, 64 m up). Only the tour tries it; no mend. |
| World-e4, walk-lair-* (walks to a beast's lair in eight lands; the report only, pictures not looked at by this list) | The Red Dust, Soul Valley and the Ember Wastes have no FAIL. The walker got stuck in five: Azure at 701, 717, 725, 767 and 776 E, 662 to 669 N (heights -25 m and 42 to 46 m in the same spot, so it may stand under something); the Battlefield at 3717 E, -3182 N; Kunlun at 7988 E, 1080 N; the Coast at 10830 E, 904 N, 75 m short; the Jungle at 7147 E, -5059 N. Cause not looked for. No row hangs on them. |
| room-punishment (Red Dust 2533/-1064) | in and out, three at home at 10, two at 18 and at 22:30, shut at night, kept out. The camera is too near for 0.3 s (0.5 m). The run says nothing about its things: a fault of the check, or no things found; run again. |
| room-cells (Ember 6180/-466) | in and out, three at home at 10, two at 18 and at 22:30, shut at night. Rules, bench and cell 'open no page': the check did not take keys behind other windows (RoomTour.cs, mended for the next pack); to be run again in front. |
| round-soulValley-1 | 343 PASS, 1 FAIL (Lantern-Vixen Wood); 128 of 171 tasks by the save, 30 minutes |
| round-venomJungle-1 | 247 PASS, 1 FAIL (Envoy's Tomb); 105 of 147 tasks, 17 minutes |
| round-emberWastes-1 | 203 PASS, 0 FAIL; 77 of 102 tasks, 24 minutes |
| round-azureFoothills-1 | 195 PASS, 0 FAIL; 65 of 125 tasks, 11 minutes |
| vixen-again | 3 PASS: on an account already in Soul Valley one is set down in the wood. The cause lands-c read is right: a fault of the tour, mended in `tour-uses-pages`. |

Five first sittings: 421 of 629 tasks, 0 exceptions in all logs.

**Envoy's Tomb:** the tomb and its slab stand on Venom's own ground (tile by tile, all 410 places looked at), its three tasks were played to their end, lands-c found another cause in the code: a place with ways in of its own never had them sorted by side (`patches/set-down-near-side-ways`), so this one is a fault of the game, small. No further run needed: it is the second place of its sitting, so nobody carried them off.
**One place does cross a border:** the pan and the rings of the Dust Devils' Parliament (3003/-2304.6) lie 0.6 m inside the Battlefield. Moved 6 m north for the fourth pack: no thing or person of any place lies over a border now, on paper.
| set-down | the Late Boat is mended, seen on its deck; Shrine of the Whisker and Rope Basket Library fail only as first places of their land (the tour's fault) |
| last-clever | 1 FAIL: its own room test touched the ground, so no spot could pass (`clever-beast-has-room`) |
| bouts | 28 PASS, 8 FAIL: they fight in all six towns, in four the three onlookers are missing |
| bytheway | 11 PASS, 6 FAIL: quarrel and tea found no place, one of three missing at the ribs, the well's people do not come back |
| last-bystanders | 14 PASS, 0 FAIL |

### Bouts and bytheway judged (living-world, 29 December)

All fourteen pictures looked at; no exception in either log. None of these is the room test touching the ground: the bystanders ask with 0.34 m at most, and the other room tests of my checks and shows leave the ground alone too.

| FAIL | Whose fault | Why |
|---|---|---|
| bouts, four towns: 2 of 5 have come, 3 not on the ground (8 lines) | the check's | the camera stood right before the three who watch, and nobody appears while in sight; the second line is the same three. In Willowmere and Tidewatch all five came. The two fight on their mat beside the steps, level and clear of the door, in the pictures of the other four towns. |
| bytheway, ribs: 2 of 3 have come, 1 not on the ground | the check's | the same: the old one stands nearest to the camera |
| bytheway, tea | **the game's** | no tea house has guests at a table within 15 m of its door, so it could never happen. Mended in `e4-by-the-way`. |
| bytheway, quarrel | the check's | one of the six places on Red Dust's roads has no level ground, and that was the one tried. Reckoned from the built land, the other five have 18 to 40 spots. |
| bytheway, well: 1 still there, they do not come back | the check's, most likely | the picture shows both walking off; one comes past the cultivator and then stays in sight. The second line only repeats the first. |

**Pictures that prove nothing**, for want of a clear view: the bout in Willowmere and in Tidewatch (a roof before it), the broom and the flute (behind the cultivator), the camp (nobody in the picture). They are taken from elsewhere now.

`strange` and `junglevoices` have not been played in World-e3. `strange` would have failed at the hurt porter through its own fault; play it with the patch.

**The fourth pack's patches, tried together (29 December, 12:05):** all 32 handed in so far apply on one another (kit-quiet, the four for the way home, tour-uses-pages, set-down-near-side-ways, clever-beast-has-room, seven of living-world, land2-code and all sixteen land2) and compile outside Unity with 0 errors. The second land hand-in (15143284) replaces 2c4a96a3. Order in Unity: `take.py --write` and `kit-quiet`, import, the code, then the lands.
**Trial:** Willowmere and Cloudpiercer are built first, when the first pass of the long play is over; the other fourteen after they have been seen at eye height and measured.
**Left out until the owner has read its words:** the pirates' rock and village in the Isles (8410/-2838); an empty village is not shown. Its two entries come out of "stand" in `thousandIsles.json` before the build.

### The hunter in the Southern Wilds judged (living-world, 29 December, for World-e5)

"A hunter crept up 0 times" is **the game's fault**, and the check had one of its own. A hunter goes for nothing heavier than itself, and by the models' sizes that leaves one ground in the whole game with a hunt, the Lower Terraces in the Azure Foothills; at the Hunters' Trails and the Cloud-Sea Ledges it could never happen. The check also looked at noon, when tiger and great spider sleep. Both mended in `patches/e5-hunters-dare` (compiled, not run). Since 01:42 today the unmended check says LOOK there instead of FAIL: that LOOK is this same fault.

## The fifth pack: World-e5, Wednesday evening

Takes the words the owner says yes to by Wednesday 14:00, the mends World-e4 asks for, and what comes after 29 December 15:00. The last pack is Thursday noon, code only.

- **living-world**: `e5-hunters-dare` (8ea77ad0): hunters creep up on tuskers in the Wilds and on cranes in Cloudpiercer. Play `-savecheck herdlife -testcultivator -shots -land` southernWilds, cloudpiercer, azureFoothills; then southernWilds with `-nostandsto`, which must FAIL.
- **living-world**: `e5-near-sounds`: bamboo, reeds, mill wheel, furnace, sails, far battle and more, each from the thing itself; one hammer blow is heard once. Run `node scripts/far-sounds.mjs` before Unity opens. Play `-only nearsounds`, then with `-nonearsounds`, which must FAIL. Nobody has heard it.
- **living-world**: `e5-calm-qi` (after `e4-qi-signs`): with Calm camera the signs of qi do not flicker. Play `-only qishapes -shots`, plain and with `-calm`; look whether the flakes are seen on snow.
- **living-world**: `e5-clip-hooks`: places ready for the owner's clips. Nothing to see yet; `-only bow` must be as before.
- **living-world**: `e5-cheaper-mist`: the low mist for about half the work; World-e4 measured 0.14 to 0.18 ms. Play `-only lowmist -shots`: marsh and river both under 0.1 ms, or it stays off. Off by default; on: `-lowmist`.
- **living-world**: `e5-night-mist` (after `e5-cheaper-mist`): the mist lies on the water through clear nights in the Soul Valley and the Fens. Off by default; on: `-nightmist`. Turned on for good only if the line by night is under 0.1 ms. Play `-only lowmist -shots`.
- **living-world**: `e5-watch-drum`: the watcher's drum about three seconds before one arrives, at any speed. Off: `-nodrumlead`. Play `-only watchdrum`, and listen once from the air.
- **living-world**: `e5-hammer-on-iron` (mends `e4-open-forge`): the smith bends low enough and the hammer meets the iron; Frostpeak's forge tries three places and says what stands in the way. As before: `-oldsmith`. Play `-only openforge -shots`.
- **living-world**: `e5-embers-and-flakes` (after `e5-calm-qi`): embers everywhere in the Ember Wastes but by water, and deeper blue flakes. As before: `-lavaonly`. Play `-only qishapes -shots`.
- **living-world**: `e5-daywalked-door`: a check only; it measured the work place in place of the door. Play `-only daywalked`.
- **living-world**: `e5-hunt-checks`: a check only; a missed great blow, a fallen serpent and their own body no longer count as faults. Play `-only huntplayed` and `-only huntplaces`, account `hunter`.
- **living-world**: `e5-between-two-lives`: somebody between two lives no longer breaks the game, and their save is never written over. Play `-only nextlife` on a fresh copy of `unity/out/e4/lives/next`, then `unity/tools/same-save.cjs`. `e5-between-lives-words` goes straight after it: the owner has said yes to the line.
- **living-world, what goes out for the sounds**: all of `e5-near-sounds`, and nothing else of mine. `e5-watch-drum` stays: the same recording at the same tree, only beaten earlier for one who comes fast, and carrying as far as they are off. My other World-e5 patches apply in order without `e5-near-sounds` (tried in the index).
- **living-world, for the pack after World-e5**: `after-e5-heaven-storm` (L3411): the sky closes and the bolts fall before the page tells the end. The world never showed it: nothing started it. Play `-only storm -shots` on a fresh copy of `storm-stands`; with `-noheavenstorm` it must FAIL. Its TIME line in quiet.
- **living-world, for the pack after World-e5**: `after-e5-mist-for-less`: the mist on the water for less than half the work (0.12 and 0.14 ms on the river in World-e5), and the night check by the Soul Valley's river: Lantern Rest has only a garden pond. Play `-only lowmist -shots` in quiet, twice: four TIME lines, each under 0.1 ms, or that mist stays off.
- **living-world, for the pack after World-e5**: `after-e5-four-checks`: three checks that failed by their own fault (a hunting ground with only rabbits, the drum's tree looked for in the wrong list, the porter's day run too fast). Play `-only huntplayed` (throwaway), `-only watchdrum`, `-only daywalked`. The forge at Coldforge in Frostpeak stays empty: a fence stands in it, and that needs a land build.
- **The pirates' rock and village** (8410/-2838), if their words get a yes: take `isles-without-the-pirates` off and build the Isles.

### World-e3, the first pass on the main PC, second part (29 December)
- round-redDust-1: 183 PASS, 1 FAIL; 76 of 128 tasks done by the save
- round-leviathanCoast-1: 146 PASS, 1 FAIL; 56 of 77 tasks done by the save
- round-kunlun-1: 119 PASS, 0 FAIL; 47 of 76 tasks done by the save
- round-fallenBattlefield-1: 107 PASS, 0 FAIL; 40 of 87 tasks done by the save
- `womanWhoFishesWithoutALine` is a known FAIL, no fault met in play: only the tour sets anybody down on her rock, 12 m up in the sea. Her three tasks ended. Still to be seen once: saving on that rock and opening the game again.
- All nine sittings are judged by lands-c: 119 rows closed from them, 166 proven in all; Red Dust closed none so far.

### For the fifth pack, seen by prep-6-8 in the pictures

- `cloudpiercer:stairThatGoesDown`: the wall ends hang over the slope, their slanted undersides in the open (the land's plan).
- `thousandIsles:unlitSteps`: the boat cave shows its bare back to the way one arrives; turn it, if at all.
- From the 109 pictures of `one-main` (World-e3), judged by prep-6-8. **Views that miss** and get new ones from that session: Battlefield banner-red, Soul Valley bamboo, Red Dust river-no-lotus, Azure signs-street and earthgod, Ember slag-channel by day and night, Venom fall-coast and fall-creek.
- **Not there, or not to be told:** no broken weapon at the Sword Grave; the Last Word's cuts read as scratches; no quarter of trades in the Ember city; the Pool of the Valley is a plain basin.
- **Wrong:** the hollow tree's mouth in Venom has flat dark patches with roots across; the board over the caravanserai's gate is blank and a sand heap lies in the gateway.
- In World-e4, look at `venomJungle-e3-pools-night` and the same at noon for the glow caps (`-noglowcaps` leaves them out).
- **Taken back by prep-6-8, the views were wrong:** the burnt camp's tents (one stands behind a red tree), the sick tent (taken from behind, still open), the shrine under the ribs (it stands at about 10735, 870). In World-e4 play main's `prep/views/e4-again.txt` (16 views, 3 minutes, the three pool views among them).
- **World-e5, Kunlun:** `kunlun-open-walk` brings the planked walk back with a piece without the wall rope (`cliffWalkOpen`, structures makes it once World-e4 stands). First the piece, then the patch, then Kunlun; without the piece leave the patch out. Look at the walk behind the Westwind Bell (7894/1105) first: does its rope hang in the air too? L2071 stays partial.
- **World-e5, Battlefield:** `untouched-flowers` goes on over set 4.
- **When World-e4 stands:** tell structures that Blender may run (`cliffWalkOpen`, `lastWordCuts`).
- **World-e4 stands** (29 December, 22:20, from 78126f30). Speed: nothing slower than World-e3 at 13 same spots. Low mist costs 0.14 to 0.18 ms, over 0.1: off in World-e5, and `e5-night-mist` stays out, unless made cheaper and measured again in quiet. Its pictures stay in `unity/out/e4/keep-mist` for the owner.
- **World-e5 goes in on the merged code** (018e86b9, then 79144d91). In: Kunlun, Battlefield, Willowmere and the Coast built again; near sounds, calm qi, clip hooks, drum, seams, mine and walk checks, use key; words that a check plays. After it: three rooms, round room, Cloud Pine, words without a check. The beasts only after their table.
- **Typecheck, known before the merge, no new faults** (seven in tests; the last, `landsA.ts`, is in words that wait, and prep-code does not know of that one yet):
  - `src/engine/systems/world/commission.test.ts(72,66): error TS2551`
  - `src/steam/checks/journeys.test.ts(185,199): error TS2345`
  - `src/steam/spots/more.test.ts(109,107): error TS2322`
  - `src/steam/spots/more.test.ts(113,31): error TS2345`
  - `src/steam/spots/more.test.ts(114,31): error TS2345`
  - `src/steam/spots/more.test.ts(117,37): error TS2345`
  - `src/steam/spots/more.test.ts(118,37): error TS2345`
  - `src/steam/spots/more/waiting/landsA.ts(239,94): error TS2353`
- **Low mist, second try:** `e5-cheaper-mist` (ce46da84), then `e5-night-mist` made anew, in this order: e5-hunters-dare, e5-near-sounds, e5-calm-qi, e5-clip-hooks, e5-cheaper-mist, e5-night-mist, e5-watch-drum. It can only be measured in a pack: first thing in World-e5, in quiet, `-only lowmist -shots`, three TIME lines (marsh, river, night), two rounds. Both mists are OFF in World-e5 unless the game is started with a switch (`-lowmist`, `-nightmist`); each that stays under 0.1 ms is turned on in the pack after (the coordinator, 29 December). Lay `lowmist-river-0` beside `unity/out/e4/keep-mist`.
- **World-e5, Blackwind Marsh built again:** `no-loose-boards` (lands-c): the 20 lengths of boardwalk counted among the palace's houses are no longer set about on dry ground, at the Gate over the Water and in the Outer Quarter. Afterwards no line "country: boardwalkRed" in the report; look at both places. The stilt houses still stand over dry ground.
- **World-e5's set:** `set-5.txt` and `SET-5.md` (prep-code): 25 patches, compiled together, 1,028 cases pass; which run plays which words stands at the foot. Still to come into it: living-world's hammer and fire seat, prep-6-8's sage seat and lamp check, `canal-runs`.
- **World-e5, `new-lights`** (check only; `git apply --ignore-whitespace`): play `-only sageseat -shots`, `-only roomlamps -shots`, and `-only roomlamps -lampsbywalls`, which must FAIL.
- **World-e5, living-world again** (4a448cb2), after its seven: `e5-hammer-on-iron`, then `e5-embers-and-flakes` (after e5-calm-qi). Play `-only openforge -shots` and `-only qishapes -shots`; with `-oldsmith` and `-lavaonly` they must FAIL. Send living-world the line about Frostpeak's forge, and look whether the bluer flakes show before snow and before dark trees.
- **World-e5, the kit** (structures, 29 December, 23:05) is in: `cliffWalkOpen` (so `kunlun-open-walk` may go in), Kunlun's mine with a vein of black iron, `lastWordCuts`. Seen in Blender only. The Stone of the Last Word stands in **Soul Valley**: build it again as the sixth land if the time allows (15 minutes). Look at: the walk on its rim, both ends of its rope; the vein, that it is taken as black iron; the stone from near.

- **World-e5, the asking tour** (lands-c): with the game closed, first `node docs/world-plan/finish/test-account.mjs <account> stock <land>` on each account (every craft at 30, 60 of 48 goods; beds and orders wanted them). Then `-use -asks -pagepics`, one land first, then a second visit. In Leviathan Coast exit 1 is the known FAIL of the woman who fishes without a line. Grounds to sit at stay open: the tour sits at every one, so none ripens.

## The pack after World-e5

- `after-e5-last-lands` (436efc2f, ex-shared): more vitality for the eight common beasts of Cloudpiercer and the Southern Wilds, pay as it is. Not in World-e5. Tested on a patched copy (hunts and fights 73 of 73, pay 53 of 53). With it: build the engine again, and hunt one Ancient Tusker by hand.
- Three small rooms, the round room under the Inward Circle, the Cloud Pine; words that no check has played; each mist that stays under 0.1 ms in World-e5.
- The coordinator, 29 December, late: every line of the reading page is approved by the owner. **World-e5** takes the order given back with vinegar only if prep-code has it tested by Wednesday 14:00. **The pack after** also takes the small stories (two patches, ex-lands-1 and ex-lands-2), four rooms and the Cloud Pine (Red Dust and Soul Valley built again), flour and one dish. Only what is tested; its day is named later.
- So Soul Valley is not built for World-e5: the Stone of the Last Word is seen with the pack after.
- **World-e5, `rooms-journey`** (check only, prep-6-8; compiled against Game, `--ignore-whitespace`): the tour of rooms makes the journey before it presses. Play `-savecheck rooms -pages` again at 2533/-1064 (resRichC) and 6180/-466 (resRichA).
- **No new sounds in World-e5** (the owner, 29 December, relayed): all sounds are made after the overhaul and the expansion. `e5-near-sounds` and the drum's sound come out of the set; `far-sounds.mjs` is not run and `-only nearsounds` is not played. Sounds already in World-e4 stay.
- `after-e5-flour` (ex-shared): flour at the mills, the Millrace Cake at the beekeeper's bench. Not in World-e5. Put the patch on, then run `node scripts/ship-spots.mjs`; until then `flour.test.ts` fails.

- **Two more lands built again** (the coordinator, 30 December): the Venom Jungle and the Fallen Battlefield. The hollow tree lets nobody in, and the general's seat is too steep to climb: `unity/out/handover/world-overhaul/prep/faults/lair-tree-and-throne-2.patch` on main (22c60488, never the older patch without the 2). `after-e5-tree-hall.patch` never goes in without it.
- **The `-use` tour presses only `work:` and `task:`** (lands-c): questions, counters, meals, beds, doctors, ferries and auctions are still to press. A patch for the tours alone may join World-e5 if it is whole before the start (cut-off 03:15, 30 December); else it goes in here. The two full stops in `judge.ts` belong here in any case, since a player runs that code.

## World-e5: the set is whole (29 December, night)

- **93514b1a**, 38 patches, order in `set-5.txt`, needs in `SET-5.md`. Compiled together outside Unity, 0 errors; the three shaders not. Tests of `src/steam` pass. Nothing seen in the game.
- After applying: `node scripts/ship-spots.mjs`, `node scripts/ship-map.mjs`, then the engine is built. Without it the new words are not in the pack.
- New since the list of 30: an order taken back and vinegar to order, two mended lines, the piers of the Drowned Gate, five faults in the words, the save between two lives, `camera-every-picture`, `pages-despite-camera`.
- Watch: measure the frames of `camera-every-picture` against World-e4 (indoors too), with the mist, in quiet. `-only nextlife` needs a fresh copy of `unity/out/e4/lives/next`.
- Building begins when the night's play is through, at 10:00 on Wednesday at the latest; play that is not through by then goes on after the pack.
- **The coordinator's yes** (29 December, night): begin as soon as the night's play is through, 10:00 at the latest, without asking again. Conditions:
  1. Before the first land: the whole Steam test folder green on exactly this set, and the set opens in Unity without errors. A patch not mended in half an hour comes out by name.
  2. Nothing else heavy while Unity builds or packs; the second PC plays on.
  3. What the morning finds joins only if small and compiled before the start.
  4. In quiet, right after the pack: frame times World-e4 against World-e5, the camera mend (resRichC houses and a town street), both mists with their switches. Over 0.1 ms for the camera mend: tell the coordinator before anything is built on it.
  5. Looked at first: the five lands' new pieces, Kunlun's walk from both sides, black iron being mined, the Marsh without the red rails, the save between two lives unchanged byte for byte.

## World-e5 stands (30 December, 05:02, from 010ca306)

- `F:/AscendantDao-expansion/Builds/World-e5`, 5.8 GB, 0 errors, no shader error, 2360 scenes, 4408 joined meshes, none torn. All 39 patches of `set-5.txt` are in.
- Built again: Willowmere, Leviathan Coast, Kunlun, Fallen Battlefield, Blackwind Marsh. Houses of today: none gone or of another kind. Footpaths of today: none longer or blocked. Borders: 386 edges, worst 1.0 cm.
- In the reports: two canals at 0.35 m a second and three mill wheels turning; the boatyard is the resRichC at 9923/278; two walks hung in Kunlun; the untouched flowers 31 of 31; no `country: boardwalkRed` in the Marsh.
- Order of play: speed in quiet, then first looks, two lives, mines, rooms, single checks, hunts, herds (`unity/out/e5`). Nothing of it is judged yet.
- The camera mend works in rooms only; the street run measures it outdoors, so its cost inside a room is still not measured.
- **When Blackwind Marsh is built again** (not a reason to build it): take `moonGateWalk1` out of `shared/world/spots/blackwindMarsh.json`, places.moonGate.entries.walks. The walk (-2526.9/-3108.8 to -2552.1/-3089) lies on dry ground and leads nowhere; no other file names it (prep-6-8, 30 December). The other red walks stay.
- First looks judged (prep-6-8): the canals' water and leaves and the west mill's wheel go one way (L1379 closed); the untouched flowers (L2661 closed). The silent mill's wheel was not seen: `willowmere-w2-silent-wheel eye -1638 -976 3 135 12 0 hour=10 burst=12 every=0.5`, with the next run in Willowmere.
- Still the owner's to say: what is strange about the Miller's Silent Wheel. It turned with no water before; since World-e5 water runs past it, so by day it looks like any mill, while the people of Millrace call it the mill that stands still.
- **Kunlun's mine in World-e5, three visits (`unity/out/e5/mines-kunlun`, `-again`, `-later`): no ore taken, so black iron stays unproven.** Passed: 53.5 m on foot from the road to the mouth, off both benches and home again, out into daylight, saved before the mouth, opened again 0.1 m from it. Failed on all three: the one seam was never reached, with falls of 56 to 206 m. By the plans (read by the expansion, nobody has walked it as a player) the check's own point (-3.5, 45.2) lies inside a stone block, and it set the walker down in the stone. Mended in `after-e5-mine-way`, for World-e6; the three visits are played again there. S1616 and E472.5 (mining) stay open.

## World-e5, the short checks (30 December, 05:28 to 06:56)

No exception in any log. Reports: `unity/out/e5/<name>/savecheck-*.txt`.

| Check | Result |
| --- | --- |
| Two lives, one save | 7 of 7; the save is the same byte for byte after the game closed |
| Mines | Battlefield 20, 16, 16, all pass. Soul Valley 26 of 27, 21, 21: ore taken on all three visits; **open:** the way from the road, "no floor for three seconds" at -1520.7 E, 2228.5 N. Kunlun: no ore, by the check's own point in a stone block (SET-6.md) |
| Camera in the houses of Red Dust | mended 94 pass 9 fail, without the mend 20 pass 10 fail; `resRichC` still blinks 0.2 to 0.3 s; the cells 20 of 20 |
| Forges, lamps, grounds, the Sage's seat, bow | 21 of 22 (Frostpeak 1: no room before its anvil), 12, 6, 3, 4: pass |
| A day walked | 5 of 6: out up to 4.3 m from their own door |
| The Watcher's drum | not checked: `hpWatchersPlatform` has no spot |
| Must fail, and did | old smith 10, lava only 2, lamps by walls 9 |
| A hunt by hand | 8 of 9: **after being brought down nothing fell in 150 s** (game or check, not known) |
| Hunting places, herds | 5; Wilds 18, Cloudpiercer 12, Azure 23: pass |
- **The mines of the Battlefield and the Soul Valley in World-e5 give their ore (three visits each, no exceptions; pictures before, at the stroke and after looked at): S1616 closed.** Kunlun's stays open, and so does E472.5, the rock face in a cavern house, which is another thing.
- **The one FAIL in the Soul Valley, the way from the road to the mouth, looks like the check's own road point, not a hole.** By the built ground the point (-1515.6, 2189.7) lies behind the mountain: the straight way climbs into a bowl at 72 m and meets a wall up to 86 m, 12 m and more within 8 m, just where the floor was lost. The mouth is on the far, north side at 56 m, and the Frostpeak road passes about 20 m from it. A better point is on that road, (-1537.4, 2264.0): about 26 m, 20% at the steepest. The mouth's place is worked out from the log's 62.8 m, not read from the build; not walked. The way stays open until a check from there passes.

**Hunting after a fall, replayed (30 December, 07:00 to 07:14): no fault of the game.** The same fight twice, every blow logged (`unity/out/e5/huntagain-1` and `-2`). First replay: a Green Scale Serpent before the fall in 33 s (26 blows landed, 11 taken); after Moonshadow Wolf King brought them down a Grey Foothill Wolf at 0.6 vitality in 14 s (16, 0); after a rest a Green Scale Serpent again in 26 s (24, 7). Each blow takes as much as before. Second replay: before the fall a wolf in 69 s; after it no fight took place. The log shows them back at the arrival, 866 m off, soon after they were set down among the beasts: most likely brought down again while still weak. At the last try four beasts were there and none that fights, which is the rabbits living-world reckoned with. Both are the check's doing; it now says so.

**The Soul Valley's mine from the old start: no hole** (`unity/out/e5/mineroad-soul`, 30 December). Four times a second the footing was written down. All the way there is ground: the body touches it and stands. From 2223 N on the ground is a wall of 56 to 71 degrees; they go along it, so the ground straight under the middle of the feet is up to 0.9 m lower, and the check calls that "no floor". The start behind the mountain is wrong, not the ground. The north way is walked next.

**The camera in Red Dust, one list three times** (`rooms-same-off`, `-on`, `-post`, 19 houses of `resRichC`, 30 December): too near on the way in 10 houses, 3.3 s in all without a mend; 9, 2.2 s with the first; **1, 0.2 s with the second as well** (2302 E, -853 N, as foretold). On the way out 14.3, 11.3 and 11.3 s, the worst 1.1, 0.9 and 0.9 s: still open (L0905). The second mend was played with World-e5's houses in a copy of the pack; World-e6 has to confirm it.

**The three mended checks**, in the same copy: the porter's day passes 6 of 6 (1.0 m from their door). The Watcher's drum is heard for the first time: 4 of 5, at 14 m a second it comes 4.3 s before the tree; with `-nodrumlead` four fail as they must. A hunt by hand 8 of 9: again nothing that fights came after the fall, and it is said to be not tried, yet counted as a fail.

**The mouth of the Soul Valley's mine** is at -1520.0 E, 2248.0 N. From -1537.4 E, 2264.0 N the straight line meets a spoil heap at -1524.6 E, 2255.7 N; the forecourt round it is open. Starts straight north of the mouth are tried next.
- **The way to the Soul Valley's mine, walked (30 December, `unity/out/e5/mineroad-soul-north`): no hole.** The old start goes along a rock wall of 56 to 71 degrees. The start named above, (-1537.4, 2264.0), is good ground but runs into the two ore heaps of the yard, so it is not used. True places: mouth (-1520.0, 2248.0), the point before it (-1519.4, 2253.4). By the yard's recipe all of three starts at 2276 N (1514, 1519, 1524 W) pass every cart, heap and lantern by 3.3 m or more; 1519 W first, since it comes straight in and keeps farthest from the one tree seen near. Still open until one is walked clean.

## World-e5, the forenoon's plays (30 December, 08:06 to 08:36, `unity/out/e5/`)

| Play | Result |
| --- | --- |
| A hunt by hand (`huntplayed-3`) | 8 of 8: after the fall they hunt as before |
| The drum (`watchdrum-3`) | 4 of 5, the same 4.3 s at 14 m a second with an even step: it is the drum, not the frames |
| The cross tower (`tower-stairs`) | up 16 flights 0.4 s too near in all, down 5.8 s; no small mend (L0905); inside 2 still 0.3 s |
| Bursts at the turns | `resRichC` and one `wtDustTallHouse` pass, nobody is ever gone; the post by the door fills a side of the picture for some tenths of a second |
| Asking tour, Venom Jungle (`asks-venom-1`) | 146 pass, 0 fail, 2 to look at; 72 works with 272 presses, 45 questions, 156 pictures of pages, in 6 minutes |
| New words (`newwords`) | 35 pass, **16 fail**: things lent in the Azure Foothills are not asked about though they were lent (8), four of the Soul Valley's and others nobody lent |
| Mirage Sands by foot (`places-mirage-4`) | the first trial works: three places walked to by road, one over open ground, left, come back to, saved and opened on the same spot. Red Awning People: the three entries gone at the second opening are names of one day ("paid today"), which the save lets go by design; the judge knows that now |
- **World-e5, the asking tour of the Venom Jungle, the four places of Mirage Sands and the way to the Soul Valley's mine, judged (30 December):** 13 rows closed, all with a readied cultivator. `asks-venom-1` has no FAIL and no exception; its pages open on the screen and none of the six looked at is cut off. It found the benches that do nothing (FAULTS.md).
  - **The walks work in the real game:** in, out, saved and opened on the same spot at all four, nothing lost, day and night looked at. No `.play` row closes yet: Yongsha lacks `roofs`, `window`, its streets below and a person who finds it; the Second Oasis `real`; the Red Awning People `dress` and `supper`; the Water Under the Sand only the going down. Its picture shows dunes and no way in: the eye stands too far off.
  - **Measured: a place takes about one minute** (43 s for the two starts, 16 s for its pictures; 1.35 was reckoned), and the three sittings took three minutes together. So nearer three and a half hours on each PC than four and a half.
  - **The Soul Valley's mine is reached on foot** from (-1519, 2276): no drop, never without a floor, 18 degrees at the steepest (`mineroad-north-a`). That way is closed.

## World-e5, the asking tours and the drum (30 December, 08:36 to 09:09)

| Play | Result |
| --- | --- |
| Asking tour, six lands (`asks-<land>-1`) | Red Dust 111 pass, Battlefield 71, Soul Valley 206, Ember 124, Kunlun 75, Coast 92; one fail, the known one at the Woman Who Fishes Without a Line. No exceptions. Five benches here give no page: the mend is `after-e5-lent-work` |
| The drum (`watchdrum-4`, the new check in a copy of World-e5) | 5 of 5, **3.0 s before the tree at every speed**. The 4.3 s came from the check's walker, pushed out of trunks by up to 1.14 m in one frame. `must-nodrumlead-4` fails 4, as it must |

### The six asking tours, judged (30 December)

- **99 rows closed**, all with a readied cultivator: Red Dust 11, Battlefield 2, Soul Valley 21, Ember 43, Coast 22, Kunlun none. Ten page pictures looked at: none is cut off. They show the page, not the place: the tour asks from the town, so every row that wants a look stays open.
- **Found: ten traders who can never sell**, in the two lands without a town. Seven rows back to partial; mend in `patches/after-e5-lone-traders` (engine only).
- **25 rows say exactly what is still missing**: a day (examination, contest, auction), a teacher asked first (tea, lamp, bone, stone), or a task not yet done.
- The rows of the five dead benches stay open. The seven small orders "known to the land, not to the engine" are as before. The Coast's fail is the old one: on the rock of the Woman Who Fishes Without a Line one is set down at 10284/620, 64 m up. Her pages work (E395.1).
| New words again (`newwords-2`, the mended check) | 50 pass, 1 fail by its account (a furnace is hired out to strangers alone; it passed in `newwords`). The sixteen fails were the check's. Not yet open to this account: elderHour, gateIsOpen, merchantAtTable, mirrorKnows, ownBeastInThePens, redSnowInWinter, shardThatSweats, takeBack, throughTheDoor, three season dishes |

**The new words, judged:** 22 rows closed (they rest on the log alone; three things before them were given to the account). The rows still marked as waiting for the owner although the yes of 29 December had come, are `ready` now, each with what is still to be played. Where the run only opened a page (pledge, book stall, permit, blessing, furnace, season dish, tea question) the row stays open until the thing is done once. The sale's viewing room had no lots: again while a sale runs.

**The Azure Foothills, asked (`asks-azure-1`), judged:** no fail, no exception, 32 rows closed with the readied cultivator, six page pictures looked at, none cut off. With this all eight lands of this PC have been asked. Sixteen rows say what is still missing. The three dead benches (`coldPineHollow.face`, `townCloudrest.mu`, `townFarming.xie`) keep their rows open. The gate of the Withered Bone Forest refuses with its reason, as it must (E031.1).
| Azure's asking tour (`asks-azure-1`) | no fail; 79 works, 70 questions; the eighth and last land of this PC |
| The dead benches with their mend (`lent-dust`, `lent-field`, `lent-venom2`, `lent-coast2`, `lent-field2`, each with `-reopen`) | mining 2 of 2, wood 2 of 2, farming 1 of 1, fishing 2 of 3 to the bag; the third bank wants Fishing 50. Saved and opened again: all still there |

**The dead benches, played with the mend, judged:** the mend holds, and what is in the bag is in the save too (cold iron 7, black iron 3, purple bamboo 5, ironwood 5, minnows 4; the bed sown). Two rows closed, both for World-e6 (E229.1b, E393.1b). Five stay open: three benches not played with it, the pier (Fishing 50), and the upper gallery of Cinnabar Cut, which stands at a house corner. At Green Eye's ledge the game finds no water, though a lake was dug there: to be looked at.
| Two traders of the two lands without a market, with their mend (`trade3-soul`, `trade3-field`, each with `-reopen`) | both sell; 53 and 110 leave the purse once; kept after a second opening. `trade-*` and `trade2-*` do not show the purse: too rich, then paid for days away |
| Asking tours again with that mend (`asks-soul-2`, `asks-field-2`) | no fail, no `serve:trade` shut; 12 of 12 and 5 of 6 benches (the sixth had nothing to sow) |
| The lake at Green Eye (`holelook`) | there is a lake: nearest water 14 m from the ledge and 5.4 m below it, 8.7 m deep in the middle, a landing and steps beside it. Only the ledge's reach is too short |

**The traders and Green Eye's lake, judged:** six of the seven trader rows closed for World-e6: every counter that was asked in the Soul Valley opens and sold one thing, and Bao's sale is right in the save. The stationer of E128.2b comes on one day only and was not asked: back to ready. The lake is there (E205.1 closed); its steps are still to be walked (E205.r1).
| Azure's benches with their mend (`lent-azure`) | 10 of 10: jade, iron and spirit wood to the bag, spirit grass sown; kept after a second opening |
| The new deeds, each done once to its end, three sittings on one account (`newdeeds-1`, `-2`, `-3`; World-e5 with the check) | 54 pass (37, 13, 4), no fail, no exception. Orders given and fetched, pledge, permit, furnace, the two hours of sitting, both suppers, the side chamber on foot. The marks of tasks are told to the engine, not walked to |
| The walks to the places of the Venom Jungle (`places-venomJungle`, 54 min) | 24 of 36 have all they need but a look at their pictures; 12 open, none with anything lost; three walks stuck (ropewater, beastCamp, leechDoctorsOfTanglehouse) |

Still to play in World-e6 from these: the stationer's counter on the day of the big sheets (E128.2b), the walk down Green Eye's steps to the water (E205.r1), the gallery at the mine's mouth, Dun at Verdigris Cut.
And at the Mining hamlet: a picture three metres from Foreman Kong, and one Cold Iron Ingot of the twins ordered and fetched (E048.1c).
From the new deeds: round the Gate and into the tomb with the painted door on foot (E216.1b); ask `beastHead.after` after the talk through the door (E226.1a); "See to a beast of your own" with Bo Lin and an own beast (E343.o1). In their time: the travelling merchant (E460.1g, E461.1g), a sale (E462.1c), the red snow in winter (E143.3).

**Azure's four benches with the mend (`lent-azure`), judged:** all four work, and the save has it (jade 4, cold iron 6, spirit wood 8, one seed sown). Two rows closed for World-e6 (E028.1a, E045.1a); E048.1c wants one ingot made. Twelve of the seventeen are now pressed with the mend. Two things seen in the pictures are in `FAULTS.md`.

**The new deeds (`newdeeds-1` to `-3`), judged:** 54 passes, no fail, no exception; 43 rows closed. 33 pictures of pages and places looked at, none cut off. Each new thing was done to its end by the readied cultivator, and all seven orders were fetched. The marks of the tasks were told and not walked to, so the 16 lands' walks still stand. Open: finding the way in by the Gate (E216.1b), the subject after the talk at the door (E226.1a), one's own beast with Bo Lin (E343.o1), the travelling merchant, the sale and the red snow in winter.

**The walks of the Venom Jungle (`places-venomJungle`), judged:** five rows closed (E205, E226, E229, E230, E231 `.play`). Two things of the check stand in the way of the rest, neither of them the game's:
- The two pictures of a place are taken from its edge, and in the jungle they show trees; for 21 of the 26 the place cannot be made out well enough. `views-inside.mjs` writes a list of better ones, from where the walk ended and from twelve metres before the things there.
- `play-places.mjs judge` calls a walk good when any line "PASS there:" is in the report, and the camera's line begins so too. Three walks stuck and were counted as walked: ropewater (18 m short, at a fence), beastCamp (5 m short), leechDoctorsOfTanglehouse (77 m short). The test wants `/^PASS there: [\d.]+ m in/m`.
The Envoys' Tomb stands where it should: 24 m from its middle, on the border, and the game counts that ground to the Battlefield.

**The pictures from inside (`inside-venom`, `inside-five`, `inside-two`), judged:** seventeen more rows closed, E196, E199, E200, E201, E202, E204, E206, E207, E208, E211, E214, E215, E220, E224, E225, E232 and E234 `.play`, so the Venom Jungle has 22 closed. For Ropewater and the Leech Doctors the walk is taken from `places-venom-near`. Six want another picture: Verdigris Cut, Still Wood, the Track and the Dragon Perch with the tool as it now is, the Medicine Cart at the stop where it is that day, the Glowing Rain before its long fallen trunk (from 7518/-4780, looking 60). At the Envoys' Tomb the cultivator fell under the world in the picture: the tool had set them on the height of the sea, not the game (mended).

**The walks of Azure, Ember, Kunlun and the Coast (World-e5, `places-<land>` and `inside-<land>`), judged:** fifty `.play` rows closed: Azure 14, Ember 21, Kunlun 5, the Coast 10. The tasks were answered through the engine (readied cultivator).
- Another picture is wanted for five places that were not to be seen: Azure's Seclusion Terrace, the Ember Vents and the Blue Fire (it burns from 20 to 23 in rain) by the list `views-by-hand-e5.txt`; the Ashen Wanderers' Fire and the Ram With the Medicine Bag at the stop where they are that day.
- Six of Kunlun's rows stay open although all was played: their row asks whether something stands where one presses, and the pictures do not show it (E295, E299, E302, E309, E310, E311). The same list has each such thing from five metres, also those of the places still open for other reasons.
- Five walks stuck: Azure's Shelves (25 m short), its Inner Court (three stops, about 3 m each), Cloudrest (at 0/-10.7), the Warm Snow Hermitage (11 m) and the Twin Basin Baths (19 m). Not yet known whether it is the land or the check's line.

### 30 Dec, afternoon: four more lands walked (World-e5)

| Land | Lack only a look | Open | Pictures |
|---|---|---|---|
| azureFoothills | 13 of 22 | 9 | `inside-azureFoothills`, 88 |
| emberWastes | 20 of 26 | 6 | `inside-emberWastes`, 104 |
| kunlun | 12 of 18 | 6 | `inside-kunlun`, 72 |
| leviathanCoast | 10 of 18 | 8 | `inside-leviathanCoast`, 72 |

Nothing lost on opening again, no exception in the picture runs. Stuck: `azureShelves`, `azureInner`, `townCloudrest` (its middle is the drum tower), `warmSnowHermitage`, `twinBasinBaths`. Their ways, and those up to the sect's peaks, are laid by hand now (`play-places-hand.json`, stairs and bridges read from the built land) and are being walked again. **The Abandoned Spur** (`azureSpur`) has no way up on foot by the ground's own heights; its plan says "path". Not decided yet: a fault, or a place for flyers.

**The Venom Jungle's last pictures (`inside-still`), judged:** closed are Verdigris Cut, Still Wood and the Track (E210, E212, E223 `.play`). The medicine cart is no fault: that day it stood at its Saltvine stop, behind the field, with the pedlar and the boy. But the walks to the cart, the Wanderers' camp and the Ram went to their home places, where they did not stand; so these three want a walk to the stop of the day.

**The second PC's 16 sittings of World-e4 (eight lands, sittings 2 and 3), judged:** no FAIL, nothing lost. They and our own saves close 92 rows: 51 by plain play, the rest with a readied cultivator only. 21 more have their tasks played but ask for more than that (the study's letters, a board of best times, a bath's price); each says which page still has to be opened. Azure's Shelves and Inner Court are walked to over the stairs and closed (E034, E035 `.play`).

**The 158 rows whose answers were here already (30 Dec, evening), read one by one:** the second PC's 61 come on top when they are here. 72 are closed: 44 by the asking tours of World-e5 (readied cultivator) and the lessons kept in the saves, 24 by the tours and saves of World-e3 to e5, one smith at his iron, and three of bookkeeping. 59 more now name the one thing that is still missing, most often a second task of the same row, a lesson nobody asked for, or a certain day; the last 27 named it already. All of these rest on the log and the save; no picture of the page was looked at. Where only the list of an order was opened, the row says "can be ordered". The garden beds of Frostpeak and Cloudpiercer stay open: their page opened before the mend, and nothing was sown in them since.

**The 117 rows that a test answers (30 Dec, evening):** the test files they name were run with two workers, 55 files and 2,707 cases, all passed. 99 rows are closed; they rest on the tests, on what ships being word for word what was read, and on nothing seen in the game. 18 stay open:
- Eight ask for something that a player does or learns, and a test is not enough for that; they were closed at first and are open again: E013.4, E026.1a, E026.1b, E026.1c, E052.1, E052.2, E081.2, E098.2b.
- E021.o1 (flour) is no longer left out: it is to be played in World-e6.
- Three "on purpose" lines I had called out of date still hold, looked up in what ships, and are closed: E018.o1 (an eel is cooked at Reed Landing, and eaten there), E075.o1 and E076.o1. The looms of the Southern Wilds and the person at Kilnrow only have the bench. Their row says "Learn weaving" or "Learn clay" all the same, and the page behind it teaches nothing: a small fault of the words, `src/steam/doorCraft.ts:67`, for whoever has not learnt the craft.
- S1428, S1433, S1435, S1555: `kit-links` waits for the lands to be built with the new `hollowTree` and `generalsSeat` (Southern Wilds, Venom Jungle, Battlefield), as SET-6 has it. The Root Sage's Tree of the Southern Wilds is among them.
- S1556: `check_kit` called eleven models wrong; since 194cbfc9 it is seven, each with single faces wound the wrong way (FAULTS.md), and no unknown material. It stays open for `kit-links` after the lands of World-e6, and for a look at the five that stand in the game.
- S1310, S1335 (count again), W11 (an older save opened in the pack), W14 (the comparison after each land's last build).

## World-e7, the first look (31 December, 04:47 to 05:11)

Pack `F:/AscendantDao-expansion/Builds/World-e7`, results `unity/out/e7`. 13 runs, 0 exceptions. Looked at by the expansion's session; the rows are judged later by ex-lands-3.

| What | Run | Result |
| --- | --- | --- |
| Six people walking by turns | `cost-walkers` | 0.009 ms a frame (eight pairs; limit 0.1). Waste of memory was not measured |
| Steam of the vents | `cost-vents`, `-off` | 3.3 against 3.2 ms, one run each: no difference to be told |
| Eel Lantern Market, all three stops | `eel` | PASS, 22 of 22 people on the boards on a night when the seven come |
| Roofs Below, Ninth Serpent, cave spring | `under` | all three in and out: PASS (the first two failed in World-e6) |
| Five small caves | `caves` | PASS |
| Snow at the Warm Snow Hermitage | `snow`, `snow-old`, `snow-night` | flakes to be seen by day and by night; hardly any with `-oldmotes` |
| Vents, the king's pool | `ember` | a rising white cloud, seen in some of the pictures; no stone hangs over the ground |
| Pan (Seafoot), Miao (Lamp Names) | `turns-10` | 28 PASS, their ways are clear |
| Feet in step | `feet` | 23 PASS, 1 FAIL: the foot that is down slides 0.41 m a second, limit 0.4. Open |
| Carter Long, Sister Qiong | `turns-20` | Long's way of 363 m is clear; neither walked at 20.5 h, so not proven. To play at another hour, on a day when Qiong is there |
| Porter Kuan | - | not played yet |

Seen in passing: inside the Ninth Serpent's tomb one arrives among the coils of the pythons, and the cultivator stands partly in one.

### The walks of the Soul Valley in World-e7 (06:10 to 06:59, `unity/out/e7/places-soulValley`, judged in `places-soulValley-judge`)

To be judged by ex-lands-3 with the 13:00 batch. Three walks say stuck: `lampOuter`, `lampNames`, `lampHead`. In each the road was walked to its last point; the last step of the plan is a straight cut of 20 to 27 m from the road's end to the middle of the place, and a hall stands in between (15 to 19 m were left). So most likely the plan of the check, not the road; not walked round by hand. Open in the rest: the hidden places found from their clues (for a person), `families`, `cups`, `inward`, `nails`, `release` not done by the run.

### What a deed puts down, and Frostpeak's stories (World-e7, 07:00 to 07:13)

- **Hidden rewards**, on test cultivators who did the deed or stand on the day (`unity/out/e7/done-*`, 36 pictures, all looked at): seen are the sled with its tracks at the pond, the inn and in the wood; the pole with two cans (Lampwick); the lamp on the wood pile (Coast, frame day); water in the channel, the leather on the rock and the courier's bag (Red Dust); the baskets (Soul Kiln); the red ribbon on the walking grove at all four stops; the mended rope (Willowmere); the town in the water (Marsh). At the sled's fourth stop, the steps, the sled is seen but no tracks. To be judged: whether the baskets stand "in a row" (they are stacked).
- **Not to be had this way:** the net floats of E275.r1 (Fens). That deed is not kept in the save, so the net must be set in the same run as the picture.
- **Frostpeak's stories** with the mended check (`World-e7-check`, the same game): 42 PASS, 2 FAIL of 48 (13 FAIL before). The two are `gone_frostpeak/towns` and `/lair`: this cultivator has not found the lair (40 more kills), so not played, no fault shown.

### The places of Red Dust, the Battlefield and the Ember Wastes (World-e7, 07:13 to 09:22)

By script, on readied cultivators (`unity/out/e7/places-<land>`, with `-judge` beside each). A place counts as walked when the walk came to it; tasks are answered through the engine. The pictures are not looked at yet.

| Land | "yes" lines | "no" lines | Walks |
| --- | --- | --- | --- |
| Red Dust | 27 | 10 | none stuck |
| Fallen Battlefield | 18 | 6 | none stuck |
| Ember Wastes | 26 | 6 | two stuck on the way |

- **The two in Ember got there, but were stuck twice each** (the check counts that as FAIL): Warm Snow Hermitage at 6992.3/-11.0 and 6907.6/-1.0, Twin Basin Baths at 5445.6/297.1 and 5420.7/286.3. These are the ways laid by hand, so it is not the reckoned line. What stops them is not known; the one picture of each walk does not show it. Open, close pictures to be taken.
- **Tasks not done by the run:** Red Dust: `cups`, `address`, `purse`, `fifth`, `eaten`, `square`, `rings`, `seized`. Battlefield: `known`, `prop`, `dark`, `cut`, `tonight`. Ember: `ember`, `firstPick`, `shares`. Whether each wants a day, a deed or a hand is not looked up yet.
- **For a person:** the hidden places found from a clue, three in Red Dust besides the Toll Saint's tomb, two in the Battlefield besides Sappers' Town.
- **Not gone into:** the parts under the ground of the Dry Aqueduct, the Toll Saint's tomb and Sappers' Town.
- **Ember, not played:** coming to the Salamander's tomb by the way without a road; two places where the people were there already, so nobody was seen coming back.

### Every way down of the new places (World-e7, 31 December, 14:31 to 14:55)

`-savecheck under` on one test cultivator, `unity/out/e7/mouths` with pictures of the places below. **24 of 26: walked in, round and out again**, among them the Toll Saint's tomb and Sappers' Town, which the walks of the morning had not gone into. Not: the Dry Aqueduct (a stone heap on its hatch, FAULTS.md) and Yongsha (needs the deed that opens its tower; not tried). What is done down there, the tasks, is not part of this run.

## World-e8 (packed 31 December, 17:44): the first look

Seen in the game, on pictures looked at one by one (`unity/out/e8`):

| Mend | What is seen |
|---|---|
| Red Dust, the hatch of the Dry Aqueduct | free; walked in, round and out (`hatch`, PASS) |
| Arrow Orchard | red trees in rows, the oldest behind the cairn |
| Dry Aqueduct, the mended channel | the water falls beside the wall; it still looks like a plain pale pole |
| Hoofmarsh Stud | the herd stands on open grass |
| Reed Landing, the seventh lamp | stands and burns on an account that has finished the deed |
| Lamps that are not there | no glow on High Loosetop's bridges nor on Ember's empty ridge; with `-lampsalways` both are back; on the night of the lamps the bridges are lit |
| Old Cloudsaddle | dark by night, one house lit |
| Two skeletons at chess | sit at their board; clear from the south-east (`chess3`) and the east (`frost`), half hidden by a trunk from the west, not seen from the south and the north |
| Two Lantern Crossing | one lantern on its post: dark on an account that has not done the deed (`lant0`), lit on one that has (`lant1`); no second one beside it |
| Whistling Canes | tall green canes; over 6 seconds some clumps rock and one stands still (`cross`, canes-long) |
| The bathing apes | **not right:** in the pool, but under water to the tips of their heads (`frost2`, apes-east). Mended in the plan, waits for a build of Frostpeak (FAULTS.md) |

**What the lamp mend costs a frame** (middle picture, three starts each, `cost-*`): Ember's two camps 2.9 to 3.1 ms with it, 2.9 ms without, one start without left out (4.0 and 4.2 ms, something else ran); High Loosetop's five views the same to 0.1 ms, twice 0.2 to 0.3 ms on one view either way.

### The walk of the Marsh, 32 places (`places-blackwindMarsh-judge`)
17 wait only for their pictures to be judged, 15 are open. Nothing was lost by any save. Four walks stuck:

| Place | Stuck at | What is known |
|---|---|---|
| Basking Banks (E237) | -3254.3/-3403.8, -3258.9/-3406.2, -3358.9/-3443.7 | on the way as it is laid, 0.2 to 1.0 m under the level of the water: perhaps a fault of the land |
| Blood Pool (E241) | -2896.7/-3602.1 | on the last leg, 24 m straight on from the lane's end |
| Tomb of the Ninth Serpent (E244) | -880.0/-4152.3 | on the last leg, 32 m straight on |
| Moon Piles (E258) | -2800.5/-3315.7 | on the last leg, 18 m straight on |

For the last three the check's straight leg is the likely cause. **Not proven:** nobody has walked another way there yet.

**The four again on new ways (`marsh-four`, 18:47):** Basking Banks, Blood Pool and the Tomb of the Ninth Serpent are walked to without once being stuck; for these it was the way of the check. Moon Piles: they come into the place, but stop at -2782.2/-3256.7, 5 m before the end of the way, at the foot of the houses on piles. Open there: whether one gets up on to the decks on foot at all.

**The Wilds (`places-southernWilds`), paused 31 December, 18:57:** stopped in the second sitting; the first is in state.json, no place walked yet. Started again with the same line it goes on with sitting 2: `bash play/e8-day3b.sh` (the finished steps are passed over). The Marsh is through but for its rows' open points.

**The night of 31 December (World-e8, from 22:10):** one script, `play/e8-night.sh`: houses in 14 groups (144 asked for by name), uses, sittings, festivals and the asking tour of this PC's eight lands, people through a day, trade, fights, then the places of the Venom Jungle and Kunlun. Results `unity/out/e8/rooms-*`, `n-*`, `places-*`; its last lines count what was meant and what was played. The Wilds are walked by the second PC; the broken-off start here does not count.
