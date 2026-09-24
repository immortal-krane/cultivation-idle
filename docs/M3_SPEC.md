# Milestone 3 — Combat Expansion

Numbers marked **[T]** are tunables.

## 1. Paths

A path is **awakened** once you comprehend any technique belonging to it. Sword and Body are known from the start. The
first techniques of the new paths come from early drops or, for Formation Combat, from the Formations skill.

| Path | Resource | Basic attacks | Signature |
|---|---|---|---|
| Sword | Sword Intent (10) | Physical, +1 intent | Finishers consume intent |
| Body | Blood Qi (100) | Physical, +5 blood qi | Gains blood qi when struck |
| **Soul** | Soul Energy (100), +5/s | **Soul** damage, +3 energy | Soul damage hits soul defense (half of physique). **Suppression** lowers enemy attack. Stuns. |
| **Five Elements Spellcraft** | Element Chain (5) | Qi damage in your manual's element | Every spell has an element. A spell whose element is **generated** by the previous one extends the chain (+25% damage per link). Otherwise the chain restarts. Cataclysm consumes the chain. |
| **Poison & Gu** | Venom on the enemy (20 stacks) | Qi damage, +1 venom stack | Venom deals `5% attack × stacks` per second, and half of it ignores defense. **Corrosion** strips defense. **Detonation** consumes all stacks. |
| **Formation Combat** | Array Charges (6), +1 per 4 s | Physical | Techniques spend charges **and array flags from storage**, laying damage-over-time arrays, binding (suppression + stun) and boss-slaying arrays. **Array Ambush:** each new enemy takes `100% attack × (1 + Formations level/50)` the moment it appears. |

The generating cycle is Wood → Fire → Earth → Metal → Water → Wood.

## 2. Technique mastery

Every cast counts toward a technique's mastery.

| Tier | Uses | Effect |
|---|---|---|
| Initial | 0 | — |
| Minor Success | 40 | +12% effect, −5% cooldown |
| Major Success | 150 | +24%, −10% |
| Perfection | 500 | +36%, −15% |
| Great Perfection | 1,500 | +48%, −20%, **half qi and resource cost** |

"Effect" covers damage, damage over time, venom stacks applied, healing, suppression and corrosion.

## 3. Enemy effects

- **Stun:** the enemy's attack timer pauses.
- **Suppression X% for N s:** the enemy's attack is reduced. The strongest suppression applies.
- **Corrosion X% for N s:** the enemy's defense is reduced.
- **Venom stacks:** damage over time.
- **Arrays:** damage over time as a fraction of your attack per second. Arrays stack.
- **Boss multiplier:** some techniques deal extra damage to bosses.

All enemy effects clear when a new enemy appears.

## 4. New regions

| Region | Band | Theme |
|---|---|---|
| Valley of Wailing Souls | Qi Refining – Foundation | Soul-damage ghosts; soul technique scrolls |
| Myriad Venom Jungle | Foundation – Core | Poison beasts and a venom sect; poison and spell scrolls |
| Battlefield of Fallen Gods | Core – Nascent Soul | Revenant armies and a god's corpse |

New materials: **Soul Essence** (Soul Nourishing Pill) and **Gu Venom** (Venom Essence Pill).

## 5. Dungeons

A dungeon is a fixed gauntlet of enemies that ends in a boss.

- **Entry:** pay spirit stones.
- **Between fights:** vitality carries over. Auto-heal and talismans work, and there is a 1 s gap between enemies.
- **Rewards:** enemies inside give path XP and insight but no loot. Clearing opens the **dungeon chest** (stones, a
  loot table, plus the boss's own drops) and a one-time **first-clear reward**.
- **Loop:** after a clear the dungeon restarts automatically while you can pay the entry.
- **Defeat or escape** ends the run.
- **Records:** clears and fastest time.

| Dungeon | Enemies | Entry | First clear |
|---|---|---|---|
| Wolf King's Den | 5 | 50 | Koi Scale Amulet |
| Blood Moon Outpost | 5 | 400 | Ancient Stele Rubbing |
| Tomb of the Ghost King | 6 | 600 | Dao Seed of Water |
| Salamander's Ember Tomb | 6 | 2,500 | Earth Fire Seed |
| Nest of the Venom Mother | 6 | 3,000 | Dao Seed of Wood |
| Tomb of the Fallen God | 6 | 60,000 | Heaven's Fortune Pendant |

## 6. Save migration v4 → v5

Adds new path XP, technique mastery, dungeon records, and combat effect state.
