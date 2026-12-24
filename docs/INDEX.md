# The docs, in one place

Rewritten 2026-12-22. What to read, and where each file stands.

- **What is left to do:** [NEXT-STAGE.md](NEXT-STAGE.md), the only to-do list for the website.
- **How the game works:** [SPEC.md](SPEC.md).
- **Finished work:** [archive/](archive/README.md).

## Reference, kept current by hand

| File | What it is |
| --- | --- |
| [SPEC.md](SPEC.md) | Everything: design, milestones, deploying, itch. |
| [NEXT-STAGE.md](NEXT-STAGE.md) | What was approved and built for the next release, what was turned down, what only the owner can do. |
| [TECHNIQUES.md](TECHNIQUES.md) | The techniques, by path. |
| [STORY-AUTHORING.md](STORY-AUTHORING.md) | The story's decisions: how each is kept, what reads it later, a route to play. |
| `DESIGN.md`, `GATES.md`, `SECURITY.md`, `README.md` (repo root) | UI rules, every quality gate, security, adding content. |
| `../art/README.md` | The rules for the art masters, and the prompt files. |

## Still being worked on

| File | Where it stands |
| --- | --- |
| [WORDING-PASS-2026-12.md](WORDING-PASS-2026-12.md) | The first half is live; the second read is built and waits for the next release. |
| [LANDS-FIX-PLAN.md](LANDS-FIX-PLAN.md), [LANDS-AUDIT-PLAN.md](LANDS-AUDIT-PLAN.md), `lands-audit/` | Stages 1 to 7 are live. The owner's walk is left. |
| [PERFORMANCE-PLAN.md](PERFORMANCE-PLAN.md) | Most of it is live. Its questions are answered. |
| [ACHIEVEMENT-AUDIT-STATUS.md](ACHIEVEMENT-AUDIT-STATUS.md) | Which achievements were built, and what the rest wait for. |
| [ART-NEEDS-2026-11-25.md](ART-NEEDS-2026-11-25.md) | Pictures still to paint. |
| [CONNECTIONS-AUDIT-2026-11-30.md](CONNECTIONS-AUDIT-2026-11-30.md), `CONNECTIONS-INVENTORY.csv` | How systems feed each other. Its other proposals were turned down. |
| `PLAYER-REPORTS-2026-12-14.md`, `PLAYER-REPORTS-2026-12-18.md` (laptop only) | The last two batches. Fixed and live; every question answered. |

## Steam, in Unity

Worked on from the main PC. Start with `unity/README.md` and the handover folder it names.

| File | What it is |
| --- | --- |
| [STEAM-UNITY-PLAN.md](STEAM-UNITY-PLAN.md) | The plan. |
| [STEAM-WORLD-MASTERPLAN.md](STEAM-WORLD-MASTERPLAN.md), [STEAM-BUILDING-KITS.md](STEAM-BUILDING-KITS.md), [MORTAL-WORLD-LARGER-PLAN.md](MORTAL-WORLD-LARGER-PLAN.md), [WATABOU-REFERENCES.md](WATABOU-REFERENCES.md) | The larger world and how its buildings are made. |
| [STEAM-WORLD-EXPANSION-PLAN.html](STEAM-WORLD-EXPANSION-PLAN.html), [world-plan/progress.md](world-plan/progress.md) | The world expansion plan (2026-12-24) and where each piece stands. Phase 1, "Doors first", and all code that needs no Unity are approved; no building yet. The approved lore is [world-plan/LORE-TO-READ.md](world-plan/LORE-TO-READ.md). |
| [CROSSPLAY-DESIGN.md](CROSSPLAY-DESIGN.md) | How one cultivator crosses between the website and Steam. |
| [UNITY-PROTOTYPE-REPORT.md](UNITY-PROTOTYPE-REPORT.md), `unity-prototype/` | The first route, measured. |
| [CULTIVATORS-AND-ARTWORK-PLAN.md](CULTIVATORS-AND-ARTWORK-PLAN.md), [MODULAR-CHARACTERS.md](MODULAR-CHARACTERS.md), [MODULAR-RIG-AUDIT.md](MODULAR-RIG-AUDIT.md) | Characters with changing heads, hair and clothes. |
| [UPPER-AND-BELOW-WALK-PLAN.md](UPPER-AND-BELOW-WALK-PLAN.md) (laptop only), `steam-worlds/`, `map-sheets/` | The lands above and below, and the sheet for each region. |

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
| [WAITING-2026-11.md](WAITING-2026-11.md) | `npm run waiting` | The longest waits with nothing new, and what an unplanned queue loses. |

`audit/` and `progression/` hold the "before" numbers some reports print beside their own.

## Built plans the code still points to

All built and live. Comments in the code name these files, so they stay here. Read one to learn why
something works as it does, never as a list of things to do.

- **Stages:** [52, heavens](STAGE-52-HEAVENS-PLAN.md); [52, saving time: 1](STAGE-52-SAVE-TIME-R1-PLAN.md),
  [2](STAGE-52-SAVE-TIME-R2-PLAN.md), [3](STAGE-52-SAVE-TIME-R3-PLAN.md), [4](STAGE-52-SAVE-TIME-R4-PLAN.md);
  [54, bodies and Daos](STAGE-54-BODIES-DAOS-PLAN.md); [56, beasts](STAGE-56-BEASTS-PLAN.md);
  [57, world](STAGE-57-WORLD-PLAN.md) (but for the ancient seal, which waits for the story);
  [58, crafts](STAGE-58-CRAFTS-PLAN.md); [59, breakthroughs](STAGE-59-BREAKTHROUGHS-PLAN.md);
  [60, people](STAGE-60-PEOPLE-PLAN.md); [64, routes](STAGE-64-ROUTES-AND-MANUALS-PLAN.md);
  [65, ice, karma, death](STAGE-65-ICE-KARMA-DEATH-PLAN.md); [66, loose ends](STAGE-66-LOOSE-ENDS-PLAN.md);
  [67, fair play](STAGE-67-FAIR-PLAY-PLAN.md).
- **Roads and lives:** [body](BODY-ROAD-PLAN.md), [soul](SOUL-ROAD-PLAN.md), [races](RACES-PLAN.md),
  [Dao abilities](DAO-ABILITY-IDEAS.md), [karma](KARMIC-PATH-PLAN.md), [lifespan](LIFESPAN-CURRENCY-PLAN.md),
  [the mask](MASK-IDENTITY-PLAN.md), [disciplines](CHALLENGE-RUNS-PLAN.md), [Legacy](LEGACY-PASSIVE-REWORK.md).
- **World and balance:** [the city](CITY-EXPANSION-PLAN.md), [traps and weather](TRAPS-AND-WEATHER-PLAN.md),
  [phase 3](PHASE3-PLAN-2026-11-29.md), [progression](PROGRESSION_REWORK.md), [the idle audit](IDLE-AUDIT-PLAN.md),
  [fair play](LOOPHOLE-AUDIT-2026-12-07.md), [Ranked Ascent](VERIFIED-RANKING-PLAN.md).
- **The walk:** [the 3D world](3D-WORLD-PLAN.md), [the lands from the map](MORTAL-LANDS-FROM-THE-MAP-PLAN.md)
  (laptop only), [new buildings](NEW-BUILDINGS-PLACEMENT.md), [props](PROPS-PLACEMENT.md),
  [buildings remade](MESHY-BUILDINGS-REMAKE.md).
- **Review packages:** `reviews/`, `feedback-2026-11-25/` (laptop only), `ui-cleanup-2026-11-25/`,
  `art-pass-2026-11-25/`.

"Laptop only" files are not in GitHub, so their links break anywhere else.
