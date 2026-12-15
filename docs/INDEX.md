# The docs, in one place

Written 2026-12-03, brought up to date 2026-12-14. Every file in `docs/`, what it is, and where it stands. Start with
[SPEC.md](SPEC.md) for the design and [NEXT-STAGE.md](NEXT-STAGE.md) for what is still to build.

Status words: **built** (in the game), **part built** (the rest is named), **waiting** (on the owner,
a player or the story), **next stage** (3D and art, held until then), **reference** (kept current by
hand), **report** (written by a command; never edit by hand).

## Reference

| File | What it is |
| --- | --- |
| [SPEC.md](SPEC.md) | Everything: design, milestones, deploying, itch. |
| [TECHNIQUES.md](TECHNIQUES.md) | The techniques, by path. |
| [STORY-AUTHORING.md](STORY-AUTHORING.md) | The story's decisions: how each is kept, what reads it later, scenes still to paint, and a route to play. |
| [DAO-ABILITY-IDEAS.md](DAO-ABILITY-IDEAS.md) | Ideas for Dao abilities, not all used. |
| `DESIGN.md`, `GATES.md`, `SECURITY.md`, `README.md` (repo root) | UI rules, every quality gate, security, adding content. |

## Reports a command writes

| File | Command | What it answers |
| --- | --- | --- |
| [BALANCE_REPORT.md](BALANCE_REPORT.md) | `npm run balance` | The first 40 hours, storms, hunting grounds. |
| [PACING_REPORT.md](PACING_REPORT.md) | `npm run pacing` | When each page opens for a new player. |
| [PLAYED_PACING.md](PLAYED_PACING.md) | `npm run playedpacing` | A first life played on past Nascent Soul. |
| [REALM_PACING.md](REALM_PACING.md) | `npm run realms` | All 42 realms: length, gate, what failing costs, what opens. |
| [TRIBULATION_REPORT.md](TRIBULATION_REPORT.md) | `npm run tribulations` | Every storm against three preparations and three bodies. |
| [LIFESPAN_BURN_REPORT.md](LIFESPAN_BURN_REPORT.md) | `npm run lifespan` | What burning life costs, burn after burn. |
| [EPOCH_WAIT_REPORT.md](EPOCH_WAIT_REPORT.md) | `npm run epochwait` | Waiting on an epoch: idle, playing, reborn. |
| [SOUL_LEGACY_REPORT.md](SOUL_LEGACY_REPORT.md) | `npm run soullegacy` | Soul pace and worth; the imprint board's cost against earnings. |
| [BODY_ROAD_REPORT.md](BODY_ROAD_REPORT.md) | `npm run bodyroad` | Each body realm's time against its qi realm. |
| [SOUL_ROAD_REPORT.md](SOUL_ROAD_REPORT.md), [REBIRTH_REPORT.md](REBIRTH_REPORT.md), [SECOND_LIFE_REPORT.md](SECOND_LIFE_REPORT.md), [FAIRNESS_REPORT.md](FAIRNESS_REPORT.md), [AUCTION_REPORT.md](AUCTION_REPORT.md), [ROUTES-REPORT.md](ROUTES-REPORT.md), [CONNECTIONS-REPORT.md](CONNECTIONS-REPORT.md), [FRAME_TIME_REPORT.md](FRAME_TIME_REPORT.md) | named at the top of each | One system each. |
| [PERF_AUDIT.md](PERF_AUDIT.md) | `node scripts/perf-audit-table.mjs` | Click, frame and load times on the owner's PC. Captures in `perf-audit/`. |
| [IDLE-PACING-REPORT.md](IDLE-PACING-REPORT.md), [IDLE-PACING-REBIRTH.md](IDLE-PACING-REBIRTH.md), [IDLE-PACING-OLDAGE.md](IDLE-PACING-OLDAGE.md) | `npm run idlepacing` | A bot's first life, and second lives after rebirth by choice and by old age. |
| [RACE_REPORT.md](RACE_REPORT.md) | `npm run races` | Each race's time against the human. |
| [ROOTS_REPORT.md](ROOTS_REPORT.md) | `npm run roots` | Each named root awake against asleep. |
| [PROGRESSION_REWORK_REPORT.md](PROGRESSION_REWORK_REPORT.md) | `npm run progression` | Each big upgrade switched on and off. |
| [COMBAT-DAO-SIM.md](COMBAT-DAO-SIM.md) | named at the top | The combat Daos against each other. |
| [DISCIPLINE_REPORT.md](DISCIPLINE_REPORT.md), [SEASON_REBIRTH_REPORT.md](SEASON_REBIRTH_REPORT.md), [SEASON_REBIRTH_LONG_REPORT.md](SEASON_REBIRTH_LONG_REPORT.md) | named at the top of each | Challenge lives, and rebirth in a season. |

## Audits

| File | Status |
| --- | --- |
| [AUDIT_2026-12-03.md](AUDIT_2026-12-03.md) | Storms, burning life, realm pace, how the site feels. Built. |
| [AUDIT_2026-12-03_PART2.md](AUDIT_2026-12-03_PART2.md) | Epochs, failure ceilings, Soul, Legacy, walk entry. Built. |
| [AUDIT_2026-12-03_PART3.md](AUDIT_2026-12-03_PART3.md) | The leftovers: what was built, what was decided, what waits. |
| [CONNECTIONS-AUDIT-2026-11-30.md](CONNECTIONS-AUDIT-2026-11-30.md), `CONNECTIONS-INVENTORY.csv` | How systems feed each other. Its proposals are not built: see NEXT-STAGE. |
| [BUG-SPRINT-2026-11-24.md](BUG-SPRINT-2026-11-24.md) | Built. |
| `reviews/2026-11-28/` | Items 1 to 4 built that day; six of the smaller ones built 2026-12-03; the rest in NEXT-STAGE. |
| `audit/`, `progression/` | The "before" numbers the reports print beside their own. |
| [IDLE-AUDIT-PLAN.md](IDLE-AUDIT-PLAN.md), [IDLE-SYSTEMS-AUDIT.md](IDLE-SYSTEMS-AUDIT.md) | The idle audit of 2026-12-06 and its findings. Its fixes are built. |
| [AUDIT-2026-12-07-WHOLE-GAME.md](AUDIT-2026-12-07-WHOLE-GAME.md) | Read-only audit of the whole game. |
| [LOOPHOLE-AUDIT-2026-12-07.md](LOOPHOLE-AUDIT-2026-12-07.md) | Repeated rewards and claims. Fixed. |
| [ACHIEVEMENT-AUDIT-STATUS.md](ACHIEVEMENT-AUDIT-STATUS.md) | Which achievements were built (247 in the game) and what the rest wait for. |

## Plans

| File | Status |
| --- | --- |
| [STAGE-52-HEAVENS-PLAN.md](STAGE-52-HEAVENS-PLAN.md), [R1](STAGE-52-SAVE-TIME-R1-PLAN.md), [R2](STAGE-52-SAVE-TIME-R2-PLAN.md), [R3](STAGE-52-SAVE-TIME-R3-PLAN.md), [R4](STAGE-52-SAVE-TIME-R4-PLAN.md) | Built. |
| [STAGE-54-BODIES-DAOS-PLAN.md](STAGE-54-BODIES-DAOS-PLAN.md), [BODY-ROAD-PLAN.md](BODY-ROAD-PLAN.md) | Built. |
| [STAGE-56-BEASTS-PLAN.md](STAGE-56-BEASTS-PLAN.md) | Built; its own leftovers are listed inside. |
| [STAGE-57-WORLD-PLAN.md](STAGE-57-WORLD-PLAN.md) | Built, but for the ancient seal, which is story and waits. The "harder life" it lists as unbuilt is in the game as the Vow of the Hunted Life. |
| [STAGE-58-CRAFTS-PLAN.md](STAGE-58-CRAFTS-PLAN.md), [STAGE-59-BREAKTHROUGHS-PLAN.md](STAGE-59-BREAKTHROUGHS-PLAN.md) | Built. |
| [SOUL-ROAD-PLAN.md](SOUL-ROAD-PLAN.md) | Built, with its three Sea paintings. |
| [PHASE3-PLAN-2026-11-29.md](PHASE3-PLAN-2026-11-29.md) | Built: the early rolls were finished in stage 67. |
| [RACES-PLAN.md](RACES-PLAN.md) | Built (stage 63). |
| [STAGE-60-PEOPLE-PLAN.md](STAGE-60-PEOPLE-PLAN.md), [STAGE-64-ROUTES-AND-MANUALS-PLAN.md](STAGE-64-ROUTES-AND-MANUALS-PLAN.md), [STAGE-65-ICE-KARMA-DEATH-PLAN.md](STAGE-65-ICE-KARMA-DEATH-PLAN.md), [STAGE-66-LOOSE-ENDS-PLAN.md](STAGE-66-LOOSE-ENDS-PLAN.md), [STAGE-67-FAIR-PLAY-PLAN.md](STAGE-67-FAIR-PLAY-PLAN.md) | Built. "Uncommitted" inside them is out of date. |
| [KARMIC-PATH-PLAN.md](KARMIC-PATH-PLAN.md), [LIFESPAN-CURRENCY-PLAN.md](LIFESPAN-CURRENCY-PLAN.md), [MASK-IDENTITY-PLAN.md](MASK-IDENTITY-PLAN.md), [CITY-EXPANSION-PLAN.md](CITY-EXPANSION-PLAN.md), [TRAPS-AND-WEATHER-PLAN.md](TRAPS-AND-WEATHER-PLAN.md), [CHALLENGE-RUNS-PLAN.md](CHALLENGE-RUNS-PLAN.md) | Built, from players' ideas. |
| [LEGACY-PASSIVE-REWORK.md](LEGACY-PASSIVE-REWORK.md), [PROGRESSION_REWORK.md](PROGRESSION_REWORK.md) | Built 2026-12-07. |
| [ROADMAP-UPDATE-2026-12-05.md](ROADMAP-UPDATE-2026-12-05.md) | What changed on the player roadmap that day. |
| [VERIFIED-RANKING-PLAN.md](VERIFIED-RANKING-PLAN.md) | Built as Ranked Ascent: the server replays a season run. |
| [STEAM-UNITY-PLAN.md](STEAM-UNITY-PLAN.md), [UNITY-PROTOTYPE-REPORT.md](UNITY-PROTOTYPE-REPORT.md), [CROSSPLAY-DESIGN.md](CROSSPLAY-DESIGN.md), `unity-prototype/`, `steam-worlds/` | The Steam edition in Unity: the plan, the first route measured, and how one cultivator crosses editions. Being built. |
| [MORTAL-WORLD-LARGER-PLAN.md](MORTAL-WORLD-LARGER-PLAN.md) | A Mortal World twice as wide. For Steam only. |
| [STEAM-PLAN.md](STEAM-PLAN.md) | Parked: the website in an Electron window. Unity replaced it. |
| [PERFORMANCE-PLAN.md](PERFORMANCE-PLAN.md), [LANDS-AUDIT-PLAN.md](LANDS-AUDIT-PLAN.md) | 2026-12-11, both begun 2026-12-14. |
| [LANDS-FIX-PLAN.md](LANDS-FIX-PLAN.md) | The land faults still to fix, in order. Stages 1 to 7 are built, 2026-12-14; the owner's walk is left. |
| [3D-WORLD-PLAN.md](3D-WORLD-PLAN.md), [UPPER-AND-BELOW-WALK-PLAN.md](UPPER-AND-BELOW-WALK-PLAN.md), [MORTAL-LANDS-FROM-THE-MAP-PLAN.md](MORTAL-LANDS-FROM-THE-MAP-PLAN.md), `map-sheets/` | All sixteen mortal lands are built. The Upper Lands and the World Below are for Steam. |
| [MESHY-BUILDINGS-REMAKE.md](MESHY-BUILDINGS-REMAKE.md), [NEW-BUILDINGS-PLACEMENT.md](NEW-BUILDINGS-PLACEMENT.md), [PROPS-PLACEMENT.md](PROPS-PLACEMENT.md) | Next stage (3D). |

## Players

| File | Status |
| --- | --- |
| [PLAYER-FEEDBACK-2026-11-21.md](PLAYER-FEEDBACK-2026-11-21.md) | Built; items 13, 14 and 17 came with stages 64 and 65. |
| [PLAYER-REPORTS-2026-11-23.md](PLAYER-REPORTS-2026-11-23.md) | Built. Bloodline purity credit decided 2026-12-03: left generous. |
| [PLAYER-REPORTS-2026-11-25.md](PLAYER-REPORTS-2026-11-25.md) | Built. Partners cultivating faster beside you built 2026-12-03. |
| [PLAYER-REPORTS-2026-11-28.md](PLAYER-REPORTS-2026-11-28.md) | Built. One report waits on the player's picture. |
| [PLAYER-REPORTS-2026-12-03.md](PLAYER-REPORTS-2026-12-03.md), [PLAYER-REPORTS-2026-12-04.md](PLAYER-REPORTS-2026-12-04.md), [PLAYER-REPORTS-2026-12-09.md](PLAYER-REPORTS-2026-12-09.md), [PLAYER-REPORTS-2026-12-12.md](PLAYER-REPORTS-2026-12-12.md) | Built and live. |
| [PLAYER-REPORTS-2026-12-14.md](PLAYER-REPORTS-2026-12-14.md) | Fixed, not released yet. Its balance suggestions wait for the owner. |
| [WAITING-2026-11.md](WAITING-2026-11.md) | What waited in November. Superseded by NEXT-STAGE. |
| `feedback-2026-11-25/`, `ui-cleanup-2026-11-25/` | Built. |

## Art

| File | Status |
| --- | --- |
| [ART-NEEDS-2026-11-25.md](ART-NEEDS-2026-11-25.md), [ART-COMPLETION-2026-11-18.md](ART-COMPLETION-2026-11-18.md), `ART-INVENTORY-2026-11-18.csv`, `ART-REMAINING-2026-11-18.csv`, `art-pass-2026-11-25/` | Next stage. The lists of what is made and what is left as of those dates. |
| `../art/README.md` | The rules for the masters, and the five prompt text files with what each still lists. |

Not committed on 2026-12-14, so their links only work on the laptop: `STEAM-PLAN.md`, `PERFORMANCE-PLAN.md`,
`LANDS-AUDIT-PLAN.md`, `MORTAL-LANDS-FROM-THE-MAP-PLAN.md`, `UPPER-AND-BELOW-WALK-PLAN.md`,
`PLAYER-REPORTS-2026-12-14.md`, `ART-COMPLETION-2026-11-18.md` and its two CSVs, `feedback-2026-11-25/` and
`steam-worlds/`. The Steam world documents are on the main PC.
