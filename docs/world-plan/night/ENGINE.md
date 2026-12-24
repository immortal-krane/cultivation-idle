# What the engine offers the places (save version 172)

Everything below is a method of `Game` (`g.`) unless it says "read". Reads come from the file named. Every method saves and
commits by itself. A **why** function returns the sentence to show, or `null` when it can be done. Ranked Ascent cultivators
(`s.legacy.seasonal`) get no gains, crafts, ripening or blessings: the why functions say so. All names and lines are drafts.

## 1. Gains: `g.gainAt(place, gain): string[]` (`systems/knownGain.ts`)

A task's `gives` is a `Gain`. New fields, beside `insight`, `body`, `art`, `item`, which are unchanged:

| Field | Type | How often | Limit |
| --- | --- | --- | --- |
| `karma` | whole number, -3 to 3, not 0 | once ever at the place | 30 in all, over every place |
| `skill` | `SkillId` | one lesson a real day in each profession | a twentieth of the level they are on; nothing if that profession is still closed |
| `recipe` | piece id with `taught` (only `remedy.antidote` today) | once ever | |
| `craft` | `CraftId` | taken on by the teacher, as Helper | |
| `piece` | id of a deed (table in 2, without materials) | written down once | counts for the rank |
| `blessing` | `'fishing'` | once a walking day at the place | `'cord'` is an item, see 4 |

`insight`, `item`, `karma` share the one "once ever" of a place id: put them in one gain. `fairGain(gain)` says whether a gain may
be written at all: use it in your tests. A thing to be had again (a new blessing cord) is `pay: { itemId: 'blessing_cord' }`, once a day.
Beds, the cup, the house, the boat and deliveries are open to Ranked cultivators too, since they make nobody stronger.

## 2. Crafts (`systems/steamCraft.ts`, `data/steamCrafts.ts`)

`CraftId`: `clay` `bees` `brewing` `bamboo` `boats` `beasts`. The staff is Willow Staff Hall's own six ranks, not here.
Ranks: `CRAFT_RANKS[0..4]` = Nobody yet, Helper, Apprentice, Hand, Trusted Hand. Three DIFFERENT pieces a rank.

- `g.beginCraft(craft): boolean` the teacher takes them on.
- `g.makePiece(id): string[]` makes it (or writes a deed down); what is told, `[]` when it cannot be done.
- `g.gatherRaw(raw): boolean` a day's digging or cutting, each once a walking day wherever it is had: `blueClay` 6, `thinCane` 6,
  `lakeReed` 6, `mountainPlum` 3, `pineResin` 3, `spiritClay` 1 (Core Formation, sense 135).
- Read: `craftRank(s, craft): 0..4`, `piecesMade(s, craft): string[]`, `hasMade(s, id)`, `knowsRecipe(s, id)`,
  `pieceWhy(s, id)`, `rawWhy(s, raw)`; `PIECES`, `PIECE_BY_ID`, `CRAFTS`.

Pieces (rank). K = comes out of the kiln, H = out of a hive, J = out of a jar (see 3), D = a deed: `piece` in a gain, or `makePiece`.

- **clay** (all K): 1 `clay.cups` `clay.bowlCracked` `clay.bowlThumb` `clay.bowlWhole` `clay.tiles` `clay.medicineJar`;
  2 `clay.wineJar` `clay.vase` `clay.lamp`; 3 `clay.spiritJar` (Core Formation)
- **bees**: 1 `bees.pale` H `bees.clear` H `bees.dark` H `bees.seal` `bees.cake`; 2 `bees.rice` `bees.candle` `bees.salve`; 3 `bees.swarm` D
- **brewing**: 1 `brewing.yeast` `brewing.mash` D `brewing.vinegar` `brewing.plum` J `brewing.honey` J `brewing.old` J (any jar of three
  years); 2 `brewing.lees` `brewing.lotus` J `brewing.pine` J
- **bamboo**: 1 `bamboo.splints` D `bamboo.basket` `bamboo.mat` `bamboo.fence` D `bamboo.flute`; 2 `bamboo.blind` `bamboo.wall` D;
  3 `bamboo.screen` `bamboo.bed`
- **boats**: 1 `boats.mend` D `boats.rope` `boats.pitch` `boats.perch`; 2 `boats.crabPot` `boats.net` `boats.plank`;
  3 `boats.sail` `boats.tank` `boats.lantern`
- **beasts**: 1 `beasts.feed` `beasts.brush` D `beasts.wash` D `beasts.fence` D; 2 `beasts.night` D `beasts.stray` D `beasts.ride` D;
  3 `beasts.calm` D `beasts.pair` D
- **no craft**: `remedy.antidote`, once its recipe is taught

## 3. Things left to ripen (`systems/leftThere.ts`)

One list, `s.kept.left`. `at` is your own id for the exact spot (letters, digits, `:._-`, up to 60), for example `blueBowlKiln.chamber`,
`tipsyHeron.shelf1`, `heronwatch.pot2`, `yusBeeCliff.hive1`. One thing stands at each. It goes by the world's clock, also while they are away, and never spoils.

| kind | `what` | ready | how many | takes | gives |
| --- | --- | --- | --- | --- | --- |
| `hive` | `pale` `clear` `dark` | 6 h | 1, 2 for a Trusted Hand of bees | nothing | 2 honey, 1 wax; it stays and fills again |
| `kiln` | a K piece id | 2 h | 1 firing of 1 to 3 of one piece (`n`) | its materials | the pots |
| `jar` | `plum` `honey` `lotus` `pine` | 6 h, 24 h, 72 h, 240 h, 720 h | 6 | wine jar, 3 rice, yeast, seal, its own | 3 cups of its age |
| `pot` | `lake` | 8 h | 3 | 1 crab pot, once | 2 crabs; it stays |

- `g.leaveThere(kind, at, what, { n?, spiritJar? }): boolean`; `spiritJar: true` uses a jar of humming clay: twice as quick, and the jar comes back.
- `g.takeLeft(at): string[]` what is told; `[]` when nothing is ready.
- `g.moveHive(at, what): boolean` other flowers. What was half full starts again; full honey must be taken first.
- Read: `leaveWhy(s, kind, at, what, opts)`, `leftAt(s, at): LeftView | null`, `leftViews(s): LeftView[]`.
  `LeftView = { kind, at, what, name, ready, stage, nextSec, gives }`: `stage` is a wine's age in words or `''`, `nextSec` the real seconds
  to ready (or to the next age, 0 at the last), `gives` `[itemId, qty][]`.

## 4. Blessings (`systems/blessing.ts`): one at a time, a new one replaces the old

- `g.blessAt(place, 'fishing'): boolean` an hour in which spirit fish bite a quarter more often; once a walking day at a place.
- `g.tieCord(): boolean` uses up a `blessing_cord`: no spring flood on the next journey, and it is gone on arrival.
- Read: `activeBlessing(s): BlessingId | null`, `blessWhy(s, place)`, `cordWhy(s)`, `BLESSINGS[id].name / .line`.

## 5. Bed, cup, chest, house, boat (`systems/steamHome.ts`)

- `g.sleepAt('inn' | 'house'): { hour: 6 } | null` an inn takes 8 stones, their own house at Whistling Canes nothing. They wake with full vitality.
  **The client sets its own clock to `hour`.** World time does not move, so nothing ripens faster. Read: `bedWhy(s, where)`, `BED_PRICE`.
- `g.fillCup(): boolean`, `g.drinkCup(): boolean` `stone_cup` and `stone_cup_full`; a drink gives a fifth of their vitality, not in a fight. `cupWhy(s, 'fill' | 'drink')`.
- `g.eatAtHome(itemId): boolean` a dish at their own table: with a blue bowl the meal lasts a tenth longer.
- `g.putInChest(itemId)`, `g.takeFromChest(itemId): boolean` needs the camphor chest. It is the ring's own lock. Read `inChest(s): string[]`, `chestWhy(s, itemId)`.
- `g.takeHouse(): boolean`, `g.takeBoat(): boolean` once, for good, through every life. `g.fitBoat('sail' | 'tank' | 'lantern'): boolean` uses up
  `boat_sail`, `boat_tank`, `boat_lantern`. Read `s.kept.house`, `s.kept.boat.own / .sail / .tank / .lantern`, `fitWhy(s, change)`.

## 6. Deliveries (`systems/orders.ts`)

`Order = { id, land, wants?: Given[] }`, `land` a region id. From and to are your words: the page says when it has arrived.
- `g.deliver(order): number` stones paid, 0 when not. It takes one of the THREE requests that land's board has this week, and the goods in `wants`.
- Read: `orderWhy(s, order)` (ask before they set out, too), `ordersLeft(s, land)`, `orderPay(order)`, `fairOrder(order)` for your tests.

## 7. Spiritual sense (`systems/sense.ts`)

`senses(s, n): boolean`; `spiritualSense(s): number`; `senseOfRealm(r)` what a realm alone gives: 45 each, so Foundation 90, Core 135, Nascent 180.

## 8. Goods (`data/steamGoods.ts`; all `steam: true`)

Raw `blue_clay` `spirit_clay` `thin_cane` `lake_reed` `mountain_plum` `pine_resin`. Pots `medicine_jar` `wine_jar` `spirit_clay_jar` `roof_tile`.
Bees `pale_honey` `clear_honey` `dark_honey` `beeswax` `jar_seal` `honey_salve` `honeyed_rice` `honey_cake`.
Brewing `wine_yeast` `rice_vinegar`, `wine_<plum|honey|lotus|pine>_<season|year|three|ten|thirty>`. Remedy `plain_antidote`. `bamboo_flute`.
Boats `twisted_rope` `boat_pitch` `boat_plank` `hand_net` `crab_pot` `lake_crab` `smoked_perch` `boat_sail` `boat_tank` `boat_lantern`.
Given `blessing_cord` `goose_feather` `stone_cup` (`stone_cup_full`).
Furniture `furn_clayCups` `furn_clayBowlCracked` `furn_clayBowlThumb` `furn_clayBowlWhole` `furn_clayVase` `furn_clayLamp` `furn_waxCandle`
`furn_caneBasket` `furn_caneMat` `furn_caneBlind` `furn_caneScreen` `furn_caneBed` `furn_camphorChest`: for looks only, no bonus.

The keepsakes of the drafts as `gives: { item }`: honey `pale_honey`, cord `blessing_cord`, flute `bamboo_flute`, basket `furn_caneBasket`,
chest `furn_camphorChest`, cup `stone_cup`, feather `goose_feather`; the note on antidotes is `gives: { recipe: 'remedy.antidote' }`.
