# The townspeople's days

**Compiled, not seen.** The code compiles outside Unity and its sums are tested there. Nobody has watched it in the game: every
line below about what happens on screen is what it is written to do.

## What the player should notice

- People get up, eat and go to bed at their own times, spread over two hours and more.
- Whoever works with their hands goes home at noon if home is near, and has one day in seven off.
- Of an evening a good third of the people go out to sit or talk, on the benches and corners whose daytime people have gone home. When their
  evening is over, it pours, or the owner of the place comes back, they walk home.
- In a house the cook is at the stove before meals, and people cross the room on foot. A workshop has a hand at the anvil. A
  librarian goes between desk and shelves, once a library has shelves to stand at.
- Somebody you have spoken with looks up and says a word when you come by. A drawn sword is looked at. One or two people thank you when a danger is over.
  People step aside sooner for a runner.
- Shops are as before: the keeper is at the counter for exactly the hours of the shutters, on every kind of day.

## How it works

| File | What it does |
| --- | --- |
| `Core/DayPlan.cs` | A day by trade and by the person's own dice: sleep, meals, work, study, practice, market, talk, festival. Hours may cross midnight |
| `Core/Posts.cs` | One person to a post, best first, the next best when it is taken, out of reach or missing |
| `Core/WayNet.cs` | One net of all the ways the world builder laid. A step nobody walked before is tried on the ground first |
| `Core/Care.cs` | How much is done for whom, and where the clock has those far off |
| `Core/Regard.cs` | Who greets, thanks and looks, and how seldom |
| `Core/RoomReach.cs` | Whether a body can get to a bed |
| `Game/Crowd.Day.cs`, `Crowd.Regard.cs` | The above, in the street |
| `Game/WorkPost.cs`, `Household.cs` | The above, in a house |
| `Editor/PeopleReport.cs` | The beds nobody can reach, for the land's report |

Whoever was given no way home by the world builder gets one to the nearest door, once you are near.

## The budget

For 2,000 people with 90 drawn. These are the limits in the code; the frame cost in Unity is not measured.

| Who | How often |
| --- | --- |
| To 35 m, and anybody running or practising | every frame |
| 35 to 80 m, drawn | 8 times a second, gliding between |
| To 130 m, not drawn | 4 times a second |
| All others | a place by the clock, each about every 1.5 s |
| Looking for a way | at most one in a quarter of a second |

Measured outside Unity, on .NET: a net of 39,000 points takes about 0.2 s on another thread, one way of 120 m about 0.2 ms, the beds of
the slowest room under 20 ms on another thread. Unity's own runtime is slower. Nothing is written to allocate memory every frame; that too wants the profiler.

## What the tests cover

`unity/Core.Tests/PeopleTests.cs`: midnight, no post, two for one post, a festival, a door that never opens, far to near, and more. Give the kit's
`kit.json` as a second argument and every room is looked at: 382 rooms, 941 beds, none out of reach by this sum. 38 of those beds
have no way told from the door: people are found in them, never seen going. `RoomCheck` in Unity stays the judge.

## To try in Unity, in this order

1. The project opens with no red lines. The log says `[Crowd] the ways of ... people`, with points, steps and places. No places means no evenings out.
2. The tours that watch people, before anything else: LifeTour, ShelterTour, WeatherTour, DoorTour, StoryTour, and the world and village benches.
   They were not run. LifeTour and StoryTour may need to know the new states `Trip`, `Visit` and `Return`.
3. Stand in Cloudrest at 17:00 and let the clock run to 23:00. Do people come out of their doors, sit where a bench is, and go home? Does anybody go through a wall
   or a stall? Do two ever stand in one place?
4. The same at 11:00 to 13:30 by the fields, for the walk home at noon.
5. Look at people 35 to 80 m off while standing still: do they glide evenly, and is there a jerk as they come within 35 m?
6. Fly away for some minutes and come back: is everybody where the hour says, and does nobody appear in view?
7. Rain in the evening, then a fight near people who are out.
8. A shop, a workshop and a home, inside, at 6:30, 12:00 and 23:30. Does anybody cross through furniture, or sit where somebody sits?
9. Talk with somebody, walk off, come back after a minute: one greeting. Run through a street. Draw a sword.
10. `Ascendant Dao/World/Which beds nobody can reach`, against `Check the insides`.
11. The profiler in the fullest street, against the same street before.

## What it still needs from other files

| File | What to add |
| --- | --- |
| `src/steam/folk.ts` | in a land's answer: `feast`, `siege`, `known` (the town knows them), `day` |
| `School.cs`, by `Kept.Told(of, v)` (or `Folk.cs`) | `Crowd.Told(v)`. Until both are there, there is no festival or siege in the streets, and only people you have spoken with greet you |
| `Folk.cs` | `crowd.Acting(i)` for `crowd.people[i].act`, or a stallkeeper on a bench of an evening still answers as one at the stall |
| `Errand.cs` | `Crowd.Thank(place)` when a job for the town is done |
| `School.cs` | `crowd.WayHome(from, list)` for named people with no room at night |
| `SoundFolk.cs`, `SoundWorks.cs` | listen to `Crowd.Speaks` ("greet", "thank") and `WorkPost.Struck` |
| `Editor/LandBuild.cs`, after `Rooms()` | `report.AddRange(PeopleReport.Beds());`. Until then the beds are written only by the menu item, to `unity/out/beds-report.txt` |
| `Doorway.cs`, `Closing.cs` | shut the doors and stalls of a fallen town |

Not done: a bow or a wave (the townspeople have no such movement), wells and looms out of doors (no yard names them yet), and disciples who
change places in the sect's halls: there each still keeps their own.
