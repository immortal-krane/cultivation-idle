# The run for the 472 `.play` rows (30 December)

Every one of them has the same words: *Played in the packed game: found from its clue or the map, walked to, entered, everything there done, left, come back to, saved and opened again.*

**World-e5 can do it with the switches it has.** `play-places.mjs` starts the game again and again and keeps each save. It was tried with a stand-in for the game only: a good run, a run that lost something on opening (found it), a run started again. The game itself has not played it yet.

## What it does

1. `--sit n`: plays everything in the places asked for, with days between, until nothing is left or nothing new comes.
2. For each place two starts, about a minute: **in** (set down 120 m out on the road, or 60 m over open ground where no road is drawn, runs in, closes there) and **again** (the same save opened, a picture, closed).
3. One start for the land: a picture of each place at 10 and at 22 o'clock.
4. `judge` says for each place what is proven and what is not: it stands in the place, was away before, came back, every task done, opened again on the same spot, nothing lost out of the save. Rows go into a list for the ledger only when somebody has looked at the two pictures (`--seen`).

## Mirage Sands first

```
node docs/world-plan/finish/play-places.mjs run mirageSands --pack F:/AscendantDao-expansion/Builds/World-e5 --account unity/out/e3/sittings/mirageSands --out unity/out/e5/places-mirage-4 --only yongsha,waterUnderTheSand,secondOasis,redAwningPeople --sit 5 --ready
node docs/world-plan/finish/play-places.mjs judge unity/out/e5/places-mirage-4
```

About 6 minutes for the four places and up to 25 for the sittings. If the second PC's third sitting of Mirage Sands is there by then, give its account instead: less is left to do. **Of the four, two can close by this alone** (the Second Oasis, the Red Awning People: 4 rows of the overhaul's 14). The other two hold 10 and want more:

- the Water Under the Sand (4 rows): also gone down into, by the patch below;
- Yongsha (6 rows): the same, and it is hidden, so its finding asks for a person.

What was still open there after the first sitting: Yongsha all nine tasks (the first is a guess, one a day), the Oasis one, the Awning two, the Water one.

## Time, reckoned from World-e4's runs, not measured

1.35 minutes a place. The sittings come on top: up to 40 minutes a land, less where the ordered `-asks` sittings have done the work already.

| PC | Lands | Places | Minutes for the places |
| --- | --- | ---: | ---: |
| main | Azure 30, Red Dust 36, Soul Valley 57, Venom Jungle 49, Ember 35, Battlefield 24, Kunlun 24, Coast 24 | 207 | 279 |
| second | Willowmere 30, Frostpeak 47, Cloudpiercer 31, Marsh 43, Fens 26, Wilds 27, Mirage 23, Isles 23 | 185 | 250 |

So about four and a half hours on each PC for the places, and up to five more for the sittings. It can be stopped (a file `STOP` in its folder) and goes on where it was.

After World-e5 stands: `play-places.mjs plan` once on this PC, because five lands are built again; then commit `play-places.json` for the second PC.

## What it can prove, row by row

| Rows | What they are | What a run proves |
| ---: | --- | --- |
| **334** | a place one walks to, above the ground | all of it, on World-e5 as it is. In 150 of them the houses' insides are the check `rooms`, as before |
| **14** | the same, with a part under the ground | all but going down. Wants `patches/after-e5-under-the-new-places` |
| **37** | an isle, a raft, a ledge: 24 by boat or in the air, 13 on foot where no walk could be laid | all but coming there: it sets them down |
| **42** | **hidden: found only by its clue** | all but the finding. **That part asks for a person** who does not know where it is |
| **28** | no place: a feast day, or what people tell | not this run: a sitting on that day, or reading |
| **17** | the kinds of houses | not this run: the check `rooms` |

`play-places.mjs list <land>` gives them by name. How many are done in the saves of today is another matter: 142 of the 392 places have every task done; that, and not the saving, will hold most rows open.

**Two limits for all of them.** The tasks are answered through the engine, not by hand at each mark; `judge` writes that into the evidence. And "found from the map" is not tried: the run knows the way.

## For the owner: the 42 that ask for a person

- **E422, the Court of Small Foxes:** one follows a fox that looks back.
- **E009, the Whistling Canes:** one follows the true note through the canes.
- **E439, the Isle With No Name:** it is not on the map until one lands on it.

No row was closed or reworded for this.
