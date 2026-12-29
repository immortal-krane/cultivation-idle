# Patches that are not in the game yet

29 December 2026, by prep-code. Every patch in `docs/world-plan/finish/patches/` and in `unity/out/handover/world-overhaul/prep/` was compared with `ee8d74ca` (World-e2) by its lines, not by its name. Whatever is not named here is in, or was in and has been changed since.

| Patch | What it is | Why it is not in |
| --- | --- | --- |
| `people-7-strangers` | a hurt porter, one who never breaks through, a fisherman on the water | **forgotten**, only for time. Goes into World-e3 |
| `people-8-jungle-voices` | birds overhead and rustling in the Venom Jungle | **forgotten**, only for time. Goes into World-e3 |
| `way-home-far-out` | people far out find a door at night | **needs a land build.** Written after e2; in the set for e3 |
| `ward-roofs` (`prep/kit-d2/roofs`) | two roof colours for each ward of Azure Crossing (L1491) | **needs a land build** (Azure). It no longer goes on and has to be cut again. A new look, not a mend: after Thursday |
| `false-map` (`prep/faults`) | a treasure map with one lie, Thousand Isles (L2505) | **held for the owner:** new words, `false-map.words.md` |
| `watchers-book` (`prep/faults`) | pages one can turn in the hunter's book (L2835.1, F258.2) | **held for the owner:** new words, `watchers-book.words.md` |
| `sect-last-day` (`prep/faults`) | the fallen sect's last day at Kunlun (L2075) | **held for the owner:** new lore. Our advice: beside the main story first |
| `rival-with-your-own-look` | the mirror hall's rival wears your own figure (E117.r1) | **held for the owner:** first the yes to fight there by hand (question 14). Its engine side is not written |
| `land-venomJungle-pools-HELD` | three venom pools moved to the middle of the hunting ground (L2351) | **held for the owner:** moves kept places. Needs a land build too |

The three stories and the rival still go on `3b4de7f7` as they are. The stories need only a pack once there is a yes.

`look-in-jaw-and-wreck` is in, but its six lines show only with `-waitingwords` until the owner has read them (`WORDS-lands-c-2.md`).

## Not in on purpose: do not put on

| Patch | Why |
| --- | --- |
| `low-mist` | taken out by `mist-out`: nobody saw a difference |
| `camera-high`, `camera-turn` | taken out by `camera-plain`: more rooms failed with them |
| `blade-line` | tried, not good |
| `exact-paths` | would lay new trails in four other lands |
| `poor-windows` | `poor-windows-wood` is in instead |
| `stories-queue` | the stories take turns in a newer way (`lines-in-turn`) |
| `9-goldsteps-boat` | the landing has moved to another spot since |
| `things-off-the-kept-ways` | in, written better (`d6f7574c`) |
| `founder-trial` (its line on inheritance arts), `doors-mend-B`, `doors-mend-D` | the expansion has pages, map keys and undoing of its own for the same faults |
