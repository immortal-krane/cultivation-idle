# The 472 entries: what has been done, and what is left

Written by `node scripts/improve-record.mjs` from `record/*.json` and the files themselves. Do not edit it. What was asked for each stands in `asked.json`.

**None of this has been seen in Unity or in the packed game** unless its row says so with a day. "Done" here means written and checked outside Unity.

- Entries with a row: 472 of 472
- Built on: 472
- Was there already: 0
- Later, with the reason: 0
- With something left to do: 356
- Seen in Unity: 0
- Seen in the packed game: 0

## Willowmere plains

### 1. The Tipsy Heron

| | |
| --- | --- |
| Existing | 5 people, 5 things, 8 activities |
| Improvements | There already in the first layer: own jars in six places, four wines, five ages, the choice of what goes in, collecting and drinking; the approved activities are untouched. Three rooms and a guest book (tipsyHeron.rooms). Telling ten wines apart with Ying Qiu (tipsyHeron.palate). The kitchen as a bench for cooking, after the evening of helping. The cellar book, whose page follows the wines made. Gifts for Mistress Ying and the storyteller; the storyteller has something to say on the roofs in the lake once their wall is read. A way there: 725 m of lane |
| Code | rooms, judge, bench, gift, made, bond, knows, shared/world/spots |
| Content | 1 eyes to train, 1 inns, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: yes; new: waiting |
| Remaining work | Not seen in Unity; its layout now says clean |

### 2. The Goose Drover at Night

| | |
| --- | --- |
| Existing | 1 people, 2 things, 4 activities |
| Improvements | The cart, free, on clear nights after the four walks (gooseDroverAtNight.cart). He asks after the other four on the road, each once they have been helped. One activity teaches how one nods, which is answered at the ferry, on the dyke and among the lamps. There already: the goose feather shows all the faint ones, and he remembers what was said at the gate. A way there: 215 m of lane, steps that climb 26 m in 23 pieces |
| Code | ride, topic, knows, changed, shared/world/spots |
| Content | 1 activities, 1 things to know, 1 rides, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | flagged, reached by knowledge (reach must be 14 (it is 12)) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: yes; new: waiting |
| Remaining work | How the cart looks while it moves is the client’s. Not seen in Unity; its layout now says flagged: steep: the ground falls 6 m under the straw mat, so it is cut deep into the hill |

### 3. Shrine of the Joining Waters

| | |
| --- | --- |
| Existing | 6 people, 5 things, 9 activities |
| Improvements | There already: the blessing cord works for one journey, purification on the ninth day, the bell, the monks’ own questions. Sitting between the waters, three depths (shrineOfTheJoiningWaters.between). One shelf of three books, one to study. Somebody comes on some days for what they lost, and is matched with it by how they look (shrineOfTheJoiningWaters.claim). The monks answer to the hall of small names. A way there: 825 m of lane |
| Code | dwell, library, studied, knows, comes, gift, shared/world/spots |
| Content | 2 activities, 1 libraries, 3 books, 1 grounds to sit at, 1 new people, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Offerings beyond the bell, the cord and the lamps: not added, so that the shrine does not become a shop. Not seen in Unity; its layout now says clean |

### 4. The Two Lantern Crossing

| | |
| --- | --- |
| Existing | 6 people, 3 things, 6 activities |
| Improvements | Day boat with Cen Da and night boat with Cen Yue, each with its own weather and its own talk (twoLanternCrossing.day, .night). Lighting the lanterns opens the night boat and the far stops, and the far lamp stays lit. A dog, a goose and a sack: who goes over first, and then the pole in one’s own hands, once (twoLanternCrossing.stroke); it practises beast taming. A way there: 92 m of lane, steps that climb 13 m in 11 pieces |
| Code | ride, changed, knows, solve, shared/world/spots |
| Content | 1 activities, 2 rides, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | From bank to bank inside the place itself: a ride only goes to another place, so this short crossing is the client’s. Not seen in Unity; its layout now says flagged: steep: the ground falls 7 m under the tall house, so it is cut deep into the hill; steep: the ground falls 6 m under the tall house, so it is cut deep into the hill; steep: the ground falls 23 m under the master tower, so it is cut deep into the hill |

### 5. Heronwatch

| | |
| --- | --- |
| Existing | 7 people, 5 things, 8 activities |
| Improvements | There already: the boat is used for the pots, the crossing and the crafts. Orders with Yan Popo: rope, net, crab pot (heronwatch.netYard). The boat shed lends a glass-bottomed box and a long rod. Reading the water with the herons, ten cases, a topic (heronwatch.water). Diving by marks, four tiers (heronwatch.down). The otter as a kept animal. The old turtle on the drowned road, seen only with the lent box. The three jetties have three uses; Smoke Aunt Mei is new, and says who lives in the houses. A way there: 513 m of lane, steps that climb 21 m in 20 pieces |
| Code | order, borrow, judge, course, care, lent, knows, newPeople, shared/world/spots |
| Content | 2 activities, 1 makers to order, 1 things to know, 1 kept animals, 1 eyes to train, 1 lenders, 1 new people, 4 new things, 4 lasting changes |
| Models | needs An otter; A very old turtle |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Boat upkeep that wears out: it would be a chore, so there is none. Of 26 houses only a few have people of their own; the rest are told of. Not seen in Unity; its layout now says clean |

### 6. Shrine of the Whisker

| | |
| --- | --- |
| Existing | 1 people, 4 things, 8 activities |
| Improvements | There already: the fishing blessing. The end of the point, three depths (shrineOfTheWhisker.edge). Three witnesses and what one tells the priest (shrineOfTheWhisker.sightings). A fishing contest every tenth day, five rivals (shrineOfTheWhisker.longLine). The whisker has new ways of lying, by what was found. What it comes from is not said. A way there: 244 m of lane, steps that climb 57.5 m in 50 pieces |
| Code | dwell, contest, topic, knows, won, shared/world/spots |
| Content | 1 activities, 1 things to know, 1 grounds to sit at, 1 contests |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The whisker turning in its case is told, not shown. Not seen in Unity; its layout now says clean |

### 7. The Roofs Below

| | |
| --- | --- |
| Existing | 1 people, 7 things, 10 activities |
| Improvements | There already: the four rooms, the door, the breathing, the water that falls every sixth day, the seven leaves. A knot wherever there is air: a rope laid through the street over two days, which then stays (roofsBelow.depths); it makes the body stronger. The seven leaves as a book that is read page by page and studied (roofsBelow.leaves), which teaches the shared topic roofsBelow.seven. A rope with knots that stays. A way there: a landing stone, since one flies there |
| Code | library, studied, topic, changed, marks, shared/world/spots |
| Content | 1 activities, 1 libraries, 1 books, 1 things to know, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Safe swimming under water is the client’s. Not seen in Unity; its layout now says flagged: steep: the ground falls 6 m under the roc nest crag, so it is cut deep into the hill |

### 8. Nine Paddle Landing

| | |
| --- | --- |
| Existing | 7 people, 3 things, 11 activities |
| Improvements | Lake boats to four places (ninePaddleLanding.packet). Reading crates from outside, ten cases (ninePaddleLanding.crates), whose second rank opens the warehouse. Stacking the middle row, by what may stand on what. The hold of the lake packet, a house to supply, inside the land’s three requests a week. A trader from the hills on some days. A way there: a landing stone, since one flies there |
| Code | ride, judge, supply, eye, newPeople, knows, shared/world/spots |
| Content | 2 activities, 1 things to know, 1 eyes to train, 1 contests, 1 rides, 1 houses to supply, 1 new people, 1 new things, 3 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Carrying passengers and freight in one’s own boat: passengers are there already, freight would pay, and Willowmere pays no more. Not seen in Unity; its layout now says clean |

### 9. Whistling Canes

| | |
| --- | --- |
| Existing | 5 people, 4 things, 10 activities |
| Improvements | There already: the house, weaving, the flute and what it opens, and the road’s three outcomes in the village. Orders with Zhu Lan (whistlingCanes.loom). Zhu Qing speaks differently for each of the three outcomes. The way in by sight: the true canes stand still, the first wears a white thread, and Sprout explains it. A way there: 195 m of lane, steps that climb 76 m in 70 pieces |
| Code | order, chose, newThings, shared/world/spots |
| Content | 1 makers to order, 1 new things |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The true canes really standing still while the rest sway: the client’s, and needed for whoever cannot hear. A bed of one’s own before the house: a bed gives goods, and Willowmere gives no more. Not seen in Unity; its layout now says flagged: steep: the ground falls 8 m under the thunder storm watch, so it is cut deep into the hill; steep: the ground falls 36 m under the thunder rod terrace, so it is cut deep into the hill; steep: one in 2.1 across the whole of it |

### 10. The Camphor That Remembers

| | |
| --- | --- |
| Existing | 1 people, 4 things, 14 activities |
| Improvements | There already: the seven scenes; the camphor chest works in the player’s house. The painter’s sketchbook, a written record of all seven, to study (camphorThatRemembers.sketches). The shade, four depths, the third with what is learned in the Southern Wilds, the fourth much later (camphorThatRemembers.shade). At a higher sense the sixth scene shows more. A topic on how the plain lay, told in three other places. Moved 47 m, to the head of the Long Stair, one step under the summit; the old spot was in a cliff. It stands on streets that are there; nothing was wanting but a better look for them |
| Code | library, studied, dwell, sense, topic, knows, shared/world/spots |
| Content | 1 libraries, 1 books, 1 things to know, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Drawn pages: pictures are the owner’s. Not seen in Unity; its layout now says clean |

### 11. Hoofmarsh Stud

| | |
| --- | --- |
| Existing | 6 people, 4 things, 14 activities |
| Improvements | The grey buffalo and the brown horse as kept animals; the grey one’s stall changes for good. The brown horse is ridden once he trusts, four tiers, the second teaches hoofmarshStud.gaits. The calf knows the player, in three stages. The calves that came back are there to be counted. There already: the own buffalo and its ride. A way there: 369 m of lane, 12 m of boards, steps that climb 1.5 m in 4 pieces |
| Code | care, bond, course, topic, changed, shared/world/spots |
| Content | 1 activities, 1 things to know, 2 kept animals, 5 new things, 2 lasting changes |
| Models | needs Buffalo, calves, two young horses; buffaloCalfGroup |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Geese at the stud: they belong to Goosewater, and are there. Riding outside this round is the client’s. Not seen in Unity; its layout now says clean |

### 12. Thornapple Hideout

| | |
| --- | --- |
| Existing | 3 people, 5 things, 8 activities |
| Improvements | In by the front: four friendly bouts, each won another way (thornappleHideout.yard). Gao with the pole, who tells later what became of all eight. Doctor Kuo makes the antidote from one’s own things. There already: the stealthy way, the recipe, the garden; the calves are now seen at the stud, the watchman at Reed Landing. A way there: 379 m of lane, steps that climb 13.5 m in 15 pieces |
| Code | spar, rung, order, newPeople, changed, shared/world/spots |
| Content | 1 ladders of opponents, 1 makers to order, 1 new people, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Not seen in Unity; its layout now says clean |

### 13. Low Water

| | |
| --- | --- |
| Existing | 2 people, 3 things, 5 activities |
| Improvements | There already: the roof, the supper, and nothing here that can be repeated for gain. One invitation in three evenings, once only (lowWater.table), at Paddyford, Reed Landing and Goosewater. The street table and the washing stay. The families speak of the dyke and of the older street. A way there: 163 m of lane |
| Code | did, topic, knows, changed, shared/world/spots |
| Content | 1 activities, 1 things to know, 1 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Karma: left as it is, so that a mourning is not worked for points. Not seen in Unity; its layout now says flagged: steep: the ground falls 7 m under the long house, so it is cut deep into the hill; steep: the ground falls 7 m under the hall, so it is cut deep into the hill; steep: the ground falls 18 m under the hall, so it is cut deep into the hill |

### 14. Rain Cup Spring

| | |
| --- | --- |
| Existing | 1 people, 4 things, 6 activities |
| Improvements | There already: the stone cup is filled and drunk, and heals a little. The cup tastes of five more things that were done, by season. The pool, three depths, the second only once the outlet runs (rainCupSpring.pool). Which water is for what, told to three healers. What grows below the outlet. A way there: 557 m of lane, steps that climb 16.5 m in 14 pieces |
| Code | dwell, topic, knows, season, changed, shared/world/spots |
| Content | 1 things to know, 1 grounds to sit at, 2 new people, 1 new things, 2 lasting changes |
| Models | needs springRunnel, water running from the pool |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Not seen in Unity; its layout now says clean |

### 15. The Sluice Under the Dyke

| | |
| --- | --- |
| Existing | 2 people, 4 things, 8 activities |
| Improvements | There already: the three gates in their order, the tunnels, the ledger. The warden’s round, four tiers, the second teaches sluiceUnderTheDyke.locks. A gauge that follows what was done with the lake gate. The crabs, to look at. The ledger decision is heard in Willowmere and Dyke End. It stands on streets that are there; nothing was wanting but a better look for them |
| Code | course, topic, records, chose, changed, shared/world/spots |
| Content | 1 activities, 1 things to know, 2 new things, 2 lasting changes |
| Models | needs Crabs, one as wide as a table |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Water that really rises and falls in the tunnels is the client’s. Not seen in Unity; its layout now says clean |

### 16. The Goose-Blue Clay Pits

| | |
| --- | --- |
| Existing | 4 people, 3 things, 7 activities |
| Improvements | There already: clay as a material, a rarer clay, the cart to the kiln. Washing in three basins. Sorting lumps, nine cases, a topic (gooseBlueClayPits.grading). Orders by cart to the Blue Bowl Kiln (gooseBlueClayPits.kilnCart). The old road, dug out over two days (gooseBlueClayPits.trench). The badge on the shelf, known by what the Fallen Battlefield teaches. Being seen could never happen, as nobody lives there: the raid is lost by waking the heap now (woke). Moved 278 m to a ledge that can be reached; cliffs ringed the old one. A way there: 417 m of lane, steps that climb 109.5 m in 110 pieces |
| Code | judge, order, topic, knows, bond, shared/world/spots |
| Content | 2 activities, 1 makers to order, 1 things to know, 1 eyes to train, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Not seen in Unity; its layout now says clean |

### 17. Willowmere

| | |
| --- | --- |
| Existing | 8 people, 2 things, 4 activities |
| Improvements | The land’s one full library: customs and travel, and the back string after the papers. The dyke book, damaged, to mend and study. What the box is for: three uses, each seen afterwards in the town. The line on the beam, and the elder’s words, follow the ledger. There already: the market, the requests, the haunted bridge. A morning before thirty-one pupils, from Core Formation on: three questions, and what the children play afterwards (townWillowmere.lesson). Being seen could never happen: the task is lost by running now (ran) |
| Code | library, studied, chose, changed, knows, realm, src/steam/tasks/lands/leviathanCoast.ts |
| Content | 2 activities, 1 libraries, 3 books, 1 new things, 5 lasting changes |
| Models | needs lockGateBeam, a new beam on the lock gate |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 18. Reed Landing

| | |
| --- | --- |
| Existing | 3 people, 3 things, 3 activities |
| Improvements | How far in one reaches, by marks (townReedLanding.oldOne). Eel Woman Bian lends basket and sleeve, and has a kitchen to cook in. The house behind the seventh window, looked into over two days, with a topic on the lamps. A place in Shu Yin’s boat. The night watchman who used to be a poacher. The hole with its lake, a ledge and two flights of steps (entries.hollows, entries.climbs); every mark lies by real water |
| Code | course, borrow, bench, topic, ride, newPeople, shared/world/spots |
| Content | 2 activities, 1 things to know, 1 lenders, 1 rides, 1 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A dish of eel: no such food exists in the game, so the kitchen cooks what there is. The digging is code: LAYOUT-FIXES.md, orders 1 and 2 |

### 19. Paddyford

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Watering the rice, taught over three days, with a topic (townPaddyford.water). One’s own strip, every third day, for skill and not for rice. The ploughing contest (townPaddyford.ploughDay), with buffalo lent by the stud. Planting and harvest are heard and seen in their season. A pupil of the Staff Hall on the night watch. Three pits, and a lift down the deep one, from pieces the kit has |
| Code | contest, topic, season, newPeople, changed, shared/world/spots |
| Content | 2 activities, 1 things to know, 1 contests, 1 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A bed that yields rice: Willowmere gives no more goods. The digging: order 2 |

### 20. Dyke End

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Walking the dyke, nine cases to judge (townDykeEnd.walk), with a topic. The shed for the night, a house to supply. Aunt Duo and Old Kang answer to the ledger, the sluice and the eleven names. The local records are in the dyke book at Willowmere. There already: the water marks and laying sods. The wet pasture the ride goes through: a pool 0.8 m deep |
| Code | judge, supply, supplied, knows, chose, shared/world/spots |
| Content | 1 things to know, 1 eyes to train, 1 houses to supply, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The digging: order 2 |

### 21. Millrace

| | |
| --- | --- |
| Existing | 2 people, 2 things, 4 activities |
| Improvements | Lowering the stone by a hair, four tiers (townMillrace.hair). Miller Hao grinds one’s own rice: bait dough, feed, yeast. What the third mill keeps time to: followed from the bees to the wheel on the shore (townMillrace.count), which turns when the lake draws back, so it has water after all. There already: the first mill is started by the player and runs with water. In autumn the carts stand up the hill, and somebody has to say who goes first (townMillrace.queue); it practises cooking. The raft that lay ashore is out on the water |
| Code | course, order, topic, chose, season, solve, shared/world/spots |
| Content | 3 activities, 1 makers to order, 1 things to know, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Flour as a thing to carry: there is no such item. src/data/hiddenPlaces.ts still says of the Miller’s Silent Wheel that it “turns without water”: not my file, and the web game shows it |

### 22. Goosewater

| | |
| --- | --- |
| Existing | 3 people, 3 things, 2 activities |
| Improvements | The white goose as a kept animal. Gathering feathers with Douzi, for skill and no goods. The daughter speaks and lives differently by what was said at the gate. The washing place by the river. Supper at the inn, spoken of. In spring six goslings take the player for their mother, and have to be shown the way to the water (townGoosewater.goslings). The sea stack that stood ashore stands in the sea |
| Code | care, gift, bond, chose, changed, season, marks in time, shared/world/spots |
| Content | 2 activities, 1 kept animals, 2 new things, 3 lasting changes |
| Models | needs Geese, one very old and white; supperBowl |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A dish of the house: no goose-egg food exists in the game |

### 23. Race day at Nine Paddle Landing

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A contest on race day by one’s best at the pace, rivals who come back, stand and rails (ninePaddleLanding.raceDay). Practice on other days is the same course. Practice on any day against the clock, four tiers (ninePaddleLanding.pace). The race itself on race day, four crews, three decisions, won by how one practised (ninePaddleLanding.raceDay). Stand and rails on the day, a pennant and a line in gold after a win. A slate with the player’s own best times |
| Code | spots/more/willowmere.ts, course, contest, records, event, won |
| Content | - |
| Models | needs A crowd in the stand |
| Layout | Marks: start, buoy1, buoy2, farBuoy, buoy3, finish; a place for the stand and the rails |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Rival boats really on the water are the client’s |

### 24. Rice for the river at Heronwatch

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Boats to dress, banners, lamps and a boat of one’s own, the fire out for once, and what is under the rice (heronwatch.dress). Boats, banners and red lamps on the day. Dressing the old skiff, which then goes first (heronwatch.dress). What comes for the rice, seen by whoever can dive. Four people speak of the day. There already: the packets |
| Code | spots/more/willowmere.ts, event, changed, course, newThings |
| Content | - |
| Models | none missing |
| Layout | A spot for the dressed boats at the slipway; A spot for banner and lamps |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The boats pushed out together are told, not shown |

### 25. Lamps on the water at Shrine of the Joining Waters

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A bench to make a lamp of one’s own, a light behind the others for whoever has the senses, a row of lamps on the river afterwards. A lamp of one’s own: folded, given to somebody, and let go (shrineOfTheJoiningWaters.whose). One lamp too many, for whoever has the sense, and it answers a nod. A row of lamps on the river afterwards. There already: helping with the lamps, and the mother |
| Code | spots/more/willowmere.ts, event, sense, chose, knows, changed |
| Content | - |
| Models | needs paperLampRow, paper lamps on the water |
| Layout | A spot for the bench with paper; A line of water downstream for the lamps |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The lamps really floating off are the client’s. Lamps that drift with the current are the client’s |

### 26. Willowmere rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 10 sentences more beside the first one for each place, told only while they are true: what changed after a deed (sluice, dyke, low water), the hours of the boats, and the camphor in the rain, with no answer given away. 1 of them open a question at the place, 4 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

## Azure cloud foothills

### 27. The Eighth Peak's Footing

| | |
| --- | --- |
| Existing | 3 people, 6 things, 7 activities |
| Improvements | The twelve posts read one by one by touch, each with its own carving (twelve); four agree with each of the three accounts, so none wins. Sitting inside the ring, in five depths: the first for anybody, then keen senses, then knowing the posts, then realm 4 and realm 6. A fourth stool, a gift for the night guard, and a question about the library’s book that counts the peaks twice. Smoke goes from and comes to a kiln or a chimney, where a place has one, not any house |
| Code | marks, dwell, topic, gift, bond, shared/world/spots |
| Content | 1 activities, 1 things to know, 1 grounds to sit at, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The hum and the stillness inside the ring are sound and effects for Unity. Kilnrow’s tall kiln: order 7 |

### 28. Cold Pine Hollow

| | |
| --- | --- |
| Existing | 5 people, 5 things, 6 activities |
| Improvements | A rock face to mine at, and a wheel to cut and polish at. Sorting at Tang Suhe’s tray: good, dyed, glued or glass (lamp); it teaches what good jade sounds like. Tang Suhe makes jade parts, whetstone, an array flag and a pendant from the player’s own jade (wheel). How long one can stand in the cold water, by rings (breaths). Following the vein from the edge of the pool, in four depths (vein). The words had an alder by a river, and there is no water within 300 m: it is an alder |
| Code | bench, judge, order, course, dwell, changed, src/steam/spots/lands/soulValley.ts, src/steam/tasks/lands/soulValley.ts |
| Content | 1 activities, 1 makers to order, 1 things to know, 1 grounds to sit at, 1 eyes to train, 2 new things, 1 lasting changes |
| Models | needs greenVein: a thin line of green light, finger-wide and about 6 m long, lying along stone under dark water |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The line must really glow under the water: needs the model and a light in Unity |

### 29. The Halfway Kettle

| | |
| --- | --- |
| Existing | 8 people, 5 things, 10 activities |
| Improvements | Four rooms and a guest book; one room only for friends of the house. A stove to cook at, a pantry to supply, a cart to three places. The ring of tents changes every three days: pepper, seed, furs or paper, each with its own trader and goods. Porter Gui’s answers about rumours, hidden things and the sect |
| Code | rooms, bench, supply, ride, roam, trade, gift, LAYOUT-FIXES.md |
| Content | 1 rides, 1 inns, 1 houses to supply, 1 moving places, 5 new people, 5 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The rumours themselves are the rumours helper’s; meals, the bed, parcels and the board were there already. Blank boards: order 8 |

### 30. The Blue Bowl Kiln

| | |
| --- | --- |
| Existing | 3 people, 4 things, 7 activities |
| Improvements | Choosing the clay for a job (heaps). Reading the fire through the spy hole (watch); it teaches the colour of a kiln. Household orders to fill with one’s own pots: herbalist, Kettle, watch, farmers (houses). The potter makes jars, tiles and bowls from the player’s clay (bench). The unused fourth door: for whoever knows the nine heats of the Ember terraces (fourth) |
| Code | guess, judge, supply, order, topic, hidden, changed, LAYOUT-FIXES.md |
| Content | 2 activities, 2 makers to order, 1 things to know, 1 eyes to train, 1 contests, 1 houses to supply, 1 new people, 3 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Shaping, glazing and leaving a pot in the kiln were there already and are untouched. Beds and doors nobody can reach: order 8 |

### 31. The Withered Bone Gate

| | |
| --- | --- |
| Existing | 5 people, 3 things, 4 activities |
| Improvements | Fitting out one who is afraid: one thing more goes into his pack, or he holds the string instead; the next day he tells what came of it (kit). Lamp, coat and whistle lent from the list keeper’s box; the lamp opens the inside of the rib. The list before the list: entrants from before the eighty years on record (before). Four kneeling stances to learn from the gate’s foot (kneeling); it teaches the stances. A soup barrow one day in three, and an old woman who went in at fourteen. All 1,775 tasks were gone through: whoever offers one is there during its hours |
| Code | borrow, marks, choose, dwell, topic, trade, nextDay, src/steam/spots, src/steam/tasks |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 lenders, 3 new people, 2 new things |
| Models | none missing |
| Layout | clean, reached by realm |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The gate’s lines and bells moving with the opening hours: Unity work. The hours themselves are in the text and unchanged |

### 32. Yu's Bee Cliff

| | |
| --- | --- |
| Existing | 3 people, 4 things, 6 activities |
| Improvements | Work without smoke for whoever is an apprentice of bees: nobody stings and nothing interrupts (bare). The mossy hive, to be won over in four stages (moss); it teaches how to breathe near bees. Cooking and medicine at the press. The night bees: three depths below the lit crack, the last from realm 4 (rock). Each of the 392 places says how one comes there, and why: 323 by path, 6 by realm, 39 by knowledge, 16 by boat, 8 by flight. Every place one walks to has a way, where there was none |
| Code | again task, care, bench, dwell, gift, changed, shared/world/spots |
| Content | 1 activities, 1 things to know, 1 kept animals, 1 grounds to sit at, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Fewer stings for a practised keeper while walking among the hives is client work |

### 33. The Foot of the Stair

| | |
| --- | --- |
| Existing | 3 people, 2 things, 1 activities |
| Improvements | Registrar Ning: who may join, how, where everything is; a different answer to outer, inner, core and elders. Sending visitors to where they really want to go (visitors). The rice basket to the Shelves, the Terrace and Artifact Peak, each with its own condition. scripts/spots-layout.py places the new people, things, marks and changes of src/steam/spots/more beside whom or what they are written by |
| Code | guess, sect, sectRank, ride, gift, shared/world/spots |
| Content | 1 activities, 1 rides, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Joining itself stays with the elder’s service that is there. The wishes in the records’ `layout` rows are not read |

### 34. The Three Shelves

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | The land’s one full library: three floors (all, disciples, inner), nine written books, eight to study, one to mend, two chained, loans. Dormitory bed, guest bench and a copying cell. Kitchen supplies as contribution, the drill store’s loans, books to fetch back (returned). A duty of the Inner Court: the last round through the dormitories in felt shoes (lastRound). Moved 41 m, from the top of its rock to the strand: the top has cliffs all round, and no steps hold there. A landing, kept out of the list until one has been there |
| Code | library, rooms, supply, borrow, marks, gift, sectRank, scripts/spots-layout/thousandIsles.json |
| Content | 2 activities, 1 libraries, 9 books, 1 lenders, 1 inns, 1 houses to supply, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Meals, drill and blankets were there already. Its reach in places.json has to be 16, not 13 |

### 35. The Inner Court

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | Watching cuts through a paper screen: feet, breath, wrist or nothing (strokes). Every seventh day the floor is open: questions in a ring (floor). Copying the hard character with Shu Mian, four depths by friendship and rank (stroke). Seven more boat places have a landing on dry ground by the water; the Tide-Lock Tomb has a lane and steps up from its own |
| Code | judge, contest, dwell, gift, sectRank, topic, shared/world/spots/thousandIsles.json |
| Content | 1 things to know, 1 grounds to sit at, 1 eyes to train, 1 contests, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Two figures cutting behind a lit screen: animation for Unity |

### 36. Sword Peak

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | The land’s one ladder: seven opponents, the last teaches Returning Swallow Sword (bouts). Sword intent at the warm side of the Stone, five depths; the last for Elders (warm). Riding a sword round the peak against time (edge) |
| Code | spar, dwell, course, records, sectRank |
| Content | 1 activities, 1 ladders of opponents, 1 things to know, 1 grounds to sit at, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Riding on the sword: the client must carry the player along the marks. It does not make flying free elsewhere |

### 37. Artifact Peak and Its Bridges

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | What broke this sword, from five signs (why). The bridge that goes on cracking: look at it from below, decide about the swallows, forge and set a cramp; the cramp stays (fifthStone). Repairs and parts to order, a forge and an engraving bench, and afterwards the lines under the bridge to look after. A duty of the Core: one files thirty practice swords, marks them, and answers for them (stamp); the heap shows the mark afterwards |
| Code | guess, marks, choose, give, order, bench, changed, nextDay, sectRank |
| Content | 3 activities, 1 makers to order, 1 new things, 1 lasting changes |
| Models | needs bridgeCramp: an iron staple half a metre long across a crack between two paving stones |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 38. Trial Peak

| | |
| --- | --- |
| Existing | 3 people, 1 things, 2 activities |
| Improvements | A walk over posts with swinging sacks; how far one gets is the pace one has (posts). Reading the sand before a bout instead of after it (before). Every tenth day an assessment of how one fights, by one’s place on the ladder (assessment). A duty of the elders: the brush in the middle of the assessors’ table, and what to write about Iron Hou (table) |
| Code | course, records, marks, choose, contest, topic, sectRank |
| Content | 3 activities, 1 things to know, 1 contests, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The pace is set by how far one gets and cannot be picked from a list. The trial of rank stays with the elder’s service |

### 39. Supreme Peak

| | |
| --- | --- |
| Existing | 2 people, 2 things, 1 activities |
| Improvements | Guests carry one tray to the last door (tray). The Core sits among the lamps, four depths; the last for Grand Elders (lamps). Elders decide once what becomes of the old children’s house; the Spur shows it afterwards (audience) |
| Code | marks, choose, dwell, hidden, sectRank, changed |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 40. The Abandoned Spur

| | |
| --- | --- |
| Existing | 0 people, 3 things, 1 activities |
| Improvements | The way into the fifth house, at a child’s height, and the toys (fifth). Mending the roofs with one’s own tiles or reed (roof), then planting in the small buckets. A children’s record in the library, and children, a board or nothing there after the elders’ decision |
| Code | marks, give, choose, grow, library, changed |
| Content | 2 activities, 1 things to know, 1 new people, 1 new things, 4 lasting changes |
| Models | needs roofMended: a patch of newer clay tiles, laid on an old roof |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 41. The Seclusion Terrace

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | A rice basket up from the Foot of the Stair, open after carrying the bowls. Steps down the rock, built once with planks and rope (steps). A house that turns out to be occupied (mine); after it slates on every door. Three kinds of room, and four depths behind a shut door; how others get ready for a breakthrough |
| Code | ride, give, changed, choose, rooms, dwell |
| Content | 2 activities, 1 grounds to sit at, 1 inns, 2 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A breakthrough itself is the game’s own and gets no bonus here |

### 42. Cloudrest City

| | |
| --- | --- |
| Existing | 10 people, 3 things, 9 activities |
| Improvements | Smith Bian and Joiner Mu make things from the player’s goods; wood to cut; the pharmacy to supply. A stall allowed by slip: watch, neighbours, union and tax house (stall). Household things to swap or have written there afterwards |
| Code | order, bench, supply, marks, choose, changed, gift |
| Content | 4 activities, 2 makers to order, 1 houses to supply, 2 new people, 4 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Inn, book shop, library, market, restaurant and private houses are the rooms helpers’ (src/steam/rooms). The nine first activities are untouched; which door each belongs to is layout |

### 43. Riverside town

| | |
| --- | --- |
| Existing | 3 people, 2 things, 5 activities |
| Improvements | The player’s rail smokes their own fish and meat (rail). Selling from the stool: which fish for whom (stool). A punt to three places, a loft with two rooms, fish to clean and cook. Whose the ferry hen is: from realm 2 one can follow her (chicken) |
| Code | order, guess, ride, rooms, bench, gift, choose |
| Content | 2 activities, 1 makers to order, 1 rides, 1 inns, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Fishing is there already |

### 44. Merchant town

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Registration with three who speak for one, and a tag on the ninth ring (register). Loads to deliver week by week; reputation brings the hide sisters (loads). What was in the attic: four people in line, and what to tell the last about his grandfather’s sword (attic). A salt trader one day in four. Seven things lifted with a still arm (heft) |
| Code | marks, choose, supply, trade, course, records, hidden |
| Content | 4 activities, 1 makers to order, 1 contests, 1 houses to supply, 3 new people, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No bulk price: buying many cheaper would be arbitrage. Freight and the historic crate were there already |

### 45. Farming village

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | A bed by the pear wall; seed from Widow Chu, and rice, vinegar, yeast, feed and extract worked up from the harvest. Letting in the water from the bottom up (sluice). Sitting with a seed until it wakes: spiritual farming’s first step (waiting). A young ox to win over (calf) |
| Code | grow, order, solve, marks, care, topic, trade, bench |
| Content | 2 activities, 1 makers to order, 1 things to know, 1 kept animals, 1 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 46. Hunter village

| | |
| --- | --- |
| Existing | 3 people, 3 things, 4 activities |
| Improvements | Reading what an animal was doing from its tracks (ground); it teaches the topic a night watcher and a snare use. Choosing where a loop hangs (snare). Arrows and a bow from Yao Lin, hides and jerky at the racks, work with the dogs |
| Code | judge, marks, choose, order, bench, topic, hidden |
| Content | 1 activities, 2 makers to order, 1 things to know, 1 eyes to train, 2 new things, 1 lasting changes |
| Models | needs trackSand: a raked strip of sand 6 by 2 m on which prints can be laid |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The prints of each lot drawn in the sand: art for Unity. The words carry it until then |

### 47. Mountain village

| | |
| --- | --- |
| Existing | 3 people, 2 things, 4 activities |
| Improvements | Three rooms, a pot for pilgrims to supply, sticks and hats to borrow, a bench with water. A climb against time (climb). The goat with the bell; once she leads, the goats’ way is a short cut to three places (ledge) |
| Code | rooms, supply, borrow, course, care, topic, ride, hidden |
| Content | 1 activities, 1 things to know, 1 kept animals, 1 lenders, 1 rides, 1 inns, 1 houses to supply, 3 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The ledge is ridden like a cart; it is not yet a path to walk |

### 48. Mining hamlet

| | |
| --- | --- |
| Existing | 3 people, 2 things, 4 activities |
| Improvements | Knocking on walls: ore, sound, water or out (rings). A wall that answers first, opened by a hand’s breadth onto a hall of stone pipes (sounding). Sitting in the dark there, three depths (word). Mining with the shift, tools and ingots from the twins, an ore buyer one day in three |
| Code | bench, judge, marks, choose, hidden, dwell, order, trade, changed |
| Content | 1 activities, 1 makers to order, 1 things to know, 1 grounds to sit at, 1 eyes to train, 1 new people, 1 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The tones of rock and pipes: sound for Unity |

### 49. The street of riddles at Cloudrest City

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Three rows of lanterns, easy, middling and about Cloudrest alone, each written out large below (riddleEasy, riddleMid, riddleHard). People in the crowd who remember who had the hard one. The storyteller says how one gets a riddle. Fifteen lantern riddles in three heights: easy (three guesses), middle (two), and one about the city itself (one guess). A slate with the words written large beside each. Two groups of people under the lanterns on those evenings |
| Code | spots/more/azureFoothillsSect.ts, asks, event, guess, hidden, newPeople |
| Content | - |
| Models | none missing |
| Layout | Lanterns at three heights by the arch, the notices and the teahouse |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | A crowd larger than two groups is Unity work |

### 50. The kiln is opened at the Blue Bowl Kiln

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A table for one’s own pots, judged beside the others, seconds to be had for a swap, and the buyer’s wife (blueBowlKiln.table). The table marked Others: a pot set out, judged by what was picked up (table). The buyer’s wife swaps something straight for something that leaned (leaners). Sun Guang shows how to tell a good pot; Lai Xi’s own shelf by the road |
| Code | spots/more/azureFoothills.ts, event, contest, order, hidden, changed |
| Content | - |
| Models | none missing |
| Layout | A long table by the road on kiln days |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 51. The day of honest weights at Merchant town

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | An inspector, a quarrel over a purchase, guessing against the great scales, a table of short weights (dispute, guessing, short). Weigher Qiao says what he does with a false one. Inspector Tong, and disputed sacks to explain (dispute). Guessing weights against the great scales (guessing). A table of short weights, swapped at the maker’s price, never below what the goods bring. How well one guesses now hangs on how much one has lifted (heft), and no longer on judging old things |
| Code | spots/more/azureFoothillsSect.ts, asks, event, guess, contest, order, hidden |
| Content | - |
| Models | none missing |
| Layout | A table beside the great scales |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | No arbitrage: the engine prices every swap |

### 52. Azure Cloud rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 9 sentences more beside the first one for each place, told only while they are true: how hearsay, the senses and the sects work, more of it with rising realm, and which answers are wrong today. 2 of them open a question at the place, 4 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 1 of them is taught in the land’s second layer; it is told once that has shipped |

## Red dust crossroads

### 53. Bittersweet Vale

| | |
| --- | --- |
| Existing | 6 people, 3 things, 4 activities |
| Improvements | Telling ten plants on a cloth apart with Yan (bittersweetVale.leaves). Two beds on the ninth terrace, the second once one can sort a basket. Drying and drawing to order in the hall (drying). The pharmacy wants goods week by week (pharmacy). Healer Geng gets three of her four lost tastes back, and how is a topic that the Zhuo family can use (tastes) |
| Code | judge, grow, order, supply, topic, knows, changed |
| Content | 1 activities, 1 makers to order, 1 things to know, 1 eyes to train, 1 houses to supply, 1 new things, 1 lasting changes |
| Models | needs A white cloth with one plant on it (small, for the eye) |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 54. The Compass That Will Not Settle

| | |
| --- | --- |
| Existing | 1 people, 3 things, 2 activities |
| Improvements | Three readings of one needle, and the lines that cross in the middle (readings). The topic of what pulls a compass aside. A ground of four depths on the floor (floor), dao of earth. The platform as a bench for formations |
| Code | topic, dwell, bench, knows, realm, sense |
| Content | 1 activities, 1 things to know, 1 grounds to sit at, 1 lasting changes |
| Models | needs A hand compass whose needle trembles |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The needle really turning in the hand is the client’s |

### 55. Hollow Reed Camp

| | |
| --- | --- |
| Existing | 4 people, 3 things, 3 activities |
| Improvements | Who gets to say: three ways for the camp to go on, seen in the hall afterwards (council). Finding who has been sent by the sect, again and again (asking). What the cracked furnace costs, paid in ore and clay (furnace). Friendship with Shu Ran opens the back of the boat. The rack as a bench for talismans. There already: smoke, the forged pass, three ways home for Xiao Jin |
| Code | choose, guess, give, gift, bond, bench, changed, hidden |
| Content | 3 activities, 1 new things, 3 lasting changes |
| Models | needs A curtain of grey sashes |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Joining the camp or taking a side against the sect: no story of that kind was wanted |

### 56. The Last Cool Well

| | |
| --- | --- |
| Existing | 4 people, 3 things, 2 activities |
| Improvements | Three rooms and a guest book (inn); the room over the well house opens when the well is mended. What the ash road needs, week by week (road). Measuring the well three times a day and finding why it sinks (arms). Water for the stone cup. Digging the second well where the goats will not lie, for whoever knows the topic of Kunlun. The Long Caravan stops here |
| Code | rooms, supply, water, did, knows, stop, changed |
| Content | 2 activities, 1 inns, 1 houses to supply, 1 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 57. Twin Ropes

| | |
| --- | --- |
| Existing | 8 people, 2 things, 4 activities |
| Improvements | A smith on the east bank and a rope maker on the west, each with a trade (walk; bench for forging). One pair of scales for two banks (scales). The first wedding in thirty-eight years, once both earlier helps are done; the couple can be met afterwards (cups). The freight raft down to Fordkeeper’s Rest (down). Lamps, scales and a second seat on the rock appear with it. There already: ferries, freight, the old wedding rope, the bank one belongs to |
| Code | order, bench, ride, chose, seen, changed |
| Content | 2 activities, 1 makers to order, 1 contests, 1 rides, 3 new people, 4 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The place is still two banks of a few houses: more houses are layout, not words |

### 58. Iron Abacus Hall

| | |
| --- | --- |
| Existing | 4 people, 5 things, 4 activities |
| Improvements | The one library of the land: five books on three floors, one torn, two chained (archive). A ladder of five escorts (yard). Three contracts that go to Frostpeak, the Mirage Sands and the Ember Wastes (kang, mirrors, booth). Whose fault is this crate, again and again (disputes). The Hall’s seal, lent for nine days, which opens the customs at the city and the book at Saltgate (seals). The old merchants’ counting as a topic. The vault, to look at |
| Code | library, spar, borrow, show, guess, topic, studied, standing |
| Content | 4 activities, 1 ladders of opponents, 1 libraries, 5 books, 1 things to know, 1 lenders, 1 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Goods laid down safely for the player: a deposit is only told of, as there is no such system. Escort work with real wagons on the road |

### 59. Zhuo Family Vinegar Court

| | |
| --- | --- |
| Existing | 4 people, 3 things, 3 activities |
| Improvements | A jar of one’s own, from the grain to the wall it stands against; three walls, three vinegars, each wanted by another cook in another land (jar). Its sound changes with the season. Aunt Yao takes gifts, and says more to a friend; the press for goods to order is gone, since the court is there for the jar. The yard as a bench for cooking |
| Code | solve, choose, show, season, bench, gift, bond |
| Content | 1 activities, 1 new things, 1 lasting changes |
| Models | needs The jar with a chalk name on its shoulder (goodsJars for now) |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Quality as a number on the goods: the item has none |

### 60. The Winter Furs Camp

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | Ten tracks to tell apart (tracks). Hides made up by a tanner (hides). A coat and ice irons, lent (pegs). With the coat on, the high track and a snow leopard who is not hunted (leopard). What the camp hunts for (hunt). There already: the trader for the cold lands. With the lent ice irons, a frozen waterfall to climb, and who is told of what hangs in it (icefall); it makes the body stronger |
| Code | judge, order, borrow, lent, supply, hidden, choose |
| Content | 2 activities, 1 makers to order, 1 eyes to train, 1 lenders, 1 houses to supply, 1 new people, 2 new things, 2 lasting changes |
| Models | needs A snow leopard with a torn ear, sitting; A tray of wet sand; A frozen waterfall that can be climbed |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Climbing itself: the marks are gone to on foot until the client has it |

### 61. Arrow Orchard

| | |
| --- | --- |
| Existing | 1 people, 3 things, 3 activities |
| Improvements | Ten marks until one misses, three tiers, with a board (run). Who did not shoot the last arrow, and what becomes of it (first). Arrows and a bow made from what one brings (fletching). There already: the bank, three shots, the volley at night |
| Code | course, records, order, choose, changed |
| Content | 2 activities, 1 makers to order, 2 new things, 1 lasting changes |
| Models | needs A crooked tree with an old shaft grown into it, and the same with two red leaves (upperTreeGarden for now); A bell as large as a walnut |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 62. The Red Organ

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | Smoke held to the mouths shows which breathe in and which out, and red strips show it for good (smoke). The ox pipe as a ground of four depths, dao of wind (ox). A cleft behind it, found by sitting. There already: plugs, the chord, the swifts |
| Code | dwell, solve, hidden, changed, depth |
| Content | 1 activities, 1 grounds to sit at, 2 new things, 2 lasting changes |
| Models | needs Red strips at the mouths, which lift and lie flat (racePennantRed for now) |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Playing the pipes with sound and moving strips is the client’s |

### 63. The Honest Thieves

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Carrying a poor man’s coat back by night, past his mule, with waits (back). Nine sacks and three doors: who gets the flour (sacks). A trial on their own rock with Wan Ping, three outcomes seen in the court afterwards (trial). The cook says that it is three doors and how it came to be told as villages; Saltgate shows the doors. From Core Formation on the court sits over Red Ledger’s collector, with the player on the bench; one of three ends leaves him at the camp (bench) |
| Code | choose, chose, did, changed, marks in time, realm, seen |
| Content | 4 activities, 1 new people, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | shared/world/places-words.json still says that the kitchen feeds three villages: not my file. It should say three doors in Saltgate |

### 64. The Dry Aqueduct

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | With the lamp that bats do not mind: a low door, three rooms, and the clay model that shows how the water ran (under). The wall of hands, whose notches the old counting reads. A farmer and a strip of wet earth along the arches, once the water runs, with a bed for the player. How gently water runs, a topic for Ochre Wells. Farmer Cai knows that cranes will not cross hollow ground, once the rooms are found |
| Code | borrow, lent, hidden, solve, grow, topic, knows, changed |
| Content | 1 activities, 1 things to know, 1 lenders, 1 new people, 3 new things, 3 lasting changes |
| Models | needs Hands in red clay on a wall; A clay model of the aqueduct, as long as a man |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 65. Temple of Undelivered Letters

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Three letters found out and carried to Kunlun, the Mirage Sands and the Blackwind Marsh, each with an answer there (wool, dumpling, post). A purse with a pin: read, follow or call out (purse). The leaves of the wet year put in order (register). There already: three with an address, the late one, the sealed one |
| Code | solve, choose, show, used, changed |
| Content | 5 activities, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Writing letters of one’s own: there is no system for it |

### 66. The Map Mender's Roof

| | |
| --- | --- |
| Existing | 1 people, 3 things, 3 activities |
| Improvements | The roof can be read in four parts, and says more to whoever knows how a mended map is read. That is a topic (browner). What is under the stain, again and again (stain). Where the tracks stop: one of three hidden places, drawn on a strip for the map (blank). A measuring chain, lent, which opens the rings of the Dust Devils (chain). From Nascent Soul on she paints the player on the roof, in one of three places (hat) |
| Code | topic, knows, guess, map, borrow, lent, realm, choose |
| Content | 4 activities, 1 things to know, 1 lenders, 3 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Buying regional maps for stones: she gives one line at a time instead, and says why. Correcting a wrong entry on the player’s own map: it has none |

### 67. Tomb of the Toll Saint

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | A fifth door that asks for a sum in the old counting, for whoever has learned it at the Abacus (fifth). A sixth room with the two bowls: he took from who had, and gave to who had not. The swept floor as a ground of three depths, dao of karma (floor). Half of a tally stick, whose other half hangs in the Abacus. There already: the four doors, the sweeping |
| Code | knows, solve, hidden, dwell, show, changed |
| Content | 1 activities, 1 grounds to sit at, 2 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The clay saints moving is told, not shown |

### 68. Dustwheel Circle

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | Learning to sit, from Feng Hong (seat). Once round, mounted, against the clock, four tiers (round). How far a cart wheel will go, three tiers (hoop). The board with one’s own best. The mare Tomorrow as a kept animal. Two riders’ talk that opens with topics of Willowmere and the Mirage Sands |
| Code | course, records, care, knows |
| Content | 3 activities, 1 kept animals, 1 contests, 1 new people, 1 new things, 1 lasting changes |
| Models | needs A cart wheel that rolls beside the runner |
| Layout | flagged, reached by path (steep: the ground falls 10 m under the race rail, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The times are guesses until somebody has ridden it: 75, 56, 46 and 38 seconds. A stable for one’s own mount |

### 69. Widow Gourd's Melon Field

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | Who has been at the leaves, again and again (eaten). A bed of one’s own in the end row. The fourth visitor by night, who is a badger (fourth). A melon with corners, sold at the races in one of three ways (square). There already: the knock, a night’s guard, three things to say. In summer the harvest, four pairs of hands in time, and one melon to give away (harvest); it makes the body stronger |
| Code | guess, grow, choose, hours, changed, season, marks in time |
| Content | 4 activities, 2 new things, 1 lasting changes |
| Models | needs A melon with corners; A badger, seen from behind |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 70. The Dust Devils' Parliament

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | Who has the floor today, at noon under a clear sky (speaker). Twelve rings, each quicker, by how far one gets (pace). With the map mender’s chain, the measure of the rings (rings). The still middle as a ground of four depths, dao of wind, the last two for higher realms (still) |
| Code | guess, course, lent, dwell, realm, records |
| Content | 3 activities, 1 grounds to sit at, 2 new things |
| Models | needs Twelve dust devils that go round the pan at noon: the thing itself, not a model |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | That the devils are really seen is the client’s, and the place needs it more than any word |

### 71. Fordkeeper's Rest

| | |
| --- | --- |
| Existing | 4 people, 3 things, 3 activities |
| Improvements | The boat in one’s own hands, against the clock, three tiers (across). Three people and one last crossing: who is taken, once, and it is remembered (waiting). Six hours’ warning: the book of floods, a string and a bell (flood). The river string to read, which changes with the season. Two travellers who come on some days. The boat up to Twin Ropes. The stuck gate, for whoever knows the topic of the sluice |
| Code | course, ride, season, knows, comes, changed, choose |
| Content | 3 activities, 1 rides, 2 new people, 1 new things, 1 lasting changes |
| Models | needs A string with knots, and three pictures on a post |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The times are guesses until somebody has poled it |

### 72. The Under-Arch Market

| | |
| --- | --- |
| Existing | 5 people, 2 things, 3 activities |
| Improvements | True, new, patched or something else: ten lots (false). A thing that nobody knows, with three ends (box). Madam Rou can be befriended without asking where it comes from; then a cousin behind the cloth sells. Notches inside the arch, for whoever has the old counting |
| Code | judge, choose, show, gift, bond, trade, knows |
| Content | 1 activities, 1 eyes to train, 1 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 73. Red Dust City

| | |
| --- | --- |
| Existing | 2 people, 1 things, 1 activities |
| Improvements | Eleven carts sent out and counted in (march). The order of the lots, behind the auction (lots). The back room of the customs, for whoever wears the Hall’s seal (seized). A carter to Kilnrow, Mapleford, Saltgate and Ochre Wells (cart). A window of maps, read with the topic of the map mender. The Long Caravan under the banners, with its own goods. There already: inn, teahouse and board |
| Code | solve, choose, lent, hidden, ride, stop, knows |
| Content | 3 activities, 1 rides, 4 new people, 2 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A stand at the auction house assumes one is there: places.json does not promise "auction" in the city. Running a caravan as a business of one’s own |

### 74. Ochre Wells

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The sisters can be read one by one, and three of them bathed in (tubs). What they leave in the kettle: three beds of ground (crust). The seventh under her lid, open or left alone (seventh), which gives a fourth tub. A line for whoever knows how gently water runs. From Core Formation on, down through the seventh well to the one water that feeds them all (below); it gives insight into water |
| Code | pool, solve, choose, topic, knows, changed, realm |
| Content | 3 activities, 1 baths, 1 new people, 4 new things, 2 lasting changes |
| Models | needs Seven well kerbs, each stained differently |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Water carried off as goods: there is no such item |

### 75. Mapleford

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Cloth and clothes woven to order (looms). A basket of leaves from four trees, sorted for the vat (leaves). A blue that nobody asked for, taken to the Quiet Loom House in the marsh (blue). A line of cloth that changes with the season |
| Code | order, solve, show, used, season, changed |
| Content | 2 activities, 1 makers to order, 1 new people, 1 new things, 1 lasting changes |
| Models | needs Lengths of cloth on a line |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Weaving as a craft is taught at the Qu Silk Court alone, so it is not taught here |

### 76. Kilnrow

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Contracts for clay, ash, wood and pitch (contracts). A whole firing, by night, and who gets the bricks (firing). Potter Shan: a bench for clay, a warm corner of the kiln for one’s own pieces, jars and tiles to order (tiles). The colour of a fire, for whoever has the topic of the Blue Bowl Kiln |
| Code | supply, order, craft, leave, hours, choose, knows, changed |
| Content | 1 activities, 1 makers to order, 1 houses to supply, 1 new people, 1 new things, 2 lasting changes |
| Models | needs A wall of named bricks |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Clay is taught at the kiln in the Foothills; here is only a bench |

### 77. Cinnabar Cut

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Ten stones out of the basket (stones). Ink, inksticks and washed sheets ground under water (mill). A draught for the lower gallery (air). The upper gallery, after the hands are seen to, with a bench for mining. There already: the nurse, and the trough |
| Code | judge, order, solve, hidden, bench, changed |
| Content | 1 activities, 1 makers to order, 1 eyes to train, 2 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 78. Saltgate

| | |
| --- | --- |
| Existing | 2 people, 1 things, 1 activities |
| Improvements | Who pays at the gate: ten people, to charge, let through, open up or give tea (carts). A paper for a man with a drum (papers). Washing chalk out of salt, in the right order and in time, for pay (salt). The book of the gate, for whoever wears the Hall’s seal. The three doors that the thieves’ cook feeds. The Long Caravan before the gate |
| Code | judge, choose, lent, hidden, stop, marks in time |
| Content | 2 activities, 1 eyes to train, 2 new people, 2 new things, 1 lasting changes |
| Models | needs A brine tub and a flat pan |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Salt as goods: there is no such item |

### 79. Caravan Rest

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Last year’s camel as a kept animal (lastYear). A lame animal, again and again: five things that it can be (hoof). Choosing a driver by what each does with a bucket (crew). Beasts that walk to the Last Cool Well, Dustwheel and Saltgate (camel). The Long Caravan has its home here and moves through five places, three days at each (longCaravan). Gan and the topic of the gaits. There already: loading, a bed |
| Code | care, guess, choose, ride, roams, stop, knows, changed |
| Content | 2 activities, 1 kept animals, 1 rides, 1 moving places, 1 new people, 1 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | One’s own mount boarded here: the slate speaks of it, nothing does it |

### 80. The races at Dustwheel Circle

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Three heats by one’s best round, with rivals who come back (dustwheelCircle.cup). Three heats on race day, five named rivals, three decisions, won by how one has ridden (dustwheelCircle.cup). The name in red on the board afterwards, a pennant, and what Feng Hong says. One’s own best times on any day |
| Code | spots/more/redDust.ts, contest, course, records, event, won |
| Content | - |
| Models | needs Riders and spectators in motion |
| Layout | The stand and the starting line must be reachable once the ring has been moved (entry 68) |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Other riders really on the ring are the client’s |

### 81. The day of the pull at Twin Ropes

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | The pull as a contest of body, with a bank to choose (twinRopes.tug). The pull itself, by the body: which bank, how one stands, when one pulls (twinRopes.tug). The tally on the post after a win. No prize, so nothing to farm. There already: training, and the bank one belongs to |
| Code | spots/more/redDust.ts, contest, event, won |
| Content | - |
| Models | needs Two teams on a rope over the river |
| Layout | Room for sixty on each bank by the post |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The bank of the pull does not change the bank one has chosen before |

### 82. The moon in the well

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Cups round the well, and what else is in the water (cups). A row of cups on the night: each fills the cup of the next (lastCoolWell.cups), and a cup for the shelf. With a keen sense one sees that the moon in the well does not shake. There already: the moon and its own activity from the calendar |
| Code | spots/more/redDust.ts, event, hours, sense, shelf |
| Content | - |
| Models | needs A row of small cups, each with a moon in it |
| Layout | A spot for the row of cups on the kerb |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The moon standing in the water is the client’s. The reflection itself is the client’s |

### 83. Red Dust rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 11 sentences more beside the first one for each place, told only while they are true: the days of the market and the races, dust that is coming, routes and rare goods. 1 of them open a question at the place, 6 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 1 of them is taught in the land’s second layer; it is told once that has shipped |

## Valley of wailing souls

### 84. Lantern Vixen Wood

| | |
| --- | --- |
| Existing | 1 people, 3 things, 3 activities |
| Improvements | Whether a light is hers or a real one: ten lights to tell apart, the lights at the edge (lights). The cub, to feed and to sit with; it trusts by stages (cub). What she counts is learned here, and is of use at Lantern Rest and on the Lamp Road (vixen). A lantern without a string, only for sharp senses, and the root she sleeps under |
| Code | knows, judge, care, gift, bond |
| Content | 1 things to know, 1 kept animals, 1 eyes to train, 2 new things |
| Models | needs a small fox cub, if the grown fox cannot simply be made smaller |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Her false lights ought to move and mislead: a behaviour for Unity. Nothing here has been seen in Unity yet |

### 85. The Hall of Small Names

| | |
| --- | --- |
| Existing | 1 people, 2 things, 4 activities |
| Improvements | A drawer of cards, sorted by what people remember: five shelves and a back, six cards of two or three pages to read, the last opened by finding the nameless servant (cards). Four boards to read, each with a second side that opens later. The servant who is in nobody’s register gets a board and a name (unnamed). The keeper’s own friend, and what to write on his board, by friendship. The convent’s round hand reads a board that he had taken for a drawing |
| Code | tasks, knows, changed, gift, bond, library, study |
| Content | 2 activities, 1 libraries, 6 books, 1 things to know, 1 new people, 6 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Two hundred boards one by one: four boards and six cards are written, the rest are a wall to look at. Nothing here has been seen in Unity yet |

### 86. The Field of Stopped Arrows

| | |
| --- | --- |
| Existing | 1 people, 2 things, 2 activities |
| Improvements | The volley to sit under, in three depths, the last for keen senses (volley). One’s own arrows sent between the hanging ones without touching any, eight gaps and three tiers (own); the second tier opens the third depth of the volley. A nest among the arrows, and new talk with the archer; who the water carrier was stays open |
| Code | dwell, course |
| Content | 1 activities, 1 grounds to sit at, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Arrows that really hang and stir in the air are for Unity. Nothing here has been seen in Unity yet |

### 87. The Homestead That Stayed

| | |
| --- | --- |
| Existing | 2 people, 2 things, 4 activities |
| Improvements | Why this house stayed: found by going round it, not told (why). The stove, the loft bed and a fourth terrace that can be used. A pair of goats to look after (pair). Where the cold lies: of use at Plumbank |
| Code | tasks, knows, care, bench, grow, gift, bond |
| Content | 1 activities, 1 things to know, 1 kept animals, 4 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The household has no daily round of its own beyond its hours. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 88. The Spade Camp

| | |
| --- | --- |
| Existing | 3 people, 2 things, 2 activities |
| Improvements | Three finds are carried home, two to a door and one back to its grave, and one decides about the button that has no address (home); the camp, the crate and a card in the Hall show it. Digging as a craft of the hand, by depth, without breaking anything (trench). Finds go back; a wall with a lamp on it; the pit is closed and turfed when it is done (wall, pitTurfed). A list of what went home to whom |
| Code | tasks, changed, course, choose |
| Content | 3 activities, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The trench does not get visibly deeper. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 89. The Moon Orchid Court

| | |
| --- | --- |
| Existing | 6 people, 2 things, 4 activities |
| Improvements | Two beds of one’s own (seventh, eighth). Seed taken before the pods split, and the night picking (pods, night). Medicines made from one’s own orchids, and a bench for alchemy (still) |
| Code | tasks, order, bench, grow, gift, bond |
| Content | 2 activities, 1 makers to order, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Flowers that open by night are for Unity. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 90. Wickhouse

| | |
| --- | --- |
| Existing | 4 people, 3 things, 3 activities |
| Improvements | Lamps as a craft: Deng Supei teaches it once the first lamp is made, and the long bench is the place for it. Lamps to order from the eldest sister (lamps); the yard to supply (yard). Three lamps burnt until morning with wax, oil and resin, and then three orders to match (three); what it teaches is of use elsewhere. The loft walked by time, the evening round, thirty wicks for the Lamp, looking after one’s own lamp |
| Code | tasks, order, knows, supply, craft, bench, gift, bond, course, nextDay, solve |
| Content | 5 activities, 1 makers to order, 1 things to know, 1 houses to supply, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The kiln shed that burns down is told, not shown. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 91. Nettle Glen

| | |
| --- | --- |
| Existing | 0 people, 4 things, 3 activities |
| Improvements | Birds by their call, and each of them can also be told by what is seen, so that nobody needs the sound (calls). The sitting place that teaches how she sat, of use at the Needle Court and the ward. The other tiles, with what the bird woman wrote; the soup pot; the docks |
| Code | tasks, knows, judge, bench |
| Content | 1 activities, 1 things to know, 1 eyes to train, 3 new things |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The calls themselves have to be recorded or made. Nothing here has been seen in Unity yet |

### 92. Mothfall

| | |
| --- | --- |
| Existing | 0 people, 2 things, 3 activities |
| Improvements | Shed silk as a raw thing, once the first basket has been sorted; it goes into lamps at Wickhouse. Reeling one unbroken thread from an empty cocoon, by rhythm, in three tiers (reel). A weaver who works only with what has been left behind, and her loom (weaver, loom); long silk carried to Lampfold (hank). The stone among the moths, a soul ground in four depths (white) |
| Code | tasks, order, knows, dwell, raw, gift, bond, course |
| Content | 2 activities, 1 makers to order, 1 things to know, 1 grounds to sit at, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A swarm that settles on whoever sits still is an effect for Unity. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 93. The Door of the Ghost King

| | |
| --- | --- |
| Existing | 1 people, 3 things, 2 activities |
| Improvements | What stands on the sill changes and can be answered (sill). The threshold, a pressure ground in four depths up to the ninth realm (threshold). Who sits on the other side: a thing to know at the ward and at Gorgehead. A board of all the passwords that have been tried |
| Code | tasks, knows, dwell, gift |
| Content | 1 activities, 1 things to know, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 5 m under the official plinth empty, so it is cut deep into the hill; steep: the ground falls 13 m under the terrace, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Moving guardians would need a behaviour. Nothing here has been seen in Unity yet |

### 94. The Ninefold Array Field

| | |
| --- | --- |
| Existing | 1 people, 2 things, 2 activities |
| Improvements | Nine rows by how far one gets, and the way to the middle by time (rows, quick). The stone that is out of step, to be found and leaned right (lean). The middle of the field, in four depths; the last asks for the Pavilion’s tables (middle). Formations can be worked at his drawing |
| Code | tasks, knows, dwell, bench, gift, bond, course |
| Content | 3 activities, 1 things to know, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Rows that shift under one’s feet are told, not shown. Nothing here has been seen in Unity yet |

### 95. The Soul Kilns

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | Each chamber can be gone into: the first, the fourth, the flue. Sweeping, and the one that waited (ash, last); the yard changes afterwards. The embers, a soul ground in three depths (embers) |
| Code | tasks, dwell, changed |
| Content | 2 activities, 1 grounds to sit at, 3 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by realm |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Fire and ash that go out one kiln after another are for Unity. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 96. The Tomb of Eleven Swords

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | A ring of ten bouts, one for each sword, each beaten in its own way; the last teaches a movement (ring). The ring of points, in four depths (points). Nobody takes a sword away: what is inherited is how it was carried |
| Code | spar, dwell, gift |
| Content | 1 ladders of opponents, 1 grounds to sit at |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The bouts use the ordinary friendly bout; the swords’ own movements would need animation. Nothing here has been seen in Unity yet |

### 97. The Last Warm Room

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Four rooms and a guest book (house). A counter with a few goods, and none of them a treasure. The thirteenth cup, the salt, and Aunt Fu with the sledge |
| Code | rooms, gift, bond |
| Content | 1 inns, 2 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Food that runs out by the day has no system. Nothing here has been seen in Unity yet |

### 98. The Needle Ladder

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Up by the rungs for time; by the rock, and in the dark, by how far one gets (rungs, rock, night). A fall ends in the straw. The hunters’ morning, a contest every twelve days (morning) |
| Code | tasks, contest, gift, course |
| Content | 3 activities, 1 contests, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 6 m under the straw mat, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Real climbing with holds and strength needs a movement of its own: here the ledges are marks to reach. Nothing here has been seen in Unity yet |

### 99. The Listener on the North Lip

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | What is it saying? Voices to tell apart; a saucer of sand shows them to the eye, so that no perfect hearing is needed (wall). What the wailing is, a thing to know, of use on the lip and at Gorgehead. The slate, and the listener’s cups |
| Code | knows, judge, gift, bond |
| Content | 1 things to know, 1 eyes to train, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The voices themselves have to be made. Nothing here has been seen in Unity yet |

### 100. The Lip Where Names Come Back

| | |
| --- | --- |
| Existing | 0 people, 2 things, 2 activities |
| Improvements | One’s own name, a soul ground in five depths up to the ninth realm (echo). Calling people from other places: the hall’s, the kilns’, and the servant whom nobody ever called (hall, kiln, bucket). After the last of them a small lamp walks on the road below (bucketLight) |
| Code | tasks, knows, dwell, changed |
| Content | 3 activities, 1 things to know, 1 grounds to sit at, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A real echo of the name that was typed is for Unity. Nothing here has been seen in Unity yet |

### 101. Palewater

| | |
| --- | --- |
| Existing | 6 people, 2 things, 5 activities |
| Improvements | Paper as a craft: Shan Yulan teaches it after the first sheet, with the learners’ vat to work at and the near reeds to cut. Paper and ink to order (press, ink); a table for talismans. Seven sheets by time (lifting), a letter of one’s own (own), and the oil for the other window (oil) |
| Code | tasks, order, knows, contest, craft, raw, bench, gift, bond, course |
| Content | 4 activities, 2 makers to order, 1 things to know, 1 contests, 1 new people, 5 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Thirteen houses are told of; their insides are the houses’ own task. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 102. The Borrowers' Market

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | Six things lent, each for its days, with what is said when they come back or come late (mats). Forty years late: somebody’s loan taken home (late). The empty stall, for whoever has the walker’s lamp with them |
| Code | tasks, borrow, changed, bond |
| Content | 1 activities, 1 lenders, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The unusual goods are lent, never sold. Nothing here has been seen in Unity yet |

### 103. House of Dou

| | |
| --- | --- |
| Existing | 5 people, 3 things, 4 activities |
| Improvements | A kitchen that cooks to order, and a counter (kitchen). Guest rooms and the guest book (guests). The kites, a bed by the canal, the family register |
| Code | tasks, order, rooms, bench, grow, gift, bond |
| Content | 1 activities, 1 makers to order, 1 inns, 3 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The household has eleven people in words and fewer on their feet. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 104. The Four Gates

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | What each of the four gates is for: in the gatekeeper’s words, and low down on each gate. A notice for visitors, for those who wish to join, and for those who wish to fight. A first formation, with three stakes and a snail, as often as one likes (lesson). The envoy comes in to supper at last, without his letter (tea). An inner disciple may set up a fifth gate, and says for whom (fifth); it stays in the row, and does what was said. The gatekeeper greets disciples and elders of the Pavilion differently |
| Code | tasks, gift, sectRank, choose |
| Content | 3 activities, 3 new things |
| Models | needs stakesTable: a small table with three stakes, string and a snail |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Joining the sect is done as before, with an elder: nothing new was built for it. Nothing here has been seen in Unity yet |

### 105. The Pavilion Terraces

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | The reading of the tally, every thirteenth day: a foretelling that could never have been wrong counts for nothing (reading). A foretelling about oneself; one has to come back the next day and say how it went (forecast). Inside the rings, in four depths (sky); a table for divination. The outer court’s week with the grease pot, between two turnings of the rings (grease) |
| Code | tasks, dwell, bench, gift, contest, sectRank |
| Content | 2 activities, 1 grounds to sit at, 1 contests, 2 new things, 1 lasting changes |
| Models | needs tinLidSeat: a round tin lid nailed to boards, with a cushion |
| Layout | flagged, reached by path (steep: the ground falls 13 m under the star terrace, so it is cut deep into the hill; steep: the ground falls 7 m under the hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The rings have to turn, and stop, in Unity. Nothing here has been seen in Unity yet |

### 106. The Disciples’ Court

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | House number nought: three rooms and a guest book (nought). The end of the refectory stove, and carrying eighty-two bowls (soup). A storekeeper with compasses and paper; more of Bei Er and Chi Mei. A roster that turns, and names a duty for each rank: grease for the outer court, the beginners for the inner, what is folded in four for the Core (roster). The inner court gives the beginners’ first lesson, one of three ways; one of the nine is met afterwards (class) |
| Code | tasks, rooms, bench, gift, bond, sectRank, choose |
| Content | 2 activities, 1 inns, 2 new people, 3 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The duties hang on a board and are done one by one; a page of the sect’s own, with a week that is kept, would be the client’s. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 107. The Garden of Seventy Gates

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | Nine turnings by how far one gets; a wrong turning costs only a rest on a bench (deep). A dead end to sit in, in three depths, that explains the hedge (wrong). A bed of one’s own beside the peas |
| Code | tasks, dwell, grow, gift, course |
| Content | 1 activities, 1 grounds to sit at, 3 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Hedges that really move need a behaviour; until then the way is told at each turning. Nothing here has been seen in Unity yet |

### 108. The Array Works

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | Discs, flags and spare parts to order (foundry). What has come back: ten faulty discs to judge (faults). Benches for formations and puppets; the melting pot to supply (melt); the knee that will not bend (knee) |
| Code | tasks, order, judge, supply, bench, gift, bond |
| Content | 1 activities, 1 makers to order, 1 eyes to train, 1 houses to supply, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 10 m under the star test ground, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Nothing here has been seen in Unity yet |

### 109. The Library Court

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The land’s one full library: five floors, eleven books, each floor with its own reason to be shut (stacks). Diagrams, celestial records, divination, soul records, and an archive of two books that may not leave it. The overdue book goes on: who had it before her (cards), which opens the archive. One damaged book to be mended; it is of use at the Old Ground |
| Code | tasks, library, writings, knows, gift |
| Content | 1 activities, 1 libraries, 11 books, 2 things to know, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No page says why the qi runs backwards here: nobody knows. Nothing here has been seen in Unity yet |

### 110. The Master's Tower

| | |
| --- | --- |
| Existing | 1 people, 2 things, 0 activities |
| Improvements | A question through the slot, answered the next day (question). The tray, with the back turned (tray); what it is like out (weather); a formation left to somebody of the sect (folded). An audience on the bottom step, in four depths: nobody sees her (audience) |
| Code | tasks, dwell, gift, bond |
| Content | 4 activities, 1 grounds to sit at, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 7 m under the tall house, so it is cut deep into the hill; steep: the ground falls 6 m under the tall house, so it is cut deep into the hill; steep: the ground falls 23 m under the master tower, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Whether she is ever seen is the owner’s to say. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 111. The Lamp Road

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | The mourners go up at four, with a lamp in the middle (middle). The shelf for what cannot be carried further (shelf). Rooms and a guest book at the inn (house); a pilgrim now and then; an odd lamp at night that is somebody |
| Code | tasks, rooms, gift |
| Content | 2 activities, 1 inns, 1 new people, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 11 m under a cottage, so it is cut deep into the hill; steep: the ground falls 14 m under a cottage, so it is cut deep into the hill; steep: the ground falls 7 m under the barn, so it is cut deep into the hill; steep: the ground falls 14 m under the ward shrine, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Twenty people walking together need a crowd in Unity. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 112. The Outer Court of the Lamp

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | A visitors’ loft, the end of the stove, and twelve lamps against the bell (twelve). The first week: a soul ground for beginners, in three depths (first) |
| Code | tasks, dwell, bench, gift, course |
| Content | 1 activities, 1 grounds to sit at, 4 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 5 m under the hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Registration: the Returning Lamp cannot be joined in the game yet. Bai Lian says how one comes to live there, and offers nothing. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 113. The Court of Names

| | |
| --- | --- |
| Existing | 1 people, 2 things, 2 activities |
| Improvements | Whose hand was it? Eleven finds to read by their wear (tray). The pipe that was never lit, which leads to Lampfold and is answered there (pipe). Reading out the names in the morning (read) |
| Code | tasks, judge, gift, bond |
| Content | 2 activities, 1 eyes to train, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 13 m under the ward shrine, so it is cut deep into the hill; steep: the ground falls 16 m under the ward shrine, so it is cut deep into the hill; steep: the ground falls 5 m under the needle bell, so it is cut deep into the hill; steep: the ground falls 7 m under the hall, so it is cut deep into the hill; steep: the ground falls 14 m under the lamp gallery b, so it is cut deep into the hill; steep: the ground falls 10 m under the lamp gallery b, so it is cut deep into the hill; steep: the ground falls 13 m under the lamp gallery b, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Only some of the finds lead to another place. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 114. The Inner Court of the Lamp

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The deepest ground of the world: one mat, seven depths, from anybody to the ninth realm; it asks for what was learned in the library, at Mothfall, on the lip and in the hall (mat). Eight doors to walk past, by how far one gets (doors); which thought is one’s own (whose). The man who stayed in too long is up, and peels carrots |
| Code | tasks, knows, dwell, gift, course |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The dream is told, not shown: a room of its own would be for Unity. Nothing here has been seen in Unity yet |

### 115. The Lampwrights’ Quarter

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The second lamp bench, with Kou Xiaoman; learning it is done at Wickhouse. Joints, threads and a wooden gatherer to order (walkers); a bench for puppets. A walker to mend, as often as it happens (mend), and the one that came home without its lamp (dark) |
| Code | tasks, order, knows, craft, bench, gift, bond |
| Content | 2 activities, 1 makers to order, 1 things to know, 1 new people, 2 new things |
| Models | needs walkerLegs: a pair of wooden legs, as far as the hip, on a trestle |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The walker that goes about is the one that was there. Nothing here has been seen in Unity yet |

### 116. The Orchid Terraces

| | |
| --- | --- |
| Existing | 2 people, 1 things, 1 activities |
| Improvements | The end of the fifth row, for orchids of one’s own; a small still. Six cups for the ward, carried without a shake (tray). Little Rain asks what other weather there is (snow). All that was settled about her stays: it never rains, and she has seen it once. Rain foretold for the steward’s eightieth birthday, by an elder who is right one time in three: from realm 4 (eighty) |
| Code | tasks, bench, grow, gift, choose |
| Content | 3 activities, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 117. The Trial Ground

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The second ladder of the land: eight bouts against oneself, each at another moment, each beaten another way (floor). The bench outside, for those who have been in |
| Code | spar, gift |
| Content | 1 ladders of opponents, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The opponent ought to wear the player’s own figure and clothes. Nothing here has been seen in Unity yet |

### 118. The Needle Court

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | One patient over two days, whose ear went out with the bang, and who mostly needs no needle (ear); she is met afterwards, listening on both sides. One needle, and take the hand away: Soul Needle is learned here (stitch). The chain bridge, by how far one gets (bridge). It treats souls in a story: nothing here is advice for real illness |
| Code | tasks, knows, gift, course, nextDay, choose |
| Content | 3 activities, 1 things to know, 2 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The bridge has to swing in Unity. Nothing here has been seen in Unity yet |

### 119. The Court of the Great Lamp

| | |
| --- | --- |
| Existing | 1 people, 1 things, 0 activities |
| Improvements | The jar, as far as the landing (landing), by staying quiet. Fourteen coats to brush, and the order in which they came home (coats); who did it is not said. The great lamp trimmed (wick), an evening with the head of the sect, and his gallery in three depths (flame) |
| Code | tasks, dwell, gift |
| Content | 3 activities, 1 grounds to sit at, 1 new people, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 5 m under the tall house, so it is cut deep into the hill; steep: the ground falls 6 m under the founder shrine, so it is cut deep into the hill; steep: the ground falls 8 m under the hall, so it is cut deep into the hill; steep: the ground falls 33 m under the lamp council, so it is cut deep into the hill; steep: one in 1.2 across the whole of it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The Lamp Well is not built and not mentioned: it waits for the owner’s yes. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 120. The Quiet Ward

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The third door: from a shut hatch to a bench in the sun, in steps that stay (third, window, pinghe). The ward kitchen to supply (keys); a room for whoever is tired |
| Code | tasks, supply, gift |
| Content | 2 activities, 1 houses to supply, 1 new people, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 7 m under the ward tower, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Healing the player’s own wounds stays with the doctors there are. Nothing here has been seen in Unity yet |

### 121. The Old Ground

| | |
| --- | --- |
| Existing | 0 people, 3 things, 1 activities |
| Improvements | Seven pegs, and who came in to supper when (pegs). A larder under the floor, with eleven jars that nobody opens (under). The floors drawn out in chalk from corner to corner, with a gap for each door (chalk); then four rooms to walk into. Only traces. Nobody explains them, and nobody says who did it: that is not known. How the house was run: seven signs for seven duties, five tallies that went from hook to hook, and a day to be put in order (turns). Nothing is said of who they were or what became of them |
| Code | tasks, changed, solve |
| Content | 4 activities, 7 new things, 1 lasting changes |
| Models | needs plumJarRow: eleven sealed jars and a gap on a shelf; chalkLines: a chalk line on old paving, with gaps; signHooks: a low wall with seven cut signs and holes under them |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Nothing here has been seen in Unity yet |

### 122. Lantern Rest

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | A lantern painter who sells and mends lanterns. Supper for number four, which finds the scholar at the stones (fourth). The gentleman from number ten, on the night of all the lamps |
| Code | tasks, contest, gift, bond |
| Content | 3 activities, 1 contests, 2 new people, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Repairs are his talk only: the game has nothing that wears out. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 123. Gorgehead

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | A basket ride to the foot of the Needle Ladder, to Palewater and under the north lip (basket). Down six ledges by how far one gets (down); the rope that says nothing (slack). An outfitter; the fortieth warden, before his own front door |
| Code | tasks, ride, gift, bond, course |
| Content | 2 activities, 1 rides, 2 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Jade is not dug: the green is laid a hand on. Mining it would need a vein. Nothing here has been seen in Unity yet |

### 124. Plumbank

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Plums to pick once she has shown how; jars to turn and to talk to (jars); something for a fever (fever). Plum wine, vinegar and more to order (cellar); a stove. Under the trees at night, in three depths (bank) |
| Code | tasks, order, dwell, raw, bench, gift |
| Content | 2 activities, 1 makers to order, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Fruit that falls by itself is for Unity. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 125. Lampfold

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Following one boar by a low lamp, and what to do when it is behind one (boar); the hunter tells afterwards how the two get on. One lamp short: a search with the bell and the dog, as often as it happens (lost). Ding, a dog with a bell, to look after (dog); arrows, lanterns and salve to order (shed); benches |
| Code | tasks, order, care, bench, gift, choose, changed |
| Content | 2 activities, 1 makers to order, 1 kept animals, 1 new people, 2 new things, 1 lasting changes |
| Models | needs a bell on a collar for the hound |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The boars are where they were. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 126. The night of all the lamps

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Nails and names for the lamps (nails), a contest at hanging them (hang), lamps let go on the water (release), and the gentleman from number ten. A guest with an old umbrella who looks for hers (oldGuest). Innwife An tells of the lamps too many. On the night itself: one lantern for everybody who ever slept there (nails). Paper lamps let go on the water (release). A contest in hanging them (hang), and the gentleman from number ten outside for once |
| Code | spots/more/soulValleySect.ts, people, tasks: guess, asks, event, tasks, contest |
| Content | - |
| Models | none missing |
| Layout | unasked by the lanterns; A bank by the water below the inn: edge, set, letGo; eaveOne to eaveThree along the street; New, and each beside what is named: tenth (by an), nailBox (by lanterns), bank (by lanterns); nails: eaveOne, eaveTwo, eaveThree; release: edge |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The street full of lights, and the lamps on the water, have to be laid out for that night. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 127. The washing of the names

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Names to wash and to find out about, visitors who know which one it is, and what the player looked up before. A row of families on that day, to be taken to the right shelf by what they remember (families). The sister from Riverside, who has brought two hundred buns. Washing four names was there already (four) |
| Code | spots/more/soulValley.ts, event, tasks |
| Content | - |
| Models | none missing |
| Layout | washDay stands at the door on that day only; New, and each beside what is named: sister (by bench), washDay (by bench); families: basinSet |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The boards do not become visibly clean. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 128. All the sheets at once

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | The big vat done together (big), a contest at the lifting (race), and a stationer with what is not made there. The big vat, on that day only: one of its four corners (big). The lifting, a contest with the other houses (race). A stationer with the red paper that they do not make here |
| Code | spots/more/soulValley.ts, event, tasks, contest |
| Content | - |
| Models | needs longVat: a vat as long as a boat, which it once was, with a screen that four can hold |
| Layout | New, and each beside what is named: papersman (by wall), longVat (by rule); big: lift, step1, step2, step3, hang |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Sixty metres of wet sheets, and people who hang them, are for Unity. What is carried or lit in the hand, and what sways, falls or glows, has to be made and checked in Unity |

### 129. Valley of Wailing Souls rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 11 sentences more beside the first one for each place, told only while they are true: chains that begin with a question to somebody, nights with a light where there should be none, and nothing said of the answer. 0 of them open a question at the place, 7 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 2 of them is taught in the land’s second layer; they are told once that has shipped |

## Frostpeak range

### 130. The Nine Hundredth Step

| | |
| --- | --- |
| Existing | 3 people, 3 things, 3 activities |
| Improvements | A climb by hundreds, all in one go, four stages: progress stands on Uncle Zuo’s slate and as bands on the stair (climb). A landing to sit on. A loose stone behind the six hundredth, found by climbing that far, and what the apprentice left in it (blanket). Zuo answers about resting and, for those who learned it at the monastery, about breathing |
| Code | marks course, records, hidden, changed, topic, gift |
| Content | 2 activities, 1 things to know, 3 new things, 4 lasting changes |
| Models | none missing |
| Layout | clean, reached by realm |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The weight on the shoulders is told and spoils the climb by a knee; the slower walk itself is for the client |

### 131. The Field of Unreturned Swords

| | |
| --- | --- |
| Existing | 1 people, 2 things, 2 activities |
| Improvements | Four swords to look at by themselves: the waving one, the pair, the one without a tag, the one that answers. Whose was the untagged sword: three marks as far as the Hold, and what goes on its tag (untagged). Reading how each sword came down, nine to judge (riders). Sitting among three hundred points, four depths; the third wants the listening taught at the retreat, and opens the bent sword |
| Code | judge, dwell, marks, choose, hidden, topic |
| Content | 1 activities, 1 grounds to sit at, 1 eyes to train, 4 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 10 m under the swords, so it is cut deep into the hill; steep: the ground falls 15 m under the swords, so it is cut deep into the hill; steep: the ground falls 7 m under the swords, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The hum of one blade is a sound for Unity |

### 132. Listening Blade Retreat

| | |
| --- | --- |
| Existing | 1 people, 2 things, 4 activities |
| Improvements | Five opponents on the practice floor, the last a shadow on the paper door (floor). Nine stances on creaking boards, as far as one gets (boards). Listening with a blade: held out flat over the drop until a flake can be felt (listen); it teaches the topic other places ask for. Admission as it was: tea first, then the bout |
| Code | spar, marks course, topic, after |
| Content | 2 activities, 1 ladders of opponents, 1 things to know |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 6 m under the res common a, so it is cut deep into the hill; steep: one in 1.7 across the whole of it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 133. Court of the Kang Family

| | |
| --- | --- |
| Existing | 7 people, 2 things, 4 activities |
| Improvements | Round the paddock with a bow, by time (ring), and the family’s shooting day every twelfth day (day). Aunt Rong, saddler: arrows, a leash, a horn bow from their own materials, the best only for friends. The grey mare to feed, groom and sit with. The other Kangs in Kunlun: what the ninety years’ quarrel was about, and one line to end it (branch) |
| Code | time course, contest, order, care, bond, standing, choose |
| Content | 2 activities, 1 makers to order, 1 kept animals, 1 contests, 1 new people, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Riding itself: the marks count on foot as well until the client seats them on the horse |

### 134. The Man With the Paper Umbrella

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Five questions, one more on each day that they have met him, each with something new: the weather of this land, his own shoulder, two hidden places, where the questions come from, what comes after. A last meeting the other way round: they hold the umbrella, and somebody runs in under it (stand) |
| Code | met days, choose, sky |
| Content | 1 activities |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Seven snowy days in the first task (src/steam/tasks/lands/frostpeak.ts, rains): better three, by keeping its first, sixth and last parts; not this helper’s file |

### 135. Lowthaw

| | |
| --- | --- |
| Existing | 5 people, 2 things, 4 activities |
| Improvements | How ice is read, ten pieces to judge; it teaches the topic other places ask for (reading). Packing twelve blocks and bringing them south before sunrise, for pay (south). Rides on Carter Long’s box to three places. The first ice house and the edge of the pond change with the season; Clerk Pu speaks of summer and of the winter’s cutting |
| Code | judge, order, solve, ride, season, standing, changed |
| Content | 1 activities, 1 things to know, 1 eyes to train, 1 contests, 1 rides, 2 new things, 2 lasting changes |
| Models | needs iceHole: a black square cut in white ice, about two metres, with a saw beside it |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 136. The Three Blanket House

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Four rooms and a guest book; one is only for whoever found the glove. Landlady Nie’s pegs: nailed boots, a storm lantern, a notched pole, lent for nine days. The slate with the roads, different in winter and in spring, with the sign of a slide. A bath hut with one tub. Three guests who come and go. With the lent pole, a signpost found under a drift and set up again (signpost) |
| Code | rooms, borrow, pool, season, comes, gift, lent, changed |
| Content | 1 activities, 1 lenders, 1 inns, 1 baths, 3 new people, 4 new things, 3 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 137. The Hollow of the Xiong

| | |
| --- | --- |
| Existing | 4 people, 3 things, 4 activities |
| Improvements | Why no smoke is seen in winter, said by the smoke itself and by Xiong Que. The crate that goes out with a list: six wants, three ranks (crate). Thirteen threads instead of fourteen: at whose door to knock (thirteen). Why the old ice does not melt |
| Code | season, supply, guess, gift |
| Content | 1 activities, 1 houses to supply, 1 new things |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The smoke still needs one clear morning, which winter does not have: said plainly, not changed |

### 138. The Painter of One Mountain

| | |
| --- | --- |
| Existing | 1 people, 3 things, 3 activities |
| Improvements | The second stool, four depths; the second teaches the mountain under the snow (stool). What is different from yesterday’s sheet (yesterday). One painting to save from the stove, three to choose from; one marks the Roc’s Sill on the map (stove). Hidden paths: he, the four pictures and the sill say more to whoever knows the mountain |
| Code | dwell, guess, choose, keep, topic |
| Content | 2 activities, 1 things to know, 1 grounds to sit at |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 139. The Monkeys' Bath

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | Three pools by rank: the lowest for anybody, the others after they have been given a place. Outlasting them one after another, by marks (last). A rock to watch them from; what is seen changes as they get used to one |
| Code | pool, marks course, season, seat |
| Content | 1 activities, 1 baths, 1 new things |
| Models | needs A sitting snow monkey in five sizes and poses (the grey one, the torn ear, the mother with the baby, the twins, the fat one), each with a cap of snow |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Moving monkeys are people and creatures: Meshy work, and only if the owner asks |

### 140. The Elder's Larder

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | Reading a night’s tracks, and what they really did (tracks). The cub to feed, groom and sit with, once it has a coat. Fur gathered politely from three rocks (fur) |
| Code | marks, solve, care, bond, hidden |
| Content | 2 activities, 1 kept animals, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 141. The Lotus Steps

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Their own corner of the terraces: snow lotus, frost orchid, dew lotus. How a lotus is taken, in the right order, before the sun (knife). Brother Mu’s other pot: salve, dumplings, a pill and the soup. The drying loft: eight bundles to judge; it teaches what the cold leaves alone |
| Code | grow, solve, order, judge, topic |
| Content | 1 activities, 1 makers to order, 1 things to know, 1 eyes to train, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 142. The Temple of the Falling Water

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Under the falls, three depths; the second teaches the topic other places ask for (water). The bell, by hand and from inside, and the hall behind the water. What is under the noise today (under). A gourd from the top of the river to the foot of the monastery (gourd) |
| Code | dwell, guess, marks, topic, new things |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 3 new things |
| Models | none missing |
| Layout | flagged, reached by path (all water here: an islet of 59 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The sounds |

### 143. The Red Snow

| | |
| --- | --- |
| Existing | 1 people, 1 things, 3 activities |
| Improvements | Digging down to it under new snow, which works on every day of the winter (under). What it is good for, worked out of five muddled trials (dose). What to keep a jar in and how long, asked of her; a board of small medicines. When it can be had, said by her and by the hollow itself |
| Code | sky snow, solve, order, season, topic |
| Content | 2 activities, 1 makers to order, 1 things to know |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The older glass task still wants a clear morning, so it waits for spring: she says so |

### 144. Lastchimney

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | The house of the Pans and the stall with two doors to look into. The warmth that was left: a pipe of hot water under all eleven thresholds (warm). A roof over the hearth, with their own beams (roof), then one of three to rebuild (second). Two people who come afterwards, and a bed by the fire. In spring nine old apple trees: which are only asleep, and what one does with them (orchard); it practises farming |
| Code | marks, give, choose, changed, seen, rooms, season, solve |
| Content | 4 activities, 1 inns, 2 new people, 3 new things, 5 lasting changes |
| Models | needs wellHouse: a small shingled roof on four posts over a well, with a bench beneath |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 145. The Fourth Wall

| | |
| --- | --- |
| Existing | 1 people, 3 things, 4 activities |
| Improvements | What the sergeant never said: a letter four hundred years late, brought from the Thunder Temple and read to him, laid down or told (letters), for whoever has done the square and heard the soldier of the Thunder Temple. The night watch in the north tower (night), after which there is a fire in the ring. How nine men held a wall: reading the ground and putting it in order; it teaches the square with a notch (square). The sergeant knows the stances of the Withered Bone Gate and the nine circles, for those who learned them |
| Code | after, solve, topic, changed, choose, did elsewhere |
| Content | 3 activities, 1 things to know, 2 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 146. The Blue Throat

| | |
| --- | --- |
| Existing | 0 people, 2 things, 2 activities |
| Improvements | A rope of their own, for getting out (rope). Further in, over two days, once: what one goes by in the dark, and a blue room at the end of it (deep); insight into ice. A stone out of the ice in evening light, by waiting for it (jade). The steps, a round blue room, and what a lantern shows in the wall. With the lent boots, the glazed step by the mouth |
| Code | give, lent, changed, hidden, season, choose |
| Content | 3 activities, 3 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Cold as something that can be measured: here it is told, and ends the attempt |

### 147. The Roc's Sill

| | |
| --- | --- |
| Existing | 0 people, 2 things, 2 activities |
| Improvements | It has taken your kite: up after it with the wind, and three ways to get it back (wind), once; insight into wind. Wire in the crease below the nest, and the one who laid it (snares). A ledge to watch from; the nest in spring and in winter |
| Code | marks, choose, season |
| Content | 2 activities, 2 new things |
| Models | none missing |
| Layout | flagged, reached by flight (steep: the ground falls 6 m under the roc nest crag, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Visible wind: the tufts of down are told, moving them is for Unity |

### 148. The Polite Toll

| | |
| --- | --- |
| Existing | 3 people, 2 things, 2 activities |
| Improvements | Four ways through: haggling as before, a charge that one makes up oneself (card), one bout on the pole decided in three choices (pole), and finding out who dismissed them (papers). A board that remembers them, and lines for those who come back |
| Code | solve, met days, gift, choose |
| Content | 3 activities, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 149. The Kite Jump

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Down on the peg: how near, by marks (peg). What the wind is doing is asked of the flyers and seen on the stocking. A stocking that says it, by season and by what they know. Kite day every tenth day (day) |
| Code | marks course, contest, records, season |
| Content | 1 activities, 1 contests, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 11 m under a cottage, so it is cut deep into the hill; steep: the ground falls 8 m under the kite mark, so it is cut deep into the hill; steep: one in 2.5 across the whole of it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 150. The Thunder Terrace

| | |
| --- | --- |
| Existing | 1 people, 2 things, 2 activities |
| Improvements | Nine seats, five depths, by realm and by what they have learned (nine). How far off the thunder is (far), and what one does beforehand (ready). A mat apart for the day of a breakthrough, which opens the tribulation page |
| Code | dwell, topic, solve, choose, serves |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 new things |
| Models | none missing |
| Layout | flagged, reached by flight (steep: the ground falls 15 m under the terrace, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 151. The Door of the Frozen Sky

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | The seal: four marks and an order of events (seal). A niche to get ready in, which says more to the strong and to those who brought the word. The realm’s own rules are untouched |
| Code | marks, solve, realm, topic, seat |
| Content | 1 activities, 1 new things, 1 lasting changes |
| Models | needs iceSeal: fine blue threads hanging loose from two gate posts |
| Layout | clean, reached by flight |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 152. The Sled of Little Bells

| | |
| --- | --- |
| Existing | 1 people, 1 things, 3 activities |
| Improvements | The sled stands at four places in turn, three days at each (round). A seat to five places, one of them only for whoever is trusted with it. The two deer to look after. Whose glove it is, asked of her. A parcel to carry up for her (parcel). What she does in summer and in winter |
| Code | roam, ride, care, order, season, gift |
| Content | 1 activities, 1 kept animals, 1 rides, 1 moving places |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Seeing it drive |

### 153. The Foot of the Nine Hundred

| | |
| --- | --- |
| Existing | 2 people, 2 things, 3 activities |
| Improvements | How a stair is breathed, which others ask about (breath). Porter Ma Liang and the bench he put there: the player carries him up to it, once (glass). Who of four needs help (who). A chair on the porter’s back to four parts of the monastery. A board that says what is where |
| Code | topic, guess, ride, choose |
| Content | 3 activities, 1 things to know, 1 rides, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 154. The Novices’ Court

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | The books over the bath house: three floors, five books, one to be mended and studied. Hearing a novice his verses, nine to judge (verses), and the examination every fourteenth day (exam). An hour on a small mat (hour), water in two buckets (buckets). The kitchen’s wants (kitchen). Sister Moyan, who can use what was learned at the convent and at the library with a rope |
| Code | library, study, judge, contest, supply, topic |
| Content | 2 activities, 1 libraries, 5 books, 1 eyes to train, 1 contests, 1 houses to supply, 1 new people, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 13 m under the hall, so it is cut deep into the hill; steep: the ground falls 7 m under a house, so it is cut deep into the hill; steep: the ground falls 6 m under a house, so it is cut deep into the hill; steep: the ground falls 8 m under a house, so it is cut deep into the hill; steep: the ground falls 11 m under a house, so it is cut deep into the hill; steep: the ground falls 5 m under a house, so it is cut deep into the hill; steep: the ground falls 8 m under the thunder silent cells, so it is cut deep into the hill; steep: the ground falls 10 m under the hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 155. The Iron Hall

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | Five opponents, from Brother Fan to Elder Mo Gang (yard). Thirty-six posts before light, by marks (posts). The cold pool in three degrees. Their own best, on Brother Cangshi’s slate |
| Code | spar, marks course, pool, records |
| Content | 1 activities, 1 ladders of opponents, 1 baths, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 5 m under a shed, so it is cut deep into the hill; steep: the ground falls 6 m under a house, so it is cut deep into the hill; steep: the ground falls 5 m under a house, so it is cut deep into the hill; steep: the ground falls 5 m under the thunder cold pool, so it is cut deep into the hill; steep: the ground falls 9 m under the thunder roofed yard, so it is cut deep into the hill; steep: the ground falls 6 m under the hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 156. The Bell Quarter

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | The craft of bells, taught by Mistress Jin Zhongmei once they have given something for the melt. The casting pit, for the six bell pieces that are fired; raw tin in the stream behind the foundry. What it is made of, by its sound: eight to judge (ring). The round of eleven bells, one of which is not well, found on its strap (round), and how the hollow is made (clay) |
| Code | craft, leave kiln, raw, judge, marks, solve |
| Content | 2 activities, 1 eyes to train, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 10 m under a house, so it is cut deep into the hill; steep: the ground falls 20 m under the hall, so it is cut deep into the hill; steep: the ground falls 23 m under the hall, so it is cut deep into the hill; steep: the ground falls 38 m under the thunder bell foundry, so it is cut deep into the hill; steep: the ground falls 31 m under the hall, so it is cut deep into the hill; steep: the ground falls 20 m under the star terrace, so it is cut deep into the hill; steep: the ground falls 48 m under the star terrace, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The moth bell wants a silk cord and glass beads from other lands’ crafts. The tones themselves |

### 157. The Monks’ Garden

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | White on white, four depths (white). One line in the gravel, raked, and then looked at (line); the third depth of the garden waits for it. A medicine bed under the warm wall. Tracks in the snow, by season and by what they know |
| Code | dwell, grow, season, did |
| Content | 1 activities, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 7 m under the hall, so it is cut deep into the hill; steep: the ground falls 8 m under the book tower, so it is cut deep into the hill; steep: the ground falls 8 m under a house, so it is cut deep into the hill; steep: the ground falls 5 m under a house, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 158. The Abbot’s Court

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | Abbot Kong Jue comes out in the early morning, after the sandals. Two questions that he asks them (stool). Small errands for those of the sect (errand), and a higher teaching at the second rank, in snow (last). What stands above the Iron Hall, and who may go there. He stayed for the winter: whose bowl stands behind the kitchen (soldier), after the square at the Fourth Wall |
| Code | seen, choose, sect, sect rank, after, did elsewhere |
| Content | 4 activities, 1 new people |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 8 m under the hall, so it is cut deep into the hill; steep: the ground falls 7 m under the hall, so it is cut deep into the hill; steep: the ground falls 13 m under the hall, so it is cut deep into the hill; steep: one in 2.4 across the whole of it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 159. The Rod Terrace

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | It is the novice’s turn to look: out along nine chains beside him, in snow, once (fast); insight into lightning. The old groove between the rings, cleaned and filled (nines). From the shelter, for guests: which rod was it (guest). Who may go out, and why |
| Code | marks, solve, guess, topic, sect rank, choose |
| Content | 3 activities, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 8 m under the thunder storm watch, so it is cut deep into the hill; steep: the ground falls 36 m under the thunder rod terrace, so it is cut deep into the hill; steep: one in 2.1 across the whole of it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 160. Frostmarch Hold

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | Midwife Qiao, who is also the doctor. Coat-Maker Cen makes a robe, a cushion and a hide coat. Three rooms over the soup, with a guest book. Quartermaster Fu lends a shovel and a rope, and sends them out with poles (route). Packing a bag for the pass (pack). For a friend of Coat-Maker Cen: the coat by the gate is changed by night, and must not be seen to be (coat). She takes gifts now |
| Code | doctor, order, rooms, borrow, solve, order of marks, bond, gift |
| Content | 3 activities, 1 makers to order, 1 lenders, 1 inns, 3 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 161. Pinewatch

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | What a tree says: eight to judge; it teaches a topic (knock). Who comes to the salt at dusk, seen by whoever sits still for it (tracks). The tree that nobody knocks on (nobody), afterwards a place to sit. A board of paths, with a warning in winter. Forester Shan and the grove that walks, for those who have seen it |
| Code | judge, marks, choose, season, topic |
| Content | 2 activities, 1 things to know, 1 eyes to train, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 162. Coldforge

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | A cold bench for the craft of stone at Jade Cutter Ouyang’s, not a teacher: he sends them to Mrs Yan. He makes parts, a pendant and a lantern from their own jade. A file, hit in the frost in time (quench). An anvil in the yard, for forging. Mrs Ouyang behind the wall, and the room upstairs |
| Code | craft, order, bench, marks in time, changed |
| Content | 1 activities, 1 makers to order, 1 new people, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 163. Warmwater

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Seven pools from the lowest to the source, five degrees of heat, by the body. A medicine pool with their own herbs. A corner pool kept free for friends of Bath Father Bo, and his bath book. A warm bench to rest on |
| Code | pool, bond, gift, seat, changed |
| Content | 1 baths, 3 new things, 2 lasting changes |
| Models | needs towelRail: a wooden rail with four hooks and one towel |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 164. Snowmelt

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | A strip of their own on the third step. The forty-first day: what has to come first (forty). The calendar on a door, before and after. Terrace Mother Tian in spring, autumn and winter |
| Code | grow, marks, solve, season |
| Content | 1 activities, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 165. The longest night

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Beds on one floor, somebody who had meant to go on, candles and a pile of wood, and the wedding told of the next year. The dumplings were there already. All in one room: beds from wall to wall, and somebody who cannot go on (threeBlanketHouse.pallets, stranded). Lamps and a high stack of wood on that night only |
| Code | spots/more/frostpeak.ts, event, seen, hidden, changed |
| Content | - |
| Models | none missing |
| Layout | Tables pushed back on that night |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 166. The bet on the thaw

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A bet for soup, by what one can read off the ice (lowthaw.reading). A prediction measured by how well they can read ice, with two choices on the day (lowthaw.soup). The stake is a bowl of soup. Nobody wins or loses money |
| Code | spots/more/frostpeak.ts, event, contest, judge |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 167. The pool is scrubbed

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | The pool stands empty that day, and the first water can be bathed in (five, fresh). The first brew of the medicine pool, in its order (herbs). Baskets of herbs stay by the pool. The scrubbing was there already. The water coming back in, to be watched (townWarmwater.newWater). On that day only, a pool of first water with its own herbs. The emptied pool, shown on that day |
| Code | spots/more/frostpeakSect.ts, people, tasks: solve, leaves, event, pool, hidden, changed |
| Content | - |
| Models | needs emptyBasin: the lowest pool without water, pink stone, a painted fish and a plug |
| Layout | herbSeller and herbBaskets by the pool |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The letting out of the water is not played: that morning it is gone already. The water going down and rising is an animation for Unity |

### 168. Frostpeak rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 11 sentences more beside the first one for each place, told only while they are true: snow and hard days ahead, slopes, seasons and where one may train. 1 of them open a question at the place, 9 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 1 of them is taught in the land’s second layer; it is told once that has shipped |

## Cloudpiercer peaks

### 169. Lowcloud Landing

| | |
| --- | --- |
| Existing | 7 people, 3 things, 3 activities |
| Improvements | The lift is a ride: Stillrain, the Empty Robes and the Cloudfall, each named as above you; the stair that goes down from Nascent Soul on; six things that happen among the passengers. A bell at the foot of the lift, at the height of a hand and of a child’s, so that it can be called without finding Gao. How a load hangs: ten loads, each to be told by the way it sits on the rope, three ranks; it teaches what Undercliff uses, and is open from the first day. Gao says what is above and what is below |
| Code | ride, judge, topic, knows |
| Content | 1 things to know, 1 eyes to train, 1 rides, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 10 m under a house, so it is cut deep into the hill; steep: the ground falls 9 m under the hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The basket is not drawn going up: a ride is a page and an arrival |

### 170. Stillrain Monastery

| | |
| --- | --- |
| Existing | 5 people, 4 things, 4 activities |
| Improvements | The land’s one full library: the rain by the day, nine clouds from behind, and a bucket with quarrels in the margin that has to be mended. Meditation at the rail in four depths; the third needs what the cloud book teaches, the fourth the upper cell. Snow swept into the cistern, only while it really snows; and something on a long string that is let down into a storm, once, with one of three things on it (bang). The head of the lift, and a soup basket to the Star Needle by night. A line that ends a joke begun in Kunlun’s library on the rope |
| Code | library, dwell, ride, marks, knows, hidden, choose, changed |
| Content | 2 activities, 1 libraries, 3 books, 1 things to know, 1 grounds to sit at, 2 rides, 1 new people, 4 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Cloudpiercer has only clear sky and snow, so the rain is always below, as the place has it; nothing waits for rain up here |

### 171. The Qu Silk Court

| | |
| --- | --- |
| Existing | 5 people, 3 things, 3 activities |
| Improvements | Weaving, the new craft: Qu Suyin teaches it once you have sat through her night at the loom; the fifth loom is a bench of your own. Cloud thread to gather, from the fourth to the eighth hour, beside a boy who holds the hooks. Qu Min shows how silk is reeled, and gets her hands back by it; the topic opens a line about the grey bride’s hair. Weaving to order: silk, a sail, a cushion, a robe, the last two for friends. A border chosen by you for your scarf: moon, street or plain. A bolt carried to the tailor in Cloudsaddle |
| Code | craft, raw, solve, topic, order, bond, choose, give |
| Content | 3 activities, 1 makers to order, 1 things to know, 1 new people, 2 new things, 1 lasting changes |
| Models | needs silkReel: a light wheel with nine arms, a skein on it, on a low stand |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Clothing changes nothing about how you look yet: the border is a keepsake on your shelf |

### 172. The Man on the Last Step

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | Sitting one step below him and saying nothing, in four depths up to Soul realm and a high sense. One answer to that, and he gives it without a word about it. A way there: the tea basket from Cloudsaddle, for whoever has climbed the whole stair |
| Code | dwell, ride, sense, course |
| Content | 1 grounds to sit at, 1 rides, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The walking way itself is layout work |

### 173. The Second Cup

| | |
| --- | --- |
| Existing | 6 people, 2 things, 3 activities |
| Improvements | Three rooms, one of them quiet, and a book of eight earlier guests. Four teas, and whom each is for; it practises cooking. Host Hui on the four things to know about the stair; Old Ge on where the porter is today. Minding the stove, so that Hui can go up his third time: he comes back, and it is told. Brother Pu, walked up the little stair one turn a day (steps), and the inn’s hat, which a goat has eaten or has not (goats): each once. The climb against others is kept for its day |
| Code | rooms, guess, records, bench, knows, stop, marks, choose, changed |
| Content | 4 activities, 1 contests, 1 inns, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Nothing here has been seen in Unity |

### 174. The Dew Garden

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | A whole night with Yunniang: dusk, midnight, the bell, dawn, each at its hour; it teaches that dew stays the hour it was caught. That is used by Old Ge for tea, by Infirmarian Sheng for medicine, and by Yunniang for the cup she never drank from. Yunniang’s still: spring water, extract, lotus ink. A bed under the last net |
| Code | marks, topic, order, grow, gift, bond |
| Content | 1 activities, 1 makers to order, 1 things to know |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Dew itself is not an item; it is what the still and the tea are made of |

### 175. Old Cloudsaddle

| | |
| --- | --- |
| Existing | 0 people, 4 things, 3 activities |
| Improvements | Four houses to look into, each with a water jar and its rings. Working out from the rings who left first; it teaches how a cistern goes dry, and that saves Saddlefields later. Half a recipe, which Kitchen Sister Lao knows. The room behind the sixteenth door, and one of the nine children, grown old, for whoever settled the door by the sum |
| Code | marks, solve, topic, keepsake, hidden, comes |
| Content | 1 activities, 1 things to know, 1 new people, 4 new things, 1 lasting changes |
| Models | needs doorNoNails: one of the sealed doors, standing open, the nail holes empty |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The insides are not built |

### 176. The Needle Roost

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | The lookout, who gets used to you in five steps, down to falling asleep on your watch. A second crane that was shot once: she lets near only whoever has learned to listen in Frostpeak. Moss, grass and down laid out for the old nest. Flying the ring of six needles behind the young ones, against the glass |
| Code | care, knows, marks, course |
| Content | 2 activities, 2 kept animals, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Flying is what the player can do already; a ride on a crane is not offered, they are nobody’s mounts |

### 177. The Apes' Winery

| | |
| --- | --- |
| Existing | 0 people, 4 things, 3 activities |
| Improvements | The land’s ladder: four apes on a log over the first vat, each to be read differently. Which basket has an ape in it. The vat keeper as an animal that gets to know you; from the second step on he takes jars into the ninth vat, moonshadow wine among them. A cool ledge for your own jars, a plum tree that is yours to pick from the low branches of |
| Code | spar, guess, care, order, leave, raw |
| Content | 1 activities, 1 ladders of opponents, 1 makers to order, 1 kept animals, 1 new things, 1 lasting changes |
| Models | needs stoneCupLarge: a cup hollowed out of a stone, purple inside |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Nothing here has been seen in Unity |

### 178. The Leopard's Three Doors

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | Telling how old a sign is: ten signs, three ranks; the second shows you her own lookout. Crossing the field unseen, by marks. Which way the sheep should go past her; Seaward tells you how it turned out, and its cart takes the road afterwards. The den itself is found by the first layer’s three doors, a different one each time |
| Code | judge, course, choose, changed |
| Content | 2 activities, 1 eyes to train, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Fighting stays where it is, the hunt for snow leopards at the Cloud-Sea Ledges: this one is not to be killed |

### 179. The Nine Gaps

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | A boy from Pinegate, talked to and walked as far as the sixth flag, once (sixth). From Nascent Soul on, where a tenth flag ought to stand (long). All nine in one line, in four steps (line); six of them teach how the wind turns. A board of your own bests, and every eighteenth day a contest over the six |
| Code | course, topic, records, contest, choose, realm, changed |
| Content | 3 activities, 1 things to know, 1 contests, 2 lasting changes |
| Models | needs ribbonBlue: a blue ribbon on a flag pole, moving |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 180. The Star Needle

| | |
| --- | --- |
| Existing | 1 people, 3 things, 2 activities |
| Improvements | A sighting ring, with a bench for divination. The seven a pilot steers by and the one that only looks like them; the topic is used on the roof and at Starsilver. The roof in four depths. Sixty years of her charts laid side by side: what the missing star did to two people who drew it. The soup basket, up from Stillrain and back |
| Code | bench, solve, topic, dwell, hidden, sense, ride |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 rides, 3 new things |
| Models | none missing |
| Layout | flagged, reached by flight (steep: the ground falls 13 m under a house, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | There is no way on foot, on purpose: basket or flight |

### 181. The Cloudfall

| | |
| --- | --- |
| Existing | 3 people, 2 things, 2 activities |
| Improvements | Sitting where the cloud goes over, in four depths; the third needs what Frostpeak’s falling water teaches, the fourth Stillrain’s cloud book. Sheets of dried cloud to take off the rock before the sun, every third day. Whose voice it is that says to shut the gate: an investigation as far as Seaward, and it gets shut |
| Code | dwell, knows, marks, choose, changed |
| Content | 2 activities, 1 grounds to sit at, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 182. The Field of Empty Robes

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | Four robes that can be looked at closely, each with its hem, its mending and its trade. Matching them to four names out of Cloudsaddle’s guest book; they get their names on the poles, and somebody comes for one. What a hem says, a topic that Kitchen Sister Lao’s apron answers to |
| Code | solve, topic, changed, comes, gift |
| Content | 1 activities, 1 things to know, 1 new people, 4 new things, 1 lasting changes |
| Models | needs poleSlips: four paper slips tied to robe poles |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 183. The Stair That Goes Down

| | |
| --- | --- |
| Existing | 0 people, 5 things, 3 activities |
| Improvements | Pebbles laid under the bad steps and changed overnight by somebody who is not seen (bad), over two days. The ninth step, which the tablet warns of. The landing in three depths. Nobody is told who sweeps, or what is behind the door |
| Code | dwell, marks, choose, changed |
| Content | 1 activities, 1 grounds to sit at, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by realm |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 184. The Porter With the Stove

| | |
| --- | --- |
| Existing | 1 people, 0 things, 2 activities |
| Improvements | He moves on every second day between four places, and people there know it. Hot food to buy, and his stove to cook on. A live coal carried to somebody in the snow, only while it snows |
| Code | roam, goods, bench, gift, marks, stop |
| Content | 1 activities, 1 moving places |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | He stands at his stops and is not seen walking between them |

### 185. Undercliff

| | |
| --- | --- |
| Existing | 9 people, 2 things, 4 activities |
| Improvements | The small rope to the Peaks as a ride: the Nine Gaps, Pinegate, and the old town once its line is spliced. What a rope will tell you: ten lengths, three ranks. Nan Ying lends a hook and gloves; the hook opens a sill in the Sunken Stream. A crate for Ramstone, over the border |
| Code | ride, judge, borrow, order |
| Content | 3 activities, 1 eyes to train, 1 lenders, 1 rides, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A ride may not leave its land, so the great rope to Ramstone is told and not ridden. What is inside the 26 houses is the room helpers’ work |

### 186. The Sunken Stream

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | Fishing the dark water. Seven chains up a chimney, by marks. One word, and wait: how wide a dark room is; Starsilver uses it. A room with air behind the water, and what somebody left there. A sill above the last chain for whoever has borrowed the hook: it looks out in Pinegate |
| Code | bench, course, solve, topic, hidden, lent, knows |
| Content | 3 activities, 1 things to know, 3 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Swimming under the sill is told, not swum |

### 187. Cloudsaddle

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | The Long Stair as far as you get, in four steps. Three rooms and a book, foot basins, and a short shelf with the stair’s bills and volume forty-one. The Well Into the Sky looked into with a pebble, a word and a bucket; it is not explained. A post that points up, level and down; the tea basket up to the man; a cart along the level |
| Code | course, rooms, pool, library, marks, choose, ride |
| Content | 2 activities, 1 libraries, 2 books, 2 rides, 1 inns, 1 baths, 5 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 188. Pinegate

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The long saw by marks, as far as it goes without singing. Sawing to order: planks, parts, a staff, a table, a shelf. Timber to buy, and a yard to supply, which gives you a peg. Resin from the gate of pines |
| Code | course, order, supply, goods, bench, raw |
| Content | 1 activities, 1 makers to order, 1 houses to supply, 1 new things, 1 lasting changes |
| Models | needs wallPegs: a short board with pegs, one of them new |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 189. Saddlefields

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | A strip on the top terrace. The great jar that is going dry: found by what the old town taught, stopped with resin, and then the village has water to spare for the first time. You say where it goes, and it stays so. Dew lifted in cloths before the sun is there already (first layer). The uncle who went to look at the stair: a jar put down for him, from Nascent Soul on and for whoever knows the broom there (uncle). Nobody says who drank it |
| Code | grow, marks, give, choose, changed, realm, did |
| Content | 2 activities, 5 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 190. Starsilver Rest

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | A place at the face. What the wall says when you knock: practises mining, and needs what the Sunken Stream teaches. What becomes of the prop called Table, over two days, with the miners’ answer to it (seam). Starsilver drawn into thread, and a flag for friends. Felt shoes and a lidded lamp to borrow; the lamp shows what is written on the wall |
| Code | bench, guess, order, borrow, lent, choose |
| Content | 2 activities, 1 makers to order, 1 lenders, 1 new things |
| Models | needs A spot for hookWall |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 191. Seaward

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Old Yonder’s tube: what is on the line today. Eleven pegs beside the stair, and who is sitting above them; it leads to the find the land has already, without giving it. Sen Ruo, who drives people backwards to the Cloudfall, Cloudsaddle and the three doors |
| Code | guess, marks, choose, ride, comes |
| Content | 2 activities, 1 rides, 2 new people, 1 new things, 1 lasting changes |
| Models | needs spyglassPost: a brass tube on a post with two pegs |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 192. The day for climbing

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A climb with ways to choose, and one’s own best (secondCup.climbingDay). On the day, a contest over the little stair: three choices, five others, a cup at the bench and one at the turn. The best climb of the day kept on the board; the goats’ side is no longer a race |
| Code | spots/more/cloudpiercer.ts, contest, records, event |
| Content | - |
| Models | none missing |
| Layout | As 173 |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The day itself is src/steam/living/drafts, another helper’s |

### 193. Guests for the storm

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A side of the rail for the guests, shoes in pairs, a roofer from Saltgrass, and the storm to sit through. Mats and a glass screen put out for guests, and a roofer among them, on the day only. Counting how far down each bang is. The ground at the rail, whose second depth needs a storm sat through |
| Code | spots/more/cloudpiercer.ts, event, guess, dwell, hidden |
| Content | - |
| Models | none missing |
| Layout | mats along the rail |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The storm is below the monastery on its day whatever the sky says, since the land’s weather has none. Somebody has to draw it there |

### 194. The great rope is looked over

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | The rope stands still, its pieces are looked over one by one, and what was found is mended. Six lengths of the great rope, one after another, each with something to be noticed. The old town’s line spliced and hung: the ride there opens by it, a pylon stands, and the schoolboy counts more baskets |
| Code | spots/more/cloudpiercer.ts, marks, solve, ride, changed, event |
| Content | - |
| Models | none missing |
| Layout | wheelEnd, windPart, oldSplice, beeLength, flatPart, basketEnd along the rope let down in the yard; stone, basket, oldTown |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The rides do not stop while the rope is being looked at |

### 195. Cloudpiercer rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 11 sentences more beside the first one for each place, told only while they are true: whether a place lies above or below, when the lifts stand still, and ways round. 1 of them open a question at the place, 10 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 1 of them is taught in the land’s second layer; it is told once that has shipped |

## Myriad venom jungle

### 196. Rustwater

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | A course over the tops of the nine poles, best kept (rustwater.tops). A dry way to learn what the lake is: three glasses let down, left for a night, and read the next day from the bottom up (rustwater.glass), which teaches rustwater.red. A board on the bank that says plainly, before anybody wades: two points of karma, for good. The lent wading staff is noticed here |
| Code | course, knows, lent, next day |
| Content | 2 activities, 1 things to know, 1 new things |
| Models | needs nine pole tops one can stand on; a tall sample glass on a string |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The wade task’s own page is in tasks/lands, not mine: it should say the cost in the same words as the board |

### 197. The Envoy's Tomb

| | |
| --- | --- |
| Existing | 0 people, 4 things, 2 activities |
| Improvements | The four rooms nobody had opened: cloakroom, road room, his bed, and the room for the answer. The nine drafts read by their paper and not their words, set along the road (envoysTomb.nine). A place to understand, in the chair by the door (envoysTomb.chair) |
| Code | marks, solve, dwell, hidden |
| Content | 1 activities, 1 grounds to sit at, 4 new things |
| Models | needs a sand table with pins; a stone bed with a lid, boots |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | What the message says stays untold, on purpose |

### 198. The Haft

| | |
| --- | --- |
| Existing | 2 people, 2 things, 3 activities |
| Improvements | How it came apart, read off the bands, then put in order (haft.bands), which teaches haft.failed; Lao Yan at Verdigris Cut answers to it. Somebody has bought half a kettle as a piece of the star: weigh it, salt it, turn it over, and choose what he is told; the sand and what the children sell change with it (haft.kettle). What is left of the throw, in four depths (haft.throw) |
| Code | marks, solve, dwell, knows, choose |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 new things |
| Models | needs bright metal flakes on the sand |
| Layout | flagged, reached by path (steep: the ground falls 16 m under the haft, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Making it impressive to look at is work in Unity |

### 199. Thornfold

| | |
| --- | --- |
| Existing | 3 people, 2 things, 4 activities |
| Improvements | The third kid is kept and cared for, and grows (thornfold.kid). Cheeses turned, and the ripe one found, every day another way (thornfold.turn). A hole tied back with blue wool, followed to where it leads, and what the hedge-keeper is told; a small gate or none, and Miao Shu speaks of it (thornfold.gap). Buying a goat for the fold against three others, every ninth day, by three decisions at the rail (thornfold.rail). What the fold needs brought, and presents for Old Mother Ke and Miao Shu that open talk of the family |
| Code | care, guess, supply, gift, bond, contest, choose, changed |
| Content | 3 activities, 1 kept animals, 2 contests, 1 houses to supply, 2 new things, 1 lasting changes |
| Models | needs a goat kid at three sizes; a rail with goats tied to it; a very small gate in a thorn hedge, as high as a child (gardenGateSmall) |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The goat bought at the rail belongs to the fold: there is no item and no owner’s beast to take home |

### 200. Windmane Flats

| | |
| --- | --- |
| Existing | 0 people, 2 things, 2 activities |
| Improvements | The herd moves among four places, and the tracks say where it is (windmaneFlats.herd). Reading tracks (windmaneFlats.prints). The grey mare’s trust in five steps (windmaneFlats.mare). A ride round the flats without a saddle, on time (windmaneFlats.round) |
| Code | roams, judge, care, course |
| Content | 1 activities, 1 kept animals, 1 eyes to train, 1 moving places, 1 new things |
| Models | needs a herd of horses that moves |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | She stays wild: she is not caught, bought or taken away |

### 201. The Ninth Jar House

| | |
| --- | --- |
| Existing | 4 people, 3 things, 4 activities |
| Improvements | The land’s one full library, on two floors, with five books of its own that disagree, and the game’s shelves on the wild and on crafts. How does the toad know that it is noon? Three days, one thing changed on each, and one sentence on a slate that hangs there from then on (ninthJarHouse.noon). What a refusal means, learned by study, answered at the Trade Yard and in the Jar Halls |
| Code | library, studied, knows, next day, choose |
| Content | 1 activities, 1 libraries, 5 books, 1 things to know, 2 new things |
| Models | needs a jar with glass in its side; a wide toad jar |
| Layout | flagged, reached by path (steep: the ground falls 5 m under the hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 202. Ropewater

| | |
| --- | --- |
| Existing | 5 people, 2 things, 4 activities |
| Improvements | The rope ferry carries to the palace bank and to the red lake. Six nets of charcoal carried to Verdigris Cut, paid as an order (ropewater.cargo). Laying a rope oneself, walking backwards and keeping three strands tight, best kept (ropewater.back); from the last tier it hangs on her hook. Auntie Sui makes rope, nets and sails to order |
| Code | ride, order, course |
| Content | 3 activities, 1 makers to order, 1 rides, 1 new things, 3 lasting changes |
| Models | needs a net of charcoal to carry |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 203. Old Hundred Poisons' hut

| | |
| --- | --- |
| Existing | 1 people, 3 things, 2 activities |
| Improvements | How old Hundred sorts a poison (topic antidotes), watched and then used (oldHundredPoisonsHut.sort). A row of nine cups, one sip each, that can be broken off at any time (oldHundredPoisonsHut.row). A seed that everything leans towards, carried out to the one place where nothing turns round (oldHundredPoisonsHut.seed). His stove for alchemy, once the seed is back |
| Code | solve, course, bench, gift, knows |
| Content | 3 activities, 1 things to know |
| Models | needs nine cups in a row |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | All poisons and cures are invented. There is no resistance number: what one gets is the course’s own ranks and one gift to the body |

### 204. The Strangler Court

| | |
| --- | --- |
| Existing | 0 people, 4 things, 3 activities |
| Improvements | Five more halls with a purpose: gate tower, outer court, kitchens, music hall, the uncle’s hall. Three books in the record room, one with two leaves to be mended. How the last king left, from what each left behind (stranglerCourt.last), which answers a door at the uncle’s tomb |
| Code | marks, solve, library, knows |
| Content | 1 activities, 1 libraries, 3 books, 1 things to know, 5 new things |
| Models | needs a banked hearth; a wall of six blind doors |
| Layout | flagged, reached by path (steep: the ground falls 13 m under a fallen hall, so it is cut deep into the hill; steep: the ground falls 11 m under the hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 205. The Green Eye

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | Down by the roots alone, on time (greenEye.roots). Under the wall on one breath, a hook found for the angler, and where the water goes (greenEye.under), which the falls at the Green Ear answer to. The pond changes with the seasons. Fishing from his ledge |
| Code | course, within, keep, bench, season |
| Content | 2 activities, 1 things to know, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Without the pond in the ground greenEye.under has nowhere to happen |

### 206. The Last Dry Bed

| | |
| --- | --- |
| Existing | 5 people, 1 things, 3 activities |
| Improvements | Four rooms and a guest book. Coat, staff and glasses lent from the hooks; each is noticed at another place of the land. Who has the sixth room, told by what they left on the stairs (lastDryBed.sixth). The quiet guest comes back, and has paid. He Zhong waxes things to order; a dry room behind the scales |
| Code | rooms, borrow, guess, order, comes |
| Content | 1 activities, 1 makers to order, 1 lenders, 1 inns, 1 new people, 1 new things |
| Models | needs a row of hooks with a coat, a staff and glasses |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The lent coat keeps nobody dry in the weather: it changes what is said |

### 207. The Loom Trees

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | Seven boughs over the great spider’s head (loomTrees.high). Which way a moth will take past the web, at dusk (loomTrees.dusk). Fan Que weaves silk to order. Mo Qiniang answers to how they reel at the Qu court |
| Code | course, guess, order, knows |
| Content | 2 activities, 1 makers to order, 1 new things |
| Models | needs white moths that fly at dusk |
| Layout | flagged, reached by path (steep: the ground falls 12 m under the loom tree a, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 208. The Leech Doctors of Tanglehouse

| | |
| --- | --- |
| Existing | 4 people, 2 things, 4 activities |
| Improvements | The morning round: what is the matter with whom (leechDoctors….ail), whose first rank is the recipe for a plain antidote. Medicines to order, and a table to work at. Three baths, one of them the family’s. The man in the fourth bed, and one line to his wife (letter) |
| Code | judge, order, bench, pool, choose |
| Content | 1 activities, 1 makers to order, 1 eyes to train, 1 baths, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The sicknesses and their cures are invented |

### 209. The Green Ear

| | |
| --- | --- |
| Existing | 0 people, 4 things, 3 activities |
| Improvements | A ledge behind all nine falls, in mist (greenEar.nine). The patriarch’s book on patience, read and studied; the Ninth Jar House and the Hundred Drips answer to it. The last jar’s lid, which depends on what one did with the jar. What was learned at the Green Eye and at the falling water in Frostpeak shows here |
| Code | course, library, studied, knows, chose |
| Content | 1 activities, 1 libraries, 1 books, 1 things to know, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 210. Verdigris Cut

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Along the blue line with the point of the pick, best kept (verdigrisCut.line); from the last tier Dun Yishi gives up his own place and tells about the violet. The washing trough: water, rake, water (verdigrisCut.wash). Lao Yan smelts what one brings. A place at the seam and an hour at the anvil. A bench from which the mended bell is heard |
| Code | after, order, bench, course |
| Content | 2 activities, 1 makers to order, 1 new things |
| Models | needs a washing trough with a gate board |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The bell’s own sound |

### 211. The Temple of the Kind Serpent

| | |
| --- | --- |
| Existing | 3 people, 3 things, 3 activities |
| Improvements | Eleven snakes on a wall: which of them has become polite (snakes), whose first rank teaches the topic serpents. The line between the waters, in four depths (line). Offerings for the kitchen and the bowl (kitchen). The cat that is not there (cat). What the abbot teaches, and what he says to the moon |
| Code | judge, dwell, supply, care, knows |
| Content | 1 things to know, 1 kept animals, 1 grounds to sit at, 1 eyes to train, 1 houses to supply, 2 new things |
| Models | needs eleven snakes on a wall; a grey cat |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 212. The Still Wood

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | Along the inside of the posts: ripples, smooth dust, petals, all of it to be seen and not heard (stillWood.edge). The other seven warnings read out, each of them of use. A paler way across the ground for whoever has the sense for it. A cord along the posts once one can do it |
| Code | course, sense, changed |
| Content | 1 activities, 2 new things, 1 lasting changes |
| Models | needs dust that lies rippled or smooth |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The marks want a sign to be seen at each step, not only a sound |

### 213. High Loosetop

| | |
| --- | --- |
| Existing | 5 people, 2 things, 3 activities |
| Improvements | All eleven bridges on time (highLoosetop.eleven). A splice, in the right order (highLoosetop.splice). What the new vine is used for: a second basket, a gutter, or a rail; each stays to be seen (highLoosetop.council). Things made from the honey |
| Code | course, solve, choose, changed, order |
| Content | 4 activities, 1 makers to order, 2 new things, 5 lasting changes |
| Models | needs a rain gutter in the trees |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 214. The Salt-Frog Farm

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | The big frog is kept (saltFrogFarm.big). Seven frogs fetched back, walking (saltFrogFarm.lids). A frog washed for its salt (saltFrogFarm.wash). Widow Xian cooks to order, and trades for rice, wood and worms. Whoever knows what lives in the snow can tell Xian Er, who has never seen any (younger) |
| Code | care, course, after, order, supply, knows |
| Content | 2 activities, 1 makers to order, 1 kept animals, 1 houses to supply, 1 new things |
| Models | needs a salt frog; a washing tub with a stool |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | There is no item for frog salt: it is paid in stones |

### 215. The Hundred Drips

| | |
| --- | --- |
| Existing | 2 people, 2 things, 3 activities |
| Improvements | Six seats, from the ninetieth to the first, each asking for more (hundredDrips.seats). Ten breaths between the drops, by eye, ear or touch (hundredDrips.between). Which drop is out of step, to be seen as rings in the puddle (hundredDrips.rings) |
| Code | dwell, course, guess, knows |
| Content | 2 activities, 1 grounds to sit at, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The rings in the puddle have to be drawn for the choice of seeing to be a real one |

### 216. The Tomb with Its Door Outside

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | Three rooms that change places, solved by where the guards look (tombWith….hands). What the tomb was for, from an onion, a nail and two cups (tombWith….uncle), and a small door behind the beans. A bed in the garden to grow in. The city under the sand and the last king each open one more thing to see |
| Code | solve, choose, grow, hidden, knows |
| Content | 2 activities, 1 things to know, 2 new things |
| Models | needs a guard who can let his arm sink |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The puzzle is told, and played on pages: rooms that really change places are work in Unity |

### 217. The Moth Market

| | |
| --- | --- |
| Existing | 3 people, 1 things, 3 activities |
| Improvements | What is in his hand, by touch and smell (mothMarket.touch). What moths are sold for (topic moths), from three buyers in the dark (mothMarket.cage). The shelf of lost things under the tally tree, and once, on it, a button of one’s own: taken, left or given company, and the shelf stays so (mothMarket.shelf). A stall in spring and another in autumn, with goods of their own |
| Code | judge, solve, guess, comes, season, knows, choose, keep |
| Content | 2 activities, 1 things to know, 1 eyes to train, 2 new people, 2 new things |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The spring and the autumn stall sell what the land’s day market does not: on purpose, that is what a night market is for, and every one of the goods is sold by some market of the world |

### 218. The Walking Medicine Cart

| | |
| --- | --- |
| Existing | 2 people, 1 things, 3 activities |
| Improvements | It goes from Saltvine to the temple to Ropewater, two days at each (walkingMedicineCart.round), and the boy says where it goes next. A seat beside the boy to wherever the cart goes next, and on the way one sees who gets which drawer (walkingMedicineCart.seat). Herbs changed for other herbs, and an empty drawer to be filled. She sees patients |
| Code | roams, order, supply, doctor, ride |
| Content | 1 makers to order, 1 rides, 1 houses to supply, 1 moving places |
| Models | needs the cart with its mule, standing at each of three stops |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Barter is through orders: the engine sets a small price as well |

### 219. The Glowing Rain

| | |
| --- | --- |
| Existing | 0 people, 2 things, 2 activities |
| Improvements | The light with no warmth, in four depths (glowingRain.light). Caps that have let go, gathered in the rain (glowingRain.caps). Along the ridge as fast as the light runs (glowingRain.race). One hears more in the lent coat |
| Code | dwell, sky, course, lent, knows |
| Content | 2 activities, 1 grounds to sit at, 1 new things |
| Models | needs caps that light one after another |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The running light has to be made in Unity to be raced |

### 220. The Trade Yard

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | Niang Wu, who asks the beast first: yes, no, not yet, or a kind lie (beastGate.pairs). A carter and three oxen (beastGate.match). Feed and leashes over the counter, and a ring to train in |
| Code | judge, choose, trade, bench, knows |
| Content | 1 activities, 1 eyes to train, 1 new people, 1 new things |
| Models | needs a round of raked sand with a bench |
| Layout | flagged, reached by path (steep: the ground falls 8 m under the beast mountain gate, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Buying a live beast: there is no such item or owner’s beast in the save |

### 221. The Camp on Stilts

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | Under all twelve huts in the dark (beastCamp.walk). An evening round under the huts for five who each want something else, told by the noise they make (beastCamp.whose). A stove to cook at, things for the pots, a mat to sleep on |
| Code | course, supply, bench, bed |
| Content | 2 activities, 1 houses to supply, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 7 m under the long house, so it is cut deep into the hill; steep: the ground falls 7 m under the hall, so it is cut deep into the hill; steep: the ground falls 18 m under the hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 222. The Kennels

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | The young hound who shares her supper (beastKennels.hound). The hound who will not eat because her brother is not back: three days, a choice of whom to put beside her, and where she sleeps from then on (beastKennels.full). The dough kneaded (beastKennels.knead), and feed mixed to order |
| Code | care, after, order, next day, choose |
| Content | 2 activities, 1 makers to order, 1 kept animals, 2 new things |
| Models | needs a kneading trough; a young hound and an old one |
| Layout | flagged, reached by path (steep: the ground falls 6 m under the barn, so it is cut deep into the hill; steep: the ground falls 10 m under the beast kennels, so it is cut deep into the hill; steep: the ground falls 6 m under the beast kennels, so it is cut deep into the hill; steep: the ground falls 6 m under the beast bird loft, so it is cut deep into the hill; steep: the ground falls 12 m under the yard, so it is cut deep into the hill; steep: the ground falls 8 m under the yard, so it is cut deep into the hill; steep: the ground falls 6 m under the beast aviary, so it is cut deep into the hill; steep: the ground falls 13 m under the pen, so it is cut deep into the hill; steep: the ground falls 8 m under the pen, so it is cut deep into the hill; steep: the ground falls 11 m under the pen, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Treatment is at the infirmary, by the track |

### 223. The Rings and the Track

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | Seven rings and a plank, on time (beastTrack.rings). The shed race, every tenth day (beastTrack.shed). A rail with one’s best runs burnt in. The striped ox gets up by herself for a mule with the colic, and one does the doors for her; she is night nurse from then on (beastTrack.side) |
| Code | course, contest, records |
| Content | 2 activities, 1 contests, 2 new things |
| Models | needs seven hanging rings |
| Layout | flagged, reached by path (steep: the ground falls 6 m under the beast track stand, so it is cut deep into the hill; steep: the ground falls 13 m under the beast infirmary, so it is cut deep into the hill; steep: the ground falls 12 m under the beast trial pen, so it is cut deep into the hill; steep: the ground falls 6 m under the beast taming ring, so it is cut deep into the hill; steep: the ground falls 19 m under the pen, so it is cut deep into the hill; steep: the ground falls 6 m under the pen, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 224. The Jar Halls

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | The late jar, cared for until it wakes, and after (beastJars.late). The evening round: damper, wait, wool (beastJars.round). Yan Mo and Teacher Qiu answer to what was learned elsewhere |
| Code | care, after, knows, bench |
| Content | 1 activities, 1 kept animals, 1 new things |
| Models | needs a jar with a lid that opens |
| Layout | flagged, reached by path (steep: the ground falls 6 m under the hall, so it is cut deep into the hill; steep: the ground falls 18 m under a house, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | What a gu does in a fight is the game’s own business and is left alone |

### 225. The Houses in the Trees

| | |
| --- | --- |
| Existing | 2 people, 1 things, 1 activities |
| Improvements | A house that is still growing, with two rooms, one for the sect. Eight boughs with a sleeping child in a basket (beastTrees.boughs). Things grown to order, and a moss balcony to plant. Ke Yun, her crane, and what stands in the contract |
| Code | rooms, course, order, grow, gift, bond |
| Content | 1 activities, 1 makers to order, 1 inns, 2 new things |
| Models | needs a crane with a contract |
| Layout | flagged, reached by path (steep: the ground falls 9 m under the hall, so it is cut deep into the hill; steep: the ground falls 7 m under a house, so it is cut deep into the hill; steep: the ground falls 15 m under the mother tree, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A house of one’s own here: homes are another system |

### 226. The Head’s Court

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | The land’s one ladder, six lines across the court (beastHead.stones). Something on the wall that the hounds will not go near, for disciples of the second rank (beastHead.errand). A whistle, a glove and a blanket lent, each noticed elsewhere on the Mountain. What he says to a tamer |
| Code | spar, sectRank, borrow, lent, craft |
| Content | 1 activities, 1 ladders of opponents, 1 lenders |
| Models | needs a very old small beast with a ring on its foot |
| Layout | flagged, reached by path (steep: the ground falls 11 m under the beast idol, so it is cut deep into the hill; steep: the ground falls 13 m under the hall, so it is cut deep into the hill; steep: the ground falls 10 m under the hall, so it is cut deep into the hill; steep: the ground falls 12 m under the hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The head himself is not a person one can speak to here |

### 227. The Dragon Perch

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | The big platform, with a bowl of water and four lamps that are lit later. What the first watcher saw (beastPerch.first), topic dragons. Two volumes of the log, one with a page to be opened. The top beam, to realm 13 (beastPerch.beam) |
| Code | marks, choose, library, dwell, knows |
| Content | 1 activities, 1 libraries, 2 books, 1 things to know, 1 grounds to sit at, 2 new things |
| Models | needs a platform eighty paces across, with a stone bowl and four lanterns |
| Layout | flagged, reached by path (steep: the ground falls 6 m under the beast perch watch, so it is cut deep into the hill; steep: the ground falls 5 m under the perch b, so it is cut deep into the hill; steep: the ground falls 7 m under the perch a, so it is cut deep into the hill; steep: the ground falls 11 m under the beast dragon nest, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No dragon is met or caught, and it is not said whether one comes |

### 228. Nineleaf Camp

| | |
| --- | --- |
| Existing | 2 people, 1 things, 1 activities |
| Improvements | What the children picked: pot, board, bottle, or back again (townNineleaf.basket). A picking lesson with six children (townNineleaf.pick). Dishes and antidotes to order |
| Code | judge, marks, order, knows |
| Content | 1 activities, 2 makers to order, 1 eyes to train |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 229. Fernwater

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Tutu’s boats, to Ropewater, the nine falls, the temple and Saltvine. Who is down there, read off the top of the water (townFernwater.under). Woken in the night by the bilge snake because the boat is filling, with two minutes to find the hole; his name comes after it (townFernwater.leak), and fishing under the ferns. What the temple says of polite serpents can be told to Tutu, about hers (pole) |
| Code | ride, guess, bench, knows |
| Content | 2 activities, 1 rides, 2 new things |
| Models | needs a water snake in a coil |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 230. Mistpen

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The ninth looked at in the morning, at noon and at night, and what is written under number four hundred and one; the leaf stays in the book (townMistpen.page). The ninth one kept company (townMistpen.guest). The book under the table leg, and his own notes, which teach how to write down a beast that is in no book. What the first watcher on the Dragon Perch wrote is read to Dugu over the fence (pen) |
| Code | care, library, studied, knows, choose, next day, keep |
| Content | 1 activities, 1 libraries, 2 books, 1 things to know, 1 kept animals, 2 new things |
| Models | needs nine clouds of breath in the mist |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | What it is stays unsaid |

### 231. Saltvine

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Water brought to the lowest terrace, and it stays there (townSaltvine.gates). A strip of the third terrace to plant. Grandmother Nong cooks under the vine, and what the terraces do not give. Nong answers to what the sluice keeper knows |
| Code | solve, changed, grow, order, supply, knows |
| Content | 1 activities, 1 makers to order, 1 houses to supply, 1 new people, 1 lasting changes |
| Models | needs the lowest terrace dry, and full |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | There is no crop that lives on salt, and no item for vine salt |

### 232. The counting of the goats

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Guessing at the gate (guess), the gap in the hedge (gap), the count itself (tally), goats at a rail, a deer that was counted once. Counted by families, and what does not come out: a deer, one shut in, one born, one on the roof, one counted twice (thornfold.tally). The guess at the gate on the same day, a small contest (thornfold.guess) |
| Code | spots/more/venomJungle.ts, every, guess, contest, event |
| Content | - |
| Models | needs a herd in five groups, some with something odd in it |
| Layout | The day’s herd round the well |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 233. The night of the bridges

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Lamps in eighteen doors, visits (visit), garlands and lamps along the bridges. Lamps on the bridges and garlands on that night only. Three doors with a lamp, something carried from each to the next, and the lit way home (highLoosetop.visit). Two people say where one may go in |
| Code | spots/more/venomJungle.ts, event, changed, hidden, marks |
| Content | - |
| Models | none missing |
| Layout | Three houses one can go into; Lamps low along every bridge |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 234. The rope is turned

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Tar where it goes over the post, and the ferry quieter from then on (tar, ropeTurned). Three new boards for the landing while the ferry stands still (boards), and they stay. Somebody who has to get over, and waits. Tar and canvas at the four places where it wears, on the same day (ropewater.tar). A new rope to be seen after the turning, the old end round the beans, and Lei Dashou says how she runs |
| Code | spots/more/venomJungle.ts, things, tasks: marks, leaves, every, marks, changed |
| Content | - |
| Models | needs ferryRopeNew has to stand where the old rope does |
| Layout | landingBoards and dryLanding by the bell post, waiting by the shrine; Marks near, middle, far |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The hauling with the whole village is the first layer’s task ropewater.newRope |

### 235. Myriad Venom Jungle rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 10 sentences more beside the first one for each place, told only while they are true: healers, mist and rain that are coming, what grows then, and safe ways. 2 of them open a question at the place, 6 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 2 of them is taught in the land’s second layer; they are told once that has shipped |

## Blackwind marsh

### 236. Nine Shade Lotus Water

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | Telling the shades apart by what they did to a basin of water: ten lots, five answers, three ranks (basins); the second rank teaches “What the nine shades do”. The thick beds inside the stakes from realm 2: read which bed is asleep today, cut under water, carry it out (thick, again and again). The pale ninth shade, once, from realm 4 and the second rank (pale). Shuang Er has something else to say of the beds in each season, once you have picked for her. In winter the seed heads stand over the ice: three rows, by punt, for whoever has picked there before (heads, seeds) |
| Code | judge, topic, task |
| Content | 3 activities, 1 things to know, 1 eyes to train, 3 new things |
| Models | needs lotusBasins: three wide bowls on a plank, one flower in each, a stone on the rim; paleLotusBed: seven very pale lotus flowers, or a pale tint of shadeLotus9 |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The beds themselves are the same in every season: only the talk, the seed heads and a different bed each day change |

### 237. The Basking Banks

| | |
| --- | --- |
| Existing | 0 people, 4 things, 2 activities |
| Improvements | Reading prints in the mud: ten lots, five answers (prints). Creeping up on the sleeping king, forty paces to four; how near counts, and being seen ends it without a loss; the nearest teaches about beasts, and gives no karma (nearer). The trail of Old Sunken-Eye by night, only for whoever can read prints (oldEye, three endings) |
| Code | judge, course, task |
| Content | 2 activities, 1 eyes to train, 2 new things |
| Models | needs mudPrints: a flat patch of mud with several trails across it |
| Layout | flagged, reached by path (all water here: an islet of 24 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Crocodiles that really walk, turn over and hunt by their own hours are the client’s: needs an animal with a path and a sleeping pose |

### 238. Three Chimneys

| | |
| --- | --- |
| Existing | 1 people, 3 things, 3 activities |
| Improvements | The seventh house: a wiped sill, a rope, a ladder, and a hatch that opens to a knock, a name and patience (hatch). Widow Jia lives in its attic: talk, a gift, a bowl of soup carried over the roofs (soup). A closed space under the school roof with nine doorposts of children’s heights; three endings, one goes on in Rushlight (posts). A fourth smoke, or a lamp in a window, by what was chosen (changed) |
| Code | task, gift, bond, changed |
| Content | 3 activities, 1 new people, 2 new things, 2 lasting changes |
| Models | needs doorpostsNine: nine old doorposts leaning together under sacking, marks up each; atticRoofHatch: a hatch with a handle under a drowned ridge, or an opening in drownedAttic |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The insides of the other drowned houses are seen from the sill only |

### 239. Stubborn Hollow

| | |
| --- | --- |
| Existing | 5 people, 2 things, 5 activities |
| Improvements | Each of the eight empty houses told apart (row). Putting one of them right over two days, and choosing which it is; the room, the seat and the talk differ by the choice (house). A bed in it for one stone, a book of who left and who came, and a bed of earth behind it (bed, behind). Lin Shuwen, who has moved into the house next door because of the smoke, and what one new neighbour needs in the first week (lin) |
| Code | rooms, task, grow, changed |
| Content | 2 activities, 1 inns, 1 new people, 3 new things, 5 lasting changes |
| Models | needs houseMended: one house of the row with a new reed roof and an open door, next to its empty state |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The house is not theirs in the save as the one in Whistling Canes is: the system knows one house. It is a bed, a seat, a plot and a name |

### 240. The Novices' Stilts

| | |
| --- | --- |
| Existing | 5 people, 3 things, 4 activities |
| Improvements | Who has the bell rope this morning, told by signs, and then round the stilts to get them all up (bell; it was a race against time). A lesson that is not in the course (lesson). A second stove to cook at (bench). Sister the hatchling as a kept animal (sister). The walled-up fourth cell and what is kept in it, three endings (fourth) |
| Code | care, course, task, bench, bond |
| Content | 3 activities, 1 kept animals, 1 new things |
| Models | needs rainBarrelOpen: a rain barrel with a board and a stone on it (waterBarrel would do) |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No bed of their own here: the first writing gives the bunk away, and it stays so |

### 241. The Blood Pool

| | |
| --- | --- |
| Existing | 2 people, 4 things, 2 activities |
| Improvements | What it costs in karma is said by Kang Shi before anything, again in the task and again on the button (price, seventh). The seventh step from realm 3, after the first five: down, or back; both are kept (seventh). A bench by the honest iron spring with four depths, free of any cost (spring). What the pool is stays unsaid: it has the colour of the spring, no smell, and nobody will say. Turning back at the seventh step gives an insight and no karma; going down still weighs on it (seventh) |
| Code | dwell, task |
| Content | 1 activities, 1 grounds to sit at, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (all water here: an islet of 83 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Opening further by the player’s rank in the Palace belongs to the Crimson Pool (259); this one is by realm and deeds |

### 242. Blood Moon Outpost

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | Going round behind the patrol’s fifth man, by time (round). Quartermaster Bo, who does not see you: talk of guards, rounds and supplies. A girl in a salt sack, out of the supply boat; three ways to fill the sack (sacks). Facing Captain Shi without a fight: bluff, sit, or the tooth (word); lines change after each; none of the three gives karma any more. Guards who see: the first and the fifth man of the patrol at the stakes from 19 to 5, and one at the landing of the sacks from 5 to 10 |
| Code | course, task |
| Content | 3 activities, 4 new people |
| Models | needs supplyBoatSacks: a flat boat with twelve sacks, one standing (ferryBoat and goodsCartSacks would do) |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A patrol that walks is the client’s: the guards stand. Fighting through stays the Outpost’s own dungeon, as it was |

### 243. The Eel Lantern Market

| | |
| --- | --- |
| Existing | 5 people, 2 things, 3 activities |
| Improvements | The market stands three days each at four places (round). The newswoman tells where it goes next, and Landlord Ke and Big He hint at it. Following green lamps in by night, which teaches “The channels of the marsh by night” (lamps). Two more boats that sell: Old Mother Gang and Eel Soup Yan, and an errand round four boats (across; it was a race against time). The boats of Eelgrass and the rope ferry go there for whoever knows the channels |
| Code | roam, topic, task, course, trade, knows, lent, stop |
| Content | 2 activities, 1 things to know, 1 moving places, 2 new people |
| Models | needs eelMarketBoatShop: a narrow boat with goods hung on a line; eelMarketBoatSoup: a boat the size of a door with a fire at one end |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The market comes one night in four as before, and moves every three days: both hold |

### 244. Tomb of the Ninth Serpent

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | Five rooms sat through in order; each asks for something learned elsewhere: silence from the Loom House, calm from the pythons (five). The seven pythons on the stairs: greet them by size, then ask properly (steps). The last room teaches “How to say no”, which Clerk Mei Men at the Palace has an answer to. A cast skin that says more to whoever learned about serpents in the Venom Jungle (skin). The boat with no oars waits at the bank for whoever came with it (waits) |
| Code | dwell, topic, task, knows |
| Content | 1 activities, 1 things to know, 1 grounds to sit at, 1 rides, 2 new things |
| Models | needs serpentSkinLong: a cast skin as long as a boat, laid down some stairs |
| Layout | flagged, reached by knowledge (all water here: an islet of 45 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The pythons as living animals on the stairs are the client’s |

### 245. The Bog-iron Diggings

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | Sorting ore from a heap: ten lots, four answers (ore). A night with the bloomery and the lump broken out next day, which teaches “Iron out of a bog” (bloom). A short drift propped in pairs, and its last pair for whoever learned props from the sappers (drift, lintel). Tie Sanniang forges to order, and a second anvil to work at (forge, bench). The iron goes on to Cinnabar Ford: its factor buys sorted ore and learns that it grows back |
| Code | order, judge, topic, task, gift, bench, knows, bond, changed |
| Content | 3 activities, 1 makers to order, 1 things to know, 1 eyes to train, 4 new things, 1 lasting changes |
| Models | needs bogDriftMouth: a low propped opening in a peat bank, four pairs of props, a lamp and a stool; two states, begun and finished; bloomeryClay: a clay chimney as high as a man (smelter would do) |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 246. The Dry Boot

| | |
| --- | --- |
| Existing | 7 people, 3 things, 3 activities |
| Improvements | Three rooms, the best one quiet enough to cultivate in, and a guest book (rooms). The drying stove and whose black coat it is (coats). Things lent from the pegs of those who are out: an oilskin, a green-paned lamp, a notched stick; the lamp and the stick are noticed elsewhere (pegs). A bundle left for a year and a day, three endings (bundle). A hint of the eel market in the ditch, when it is there |
| Code | borrow, rooms, task, stop |
| Content | 2 activities, 1 lenders, 1 inns, 2 new things |
| Models | needs dryingStoveGreat: a broad stove with nine lines and a boot rail over it |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 247. Clearwater Eye

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | Telling what is on the water, on the bottom and in the other sky: seven lots (sky). Nine seats round a sky, four depths by spiritual sense, a deed and realm (still). The ninth stone, three endings (ninth), and a tenth on the bottom for whoever sat deep enough (under). The stone cup can be filled here. The boat with no oars waits at the islet for whoever came with it (waits) |
| Code | dwell, judge, task, water, lent |
| Content | 1 activities, 1 grounds to sit at, 1 eyes to train, 1 rides, 2 new things |
| Models | needs tenthStone: a flat stone, worn in the middle, seen through clear water |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The water is rare to come by only for whoever has the cup; the flask of the first writing stays the one of its kind |

### 248. The Poison Eater's Raft

| | |
| --- | --- |
| Existing | 1 people, 2 things, 4 activities |
| Improvements | Mei Kushen brews to order: antidote, extract, two dearer ones, the last for a friend (pots). A bed of earth of one’s own on the raft (bed). A stove to brew at (stove). A poisoned boy, treated while she sits on her hands (guest). She learns from what the player knows of the lotus water and of the jungle’s antidotes, and likes a present |
| Code | order, task, gift, grow, bench, knows, bond |
| Content | 1 activities, 1 makers to order, 2 new things |
| Models | needs clayStoveTwoPots: a small stove with two pots (goodsStove would do) |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 249. The Stake Field

| | |
| --- | --- |
| Existing | 5 people, 2 things, 5 activities |
| Improvements | How fast one gets over the stakes (across), and how full the cup still is (cup), each with its own tiers. A chalk board with one’s own best (board). Huang the Stake likes a present, and says what he does before the black wind. One night errand: any six of eight stakes to look at (move; it takes the place of count) |
| Code | course, gift, records, knows, won, event |
| Content | 3 activities, 1 contests, 1 new people, 1 new things |
| Models | needs chalkBoardLow: a slate on two stakes at a child’s height (noticeBoard would do) |
| Layout | flagged, reached by path (all water here: an islet of 32 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Stakes that give or break under a step, and balance itself, are the client’s |

### 250. The Ferrymen's Rope Shrine

| | |
| --- | --- |
| Existing | 4 people, 2 things, 4 activities |
| Improvements | The rope ferry carries one on to five places, two of them only for whoever knows the way (rope). Something from one’s own pocket for the bowl (bowl). The knot of sixty years (loose). The midnight fare: a raft that is heavier on the way back, and three ways to end it, none of them an answer (fare) |
| Code | ride, task, event |
| Content | 4 activities, 1 rides, 3 new things |
| Models | needs ferrymenBowl: a wooden bowl on a post with small things in it (oldCoinBowl would do) |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 251. Where the Wind Is Black

| | |
| --- | --- |
| Existing | 1 people, 2 things, 2 activities |
| Improvements | Reading the signs from a hollow in the grass: nine lots, four answers; the first rank teaches “When the black wind comes” (signs). Six hundred yards of kite string, by how high it gets (high). A mast with four flags agreed with the Dry Boot; it gives an insight into wind and no karma (mast). Huang the Stake and Guide Ma Luying have use for the sign |
| Code | judge, topic, course, task, changed |
| Content | 2 activities, 1 things to know, 1 eyes to train, 2 new things, 1 lasting changes |
| Models | needs signalMastFlags: a boat’s mast on a hilltop with four flags, one flying; grassHollows: one and then two hollows in the grass |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The gust itself, the leaning reeds and a kite on a string are the client’s |

### 252. The Quiet Loom House

| | |
| --- | --- |
| Existing | 4 people, 2 things, 4 activities |
| Improvements | Eleven looms weave to order from one’s own thread, silk for friends of the house (house). What the loom can say: a beat through the floor, answered by all of them (say). The cloth on which the house writes, forty years long (said). The mountains’ way of judging silk, held against theirs, for whoever learned it at the Silk Court |
| Code | order, task, gift, knows, bond |
| Content | 1 activities, 1 makers to order, 1 new things |
| Models | needs saidCloth: a long grey cloth with a stepped weave, hung in folds |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The house’s own prices are told; what an order costs is the engine’s, as everywhere. The sound of eleven looms through a floor |

### 253. The Boat With No Oars

| | |
| --- | --- |
| Existing | 1 people, 1 things, 3 activities |
| Improvements | The boat really carries one: two stops always, two by how far one has come with it, two by where one chose to sit (drift). The fourth crossing, and which seat (fourth). It goes back to where there are people every night, so nobody is stranded. It waits where it has put you down, and takes you back: at Clearwater Eye, the other Lampwick, the Tomb and the Cold Row (waits, at each) |
| Code | ride, task |
| Content | 1 activities, 1 rides, 1 new things |
| Models | needs boatNoOarsBow: the empty half of the boat, a second cushion once it is theirs |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | From any other stop one still comes home by the ropes, Reedmoor or on foot |

### 254. The Cold Row

| | |
| --- | --- |
| Existing | 4 people, 3 things, 4 activities |
| Improvements | The step of the last cave, four depths, each after a deed with the caretakers (row). A stone without a name: the third cave, a hairpin’s scratches, and a latch on the inside of each door ever since (stone). A weaver who went on after her debt was paid, three endings that stay (wages). How ice talks, for whoever learned it in Lowthaw. Auntie Mi likes a present. The boat with no oars waits there for whoever came with it (waits) |
| Code | dwell, task, gift, knows, changed |
| Content | 2 activities, 1 grounds to sit at, 1 rides, 3 new things, 1 lasting changes |
| Models | needs caveDoorLatch: a latch on the inside of the nine cave doors |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 255. The Other Lampwick

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | Comparing the town in the water with Huilan’s drawing: eight lots, four answers (windows). The light behind the last house: draw it in, or leave it a field (second). The figure opposite, for a keen sense and the second rank (wave). Lamp oil from Palewater and what soul lamps lean to are of use here. The boat with no oars waits there for whoever came with it (waits) |
| Code | judge, task, knows |
| Content | 2 activities, 1 eyes to train, 1 rides, 2 new things |
| Models | needs otherShoreFigure: a dark figure on the far shore, a post when looked at straight |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The reflected town that differs from the real one in one thing at a time is a picture for the client: eight differences are described in the lots |

### 256. The Gate over the Water

| | |
| --- | --- |
| Existing | 3 people, 1 things, 2 activities |
| Improvements | The form for people who are here and have not come in: a red string, as three kinds of visitor (pass). It opens the second floor of the tower, the screened bath and the ferry’s stop there. Lines for people of Azure Cloud and Heavenly Thunder, and for their own. Who may go where, said plainly (ways). Ferrywoman Xia’s round by water to six parts of the Palace, two of them shut until one is known (punt) |
| Code | ride, task, knows |
| Content | 1 activities, 1 rides |
| Models | none missing |
| Layout | flagged, reached by path (all water here: an islet of 64 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Closing doors to the player is by talk and by hidden things; walls and guards that stop somebody are the client’s |

### 257. The Palace Island

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | Twelve steps under water on one breath, a door, and an elder with a novel (below). The room under the hall with its window, a place to sit (lowRoom). The same way comes up behind the flour in the Outer Quarter. The gallery of the great hall for Outer Disciples, with the six elders and the head himself (gallery) |
| Code | task, changed |
| Content | 1 activities, 3 new things, 1 lasting changes |
| Models | needs waterStairDoor: nine dry steps and twelve wet ones down to a door that opens inwards; underHallRoom: a low dry room with shelves of bundled oaths and one thick window |
| Layout | flagged, reached by path (all water here: an islet of 63 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Ye Wushuang and the elders are told of in the gallery and not standing there: they would need their own figures |

### 258. The Outer Quarter

| | |
| --- | --- |
| Existing | 3 people, 1 things, 2 activities |
| Improvements | Beds: a mat for anybody, a bunk for the Palace’s own, a room for Outer Disciples, and a guest book (bunks). The kitchen’s nail: five kinds of goods, three ranks (kitchen). Fan Lu and the hot water: he pulls, you pull, or both win; once, and he remembers (water; it was a race against time). Seven pills for sixty, three ways to share them (pills). Fan Lu, who has lain above Xiao Jie for two years, and can become a friend |
| Code | rooms, supply, course, task, gift, bond |
| Content | 2 activities, 1 inns, 1 houses to supply, 1 new people, 2 new things |
| Models | needs bunkRowLocked: a wall of bunks, two high, a small lock on each pillow |
| Layout | flagged, reached by path (all water here: an islet of 82 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Deliveries earn the kitchen’s regard and the usual pay, not the sect’s own contribution points |

### 259. The Crimson Pool

| | |
| --- | --- |
| Existing | 2 people, 1 things, 1 activities |
| Improvements | Five baths, each hotter and each harder to be let into: anybody, the string, Outer, Inner with a core (baths). The second lesson: a drop of somebody else’s. The price is said three times before the pin is lifted (second). Sister Yu Zhusha says what each way of taking costs (cost). Saying no to somebody else’s drop gives an insight and no karma |
| Code | pool, task |
| Content | 1 activities, 1 baths, 1 new things |
| Models | needs poolHouseBaths: five basins in a row, each a little redder, with a board by each |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 260. The Soul Tower

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | The land’s one library: four floors, by nothing, by the string, by Inner Disciple, by Elder; eight books, two on chains, one to be mended (books). One book teaches “What a soul lamp leans to”, which Wei at the Other Lampwick can use. Turning and wiping the lanterns (wicks), and the register it opens (register). Four lanterns that were never signed for, three ways to end it, four empty rings afterwards (forged) |
| Code | library, topic, task, knows, changed |
| Content | 2 activities, 1 libraries, 8 books, 1 things to know, 1 new things, 1 lasting changes |
| Models | needs lanternRings: four clean rings in the dust of a shelf; lanternRegister: a thick book on a stand (openBook would do) |
| Layout | flagged, reached by path (all water here: an islet of 57 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Three hundred single lights that lean are the client’s |

### 261. The Duel Ground

| | |
| --- | --- |
| Existing | 2 people, 1 things, 1 activities |
| Improvements | A ladder of seven for one gong, with blunt swords (stage). A tournament one day in twelve, by the ladder, three decisions and five rivals (gong). The three kinds of fight and what each costs, said by Old Mo Dao (kinds). The stand fills as one climbs, and Xue Wuhen comes to look |
| Code | spar, contest |
| Content | 1 ladders of opponents, 1 contests |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Fights to the sleeve and sharp ones are told of and are not played: a friendly bout is the only kind the system has |

### 262. The Inner Court

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Four doors in the row, once: lock it, tell nobody, or do nothing; the corner opens only after it (locks; it was one more eye to judge by). A room with a bolt for Inner Disciples, three depths (shut). The master who had himself locked in, three endings (fear). The restricted scripture, put back, read or burnt; reading a page weighs on karma and says so, the other two give none (scripture) |
| Code | dwell, judge, task |
| Content | 3 activities, 1 grounds to sit at, 2 new things |
| Models | needs doorElevenLocks: a door with eleven locks on the outside, and the same with them on the sill |
| Layout | flagged, reached by path (all water here: an islet of 97 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 263. The Court of the Head

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | An hour with Ye Wushuang, for Core Disciples who helped in the garden (audience). A petition that they decide, and that holds (petition). An order of the head: a barge under a false flag, three endings (barge). Two trees, one of them in the water: four depths, the first for any visitor by night (water) |
| Code | dwell, task |
| Content | 3 activities, 1 grounds to sit at, 1 new things |
| Models | needs petitionTable: a low table under the eaves with a lamp and three piles of paper |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Ye Wushuang as a figure on the step |

### 264. Reedmoor Landing

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | Guide Ma Luying takes people to six places by punt, one only once they have found it (punt). Night rescue by the bell, by time, with its own board (bell). The fourth name on the plank, three endings, none of them paid in karma (name). Apothecary Nai sells what the marsh is known for (nai). The teahouse is as it was, with new talk |
| Code | ride, course, task, gift, trade, records, knows, event |
| Content | 2 activities, 1 contests, 1 rides, 3 new people, 3 new things |
| Models | needs fogBell: a bell on a post at the landing’s end (ferryBellPost would do) |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 265. Rushlight

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Cutting rushes: any four of six rows, and not the one with the nest (gather; it was a run by distance). A row of rushes to cut for oneself (bed). A frame to weave at, with the pieces one knows (loft). The loft weaves mats, baskets and blinds to order (bench). A commission for the Cold Row (mats) |
| Code | order, course, task, order delivery, raw, craft |
| Content | 2 activities, 1 makers to order, 2 new things |
| Models | needs rushBeds: rows of tall rushes, each with a coloured rag |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 266. Cinnabar Ford

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Factor Wan sells metal and stone, and buys five kinds in turn on his own door (scales). Two toll boxes and one old woman with a goose, three endings that change the boxes (toll). A one-line contract carried over the nine stones (load). What he makes of bog iron that grows back |
| Code | supply, task, order delivery, trade, knows, supplied |
| Content | 2 activities, 1 houses to supply, 2 new things |
| Models | needs tollBoxesTwo: a box on each bank, or one on the middle stone, or two with onions in them; scalesNineWeights: a pair of scales with nine weights and one empty hole |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 267. Eelgrass

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Nets, pots, rope and a sail made to order (nets). Learning the four movements of a mesh (mesh). The smokehouse: which fire wants what, and a stove to cook at (smoke). Five boats and one price, three endings (share). A lift with whoever is going out, to four places and one more for whoever knows the channels (boats) |
| Code | order, ride, task, bench, gift |
| Content | 3 activities, 1 makers to order, 1 rides, 1 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 268. The race on the ninth

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A contest over the stakes by one’s best, Postman Yu who comes back, names on the slate (day, across). A race on the day that is there already: three decisions, five named rivals, by one’s own best time (day). Postman Yu Kuai, second for eleven years, who knows whoever comes back. The winner’s name on the wall, and what Huang, Tadpole and the postman say afterwards. The day gives a hardened body and no karma |
| Code | spots/more/blackwindMarsh.ts, contest, gift, knows, won, event |
| Content | - |
| Models | none missing |
| Layout | person yu, by line |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The board wiped and crowded on the day is a text; a crowd is the client’s |

### 269. The ferry that goes over empty

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | The post on the other side, and the water behind the ferry for whoever looks long enough (last). On the night of the empty ferry: light its lamp, push it off, say a name or watch (last). The post on the other side and the water behind the ferry, the second for a keen sense only; it leaves open whether the boat leaks (farBank, wake) |
| Code | spots/more/blackwindMarsh.ts, task, event |
| Content | - |
| Models | none missing |
| Layout | thing farBank, by step; thing wake, by farBank; marks of last: lampBow, pushOff |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 270. Market morning at Reedmoor Landing

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Boats in three rows, a woman with forty small jars for sale, nine eel pies and a judging of them (pie). A bundle of four that is something else (bundles), and a tub with a lid. What may not be sold here, asked of Lei. An old woman with forty jars, who sells what the market does not have by day (jar). The judging of the eel pies, two decisions and four rivals (pie). Boats in three rows, and a man of the Palace buying radishes (boatsIn). Mother Pu’s talk of the day |
| Code | spots/more/blackwindMarshSect.ts, people, things, tasks: guess, asks, contest, trade, knows, event |
| Content | - |
| Models | needs pieTable: a trestle with nine pies (longTable would do) |
| Layout | rootWife and tubOfCatch by the plank with the oath; person jar, by oath; thing boatsIn, by bell |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The stalls that come and go on the day are in living/drafts/events.ts already |

### 271. Blackwind Marsh rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 10 sentences more beside the first one for each place, told only while they are true: where the eel market lies today and for how long, safe ways, and the market’s days. 1 of them open a question at the place, 5 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 1 of them is taught in the land’s second layer; it is told once that has shipped |

## Ghostlight fens

### 272. The Hall of Level Water

| | |
| --- | --- |
| Existing | 1 people, 4 things, 3 activities |
| Improvements | A dive through the drowned house by marks, as far as one breath (three tiers). A second floor under the first once the sluices are open: twelve mats with one knot. Working out from what four sisters left on their hooks in which order the house was left; it gives a topic that Sister Heng, the convent and the ground under the bell all use. A mat under the bell to sit on, in four depths. The dive is held with the breath (hand: breath) |
| Code | course, solve, dwell, topic, hidden |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The water itself does not rise or fall in Unity; the sluices only change what can be reached |

### 273. The Market of the Snuffed Lamp

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | A light to go home by: three lamps to relight yours from, and people here, at the Dry Foot and at the study notice which one it was. Mother Zhen, who takes goods and gives other goods back. Telling grave goods by touch in the dark (nine of them, three ranks); the topic it teaches is used at the peat farm. A lamp that gives no light, lent; it finds a bed in the Unlit Quarter. A fourth seller behind the last punt for whoever knows the lantern channels of the marsh. What the boy waits for, the channels of the marsh, is taught in Blackwind Marsh |
| Code | choose, order, judge, borrow, knows, gift |
| Content | 1 activities, 1 makers to order, 1 things to know, 1 eyes to train, 1 lenders, 2 new people |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A lamp that really goes out, and burns in another colour afterwards |

### 274. Whitepan

| | |
| --- | --- |
| Existing | 6 people, 3 things, 3 activities |
| Improvements | Clay taught at Kong Shuyi’s wheel, and a kiln chamber of one’s own. The fourth pit is yours to dig: blue clay, and spirit clay once the white seam is found. Reading the spade: five kinds of ground to tell apart, which comes back each day. Hide and seek with five hiding places, spoilt by calling that there is soup (rims; it was a run round the pits). A maker, and the barge with the bowls to Lampwick, the peat farm and Tallow End |
| Code | craft, leave, raw, guess, course, order, ride |
| Content | 2 activities, 1 makers to order, 1 rides, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Nobody is seen throwing at the wheels in Unity |

### 275. Eelward

| | |
| --- | --- |
| Existing | 5 people, 2 things, 3 activities |
| Improvements | Where the eels run tonight: a guess that comes back, fishing practice. A fish counter, and a smokehouse that takes your own perch. Nets hung up and locks open on the day nobody fishes. A knot learned at the study is worth something to Lian Changgeng. Setting and lifting at dawn was there already (the locks) |
| Code | guess, order, serves, changed, gift, knows |
| Content | 3 activities, 1 makers to order, 2 new things, 3 lasting changes |
| Models | needs eelLockOpen: an eel lock with its gate drawn up |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Nets that hang in the water where one has set them |

### 276. The Convent of Written Names

| | |
| --- | --- |
| Existing | 4 people, 3 things, 4 activities |
| Improvements | The land’s library: seven books on three floors, to be read, studied and borrowed; one is damaged and can be mended, one is chained. The round hand is learned by reading, and opens the Abbess’s own shelf. Reading over what another sister has written: five kinds of slip. A name of one’s own for the end of the wall. A bed in the garden. The hall’s four sisters get their numbers |
| Code | library, study, guess, choose, grow, gift, topic, knows |
| Content | 2 activities, 1 libraries, 7 books, 1 things to know, 1 new things, 1 lasting changes |
| Models | needs paperStrip: one narrow strip of paper with writing, pinned low |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 277. The Warm Pan

| | |
| --- | --- |
| Existing | 3 people, 2 things, 2 activities |
| Improvements | Seven pools of different heat to bathe in, one with herbs, and the seventh shut until one has been through the others. A cooking bench at the stove. The pools breathe before dawn: a thing to find out that settles forty years of argument, and a topic |
| Code | pool, bench, marks, solve, topic, gift |
| Content | 3 activities, 1 things to know, 1 baths, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Water that is seen to sink by a finger |

### 278. The Barrow That Floats

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | It is in one of four places, and moves on every three days; the old post says where. Steering it down a marked channel, as far as one gets. Once it has been steered home, its crew row you to four landings. The channel is steered with steady hands (hand: steady) |
| Code | roam, course, ride, changed |
| Content | 1 activities, 1 rides, 1 moving places, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | It is moved between days and does not drift under one’s feet. In the client: boarding, the rope, getting off, and where one stands when a save is loaded on board. Whoever saves on it should wake at the post. The client has to stop moving it for good once ghostlightFens:barrowThatFloats.steer is done |

### 279. The Dry Foot

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | Three rooms and a guest book. Waxed boots and a lamp hat, lent; the boots mean something at Paleford. Telling true lights from false ones from the rail (ten lights, three ranks); the topic is used at Last Light. A punt course against the clock, and the brothers’ punt to five places |
| Code | rooms, borrow, judge, course, ride, topic |
| Content | 1 activities, 1 things to know, 1 eyes to train, 1 lenders, 1 rides, 1 inns |
| Models | none missing |
| Layout | flagged, reached by path (all water here: an islet of 49 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Boots that are really wet, and really dry |

### 280. The Unlit Quarter

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | Further along the wall in the dark, as far as one gets (eight marks). A knotted cord to be read with the thumb, for whoever cannot go by ear: the same way, without sound and without time. A bed of flowers that only the lamp without light finds. A place to sit in the dark, in four depths, and a night bed to plant |
| Code | course, marks, solve, borrow, dwell, grow, hidden |
| Content | 3 activities, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (all water here: an islet of 20 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The dark itself, the sound of the wall and a rumble in the hand on a knot belong to the client; the cord should be on offer in the settings too |

### 281. Crane Flats

| | |
| --- | --- |
| Existing | 1 people, 2 things, 2 activities |
| Improvements | A crane with a crooked toe who gets to know you. How near one gets while they feed (eight reeds, by patience). What the cranes walk round, found out on foot; the topic is used on the Reed Walkers’ Line, at Grandfather Peat’s and in the Ember Wastes. Nests that change with spring, summer and winter |
| Code | care, course, marks, topic, season, gift |
| Content | 2 activities, 1 things to know, 1 kept animals, 2 new things, 1 lasting changes |
| Models | needs craneStanding: one crane, standing, one toe crooked |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A flock that lifts its heads when somebody moves: that is an animation and a sense of its own in Unity |

### 282. The Candle Cellar

| | |
| --- | --- |
| Existing | 4 people, 2 things, 2 activities |
| Improvements | Three more rooms behind the creek: vats, stores and the fifth room. One candle short every morning: three traces of wax and soot, and four people to suspect. The chandler of the burnt shop, who is met only after that and at night. Candles from one’s own wax, and with the lamp oil of Soul Valley the pale kind. The cellar also makes waxed paper and boat pitch |
| Code | marks, guess, hidden, order, faint, knows |
| Content | 1 activities, 2 makers to order, 1 new people, 3 new things, 1 lasting changes |
| Models | none missing |
| Layout | flagged, reached by knowledge (all water here: an islet of 30 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 283. The Reed Walkers' Line

| | |
| --- | --- |
| Existing | 2 people, 2 things, 3 activities |
| Improvements | The run over eight flags against the wall, four tiers, with a board of one’s own times. The day of the bag every tenth day: two decisions and four runners. A remedy to carry to Last Light. A brown line on an old chart, a second way over, for whoever learned the map menders’ grid in the Red Dust Desert. Words for mist. Whoever knows what the cranes walk round can mark the hollow under the line with rags (bow, hollow) |
| Code | course, records, contest, order, knows, marks |
| Content | 4 activities, 1 contests, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | After a fall one begins again; checkpoints at the flags are the client’s to give. Mist that thickens along the line |

### 284. Grandfather Peat's Farm

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | The cow, kept and brushed, up to five steps. How deep a find lay (nine finds, three ranks). Dry peats down to the barge and into the long kiln at Whitepan |
| Code | care, judge, order, gift, knows |
| Content | 1 activities, 1 kept animals, 1 eyes to train, 1 new things, 1 lasting changes |
| Models | needs redRibbon: a ribbon round a cow’s neck |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Cutting peat with a spade in one’s hand, and a hole that stays |

### 285. The Study on Eleven Posts

| | |
| --- | --- |
| Existing | 1 people, 3 things, 3 activities |
| Improvements | Four books of her own: letters sent, a hundred and twelve years of weather, a net maker’s thumb with drawings, and how not to go out. When fog lifts, and how a net is tied off with a bad hand, both learned by reading and used by other people. A letter to her for once, three ways. The dusted chair, in three depths |
| Code | library, study, choose, dwell, gift, topic |
| Content | 1 activities, 1 libraries, 4 books, 2 things to know, 1 grounds to sit at, 1 lasting changes |
| Models | none missing |
| Layout | flagged, reached by path (all water here: an islet of 12 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 286. The Paper Procession

| | |
| --- | --- |
| Existing | 0 people, 2 things, 2 activities |
| Improvements | The marks go further once the red rag is tied. A second walk behind the chair, over the last forty paces to the Bride’s shrine; whoever does it decides which way the chair faces. Grandmother Nian at Eelward hears of it |
| Code | used, marks, choose, changed |
| Content | 1 activities, 1 new things, 2 lasting changes |
| Models | needs paperFootmarks: a double row of very light footprints in sand |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Forty paper people who walk; Unity shows none yet |

### 287. Lampwick

| | |
| --- | --- |
| Existing | 2 people, 1 things, 1 activities |
| Improvements | Making a lamp ready, in the right order. The round on a windy evening: any five of seven poles, for six stones (wind; it was a run as far as the light holds). The thirty-first pole: somebody who lights them behind you, which leads to the other Lampwick. Tea Aunt Wick speaks of the other town once you have counted its lamps. The tea house was there |
| Code | solve, course, choose, hidden, gift |
| Content | 3 activities, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Lamps that stay lit behind one |

### 288. Paleford

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Five strangers who do not dare: which goes first, and then over beside them. The land’s one ladder: a plank, two poles with cushions, five people. A dry raft to three places. What the waxed boots and northern ice are good for here |
| Code | guess, marks, spar, ride, borrow, knows |
| Content | 1 activities, 1 ladders of opponents, 1 rides, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The fall into the water is told, not seen |

### 289. Tallow End

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Fei Suhua and her book: a house to be supplied, in three ranks. Candles and boat lanterns from one’s own wax. Six dozen small ones for Last Light, in the shade all the way. The cellar’s bill, if it was reported |
| Code | supply, order, marks |
| Content | 1 activities, 1 makers to order, 1 houses to supply, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Wax that is seen to set |

### 290. Last Light

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Somebody is late: four signs to tell apart on the water, then the tow home, as often as one likes. A man in an old boat who cannot arrive, some nights only; three things one can do about it, and the pier keeps what one did. Net Maker Kuang and his loft. The frogs and the lights mean something to Pier Widow Ru |
| Code | guess, marks, choose, faint, changed, order, knows, gift |
| Content | 2 activities, 1 makers to order, 2 new people, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Five boats that are seen to go out and come in |

### 291. The day nobody fishes

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Nets hung up, a table to sit down at, and what people say of why. Nets hung up, the locks open, and Man Sanjie sets nothing. Laying the long table: asking who sits where, then the four benches in order. The net pool is clear for once: what lies at the bottom, and a brass hook to keep |
| Code | spots/more/ghostlightFens.ts, event, changed, solve, marks, hidden |
| Content | - |
| Models | needs eelLockOpen: see Eelward |
| Layout | longTable by the platform, clearPool by the fourth lock |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The locks task of the first layer can still be done on that day; that belongs to the first file |

### 292. Dumplings in the last pool

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Dumplings made and eaten together, and talk that differs with the guests. Folding dumplings, in order. Taking the tray round the pools, and what people in the steam say and want passed on. Words for that night from Old Tang and the button potter. More steam |
| Code | spots/more/ghostlightFens.ts, event, solve, marks, changed |
| Content | - |
| Models | needs steamHigh: a tall slow column of steam (hotSpring stands in) |
| Layout | dough by the stove; punter, wife, potters, widow, tangs in the pools |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Eating together is told, and gives no meal; a shared supper would be a new kind of thing |

### 293. Ghostlight Fens rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 9 sentences more beside the first one for each place, told only while they are true: directions for the night, people who are lost, and how to tell a false light. 2 of them open a question at the place, 3 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 1 of them is taught in the land’s second layer; it is told once that has shipped |

## Kunlun highlands

### 294. The Dou Iron-Wool Clan

| | |
| --- | --- |
| Existing | 6 people, 3 things, 3 activities |
| Improvements | The messenger ram, out of work since the aunts talk, to be kept company. Dou Mian spins iron into thread, rope and cushions. An iron-wool cloak lent against the wind; it opens the last depth at the West Door, and Zuo Niang will not have it on her glass. The linings that Frostmarch sent back, with a note in each |
| Code | care, order, borrow, marks, choose, gift |
| Content | 2 activities, 1 makers to order, 1 kept animals, 1 lenders, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 6 m under the hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The cloak has no numbers against cold; that would be a thing for the engine |

### 295. Unsworn House

| | |
| --- | --- |
| Existing | 7 people, 4 things, 4 activities |
| Improvements | The anvil in the forge shed, a bench for forging. The land’s one ladder: the five, and Teacher Shang with a broom. Seen, told or wished: ten sentences about the sect to sort, in three ranks. Nobody learns why it fell. Friendship with Qiao Man, words from Shang about his four books and about the man on the cliff |
| Code | bench, spar, judge, topic, gift, knows |
| Content | 1 ladders of opponents, 1 things to know, 1 eyes to train, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 296. The Rope-Basket Library

| | |
| --- | --- |
| Existing | 1 people, 4 things, 3 activities |
| Improvements | Twelve books on three floors, to be read, studied, copied and borrowed: stones, ledges, spear, weather, rams, wind, and four fair copies from the fallen sect. A damaged spear manual, whose missing half the goat knows about. Three hands in one margin: nine notes to compare, and what one learns there opens the desk with three inkwells. A place in that margin for oneself. A loud book to be carried down to Underfall, and the last one back. The basket carries people too, and the goat can be won over |
| Code | library, study, judge, topic, order, ride, care, choose |
| Content | 2 activities, 1 libraries, 12 books, 1 things to know, 1 kept animals, 1 eyes to train, 1 rides, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by flight |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A basket that is seen to go down with the player in it: that is a ride and a fade today |

### 297. The Shrine to Whoever Is Next

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | The box goes on: leave one of six things, and the next day there is something of like worth. One at a time. Who polishes the mirror: three traces at different hours, and three things one can do about it. Tax Clerk Bao, seen now and then after that. A gap in the rack of sticks, for whoever knows bamboo: give a cane, and choose what becomes of it (stick) |
| Code | order, marks, solve, choose, comes |
| Content | 2 activities, 1 makers to order, 1 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | What other players leave: the box is only one’s own |

### 298. The Well Digger's House

| | |
| --- | --- |
| Existing | 2 people, 3 things, 3 activities |
| Improvements | A string round nine holes: which of them breathes, and in which order. It teaches where a well will be. A crawl from the seventh to the ninth, with shells in the roof and a small red hand. Going with Ma to strangers’ farms: five signs, paid |
| Code | marks, solve, guess, topic, gift, knows |
| Content | 3 activities, 1 things to know, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No hole can be dug where the player likes |

### 299. The Back Practice Court

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | The sentinel’s ten fingers: a round that goes on as long as one stands, with five grades and one’s own scratches on the wall. Whoever knows the stances of Withered Bone Gate can show it that it stands wrong |
| Code | course, records, knows, solve |
| Content | 2 activities, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 8 m under the sword court, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A fight against the sentinel with one’s own techniques. Sentinels that move: Unity needs an animation for them |

### 300. The Wood That Lies Down

| | |
| --- | --- |
| Existing | 5 people, 2 things, 2 activities |
| Improvements | The run against the counting children, four tiers. Mantou’s way underneath, where new trees stand up straight. What the wood has put down: five kinds of branch. Resin to scrape |
| Code | course, guess, marks, raw, knows |
| Content | 3 activities, 1 contests, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 301. The West Door

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | Holding it shut for as long as one has breath, four tiers; it is held with the breath, not walked (hand: breath). A heap of everything that fell out of the wind when it stopped. The sill, in four depths; the second wants the names of the winds from the Cloudpiercer Range |
| Code | course, dwell, hidden, knows, borrow |
| Content | 1 activities, 1 grounds to sit at, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by flight |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Wind that really stops over all of Kunlun; it is told, not blown |

### 302. The Struck Table

| | |
| --- | --- |
| Existing | 1 people, 3 things, 2 activities |
| Improvements | Ru Ping and the robe in the drawing: which of the footprints was her great-grandfather. Splinters of glass: what is still in them, five kinds, paid. Standing in a pair that fits, in four depths; the second wants what the Listening Blade Retreat teaches |
| Code | guess, marks, dwell, knows, gift |
| Content | 2 activities, 1 grounds to sit at, 1 new people, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 303. The Sealed Abode

| | |
| --- | --- |
| Existing | 0 people, 4 things, 3 activities |
| Improvements | His hours: dawn, noon, dusk and midnight, on as many days as one likes. The proper way to knock, and a room behind the seam. His three books, one of them under the bed until one knows the ninefold array. The stone bed beside his hollow, in four depths. Nobody is ever seen |
| Code | marks, solve, topic, hidden, library, study, dwell, knows |
| Content | 2 activities, 1 libraries, 3 books, 1 things to know, 1 grounds to sit at, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by flight |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The room itself does not exist in Unity; the door of the first layer still leads to the cave |

### 304. The Night Winch

| | |
| --- | --- |
| Existing | 5 people, 2 things, 3 activities |
| Improvements | Ten wages for nine men: two years of a book to go through, and three ways to deal with it, two of which bring karma. Little Fang and the five planks. A place on the crate at night, to Seafoot and Underfall. A shift at the winch for wages, once the edge is done (shift). Hao asks for a lens, which a glass maker can make |
| Code | marks, solve, choose, karma, ride, gift |
| Content | 3 activities, 1 rides, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 305. The Bone Shelf

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | Whose bone it was: ten of them, three ranks, and a topic other lands use. A climb to the one further down, and what becomes of him. The shells under Ma’s hill explain the bird at the back of the heap |
| Code | judge, topic, marks, choose, knows |
| Content | 1 activities, 1 things to know, 1 eyes to train, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Free climbing: the way down is a path with marks |

### 306. The Ram With the Medicine Bag

| | |
| --- | --- |
| Existing | 0 people, 1 things, 2 activities |
| Improvements | He is in one of four places each day. The bag is filled as a house is supplied, once a week, in three ranks. A hand in a hut and a carter with a foot, met where he stops, who notice what was in it. What became of the herders’ doctor |
| Code | roam, supply, stop, supplied |
| Content | 1 houses to supply, 1 moving places, 2 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | He is moved between days and does not walk the round before one’s eyes |

### 307. The Brine Spring

| | |
| --- | --- |
| Existing | 1 people, 2 things, 2 activities |
| Improvements | Two waters to bathe in, and the place between them. Three things that come out of the salt water one after another, paid. Herbalist Xin makes things up. Winter: ice on the one, steam on the other |
| Code | pool, solve, order, season, knows |
| Content | 1 activities, 1 makers to order, 1 baths, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A spring that is somewhere else tomorrow: the bench is moved, the water is not |

### 308. Ramstone Camp

| | |
| --- | --- |
| Existing | 2 people, 1 things, 1 activities |
| Improvements | A mason’s bench, the second one for the craft of stone (it is taught at Stoneshelf). Where a block wants to split, five kinds, mining practice. Six hammers in their order, with Mo Shitou. A doorstep on a sledge down to Seafoot. A yard that cuts to order, and the cart going down. Zhuo Dayou, who keeps the town’s book and knows more than his brother thinks |
| Code | craft, guess, solve, order, ride, knows, gift |
| Content | 5 activities, 1 makers to order, 1 rides, 2 new people, 2 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Forty masons at work |

### 309. Hornfold

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Bringing forty rams home before the mist. The fourth terrace: a wall to take down and put up, and a bed that is one’s own afterwards. Suo Yue’s soft wool, against the Dous’ hard one |
| Code | marks, solve, grow, order, gift |
| Content | 2 activities, 1 makers to order, 1 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | A herd that gives way to the player |

### 310. Underfall

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Reading orders off the hands of a girl on the far bank. A cook whose name is a sign: a second stove and four meals. The house behind the falls, with a back room that is dry. A spout that can be drunk from |
| Code | guess, bench, order, rooms, water |
| Content | 1 activities, 1 makers to order, 1 inns, 1 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Hand signs that are seen: the figures have no such movement yet |

### 311. Seafoot

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The lower road raised out of its trench, in three days, with everybody’s stones. The salt carts going up to four places. Mistress Yan of the salt loft, who still has an order for forty jars of vinegar on her books |
| Code | marks, changed, ride, serves, knows, gift |
| Content | 1 activities, 1 rides, 1 new people, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The road before and after are the same ground until the land is mended |

### 312. The great shearing

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Sixty fleeces to sort in a heap (sort), and what the two aunts say of it. A back leg to hold, by the ram’s ears (leg). Somebody who has married in, and both aunts by way of the ram. Sorting sixty fleeces by hand, five kinds. The aunts shear together, if one has brought them to speak. Guests who take you for one of the family |
| Code | spots/more/kunlun.ts, people, things, tasks: marks, asks, event, guess |
| Content | - |
| Models | none missing |
| Layout | wife by the vat, nextRam by the pen; Marks hold, side, ears; a heap of fleeces by the pen |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 313. The run of the whole wood

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | The run as a contest by one’s best time in the wood (run, wholeRun), and Mantou’s way underneath (under). An uncle who keeps the time with a bucket, and scratches one in. A ribbon by the great tree stays. The run as a contest: two decisions, five children, and one’s own best time counts. Notches in the bark as one’s own record. The way underneath belongs to Mantou (entry 300) |
| Code | spots/more/kunlun.ts, people, leaves, contest, records, course |
| Content | - |
| Models | none missing |
| Layout | timer and ribbonAtCrown by the tree; a bell at the last crown |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The first layer’s task of that day, with a time limit, is still there beside it |

### 314. Red paper on the great block

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Red paper over the block, forty hammers at once (together), and a rubbing to take away (rubbing). A cutter of small seals, and a chip to open along the grain (grain). Forty hammers and one sound. A rubbing of the great block, which shows everybody who ever sat there, and what it was measured for. A loaf, a cup and gloves for whoever ordered it. Red cloth on the block |
| Code | spots/more/kunlun.ts, people, tasks: guess, event, marks, changed, keep |
| Content | - |
| Models | none missing |
| Layout | sealCutter by the block; room for a ring of people round the block |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 315. Kunlun rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 11 sentences more beside the first one for each place, told only while they are true: old steps, books, hard weather on the passes and what has been forgotten. 2 of them open a question at the place, 7 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 1 of them is taught in the land’s second layer; it is told once that has shipped |

## Battlefield of fallen gods

### 316. The Order of the Level Grave

| | |
| --- | --- |
| Existing | 3 people, 4 things, 3 activities |
| Improvements | a record house of five books, one damaged and mended with paper and ink (books). saying which army a man was with, from pins, holes and belts (eye). laying one of the risen by finding what he is in the middle of, every night (up). a cell to sit in, with four depths (cell). Bearer Shen Mo, who sits up at night (shen). the forger’s bench beside Chu (chu) |
| Code | library, judge, guess, dwell, knows, bench |
| Content | 2 activities, 1 libraries, 5 books, 2 things to know, 1 grounds to sit at, 1 eyes to train, 1 new people, 3 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the bearers do not walk a round of the 24 buildings |

### 317. The Gravedigger General's Rows

| | |
| --- | --- |
| Existing | 1 people, 4 things, 2 activities |
| Improvements | five rows with their own look: drummers, boats, uphill, spoons, the unsorted one (rowDrums, rowBoats, rowSpears, rowCooks, rowBoth). reading the day from the rows (order). an hour of digging beside him, again and again (hour). sitting on the edge of a grave, four depths (sit) |
| Code | marks, solve, dwell, again, knows |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 5 new things |
| Models | needs small drum sticks on a grave; a plank set in like a keel; spoons on a grave |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | row by row looks along the whole field |

### 318. Quarrel's End Ford

| | |
| --- | --- |
| Existing | 4 people, 3 things, 3 activities |
| Improvements | one shed that both banks built, with the door where you said (shed). an inn with three rooms and a guest book (inn). the boat along the river (boat). a common store to supply (store). friendship with Gou Dazhen, and what the nails are about (gou) |
| Code | choose, rooms, ride, supply, gift, changed |
| Content | 3 activities, 1 rides, 1 inns, 1 houses to supply, 2 new things, 3 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the shed looks the same whichever door was chosen, only its words differ |

### 319. The Pang Drill Yard

| | |
| --- | --- |
| Existing | 4 people, 3 things, 4 activities |
| Improvements | a ladder of five Pangs (ring). the whole drill on the beat, four tiers (form; hand: tap; it was a race against the clock). holding the left wing against eight shields (hold). a board of names and of your own best (slate). your name under the roll (names). Pang Shuihua, who teaches real fighting sense (shuihua) |
| Code | spar, course, records, knows |
| Content | 2 activities, 1 ladders of opponents, 1 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 6 m under a house, so it is cut deep into the hill; steep: the ground falls 5 m under the terrace, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | other visitors on the board, there are only your own times |

### 320. Pickers' Row

| | |
| --- | --- |
| Existing | 3 people, 3 things, 3 activities |
| Improvements | telling what can be mended, what is gone, what is false and what is awake (finds). Straightener Luo, who mends with your iron and never with found iron (mend). whose comb it was; selling it weighs on karma, the best answer lightens it by one (comb). bog iron comes back if one leaves some (ren) |
| Code | judge, order, marks, choose, knows |
| Content | 1 activities, 1 makers to order, 1 eyes to train, 1 new people |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | a picker’s licence and digging plots: nothing from the dead is sold here |

### 321. The Sappers' Town

| | |
| --- | --- |
| Existing | 0 people, 6 things, 3 activities |
| Improvements | seven more rooms, twelve in all (timber, bunks, bake, sick, lamps, sump, gap). which prop has gone quiet (prop). twelve rooms without a lamp (dark). three folded maps, for an insight into earth and no karma (maps). sitting under the road, four depths (chapel). a truck on rails to the Iron Line (truck). the oven works (bake) |
| Code | guess, course, records, solve, dwell, ride, knows, bench |
| Content | 3 activities, 1 things to know, 1 grounds to sit at, 1 rides, 8 new things |
| Models | needs bunk bed, three high; low oven; two-handled pump; truck on wooden rails; tunnel prop |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the rooms themselves have to be built, there is one hall now |

### 322. The Parley Table

| | |
| --- | --- |
| Existing | 2 people, 4 things, 3 activities |
| Improvements | what the ground says of that evening, and what you write on the table (proof). the hollows of the boats (boatMarks). both generals answer what you found (river, hill). Lu Shuzhen puts the drawing in the front of the book (lu) |
| Code | marks, choose, show, knows |
| Content | 1 activities, 1 new things |
| Models | needs a shallow boat-shaped hollow |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 323. The Straw Army

| | |
| --- | --- |
| Existing | 1 people, 3 things, 3 activities |
| Improvements | thirty straw soldiers in three ranks against the clock (thirty). the match for the ladle against five others, every twelfth day (match). your name on the board (match). a straw man with your eyebrows (ranks) |
| Code | course, contest, records |
| Content | 1 activities, 1 contests |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the thirty falling together |

### 324. The Washing Stone

| | |
| --- | --- |
| Existing | 1 people, 3 things, 2 activities |
| Improvements | what the water says of whose it was, each day (find). the owners come for their shirts (owners). the shirt on the twelfth hook (hooks). a thirteenth hook, three ways to end it (thirteen), only after rollCall.missing |
| Code | guess, again, marks |
| Content | 3 activities |
| Models | needs a shirt on a hook that lifts its arms |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the shirts moving by themselves |

### 325. The Shrine of Both Armies

| | |
| --- | --- |
| Existing | 3 people, 3 things, 2 activities |
| Improvements | two altars with two lists, and what each of them would really like (warm, plain). the bell pulled by one person (alone). a guest hall with a book in which people come round (hall). the kitchen to cook in (zhongan) |
| Code | give, marks, rooms, bench, changed |
| Content | 4 activities, 1 inns, 4 new things, 2 lasting changes |
| Models | needs a bell with two ropes |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 326. The Roll Call

| | |
| --- | --- |
| Existing | 3 people, 1 things, 2 activities |
| Improvements | the pauses drawn as dots, so that nobody has to hear them (notebook). whose pause was that, each evening (tonight). where Xu Ping belongs, across three places (missing). the drum calls explain a pause (dingmo) |
| Code | guess, marks, show, knows, gift |
| Content | 2 activities, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the calling itself wants a sound; everything can be done without it |

### 327. The Letter Cart

| | |
| --- | --- |
| Existing | 1 people, 1 things, 3 activities |
| Improvements | the cart really goes round four places (round). a lift on the cart (ride). three letters to people who answer (captain, jiulao, dazhen) |
| Code | roams, ride, order, gift, stop |
| Content | 3 activities, 1 rides, 1 moving places |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the cart is not seen on the road between its stops |

### 328. Second Planting

| | |
| --- | --- |
| Existing | 3 people, 3 things, 3 activities |
| Improvements | the tenth bed is yours to sow (tenth). who walks in the beans at night (night). where the blue flower comes from, and so the blue straw (blue). a heap to work from (heap). words for winter and spring (tian) |
| Code | grow, marks, choose, show, season, bench, gift, changed |
| Content | 2 activities, 1 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | who stuffs the straw men in spring stays open on purpose |

### 329. The Dogs of the Left Wing

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | following the pack, eleven signs (follow). friendship with the grey one (grey). the forgotten lookout and the sentry’s last report (lookout, post). the buried bones (bones) |
| Code | course, records, care, marks, knows, bond |
| Content | 2 activities, 1 kept animals, 3 new things, 3 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | a hound that goes with you: she would not leave her post, and nothing in the game follows the player yet |

### 330. The House of the Ninth Wick

| | |
| --- | --- |
| Existing | 3 people, 3 things, 3 activities |
| Improvements | fourteen accounts of one wick, and the true one (accounts). what is wrong with this flame (flame). small lamps made to order (lamps). the evening lighting, four depths (vigil). friendship with Grandmother Deng (grandmother) |
| Code | marks, solve, guess, order, dwell, gift |
| Content | 2 activities, 1 makers to order, 1 grounds to sit at |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 331. Banner’s Rest

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | things lent: a lamp, a cloak, a glass (stores). a map with four dangerous places that you go and look at (bigMap, survey). forty diggers to supply (house). Strap Weng, who makes what has to hold (straps). a shelf of things that have nothing more to say (shelf) |
| Code | borrow, supply, order, marks, solve, knows |
| Content | 1 activities, 1 makers to order, 1 lenders, 1 houses to supply, 1 new people, 2 new things |
| Models | needs a wall map sewn from tablecloths |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | expeditions of other people going out and coming back. the lent things change words only, not the fighting |

### 332. The Iron Line

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | where the true vein is, each day (vein). a furnace (melt). carts for three smithies (carts). mining and forging benches (zhu, heaps). Captain Meng and her twenty-nine straw men (meng) |
| Code | guess, order, supply, bench, knows |
| Content | 1 activities, 1 makers to order, 1 houses to supply, 1 new people, 1 new things |
| Models | needs a clay furnace as high as a man |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | iron that remembers has no item of its own |

### 333. Last Well

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | the spring behind the lowest step, and the names on its wall (source, seep). a filter packed in the right order (sieve). a lid of six shields against the dust (cover). water carried to the Iron Line (round). dead stalks that lean before the wind (kui) |
| Code | marks, solve, give, order, knows, gift, changed |
| Content | 4 activities, 2 new things, 3 lasting changes |
| Models | needs six shields lying as a lid (shieldLid) |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | no player goes without water if the well is not mended |

### 334. The sweeping

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Graves swept together, visitors, and those the player has found the names of (known). people with brooms who have come about the names you found (visitors). the four parts of the form, for the named (known). a seat among them (visitors) |
| Code | spots/more/fallenBattlefield.ts, event, marks, again |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | a crowd of forty sweeping |

### 335. The day for quarrels

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A stool for the judge, quarrels to look into, and what became of them (post, next). the judge’s stool stands out on the day (stool). the fence post: hear both, look, decide (post). what a quarrel is really about, one each time (next). the board remembers it (board) |
| Code | spots/more/fallenBattlefield.ts, event, marks, choose, guess, again |
| Content | - |
| Models | none missing |
| Layout | the two holes and the fence; postOld or postGate afterwards |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 336. One cake, cut in two

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | The cake to cut, and both sides of the supper over the years (cut). the cake is cut by you (cake, cut). both generals eat, if you once carried their message (river, hill) |
| Code | spots/more/fallenBattlefield.ts, event, marks, again |
| Content | - |
| Models | needs a cake as wide as a cartwheel |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 337. Battlefield rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 11 sentences more beside the first one for each place, told only while they are true: ground that is still dangerous, tunnels, lost things and who teaches. 1 of them open a question at the place, 6 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 2 of them is taught in the land’s second layer; they are told once that has shipped |

## The southern wilds

### 338. The Tents of Long Grass

| | |
| --- | --- |
| Existing | 3 people, 3 things, 4 activities |
| Improvements | the camp goes round four places, nine days at each (camp). driving in three hundred horses (drive). wrestling belts against six people (belts). guest beds, a knotted string for a book (felt). Taya, who makes felt and hide goods and drives the wagon (wool, wagon). a foal to win over (foal). the chief learns where the wood will be (rina) |
| Code | roams, course, spar, rooms, order, ride, care, stop, knows |
| Content | 1 activities, 1 ladders of opponents, 1 makers to order, 1 kept animals, 1 contests, 1 rides, 1 inns, 1 moving places, 1 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | thirty tents standing up and lying down is the client’s; until then only one site is built |

### 339. The Herder's Count

| | |
| --- | --- |
| Existing | 0 people, 4 things, 3 activities |
| Improvements | telling what sort of year a stone stands for (stones). the herd’s round, read from the smooth sides (road). sitting in the middle, four depths (middle). notches and a groove that knowledge from other lands explains (notches, limping) |
| Code | judge, marks, solve, dwell, knows |
| Content | 1 activities, 1 things to know, 1 grounds to sit at, 1 eyes to train, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 340. Broken Oath Cove

| | |
| --- | --- |
| Existing | 4 people, 3 things, 3 activities |
| Improvements | the barrel that is not herring, every day (barrels). whether there was a rock: the quarrel ends (rock). lamp oil for the lighthouse that has no sea (run). the sail store: made to order, boat work, supplies (needle, sails, store). berths in the hulk (hulk). round the cape by ship (ship). the parrot (parrot) |
| Code | guess, marks, solve, order, supply, rooms, ride, care, gift, craft |
| Content | 3 activities, 1 makers to order, 1 kept animals, 1 rides, 1 inns, 1 houses to supply, 1 new people, 2 new things |
| Models | needs a rock that shows at low water |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the stolen goods go back by themselves, one does not follow them |

### 341. The Drum Holes

| | |
| --- | --- |
| Existing | 0 people, 4 things, 2 activities |
| Improvements | five caves, each with its own answer to the sea: water, sand, note, echo, silence (cave1 to cave5). the four calls, learned from what can be seen (calls). reading the sand (sand). all five caves on the seventh wave (through). one low note, four depths (note). a sixth cave that opens to it (sixth) |
| Code | course, records, marks, solve, guess, dwell, depth, knows |
| Content | 3 activities, 1 things to know, 1 grounds to sit at, 6 new things |
| Models | needs a slab with sand figures; a pool with rings; thin stone straws |
| Layout | flagged, reached by knowledge (all water here: an islet of 24 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the sounds; everything can also be read by eye |

### 342. Shellback Strand

| | |
| --- | --- |
| Existing | 0 people, 4 things, 2 activities |
| Improvements | a turtle on her back (turned). reeds round four nests (fence). the old one with the harpoon mark (oldOne). why Cordhaven says that there is nothing here (secret). on the ledge without a light, three depths (dark). the nests in winter (nests) |
| Code | marks, give, care, choose, dwell, season, changed |
| Content | 3 activities, 1 kept animals, 1 grounds to sit at, 2 new things, 1 lasting changes |
| Models | needs a very large sea turtle, and one on her back |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 343. The Hall of Shared Breath

| | |
| --- | --- |
| Existing | 3 people, 3 things, 4 activities |
| Improvements | a real library of five books behind the trays (library). what a beast has said, each day (says). who leaves the baskets (basket). the pangolin (half). the healing pens to supply (pens). breathing with the hall, four depths, one of them from the seven pages of Willowmere (breathing). the craft of keeping beasts with Bo Lin (bo) |
| Code | library, study, guess, care, supply, dwell, craft, knows, standing |
| Content | 2 activities, 1 libraries, 5 books, 1 things to know, 1 kept animals, 1 grounds to sit at, 1 houses to supply, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 7 m under the vine gate, so it is cut deep into the hill; steep: the ground falls 5 m under the pen, so it is cut deep into the hill; steep: the ground falls 14 m under the pen, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the player’s own beasts are not nursed in the pens |

### 344. The Root Sage's Tree

| | |
| --- | --- |
| Existing | 1 people, 3 things, 2 activities |
| Improvements | the dry stream (thirst). one question, three answers (hand). sitting beside him, five depths (sitting). the cup in the root (cup). what he says to old Hundred’s way of sorting (sage) |
| Code | marks, nextDay, choose, dwell, knows, season |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 new things |
| Models | none missing |
| Layout | flagged, reached by knowledge (steep: the ground falls 8 m under the hollow tree, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 345. The Silent Sawyard

| | |
| --- | --- |
| Existing | 0 people, 4 things, 2 activities |
| Improvements | the tally book read by its margins (ledger). five more buildings to look into (bunk, smithy, stable, foreman, drying). what becomes of the yard: a nursery, a shelter, or nothing (after). beds in the nursery (nursery). planks thirty years late for Cordhaven (planks). a bench for windfall (bench). what the ledger shows in spring, and to whoever knows which way the wood goes (book) |
| Code | marks, choose, grow, bench, seat, changed, season, knows |
| Content | 3 activities, 7 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | no living tree can be felled here, on purpose |

### 346. Upperleaf

| | |
| --- | --- |
| Existing | 6 people, 3 things, 4 activities |
| Improvements | all eight bridges with a pot of soup (bridges). a basket line to Redcord, the Hall and the honey gorge (line). three kinds of bed (inn). carvers who work to order (carvers). a hanging basket of one’s own (water, garden). a doctor, a gardener and a letter runner (suyi, qing, zhou). an errand between the trees (brush), and somebody with a bad heart taken up two hundred and twelve steps, for a duck (honeyed). lying on the deck, three depths (moon) |
| Code | course, records, ride, rooms, order, grow, gift, dwell, knows |
| Content | 5 activities, 1 makers to order, 1 grounds to sit at, 1 rides, 1 inns, 3 new people, 3 new things |
| Models | needs a small basket hanging on a string line |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | forty homes stay shut but on the night of the moon. the library in the hollow keeps its one page: the land’s full library is at the Hall |

### 347. Cord's End

| | |
| --- | --- |
| Existing | 6 people, 3 things, 3 activities |
| Improvements | the dye in its right order (dye). cords to order, and the craft of the silk cord (cords, vat). who tied that cord (knots). the cord that somebody looks after at night (nameless). a bough for those who came back (lowBough) |
| Code | solve, order, craft, judge, marks, choose, gift |
| Content | 2 activities, 1 makers to order, 1 things to know, 1 eyes to train, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 348. The Gallery of Hands

| | |
| --- | --- |
| Existing | 0 people, 4 things, 2 activities |
| Improvements | what the painted beast will do next (lamp). eleven large hands and nine small ones, two caves (whose). a picture one must lie down for (low). the shelf of bones (bones). with the lamp out, three depths (dark) |
| Code | judge, marks, solve, dwell, knows |
| Content | 1 activities, 1 things to know, 1 grounds to sit at, 1 eyes to train, 4 new things, 1 lasting changes |
| Models | needs eleven painted hands; a row of dotted bones |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the painting that moves with the lamp is the client’s |

### 349. The Swallowing Green

| | |
| --- | --- |
| Existing | 0 people, 4 things, 2 activities |
| Improvements | crossing by the birds, eleven signs, and a safe way out by the rope (across, rail). whose the red glove was (glove). sitting on the floating meadow, three depths (afloat). the paved road below (under). spring and winter birds (pole) |
| Code | course, records, marks, choose, dwell, season |
| Content | 2 activities, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the firm places stay where they are laid, the words say that they wander |

### 350. Honeyglass Bank

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | the peddler of the evening: three of his pieces tried, and what becomes of him; he stays, and is another man (peddler). the piece that is warmer (warm). Second Uncle Aju’s polishing shed (aju, polish) |
| Code | marks, nextDay, choose, order, bench, gift, season, chose |
| Content | 2 activities, 1 makers to order, 2 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | amber itself is not an item yet, so nothing made of it can be carried off |

### 351. The Walking Grove

| | |
| --- | --- |
| Existing | 0 people, 3 things, 2 activities |
| Improvements | the wood goes round four places, four days at each (walk). after its tracks (trail). the one left behind (fifteenth, fifteen). between fourteen trees, three depths (among). the tents and other lands can use what is learned here |
| Code | roams, marks, solve, dwell, stop, knows |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 moving places, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 6 m under the walk tree a, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | its slow climb over the years is told, the four sites stay the same |

### 352. The Barrow of the Wood's Bride

| | |
| --- | --- |
| Existing | 0 people, 4 things, 3 activities |
| Improvements | the dance that she wove into it, tapped out on her loom by hand, best kept (dance). the bed of leaves and the store room, so four rooms (leaves, larder). fresh leaves for him (bed). the Paper Procession was here (white, paperChair). her loom works for you (loom) |
| Code | marks, choose, craft, knows, changed, course |
| Content | 3 activities, 3 new things, 1 lasting changes |
| Models | needs forty paper cups; a slate |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 353. The Honey Hunters

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | packing the smoke pot (pot). five combs along the ledge (cliff). nine leaves: who gets what (share). the dark honey goes into a dumpling for the forest: laid on the last post, and one does not turn round (yam). friendship with Yan Shan (yan) |
| Code | solve, course, records, craft, gift, season, next day |
| Content | 3 activities, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | honey from the cliff goes to the kitchens, one’s own comes from the craft of bees |

### 354. The Oyster Racks

| | |
| --- | --- |
| Existing | 3 people, 3 things, 2 activities |
| Improvements | the tide goes out twice a day and comes back (stake). nine racks before the water is back (racks). what rattles in the crooked pearl: three sisters, three secrets, and a choice (rattle). forty with pepper for the cove (smoke). three sisters to supply (netmend). the raft (raft) |
| Code | course, records, order, supply, ride, gift, season, knows, choose, chose |
| Content | 3 activities, 1 rides, 1 houses to supply, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 5 m under the long house, so it is cut deep into the hill; reach must be 83 (it is 82)) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | the water itself is still missing in the world; the words now say when it is out |

### 355. Redcord Watch

| | |
| --- | --- |
| Existing | 2 people, 1 things, 1 activities |
| Improvements | what the wood says this morning (signs). eleven posts, and a cord from the other side (round). horn, boots and hat to borrow (hooks). a store for whoever comes out without trousers (stores). Guide Gu Yunxi: arrows, and three ways in (gu, bows, track). the board of warnings by season (signs board) |
| Code | guess, marks, borrow, supply, order, ride, knows, season |
| Content | 2 activities, 1 makers to order, 1 lenders, 1 rides, 1 houses to supply, 1 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | hunting requests stay on the notice board that is there |

### 356. Cordhaven

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | handcarts as ships, against the harbour master’s watch (berth). a parcel for the next harbour, and an answer (freight). the packet boat (packet). a cargo book (cargo). Captain Dough: bakery and a counter (baker, galley). berths one to seven are taken (quay) |
| Code | course, records, marks, choose, ride, supply, order, trade, gift |
| Content | 2 activities, 1 makers to order, 1 contests, 1 rides, 1 houses to supply, 2 new people, 1 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | it still has no sea, on purpose: that is what the place is |

### 357. Reedmere

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | what four hundred frogs mean (frogs). the right tuft, in the winter only, when the sickle on the stake has its cork off (sickle, cut). who washes the bowl (bowl). four quarters of the mere, and spring when nobody cuts (plots). Mrs Sang: mats, bamboo work, supplies, a punt (sangwife, mats, shed, punt) |
| Code | judge, guess, marks, choose, order, craft, supply, ride, season, hidden |
| Content | 2 activities, 1 makers to order, 1 things to know, 1 eyes to train, 1 rides, 1 houses to supply, 1 new people, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 358. The night of the moon

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Doors to knock at, where there are two lamps (visits). A bowl with the moon in it to sit by. A family that is out visiting, and Xiaodeng’s count of the lamps. a lamp in every window (moonLamps). three households, half a cake (visits). the mayor looks down (mayor). the moon below, on the deck (moon) |
| Code | spots/more/southernWilds.ts, people, things: seat, asks, event, marks, again, dwell |
| Content | - |
| Models | none missing |
| Layout | visitorTree by the garden, moonBowl by the deck; forty windows and eight bridges lit on that night; three doors that open |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | only three of the forty homes can be visited |

### 359. Wrestling day

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Three falls against six, by how far one has come up the ladder of belts (belts, day). How to fall down, by the smith’s boy (fall), and a pole that stays. three falls on the day, against five others (day). the ring with its four pails (ring). a tent peg with your name for the top of the belts (belts). Muren’s mother has heard of it (muren) |
| Code | spots/more/southernWilds.ts, people, tasks: solve, leaves, contest, spar, event, won |
| Content | - |
| Models | none missing |
| Layout | smithsBoy and ringPole by the pen; a rope ring by the foaling pen |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 360. Harbour day

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A market on the meadow, a race of six vessels round the pumpkin (regatta), passengers and freight from then on. A carter who sails on land, and what she sells. once round the pumpkin, against four vessels (regatta). the roadstead full of visitors, the cove’s cart among them (roadstead). a counter for that one day, with goods that the town has at no other time (awning) |
| Code | spots/more/southernWilds.ts, people, trade, contest, event, course |
| Content | - |
| Models | none missing |
| Layout | cartSailor by the quay; a raft on wheels, a felt wagon and a cart with a black sail on the meadow; Spots for: awning, baker, roadstead, fleet, keelLaid; Marks for the new tasks: castOff, point, swell, pumpkin, poles, cow, berth, fast, load, cove |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | passengers of the day are only told of |

### 361. Southern Wilds rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 10 sentences more beside the first one for each place, told only while they are true: where the grove and the camp stand, ways in the trees, and the habits of beasts. 2 of them open a question at the place, 5 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 1 of them is taught in the land’s second layer; it is told once that has shipped |

## Scorched ember wastes

### 362. The Pill Terraces

| | |
| --- | --- |
| Existing | 6 people, 3 things, 3 activities |
| Improvements | The small furnaces are a bench for alchemy. The library of failed recipes: three floors, four books, one of them torn, one chained; the second floor opens after reading by the door, the third to inner disciples (pillTerraces.failed). “A fire kept for a pill” is learned there, and asked for at the furnaces and by Elder Gao Bai. Old Hand Shi brews six pills to order (pillTerraces.shiOrders). Banking thirty furnaces against the clock (pillTerraces.thirty), and which of five lids will go off (pillTerraces.lids). Two new people, the librarian and Old Hand Shi |
| Code | library, topic, bench, order, course, records, gift, contest |
| Content | 2 activities, 1 makers to order, 1 libraries, 4 books, 1 things to know, 1 contests, 2 new people |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 5 m under the sleeping hall, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | That the terraces look like a sect on five steps is the layout’s and the kit’s |

### 363. The Ember Vents

| | |
| --- | --- |
| Existing | 4 people, 3 things, 3 activities |
| Improvements | Telling what a vent will do (emberVents.which), which teaches the sign of it. Sitting between two vents, four depths; the third asks for that sign, the last for the Throat. Taking the crust off the lips between two breaths, paid with a refining stone. An empty booth with an earth fire, a bench for alchemy. A flag stands at the vent that will spit, once the eye is good |
| Code | judge, dwell, bench, topic, changed |
| Content | 1 activities, 1 things to know, 1 grounds to sit at, 1 eyes to train, 2 new things, 2 lasting changes |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 6 m under the furnace, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Pills are no better at the vents than elsewhere, and the text says so |

### 364. Salamander's Ember Tomb

| | |
| --- | --- |
| Existing | 1 people, 2 things, 2 activities |
| Improvements | Three bundles of slips under the old flow; the cook’s teach “How an ember is carried” (salamandersEmberTomb.chest). The first stair, down from white step to white step, as far as one can bear (salamandersEmberTomb.stair). The school’s sitting stones, four depths. Following a wet-footed salamander to her eggs, with a choice. The last of the old school’s fire hands on the Ember Seed art |
| Code | library, topic, course, dwell, records |
| Content | 3 activities, 1 libraries, 3 books, 1 things to know, 1 grounds to sit at, 3 new things |
| Models | needs salamanderNest: a black salamander as long as a boat, red in its cracks, with nine eggs behind a step |
| Layout | flagged, reached by path (steep: the ground falls 8 m under the cinder gate old, so it is cut deep into the hill; steep: the ground falls 15 m under the ember gate top, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The fight in the ruin itself is the dungeon’s |

### 365. The Grotto Door

| | |
| --- | --- |
| Existing | 4 people, 3 things, 2 activities |
| Improvements | What earlier visitors left, as an investigation with a choice. The boy’s drum tells where the rock is thin. The light on the floor, three depths: who the seal keeps out. The ledge can be sat on once the nest is known, and says something new in spring |
| Code | dwell, season |
| Content | 2 activities, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | clean, reached by realm |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The cave behind the door stays as it is, open every eight hours |

### 366. The Ash Painter's House

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | The hill in one line: seven points with a steady hand, over the wet paper, and three tiers (ashPaintersHouse.ridge); at the last one’s own sheet hangs by the wall. Finding the grey that is missing, paid with ink. Ink pressed to order. A portrait for a mother who cannot climb, carried to her door. What the wet wall shows of his brother, after which the wall changes |
| Code | order, delivery, changed text, course, records, changed |
| Content | 4 activities, 1 makers to order, 1 lasting changes |
| Models | needs wallBoys: a white wall with two small charcoal boys in the middle and a sea begun round them |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No drawing of the player’s own |

### 367. The Throat

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | Nine posts as far as one can bear, the best kept on the warden’s board (throat.posts). The warden’s chair as a ground of pressure, four depths. Turning back counts, and is said to |
| Code | course, records, dwell, topic, changed |
| Content | 1 activities, 1 things to know, 1 grounds to sit at, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by realm |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 368. Warm Snow Hermitage

| | |
| --- | --- |
| Existing | 6 people, 2 things, 3 activities |
| Improvements | Two benches, snow and ash, three depths each; the last of each asks for the other. Four cells to sleep in, one where nobody speaks, and a guest book. Zeng Lu takes wood as a gift and says more as he trusts |
| Code | dwell, rooms, gift, bond |
| Content | 2 grounds to sit at, 1 inns, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 6 m under the hall, so it is cut deep into the hill; steep: one in 2.2 across the whole of it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Snow and ash falling side by side is the client’s |

### 369. Ash Crane Rookery

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | The crane from the ninth egg can be fed and sat with (ashCraneRookery.sideways). What is the matter with one of them: five signs. Nests in summer and winter differ, and there are lines for spring. What Cloudpiercer knows of wind and Ghostlight of cranes helps Lin Que |
| Code | care, season, knows, changed |
| Content | 2 activities, 1 kept animals, 1 new things, 3 lasting changes |
| Models | needs craneChicks: three grey ash crane chicks in a nest of slag and twigs; cranesFlying: a long line of ash cranes going up |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 370. The Barefoot Mile

| | |
| --- | --- |
| Existing | 4 people, 3 things, 3 activities |
| Improvements | The mile alone, from flag to flag to the bench, five tiers, the last of them fire (barefootMile.walk). Turning round is the lesson: whose feet have had enough. Tubs for before and after. What is known of dunes moves the fourth flag |
| Code | course, records, pool, knows |
| Content | 2 activities, 1 baths, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 371. Ashen Wanderers' Fire

| | |
| --- | --- |
| Existing | 5 people, 2 things, 3 activities |
| Improvements | The camp moves between three places every five days (ashenWanderersFire.camp), with people met at only one of them. Four opponents by the log, who practise stopping somebody (ashenWanderersFire.log). The fire as a bench for cooking; gifts for Gan. The eight names; down to the water past a sleeping salamander, standing still whenever Old Pan’s arm is up (ashenWanderersFire.signs, no longer a guess). The drums of the Southern Wilds |
| Code | roams, spar, bench, gift, knows, stop |
| Content | 2 activities, 1 ladders of opponents, 1 moving places, 2 new people, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | “How a drum is heard far off” waits for the Southern Wilds to be written |

### 372. Twin Basin Baths

| | |
| --- | --- |
| Existing | 5 people, 2 things, 3 activities |
| Improvements | Five basins from cold to far too hot, two with herbs (twinBasinBaths.basins). The wall between them, three depths, the last tied to the hermitage. The rest hall: two beds and a guest book. Washing the miners’ mule |
| Code | pool, dwell, rooms |
| Content | 1 activities, 1 grounds to sit at, 1 inns, 1 baths |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 10 m under a hot pool, so it is cut deep into the hill; steep: the ground falls 8 m under a hot pool, so it is cut deep into the hill; steep: one in 2.6 across the whole of it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 373. Leeward

| | |
| --- | --- |
| Existing | 5 people, 3 things, 3 activities |
| Improvements | Qu Jing teaches the tea craft after a first batch has been made well; the bushes give the leaf, the loft is a bench. Cloths over the bushes before the ash, so quietly that nothing is rustled. Pouring a cup. Bi Yun puts things up to order; the village buys what the tea travels in. Ash carried to the roots, in what Qu Jing says and what the sheds want |
| Code | craft, raw, order, supply |
| Content | 3 activities, 2 makers to order, 1 houses to supply, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | For Hand the tea craft wants tea paper and pale honey from other lands |

### 374. False Light Shore

| | |
| --- | --- |
| Existing | 4 people, 2 things, 2 activities |
| Improvements | Working the shutter for a ship: nine, and three, by rhythm (falseLightShore.shutter); a skipper then comes in by it one day in three. The lamp is moved to where the channel is, in the right order; it stays there. Fetching people out of the surf |
| Code | changed, course |
| Content | 3 activities, 1 new people, 1 new things, 3 lasting changes |
| Models | none missing |
| Layout | flagged, reached by path (all water here: an islet of 63 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Ships are not seen to steer by it |

### 375. The Buyers’ Yard

| | |
| --- | --- |
| Existing | 3 people, 2 things, 1 activities |
| Improvements | Eight baskets to accept, take for less, or refuse (pillGate.scales). What the valley buys, with thanks by rank (pillGate.store). A side hatch for those on the short list |
| Code | judge, supply, supplied |
| Content | 1 eyes to train, 1 houses to supply, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The hatch’s prices are the market’s |

### 376. The Sick House

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | One bed, and three on the bench: whom to give it to, and in the morning one sees what came of it (pillSick.bed); the stoker among them is met again, changed by the answer. Medicine to order. Walking with a disciple to the window. The night round with a shaded lamp, bed to bed on the breath (pillSick.lamp) |
| Code | order, topic, choose, nextDay, course |
| Content | 3 activities, 1 makers to order, 1 things to know, 2 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 377. The Outer Court

| | |
| --- | --- |
| Existing | 2 people, 2 things, 1 activities |
| Improvements | A furnace and a kitchen corner to use, lessons with Senior Sister Shu. An outer examination every ten days, with three questions (pillOuter.exam). Sharing out the herbs. A bunk and a guest book in Dormitory Three |
| Code | bench, contest, rooms, gift |
| Content | 2 activities, 1 contests, 1 inns, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The examination raises nobody in rank: that is the sect’s own rule |

### 378. The Thousand Furnaces

| | |
| --- | --- |
| Existing | 2 people, 3 things, 2 activities |
| Improvements | A bench on the first floor, and one’s own furnace while its key is lent (pillFurnaces.keys). Commissions with Alchemist Dou. The fires seen from the stair, four depths. Reading ash with Auntie Hong |
| Code | bench, borrow, lent, order, dwell, judge |
| Content | 1 makers to order, 1 grounds to sit at, 1 eyes to train, 1 lenders, 1 new people |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 13 m under the pill furnace tower, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No furnace makes a better pill than another |

### 379. The Herb Terraces

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | A bed of one’s own after the water has been let down rightly, and a warm bed after the mats. Seven steps of water; mats before the ash. Su Heban wants to hear of books read elsewhere, in Azure Cloud and at the Hall of Small Names, and reads them to the beds |
| Code | grow, hidden, changed, studied |
| Content | 2 activities, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 9 m under a house, so it is cut deep into the hill; steep: the ground falls 7 m under the pill terrace a, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 380. The Testing Court

| | |
| --- | --- |
| Existing | 2 people, 2 things, 2 activities |
| Improvements | Eight pills without a label, judged by eye and nose (pillTesting.grey). A tested drop, with what may happen said before and a way to say no. How a poison is told by looking |
| Code | judge, topic |
| Content | 1 activities, 1 things to know, 1 eyes to train |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The drop leaves no effect behind |

### 381. The Elders’ Court

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | The bottle whose label does not agree with its pill. A second opinion with Elder Lu. The elders’ own pills to order. The wall of bottles, three depths; gifts for Mother Kong |
| Code | order, dwell, gift, bond |
| Content | 2 activities, 1 makers to order, 1 grounds to sit at, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 382. The Flame Vault

| | |
| --- | --- |
| Existing | 1 people, 2 things, 1 activities |
| Improvements | Everybody may look through the gate; seven lines inside for inner disciples (pillVault.near). The old flame, three depths; the second asks for the ember of the Tomb. A bench at a taper of the flame for those of rank |
| Code | dwell, course, records, knows, sectRank |
| Content | 1 activities, 1 grounds to sit at, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 5 m under a cottage, so it is cut deep into the hill; steep: the ground falls 11 m under the pill flame vault, so it is cut deep into the hill; steep: one in 2.4 across the whole of it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 383. Cinderforge City

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | The day of the ninth hammer, every nine days (townCinderforge.nine). Things cast to order; an anvil to use. The ore cart to five places. The stilt house: two rooms, a guest book, what forty families are short of. The whole street with a bucket, against the clock. Pouring in twos; a stoker’s sleep. Five new people |
| Code | contest, order, bench, ride, rooms, supply, course, records |
| Content | 3 activities, 1 makers to order, 1 contests, 1 rides, 1 inns, 1 houses to supply, 4 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The auction of the city is not promised in places.json, so the caller only calls |

### 384. Slagfoot

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | A heat of one’s own: what the old heap tells, laid in order, and then tapped in time (townSlagfoot.heat). A hearth to use, ore smelted to order. What the old heap still holds, paid with ore. Iron from a bog, for those who know of it |
| Code | bench, order, knows, solve |
| Content | 2 activities, 1 makers to order |
| Models | needs slagHeapWall: a small wall of blue slag round two leeks |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 385. Cooling Ford

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Three places in the cold water. Towel and hat to borrow. Cooling somebody down in the right order. Cold water carried to Cinderforge. The second place on the rock, in three depths; the last for whoever has sat in the snow at the hermitage (townCoolingFord.rock) |
| Code | pool, borrow, delivery, water, dwell |
| Content | 2 activities, 1 grounds to sit at, 1 lenders, 1 baths |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Neither towel nor hat changes the heat of the Wastes |

### 386. Emberhook

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The green lamp to borrow; a scorpion behind the pot that comes to trust one, and teaches what claws mean (townEmberhook.mother). Milking for the valley; antidotes to order |
| Code | borrow, lent, order, topic, care, hidden |
| Content | 1 activities, 1 makers to order, 1 things to know, 1 kept animals, 1 lenders, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The scorpions on the walls are the client’s |

### 387. Saltash

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The third pan backwards, as far as it holds (townSaltash.back). Which heap may go on the table, bought and tasted at Little Yan’s shop (townSaltash.grade, no longer a guess). Whose tracks cross the pan at night, over two days; two lanterns stand there afterwards. What the salt sheds want. The buyer from the coast stays on after his night on the pan, and knows a good shutter hand when he has sailed by it |
| Code | course, records, supply, changed, trade |
| Content | 3 activities, 1 houses to supply, 1 new people, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Salt itself is no goods of the game yet |

### 388. The brewing contest

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Brewing against others, by one’s alchemy and what one decides on the day (brewing). The winner of the last time, who has come to watch and cannot. Granny Ku says what she judges by. The brewing contest on its day, with three decisions, five rivals and alchemy as the measure (pillTerraces.brewing) |
| Code | spots/more/emberWastes.ts, people, asks, contest, event |
| Content | - |
| Models | none missing |
| Layout | lastYear by the failed pills |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The explosions are the client’s |

### 389. The leaving at Ash Crane Rookery

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Three places to see it from (standing), and a rock to lie down on. A woman from Kunlun who knows them from the other end. What Lin Que says when they are gone. The other half of the sky, on the leaving morning: standing under them, then saying in what order they went (ashCraneRookery.right). cranesFlying is shown on that day |
| Code | spots/more/emberWastes.ts, people, things: seat, tasks: marks, says, event, changed |
| Content | - |
| Models | none missing |
| Layout | fromAway by the book, flatRock by the hide; Marks hide, ridge, below; Marks edge, hush, over |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The cranes going up are the client’s (cranesRising). Their flight is the client’s |

### 390. The first leaf at Leeward

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | One leaf each, and who has the first cup (firstPick), a tin of that day, pouring it (pour). A clerk who has come for a pound, and gets four ounces. On the day the first leaf stands on the bush: one leaf each, and who has the first cup (leeward.firstPick). A tin of it to order, that day only |
| Code | spots/more/emberWastes.ts, people, event, order |
| Content | - |
| Models | none missing |
| Layout | teaClerk by the loft; Spot for the first bushes |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 391. Ember Wastes rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 10 sentences more beside the first one for each place, told only while they are true: furnaces, vents that spit, contests and the days on which things are done. 1 of them open a question at the place, 6 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 1 of them is taught in the land’s second layer; it is told once that has shipped |

## Leviathan coast

### 392. The Sheltered Garden

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | The garden shuts itself against the wind: seven of eleven slats to mend (shelteredGarden.slats). Pollinating by hand where the bees do not go; a log hive. A bed of one’s own once the wall is whole. Whose hands the gardener has, with a choice (shelteredGarden.hands) |
| Code | grow, leave, changed |
| Content | 3 activities, 3 new things, 1 lasting changes |
| Models | needs slatGate: a gap in a stone wall hung with eleven black wooden slats on pins, four shut and seven loose; and the same with all shut (slatsWhole) |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Whose garden it was is not said, as the rules ask |

### 393. Driftrow

| | |
| --- | --- |
| Existing | 5 people, 2 things, 3 activities |
| Improvements | Collecting is there already (driftrow.tide). Sorting timber into house, boat, shelf and stove, nine pieces (driftrow.timber). A yard with benches for boats and for sawing; Zhou makes planks and parts to order. Mending a roof after a storm, paid with a plank. What the village is short of; a lane, then lamps and a rail, then a door appear with it (driftrow.street) |
| Code | judge, craft, bench, order, supply, supplied, changed |
| Content | 2 activities, 1 makers to order, 1 eyes to train, 1 houses to supply, 3 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Driftwood is no goods of the game: spirit wood and ironwood stand for it |

### 394. The Ship on the Hill

| | |
| --- | --- |
| Existing | 1 people, 3 things, 3 activities |
| Improvements | Crew quarters with hammocks to sleep in, a shelf of two books, the hold, and the way under the keel. How she got up there: four traces and a finding (shipOnTheHill.dent). Under the ship one learns “How an old keel was laid”. The hold, three depths; the cat is found; a badge that the Battlefield explains |
| Code | rooms, library, dwell, topic, knows, gift |
| Content | 3 activities, 1 libraries, 2 books, 1 things to know, 1 grounds to sit at, 1 inns, 4 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The hull’s inside is the kit’s to build |

### 395. The Woman Who Fishes Without a Line

| | |
| --- | --- |
| Existing | 1 people, 1 things, 2 activities |
| Improvements | The dry place beside her, four depths: sitting opens the second, the tea the third, holding the rod the fourth. Once, the rod itself, after which fish bite better for an hour (womanWhoFishesWithoutALine.rod). She still says next to nothing |
| Code | dwell, blessing |
| Content | 1 activities, 1 grounds to sit at, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by flight |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | What she teaches as a hidden master is the game’s own |

### 396. The Weighing House

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | The great scale, feeling a false weight and the weighing of five are there already. Nine things out of the sea: worth, use, somebody’s, or false (weighingHouse.salvage). Two men and one fish: why a weight is disputed. A glass and a small balance to borrow; a stove to use; gifts for Big Shun |
| Code | judge, borrow, bench, gift, topic |
| Content | 1 activities, 1 things to know, 1 eyes to train, 1 lenders |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No stones are gambled: the shelf of cut stones stays a shelf. What is found by the player is not itself valued here |

### 397. The House Under the Pines

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | The family’s chest: the house book, the throw, and a page that opens once all five have spoken (houseUnderThePines.chest). Five in a boat: they go out again, and it looks at them, with a choice (houseUnderThePines.launch). Who is who, from Old Yu; a child who has found the sea |
| Code | library, gift, seen |
| Content | 1 activities, 1 libraries, 3 books, 1 new people |
| Models | needs turfRoof: a low roof of growing turf for the six houses |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The leviathan’s eye is the client’s |

### 398. The Shed Skins

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | Reading a skin: five kinds of year (shedSkins.read). The small serpent can be fed and sat with, and puts in a word with the great ones (shedSkins.lanyard). Sitting by a sleeper, three depths. What the monks of the jungle say of polite serpents |
| Code | care, dwell, bond, knows |
| Content | 1 activities, 1 kept animals, 1 grounds to sit at, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 399. The Third-Tide Cave

| | |
| --- | --- |
| Existing | 0 people, 2 things, 2 activities |
| Improvements | Notches that say when the water comes, and what to do if one is late. A chamber behind the cradle, on the third day, with a dry ledge as the way out if one is cut off (thirdTideCave.further). Beside the cradle, three depths. The tide and the moon explain the third line |
| Code | dwell, knows, every third day |
| Content | 1 activities, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The sea does not move: the way is open by the day, and a clock runs |

### 400. The Street Behind the Gate

| | |
| --- | --- |
| Existing | 0 people, 4 things, 2 activities |
| Improvements | How far down the street on one breath, lamp by lamp (streetBehindTheGate.breath). Wiping the lamps, with somebody else who does. The fifth house, a school with two books in its desks. The day it stops: an investigation with a choice. The lamps are jade, for whoever knows its sound |
| Code | course, records, library, topic, knows |
| Content | 3 activities, 1 libraries, 2 books, 1 things to know, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Swimming itself is the client’s |

### 401. Standing Water

| | |
| --- | --- |
| Existing | 4 people, 2 things, 4 activities |
| Improvements | All twelve posts as a course with five tiers, one’s best kept on the board (standingWater.posts). Eight waves to read (standingWater.sets). Four partners in the shallows (standingWater.pupils). “How a tide is told beforehand” is taught by Kang (standingWater.tell). One’s furthest post, four depths |
| Code | course, records, judge, spar, topic, dwell |
| Content | 2 activities, 1 ladders of opponents, 1 things to know, 1 grounds to sit at, 1 eyes to train |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 402. Blue Fire on the Pines

| | |
| --- | --- |
| Existing | 1 people, 1 things, 2 activities |
| Improvements | Old Shan has been wrong nineteen times and no longer dares: look at four signs for him, and decide about the flag; five boats answer in the morning, and he is another man afterwards (blueFireOnThePines.twentieth). Fetching somebody off the ridge in a storm, round by the hollow, paid with the branch that came down. Between the light and the thunder, three depths. Warning Gullwatch and sitting it out are there already |
| Code | dwell, topic, changed, choose, next day, chose |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 lasting changes |
| Models | needs blueFlames: small blue lights on the tips of the pines, in a storm |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The lights and the lightning are the client’s |

### 403. The Man Who Owes a Boat

| | |
| --- | --- |
| Existing | 1 people, 1 things, 5 activities |
| Improvements | The five stages, Driftrow’s ribs, the apology, the name and the launch are there already, each with its model. A ride to four places, always round by the left (manWhoOwesABoat.left). Finding the leak; his tools as a bench for boats. He puts in the peg that he had left over, if one knows about keels |
| Code | ride, craft, knows, gift |
| Content | 1 activities, 1 rides |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Which way the boat turns while it moves is the client’s |

### 404. Tidewatch Harbour

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | The coaster to six places; a pilot, a chandler, an innwife, a man who has been leaving for two years. Fishing from the pier and a stove as benches. Three rooms, a guest book. Meals and boat goods to order; what ships are short of (townTidewatch.quay). Bringing in a ship without a light |
| Code | ride, bench, rooms, order, supply, trade, knows |
| Content | 1 activities, 2 makers to order, 1 contests, 1 rides, 1 inns, 1 houses to supply, 5 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Passage to other lands is not built: the coaster stays on this coast |

### 405. Ribstead

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Gui Ya teaches bone carving after the comb; the heap gives whale bone; a bench for all. Who the street was: four traces and a finding (townRibstead.healed). Carving to order; buttons for Captain Lu. Under the ninth pair, three depths |
| Code | craft, raw, order, delivery, dwell |
| Content | 2 activities, 1 makers to order, 1 grounds to sit at, 2 new things |
| Models | needs streetBoard: a small board, “Grandmother Street” |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Household things of bone are few: the craft has knives, combs and brushes |

### 406. Dewfield

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Letting salt water out below and sweet in above (townDewfield.gate), after which there is a pond of one’s own. Snails by lantern, paid with a dew lotus. Leaves carried to Cook Barnacle. Lotus food and medicine to order. Three ducks come on trial once the gate and the snails are done; there are eleven in summer (ducks) |
| Code | grow, order, delivery, topic, season, after |
| Content | 3 activities, 1 makers to order, 1 things to know, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 407. Saltgrass

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Out to the bucket and back, against the clock (townSaltgrass.stakes). A pinch of salt down a hole, and quick: razor shells, seven holes, best kept (townSaltgrass.razors). Cooking on the step, and to order. Whoever can tell a tide reads the stakes. Widow Ning lives here once the apology is carried, and wants a rope |
| Code | course, records, bench, order, knows |
| Content | 3 activities, 1 makers to order, 1 new people |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The weeds of the flats are no goods of their own yet |

### 408. Stoneshelf

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Mrs Yan teaches the stone craft after the crumbs; shelf stone from the crack; a wheel to work at. Nine stones, wet and then dry, nothing staked (townStoneshelf.wet). Where to cut, by the line. Who has been underneath: the shelf is knocked on, with a choice. What cutters need |
| Code | craft, raw, judge, supply, topic, knows |
| Content | 2 activities, 1 things to know, 1 eyes to train, 1 houses to supply, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | For Hand the craft wants cane, a lamp wick and more from other lands |

### 409. Gullwatch

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | “When did you see him last?”: somebody has not come home, and he is found out of seven lines of the look-out’s book, by the gulls (townGullwatch.seen); it teaches why gulls are written down. Rowing out in a storm, counted out and in; nobody is paid for that. Whose the light in the south is, with a choice; a lamp answers it afterwards. A rock that is only a guess, for whoever can read a mended map |
| Code | changed, topic, knows, solve |
| Content | 3 activities, 1 things to know, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Ships are not seen to come nearer |

### 410. A house goes up at Driftrow

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A coal from every house for the new hearth (coal). A ship in a heap, to be laid out in the order it goes up (stages). The two whose house it is, before and after. What the house is called, and a lamp at it that stays. Raising and sorting are in the day’s own drafts. On that day also: a coal from every hearth for the new one, with a choice, and a place inside the door that is known as yours (driftrow.coal). Zhou has a line for the day |
| Code | spots/more/leviathanCoast.ts, people, things, tasks: solve, asks, leaves, event |
| Content | - |
| Models | needs houseFrameStages: a house of ship’s timber in four stages, lying, standing, ribbed, planked |
| Layout | newPair, timberHeap and houseLamp by the boards; Marks seven, patience, goose, hearth; an empty plot with four stones |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The house standing there in its stages is the client’s. The stages as one sees them are the client’s |

### 411. The crew comes aboard

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Four accounts of one night, to be told once from the beginning (night). All hands, with the whole old watch (allHands). The cook and the ship’s boy of those days, and what they say of the night. The watch bill, with a line more at the foot of it. The crew, the watch bill and the round of the deck are in the day’s own drafts. On that day also: four accounts of the night put into one (shipOnTheHill.night). Captain Lu has a line for the day |
| Code | spots/more/leviathanCoast.ts, people with asks, things, tasks: marks, event |
| Content | - |
| Models | none missing |
| Layout | shipsCook by the beans, cabinBoy and watchBill by the log; Marks lead, pumps, lamp, rail; Four people at the sea side rail |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 412. Market on the pier

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | The long table on the pier, by one’s fishing (table), and a merchant with something under a cloth. Four boxes of the night’s catch, one of them old, another one each time (fresh). A trader off a strange boat, with small fish. Telling the old box is in the day’s own drafts. The long table: a fishing contest with three decisions and five rivals on that morning (townTidewatch.table). A merchant with something under a cloth comes with the market. What lies on the long table is another catch in each season (nightCatch) |
| Code | spots/more/leviathanCoast.ts, people, trade, things, tasks: guess, contest, event, season |
| Content | - |
| Models | needs longTable: a table forty steps long on the pier, laid with fish |
| Layout | eastBoat and fourBoxes (was nightCatch) by the pier; Spot for the merchant by the pier; Spots for: pilot, chandler, innwife, waiting, elephant, nightCatch; Marks for the new tasks: cast, ship, bar1, bar2, berth |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The catch changes by season, not from one market to the next |

### 413. Leviathan Coast rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 10 sentences more beside the first one for each place, told only while they are true: tides, storms that are coming, caves and boats, and nothing of how the great one ends. 1 of them open a question at the place, 6 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 2 of them is taught in the land’s second layer; they are told once that has shipped |

## Mirage sands

### 414. Yongsha, the City Under

| | |
| --- | --- |
| Existing | 3 people, 3 things, 4 activities |
| Improvements | A full library of six books on three floors, one of them damaged, one behind the round hand of the marsh convent (yongsha.library). The corner stones can be read, and being able to read them teaches how one finds the way underground (yongsha.signs). The dyers’ street is found by them (yongsha.dyers). The mint strikes a coin (yongsha.mint), one of nine arches is tired (yongsha.roofs). A hidden room behind a wall that somebody leant on (yongsha.window). The lamp round against the clock (yongsha.round). A gift for the boy, and what he draws on the back of his list |
| Code | library, judge, topic, course, hidden, gift, bond, changed |
| Content | 5 activities, 1 libraries, 6 books, 2 things to know, 1 eyes to train, 3 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by knowledge |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | That all forty rooms can be entered is the client’s: the drafts use the first, second and third street, the mint, the library and the king’s room |

### 415. The Second Oasis

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | There already: it comes on one day in twelve, between nine and four. Three signs by which one sees whether it is really there, found by watching (secondOasis.signs). The edge of it, for whoever has fine enough senses. A place to sit with one’s back to it, in three depths (secondOasis.away). A row beside the beans, and gifts for the gardener, as reasons to come back |
| Code | topic, sense, hidden, dwell, grow, gift, bond |
| Content | 1 activities, 1 things to know, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 416. The Nine-Chain Kiln

| | |
| --- | --- |
| Existing | 3 people, 2 things, 4 activities |
| Improvements | A slate and the elder Hao say in plain words what each thing costs, before the lesson, the karma included. Refusing is worth something: three presents that one does not take (nineChainKiln.nothing). Tuning the ninth chain by ear (nineChainKiln.tuning). A night alone for whoever took the lesson, which makes some of it good (nineChainKiln.amends). Mrs Xi’s anvil; talk of fire and of embers with what other lands teach |
| Code | topic, bench, chose, knows |
| Content | 3 activities, 1 things to know, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 8 m under the nine chain kiln, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The nine chains sounding is the client’s |

### 417. The Red Awning People

| | |
| --- | --- |
| Existing | 5 people, 2 things, 4 activities |
| Improvements | Rides with the caravan to six places, the two by night only once one has walked a stage (redAwningPeople.string). A calf to be looked after (redAwningPeople.calf). The road stores are supplied, and in the end there is a peg for one’s coat (redAwningPeople.stores). How one is a guest, which is answered at Palm Gate (redAwningPeople.guest). Cousin Tie trades, and learns to count on a string; gifts for Grandmother Where |
| Code | ride, care, supply, topic, gift, bond, knows, changed |
| Content | 3 activities, 2 things to know, 1 kept animals, 1 rides, 1 houses to supply, 2 new things, 2 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 418. The House of Unpoured Glass

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | The craft of glass: Brother Chengzi teaches it, and the small furnace at the back fires the five pieces that want a fire (houseOfUnpouredGlass.furnace). Its sand comes from Glasswind. A first bubble blown (houseOfUnpouredGlass.blow). The tenth window, of which nobody knows whether there is a glass in it (houseOfUnpouredGlass.tenth). Brother Chengzi makes lanterns and pendants to order (houseOfUnpouredGlass.bench). A place to sit before the pot, in three depths (houseOfUnpouredGlass.pot) |
| Code | craft, leave, order, dwell, topic, eye |
| Content | 2 activities, 1 makers to order, 1 things to know, 1 grounds to sit at, 2 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 12 m under the glass field, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | How the pieces look is the client’s |

### 419. The Sand Reader's Tower

| | |
| --- | --- |
| Existing | 1 people, 3 things, 3 activities |
| Improvements | How a dune is read, a judged eye that teaches the topic (sandReadersTower.reading). Four shadows in one day (sandReadersTower.fourth). Where the map floor stops being true (sandReadersTower.floor). Lying under the stars, in three depths (sandReadersTower.sky). Her table for divination; the lens from the glass house stands on the deck afterwards |
| Code | judge, topic, dwell, bench, gift, bond, knows, changed |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 eyes to train, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 420. The Dune That Runs

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | The climb against the clock (duneThatRuns.run). The ridge with eyes shut, only on days of dust (duneThatRuns.far). A race every ninth day (duneThatRuns.letters). A stone that keeps the results |
| Code | course, records, contest, weather, knows |
| Content | 2 activities, 1 contests, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Sand that carries one down is the client’s: the drafts only say so |

### 421. The Cool Cellar

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | Three of the nine rooms to sleep in, and a guest book (coolCellar.nine). A cold shelf for one’s own jars. A game carried between two tables that do not speak (coolCellar.moves). Peng is read by everything but his face (coolCellar.peng); Madam Dong a second time, without the horse (coolCellar.second). Gifts for Old Ji, who knows how she could be beaten |
| Code | rooms, leave, gift, bond, contest, judge |
| Content | 3 activities, 1 eyes to train, 1 contests, 1 inns, 1 new things |
| Models | none missing |
| Layout | flagged, reached by path (steep: the ground falls 10 m under the caravanserai, so it is cut deep into the hill) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The shelf holds jars of the player’s own brewing; it is no general storage |

### 422. The Court of Small Foxes

| | |
| --- | --- |
| Existing | 0 people, 2 things, 3 activities |
| Improvements | The smallest fox can be won over (courtOfSmallFoxes.small). At the third rung it shows a hidden den, with the bell of the twelfth camel in it (courtOfSmallFoxes.bell, three ends). A hunter is sent home by what he is shown (courtOfSmallFoxes.hunter). How one tells which of two foxes is there |
| Code | care, bond, hidden, topic, knows, changed |
| Content | 2 activities, 1 things to know, 1 kept animals, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | flagged, reached by knowledge (reach must be 23 (it is 21)) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | How the foxes move is the client’s |

### 423. The Water Under the Sand

| | |
| --- | --- |
| Existing | 2 people, 3 things, 3 activities |
| Improvements | A plank that shows the channel, its seven shafts and its three ways out. By bucket and water to Ninewells, Green Edge and, later, the City Under (waterUnderTheSand.bucket). From the first shaft to the seventh against the clock (waterUnderTheSand.walk). Where a cup gets away (waterUnderTheSand.leak). Through the tenth sluice to Yongsha (waterUnderTheSand.tenth). What the keepers knock (waterUnderTheSand.words) |
| Code | ride, course, records, topic, hidden, water, chose, knows, changed |
| Content | 4 activities, 1 things to know, 1 rides, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Flowing water is the client’s |

### 424. The Diggers' Camp

| | |
| --- | --- |
| Existing | 4 people, 2 things, 3 activities |
| Improvements | Digging in the right order, with a brush (diggersCamp.pit). Old, new or both, a judged eye (diggersCamp.shards). Reading a lid that has no beginning (diggersCamp.tablet). Whose the bronze horse is, with three ends (diggersCamp.whose). Tiny makes pots as himself (diggersCamp.tiny) |
| Code | judge, order, topic, bond, knows, changed |
| Content | 3 activities, 1 makers to order, 2 things to know, 1 eyes to train, 1 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | That the winch turns is the client’s |

### 425. Ninewells Oasis

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | An outfitter by day, who trades and lends three things for the sands (townNinewells.kit). An inn, asleep by day and on the roof by night (townNinewells.roof). What goes into the bag last (townNinewells.pack), and what each of the nine wells tastes of (townNinewells.wells). The girl with the well keys says how the water stands, by what was decided under the sand |
| Code | newPeople, borrow, rooms, trade, topic, chose |
| Content | 4 activities, 2 things to know, 1 lenders, 1 inns, 3 new people, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 426. Palm Gate

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Camels are entered under their true names (townPalmgate.book). A man who came in round the side is looked for (townPalmgate.missing). Rides to five places (townPalmgate.strings). The rights of a guest are honoured here |
| Code | ride, newPeople, knows, changed |
| Content | 2 activities, 1 rides, 1 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 427. Potters’ Shade

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Potter Sha Lan teaches clay and makes jars to order (townPottersShade.shelf). A pit to fire one’s own pieces in. The wheels are supplied, with blue clay among other things (townPottersShade.clay). Eleven full jars to Ninewells (townPottersShade.cart). She talks about the Blue Bowl Kiln with whoever has learned its fire |
| Code | craft, order, leave, supply, task order, knows, changed |
| Content | 1 activities, 1 makers to order, 1 houses to supply, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No jar of water is an item of its own: that would need the shared goods list. The link with the Blue Bowl Kiln is talk and clay, not a standing trade |

### 428. Glasswind

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Sand for the craft of glass is had here and nowhere else. Grading sand, a judged eye (townGlasswind.sand). Laying out the cloth at dusk (townGlasswind.dusk). The finest is carried to the glass house (townGlasswind.cart) |
| Code | raw, judge, topic, task order, made |
| Content | 2 activities, 1 things to know, 1 eyes to train, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 429. Saltferry

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | The raft takes one across the salt to three places, in the early hours (townSaltferry.raft). Poling it oneself, by nine posts (townSaltferry.pole). A slate that says where the salt bears |
| Code | ride, course, records, season, lent, knows |
| Content | 1 activities, 1 rides, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The raft moving is the client’s |

### 430. Green Edge

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Whose turn cannot wait, read from the fields (townGreenEdge.bowl). Ninewells wants a share of the water: three answers, each to be seen afterwards on the board, on the fields and in what the judge says (townGreenEdge.tenth). A corner to grow something in |
| Code | chose, changed, grow, hidden |
| Content | 2 activities, 2 new things, 3 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Drier or greener fields are only words and one model so far |

### 431. New year under the red awning

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A table with a gap for something from where one has been (supper), and Mother-in-Law with bells on (dress). A cousin from Saltferry, and what became of the salt. On the day: the camp has its cloths up, a cloth with forty dishes lies there. Mother-in-Law is dressed (redAwningPeople.dress). One puts down something from where one has been (redAwningPeople.supper). The day itself is with the days’ helper |
| Code | spots/more/mirageSands.ts, people, event, hidden, changed, give |
| Content | - |
| Models | none missing |
| Layout | saltCousin by the pole; A spot for the long cloth, under the awning |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity, seeing it, the packed game |

### 432. The long shadow play

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | The front row, that has to help (front), and the lamp and the hands (sticks). Handing up the next figure, by places of the land that one knows (figures). A cook who has been to all of them. On the evening: a place in the front row, where one helps (townNinewells.front). One holds the camel oneself (townNinewells.sticks). Shadow Man Bi is told what was found in Yongsha, at the Second Oasis, among the foxes and at the dune, and new plays come of it |
| Code | spots/more/mirageSands.ts, people, things, tasks: guess, event, hidden, did |
| Content | - |
| Models | none missing |
| Layout | fromTheDune and flatPeople by the sundial; A spot for the front row |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Shadows that move on the sheet are the client’s |

### 433. Chess at noon

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Six boards at once, with moves to choose, by what one has learned to see (chessDay). Two others to play before that, one who takes everything (greedy) and one who takes nothing (careful). A girl with a slate, and a board on the wall that stays. Six boards on the day, against five opponents from weak to strong (coolCellar.chessDay). How well one does hangs on an eye for nine positions, which is practised on other days (coolCellar.eye). Peng and Madam Dong as opponents in between. Whoever wins has a name on the slate |
| Code | spots/more/mirageSands.ts, people, things: after, tasks: solve, leaves, contest, judge, event |
| Content | - |
| Models | none missing |
| Layout | girlPlayer by the ice well, cornerBoard and chessSlate by the board; Six boards in the common room |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | There is no board on which pieces are moved. What it would take: a new kind of work (board) beside the sixteen there are; a definition for a position (nine files by ten ranks, whose turn, what counts as won); rules for the legal moves of the seven kinds of piece, check, and the two generals facing; an opponent that looks two or three moves ahead, with a strength for each of Peng, Madam Dong and the five of the day; a place in the save for a game left standing, with a migration; and in Unity a board one can point at, with pieces to pick up. The nine positions of the eye could be used on it as they are. The owner should say whether it is wanted |

### 434. Mirage Sands rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 10 sentences more beside the first one for each place, told only while they are true: dust that is coming, where the wells and camps are, diggings and stars. 1 of them open a question at the place, 6 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 1 of them is taught in the land’s second layer; it is told once that has shipped |

## The thousand isles

### 435. The Unlit Steps

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | There already: a crossing watched, and the stern oar by night. Steering by what seven rocks do, with no lamp (unlitSteps.dark). Being taken along to Keelrest, Goldsteps and the hidden isle (unlitSteps.over2). A shoe left behind is matched to its foot (unlitSteps.pairs). Aunt Zhu’s shelf is supplied, and she can be given things (unlitSteps.feet). The skipper answers to the lamp being lit, to felt soles and to a landing that nobody knows |
| Code | course, topic, ride, supply, gift, lent, knows |
| Content | 2 activities, 1 things to know, 1 rides, 1 houses to supply |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Seeing less at night, and the boat moving, are the client’s |

### 436. Keelrest

| | |
| --- | --- |
| Existing | 5 people, 3 things, 4 activities |
| Improvements | Boats are taught here too, at Gong’s bench; whoever has a boat, from here or from Heronwatch, gets no second one, and he says so. What comes after what in a ship (keelrest.order), and pitch boiled to the right moment (keelrest.tar). The sail loft makes sails, nets and robes to order (keelrest.loft). The yard is supplied (keelrest.yard); Clerk She sells timber and parts. Bunks to sleep in, and a guest book (keelrest.bunks). Nail launches one of her own (keelrest.fleet) |
| Code | craft, order, supply, trade, rooms, newPeople, owns, knows, changed |
| Content | 5 activities, 1 makers to order, 1 inns, 1 houses to supply, 1 new people, 3 new things, 1 lasting changes |
| Models | none missing |
| Layout | flagged, reached by boat (all water here: an islet of 94 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Changes to one’s own boat are the three there already, at the mooring |

### 437. The House of the Quiet Oar

| | |
| --- | --- |
| Existing | 4 people, 3 things, 3 activities |
| Improvements | How an oar is made quiet (houseOfTheQuietOar.blade). Round the cove without a drop, by hand (houseOfTheQuietOar.drops). Listening for the boy (houseOfTheQuietOar.behind). Felt soles are lent, and are noticed at the Unlit Steps, at the Nine Posts and among the birds (houseOfTheQuietOar.soles). Rides by night to Netmend, the tomb, the lamp and the isle with no name (houseOfTheQuietOar.night). At the third rung with Mother Ruo there is something that the house does not shout about |
| Code | topic, course, borrow, ride, gift, bond, hidden |
| Content | 3 activities, 1 things to know, 1 lenders, 1 rides, 1 new things |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No oar is an item of its own: that would need the shared goods list |

### 438. The Tide-Lock Tomb

| | |
| --- | --- |
| Existing | 0 people, 4 things, 3 activities |
| Improvements | What the locks do when nobody is there, and the way out on top (tideLockTomb.fifth). The painted room, whose map only makes sense at half water (tideLockTomb.painted). What the navigator left: one of three things, each of use elsewhere (tideLockTomb.berth). His logbook then stands in the school’s library |
| Code | hidden, knows, library, keep |
| Content | 3 activities, 2 new things |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Water that rises and falls is the client’s |

### 439. The Isle with No Name

| | |
| --- | --- |
| Existing | 1 people, 1 things, 2 activities |
| Improvements | Holding the wool, again and again (isleWithNoName.wool). The cat, who is out, and is seen only at the last rung (isleWithNoName.cat). What lies on the window sill turns out to be a chart, once one has known her for long. The isle and the chart (isleWithNoName.name), in three ways, none of which gives it a name. Gifts, and her teaching said in one line |
| Code | care, gift, bond, days, hidden |
| Content | 2 activities, 1 kept animals, 1 new things |
| Models | none missing |
| Layout | flagged, reached by boat (reach must be 16 (it is 13)) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The cat wants a model only for the last rung. “How a small name is given” of the Hall of Small Names is not used here: asking the isle says the same without it |

### 440. The Lamp Nobody Lit

| | |
| --- | --- |
| Existing | 3 people, 2 things, 3 activities |
| Improvements | A night at the lamp, by six bells (lampNobodyLit.night). Reading the lights of ships, a judged eye (lampNobodyLit.lights). The oil room is supplied (lampNobodyLit.oil2). That the lamp burns is felt elsewhere: the boats go straight across, the ringer adds no strokes, the smugglers go round behind, the children need nobody to be the lamp |
| Code | course, records, judge, topic, supply, hidden, did |
| Content | 1 activities, 1 things to know, 1 eyes to train, 1 houses to supply, 2 new things |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | The beam that goes round is the client’s |

### 441. The Lashed Market

| | |
| --- | --- |
| Existing | 5 people, 1 things, 3 activities |
| Improvements | All twenty-five boats against the clock (lashedMarket.planks). Three boats take the end of the rope by turns, five days each, with goods of their own (lashedMarket.tail). Who wants the lot, read from anything but the faces (lashedMarket.faces). The cook boat as a bench. There already: the safe way out before the ropes are cut |
| Code | course, stop, trade, newPeople, bench |
| Content | 2 activities, 1 moving places, 3 new people, 1 new things |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No new wares: the three boats sell things the game has |

### 442. The Nine Posts

| | |
| --- | --- |
| Existing | 1 people, 2 things, 3 activities |
| Improvements | All nine posts against the clock, and the coach has something else to say at every step of it (ninePosts.line). The same in rain and wind, by how far one gets (ninePosts.blow). What the moon has to do with it: a rag tied to the sixth post on three evenings, at the same bell, and whether the pupils are to be told (ninePosts.moon); the coach shouts something else afterwards. Results on a slate; gifts for the coach |
| Code | course, records, topic, weather, gift, lent, knows, next day, choose, chose |
| Content | 3 activities, 1 things to know, 1 new things |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Wind that pushes in the jump is the client’s |

### 443. Ten Thousand Wings

| | |
| --- | --- |
| Existing | 1 people, 2 things, 2 activities |
| Improvements | A chick is put back into the right nest (tenThousandWings.fell), and can be visited afterwards (tenThousandWings.chick). How they find their own (tenThousandWings.whose). A screen from which one watches without disturbing them. A gentleman from the Board: three answers, and none of them is simply right (tenThousandWings.inspector). In spring there is an egg that is not one of theirs: three evenings under one’s coat, and what becomes of it (tenThousandWings.egg) |
| Code | care, topic, season, chose, lent, next day |
| Content | 4 activities, 1 things to know, 1 kept animals, 2 new things |
| Models | none missing |
| Layout | flagged, reached by boat (all water here: an islet of 21 m is heaped up for it) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | How so many birds are drawn is the client’s. The egg is an event and not goods: it is not sold, and is no beast of one’s own |

### 444. The Lung

| | |
| --- | --- |
| Existing | 0 people, 2 things, 2 activities |
| Improvements | Where the air goes: a candle followed to where it leans, against the breath of the cave (lung.draught), and a second way to breathe if one stays too long. A place for a fifth line (lung.fifth). The hollow in the last chamber, in three depths (lung.breath). Whoever knows how a tide is told sees it at the mouth |
| Code | topic, dwell, hidden, knows, within |
| Content | 2 activities, 1 things to know, 1 grounds to sit at, 1 new things |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Water that comes and goes is the client’s; the tasks work with waiting |

### 445. The Pearl Stair

| | |
| --- | --- |
| Existing | 0 people, 3 things, 3 activities |
| Improvements | The songs once more, for the palm: whoever does not hear needs none of the sound (pearlStair.hands). The hall of weights (pearlStair.weights) and the record of all who came down. Nine rooms with the water in, for whoever has learned to breathe in the Lung (pearlStair.nine). Beside the old one, in two depths (pearlStair.gap) |
| Code | topic, hidden, dwell, knows, keep, changed |
| Content | 3 activities, 1 things to know, 1 grounds to sit at, 3 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Swimming under water is the client’s. The older activity of the three songs shows its turns as words, so it can be done without sound; that should be checked in Unity |

### 446. The School of Nine Sails

| | |
| --- | --- |
| Existing | 5 people, 2 things, 4 activities |
| Improvements | Nine knots against the clock (schoolOfNineSails.rail). A storm on dry land, worked with one’s own hands while a bucket runs dry (schoolOfNineSails.dry). Three papers and a night at sea (schoolOfNineSails.bearings, .voyage), and the nine questions at the end (schoolOfNineSails.nine). A ladder of eight helms, up to Master Hongfan (schoolOfNineSails.tillers). Would you go out? a judged eye for the weather (schoolOfNineSails.go). The land’s one full library: six books on three floors (schoolOfNineSails.library). A board on which one’s own paper boat moves up |
| Code | spar, judge, course, records, library, topic, bench, gift, days, knows, within |
| Content | 5 activities, 1 ladders of opponents, 1 libraries, 6 books, 1 things to know, 1 eyes to train, 1 contests, 1 new things |
| Models | none missing |
| Layout | clean, reached by boat |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Sailing round the rocks oneself, with a sail, is not there: the ladder is decided as the other ladders are |

### 447. The Late Boat

| | |
| --- | --- |
| Existing | 0 people, 2 things, 3 activities |
| Improvements | There already: it comes only in rain at dusk, is told the year, brought in, and struck off the list. Afterwards the place is quiet for good, and one can sit there. From then on the ringer in Pearlhaven speaks of one stroke less, every evening |
| Code | used, hidden, newPeople, seat |
| Content | 1 new things |
| Models | none missing |
| Layout | flagged, reached by boat (a boat on open water 26 m deep: whoever is here stands in the boat, and one comes by boat) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Whether the harbour bell can be heard with one stroke fewer is the client’s. The rest is left alone on purpose |

### 448. Pearlhaven

| | |
| --- | --- |
| Existing | 2 people, 1 things, 2 activities |
| Improvements | Oyster ropes are washed (townPearlhaven.lines), and an oyster is given something to put up with (townPearlhaven.seed). Pearls graded by eye, ten kinds of case (townPearlhaven.grade). Grader Fu sets jewellery to order (townPearlhaven.setting). The oyster ropes are supplied (townPearlhaven.farm). Up the white stair with the ringer’s number (townPearlhaven.stair). Boats to six places (townPearlhaven.launch) |
| Code | newPeople, judge, order, supply, ride, topic, bench |
| Content | 4 activities, 1 makers to order, 1 things to know, 1 eyes to train, 1 contests, 1 rides, 1 houses to supply, 3 new people, 2 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No pearl is an item yet: that would need the shared goods list, and so nothing is grown or sold. What is inside the palace belongs to the sect’s own entries |

### 449. Goldsteps

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | One’s own boat lies at the low end of the pier (townGoldsteps.pier). Rice goes to the school (townGoldsteps.sacks). Who gets the first boat in a thin year, with three answers that the tally shows (townGoldsteps.first). A step of one’s own to plant; the terraces are supplied (townGoldsteps.steps) |
| Code | boat, task order, chose, changed, grow, supply |
| Content | 2 activities, 1 houses to supply, 2 new things, 1 lasting changes |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | Unity, seeing it, the packed game |

### 450. Netmend

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | A bench for rope, nets and crab pots. A first net of one’s own (townNetmend.own). Where the fish are standing (townNetmend.cast). What was in the net, a judged eye (townNetmend.catch). A counter with twine-maker’s goods; talk of the quiet family and of the Pearlfolk |
| Code | craft, judge, trade, did |
| Content | 2 activities, 1 eyes to train, 1 new things |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | No market in the world sells rope, so Net Father Ou may not either: he sells what the harbour sells |

### 451. Lotus Ring

| | |
| --- | --- |
| Existing | 1 people, 1 things, 1 activities |
| Improvements | Being rowed once round, and on to three places (townLotusRing.once). One in nine is picked (townLotusRing.gather), and there is a corner to grow lotus in. The middle where nobody rows, in three ways (townLotusRing.middle). The jetty after dark, in three depths (townLotusRing.moon) |
| Code | ride, grow, dwell, gift, knows |
| Content | 2 activities, 1 grounds to sit at, 1 rides |
| Models | none missing |
| Layout | clean, reached by path |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | first words: waiting; new: waiting |
| Remaining work | That one sees the round trip, and does not simply arrive, is the client’s |

### 452. A launch at Keelrest

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | The tallow, and a boat to go ahead of her (ways, escort), and the book of launches. The crew of an earlier ship, who have sailed in for it, and what Gong says of the number. On the day: the ways are greased (keelrest.ways). Whoever has a boat of their own shows the new ship the way out, whichever yard it came from (keelrest.escort). A book of launches, whose page follows what one has done. There already: the six wedges |
| Code | spots/more/thousandIsles.ts, people, asks, event, hidden, did |
| Content | - |
| Models | none missing |
| Layout | returned by the mooring; A spot for the greased planks |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The ship going down the slip is the client’s. The ship sliding is the client’s |

### 453. Pupils against masters

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | Where the current is, and then a row to the line with the class (current). A captain who was a pupil here. A banner by the charts that stays. The race itself against five crews is the contest of the School of Nine Sails; the day speaks of small boats first and long boats after. The race on the day: a crew, the second form in the water, and a last stretch to decide on, against five boats that come back every year (schoolOfNineSails.race); the current belongs to the twelve oars of the day’s own task. What counts is how far one has got on the ladder of helms |
| Code | people, things, tasks: guess, marks with a clock, leaves, contest, event, spar |
| Content | - |
| Models | none missing |
| Layout | oldPupil and noseBanner by the charts, spareOar on the deck; Marks post, turn, line on the water; Turning marks round the isle; Spots for: board; Marks for the new tasks: k1, k2, k3, k4, k5, k6, k7, k8, k9, stormSail, stormHatch, stormHelm, stormHeads, jetty, ring, reef, posts, home |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | It is decided in words and by skill; it is not steered by hand |

### 454. The morning of the split shells

| | |
| --- | --- |
| Existing | a day with its people |
| Improvements | A pearl has rolled off along the quay: three places to look, and then the cat (cloth). Grading pearls is Grader Fu’s, and is not done twice. A buyer from Deepmoor who leaves the grading to Fu, and the oddest thing the children found. On the morning: ten shells against the clock (townPearlhaven.split). Grading at the black cloth against five others (townPearlhaven.table). The splitter and her basket are with the days’ helper |
| Code | people, tasks: marks, asks, contest, course, records, event, hidden |
| Content | - |
| Models | none missing |
| Layout | pearlBuyer by the quay; Marks rolledPlank, rolledMat, rolledBucket, rolledRope, rolledCat on the quay; A spot for the long table |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Nothing found there can be sold, since no pearl is an item |

### 455. Thousand Isles rumours

| | |
| --- | --- |
| Existing | a page of hearsay |
| Improvements | 10 sentences more beside the first one for each place, told only while they are true: weather, tides, isles that go under, landings and boats. 2 of them open a question at the place, 5 help with an activity. Nothing is told twice before everything that is true has been told |
| Code | when (living/types.ts, Now), opens, helps |
| Content | - |
| Models | none missing |
| Layout | - |
| Interactions | - |
| Tests | living.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | The topic behind 2 of them is taught in the land’s second layer; they are told once that has shipped |

## Shared building types

### 456. Herb shop and pharmacy

| | |
| --- | --- |
| Existing | 4 things |
| Improvements | Counter (counter of rooms.py shop): buy herbs, buy pills, sell herbs, have a wound or a poison seen to for the town doctor’s fee, have medicine made up (five remedies). Each is a button of its own. In the wet lands also venom coatings to order, in the cold lands also medicine against the cold. Drawers (cabinet of furniture.py): put a name to a leaf (ten lots), ask where the herbs of this land grow, look up what each is good for, what grows when, and in the wet and the snow. Scales (scales on the shop counter): weigh out the day’s packets, weigh one by hand, bring what the shop is short of. Furnace (furnace of sectcraft.py): work at alchemy, read up on the fire, find what went wrong with a pill. The furnace is hers: she lends it once the town’s families have known you for six days, for nothing. New kind alchemist (words alchemist, pillShop, alchemyShop): pill counter, pill cabinet, a furnace lent to anybody, and what the furnace eats. New kind clinic (words clinic, doctor): doctor’s table, beds behind screens to take for a night, medicine cabinet. Beds from furniture.py, screens from furniture.py. An alchemist and a doctor have a second cupboard, for whoever the town has known for three days: salve, eye drops, ginseng extract, two better pills (backMedicine) |
| Code | order, judge, supply, rooms, bench |
| Content | - |
| Models | needs scales; pillCabinet; wristCushion |
| Layout | The furnace in the back room must be reachable from the shop |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity (RoomThings.cs) sends "shop" for every trade: it must send the trade’s own word (rooms/run.ts, CALLED), or every house of the kind stays the plain one. A furnace cannot be hired for stones: it is lent |

### 457. Shop — cloth, pots and mixed goods

| | |
| --- | --- |
| Existing | 3 things |
| Improvements | A cloth shop sews, a pot shop fires, a mixed shop makes lamps: each has its own list to order from, its own eye to train at the shelves and its own back room to supply. What the caravans brought and what other towns sell can be asked at the counter and the shelves. The goods and prices of the market follow the town already. New kinds, each with things of its own (drafts/tradeKinds.ts): talismanShop, formationShop, beastShop, bank (moneychanger), strongroom (warehouse), antiques (and pawnshop, which has a different question), tailor, jeweller, joinery (carpenter, furniture), potter, paperShop, guild (merchants), fishShop. Existing models: counters, shelves, cabinets, chests, tables, desks, bolts, jars, loom and rug from furniture.py; pottery, jade, talismans, fabric and fish from market.py; notice board, puppet bench from streetlife.py; sacks and steelyard from granary.py. Every kind of trade has one thing more that opens when the town’s families have known you for three days, or for six. It is seen before that, shut, and says why: a second list to order from, the back drawer to judge, a shelf of road books, a shy animal to win over, a lesson, or a night in an empty house |
| Code | order, judge, supply |
| Content | - |
| Models | needs counterGrille; strongCage; potterWheel; kilnDoor; jadeWheel; pulpVat; sandTray; beastPen; threadBox; planingBench |
| Layout | The shelves and the back room need a clear spot in front of them |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity (RoomThings.cs) sends "shop" for every trade: it must send the trade’s own word (rooms/run.ts, CALLED), or every house of the kind stays the plain one. A shop’s own stock is the town’s market at another page, not a stock of its own. The rooms are not staffed by this: who stands there belongs to the towns |

### 458. Market stall

| | |
| --- | --- |
| Existing | 2 things |
| Improvements | Twelve stalls by their wares (market.py, WARES): produce, fabric, steamers, fish, talismans, lanterns, weapons, tea, jade, herbs, spices, pottery. The counter opens at that table of the market, or takes an order (dishes, lanterns, pots, talismans). The goods can be looked at: a leaf, a tin of tea, a fish, cloth, jade, brushwork, ore or an old pot to judge, or what is in season and at which feast. Where it all comes from, who else is on the road and how the roads are can be asked. Travelling sellers are the merchant the game has; prices follow the town already. Under the table of a general, lantern or pottery stall: lamps for the way home (known three days) |
| Code | order, judge |
| Content | - |
| Models | none missing |
| Layout | A stall has no doorway: it needs an id of its own, "<land>/<town>/stall<Ware>/counter" |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity has no key at a stall yet: MarketStalls must send its ware. Customers at the stall are the client’s |

### 459. Smithy and workshop

| | |
| --- | --- |
| Existing | 5 things |
| Improvements | What is for sale: the weapons on the wall, the tools, an order for the smith (ten pieces, copper and iron ingots among them: that is the smelting), selling old gear. Anvil: forging, the bellows to work once a day, ore to tell apart, bins to fill, where which ore lies and how forging is done. Bench: enchanting, a weapon made to order, one’s own ring. Vats: ink, cinnabar and ash to order, cloth to tell apart. Glue pot: arrows, flags and joints to order. A dyer and a lantern maker have orders of their own at the counter and no weapons. New kinds: refinery (artifacts), armourer, weaponShop, shipyard. Existing models: forge, vat and rack from furniture.py and rooms.py, crucible, bench, mould and tools from sectcraft.py, weapons from market.py, ship_slip from coast.py. A lesson beside the smith in three depths (smithLesson; known three days, then by realm; also at the armourer’s). What does not hang on the wall: a better staff, whip and fan, a knife and a leash (backIron; known six days) |
| Code | order, judge, supply, bench |
| Content | - |
| Models | needs bellows; armourStand; measuringBlock; whetstone; hullOnSlip |
| Layout | The workshop’s one word "workshop" stands for smith, dyer, joiner, lantern maker and paper maker |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity (RoomThings.cs) sends "shop" for every trade: it must send the trade’s own word (rooms/run.ts, CALLED), or every house of the kind stays the plain one. Repair: nothing in the game wears out, so there is nothing to repair |

### 460. Inn

| | |
| --- | --- |
| Existing | 5 things |
| Improvements | Rooms to take until tomorrow, in four sorts by the land: plain, round the stove in the cold lands, over the water, round the yard in the sand. Three rooms each, for 1, 3 or 8 times the price of a bed; in the quiet ones one can sit and cultivate, in all of them sleep till morning. A guest book of six to eight entries for each sort, which is read at the counter, the bed and the book itself. Stove: cook, the cookery book, a dish made to order, what the kitchen is short of. Table: sit, listen to the next table, ask the carters about the road. The bed for one night is as it was. New kinds: eatery (restaurant, spiritKitchen) with the noodle day every tenth day, brewery. Existing models: inn_room, beds, stove from lodging.py and furniture.py; restaurant and its counter from eatery.py; the vat from furniture.py. What the cook eats, for whoever is no stranger any more (backKitchen) |
| Code | rooms, order, supply, contest |
| Content | - |
| Models | needs guestBook; vatRow; slate |
| Layout | Every bed offered must be reachable by its stairs; The three rooms of each sort need a door each |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Unity (RoomThings.cs) sends "shop" for every trade: it must send the trade’s own word (rooms/run.ts, CALLED), or every house of the kind stays the plain one. A room taken is kept by the engine; that nobody else sleeps in it, and that its door opens, is the client’s. Unity sends "restaurant" by the marks of an inn: the eatery has counter, table, stove and guest book for that |

### 461. Teahouse

| | |
| --- | --- |
| Existing | 3 things |
| Improvements | Table: tea with its good (as it was), only sitting, and telling what is in the cup (eight lots). Counter: what there is, one’s own leaves brewed to order, the old maps, what the regulars argue about, which is the Daos. Stage: the talk of the day, the lantern riddles between the acts, what is played at which feast. Going behind the counter and brewing for oneself, once the regulars know you (three days) |
| Code | judge, order |
| Content | - |
| Models | needs stage |
| Layout | - |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Cultivators passing through are people of the towns, not of this |

### 462. Auction house

| | |
| --- | --- |
| Existing | 4 things |
| Improvements | Catalogue: the lots, putting something into the sale, and a guess at the year of a lot. Rostrum: the sale, what has been sold, what the hall knows of one’s name, what stones are worth. Gallery: sit, and ask who won. All of it is the one auction the game has. Viewing room: say whether a lot is true, mended or a copy (nine lots), and jade by the light. New kind appraiser: the table by the north window, the book of prices, the shelf of true things. Existing models: rostrum, pedestal, private_box and upper_gallery from cityrooms.py. What was taken out of the sale: nine things to judge (backDrawer; known six days) |
| Code | judge |
| Content | - |
| Models | needs northTable |
| Layout | - |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Sales for one kind of goods only: each hall has a taste already, and no more than that. What is judged in the viewing room is not a lot of the running sale, and helps nobody to bid |

### 463. Government hall and barracks

| | |
| --- | --- |
| Existing | 4 things |
| Improvements | Board: what the town wants done, and what the guard is short of. Map: what threatens the town, the roads, the sixteen terrors, the places without a road. Records: towns, sects, and the permits to go through with the clerk (seven). Weapon rack: nothing can be taken from it. One counts it with the guard once a day, or asks how such things are made. New kinds: bounty (wall, counter, old cases), courier (letters to read, runners), ferryOffice (whether to put out), property (deeds, one’s own home, the little town). Existing models: notice_board from streetlife.py, seat_of_office, registry and archive from cityrooms.py, rack and desk from furniture.py. The guard lends a lantern and a horn for four days each (officeRack), and takes you round at night in three depths that use them (nightRound; known three days) |
| Code | judge, supply |
| Content | - |
| Models | needs pigeonholes; ticketWindow; townModel; mooringRopes |
| Layout | - |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Permits open nothing: no gate of the game asks for one. No weapon is lent, only the lantern and the horn. Unity (RoomThings.cs) sends "shop" for every trade: it must send the trade’s own word (rooms/run.ts, CALLED), or every house of the kind stays the plain one |

### 464. Cultivators’ halls

| | |
| --- | --- |
| Existing | 4 things |
| Improvements | Desk: the unions, the Tally Exchange, what each craft is good for. Table: the examination, and a practice paper of ten questions. Benches: formations, talismans, glyphs, puppets. Every fourteenth day everybody makes the same thing, one nail: a contest that goes by the skill of forging. Shelf: the books of the crafts, and the Daos. Existing models: desk, books and bench from furniture.py and sectcraft.py. The hour with the old examiner in three depths, by realm (hallLesson; known three days) |
| Code | judge, contest, bench |
| Content | - |
| Models | needs nailBoard |
| Layout | - |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | One teacher for every craft; a teacher for each single craft is a person of a town and is not here. Commissions of a union are its rolls and the town’s board, as before |

### 465. Halls called arenas

| | |
| --- | --- |
| Existing | 5 things |
| Improvements | Eight regulars of the ring, each with a tell and another way to be beaten, and a rung’s gift where it fits. A day of the open ring, one day in ten, with three decisions and four rivals; the ladder counts. Watching a match from the benches and saying who is open: ten bouts, three ranks, and what it teaches is asked for at the posts and in a sword hall. A lesson with the instructor, and the striking posts, each in three depths. Iron sleeves, a belt of sand and a cloth for the eyes, lent from the rack; each opens a depth that is shut without it. The board shows how they stand and their own record. New kind: martial academy (floor, line of five pupils, shelf, a hand lent) |
| Code | spar, contest, judge, dwell, borrow, library, work |
| Content | - |
| Models | needs a wall rack with iron sleeves and a sand belt (woodenArmsRack stands in); tiered benches (stoneBench stands in); boards with worn footmarks for the academy (none stands in) |
| Layout | ring: stoneRing, trialRing or duelStand; posts: thunderStrikingPost or strawSoldier; ranking: scoreWall or rankStone; RoomThings.cs has no row in Means/Goes for arena at all: ring, posts, ranking, benches, rack; RoomThings.cs has no row in Means/Goes for academy: floor, line, shelf (noviceShelf), notice (noticeBoard); The client calls no room academy yet |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Practising one’s own techniques: the ring asks how to meet somebody, and has no fight of its own. Nobody is seen fighting in Unity |

### 466. Shrine and temple

| | |
| --- | --- |
| Existing | 7 things |
| Improvements | What the shrine is for goes by the land: water, wind and passes, hearth and temper, the dead, the forest; each figure has its own sitting in three depths. A candle left for somebody, once a day; the first in a town counts for a little karma, through the game’s own karma. Sixteen fortune slips, one a day, free; they say something, and some of them point at real places. Listening to the bell in three depths. A chest with three books, one of them of the real shrines of the lands. The kitchen that feeds pilgrims takes in goods. Incense on the feast days, kneeling and facing the wall were there already |
| Code | offer, slip, dwell, library, supply, feast, wall |
| Content | - |
| Models | needs a seated figure for each of the five kinds of shrine (grottoOfferings and wardShrine stand in); a low sutra chest with a rounded lid (furniture.py, chest, stands in) |
| Layout | bowl: oldCoinBowl or the censer of sectpieces.py; bell: gateBell; RoomThings.cs has no row in Means/Goes for shrine: figure, sutras, kitchen |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | No blessing: nothing here gives a bonus for a time. No ceremony beyond the game’s own feast days |

### 467. Library and scripture tower

| | |
| --- | --- |
| Existing | 3 things |
| Improvements | Twenty-two books of three to five pages on three floors, of all thirteen kinds, beside the game’s own shelves; more in the other houses. The middle floor asks for Qi Refining, the one under the roof for Core Formation; the rope says so, and lets them up when it is so. Two damaged books that can be mended, one chained. Books that teach something of use elsewhere, a few with insight or a craft. Reading, a mark at the page, studying, copying, borrowing, looking by kind and asking the keeper are the library’s own pages. A scripture tower has the sect’s own shelf as well, with two ranks. New kinds: Dao pavilion (a question in four depths, cards), examination hall (written paper, stone, a day of examination). A book that teaches a technique of the first realm: the gate keeper’s staff (gateStaff, middle floor). A book that teaches how an antidote is made (untilHerbalist, ground floor) |
| Code | library, dwell, judge, contest, slip |
| Content | - |
| Models | needs a post with a hung card for the pavilion (noticeBoard stands in); a jar of question slips (waterVat stands in); a tall dark stone, smooth at hand height (rankStone stands in) |
| Layout | shelf: cellarShelf or stacks of sectpieces.py; desk: openBook; stairs: rope across the third step; RoomThings.cs has no row in Means/Goes for pavilion (post, benches, table) and exam (papers, stone, list); The client calls no room pavilion or exam yet |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Five books teach something that places of the lands define: those places have to ship with the library, or their definitions with it |

### 468. Sect halls

| | |
| --- | --- |
| Existing | 8 things |
| Improvements | Six halls, six mats: sword, furnace, straw, iron floor, nine stars, basin; each in three depths by rank, and only for disciples of the sect that holds the land. A practice sword or spear lent to disciples, the yard where it is used, morning bouts with five of them, bouts of the hall one day in twelve from Outer Disciple on. The stores take in goods from guests too. Guest beds: a mat in the row, a cell, a room for Inner Disciples of any sect. Scriptures on three shelves by rank. What a guest may not do is shown, and says why. New kinds: cultivation chamber (four notches, rooms for the shut door), discipline hall (small cases, the reasons of the rules, a cell with an open door), clan hall (name boards, the book of the name, the long table) |
| Code | dwell, borrow, spar, contest, supply, rooms, library, judge, offer |
| Content | - |
| Models | needs a plain sword on a stand facing the mats; an iron floor with a rod through the roof (thunderStoneLocks stands in); nine brass studs in a floor; a basin of dark water (waterVat stands in); a lever with four notches; a long wall of name boards (tablet_wall of sectpieces.py stands in) |
| Layout | rack: woodenArmsRack or sword_rack; mat: cushion of sectpieces.py; RoomThings.cs has no row in Means/Goes for chamber (mat, lever, desk), discipline (rules, bench, cell), clanhall (boards, book, table); chamber: seclusionHouse or quietCell |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Joining, missions, treasury, rank and allowance stay the game’s own sect page: they were there. A sect has halls only in the land it holds: elsewhere the member’s things are not shown. No mentor by name: they belong to the towns |

### 469. Private home

| | |
| --- | --- |
| Existing | 8 things |
| Improvements | The table: a pot that goes round the street, a thing to help find, the family’s box of letters once they know somebody well. Something woven at the loom to order, for whoever is known. A corner of the garden of one’s own. The bed by the stove for a night, for whoever is known well. Shut to strangers, and it says so; the chest stays shut. New kind: bathhouse (four pools, two of them by realm, a hand for the stoker) |
| Code | supply, work, library, order, grow, rooms, pool |
| Content | - |
| Models | none missing |
| Layout | garden: vegBed; bathhouse: bathhouse, poolHouse or lampBath; RoomThings.cs has no row in Means/Goes for home: garden; RoomThings.cs has no row in Means/Goes for bathhouse: pools, bench, stove, towels |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Showing keepsakes in one’s own home: the abode is another page. One family of a town stands for all of them: the save counts days by town |

### 470. Farmhouse, yard and field

| | |
| --- | --- |
| Existing | 9 things |
| Improvements | A strip of one’s own with crops that suit the land: wet, dry, cold or shaded. The beast at the trough goes by the land: ox, goat, ducks, camel; each gets to know them in five stages. Saying what ails the rows, beside the scarecrow, in three ranks of farming. What the farm is short of, in four requests. The weighing of the gourds, one day in thirty, by farming. Well, a hand lent in the field and the table were there. New kind: herb garden and glasshouse (a bed, a bench in five depths, a shed that lends an umbrella and a dew cloth, seedlings) |
| Code | grow, care, judge, supply, contest, dwell, borrow, work |
| Content | - |
| Models | needs a camel and a goat for a farmyard |
| Layout | plot: plantingBed; trough: waterTrough; scarecrow: scarecrowBig; RoomThings.cs has no row in Means/Goes for farm: gate, well, trough, scarecrow, field, plot; RoomThings.cs has no row in Means/Goes for garden: beds (herbTrays), bench, shed |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | Nothing is watered by hand but in one’s own strip |

### 471. Barn, shed, mill and granary

| | |
| --- | --- |
| Existing | 4 things |
| Improvements | The miller makes beast feed, bait dough, yeast and steamed rice out of what is brought, and the kitchen or the beasts can use it. A hand in the sack: saying whether grain is sound, in three ranks. The granary takes in goods. The loft can be sat in, and has a cat. A block to mend things at. New kinds: stable (a horse nobody fetched, the loft’s stores, a buckle) and beast nursery with infirmary (a foundling, saying what ails a beast, nine bowls, eggs to turn) |
| Code | order, judge, supply, care, sit, bench, work, own |
| Content | - |
| Models | needs a grey horse in a box; a wolf cub |
| Layout | wheel: stoneQuern or millWheel; ladder: atticLadder; stable: hitchRail and beastHayRack; nursery: beastInfirmary; RoomThings.cs has no row in Means/Goes for barn: tools; RoomThings.cs has no row in Means/Goes for stable (box, loft, tack) and nursery (pen, table, larder, eggs) |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | No flour: the game has no such item and no dish made of it. It wants an item and a recipe of its own, and that is the game’s, not a house’s |

### 472. Caverns

| | |
| --- | --- |
| Existing | 5 things |
| Improvements | They differ by what the client calls them: a mine has the rock face and no writing, a den has the heap in the corner, a hermit’s cave, tomb or ruin has the wall. The rock behind the mat, the spring that is only heard, old writing that shows somebody getting well, and the cut lines with a dry room behind them, which asks for what an array field teaches. Saying what a stone is (mining) and whose den it was (beasts), each in three ranks. Water, sitting and the wall were there |
| Code | dwell, judge, water, sit, wall |
| Content | - |
| Models | needs cut lines round an opening; a small dry room behind the back wall |
| Layout | cavernMine, cavernHermit, cavernDen, cavernSpring; ore: oreCart beside it; RoomThings.cs has no row in Means/Goes for cavern: spring, marks, lair |
| Interactions | on its pages, outside Unity |
| Tests | more.test / houses.test |
| Unity | not opened |
| Visual check | not seen |
| Packed build | not packed |
| Approval | waiting |
| Remaining work | A retreat of one’s own: it wants a place in the save. Rare ore stays with the game’s own mining. The beast is never at home: a fight there belongs to the hunt |
