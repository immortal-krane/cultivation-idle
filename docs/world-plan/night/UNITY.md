# The new places in Unity (night of 2026-12-24)

Written without opening Unity. It compiles outside Unity (Core, Game, Editor). **Nothing here has been seen or played.** No place is
switched on, so no build changes until somebody does that.

## Switch a place on

1. The place has to be approved in the engine too (`src/steam/spots/list.ts`), and the engine packed again. Without that its people do
   not appear: whoever the engine does not name is not there.
2. In `unity/AscendantDaoSteam/Assets/World/Regions/<land>.json` add `"spots": ["heronwatch"]` (the id without its land).
3. Build that land (`BuildLand`), then join the world (`BuildWorld`: it also makes the eight new figures in Cast.cs).
4. Read `unity/out/<land>-report.txt`. Look for: `NOT LAID OUT`, `left out`, `NO MODEL YET`, `NOT PUT DOWN`, `NO FIGURE`, `NOBODY AND NOTHING`.

Take one place in one land first. Not Azure Foothills: its places are built by hand and use a path of their own (`SpotsAfterPlaces`).

## Look at these first

1. Willow Staff Hall: drill, sweeping, water, night watch, posts, everybody's day. School.cs and Errand.cs were changed under it.
2. A land with nothing switched on: the same people in the same places as before.
3. One new place: do people stand on the floor, does everything named have a line, do its nameless people walk about?
4. The held things: how each sits in the hands is a guess (Held.cs, `Before`, and Errand.cs, `LateUpdate`).
5. The flute at the lips (Flute.cs, `LateUpdate`), and the watcher's lantern (WatchLamp.cs).
6. In each of these open a menu, start a fight, travel by the map, and load a save. Afterwards the cultivator must be able to walk.

## What each file does

| File | What |
| --- | --- |
| `School.cs` | Many places at once, schools and new ones. A plan is read when one first comes near it. One question a land (`changed`) says who is there, what shows and what has changed |
| `School.Eyes.cs` | S16. A person whose `does` is `watches` sees `sees` metres and `wide` degrees; walls hide you; standing still helps |
| `WatchLamp.cs` | A lantern in the hand after dark, for watchers and for a turn with `lantern: true` |
| `Errand.cs`, `Errand.Slips.cs` | Marks, work of the hands, choices among wrong ones, and what spoils a thing, by eight general ways |
| `Held.cs` | Every `holding` word to one of 19 shapes, by how it ends. An unknown one is a parcel; a cart, a plough and a hoof put nothing in the hands |
| `Household.cs` | Named people as guests in ordinary houses, inns and teahouses |
| `Bed.cs` | Dark, the hour is set, light. For `wakes` from the engine and for waiting at a mark |
| `Rides.cs` | Lift, sled and cable on a fixed line |
| `Flute.cs` | S17. V takes it out, 1 to 5 are the notes (pad: right stick; d-pad left, down, right, LB, RB) |
| `Own.cs`, `Pet.cs`, `OwnBoat.cs` | S18, and the first step of S8: a boat of one's own to any landing of the land |
| `Changed.cs` | An object shown or hidden by what the engine says |
| `Editor/LandSpots.cs` | Joins the layouts into the plan, the nameless people last with dice of their own, the landings |

## What a `run` may also have

The layouts of 24 December, 07:47, have marks with `ring`, `wrong`, `zone`, `wait` and `leave`, and `does: "watches"`, `out`, `rides` and
`changed` with models. Their shapes were read against the C# and agree.

- a mark: `ring: true` (a hoop to go through, also in the saddle: a timed course is such marks and the task's `within`), `wrong: "<word>"`
  (a wrong one among the right ones), `zone: true` with it (wrong as soon as it is trodden on), `wait: 5` (sit there until that hour),
  `leave: 6`, `up`, `facing`
- a turn of somebody's day: `does: "watches"`, `sees`, `wide`, `lantern`
- `out: [e, n]` or `{ "strayed": [e, n] }`: where one is set down after being seen, straying or falling. Without it one stays put
- `rides: [{ id, kind: "lift" | "sled" | "cable", name, line: [[e, n], ...], up: [0, 14], seconds: 8, back: true }]`; `name` is the line
  at the foot of the screen. An end with `up` needs a floor there
- a thing: `facing`, for a seat. Without it one faces the middle of the place
- `changed`: a `model` (a prop of the kit), `facing`, `up`, `on: "water"`. 61 of the 130 in the layouts have one; the rest are not put down
- the plan of a land: `landings: [{ id, name, at, facing }]` for one's own boat, besides its `ferries`

## Asked of the engine

All three are given now, and the C# reads them as they are sent: `spoils` and `opens` in `Hand` (tasks/run.ts), and `folkNear` for kind
`own`, id `boat` and `beast`. Not used by the game yet: `feather`, `marked` and `faint` in the answer of `changed`.

## How one is not left stuck

- `Ferry.Sailing` is now also true on a ride, in one's own boat and asleep. Saving a position, the map, talk and work already wait for it.
- Rides and the flute give the body back in `OnDestroy` too. Bed and boat run on the rig or on the keeper and free the legs before it is light.
- The flute goes away at a step, a menu, a fight, the sword's key or its own.
- After being seen there are 15 seconds before it can happen again.

## Not done

- S8's second step, a small boat to row oneself.
- Of 393 uses of a word for going wrong, 44 can never happen yet: they need more than the feet and have no `wrong` mark either (`lamp`,
  `light`, `lit`, `breath`, `air`, `missed`, `cut`, `forced`, `late` and others). Those tasks can be done, and only cannot be spoilt so.
- Nobody can dive. Wading stops at 1.15 m, so `breath` and `air` are left out on purpose: before, wading in was already failing.
- A mark with `who` stays where the plan has it. It does not follow the person.
- Four layouts are marked impossible by the layout tool (tombOfTheNinthSerpent, womanWhoFishesWithoutALine, streetBehindTheGate, pearlStair). The join leaves them out and says so.

## Review (24 December, by reading alone)

It compiles outside Unity (Core, Game, Editor). Nothing was run, so "mended" means that the code now says the right thing.

Found and mended:

| What the player would have met | Where |
| --- | --- |
| In 19 tasks the next mark is farther off than one may go from the last ("bed", then "morning" 29 m away): walking there failed the task every time. Now the way there counts as staying | Errand.Slips.cs |
| A task of a new place taken in another land, or loaded with a save, had no work at its marks and could not be spoilt | Errand.cs, Errand.Slips.cs |
| Standing still to read what was said at a mark failed the tasks where one may not stop. So did waiting for a mark's hour | Errand.Slips.cs |
| The way to the first mark of a second part already counted: running there spilt what was not yet in hand | Errand.Slips.cs |
| Opening one's own bag counted as speaking to somebody | Errand.cs |
| At a new place a yoke said "Fill the buckets" and "Pour them into the jars", the words of Willow Staff Hall | Errand.cs |
| A word the plan has a wrong one for (`pulled`, `stole`) was also told for running or walking off | Errand.Slips.cs |
| Prompts that did not fit: painting where one scrubs, filling a basket where one delivers, planting a feather | Errand.Slips.cs |
| 33 words for going wrong did nothing; a flask, bier, basin, harpoon, drum and others were a parcel | Errand.Slips.cs, Held.cs |
| On a pad with the sword out, the fourth art's button also took out the flute | Flute.cs |
| Waking could give back a body that was still held | Bed.cs |
| A watcher's lantern did not glow if it was made at night, and gave an error if the figure had no hand | WatchLamp.cs |
| A little rubbish made in every picture, in every land with places and by the flute everywhere | School.cs, Flute.cs |

Read and found sound: the hall's drill, sweeping, water and posts take the same path as before; rides, boat, bed and flute give the legs
back; a save made on any of them keeps the last firm ground; an older engine is met with silence.

For somebody to choose:

- Willow Staff Hall is not in `Regions/willowmere.json` (it has no `run`). Its plan is only in `docs/world-plan/build/`.
- LB and RB are the flute's notes 4 and 5, and still move the camera nearer and farther while it is played.
- A bell always says "Hang it here", also on the sled, where it is only shaken. A stove is a parcel in the hands, not on the back.
- Five tasks under water (`firstBell`, `groove`, `door` and `stair` of Roofs Below, `swim`) need diving, or marks one can wade to.
- As soon as this engine is packed, and with no place switched on, a beast companion that has a body walks along behind.

Only playing can tell: how things sit in the hands, whether 4 seconds, half a second and 9 m are fair, whether people stand on their
floors, whether the prompts read well, and what it costs in a land with thirty places on.
