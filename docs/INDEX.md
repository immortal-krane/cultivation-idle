# The docs, in one place

Written 2026-12-03. Every file in `docs/`, what it is, and where it stands. Start with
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

## Audits

| File | Status |
| --- | --- |
| [AUDIT_2026-12-03.md](AUDIT_2026-12-03.md) | Storms, burning life, realm pace, how the site feels. Built, not committed. |
| [AUDIT_2026-12-03_PART2.md](AUDIT_2026-12-03_PART2.md) | Epochs, failure ceilings, Soul, Legacy, walk entry. Built, not committed. |
| [AUDIT_2026-12-03_PART3.md](AUDIT_2026-12-03_PART3.md) | The leftovers: what was built, what was decided, what waits. |
| [CONNECTIONS-AUDIT-2026-11-30.md](CONNECTIONS-AUDIT-2026-11-30.md), `CONNECTIONS-INVENTORY.csv` | How systems feed each other. Its proposals are not built: see NEXT-STAGE. |
| [BUG-SPRINT-2026-11-24.md](BUG-SPRINT-2026-11-24.md) | Built. |
| `reviews/2026-11-28/` | Items 1 to 4 built that day; six of the smaller ones built 2026-12-03; the rest in NEXT-STAGE. |
| `audit/` | The "before" numbers the reports print beside their own. |

## Plans

| File | Status |
| --- | --- |
| [STAGE-52-HEAVENS-PLAN.md](STAGE-52-HEAVENS-PLAN.md), `STAGE-52-SAVE-TIME-R1` to `R4` | Built. |
| [STAGE-54-BODIES-DAOS-PLAN.md](STAGE-54-BODIES-DAOS-PLAN.md), [BODY-ROAD-PLAN.md](BODY-ROAD-PLAN.md) | Built. |
| [STAGE-56-BEASTS-PLAN.md](STAGE-56-BEASTS-PLAN.md) | Built; its own leftovers are listed inside. |
| [STAGE-57-WORLD-PLAN.md](STAGE-57-WORLD-PLAN.md) | Built, but for the ancient seal, which is story and waits. The "harder life" it lists as unbuilt is in the game as the Vow of the Hunted Life. |
| [STAGE-58-CRAFTS-PLAN.md](STAGE-58-CRAFTS-PLAN.md), [STAGE-59-BREAKTHROUGHS-PLAN.md](STAGE-59-BREAKTHROUGHS-PLAN.md) | Built. |
| [SOUL-ROAD-PLAN.md](SOUL-ROAD-PLAN.md) | Built. Three Sea paintings wait (art). |
| [PHASE3-PLAN-2026-11-29.md](PHASE3-PLAN-2026-11-29.md) | Part built (bad luck cultivating faster, the Pavilion costing less, sect income sending itself). The rest is in NEXT-STAGE. |
| [RACES-PLAN.md](RACES-PLAN.md) | Not built. Twelve new races, roadmap stage 63, in three releases. |
| [VERIFIED-RANKING-PLAN.md](VERIFIED-RANKING-PLAN.md) | Not built. In NEXT-STAGE. |
| [STEAM-PLAN.md](STEAM-PLAN.md) | Not built. Release 1 (an offline desktop build) needs no decision and is a task of its own. |
| [3D-WORLD-PLAN.md](3D-WORLD-PLAN.md), [UPPER-AND-BELOW-WALK-PLAN.md](UPPER-AND-BELOW-WALK-PLAN.md), [MORTAL-LANDS-FROM-THE-MAP-PLAN.md](MORTAL-LANDS-FROM-THE-MAP-PLAN.md), `map-sheets/` | Next stage (3D). Foothills is walked; Willowmere is next. |
| [MESHY-BUILDINGS-REMAKE.md](MESHY-BUILDINGS-REMAKE.md), [NEW-BUILDINGS-PLACEMENT.md](NEW-BUILDINGS-PLACEMENT.md), [PROPS-PLACEMENT.md](PROPS-PLACEMENT.md) | Next stage (3D). |

## Players

| File | Status |
| --- | --- |
| [PLAYER-FEEDBACK-2026-11-21.md](PLAYER-FEEDBACK-2026-11-21.md) | Built, but for items 13 and 14 (routes, about 25 manuals) and 17 (Ice, Karmic and Death damage): in NEXT-STAGE. |
| [PLAYER-REPORTS-2026-11-23.md](PLAYER-REPORTS-2026-11-23.md) | Built. Bloodline purity credit decided 2026-12-03: left generous. |
| [PLAYER-REPORTS-2026-11-25.md](PLAYER-REPORTS-2026-11-25.md) | Built. Partners cultivating faster beside you built 2026-12-03. |
| [PLAYER-REPORTS-2026-11-28.md](PLAYER-REPORTS-2026-11-28.md) | Built. One report waits on the player's picture. |
| [WAITING-2026-11.md](WAITING-2026-11.md) | What waited in November. Superseded by NEXT-STAGE. |
| `feedback-2026-11-25/`, `ui-cleanup-2026-11-25/` | Built. |

## Art

| File | Status |
| --- | --- |
| [ART-NEEDS-2026-11-25.md](ART-NEEDS-2026-11-25.md), [ART-COMPLETION-2026-11-18.md](ART-COMPLETION-2026-11-18.md), `ART-INVENTORY-2026-11-18.csv`, `ART-REMAINING-2026-11-18.csv`, `art-pass-2026-11-25/` | Next stage. The lists of what is made and what is left as of those dates. |
| `../art/README.md` | The rules for the masters, and the five prompt text files with what each still lists. |

Files that exist only in the main checkout until this branch is merged: none of the links above
break after the merge. Until then, `PLAYED_PACING.md`, the three `AUDIT_2026-12-03` files, `INDEX.md`
and `NEXT-STAGE.md` are in the audit worktree.
