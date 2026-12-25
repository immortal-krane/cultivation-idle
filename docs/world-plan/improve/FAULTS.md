# What the checks found in the world’s content

Written from `src/steam/checks/`. The tests say it live, so this is a picture of 24 December 2026, late, while the lands’ files were still being written. Strike a line when its test is green.

Everything that is written can be reached by somebody: with all lands and all houses in the game no task, topic, person, hidden thing, floor or depth waits for something that never comes (`reach.test.ts`), but for what section 4 names.

## 1. Topics that are learned and used nowhere

Mended on 24 December 2026: each of the 33 has a use, in another land than its own, and no two in the same place. Test: `reach.test.ts`, "every topic that is learned is of use somewhere".

## 2. Names of our own months

Mended on 24 December 2026, all three. Test: `wording.test.ts`, "every word as it is written".

## 3. One land or one kind of house in the game and the rest not

Closed on 24 December 2026: what wants something that has no yes yet is held back by itself, that piece alone, and comes with the other’s yes (`src/steam/spots/close.ts`). `node scripts/ship-spots.mjs --check` says what, for whom, and which yes would let most of it through; APPROVAL-ORDER.md has the order that holds back least. Test: `approval.test.ts`.

## 4. What waits for something that nothing brings

- `redDust:townKilnrow.tiles`, the fourth thing he makes: it wants Potter Shan (`pot`) to like them more than talk alone can bring. She takes no gift and has no task. What would mend it: a gift that she likes, or a lower step. Test: `approval.test.ts`, "is nothing at all once all of it has its yes".
- `leviathanCoast:manWhoOwesABoat`: the five states of his boat (`boat1` to `boat5`) lie on the same spot, and each stays when the next one comes, so in the end five hulls stand in one another. What would mend it: in the layout, "boat1+not:boat2" and so on up to `boat5` alone. Test: `lasting.test.ts`, "never stands in something else".
- Two activities give a boat, `willowmere:heronwatch.hull` and `thousandIsles:keelrest.boat` (Shipwright Gong), and the save keeps one. Whoever does the second has built it for nothing, and whoever has Gong’s boat finds one at Heronwatch that they never built. No test can say which is meant: it is for the owner.

## 5. Pages and maps outside the lands

- A dish and its price in one button were 44 to 50 letters, and 42 fit. Mended on 24 December 2026: the price is the line under it.
- Goods and their price in one button are the same fault: `src/steam/doorSpot.ts` line 275, the counter of a place (“Marsh Venom Needle Talisman, 36 spirit stones”, 45 letters; seen at Reedmoor, the Withered Bone Gate and Dustwheel Circle), and by the look of them `src/steam/doorTown.ts` lines 171 and 172, the market, which no test measures. What would mend it: the same. Test: `wording.test.ts`, red for three lands since it counts these buttons too.
- `mapMarks.test.ts` is red twice. The reach of a place that ships (`willowmere:gooseDroverAtNight`) went from 12 to 14 in `shared/world`: `node scripts/ship-map.mjs` writes it into the game, if 14 is meant. And the pier of Goldsteps has moved to 9748, -2094 in the client’s land, while `goldRing` in `src/steam/mapFacts.ts` still has 9690, -2140.
