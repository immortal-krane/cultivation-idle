# Milestone 7 — Reincarnation & Balance

Numbers marked **[T]** are tunables.

## 1. Lifespan & death

- **Age** counts from the moment this life began: `16 + (worldSec − bornWorldSec) / YEAR_REAL_SEC`. One in-game year is
  24 real hours, and time keeps passing while you are offline.
- **Effective lifespan** = realm lifespan + years from longevity pills + the `lifespanFlat` modifier (Long Life perk).
- **Twilight:** past your lifespan, cultivation is halved. A warning is logged at 90% of your lifespan.
- **Death:** at `lifespan × 1.1` **[T]** the life ends. Simulation stops, including offline catch-up, and the rebirth
  screen appears.
- **Longevity pills:**

  | Pill | Years | Recipe |
  |---|---|---|
  | Longevity Pill | +10 | Alchemy 34, Qi Refining |
  | Black Tortoise Longevity Pill | +30 | Alchemy 56, Core Formation |

  Each further pill of the same kind works half as well (`0.5^uses`). Pill grade scales the years.

## 2. Reincarnation

- **Voluntary:** allowed from Foundation Establishment. Earns full imprints.
- **Death of old age:** earns ×0.8 **[T]**.
- **Dao Imprints earned by a life:**

  | Source | Imprints |
  |---|---|
  | Highest realm reached | 0 / 3 / 12 / 40 / 110 / 280, by realm, cumulative |
  | Stage within that realm | + (stage + 1) / stages × half the gap to the next realm's value |
  | Foundation grade | + score / 5 |
  | Golden Core grade | + (grades below it) × 1.5 |
  | Nascent Soul strength | + (grades below it) × 2 |
  | Each Heavenly Gate opened | + 3 |
  | Dao levels | + sum × 0.5 |
  | Lightning Refinement | + stacks × 0.2 |
  | Minor acupoints | + opened × 0.1 |

  The total is floored, with a minimum of 1.
- **Achievements** grant imprints immediately when unlocked, once per save.
- **Perks** are bought at any time with imprints. Each rank costs `round(base × growth^rank)`.
  - **Passive perks** (modifiers) apply immediately.
  - **Birth perks** apply at the next character creation.

| Perk | Max | Base cost | Growth | Effect per rank |
|---|---|---|---|---|
| Tested Again | 5 | 3 | 1.6 | +1 spirit root reroll |
| Purified Roots | 5 | 5 | 1.6 | +5 minimum root purity |
| Fated | 5 | 4 | 1.5 | +3 innate luck |
| Blood of the Ancients | 4 | 8 | 1.7 | +5% special physique chance |
| Hidden Inheritance | 5 | 3 | 1.5 | +500 spirit stones at birth |
| Muscle Memory | 6 | 10 | 1.5 | Keep 5% of skill XP |
| Remembered Scriptures | 1 | 30 | — | Keep learned cultivation manuals |
| Remembered Arts | 1 | 40 | — | Keep learned techniques |
| Echoes of Cultivation | 10 | 6 | 1.35 | +5% cultivation speed |
| Craftsman's Soul | 5 | 5 | 1.4 | +4% skill XP |
| Dao Memory | 5 | 6 | 1.4 | +5% Dao insight |
| Long Life | 5 | 8 | 1.5 | +15 years lifespan |
| Heaven's Favour | 3 | 12 | 1.8 | +10% opportunity chance |
| Soul-Bound Abode | 1 | 60 | — | Keep cave abode location and rooms |

- **What carries over:** legacy (imprints, perks, achievements, past lives), codex, lifetime statistics, the calendar,
  play time, divination mansions (the soul's bond to the stars), the world boss, secret realm entry records, the daily
  almanac, and the chronicle.
- **What resets:** everything else. That includes realm, roots, items, spirit stones, sect, rivals' relations, cave
  abode (unless Soul-Bound Abode), beasts, puppets, skills (except Muscle Memory) and manuals/techniques (unless
  remembered).
- **Character creation** in a new life shows the life number and applies the birth perks.

## 3. Achievements

About 50 achievements across Cultivation, Dao, Combat, Artisan, Abode & Companions, Fortune & Karma, and Legacy.

- Each has progress, a target and an imprint reward of 1–15.
- They are checked on every UI update (100 ms) and after offline catch-up.
- Lifetime statistics persist across lives, so stat-based achievements accumulate over reincarnations.
- Realm achievements also count the highest realm reached in any life.
- A new stat, `killsAboveRealm`, counts kills of monsters above your realm.

## 4. Codex

- **Items:** every item that enters storage is recorded (grade variants count toward their base item). Completion
  counts base items only.
- **Monsters:** from lifetime `kill_*` statistics.
- **Techniques:** recorded when learned, and merged at rebirth.
- **Beasts:** recorded when hatched.
- **Migration:** v8 saves seed the codex from current storage, equipment and learned techniques.

## 5. Balance simulation

- **Bot:** `src/engine/balance/sim.ts` runs a headless bot with a human-grade root and no pills or crafting, which is the
  worst case. The bot:
  - meditates on the best route;
  - contemplates its strongest Dao when a realm needs Dao insight, and pushes Dao bottlenecks;
  - attempts breakthroughs when stabilized at the peak.
- **Report:** `npm run balance` writes `docs/BALANCE_REPORT.md`. It includes hours to reach each realm against the
  design targets, and win odds for an at-realm player against every monster.
- **Sanity test:** `src/engine/balance/pacing.test.ts` checks that the meditation bot reaches Qi Refining in under
  30 min and Foundation Establishment in 0.75–3 h.

## 6. Balance pass results (2026-09-15)

### Bots

| Bot | Setup |
|---|---|
| **Meditation** | Starter gear, no pills. |
| **Prepared** | Realm gear, breakthrough pills, tribulation supplies and Dao catalysts, all given for free. |

Both bots move to Gentle pace above the turbulence warning. Full tables are in
[BALANCE_REPORT.md](BALANCE_REPORT.md).

### Problems found and fixed

| Finding | Fix |
|---|---|
| **Qi Deviation death spiral.** Each failure cost Dao Heart, which slows turbulence decay. On the Eight Vessels (1.6 per lap) and Macrocosmic (2 per lap) routes, decay fell below the gain at about 30–35 Dao Heart, so deviations kept coming. Both bots ended with a permanent Qi Deviation and never reached Nascent Soul. | Dao Heart now mends by 6 per hour toward 50. It never decays from above 50. |
| **Unlimited tribulation heals.** Auto-healing pills fired between every bolt, so talismans and warding pills made no difference. | At most **3** heals per tribulation. |
| **Core tribulation too easy.** A fully prepared cultivator survived 100%. | Power 300 → **450**. Bare / geared: 0%. With warding pill + talismans: 100%. Supplies are now what decides it. |
| **Nascent tribulation lightning trivial.** Core-level gear shrugged off every bolt. | Power 480 → **700**. Geared only: 0%. Supplied or full: 55%, capped by the heart demon. |
| **Tutorial realm slow.** Qi Refining took 18–28 min against a 10 min target. | Body Tempering qi 40 → **28**. The bot now takes 16 min; it never uses active guiding. |

### Resulting pacing

Time to reach each realm, median of 3 seeds:

| Realm | Target | Meditation bot | Prepared bot |
|---|---|---|---|
| Qi Refining | 10 min | 16 min | 16 min |
| Foundation Establishment | 1.7 h | 1.2 h | 1.2 h |
| Core Formation | 7.7 h | Never: tribulation needs supplies | 4.3 h |
| Nascent Soul | 27.7 h | — | 12.8 h |

The prepared bot beats the targets because its supplies are free. Real players spend that time gathering and crafting
talismans, pills and catalysts.

### Combat check

Geared at a monster's own realm, a cultivator holds out against almost every monster for 15 minutes. Five of them
defeat a common-grade cultivator:

- Ashen Wanderer
- Soul-Eating Moth
- Blood Moon Elder
- God-Blood Wraith
- Corpse of a Fallen God

That is acceptable for the hard-hitting tail of each region; better grades and techniques are the counter.
