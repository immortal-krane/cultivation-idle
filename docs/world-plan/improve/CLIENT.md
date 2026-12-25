# What the Unity client does with the second layer

Everything here is **compiled outside Unity, not seen**. No part of it has run in the game. The engine's side (`src/steam/clientMore.ts`) has its own test,
which passes.

## What the engine tells

`changed(land, hour)` has three more things in it (`landMore`):

- `roams`: every moving place of the land and its stop today: `{ id, place, stop, near, says, left }`.
- `stay`: the room they have paid for, or null: `{ place, room, of, left }`. `place` is a new place's id, or `<land>:room.<town>.inn` for a town's inn.
- `more`: by place id, only where there is something: `plots` (`id, by, look, part` from 0 to 1), `beasts` (`id, by, name, body, tall, stage`),
  `orders` (`id, by, n`, ready ones only). `by` is the person or thing whose button it is, `id` the short name the layout uses.
  `placeView(g, placeId, hour)` gives the same for one place, with `changed`.

`inHand()` has `course` (`time` or `marks`) and `best` for a course, and `hand` for one that is done where one stands.

Left out: beds, animals and orders in ordinary houses. All inns of a town are one inn to the engine, so nobody could say in which of them a cat sits.

## What each new thing does

| What | Where | What it does |
| --- | --- | --- |
| Being taken somewhere | `Crossing.cs` | The page closes, the picture fades, the talk stands on the dark (3 to 14 s, the use key skips), and they stand at that place's way in. It tries every way in, then around the middle, then where they set out from, and says so if they had to turn back. Nothing else runs meanwhile (`Rides.Aboard`). |
| No fare in a fight | `Folk.cs` | A `work:` or `do:` button pressed while a beast is after them is not sent at all, so nothing is paid. |
| A bench at a new place | `Folk.cs` | They work where they stand, turned to whoever or whatever has it. |
| `sits` | `Folk.cs` | Seated where they stand; in a room, on its stool or mat. |
| Courses | `Errand.Course.cs` | The clock, or how many marks, at the top in the middle, with their best under it. Marks are posts, or rings where the layout says `ring`. The end is told by the engine's words. |
| Courses by hand | `Errand.Hand.cs`, `Core/HandGame.cs` | Four small games on one bar, see "Courses by hand". |
| Moving places | `School.Roams.cs` | People, things, marks, rides and outs go to today's stop together, only when nobody of the place is in sight any more. |
| Beds, animals, orders | `Kept.cs` | Within about 110 m: the crop as high as it is far on, the animal beside its keeper (it looks round at them, sooner the better it knows them), a tied parcel at the maker. |
| A rented room | `Kept.cs`, `Household.cs` | One bed is theirs: no guest lies in it, a lantern stands by it, and the inn's door opens at any hour. |
| Things that come and go | `Changed.cs`, `LandSpots.cs` | The second layer's `changed` objects, what stands at one stop only, and the kit's pieces for kept things. |
| Beasts that watch, beasts that live there, crowds of a day | `School.Beasts.cs`, `Core/Watch.cs` | `eyes`, `beasts` and `gather` of the layout. The head turns before it is sure. |
| What gives and comes back | `School.Adrift.cs`, `Core/Giving.cs` | `gives`: a post trembles, goes down under one, and comes up when they are off it. |
| Lamps, boats and dust devils that go by themselves | `School.Adrift.cs` | `drifts`: along a line, only within 160 m, lamps and boats only where there is water. |
| A sky of its own | `School.Adrift.cs`, `Weather.cs`, `SkyClouds.cs` | `sky`: other weather at a place on its day, or a storm that lies below it, lit from within now and then, the thunder as late as it is far. |
| Sounds of one place, and a place that is still | `School.Voices.cs`, `SoundVoices.cs`, `Core/SoundVoice.cs` | `voices`: a hum, a fall, a bell, looms, pipes, birds, each made by code and heard from its spot. `still` fades the land's birds and wind. **Nobody has heard any of it.** |
| A boat with no oars | `Rides.cs` | `kind: "boat"`: one sits in it and it goes, from bank to bank. |
| Things that are gone, moved or mended | `Changed.cs` | `not:x`, `a+b`, and seven small shapes made in code. A patch of roof finds its roof. |
| Who somebody is | `Folk.cs`, `Household.cs` | "The doctor" over the talk in a house that has become something else. |
| Customers | `Crowd.Stall.cs`, `Core/Bargain.cs` | People of the street who stop at a market stall now ask the price. The keeper answers, and they pay, walk off, or are called back. No body is added. **No stall in the game belongs to the player**, so there is none to serve at. |
| Flags as checkpoints | `Errand.Slips.cs` | On a course by time, whoever falls, strays or stands too long is set down at the last flag, up to three times, and the clock goes on. On a course by marks only where a mark has `flag`, and twice. |
| Swimming | `School.Waters.cs`, `Walker.cs` | Only inside a place's `waters` with `swim`: past chest depth the water carries them, at about half their pace, the sword put away. Upright, with the walking movement: there is no stroke, and no diving. Nowhere else has the depth one can wade to changed. |
| Tides | `School.Waters.cs`, `Waters.cs` | A sheet of water of its own rises and falls at a place by the hour, or fills once a change has come true. It counts for wading, boats and lamps. The sea itself stands still. |
| Heavy steps | `Errand.Slips.cs`, `Core/Bargain.cs` | A stone, sack or crate leaves 72 percent of one's pace, a basket or jar 86, and the steps sound heavier. Never against the clock, in the saddle or in a fight. A mark's `heavy` makes the way to it slower and slower. |
| Beside whom they belong to, secret landings | `School.Inside.cs`, `OwnBoat.cs` | In an inside, whoever has no spot of their own stands 1.2 m from the one named by `by`. A landing with `hidden` is offered only once one has been there. |
| The compass, the map | `Compass.cs`, `MapScreen.Places.cs` | Above and below; a moving place is marked at today's stop. The filters stand in one to three lines and never run off the sheet. |
| Pages that open and change | `Folk.cs`, `Hud.cs` | Presses in the first 0.35 s of a page count for nothing, and the light stays on the button it was on. An answer that comes after the page was left opens none. Tab closes "What is yours". |
| When the engine fails | `EngineHost.cs`, `Folk.cs` | "That could not be done just now." The page stays open, the engine's clock goes on, each fault is in the log once. |
| Long pages | `Folk.cs` | A page with much to read is made wider (900, 1200 or 1500), never wider than the screen. A refused button shows its `under`. |
| The tour | `PlacesTour.cs` | Goes to a list of places and presses each work once. See below. |

### What ends a course

- **By time**: running never spoils it, except with a full bowl, jar or yoke. Water at a mark that lies in water does not either.
- **By marks**: down from the posts (0.3 m under both), into water, more than 3 m off the line on level ground (5 m between posts), standing about
  between two marks for 3 s, or touching a mark with `wrong`. The task's fitting word is told, else its first.
- On a course nothing is worked with the hands: one runs through its marks.

## Courses by hand

`CourseDef.hand` (`src/data/steamWorks.ts`), only for a course by marks. Each mark is one round, a little harder than the last. A miss ends the run with the marks they have.
All four are one bar with a band between two posts and a point that moves:

| hand | for | what one does | first round to last |
| --- | --- | --- | --- |
| `aim` | arrows, throws | press when the wandering point is in the band; 9 s to a round | band half as wide or less, point faster |
| `breath` | a held breath, cold water, heat | hold the key, let go in the band | held longer, band narrower |
| `steady` | standing still, a fine cut, a taut line | keep the point in the band with left and right for 4 to 6 s | pulls harder, band narrower |
| `tap` | a rhythm | press on four beats that are seen and heard | from 60 to about 100 beats a minute |

- Keys: Interact or Strike plays (E, left mouse button, A, right trigger), the walking keys or left stick lean, Dodge ends it for the day.
- Not by colour: the band has two posts, and the point grows taller and broader inside it.
- With "Calm camera" on or "Work at places: by itself" everything runs at two thirds of the speed and the bands are 1.4 times as wide.
- A menu holds it up, and the round begins again afterwards. When a beast is after them the run ends with the marks they have.
- Two words in `spoilt`: the first is told for a miss, the last for giving in (letting go too soon, Dodge, walking off). One word serves for both.
- The engine takes no round sooner than a hand could do it (`HAND_LEAST` in `tasks/run.ts`): such a mark does not count, and nothing is lost.
- The rules are played outside Unity by `unity/Core.Tests/HandTests.cs`: a good player makes every round, one who does nothing or presses blindly does not. How it feels nobody knows yet.

**Set already**: `heronwatch.down` and `roofsBelow.depths` breath, `townReedLanding.oldOne` and `townMillrace.hair` steady, `arrowOrchard.run` aim, `dustDevilsParliament.pace` tap.
`dustwheelCircle.hoop` stays on foot: its marks go round the track. `redDustTowns.ts` has no course.

**Every course of the 16 lands that is done by hand has its hand now** (`grep -n "hand: " src/steam/spots/more/*.ts`).

On foot, with their marks laid apart: azureFoothillsSect `TRIAL.posts`; blackwindMarsh `BANKS.nearer`, `STAKES.count`, `STAKES.cup`; cloudpiercer `secondCup.goats`, `leopardsThreeDoors.across`,
`nineGaps.line`, `stairThatGoesDown.bad`; cloudpiercerTowns `SADDLE.stair`, `SILVER.seam`; fallenBattlefield `S.dark`, `D.follow`; frostpeak `nineHundredthStep.climb`, `blueThroat.deep`;
ghostlightFens `DARK.far`, `CRANE.near`, `WICK.wind`; soulValley `ninefoldArrayField.rows`; venomJungle `RUST.tops`, `EAR.nine`, `STILL.edge`.

## The board

A game of Chinese chess is a work (`board`, src/steam/works/board/). Its rules are `rules.ts`, whoever sits across is `think.ts`, what is kept and given is `run.ts`, the pages are `pages.ts`. Any page of it that shows a game has one thing more than other pages, `board`:

```
{ who, you: 'red'|'black', turn: 'you'|'them'|'', at, legal: ['b2e2', …], press, think, last: 'h9g7', check, over: ''|'won'|'lost'|'drawn', moves, took }
```

- `at` is ninety letters, nine to a rank, from red's own side and red's left: `K A B N R C P` general, guard, elephant, horse, wagon, cannon, soldier; capitals red, small letters black, a full stop nothing.
- **A move** is the id `press` + the move, sent like a button of the page. Both `press` and `think` come with their `work:<n>>` in front, as buttons do. Only what is in `legal` is taken; anything else, and the same press twice, gives the page as it is.
- **While `think` is not empty** the other is thinking: press `think` again about every 0.3 seconds until it is empty. Each press looks at some 6000 positions and stops, at most eleven times for a move. Nothing is lost if the client leaves off: the same thought comes out again.
- `text` is empty when nobody says anything. What was said last stays until the player moves again.
- An answer without `board` belongs to an ordinary page: the table is cleared, and that page shows.
- Leaving at any moment is right. Every move is in the save as it is made (`kept.world.boards`, a short string).

The client's part is `Core/BoardView.cs` (what is under the cursor and in the hand; tested by `Core.Tests/BoardTests.cs`), `Core/BoardSigns.cs` (the signs as strokes), `Game/BoardInk.cs` (the drawing) and `Game/BoardTable.cs` (the keys, the sheet beside it, the asking). Nothing calls it yet. In `Folk.Show`, directly before `if (more) Open(p, t, toast, held); else ask = 0f;`:

```csharp
if (more && p["board"] != null && BoardTable.Open(keeper, t.kind, t.id, v, x => Show(x, t))) return;
```

In `Core.Tests/Program.cs`, beside the others: `BoardTests.Run(Check);`

Every `answer` asks for the save to be written, a thought as well. It need not: in `answer` of src/steam/engine.ts, `wantsSave = true;` could be `if (!/>(think|wait):/.test(pressed)) wantsSave = true;`. The answer to a move is then written with the next one, and comes out the same if it is lost.

To try in Unity: the Cool Cellar, the chess board. Is the board as large as it can be, at 100 and at 160 for the size of the text? Can red and black be told apart in a grey picture? Does one see at once where a piece may go, what moved last, and that the general is in check? Keys, controller and mouse, each for a whole game. Leave in the middle, close the game, come back. Is the wait for the quiet gentleman bearable on the slowest PC?

## What the layout may have

All of these are optional and go in a place's `run` (`shared/world/spots/<land>.json`). Places are `[east, north]` on the land, facings as everywhere else.

```jsonc
"arrive": { "at": [1840, 612], "facing": 0, "up": 0 },   // where a ride sets one down; without it the build looks along `wayIn`
"stops": {                                               // for a moving place: the ids of its RoamDef
  "ford": { "at": [2100, 540], "turn": 0 },              // where the middle of the place (its `at`) comes to lie, and how far it is turned
  "hill": { "at": [2460, 800], "turn": 90 }
},
"changed": [ { "id": "tents", "stop": "ford", "model": "campTentPlain", "at": [2104, 548], "facing": 180 } ], // there only at that stop; `at` is where it really stands
"kept": {                                                // by the short id: the plot's `as`, the beast's or the maker's last word
  "bed": { "at": [1851, 640], "facing": 90, "bed": false },   // `bed: false`: a bed stands there already, put only the crop on it
  "goat": { "at": [1846, 644], "facing": 200 },
  "smith": { "at": [1830, 650], "up": 0.9, "model": "goodsCrates" }  // a kit piece instead of the plain parcel
}
```

`eyes`, `beasts`, `gather`, `gives`, `drifts`, `sky` and the boat have their form in `LAYOUT-FIXES.md`, orders 11 and 12; `waters`, `flag` and `heavy` in order 14.

**`motions`: pieces that move by themselves** (`School.Moves.cs`, sums in `Core/PieceMoves.cs`; compiled and tested, not seen). Not called `moves`: that word is taken twice, by the machines of `LandParts.cs` and by the script's own rows for people.

```jsonc
"motions": [
  { "piece": "ring", "model": "sightingRing", "at": [-2720, 2316], "up": 2.2, "facing": 0, "how": "turn", "axis": "x", "every": 90, "while": "not:ringGreased" }, // a piece of its own: the build puts it down
  { "piece": "lampLit", "how": "beam", "pivot": 3, "every": 24 },                                  // no model: the row of `changed` with that id moves
  { "piece": "frame1", "model": "raiseHouse1", "at": [9458, 1494], "how": "show", "hours": [8, 11], "while": "frameFlag" }
]
```

| `how` | `by` (usual) | `every` (usual) | what it does |
| --- | --- | --- | --- |
| `turn` | degrees (360) | seconds (60) | round its `axis` (y); stops where it is when its time is over |
| `swing` | degrees (6) | seconds (5) | to and fro about its `axis` (x) |
| `sway` | degrees (3) | seconds (7) | the same, uneven, as in wind: strips, bridges, canes |
| `bob` | metres (0.08) | seconds (7) | up and down |
| `wander` | metres (4) | seconds (90) | about its spot, over the ground |
| `slide` | metres along `axis` (1, y) | seconds it takes (6) | goes there when it is due and stays; back when it is not. `by` may be negative |
| `shift` | metres along `axis` (1, x) | **hours of the game** (6) | stands elsewhere, only while nobody looks |
| `watch` | degrees (35) | | turns to the player within 20 m; with `unseen` only while nobody looks |
| `glow` | share it dims by (0.5) | seconds (5) | its lamp; one without a lamp gets one for the night, `pivot` metres up |
| `beam` | degrees (360) | seconds (24) | a far light that goes round at night, `pivot` metres up. It lights what it falls on; there is no shaft in the air |
| `show` / `hide` | | | there only, or gone only, while it is due |

- Due: all of `hours` [from, until], `days` (every so many, or [every so many, which]) and `while` ("id", "not:id", joined with +) that are given. `while` takes the ids that `changed` and `after` take.
- `pivot`: how high over its foot it hangs or has its axle. `unseen: true`: only while nobody looks. `kind: "light"` in place of a `model`: the lantern of `changed`.
- **`tread: true` on everything one can stand on**: it is slowed until no part of it goes faster than 0.35 m/s, and leans 5 degrees at most. Nobody is carried along by it.
- Several rows with one `piece` add up; the first of them has the model and the place. A piece in a cavern has `inside` instead of `at`, and the cavern's spot of the name `piece`.
- A piece among the `entries` cannot move, it is part of the still land: take it out there and give it a row here.
- Asleep past 170 m, and out of sight unless one stands within 14 m, it has `unseen` or it throws a beam.

**`waters` in a cavern**: `{ "inside": "<place>", "spot": "<a spot of the cavern>", "r": 30, "low": -0.2, "up": 1.9, "high": [5, 17], "swim": true }`. The heights are over the floor of that spot. `still: true`: the cavern draws that water itself. Keep the top half a metre under the ceiling: nothing here knows how high it is. One swims on the water and not under it, so a way under a sill stays told.

**`gather` with a `way`**: `{ "way": [[..], [..]], "n": 20, "pace": 1.1, "hours": [19, 23], "after": "<id>", "lantern": true }`: up to twenty go along it two and two from the first hour on; how long it takes comes from `pace`, the second hour does not count. It needs no `at`.

**`motes`: small lights and light things** (`School.Motes.cs`, sums in `Core/Motes.cs`; compiled and tested, not seen).

```jsonc
"motes": [
  { "how": "settle", "at": [-3181.7, 1308.9], "n": 26, "wide": 5, "hours": [19, 5] },      // moths: round the middle, and down on whoever keeps still there
  { "how": "lean", "at": [-2289.3, -3426.1], "house": true, "wide": 3.5, "n": 300, "up": [2.6, 6.4, 10, 13.6] }, // flames round four walls, by floors
  { "how": "run", "line": [[..], [..]], "n": 140, "wide": 1.2, "pace": 1.4, "apart": 60, "rain": true, "hours": [20, 5] },
  { "how": "blow", "at": [5500, 2307], "n": 30, "wide": 8, "up": 1.6 },                     // down that goes with the wind
  { "how": "tips", "line": [[..], [..]], "up": [9, 7.5], "after": "<id>" }                  // blue fire, one on each point
]
```

- All: `hours`, `after`, `before` as elsewhere; `rain`: only while it rains; `low` and `tip`: colours. At most 400 in a row, all of them one mesh.
- `settle`: the first comes after 5 seconds of keeping still, then one after another; whoever moves has lost them in two. `lean`: from 9 m on, to whoever is on the same floor. `house`: only while the player is inside that house; `up` counts from its door.
- `run`: at `pace` metres a second, the next light `apart` metres behind. `up` of `tips` is over the ground, one for each point in turn.

**`beasts` in a cavern**: `inside` instead of `at`, and a spot of the cavern called by its `id`, or with `n` above 1 by `id` and a number (`python1` …). They lie where they are and turn their heads.

**`lore`: somebody or something with words of their own** (`School.cs`). A person or a thing of a layout may have `"lore": "order.reed"`: the id of one of the eighteen small orders or of the Returning Lamp (`src/steam/lore/`). Then the page is the one of `doorLore.ts`, they are there without the place's words naming them, and the marks of their tasks (`order.reed.night`) are looked for in the `marks` of that place. An errand that is not called after its giver (`lamp.errand.lastlamp`, of `lamp.boy`) is named in their row: `"offers": ["lamp.errand.lastlamp"]`.

**`did:<mark>`: something changes while one is at it.** Wherever an id is asked for (`changed`, `motions`, `voices`; also `not:did:…` and joined with +): true once the player has done that mark, until they do it again from the start or go away. So lamps burn pole by pole, nets hang where they were set, a straw man falls when he is struck. `after` and `before` do not take it.

**`voices`: sounds that belong to one place** (`School.Voices.cs`, made in `Core/SoundVoice.cs`; compiled and measured, not heard). No recordings: every sound is made by code the first time somebody comes within its reach.

```jsonc
"voices": [
  { "of": "still", "at": [68, 1088], "r": 40 },                                   // birds, insects and wind fall silent inside it
  { "of": "hum", "spot": "hum", "near": 5, "reach": 60 },                         // goes on
  { "of": "bell", "spot": "bell", "pitch": 0.75, "every": [45, 75], "hours": [17, 21] },
  { "of": "chain", "spot": "chain3", "on": "chain3", "pitch": 1.2656 },           // only when that mark is done
  { "of": "looms", "spot": "loom", "through": true, "hours": [7, 20] }            // heard through a floor
]
```

| `of` | what one hears | by itself |
| --- | --- | --- |
| `hum`, `blade` | a very low note; a thin one of metal | goes on |
| `fall`, `sand` | falling water; sand that hisses in gusts | goes on |
| `pipes` | five notes that breathe in and out, as loud as the wind is | goes on |
| `loom`, `looms` | one loom; eleven, each at its own pace | goes on |
| `saw`, `potWheel` | a long saw to and fro; a potter's wheel | goes on |
| `voices` | people far off, without a word | goes on |
| `bell`, `bellTin`, `bellCrack`, `bellIron` | good bronze; high and soon over; with a wasp in it; "tonk" | every 40 to 90 s |
| `chain`, `rock`, `stonePipes` | a taut chain struck; a knock on rock; one note of a stone pipe | 40 to 120, 20 to 60, 9 to 28 s |
| `beat`, `brush` | the sea in a hole in the rock; three strokes of a brush | 5 to 8, 5 to 16 s |
| `wren`, `thrush`, `robin`, `warbler`, `birds` | the four of the glen; any of them | every 12 to 45 s |
| `still` | nothing: `r` metres of silence | |

- Where: `at`, or `spot` (a thing or a mark of the place), or `inside` and `spot` (a spot of the cavern). `up`: metres over the ground.
- `pitch`: 1 as it is, 2 an octave higher; two numbers: somewhere between them each time. `near`, `reach`: metres to which it is heard whole, and at all. `loud`: 0 to 1. All have a usual value.
- `every` [a, b]: seconds between two. What goes on then comes for one round, and dies away. `hours` and `while` as in `motions`.
- `on`: one name or several: it sounds when that mark is done or that thing's page is opened. With `on` and no `every` it is never heard by itself.
- `on: "say:<lot>"`: when that lot is shown to be judged. `Folk.Show` calls it, after the line with `BoardTable.Open`:

```csharp
if (more) foreach (var b in Items(p, "buttons")) if (S(b, "id").IndexOf("say:", StringComparison.Ordinal) >= 0) { School.Lot(S(b, "id")); break; }
```

- A roof leaves little of it (not within 7 m, that is the same room), the ground less, `through` always little. Birds and voices are silent in rain and while something is after them. The volume of everything counts for all, and the slider for the world around one for what goes on.
- Out of reach a row has no object and no clip, and is asked twice a second. `Core.Tests/SoundTests.cs` measures the sounds and reads every row of the layouts.

Marks of a course: `ring: true` for one to go through (`up` over 2.5 m: to fly through), `up` for the top of a post, `wrong: "<word>"` for what must not be touched.

The marks of a course by marks that is run on foot have to lie apart, at least 4 m, or they are all reached at once. A course with `hand` needs a spot for its **first** mark only: its marks are rounds.
Without that spot it can be begun anywhere in the place.

A moving place's houses stand where they were built: what moves with it is what the list above names. Its nameless people (`crowd`) go with it too.

## Plain stand-ins

- An animal is one of the game's own creatures made to size (a cat is a small snow leopard, a dog a small wolf). **There is no body for a horse, mule, donkey or camel**: a heap of straw and a bowl stand there, and the log says so once (`[Kept] no body for`).
- A finished order is a parcel made in code, unless the layout names a model.
- Things carried that have no shape of their own (a wheel, a bow, a gourd, a stone) are still a box.
- Every kit piece asked for and missing is in the land's build report, as before.

## What to try in Unity, in this order

1. Open the project and let it compile. Then build one land (the Foothills) and read the report: "no dry, level, open ground found to come in by", "the middle of the stop", "NOT PUT DOWN".
2. Run the tour on a **test account folder** for that land (below), and read `places-tour.txt`.
3. By hand, a page with four long paragraphs and eight rows: is it easy to read, also with the letters at 160 percent? It is still made smaller when it is taller than the screen.
4. A ride: the words on the dark, the use key, where one stands afterwards. Then one to a place on an island, and one to a place on stilts. Then press it with a beast at your heels.
5. A bench and a seat at a new place: facing the right way, not inside a table.
6. A course by time: does the clock read well, is a post seen from the one before, is a mark reached at a full run? Then one in the saddle.
7. The four games by hand, each with keyboard, mouse and controller: `arrowOrchard.run` (aim), `heronwatch.down` (breath), `townMillrace.hair` (steady), `dustDevilsParliament.pace` (tap). Is the last round hard and not hopeless? Does the beat sound together with the picture? Open a menu in the middle of a round, let a beast come, press Dodge, and once with "Work at places: by itself". Letters at 160 percent.
8. A course by marks on posts: fall off on purpose. Then one on level ground: stray, and stand still. Are 3 m and 3 s fair?
9. A kept animal: size, feet on the ground, the animations at that size. A bed with a crop half grown and ripe. A finished order: on the bench, not in it.
10. A paid room in an inn: which bed has the lantern, does the door open at night, does the guest stay out of it, and are the door's hours back the day after?
11. A moving place with `stops` in its layout: change the day while standing in it (nobody may vanish before your eyes), then far from it.
12. A page with something that cannot be taken back (giving up a request, the bloodline): press twice as fast as you can. The second press must do nothing. Press Esc while an answer is on its way: no page may come back. Tab opens and closes "What is yours".
13. The Basking Banks at midnight, once the layout has its `eyes`: Old Sunken-Eye lies on the bank, right size, belly on the ground. Come from his left: nothing. From his right: he raises his head first, then one is seen. The Three Doors by day: she is in one door, 45 minutes later in another, and never changes while one looks.
14. Stubborn Hollow after the roof is mended: the new patch lies on the roof, as steep as it is, and not on a tree or a wall.
15. The storm under Stillrain on guest day: does it lie below the terraces and hide the valley, does it look like cloud and not like plates, is the flicker soft? How much does it cost a frame (up to 210 puffs more)?
16. A stake that gives: is the trembling seen in time, does one fall cleanly, does it come up again beside one and never through one? Lamps and boats on a river: on the water, not in it. The dust devils: thick enough to be seen, loose enough to see through.
17. The doctor's house: "The doctor" over the talk, from the person and from the table. The right one, with two at work in one room?
18. The compass on a mountain: a mark straight above says ", above", and it is not taken off until one is up there.
19. Text at 160 percent: the map's filters, with the card open and without.
20. Frame times in a town with a kept animal and with a course in hand. A course looks for its mark 16 times a second, most of the rest here twice a second or less.
21. A market street by day, for five minutes: does somebody stop, ask, get an answer and go? Do they face the table and the keeper them? Does one who is called back turn round without a jerk?
22. `ghostlightFens:reedWalkersLine.run`: go into the water after the third flag. One should stand at the third flag, the clock still running. The fourth time in one run it is over.
23. Once the layout has `waters`: wade out until one is lifted, swim round, come ashore. Head and shoulders out, no bobbing between standing and swimming, no way out past the edge of the circle. Does the walking movement look tolerable under water, or does it want a clip?
24. A tide at its edge: does the slope go under the land without a hard line, and does the new water flicker against the old? Stand in it while it rises.
25. Carry the sack or the stone of any task: slower, but not tiresome?
26. The Cold Row and the street behind the gate: whoever is `by` somebody stands beside them, not in a wall and not in each other.

27. The sounds of one place, once the layouts have `voices`, with headphones and once without. For each: is it what it is meant to be, or only a noise? Too loud, too soft, tiresome after three minutes?
    - The Eighth Peak's Footing: walk into the ring. Do birds and wind fade within a few seconds, and come back outside? Is the hum there on small speakers at all (82 Hz)?
    - The Temple of the Falling Water: from far off to the lip. At dusk the bell is nearly lost in the river, and one's own four strokes are not.
    - The Nine-Chain Kiln: strike all nine. Does each sound as it is struck and not a second late? Can one hear that the fifth is flat?
    - The Quiet Loom House: eleven looms through a floor, or a drum? The Red Organ in still air and in a storm. The four birds of the glen: can they be told apart?
    - A loop: stand still for a minute at the fall, the saw and the potter's wheel. Is there a place where it begins again?
    - Go under a roof, into a mine and out of reach: dull, duller, gone, and no click. Try the volume and the slider for the world around one.

## The tour

```
AscendantDao.exe -places -account <a test folder> -out <folder> [-only azureFoothills:crookedPine,...] [-land azureFoothills] [-pages] [-shots]
```

It plays: it spends stones and takes fares. Without `-account` it does nothing. It writes `places-tour.txt` as it goes: PASS, FAIL and LOOK.
It starts itself. To have it as `-savecheck places` like the others, whoever owns `SaveCheck.cs` adds beside the other modes:

```csharp
if (mode == "places") { yield return gameObject.AddComponent<PlacesTour>().Run(k, file); yield break; }
```

## Known gaps

- There is no separate room in an inn: the bed that is theirs is one of the beds in the house, and other guests still sleep in the others.
- If a town has several inns, each keeps a bed for them.
- What the records still leave to the client and nobody has written, by what the player would get from it: swimming under water; walls that stop somebody; reflections (the Other Lampwick, the Last Cool Well); lights that lean at the Moon Tower; canes that stand still while the rest sway. Each is a piece of work of its own.
- Boats that go out, lamps that float off, devils, stakes, storms, tides, water to swim in and the heavy steps of the Nine Hundredth Step are written, and show only where the layout names them.
- Tides and swimming go in caverns too since `waters` takes `inside`, but no layout has a row for it yet (`LAYOUT-FIXES.md`, order 15), and nobody has seen one.
- One's own mount can be ridden everywhere outside already. A horse that belongs to a place cannot: there is no body for a horse.
- What was measured of the cost: the sums asked each frame allocate nothing (`WatchTests.Free`, a hundred thousand rounds). The rest was read, not measured: no search of the scene while playing, nothing built each frame, waters and posts and drifting things gone or asleep past 90 to 260 m.
- Words that spoil a task and that no body has a way for ("enough", "yellow", "lit", "nice") are told only where the layout lays something with that `wrong` word. Without it the task cannot be spoilt that way.
