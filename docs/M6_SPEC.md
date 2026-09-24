# Milestone 6 — Cave Abode & Companions

Numbers marked **[T]** are tunables.

## 1. Cave Abode

### 1.1 Location

Your abode's location sets its **qi density**, which multiplies your cultivation speed. Relocating costs spirit
stones and needs a realm. A better location also raises how far rooms can be upgraded.

| Location | Realm | Cost | Qi density | Room level cap |
|---|---|---|---|---|
| Mountain Hollow | — | free | ×1.00 | 2 |
| Spirit Spring Valley | Qi Refining | 5,000 | ×1.15 | 3 |
| Cloud-Piercing Peak | Foundation | 60,000 | ×1.30 | 4 |
| Dragon Vein Summit | Core Formation | 800,000 | ×1.50 | 5 |
| Void-Touched Grotto | Nascent Soul | 12,000,000 | ×1.75 | 5 |

The Spirit Vein's cap is double the room level cap.

### 1.2 Rooms

Each level costs spirit stones (growing geometrically) and materials (growing with level).

| Room | Max | Per level |
|---|---|---|
| Spirit Vein | 10 | +3% cultivation |
| Meditation Chamber | 5 | +4% stability gain, +5% turbulence decay |
| Alchemy Room | 5 | +1.5 craft quality, +1% skill XP |
| Forge | 5 | +2% preserve materials |
| Herb Garden | 5 | +10% farm growth |
| Scripture Hall | 5 | +3% Dao insight |
| Beast Pen | 5 | +1 incubator per level; companion slots 1/2/3 at levels 1/3/5 |
| Puppet Workshop | 5 | Worker puppet slots 1/2/3 at levels 1/3/5; combat puppet slot at level 2; +15% worker speed at level 4 |
| Formation Core | 3 | +1 cave abode formation slot per level (beyond those from Formations skill) |

Materials come from a shared tier table (spirit wood and copper at level 1, up to golden essence ore and fourth-tier
beast cores at level 10), scaled per room. Spirit stones cost `base × growth^(level − 1)`.

## 2. Beast Taming (new skill, passive)

- **Eggs:** drop from beasts, secret realms and world bosses. Place one in a **Beast Pen** incubator (needs Beast Pen
  level 1) and it hatches after a real-time delay, including offline. Each species has a Beast Taming level
  requirement.
- **Levels:** beasts level from 1 to 50, capped by your Beast Taming level. XP to reach level L is `40 × L²`.
- **Feeding:** Beast Taming recipes make feed:

  | Feed | Level | Beast XP |
  |---|---|---|
  | Beast Feed | 1 | 30 |
  | Spirit Beast Feed | 20 | 160 |
  | Blood Marrow Feed | 40 | 900 |

  Food gives heal/10 XP. Beast cores give 60 / 250 / 1,000 / 4,000 XP by tier. Food is fed one at a time and refused
  once the beast reaches your Beast Taming level, so nothing is wasted. Feeding grants Beast Taming XP equal to half the
  beast XP.
- **Your first hatched beast** joins as a companion automatically.
- **Companions** (1 slot, 2 at Beast Pen level 3) grant their species' bonuses × level. Companions with combat power
  also **fight beside you**: an extra strike every 2.5 s for `attack × power × (0.5 + level/50)`. Active companions gain
  XP from kills.
- **Beast Taming XP** comes from hatching, feeding and companion kills.
- **Growth stages:** Hatchling (1), Juvenile (10), Mature (25), Sovereign (40).

| Species | Taming Lv | Hatch | Egg source | Per level | Combat |
|---|---|---|---|---|---|
| Jade Moon Rabbit | 1 | 10 min | Spirit Rabbit (2%) | +0.3% double gather, +1% farm growth | 0.1 |
| Nine-Tailed Cloud Fox | 8 | 30 min | Grey Foothill Wolf (1.2%) | +0.15 luck, +0.3% loot | 0.25 |
| Iron-Shell Tortoise | 15 | 60 min | Iron-back Boar (1.2%) | +1.5 physique, +0.4% max vitality | 0.15 |
| Frost Soul Serpent | 24 | 90 min | Blackwind Python (1%) | +1 soul defense, +0.05 qi regen | 0.35 |
| Gold-Thread Gu | 28 | 100 min | Gold-Thread Gu Centipede (1%) | +0.05% lifesteal, +0.2% attack | 0.4 |
| Thunder Roc Chick | 30 | 120 min | Thunder Roc (0.8%) | +0.12% crit, +0.3% attack | 0.5 |
| Ember Salamander | 36 | 150 min | Blazing Salamander King (4%) | +0.25% attack, +0.1 craft quality | 0.45 |
| Qilin Cub | 50 | 6 h | Frozen Sky / Immortal Cave guardians; Frost Phoenix / Kun gold shares | +0.3% cultivation, +0.1 luck | 0.6 |

Egg drop chances are further raised by loot bonuses and luck.

## 3. Puppetry (new skill, artisan)

Crafted puppets are installed in the Puppet Workshop.

- **Worker puppets** repeat a gathering action you know (herbs, mining, woodcutting, divination) **on their own**, at a
  fraction of the normal speed, even while you do something else. Their yield goes to storage, and your skill gains 25%
  of the normal XP.
- **Combat puppets** grant bonuses and strike beside you, like companions.

**Parts:**

| Part | Level |
|---|---|
| Puppet Joints | 1 |
| Spirit Thread | 4 |
| Puppet Jade Core | 24 |

| Puppet | Level | Kind | Effect |
|---|---|---|---|
| Wooden Gatherer | 6 | Worker | 50% speed · Herb Gathering, Woodcutting |
| Iron Miner | 12 | Worker | 50% speed · Mining |
| Bronze Guardian | 18 | Combat | +20 physique, +5% vitality · power 0.2 |
| Spirit Jade Worker | 30 | Worker | 75% speed · all gathering |
| Blade Puppet | 40 | Combat | +5% attack · power 0.5 |
| Star Iron Worker | 58 | Worker | 100% speed · all gathering |
| Heavenly General | 64 | Combat | +10% attack, +60 physique · power 0.9 |

## 4. Divination (new skill, gathering)

- **Reading the stars** (a gathering action) yields **Fate Threads**, with a rare **Star Fragment**.

| Constellation | Level | Threads | Star Fragment chance |
|---|---|---|---|
| Azure Dragon | 1 | 1 | — |
| Vermilion Bird | 20 | 2 | 1% |
| White Tiger | 40 | 3 | 2% |
| Black Tortoise | 60 | 5 | 4% |

- **Night and season:** reading the stars at night gives +25% chance of doubled yield, and each constellation gets +15%
  in its own season.
- **Star Mansions:** 16 mansions, 4 per constellation, unlocked by Divination level:

  | Constellation | Mansion unlock levels |
  |---|---|
  | Azure Dragon | 1, 5, 10, 15 |
  | Vermilion Bird | 20, 25, 30, 35 |
  | White Tiger | 40, 45, 50, 55 |
  | Black Tortoise | 60, 64, 68, 72 |

  Each can be **attuned** to rank 5 for a permanent bonus per rank. A rank costs `20 × 3^rank × (1 + constellation
  index)` Fate Threads. Ranks 4 and 5 also cost 1 and 3 Star Fragments.
- **Reroll Fate:** once per day, spend `25 × (1 + realm)` Fate Threads for a fresh luck-biased roll of the day's
  fortune. It can come out worse.

## 5. Allies in combat

- Active companions and the combat puppet strike on a shared 2.5 s timer.
- Each strike deals `attack × power × (1 − enemy damage reduction)` and never misses.

## 6. Save migration v7 → v8

- Adds abode, beasts, puppets and divination state, plus the three new skills.
- Formation slots grow from 4 to 7.
- Fixed-size slot arrays (formation slots, incubators, companions, workers, talisman belt) are topped up on every load,
  not only during migration, because `mergeDefaults` keeps saved arrays as they are.
