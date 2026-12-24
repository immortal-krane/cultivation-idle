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
| `Held.cs` | Every `holding` word to one of 19 shapes, by how it ends. An unknown one is a parcel |
| `Household.cs` | Named people as guests in ordinary houses, inns and teahouses |
| `Bed.cs` | Dark, the hour is set, light. For `wakes` from the engine and for waiting at a mark |
| `Rides.cs` | Lift, sled and cable on a fixed line |
| `Flute.cs` | S17. V takes it out, 1 to 5 are the notes (pad: right stick; d-pad left, down, right, LB, RB) |
| `Own.cs`, `Pet.cs`, `OwnBoat.cs` | S18, and the first step of S8: a boat of one's own to any landing of the land |
| `Changed.cs` | An object shown or hidden by what the engine says |
| `Editor/LandSpots.cs` | Joins the layouts into the plan, the nameless people last with dice of their own, the landings |

## What a `run` may also have (scripts/spots-layout.py writes none of these yet)

- a mark: `ring: true` (a hoop to go through, also in the saddle: a timed course is such marks and the task's `within`), `wrong: "<word>"`
  (a wrong one among the right ones), `zone: true` with it (wrong as soon as it is trodden on), `wait: 5` (sit there until that hour),
  `leave: 6`, `up`, `facing`
- a turn of somebody's day: `does: "watches"`, `sees`, `wide`, `lantern`
- `out: [e, n]` or `{ "strayed": [e, n] }`: where one is set down after being seen, straying or falling. Without it one stays put
- `rides: [{ id, kind: "lift" | "sled" | "cable", name, line: [[e, n], ...], up: [0, 14], seconds: 8, back: true }]`; `name` is the line
  at the foot of the screen. An end with `up` needs a floor there
- a thing: `facing`, for a seat. Without it one faces the middle of the place
- `changed`: a `model` (a prop of the kit), `facing`, `up`, `on: "water"`. Today's nine have no model, so none is put down
- the plan of a land: `landings: [{ id, name, at, facing }]` for one's own boat, besides its `ferries`

## Asked of the engine (`src/steam`), which was not touched

1. `Hand` (tasks/run.ts): `spoils: string[]`, the words that can spoil this part. **Needed.** Without it only `left`, `spilt`, `fell`,
   `down` and `seen` are guessed, once each; straying, speaking, being slow and the wrong ones among the right do nothing.
2. `Hand`: `opens: { <mark>: [from, until] }` for marks with `hours`. Then one can sit there until it is time.
3. `folkNear` for kind `own`, id `boat` and `beast`: `key` = they have one, `line` = its name ("your boat"), and for the beast `under` = the
   name of its body (`Resources/Monsters/<id>`). Until then there is no animal at one's heels and no boat of one's own.

## How one is not left stuck

- `Ferry.Sailing` is now also true on a ride, in one's own boat and asleep. Saving a position, the map, talk and work already wait for it.
- Rides and the flute give the body back in `OnDestroy` too. Bed and boat run on the rig or on the keeper and free the legs before it is light.
- The flute goes away at a step, a menu, a fight, the sword's key or its own.
- After being seen there are 15 seconds before it can happen again.

## Not done

- S8's second step, a small boat to row oneself.
- About a fifth of the words (50 of 258) for going wrong (`green`, `light`, `opened`, `asleep` and others that need more than the feet) work only where a mark
  has them as `wrong`. Otherwise the task goes on as if nothing had happened.
- A mark with `who` stays where the plan has it. It does not follow the person.
- Eleven layouts are marked impossible by the layout tool. The join leaves them out and says so.
