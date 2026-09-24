# Milestone 1 — The Difficult Road

Goal: cultivation becomes a deliberate, step-by-step discipline. Qi must be *circulated* through the body in cycles,
every level must be *stabilized* before the next, realm breakthroughs leave the base *unsettled*, and the heavens test
you with tribulations. Luck colours every roll. A living calendar frames the journey. Players sign in with cloud
accounts and install the game on their devices.

Numbers marked **[T]** are tunables.

---

## 1. Realm structure

| # | Realm | Stages |
|---|---|---|
| 0 | Body Tempering | Levels 1–9 |
| 1 | Qi Refining | Levels 1–9 |
| 2 | Foundation Establishment | Levels 1–9 |
| 3 | Core Formation | Early / Mid / Late / Peak |
| 4 | Nascent Soul | Early / Mid / Late / Peak |
| 5+ | Spirit Severing … | locked (future milestone) |

## 2. The step-by-step loop

Each stage moves through phases. Cycles only run while **meditating**. Outside meditation a 10% qi trickle remains, but
cycles, stability and purity do not progress.

```
 ┌── (new realm only) SETTLE: stability 0→100 at half gain; "Unsettled Realm" debuff
 │
 ├── ACCUMULATE: qi bar fills from completed cycles
 │
 ├── STABILIZE: qi bar is full; cycles now raise stability 0→100 (extra qi is wasted)
 │        └─ at 100 → advance to the next level automatically
 │        └─ or FORCE ADVANCE at ≥ 50 stability → +1 Foundation Flaw
 │
 └── last stage: BOTTLENECK — attempt breakthrough (requires stability 100)
```

- **Stability gain per cycle** `= 100 / (18 + 6·realm) × route.stability × pace.stability × (0.75 + daoHeart/200)` **[T]**
- **Unsettled Realm** (after a breakthrough, until settled): −40% cultivation, −15% attack and max vitality.
- **Foundation Flaws** (per realm, reset on breakthrough): each flaw −4% breakthrough chance, −5 Qi Purity cap, and
  worsens breakthrough quality. Forced advances are a deliberate trade: speed now, weakness later.

## 3. Qi Circulation Cycles

A pulse of qi travels a **route** of acupoints on a body map. One lap = one cycle.

| Route | Realm | Acupoints | Yield | Stability | Turbulence |
|---|---|---|---|---|---|
| Microcosmic Orbit (Small Heavenly Circuit) | Body Tempering | 8 | ×1.00 | ×1.00 | 1.0 |
| Twelve Primary Meridians | Qi Refining | 12 | ×1.35 | ×0.90 | 1.3 |
| Eight Extraordinary Vessels | Foundation | 16 | ×1.70 | ×0.85 | 1.6 |
| Macrocosmic Orbit (Grand Heavenly Circuit) | Core Formation | 24 | ×2.20 | ×0.80 | 2.0 |

**Acupoints must be opened.** A closed acupoint blocks the pulse: the partial lap yields
`openFraction × 0.5` and its qi hammers the blockage instead (opening progress). Opening cost grows per point and per
route **[T]**. Opened points persist.

**Cycle length** `= 4 s × √(points/8) / pace.speed`. **Qi per cycle** `= qiRate × baseLength × route.yield × resonance ×
openFactor`, so faster pace means more qi per second.

**Pace**

| Pace | Speed | Stability | Turbulence/cycle | Purity/cycle |
|---|---|---|---|---|
| Gentle | ×0.75 | ×1.3 | ×0.4 | +0.30 |
| Steady | ×1.00 | ×1.0 | ×1.0 | +0.10 |
| Forceful | ×1.50 | ×0.6 | ×3.0 | −0.40 |

**Turbulence** 0–100. It rises per cycle (`route.turbulence × pace`) and decays `0.35/s × (0.5 + daoHeart/100)`. At 100 it
triggers **Qi Deviation** (injury debuff, lose the current lap, turbulence resets to 40). Warning shown above 60.

**Active guidance: Resonance.** When the pulse reaches an acupoint, pressing **Guide** (button or Space) within the
timing window (±12% of the segment) resonates: +8% yield for this cycle (max +48%), −2 turbulence, +0.15 purity.
Pressing outside the window adds +3 turbulence. Offline and idle play run at base efficiency, never punished.

## 4. Qi Purity & breakthrough quality

- **Qi Purity** 0–100 (starts 50 each realm, capped at `100 − 5·flaws`). It changes per cycle with pace and resonance.
  Consuming a pill costs `toxicity × 0.15` purity (pill impurities).
- **Foundation grade** (entering Foundation) = `f(chance, luckyRoll, purity, flaws)`.
- **Golden Core grade** (entering Core Formation): score = `purity·0.5 + foundationScore + luckyRoll·15 − flaws·6`
  → 9th grade … 1st grade, **Flawless Core**. Grants cultivation % and max qi.
- **Nascent Soul strength** (entering Nascent Soul): from core grade, Dao Heart and purity → Frail / Stable / Radiant /
  Divine. Grants soul defense and max vitality.

## 5. Luck

- **Fortune** (innate) 1–100, rolled at creation (bell-curve around 50). Existing saves migrate to 50.
- **Daily Fortune** −15…+15, re-rolled each real-world day (almanac: Great Misfortune … Great Fortune).
- `effectiveLuck = fortune + dailyFortune + luck modifiers`.
- **Lucky rolls:** quality rolls take the best of `1 + ⌊(luck−50)/25⌋` draws above 50 luck, or the worst of
  `1 + ⌊(50−luck)/25⌋` draws below.
- Breakthrough chance `+ (luck−50) × 0.1%`; rare drop and rare gather chance `× (0.5 + luck/100)`; epiphany chance
  `× luck/50`; tribulation damage variance biased by luck.
- **Fortuitous encounters:** while meditating, fighting or gathering, `0.15%/min × luck/50` chance of a windfall (herbs,
  spirit stones, scrolls, a fragment of insight) logged in the chronicle.

## 6. Dao Comprehension

Eight Daos: Sword, Strength, Metal, Wood, Water, Fire, Earth, Lightning. Insight levels 0–9; insight needed for level
`n` is `120 × 3^(n−1)` **[T]**.

- **Contemplate** action (a new primary action) on a chosen Dao.
- **Passive insight** from related actions: sword kills → Sword; body kills → Strength; alchemy → Fire; herb
  gathering → Wood; mining → Earth & Metal; cycling → the manual's element.
- **Epiphany:** rare burst (×40 base insight), luck-scaled.
- **Bonuses per level:** Sword +2% attack · Strength +2% max vitality · Metal +1% crit · Wood +3% double gather ·
  Water +0.5 qi regen · Fire +2% preserve · Earth +2 physique · Lightning +4% tribulation resistance.
- **Gates:** Core Formation needs any Dao at 1; Nascent Soul needs any Dao at 3.

## 7. Tribulations

A breakthrough attempt first rolls success. Realms that demand a tribulation then run it before the realm is granted.

**Heavenly Lightning Tribulation** — Core Formation: 5 bolts. Nascent Soul: 9 bolts.
`bolt = power[r] × rootTribMult × (1 + 0.22·i) × luckVariance × (1 − resist)`, mitigated by 50% of physique and qi
shield DR. Between bolts the auto-heal pill is used and 3% vitality returns. Body path absorbs 15% of each bolt.
- **Resistance sources:** Lightning Dao, Thunder-Warding Pill (+25% for the tribulation), Thunderwood Charm, Lightning
  Warding Talismans (each absorbs one bolt's 40%, consumed).
- **Per bolt survived:** permanent +0.5% max vitality (Lightning Refinement).
- **Failure:** Grievous Injury (−60% cultivation, −30% attack, 2 h), lose 50% of the bar, stability 0, Dao Heart −5.
- **Preview:** 400-run Monte Carlo survival estimate before you commit.

**Heart Demon Tribulation** (Nascent Soul, after lightning):
`resolve = daoHeart·0.6 + purity·0.2 + luckyRoll·20` vs `demon = 35 + flaws·8 + deviationsThisLife·4 + roll·25`.
Failure: Heart Demon debuff (−25% cultivation until cleansed by Heart-Calming Pill), breakthrough lost.

## 8. Time

- **Calendar:** one in-game day = 4 real minutes **[T]**; 30 days/month; 12 months/year; year = 24 real hours. Offline
  time advances the calendar. Age follows the calendar.
- **Day/Night:** day 06:00–18:00. Yang manuals (Fire, Wood, Metal) +15% by day, −10% at night; Yin (Water) the reverse;
  Earth neutral. Frost Soul Orchid and Morning Dew Lotus gather better at night and dawn.
- **Seasons:** Spring (Wood herbs +20%), Summer (Fire +10% cultivation for Fire manuals, Flame Lily +20%),
  Autumn (Metal +10%, mining +10%), Winter (Water +10%, herb gathering −10%).
- **Daily reset** (local midnight): new Daily Fortune + 3 Daily Cultivation Tasks with claimable rewards.
- **Play time:** session, online, offline, and time spent per realm.

## 9. Accounts & cloud saves (Supabase)

- Email/password sign up, sign in, sign out, password reset.
- Table `saves(user_id, slot, data, save_version, realm, play_sec, updated_at)`, PK `(user_id, slot)`, RLS
  `auth.uid() = user_id`. `slot` reserves room for multiple characters/accounts later.
- Local cache per user; cloud push every 60 s when changed, on tab hide and before sign out.
- On sign in: newest save wins automatically when one side is clearly newer; otherwise a conflict dialog shows both
  (realm, play time, last saved) and the player chooses.
- The existing anonymous save on a device can be claimed on first sign in.
- The game keeps running offline with a cached session and syncs when back online.

## 10. Installable app (PWA)

- Web app manifest, icons (192/512/maskable/apple-touch), standalone display, offline shell via service worker.
- In-app **Install** button (`beforeinstallprompt`), iOS "Add to Home Screen" hint, update-available prompt.
- Supabase requests are network-only (never cached).

## 11. Content added

New regions: **Scorched Ember Wastes** (Foundation), **Frostpeak Range** (Foundation–Core), **Leviathan Coast**
(Core–Nascent). Herbs, ores and alchemy recipes up to level 80; pills: Core Condensing Pill, Thunder-Warding Pill,
Heart-Calming Pill, Purity Refining Pill, Meridian Opening Pill; Lightning Warding Talisman and Thunderwood Charm drops.

## 12. Save migration v1 → v2

Foundation stages 4 → 9 (Early→1, Mid→3, Late→6, Peak→9 with proportional qi). New fields default. Luck 50.
