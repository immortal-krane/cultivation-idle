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

- `leviathanCoast:manWhoOwesABoat`: the five states of his boat (`boat1` to `boat5`) lie on the same spot, and each stays when the next one comes. In the end five hulls stand in one another. The client understands "boat1+not:boat2", but a row made by hand cannot rename one that is laid out. What would mend it: in `scripts/spots-layout.py`, after `row.update(c)`: `if 'until' in row: row['id'] += '+not:' + row.pop('until')`, and in `scripts/spots-layout/leviathanCoast.json`: `"manWhoOwesABoat": {"changed": [{"id": "boat1", "until": "boat2"}, {"id": "boat2", "until": "boat3"}, {"id": "boat3", "until": "boat4"}, {"id": "boat4", "until": "boat5"}]}`. Test: `lasting.test.ts`, "never stands in something else".
- Two activities can end with a boat, and the save keeps one. Decided on 24 December 2026 by the coordinator, for the owner to read: Shipwright Gong gives one to whoever has none, and makes the one of anybody else better (his mark, and a lantern, a sail or a tank). At Heronwatch the hull stays as it was approved, and the board on the short jetty says what becomes of a second boat.

## 5. Pages and maps outside the lands

- A dish and its price in one button were 44 to 50 letters, and 42 fit. Mended on 24 December 2026: the price is the line under it.
- Goods and their price in one button were the same fault, at the counters, in the market and at the rough stones. Mended the same day; `doors.test.ts` measures every page of a town now. Still so in a sect: the treasury (`src/steam/doorSect.ts` line 275, “Azure Cloud Grand Elder’s Cloud-Peak Robe, opens to Grand Elder”) and by the look of it the pavilion (`src/steam/doorHall.ts` line 197).
