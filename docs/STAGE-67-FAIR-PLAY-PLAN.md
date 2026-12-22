# Stage 67: fair starts and fair play

**Status, checked 2026-12-22:** built and live.

This stage covers the Phase 3 rolls, the connections proposals and verified rankings (roadmap version
89). Planned and built on 2026-12-04 in the worktree suggestions-and-fixes-306646. Nothing is committed
yet.

## Built

### Safe to sell: what the queue will use, and what you can spare (connections audit, proposal 1)

The queue never overspends, but a gift or a sale could take the last of what a queued craft was
counting on. The craft then simply waited, with nothing to say why. There are now two numbers, kept
apart:

- **What the queue will use.** Every input the queued crafts would take, run by run.
- **What is safe to sell or give.** The most you can take out while every queued craft still runs as
  many times as it would have.

Both come from one walk over the real stacks (`engine/systems/queueProjection.ts`). It counts:

- **Your keep amount.** A craft never dips below it, so it is not spare either. 30 ore, a craft of 15
  that keeps 10: 5 are safe to sell. Selling 6 warns; selling 5 does not.
- **Grades.** A recipe that takes any grade draws from every eligible stack, lowest first. One that
  names a grade takes only that grade, and a sale of another grade never holds it up.
- **The order of the queue and its runs.** The first craft is served first.
- **What the queue makes on the way.** A pill brewed by one job counts toward the next job that uses
  it. A brewed pill of a chance grade only counts toward a craft that takes any grade.

**Already short, or made short.** When the queue cannot run in full even before you sell, it says so
on its own line ("already short"). A sale that would make it shorter warns separately: "Selling N makes
a queued craft wait."

**Where it shows:**
- **Storage Ring.** "Your queue will use N of these. M are safe to sell or give."
- **Market selling list.** Each row has a **Sell spare (N)** button beside the amount. It only fills
  in the amount. It counts your sell goal and restock, natal treasures and locks: a locked item has
  nothing spare.
- **Gift picker.** The same two lines, from the same walk.

Bulk views read the queue once and reuse it for every row.
### Uses say why they cannot be reached yet (proposal 2)

An item's "What it is for" lists every use, including those on pages you have not opened. A
newly found egg says "Hatch" before Beast Taming opens. Such a use now says "A page you have not opened
yet" under it, as a source already did, instead of just having no Go button.

## Phase 3: the rolls, measured again

The 2026-11-29 numbers were measured before Bodies and Daos were added. They were rerun on
2026-12-04 (`npm run fairness`, report generated 10:18 UTC, 1882 s):

- **Configuration.** 30 seeds for each root, up to 160 hours. Unlucky runs: 40 seeds. Preparing: 10.
- **What the simulator does.** The balance bot (`engine/balance/sim.ts`) meditates on the best route,
  pushes Dao bottlenecks, waits out injuries and toxicity, and tries each breakthrough at the peak.
  It never hunts, crafts or joins a sect, and keeps its starter manual. So its hours compare roots
  with each other; they are not a player's hours.

| | 2026-11-29 | 2026-12-04 |
|---|---|---|
| Heavenly Root to Spirit Severing (median) | 30.3 h | 29.4 h |
| Human Root to Spirit Severing (median) | 57.0 h (×1.9) | 59.4 h (×2.0) |
| Slowest ordinary root (Pseudo) | | 82.2 h (×2.8) |
| Pseudo, worst roll | 115.9 h (×2.03 the Human) | 104.7 h (×1.76) |
| Luck: the unluckiest of 40 seeds | ×1.38 the median | ×1.31 |
| Luck: 1 seed in 10 | ×1.21 | ×1.24 |
| Longest failure streak | | median 5, worst 9 |

- No root's median reaches Body Integration within 160 hours.
- Paths in a hunt: Gun Cultivation ×0.62 of the median, Kuilei ×1.53.
- Later lives: Core Formation took 4.2 h in a first life and 1.5 h in a tenth.

**Seeds that missed, and the slowest that made it** (rerun of the roots alone, same 30 seeds, same
medians, 10:39 UTC). Every root's 30 seeds reached Nascent Soul.

| Root | Spirit Severing: missed · slowest | Void Refinement: missed of 30 |
|---|---|---|
| Heavenly (wood, purity 78) | 0 · 41.2 h | 1 |
| Variant (wind, purity 78) | 0 · 38.1 h | 1 |
| Earth (wood, fire, purity 68) | 0 · 68.2 h | 6 |
| Human (3, purity 65) | 0 · 77.3 h | 23 |
| Mixed (4, purity 65) | 0 · 101.5 h | 30 |
| Pseudo (5, purity 65) | 0 · 137.2 h | 30 |
| Human, worst roll (purity 30) | 0 · 103.9 h | 30 |
| Pseudo, worst roll (purity 30) | 1 · 155.1 h | 30 |

The slowest start is the Pseudo Root: its median Spirit Severing is 82.2 h, but its slowest seed took
137.2 h, and one seed of the worst roll did not get there in 160 h. The report's generator now prints
this table in section 1 (`scripts/fairness-report.test.ts`); `docs/FAIRNESS_REPORT.md` gains it on the
next full run.

**Reading it.** Rare roots stay within the target of about ×2 against the Human Root. The worst Pseudo
roll got closer. Luck's spread narrowed at the far end. No balance values were changed.

## Not built

- **Verified rankings** (proposal 3, `docs/VERIFIED-RANKING-PLAN.md`): left for later, the owner's call
  (2026-12-04).
- **Marking local saves that have no checksum** (proposal 4): left out. The browser tests strip the
  checksum from their saves when they rewrite them. Marking them would first need those tests
  changed. It could also flag an honest player's old save as edited.

## Checks

- `npm test -- src/engine/queueContention.test.ts --maxWorkers=2` (8 pass, 2026-12-04):
  - the reserve example: 5 safe of 30; selling 6 warns and 5 does not, and the engine agrees (25 ore
    lets the craft run, 24 makes it wait);
  - already short, told apart from made short;
  - two grades against one named grade;
  - Sell spare counts the sell goal and a lock.
- Seen in the browser (the test save, with the test craft taken out of the queue afterwards): Spirit
  Grass in the Storage Ring says "Your queue will spend 12 of these" with four Qi Gathering Pills
  queued.
