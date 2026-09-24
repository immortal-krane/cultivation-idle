# Milestone 5 — Secret Realms & World Events

Numbers marked **[T]** are tunables.

## 1. Secret Realms

Pocket worlds that tear open on a **real-time schedule**. Each realm has a **cultivation cap**: the space cannot hold
anyone stronger.

| Realm | Allowed realms | Opens every | Open for | Floors | Guardian |
|---|---|---|---|---|---|
| Withered Bone Realm | Body Tempering – Qi Refining | 6 h | 90 min | 9 | Moonshadow Wolf King |
| Crimson Flame Grotto | Qi Refining – Foundation | 8 h | 90 min | 12 | Blazing Salamander King |
| Frozen Sky Palace | Foundation – Core Formation | 12 h | 2 h | 15 | Frostpeak Wyrm |
| Ancient Immortal's Cave | Core Formation – Nascent Soul | 24 h | 3 h | 18 | Fallen Divine General |

- **Entry:** once per opening, with at least 50% vitality. You keep your own vitality for the whole run; it does not
  regenerate inside.
- **Supplies:** your auto-heal item (pill or food) can be used at most **5 times** per run, automatically between
  floors when below 50% vitality.
- **Floors:** each floor is an encounter with choices.

| Floor | Choices |
|---|---|
| **Beast Lair** | *Fight* (to the death; the monster scales +8% per floor) or *Sneak past* (luck check; failure forces the fight) |
| **Herb Garden** | *Gather* (luck check; failure costs 15% vitality) |
| **Treasure Chamber** | *Search* (harder luck check each floor; failure springs a trap for 25% vitality) or leave it |
| **Spirit Spring** | *Rest:* heal 40% vitality, +3 purity |
| **Rival** | A rival is also inside. *Duel* for their haul or *avoid* |
| **Inheritance Stele** | Floor 4 or deeper, at most once per run. Take the **inheritance trial** |
| **Guardian** | Final floor. Defeat it for the guardian's treasure and a full exit |

- **Loot** goes into your **bag**. Every **third floor is a safe point** where the bag is secured.
- **After each floor:** *push deeper* or *leave* with everything.
- **Defeat ejects you:** the unsecured bag is lost, secured loot is kept, and you suffer Expulsion Wounds.
- **Closing:** if the realm closes while you are inside, it spits you out with your whole bag.
- **Fights** are simulated with the combat formulas from your current vitality. Beasts gain +8% vitality and attack per
  floor; the guardian is a fixed ×1.5. Scaling never raises accuracy or evasion.
  - **Death** ejects you.
  - **Timeout** (180 s without a kill) means you withdraw: no loot, but no ejection.

  *(Playtesting found a double-scaled guardian, agility scaling and "timeout = death" made a 7×-strength cultivator
  lose the final floor.)*

## 2. Inheritance Trials

One of three trials, chosen at random.

| Trial | Test | Reward |
|---|---|---|
| **Trial of the Heart** | `Dao Heart + luckyRoll × 30 ≥ 75` | A legendary manual or physique method |
| **Trial of the Path** | Active path level ≥ `10 + 10 × realm` **and** defeat a guardian echo of yourself (×1.1 stats) | A legendary manual or physique method |
| **Trial of Talent** | `luckyRoll × talent ≥ 0.85` | **Awaken an innate physique** if you have none; otherwise a legendary manual |

**Heaven-grade manuals** are the new top tier, found only in inheritances and guardian treasures:

| Manual | Element | Cultivation | Bonuses |
|---|---|---|---|
| Primordial Chaos Scripture | — | ×2.0 | +10% cultivation, +5 luck |
| Sword Sovereign Canon | Metal | ×1.9 | +30% sword intent gain, +10% attack |
| Vermilion Bird Sutra | Fire | ×1.9 | +10% tribulation resistance, +10% max vitality |
| Black Tortoise Classic | Water | ×1.9 | +40 physique, +20% stability gain |
| Azure Dragon Art | Wood | ×1.9 | +8 vitality/s, +8% cultivation |
| Qilin Earth Mandate | Earth | ×1.9 | +15% max vitality, +15 heart demon resistance |

**Heaven-Defying Spirit Fruit:** a secret-realm treasure that permanently raises the purity of every spirit root by 8.

## 3. World Bosses

A colossal beast suited to your realm appears for everyone to fight.

- **Assaults:** **3 per real day**. Each assault is a 60 s fight that ends early if you fall. Damage comes off the
  boss's shared vitality pool, and the vitality you lose is real.
- **Other cultivators** wear the boss down by 3% of its vitality per hour.
- **When it falls:** claim rewards by your damage share.
  - Bronze (≥ 1%): stones.
  - Silver (≥ 6%): plus the silver table.
  - Gold (≥ 15%): plus the gold table.
- **Respawn:** a new boss appears 12 h after the reward is claimed.

| Boss | Realm |
|---|---|
| Ancient Earth Dragon-Turtle | Qi Refining |
| Nine-Headed Flame Serpent | Foundation |
| Frost Phoenix Wraith | Core Formation |
| Heaven-Devouring Kun | Nascent Soul |

## 4. Sect Wars

- **Matchup:** each week your sect is at war with a rival sect. Righteous sects fight Blood Moon Palace; the others
  rotate.
- **Battles:** **5 per real day**, as sparring duels against enemy disciples near your level. The fifth is against the
  enemy sect's champion (its rival, if it has one).
- **Victory:** merit, contribution and spirit stones. Champion wins count double. Karma shifts: +1 for righteous sect
  members fighting the demonic, −1 for demonic members fighting the righteous.
- **Defeat:** 20% vitality lost and a little merit.
- **War chest:** at the week's end, weekly merit ≥ 100 earns spirit stones plus a treasury item at or below your rank.

## 5. Save migration v6 → v7

Adds secret realm, world boss and sect war state.
