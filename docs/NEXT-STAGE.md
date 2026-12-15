# What waits for the next stage

Written 2026-12-03, checked against the game 2026-12-14. One list of everything not built, with a
recommended answer where one is asked.

**Built since this was written:** the sixteen mortal lands rebuilt from their maps, the races (stage 63),
routes and their manuals (64), ice, karma and death (65), the loose ends and the Arena (66), the fairness
rolls (67), verified rankings as Ranked Ascent (the server replays your play), and all eight small items
left from the 11-28 review. The ancient seal stays unticked in stage 57 until the story is ready.

**Steam is built in Unity**, not Electron: [STEAM-UNITY-PLAN.md](STEAM-UNITY-PLAN.md). It also holds the
larger Mortal World, the Upper Lands and the World Below walks. The website keeps today's lands.

## 1. 3D on the website

| What | Where it is written up | Recommended |
| --- | --- | --- |
| The first seconds of the walk. The scroll now covers them until the town is drawn; short hitches remain | [PERFORMANCE-PLAN.md](PERFORMANCE-PLAN.md) (a proposal), [PERF_AUDIT.md](PERF_AUDIT.md) | Start with its part 1, measuring. |
| Smoother 3D edges | [AUDIT_2026-12-03.md](AUDIT_2026-12-03.md) section 4 | A cheap pass after drawing. One attempt washed the colours out and was removed; try again with the colour space handled first. |
| The sixteen lands checked for broken things: what you cannot walk through, what stands in the wrong place | [LANDS-FIX-PLAN.md](LANDS-FIX-PLAN.md) (checked; flooded buildings, invisible walls, blocked ways, floating pieces and walk-through all fixed, trees and big rocks solid, the view at town gates clear, and what the audit missed; the owner's walk is left) | The owner says when. |
| New buildings, props and people | [NEW-BUILDINGS-PLACEMENT.md](NEW-BUILDINGS-PLACEMENT.md), [PROPS-PLACEMENT.md](PROPS-PLACEMENT.md), `art/NEW-MODEL-PROMPTS.txt` (51 reference pictures) | Pictures first (the owner's), then models. |
| Allies fighting beside you in the walk (players, 11-17) | none yet | Your beasts and disciples walk with you and count in every fight, but do not swing. Not asked for again since. |

## 2. Art (held; the owner paints)

| What | Count | Where |
| --- | --- | --- |
| Monster and boss portraits | done: all 463 painted and shipped (checked 2026-12-14) | |
| Technique icons | 1,653, none made | `art/TECHNIQUE-PROMPTS.txt` |
| Painted scenes (story moments, battlegrounds, encounters, towns, loading) | done, including the 13 story-rework scenes | |
| The Cultivation backdrop at a larger size, for screens scaled to 150% (the six page banners are done) | 1, at about 2,430 wide | [PERF_AUDIT.md](PERF_AUDIT.md), "2D pictures on a screen scaled to 150%" |
| Three Sea paintings for the Soul Road | done (art/soul-road) | |
| The Beyond the Dao chart | done (art/world/beyond-map.png) | |
| Achievement pictures and the other gaps | see the list | [ART-NEEDS-2026-11-25.md](ART-NEEDS-2026-11-25.md) |

Run `npm run prompts` in the main checkout before starting, so the lists are current. `art/README.md`
has the table of the five text files.

## 3. Design-sized work (a stage of its own each)

| What | From | Recommended |
| --- | --- | --- |
| Qi Refining opening 13 pages in 30 minutes | [AUDIT_2026-12-03.md](AUDIT_2026-12-03.md) section 3 | Leave it. Moving pages players expect costs more than the crowding does, and reveals are permanent. |
| The rest of the connections audit's proposals (the first, "safe to sell", came with stage 67) | [CONNECTIONS-AUDIT-2026-11-30.md](CONNECTIONS-AUDIT-2026-11-30.md) | Pick three at a time; each is small but all touch balance. |
| The ancient seal wearing thin | [STAGE-57-WORLD-PLAN.md](STAGE-57-WORLD-PLAN.md) | Waits for the story. Nothing of the story goes in until the owner says it is ready. |

## 4. Smaller things

- Marking local saves that have no checksum: left out of stage 67, because it could flag an honest
  player's old save ([STAGE-67-FAIR-PLAY-PLAN.md](STAGE-67-FAIR-PLAY-PLAN.md), "Not built").
- The achievements that wait on new records: [ACHIEVEMENT-AUDIT-STATUS.md](ACHIEVEMENT-AUDIT-STATUS.md).
- Balance suggestions from the December reports:
  [PLAYER-REPORTS-2026-12-14.md](PLAYER-REPORTS-2026-12-14.md), waiting for the owner.

## 5. Performance, measured and left

- **Alchemy's first open on the maxed save, about 200 ms.** The time is the browser laying the page out for the first time. Only the maxed save misses the target, once per session. Left.
- **The launch script.** 4 MB as written, 1.24 MB as sent (gzip; Cloudflare's own compression is a little smaller), and the service worker keeps it after the first visit. Splitting it by page touches every page's loading and belongs with a release, not an audit. Left.

## 6. Needs a device or a person

- A real phone, a 4K or 150%-scaled screen, a slower PC, the live site over a real network.
- CannonVulcan's crash (needs their save), Conc's slow load (their device and browser), the 11-28 picture that was missing, a screenshot for the unlock pacing complaint.
- Past True Immortal by play: the playing bot now ascends and reaches it at about day 166 ([IDLE-PACING-REPORT.md](IDLE-PACING-REPORT.md)). How the realms above feel still needs a person.
