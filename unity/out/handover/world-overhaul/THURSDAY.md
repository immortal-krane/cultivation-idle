# Finished by Thursday (31 December 2026)

The owner, 28 December, about 22:00: "id like to finish by thursday", and to the plan below: "yes start it, you can swarm the tasks with small subagents". By the coordinator (`local_5a6ba302-0b4c-4cc3-9c10-35c9ca4f590d`).

## What changes
1. **One game.** `steam-lore` holds the overhaul up to G2 and the expansion. G2 is the last pack of main. G3's fourteen patches and everything after go into `steam-lore`, and only the expansion's project is built and packed. `steam-lore` is not merged into main before the owner has shipped the website.
2. **Write first, then build and test in two large rounds.** Nobody asks for a pack of their own.
3. **Small helpers do the small work.** Sonnet 5.6: medium for code, low for sorting, lists and pictures. Each session has at most three at a time, each with its own files. The session (Opus) reads every change before it is handed on.

## Where it stands, 29 December, 12:30 (this holds; the two parts below are how it was planned)
World-e3 stands since 9:46 and is being played. Everything for World-e4 is handed in, so it moves forward by a day.

| When | What |
| --- | --- |
| Tue 29 Dec, 15:00 | World-e4's set is closed: `docs/world-plan/finish/patches/SET-4.md` on `steam-lore`, 36 patches, all sixteen lands. What comes later goes into World-e5 |
| Tue evening | **World-e4**: Willowmere and Cloudpiercer are built first as a trial, then the other fourteen; packed, then played on both PCs |
| Wed 30 Dec, 14:00 | **Last call** for World-e5: the owner's answers to the words (the coordinator passes them on) and the mends from World-e4. How each yes goes in: `docs/world-plan/finish/YES-TO-E5.md` |
| Wed evening | **World-e5** is packed. A land is built again only if the coordinator and the expansion say so |
| Thu 31 Dec, noon | **The last pack: code mends only, no land build.** Then the last checks. What is found later stays open and its row says so |

What is still not in the game, and why: `docs/world-plan/finish/NOT-IN-YET.md` on `steam-lore`. The rules further down hold unchanged.

## Days (as first planned)
| When | What |
| --- | --- |
| Tonight | Writing. When the owner is done playing: the expansion's first pack, five costs of G2, first play |
| Tue 29 Dec, 14:00 | **Last call for layouts.** They go straight to the expansion, which tries them in the afternoon (two or three trials a land are usual) |
| Tue 29 Dec, 18:00 | **Last call for patches.** Code, kit, words. Whatever is not handed in by then waits until after Thursday, and its row says so |
| Tue night | The set in, kit built, the lands that have a patch built once more (about 15 minutes each), joined; checks until the morning |
| Wed 30 Dec | One pack, one full round on both PCs |
| Thu 31 Dec | Mends in code and in at most four lands, until noon; last pack, last checks. What is found later stays open and its row says so |

## Pulled forward, 28 December, 23:05 (done, but for the dates)
Everything was handed in by 23:00, some fifteen hours early. So:
- **Tonight:** prep-code gathers the first set at once, not on Tuesday at 12:03. The expansion finishes its first play, then puts the set in and builds the lands that have a patch, as soon as it can.
- **Tuesday:** the second pack, as early as the lands allow, and its round on both PCs.
- **Second wave**, last call still Tuesday 18:00: what stood under "after Thursday" and can be made without the owner. It goes into the Wednesday pack, only if it needs no land that is already built, or if that land is built again for a fault anyway.
- **Wednesday:** third pack. **Thursday:** mends until noon, last pack, last checks, as below.

## Who writes what
| Session | Work |
| --- | --- |
| prep-code | the overhaul's code rows, "Things that answer" in `ledger/NOBODY-HAS.md`, G3's patches turned to fit `steam-lore`. **Also gathers:** tries all patches together on a copy, in order, and hands the expansion one set |
| living-world | "People and beasts with something to do" in `NOBODY-HAS.md`, and other rows on people, beasts and birds |
| structures | rows that want a kit piece or a changed model; scripts now, Blender when the owner is done |
| lands-6-8 | rows that want a land's layout, all 16 lands, Frostpeak, Kunlun and Mirage Sands first: they are furthest behind |
| ex-lands-3 | the expansion's missing and partial rows, all 16 lands and houses, but for those that wait for the owner |
| prep-6-8 | both lists: headings, rows that the expansion covers, evidence there already; the list of what to look at in each round |

## Rules
- **While the owner plays: files only.** No Unity, no game, no Blender, no build, no test runs, nothing that keeps the processor busy. The coordinator writes when that ends.
- **Best first.** What a player notices most for the least work. A row that needs a land build of its own, a new idea or more than about two hours is named in the handing-over as "after Thursday", not begun.
- Patches are made against the tip of `steam-lore` and lie in `docs/world-plan/finish/patches/` there, one file for one thing, with one line: which rows, which files, how to switch it off, what to look at. Only the expansion changes C#, `shared/`, layouts, the kit and generated files in its checkout.
- Two patches never change the same function without saying so. Before beginning on a file, look whether a patch there touches it.
- No change to what is saved. No new words for the player without the gate: they go into one list for the owner. No new people or creature models, no Meshy, no 2D art, no main story.
- `done` still needs evidence from the game. Speed changes the order of the work, never what counts as proof.
- Search `OWNER-DECISIONS.md` before calling a thing missing. Read `Reference/Mistakes.md`; its path goes into every helper's brief. Never `python -`.
- Commit by name, push, never a bare stash. Free memory under 1.5 GB: stop.
- Usage: the week ends on Friday, 1 January, 2:00. The ceilings in `ROUND-D.md` no longer hold; stop new work at 92%.
- Report to the coordinator once, when the work is through or on Tuesday at 18:00: what is handed in, what is left, what waits for the owner. Five lines.
