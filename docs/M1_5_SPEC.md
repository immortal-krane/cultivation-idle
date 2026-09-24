# Milestone 1.5 — Meridians, Opportunities & Physiques

Numbers marked **[T]** are tunables.

---

## 1. Acupoints: Minor and Major

### 1.1 Minor acupoints (the meridian points)

The 23 acupoints on the circulation routes are **minor acupoints**. Qihai (the lower dantian) starts open.

- Opened by circulating qi into the seal, as before, but **harder**. Cost is `0.6 × first-level requirement of the realm that
  introduces the point`, and it rises **+10% for every minor acupoint already opened** **[T]**.
- **Every minor acupoint gives a small permanent benefit**, by body region:

| Region | Points | Benefit each |
|---|---|---|
| Head | Baihui, Yintang | +2% Dao insight |
| Spine & gates | Huiyin, Mingmen, Jiaji, Dazhui | +2% stability gain |
| Chest & belly | Tiantu, Tanzhong, Zhongwan, Daimai ×2 | +1% cultivation speed |
| Arms | Jianjing ×2, Quchi ×2, Laogong ×2 | +1% attack |
| Legs | Huantiao ×2, Zusanli ×2, Yongquan ×2 | +1.5% max vitality |

### 1.2 Major acupoints (the Eight Heavenly Gates)

Eight great acupoints drawn as gold rings on the body map. **Most cultivators never open one. Geniuses open several.**

| Gate | Realm | Requires (minor / major) | Benefit |
|---|---|---|---|
| Weilu Pass | Qi Refining | Huiyin, Mingmen | +15% stability gain, +10% turbulence decay |
| Shenque Gate | Qi Refining | Zhongwan, Daimai ×2 | +12% cultivation speed |
| Jiang Palace (middle dantian) | Foundation | Tanzhong, Tiantu | +10% max vitality, +150 max qi |
| Yuzhen Pass | Foundation | Dazhui, Jiaji | +30% turbulence decay, +5 purity cap |
| Heavenly Palm Gates | Foundation | Laogong ×2, Quchi ×2 | +12% attack, +6% attack speed |
| Rooted Spring Gates | Foundation | Yongquan ×2, Zusanli ×2, Huantiao ×2 | +12% max vitality, +15 physique |
| Niwan Palace (upper dantian) | Core Formation | Baihui, Yintang + Yuzhen Pass | +25% Dao insight, +15 heart demon resistance |
| Primordial Dantian Gate | Nascent Soul | All seven other gates | +30% cultivation, +5% breakthrough chance, +10 luck |

**Opening a gate: Acupoint Assault**
1. Choose a gate whose requirements are met. While meditating, **35% of every lap's qi** is diverted into *pressure*
   against it, so cultivation is slower.
2. Pressure needed = `gate.costMult × first-level requirement of the gate's realm` (×12 for the first gates, ×40 for the
   Primordial Gate) **[T]**.
3. At full pressure, attempt the **breach**:

```
talent  = rootMultiplier / 1.2 × (innate physique ? 1.25 : 1)
chance  = gate.baseChance × talent × (0.5 + purity/100)
        + (luck − 50) × 0.2%  + acupointChance% + Meridian Breaking Pill (+10%)
clamped to [1%, 60%]
```

With a base of 12% and average luck, a Heavenly Root at 100 purity has roughly a 45% chance, a Human Root at 50 purity about 9%, and a Pseudo Root about 4%. Each attempt needs the full pressure again.

- **Failure:** lose 60% of pressure, suffer a Meridian Injury, +40 turbulence.
- **Success:** the gate opens permanently and its benefit applies immediately.

## 2. Opportunities (机缘)

Fortune favours the diligent. While meditating, contemplating, gathering or fighting there is a chance of an
**Opportunity**:

`chance per minute = 1.2% × (luck / 50) × (1 + opportunityChance%)` **[T]**

- Opportunities wait in an **inbox** (max 5) and expire 24 real hours after appearing. Offline play can find them too.
- Each one is a short scene with **2–3 choices**. Choices may cost something (spirit stones, vitality, items) and may be
  **checks** (luck, Dao Heart, realm, Dao level, active path) with a success and a failure result.
- Each opportunity has a **source** (meditation / exploration / combat), a minimum realm, and a rarity weight.
- Rewards include **physique forging techniques** (the only source), Dao catalysts, Meridian Breaking Pills, manuals and
  technique scrolls, insight, purity, stability, spirit stones and rare materials. Failures bring injuries, lost
  vitality and qi deviation.

Launch content has 14 opportunities, including: Ruined Cave Abode, Dying Senior's Inheritance, Spirit Spring,
Beast-Guarded Herb, Lightning-Struck Tree, Wandering Alchemist, Illusion of the Heart, Sword Tomb, Beast Blood Pool,
Night of Falling Stars, Sealed Meridian Map, Ancient Dao Stele, Jade Marrow Vein, and a Thunder Pool.

## 3. Dao bottlenecks

Each Dao level is now a wall that must be broken.

- Insight fills the current level's bar and then **stops**. The Dao sits at a *bottleneck* until broken through.
- **Comprehension attempt:** `chance = base[level] + (luck−50)×0.2% + (daoHeart−50)×0.2% + catalysts`, clamped to 1–95%.

| Into level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| Base chance | 90% | 70% | 50% | 35% | 25% | 18% | 12% | 8% | 5% |
| Needs a push | | | ✔ | | | ✔ | | | ✔ |

- **Smooth** levels can be attempted as they are. **Dao Barrier** levels (3, 6, 9) *require at least one catalyst*.
- **Catalysts (the push):** Dao Enlightenment Tea (+15%, any Dao, Alchemy), Ancient Stele Rubbing (+30%, any Dao,
  opportunities), and element or path Dao Seeds (+40% for their Dao, opportunities and bosses).
- **Epiphany:** a random epiphany, or an opportunity, grants *Epiphany* on a Dao, which guarantees its next breakthrough.
- **Failure:** lose 25% of the level's insight and gain **Dao Confusion** (no contemplation or breakthrough on that Dao for
  10 minutes).

## 4. Physiques

### 4.1 Innate physiques

- Innate physiques are rolled at birth (10%). They are **always at full power** and unique.
- They also count as **genius talent**: ×1.25 on every major acupoint breach.

### 4.2 Acquired physiques

Acquired physiques are forged through years of torment. **Forging techniques come only from Opportunities.**

- You may bear **one acquired physique** (plus any innate one). Beginning a different forging abandons the old
  physique.
- **Three stages:** Initial Tempering (30% of the bonuses) → Minor Completion (60%) → Great Completion (100%).
- **Tempering** is a primary action. Each session (20 s **[T]**) consumes the physique's materials, drains 6% max vitality
  and adds progress. Progress per session scales with realm and Body path level. It stops if vitality falls below 30% or
  materials run out.
- At full progress a **Tempering Trial** decides the stage: `chance = [60%, 40%, 25%][stage] + (luck−50)×0.2% +
  (daoHeart−50)×0.2%`. Failure costs 50% of progress and gives **Tempering Backlash** (−25% max vitality, −20% attack,
  30 min).
- Each stage has a minimum realm.

| Acquired physique | Stages' realms | Materials per session | Full bonus |
|---|---|---|---|
| Iron Bone Body | QR / QR / FE | Iron-back Boar Tusk, Cold Iron Ore, Body Tempering Pill | +40 physique, +20% max vitality |
| Jade Meridian Body | QR / FE / FE | Spirit Jade, Frost Soul Orchid | +25% stability gain, +40% turbulence decay, +8% gate breach |
| Sword Marrow Body | FE / FE / CF | Black Meteoric Iron, Scorch Iron, Green Serpent Gall | +80% sword intent gain, +8% crit, +10% attack |
| Thunder-Tempered Body | FE / CF / CF | Thunder Crystal, Thunderwood Bark | +25% tribulation resistance, +15% max vitality |
| Golden Blood Body | CF / CF / NS | Dragon Blood Grass, Third-Tier Beast Core, Golden Essence Ore | +35% max vitality, +80% blood qi gain, +10 vitality/s |

## 5. Save migration v2 → v3

- Dao insight changes from a cumulative total to *level + progress in level*. Earned levels are kept.
- Adds major gates, opportunity inbox, acquired physique and new modifier keys.
