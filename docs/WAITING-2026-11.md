# Where waiting is wasted (November 2026)

> **Generated file.** Produced by `npm run waiting` (scripts/waiting-report.test.ts). Do not edit by hand.

30 seeds of 2 hours for a newcomer, and five seeds of a queue left running away for two hours.

Roadmap stage 52, release 4. This report only measures. Nothing in the game changes from it until the owner chooses.

## A newcomer: the longest wait with nothing new

The pacing bot (meditate, break through when ready, a few minutes of fighting or herb gathering every ten minutes) over many seeds.
A "wait" is the time between one new thing (a page opening, a new stage) and the next.

- Longest wait in a run: median **21 min**, worst tenth **24 min**, worst **24 min**.
- Waits of 20 minutes or more in a run: median 1, worst 1.

| The longest wait ended with | Runs |
|---|---|
| Spirit Woodcutting opens | 19 |
| (still waiting when the run ended) | 10 |
| Cave Abode opens | 1 |

## A queue left running away

Fifty crafts that need ore, started with no ore held, and two hours away. "Plain": the craft queued alone. "Planned": queued with **Plan this batch**, which queues the gathering first.

| | Work | Filling in | Waiting | Crafts made |
|---|---|---|---|---|
| Plain | 0% | 0% | 100% | 0 |
| Planned | 11% | 89% | 0% | 50 |

## What this suggests (for the owner to choose)

- **The queue**: time lost waiting is a planning problem, not a pace problem. The planned queue above shows how much the batch plan already saves; the away report now says when a queue waited and offers the fix. No change of pace is proposed here.
- **The newcomer**: the longest waits end at the step named most often in the table above. If the owner wants them shorter, the targeted change is a small one at that step (a stage that fills faster, or a page that opens a little earlier), measured again with this report before and after. Nothing is changed yet.
- **Not measured here yet**: the Body and Soul roads and the late realms. `npm run bodyroad` covers the Body Road against the qi realms; the same over many seeds is the next step if the owner wants it.
