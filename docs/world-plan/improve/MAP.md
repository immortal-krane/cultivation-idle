# The world map

**Compiled, not seen.** Nobody has opened Unity for any of this. The engine side is tested, the client's rules for layout are tested
outside Unity, and the C# compiles. How it looks and feels in the game is not known.

## How it works

The engine decides what somebody has learned. The client draws it.

| Part | File |
| --- | --- |
| What the map may show, and why | `src/steam/mapMarks.ts` (`guide` in what `mapWords()` returns) |
| What a place is on the map: where, what sort, from how far | `src/steam/mapFacts.ts` |
| The facts of the places that ship, and of no others | `src/steam/mapShipped.ts`, written by `node scripts/ship-map.mjs` |
| Depths, gathering, room for names, higher and lower, dashes | `Scripts/Core/MapRules.cs` (no Unity in it) |
| The layout of one view | `Scripts/Game/MapPlan.cs` (no Unity in it) |
| The guide laid over the sheet, filters, what the card says | `Scripts/Game/MapScreen.Marks.cs` |
| The boat routes | `Scripts/Game/MapLines.cs` |
| The new ink shapes | `Scripts/Game/MapInk.cs` |

**At every approval:** after `node scripts/ship-spots.mjs`, run `node scripts/ship-map.mjs`, then pack the engine again. A place that
ships without facts is not set on the map, and `mapMarks.test.ts` fails until the script has run.

### The four depths

| Depth | Metres a dot | Seen from there | Most marks | Most names |
| --- | --- | --- | --- | --- |
| World | over 5.6 | each land's town, boat routes from the next depth on | 34 | 24 |
| Region | 5.6 to 2.6 | villages, sects, what everybody knows of, boat routes | 44 | 34 |
| Local | 2.6 to 0.9 | every place they know, ropeways, ways underground | 46 | 36 |
| Settlement | under 0.9 | who keeps what in the streets, shops, tea houses and inns | 56 | 44 |

Marks nearer than 25 dots become one, with a number. The one that matters most stands for the rest, and its card names them. A name
tries right, left, below and above, then above the lantern and flag, and is otherwise not written.

### What a mark can say

- **Known**: full. **Heard of**: hollow, name and spot only; the sort of place only where everybody knows it.
- **About here**: a pale patch. The engine sends a point that is not the place, and nothing else about it. The place is inside the patch.
- **Hidden or unheard of**: not in the answer at all. The twelve wanderers are never set on the map.
- **Shut to them**: a red bar, and why on the card (the land's realm, a gate's realm, a sect and rank).
- **Something on today**: a lantern. The card gives the name, or the days until the next.
- **Their own sign**: a flag. **The thing in hand**: a red arrowhead, the first stop of the "next place" key, and a line under the heading.
- **Moving places**: a wheel, and in words where it stands today and when it goes on.
- **Above or below them**: an arrow on the chosen mark, and on the card "About 120 m above you. The way up is the Long Stair, 280 m to
  the north-east of you." Stairs and lifts count when they know them.
- **Under the ground**: the mark is at the way in. A cellar with its own way down has a small arch at the settlement depth.

### The filters

Five, on the keys that were there: Trade and travel, Craft and training, Sects and people, The wilds, Yours. They are remembered on
the machine (`mapFilters` in PlayerPrefs, not in the save). What matches is seen from one depth further out. The thing in hand always shows.

## What was there already

The sheet, towns, villages, sects and ways underground; found and heard of; the patch for a guess; signs; five filters that were
forgotten on closing; the travel card; the compass; names that looked for room in four positions.

## What was checked

- `npm test -- src/steam/mapMarks.test.ts --maxWorkers=1`: 17 cases. All 392 laid places and the staff hall have a mark at their spot in
  `shared/world`; the 77 towns are the marks the sheet has; piers, stairs and shapes agree with the client's files; nothing unlearned is told.
- `node unity/tools/map-check/run.mjs`: 30 checks over 381 places (393 less the 12 wanderers) in 1560 views. No name over another or
  over a mark, no mark lost without another standing for it, nothing changing hands while the map is dragged. With the overlap rule
  taken out on purpose, three of them fail.
- Core, Game and Editor compile outside Unity.
- The shapes were drawn once by `MapInk.cs` with stand-ins for Unity's types, and could be told apart at their size.

## To try in Unity, in this order

1. Pack the engine again, then build. Without that the map is as before, with the new filters over the old words.
2. `AscendantDao.exe -savecheck map`: it now also goes down to the streets, counts names over one another and tries a filter twice.
   The save must have no filter on at the start, or some counts read lower.
3. Open the map at 1920 by 1080 and at the largest text size. Do names overlap? Do the filter buttons fit their row? Do the three
   lines at the foot stay clear of them?
4. Zoom from the world to the streets in Willowmere. Is the ground too soft at the nearest? The sheet has one sample every 8 m; if so,
   raise `Nearest` in `MapScreen.cs`.
5. Choose the Tipsy Heron: the lantern shape, its people as marks, the arch at its way down.
6. Take a task, open the map: the arrowhead, the line under the heading, the first press of the next-place key.
7. Stand at the foot of the Long Stair and choose the hall at its head: the arrow, the height, the stair by name. Then from the top.
8. Stand at a pier once: its dashed route appears from the region depth on, under the marks.
9. Put a sign on a place with something on that day: flag and lantern side by side.
10. Point twice at a mark with a number: it should come closer until the marks part.
11. Choose a shop door in a found town: its hours, no travel buttons.
12. The filters with the letters at 160 percent, with the card open and without: two or three lines, nothing off the sheet. Then with a controller: the five filters, the two shoulder keys, the card's buttons.

## Not done, or in doubt

- **Moving places**: the mark goes to today's stop where the layout has `stops` for the place (`School.Moved`), in the land one is in. In other lands, and without `stops`, it stays at the place's own spot and the words say where they are.
- **Hidden ways up cliffs** are not told: no data says where they are.
- **Shops of ordinary towns** are only known for the part of the world that is loaded, so they appear near the cultivator only.
- **Heights** compare the layout's metres with the client's. They should be the same measure; step 7 shows it.
- **The compass** says ", above" or ", below" from 8 m on, where the height of the place is known, and does not take one for arrived who stands under it or over it. Compiled, not seen.
- **Ropeways and rides** are drawn only between stops they have been to. Few exist in what ships today.
