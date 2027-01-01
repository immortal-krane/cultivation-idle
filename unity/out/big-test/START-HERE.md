# The big test: one walk over the whole map that presses everything

Decided by the owner on 1 January 2027: build everything first, then this, then one round of mends. **Nothing of it has been played yet.** The program was tried with a stand-in for the game (`try.py`, 16 of 16 good), and once with every script and account real and only the game missing. The new check in the game is reviewed and compiles, and has never run.

## Who plays what

**The second PC plays all sixteen lands**, day and night: it needs nobody. **The main PC plays two and a half hours**: the aimed pictures that want judging, the old saves, and the frame times, which only count here. If the second PC is not enough, `main_lands` in `config.json` gives lands to the main PC, before anything is played.

| Part | Hours | PC | From |
|---|---:|---|---|
| `every`: in each land everybody and everything is stood before, every open button clicked, every task played at its place, by somebody who has done nothing anywhere | 31 | second | **reckoned**: 2,507 people and things, about 13,500 clicks, 6,082 marks. May be a third less or half as much again. The rehearsal says which |
| `later`, `feasts`: the same cultivator 21 days on (orders fetched), and 15 feast days | 5.5 | second | reckoned |
| `places`: every open place on foot, saved there, opened again, a picture by day and by night | 5 | second | measured, a minute a place |
| `houses`: each kind of house through its door, every button clicked; caves and cellars | 7 | second | walking measured, clicking reckoned |
| `roads` that touch a land built again, and the map | 3 | second | measured |
| **must, second PC** | **52** | | **two to three days of day and night** |
| `people`, `stories`, `fights`, boats and mounts, doors, an hour in one start | 8 | second | mostly measured |
| if there is time: roads walked whole on 31 December, lairs, kings, a stranger in the other lands | 8 | second | |
| `pictures` (1.8), old saves (0.1), frame times (0.4) | **2.3** | main | measured |

With everything that is a must or a should the second PC has 59 hours: two and a half days if the reckoning is right, up to four if it is not. Of the main PC's part the frame times want it alone, without Unity. Nothing has to be left out any more. `--short` (one start of 80 minutes a land for the clicking) is still there, if it has to be quicker: 50 hours with the should, 42 without.

A land is played to its end before the next one begins, so each can be judged while the others still go on.

## The rehearsal, before the last pack

`go.py rehearsal`, on the second PC only: 27 starts, one of each kind, about five hours, in World-e8 with the new check in it. It finds what is wrong with the program, closes no row, and leaves out the four lands that are being built again. With `--tier 3` it goes on with everything else of the other twelve lands, 46 hours: what is found there can still go into the last pack.

## How a folder for the second PC is made

`python fill.py rehearsal|second --pack <the pack> --to F:/...` (see its first lines). The start message for the owner is at the top of the `START-HERE.md` in that folder.

## Before the real run can begin

1. The last pack is made, with `big-test-everything.patch` in it (steam-lore, `docs/world-plan/finish/patches/`; reviewed by cleanup-1-4).
2. `config.json`: the pack's name and its commit, the lands built again since World-e8, and a few accounts of older packs for the old saves.
3. The second PC: `fill.py second`, and the owner carries the folder over.
4. The main PC: `python setup.py main --pack <the pack>`. It must say READY. It starts no game.

## Playing

| | |
|---|---|
| `python go.py main` (or `second`) | all that is a must or a should |
| `python go.py main --list` | what is left, with minutes; plays nothing |
| a file `STOP` here | ends after the start in hand |
| a file `PAUSE` here | pauses at once, goes on when it is taken away |

Started again, it goes on where it stopped. If Fortnite opens, or a copy of the game this program did not start, our own game is ended within about three seconds. Five minutes after theirs is closed that start is played again. Every click is written down as it is made, so little is lost. It never ends a program it did not start, and keeps the PC from going to sleep.

**The first ten minutes decide.** One place and one house are played first. If nothing was clicked there, or no answer came, it stops by itself and says so. So it does when four starts in a row give no answer.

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
