# Fields for crafts, sects and keepsakes

For whoever writes azureFoothills and willowmere, and for the uses of keepsakes in every land. All fields are optional. The exact
shapes are in `src/steam/spots/types.ts` and `src/steam/tasks/types.ts`; the checker names what is wrong.

**On a person or a thing: `works: [...]`**, each with `label?` and `when?`
- `{ is: 'craft', craft, teaches?, says?, pieces? }`: a bench. `teaches` takes them on as a pupil. Crafts: clay, bees, brewing, bamboo, boats, beasts.
- `{ is: 'leave', kind, as, what? }`: hive, jar, kiln or pot left to ripen. `as` is the spot's own word, one for each place.
- `{ is: 'raw', raw }`: gather a raw thing. `{ is: 'water' }`: fill the stone cup. `{ is: 'blessing' }`: the fishing blessing.
- `{ is: 'house' }`, `{ is: 'boat' }`: the small house, and the boat with its three changes.

**On a person:** `faint: true` (not quite there, the goose feather turns to them), `seen: [asks]` (there only for whoever meets these).

**Asks** (`when`, `until`, `seen`): `{ sect }`, `{ sectRank }`, `{ craft, rank }`, `{ made }`, `{ owns }`, `{ used: task }`, `{ set, of }`.

**On a task**
- `when.sect`, `when.sectRank`, `when.craft: { is, rank }`.
- `order: { wants? }`: a delivery. It is paid by the board, so it has no `pay`.
- `owns: 'house' | 'boat'`: theirs at its end.
- `givesBy: { answer: gain }`: `gives`, by the last answer (the three blue bowls).

**`use`, beside `keep`** (one, or one for each answer)
- `{ is: 'thing' }`: the task hands over the thing itself. `{ is: 'show', to, says }`: shown once to a person.
- `{ is: 'opens', at, says }`: used at a shut thing. `{ is: 'shelf', line }`: stands on the shelf at home.
- `{ is: 'map', place, name }`: marks a place. `{ is: 'set', set }`: one of a set.
- After show, opens, shelf and map, `{ used: '<task>' }` holds: give the person a new line, or open something `hidden`.

`node scripts/keeps-to-use.mjs <land>` lists the keepsakes with no use.

**Still to write for the two lands**
- Their items exist and work, but only the willow staff is handed over. The list is `NOT_HANDED_OVER` in `src/steam/keepsakes.test.ts`.
- `TWO-LANDS-TO-READ.md` tells the owner that keepsakes "are not items and do nothing". Change that page with the data, so the owner reads what is true.
- The page about water: seven leaves with `use: { is: 'set', set: 'waterLeaves' }`, and a thing opened by `{ set: 'waterLeaves', of: 7 }` whose task gives `manual_flowing_river`.
- `willowmere:twoLanternCrossing.song` is in `src/steam/tasks/lands/willowmere.ts`. It needs a person at the crossing who offers it.
