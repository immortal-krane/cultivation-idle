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
- In a town whose families know you (three days or more), people you have never spoken with greet you as well.
- On a festival everybody but the guards is out from late afternoon.
- While an enemy stands before a land's main town, its people stay behind their doors. Once it has fallen, its shops, teahouses and stalls are
  shut and covered all day until it is won back. Homes and inns still take you in. The villages carry on.
- The disciples of a sect go from one duty to the next: practice, study, sitting, chores, with a stop for each meal. See "A disciple's day".
- Somebody with a name who has nowhere to be at night walks to the nearest door and goes in, where before they stood until you looked away.
- A hammer rings as the smith's arm comes down, no oftener than before.
- Shops are as before: the keeper is at the counter for exactly the hours of the shutters, on every kind of day.

## How it works

| File | What it does |
| --- | --- |
| `Core/DayPlan.cs` | A day by trade and by the person's own dice: sleep, meals, work, study, practice, market, talk, festival. Hours may cross midnight |
| `Core/Posts.cs` | One person to a post, best first, the next best when it is taken, out of reach or missing |
| `Core/WayNet.cs` | One net of all the ways the world builder laid. A step nobody walked before is tried on the ground first |
| `Core/Care.cs` | How much is done for whom, and where the clock has those far off |
| `Game/Crowd.Stall.cs`, `Core/Bargain.cs` | A customer at a stall: looks, asks, is answered, pays, walks off or is called back |
| `Core/Regard.cs` | Who greets, thanks and looks, and how seldom |
| `Core/RoomReach.cs` | Whether a body can get to a bed |
| `Core/SectDay.cs` | What each sect asks of a disciple's day |
| `src/steam/folk.ts` (`townsToday`), `Game/TownNews.cs` | Festival, siege, fallen town, who knows you, which day: from the engine to the crowd, the doors and the stalls |
| `Game/Crowd.Day.cs`, `Crowd.Regard.cs` | The above, in the street |
| `Game/WorkPost.cs`, `Household.cs` | The above, in a house and in a sect's halls |
| `Game/School.Home.cs` | The way home for people with names |
| `Editor/OutdoorPosts.cs` | What each worker out of doors stands at |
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

## A disciple's day

The same plan as for the townspeople, with these shares between breakfast and supper. They follow what the game says of each sect; change them in
`SectDay.Rule`. A class somebody already stands in counts, so whoever drilled all morning has less practice left. Classes and bouts keep their own hours.

| Sect | Practice | Study | Sitting | Chores |
| --- | --- | --- | --- | --- |
| Azure Cloud Sword Sect | 50% | 15% | 20% | 15% |
| Blood Moon Palace | 40% | 15% | 35% | 10% |
| Hundred Pills Valley | 10% | 30% | 15% | 45% |
| Heavenly Thunder Monastery | 50% | 5% | 30% | 15% |
| Nine Star Formation Pavilion | 10% | 50% | 30% | 10% |
| Myriad Beast Mountain | 20% | 15% | 15% | 50% |
| Severed Sky Sword Court | 55% | 5% | 30% | 10% |
| Margin Shadow Hall | 40% | 15% | 40% | 5% |
| Nine Cauldron Hall | 15% | 20% | 10% | 55% |
| A school, or no sect | 30% | 30% | 20% | 20% |

Out of doors they use only places the builder made, while the one it was made for is away: class ground for whoever carries a sword or a staff in hand, meditation
places for the others, furnaces, forges and beast yards for chores. Where none is free near their door they stay in the dormitory, and study is always
indoors. In the halls they change between free places by the hour's duty and are out at meals. Whoever walks the ways and stairs still does so for nearly half of their hours,
so **the sects' paths will look emptier than before**. That share is `rounds` in `Crowd.Day.cs`.

Not done: meals are eaten at home, not in the refectory, whose benches keep their own people.

## Posts out of doors

The world builder writes what each worker stands at, by the kit's own names, from **the next build of each land** on. Until then nobody has one, and only the disciples' part works.

| Post | Named in the kit | What it changes |
| --- | --- | --- |
| Well, garden bed, quern, chopping block, wood pile | `...Well`, `vegBed`, `stoneQuern`, `chopBlock`, `woodPile` | Townspeople go there on some mornings off, when its worker is away |
| Forge | `artifactForge`, `smelter` | A stroke every 4 to 8 s, with the hammer's sound |
| Racks | `fishRack`, `netRack`, `hideRack`, `dyeRack`, `herbTrays` | A quicker beat of work |
| Fires and vats | `campFire`, `alchemyFurnace`, `dyeVatBlue`, `dyeVatRed` | The same; the dyers' vats, which had nobody, get hands. Those have no way home yet and come and go unseen |
| Stalls, from behind | `stall...`, `teaAwning` | The keeper's post, as before |
| Goods, ore | `goods...`, `oreHeap`, `oreCart` | As before |
| Boats | `ferryBoat`, the open junks, and the boats moored at a landing | Written down for the fishers on the planks; there is no movement for work on a boat yet, so they stand as before |

**Looms: none.** The kit has no loom that stands out of doors, so nobody weaves there.

## The 38 beds with no way from the door

**Nothing in any of these rooms is in the way.** By calculation over the furniture and the inside of the walls, a body gets from the door's floor to
every one of them. The room scripts in `art/blender/steamkit/` call `bed(...)` without its `way=`, so the list of steps is empty. Thin walls that are part
of the building itself are not in this sum: `RoomCheck` is the judge after a mend.

To mend 31 of them, give `bed` the `way` of the place that ends at "copy", with the points of "then" after it. Numbers are x, y in the script's own frame, metres.

| Room | Kind | Bed at | Script | Copy the way to | Then |
| --- | --- | --- | --- | --- | --- |
| sectHallRoom5 | bell hall | 9.1, -1.7 and 9.1, 0.9 | `guestrooms.py:131` | 0.72, -2 and 0.72, -0.55 | 6.4, -2.2; 6.6, -1.9 and 6.6, 0.7 |
| bloodHallRoom0 | hall | -1.0, 8.8 | `in_bloodHall.py:121` | -6, 7.2 | -1.8, 8.2 |
| bloodHallRoom1 | quarters | 6.4, 3.4 | `in_bloodHall.py:157` | -4.6, 2.9 | -4.3, 4.1; 5.9, 4.2 |
| campPavilionRoom0 | hall | 5.4, 3.1 and 5.4, 0.6 | `in_campPavilion.py:151` | 1.7, 0.1 | 2.6, 1.0; 4.7, 2.5 and 2.6, 1.0; 4.3, 1.5; 4.7, 1.2 |
| crossTowerRoom2 | guard | 5.8, -3.4; 5.8, -1.2; 5.8, 1 | `in_crossTower.py:198` | 3.2, -1.2 | 3.8, -2.5; 3.3, -1.1; 3.8, 0.2 (one each) |
| diversHouseRoom0 | house | -7.4, 4.5 and -5.4, 4.5 | `in_diversHouse.py:30` | -4.6, 0.2 | -6.7, 2.2 and -5.0, 2.0 |
| furnacePalaceRoom0 | office | -11.7, -7 and -11.7, -4.6 | `in_furnacePalace.py:164` | -8.5, -2.5 | -9.6, -6.1 and -9.6, -3.8 |
| furnacePalaceRoom0 | office | 11.1, 8.1 | `in_furnacePalace.py:196` | 10.2, 2.4 | 11.0, 5.5 |
| junkRoom0, junkRedRoom0, junkReefedRoom0 | house | -1.9, 9.5 (one in each) | `in_junk.py:17` | 0, 6.6 | -1.0, 7.5 |
| motherTreeRoom3, motherTreeRoom4 | house | -29.6, -4.4 and 29.6, -4.4 | `in_motherTree.py:90` | -27.1, -3.8 and 27.1, -3.8 | -28.6, -3.8 and 28.7, -3.8 |
| pearlPalaceRoom1 | quarters | -11.1, -1.9 | `in_pearlPalace.py:195` | 0, 2.2 | -4.8, -1.6; -8.4, -1.6 |
| pearlPalaceRoom1 | quarters | 5.6, -0.4 and 5.6, 1.8 | `in_pearlPalace.py:204` | 0, 2.2 and 9.4, 4.3 | 4.4, 0.2; 4.7, -0.1 and 7.1, 3.3; 6.3, 2.5 |
| perchARoom0 | house | -1.8, -1.2 | `in_perchA.py:20` | 1.2, -2.6 | -0.8, -2.5 |
| perchBRoom0 | house | -0.6, -3.8 | `in_perchB.py:22` | 1.2, -2.6 | 1.2, -2.8 |
| reedHutRoom0 | house | -1.5, 1.8 | `in_reedHut.py:16` | 0.5, 0.4 | -0.6, 0.5 |
| seawardGateRoom0 | house | 3.5, 3.1 | `in_seawardGate.py:18` | 2.75, -1.3 | 3.1, 0.6 |
| stiltHouseARoom0 | house | -2, 2.5 | `in_stiltHouseA.py:17` | 0, 0.8 | -1.1, 0.8 |
| stiltHouseBRoom0 | house | -2.8, 2.9 and -1.0, 2.9 | `in_stiltHouseB.py:18` | 0, 0.4 | -1.9, 0.8 and -0.2, 0.7 |
| tideTowerRoom1 | house | -2, -2.2 and 0, -2.2 | `in_tideTower.py:43` | 2.05, 0.8 | -1.1, -0.1 and 0.9, -0.1 |

The other 7 are upstairs, where no place in the room has a way told, so the steps of the stair must be written too.

| Room | Kind | Bed at | Script | From floor to floor (height) |
| --- | --- | --- | --- | --- |
| canalMillRoom0, waterMillRoom0 | house, shop | -3.5, -2.9 (one in each) | `in_waterMill.py:113` | 0.75 to 3.17 |
| crossTowerRoom2 | guard | -4.5, -3.7 | `in_crossTower.py:209` | 13.2 to 18.0 |
| furnacePalaceRoom2 | hall | -4.4, -1.5 | `in_furnacePalace.py:274` | 15.1 to 20.6 |
| motherTreeRoom0 | hall | -3.0, -9.2 | `in_motherTree.py:64` | 8.4 to 11.8 |
| reedmoorPavilionRoom0 | hall | -4.5, -0.2 and -4.5, 1.6 | `in_reedmoorPavilion.py:120` | 1.9 to 7.1 |

Until then people are found in these beds and never seen going to them.

## Connected, and what to look at

All the hooks listed here before are in: `folk.ts`, `Folk.cs`, `Errand.cs`, `School.cs`, `SoundFolk.cs`, `SoundRooms.cs`, `SoundWorks.cs`, `LandBuild.cs`, `Doorway.cs`, `Closing.cs`.
The festival, siege and knowing need an engine packed from the new `folk.ts`; with an older one there are simply none.

12. A sect at 5:00, 9:00, 12:00, 15:00 and 19:00: do disciples change what they do, is a class still full, are the paths still alive enough?
13. A scripture hall or meditation hall, inside, over some hours: does anybody cross through furniture, or sit where somebody sits?
14. A festival day at 18:00. A save with the town besieged, then fallen: doors, boards, cloths over the stalls, nobody at a counter.
15. Somebody of a new place with a name, at the end of their day: do they walk to a door, does it open, are they gone behind it?
16. After a land is built: the lines "Posts out of doors" and "At the dyers' vats" in its report.

Whoever works in a house that has become something else is named over their talk: "The doctor", "The cook", "The master" (`Doorway.Work`, `Household.Work`). Where the talk belongs to a thing of the room, it is whoever works within 4.5 m of it.

Still not done: a bow or a wave (the townspeople have no such movement), one recording for greeting and thanks alike, and work on boats.
