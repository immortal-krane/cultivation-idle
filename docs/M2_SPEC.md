# Milestone 2 — Artisans

The crafting professions. Every artisan skill feeds cultivation, combat or another craft, and quality now matters.
Numbers marked **[T]** are tunables.

## 1. New skills

| Skill | Kind | Feeds |
|---|---|---|
| **Spirit Woodcutting** | Gathering | Talisman paper, array flags, weapon hafts |
| **Artifact Forging** | Artisan (quality) | Weapons, robes, treasures, furnaces, hammers, refining stones |
| **Talisman Crafting** | Artisan | Combat talismans, meditation talismans, tribulation wards |
| **Formations** | Artisan | Formation discs installed in your cave abode |
| **Spirit Farming** | Passive | Herbs and spirit rice, grown in real time (offline too) |
| **Spirit Cuisine** | Artisan | Food: healing without pill toxicity, plus meal buffs |

Alchemy and Forging are **quality crafts**.

## 2. Craft quality

Every quality craft rolls a score:

```
score = 30
      + comprehension × 0.3
      + min(15, (skill level − recipe level) × 0.5)
      + tool quality (furnace for Alchemy, hammer for Forging)
      + flame quality
      + fire mode (Gentle +12 · Steady 0 · Fierce −12)
      + craft quality bonuses
      + (luckyRoll − 0.5) × 30
```

| Score | < 40 | 40–64 | 65–84 | 85+ |
|---|---|---|---|---|
| Pills | Low-Grade ×0.8, toxicity ×1.3 | Mid-Grade ×1.0 | High-Grade ×1.25, toxicity ×0.8 | Peak-Grade ×1.5, toxicity ×0.6 |
| Equipment | Common ×1.0 | Fine ×1.15 | Superior ×1.3 | Flawless ×1.5 |

- Every effect of a pill scales with its grade: healing, buffs, breakthrough and breach bonuses, purity, stability.
- Equipment grade scales its modifiers.
- **Fire mode:** Gentle takes ×1.35 time. Fierce takes ×0.7 time with a 15% chance of ruining the batch into **Pill Dregs**
  (still worth half XP; dregs fertilize farm plots).
- **Tools:** Bronze/Jade/Purple-Gold/Star-Iron Furnaces (+8/+15/+24/+32) and Iron/Jade/Scorch-Iron/Star Hammers
  (+8/+15/+24/+32) are forged.
- **Flames** are collected from the world: Earth Fire Seed (+10), Salamander Flame (+18), Cold Soul Flame (+22), Nine Nether
  Flame (+32). One flame serves both crafts.
- Monster drops and rewards remain Mid-Grade or Common.

## 3. Refinement runes

Each equipment slot (weapon, robe, treasure) can be refined **+1 to +9**, adding **+8% per level** to whatever item is
equipped there.

- **Cost:** `level+1` Refining Stones and `25 × (level+1)²` spirit stones.
- **Chance:** +1 95% · +2 90% · +3 80% · +4 70% · +5 55% · +6 40% · +7 30% · +8 20% · +9 12%, plus forging level/4 % and
  luck.
- **Failure** at +5 or higher drops the slot one level.

## 4. Talismans

- **Talisman belt:** 3 slots, used automatically in combat.
  - *Attack* talismans (Fireball, Thunder, Flame Dragon) fire whenever off cooldown for a multiple of your attack.
  - *Golden Shield* triggers below 60% vitality.
  - *Escape* talisman saves you from a lethal blow: you flee at 25% vitality with no defeat.
- **Qi Gathering Talisman:** use it for +15% cultivation for 15 minutes.
- **Lightning Warding Talismans** are now craftable.

## 5. Formations (Cave Abode)

- Formation discs are installed into **cave abode slots**: 1 slot at Formations level 1, 2 at 20, 3 at 40, 4 at 60.
- Each active formation burns **spirit stones per hour** of upkeep. If you can't pay, all formations go dark until you can.
- Removing a disc returns it.

| Formation | Level | Effect | Upkeep/h |
|---|---|---|---|
| Lesser Spirit Gathering Array | 3 | +6% cultivation | 20 |
| Herb Nurturing Array | 10 | +25% farm growth | 40 |
| Base Stabilizing Array | 15 | +10% stability, +15% turbulence decay | 60 |
| Mind Clearing Array | 25 | +12% Dao insight | 250 |
| Spirit Gathering Array | 30 | +12% cultivation | 200 |
| Five Elements Killing Array | 35 | +10% attack, +3% crit | 400 |
| Tribulation Warding Array | 45 | +15% tribulation resistance | 1,200 |
| Greater Spirit Gathering Array | 48 | +20% cultivation | 1,500 |
| Heaven's Favour Array | 60 | +8 luck, +20% opportunity chance | 8,000 |

## 6. Spirit Farming

- **Plots:** 2 at level 1, then 3/4/5/6 at levels 10/25/45/65.
- **Planting:** plant one herb as a seed. It grows in real time and harvests 3–6 (higher crops yield fewer).
- **Fertilizer:** Pill Dregs give +50% yield.
- **Auto mode:** harvests and replants when seeds are in storage, so farms keep going offline.
- **Crops:** Spirit Rice (farm-only) through Soul-Calming Orchid, 5 to 180 minutes, gated by level and realm. Jade
  Ginseng can yield a Hundred-Year Ginseng.

## 7. Spirit Cuisine

- **Food** heals with **no toxicity**. It can be used as the auto-heal item and during tribulations.
- **Meal buff:** one at a time. A new meal replaces the old one.
- **Beast Meat** now drops from beasts.

## 8. Save migration v3 → v4

New skills, crafting setup, refinement, talisman belt, formations and farm plots all default in.
