# The big test: one walk over the whole map that presses everything

Decided by the owner on 1 January 2027: build everything first, then this, then one round of mends. **Nothing of it has been played yet.** The program was tried with a stand-in for the game (`try.py`, 15 of 15 good). The new check in the game compiles, and has never run.

## Before it can begin

1. The last pack is made, with `big-test-everything.patch` in it (steam-lore, `docs/world-plan/finish/patches/`), after a review. Both PCs get that same pack.
2. `config.json`: the folder of the pack on each PC, its commit, the lands built again since World-e8, and a few accounts of older packs for the old saves.
3. On each PC: `python setup.py main` or `python setup.py second`. It says READY or what is missing. It starts no game.

## Playing

| | |
|---|---|
| `python go.py main --short` | two nights (see the hours) |
| `python go.py main` | all of it that matters |
| `python go.py main --list` | what is left, with minutes; plays nothing |
| a file `STOP` here | ends after the start in hand |
| a file `PAUSE` here | pauses at once, goes on when it is taken away |

Started again, it goes on where it stopped. If Fortnite opens, or a copy of the game this program did not start, our own game is ended within about three seconds. Five minutes after theirs is closed that start is played again. Every click is written down as it is made, so little is lost. It never ends a program it did not start.

**The first ten minutes decide.** One place and one house are played first. If nothing was clicked there, it stops by itself and says so.

## The parts and the hours

Reckoned, not measured, where it says so. Hours of play, both PCs together.

| Part | Hours | From |
|---|---:|---|
| `every`: in each land everybody and everything is stood before, every open button clicked, every task played at its place, by somebody who has done nothing anywhere | 31 | **reckoned**: 2,507 people and things, about 13,500 clicks, 6,082 marks. May be a third less or half as much again. The first land says which |
| `later`, `feasts`: the same cultivator 21 days on (orders fetched), and 15 feast days | 5.5 | reckoned |
| `places`: every open place on foot, saved there, opened again, a picture by day and by night | 5 | measured, a minute a place |
| `houses`: each kind of house through its door, every button clicked; caves and cellars | 7 (and 1) | walking measured, clicking reckoned |
| `pictures`: one aimed view for each row that wants one | 1.7 | measured, 11 seconds a view |
| `roads`, `travel`, `saves`: roads that touch a land built again, the map, boats, mounts, old saves, a fight broken off | 3 (and 1) | measured |
| `people`, `stories`, `stranger`, `fights`, an hour in one start | (7) | measured, `fights` and `stranger` reckoned |
| `end`: frame times, last of all, nothing else running | 0.4 | measured |
| **must** | **54** | 27 on each PC |
| **should** (in brackets) | **8** | |
| if there is time: roads walked whole on 31 December, lairs, kings, a stranger in the other lands | 8 | |

**All that matters is about 31 hours on each PC: three nights.** Two nights hold about 22.

To get into two nights (`--short --tier 1`: 21 hours on the main PC, 23 on the second):
- `every` gets one start of 80 minutes in each land and then goes on to the next. Everybody is met and clicked in the first round; what is lost are late tasks, mostly in Soul Valley, the Venom Jungle, Willowmere and Frostpeak. Saves 10 hours.
- The should and if-there-is-time parts are left out. Most of them were played in World-e6; the stories still had some twenty FAILs there, and `stranger` and most of `fights` were never played.

Better than that: play the two nights, then let it go on with `go.py` without `--short` in any free hour. It knows what is left, and goes on with the lands that were cut short.

## What it says afterwards

`close.py` runs after every start and writes `report/`. The second PC's facts come over with the notes, its pictures do not.

- `close.txt`: rows that are shown, ready for `ledger.mjs batch`. A row with a condition in its words is never closed by a click alone.
- `look.txt`: pictures, each with what must be seen in it. Answers go into `seen.txt`, then `close.py` again. No program can do this part.
- `read.txt`: rows that ask for more than a button that works, with what was clicked and said at their place laid under each.
- `faults.txt`: for the one round of mends. `open.txt`: what was not shown, and why.

2,493 rows are open. 1,299 are named by a start. **Most of those still want a reader or a look**: about 180 can close by clicks alone, about 250 more (whole places) by clicks, a walk and two pictures. The other 1,194 are not helped by this test: 335 wait for a land to be built again, 184 follow their parts, and the rest want the owner, an ear, or a check of their own.

## What it does not do

- It does not walk from place to place between tasks: it is set down near a mark and walks the last metres. The ways are walked by `places` and `roads`.
- There is no "I am stuck" button in the game that I could find, so none is tested. What is tested: a walk that gets stuck is a fault with its spot, and travelling away by the map works.
- Sounds are not judged, nor whether a clue can be found by somebody who does not know the answer.
- At most four goods of one list are bought or sold, not all of them.
