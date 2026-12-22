# Combat Dao simulation

Generated 2026-12-10 06:58 UTC by `npx vitest run scripts/combat-dao-sim.test.ts --mode daosim` (rewritten from the saved run).
It reads the game as it stands; it changes nothing. Recommendations below are suggestions for the owner, not changes.

## How it was measured

- **Real combat engine**, 30 fixed seeds per row (101–130), steps of 0.1 s.
- **The cultivator**: the balance bot's (`gearUp` in `src/engine/balance/sim.ts`): best common gear for the realm, path at 60% of the realm's skill cap with its arts belted, healing pills at 50% health. No Dao at all in the baseline.
- **Each Dao** at the highest level its realm allows (Dao Seed, Intent, Domain or Unity, by its category), alone in a combat slot, on the path where it does its work (the sword for the rest). Its Unity effect counts wherever Unity is reached.
- **Hunt**: 3 minutes of steady hunting of the realm's middle beast (one foe after another). **DPS** is foe health taken per second of fighting; **taken** is damage taken per second.
- **Lord**: one fight with the gentlest lord of the realm (a dungeon boss, Terrors left out), up to 4 minutes: how often you come out alive (won, or the time ran out), win rate, its health taken, and the median time to kill over the wins. Healing and saving Daos show here.
- **Worth** = (DPS ÷ baseline DPS) × (baseline damage taken ÷ damage taken) − 1: how much faster you kill times how much less you take. One number to rank by; the columns beside it say where it comes from.
- **Passive** = the same Dao at the same level but left out of the slot, on the same seeds: what its levels give (its per-level bonuses) without the ability. **Ability** = Worth − Passive, what the slot itself is worth. A row marked **no effect seen** hunted exactly as the unslotted run: the ability did not change kill speed or damage taken at all (it waits on something these fights did not bring, or it only heals, which shows in the lord survival column).
- **Unity adds** = Ability at Unity − Ability at Dao Domain (each against its own unslotted run, same seeds): what the Unity effect itself brings, apart from the ability's numbers. (Reaching Unity also lifts every stat a good deal through the Dao's own levels; that is in Passive, not here.)
- Run to run, a single row moves by a few points (more at Early, where fights are short). Read differences under about 5 points as noise.
- **Dao of Cooking** is measured as it is in `src/` when this runs: **its Unity makes a meal heal ×3** (`FEAST_HEAL_MULT` in `src/engine/systems/inventory.ts`). It eats the strongest dish that heals at most a quarter of the realm's health, in place of the pill, with and without the Dao.
- Rows marked "—" for the lord had no win in the time.

## Early: Core Formation (realm 3)

Hunted: **Tide Serpent** (stage 2, 30.0k health). Lord: **Myriad Venom Mother** (32.0k health).

Baselines (no Dao), by path:

| Path | DPS | Kills/min | Taken/s | Pills/hunt | Hunts survived | Lord survived | Lord won | Lord health taken | Lord time |
|---|---|---|---|---|---|---|---|---|---|
| Jian Cultivation | 452 | 0.68 | 36 | 0.0 | 100% | 100% | 100% | 100% | 80 s |
| Dao Cultivation | 499 | 0.80 | 31 | 0.0 | 100% | 100% | 100% | 100% | 67 s |
| Qiang Cultivation | 537 | 0.96 | 33 | 0.0 | 100% | 100% | 100% | 100% | 57 s |
| Gong Cultivation | 644 | 1.02 | 35 | 0.0 | 100% | 100% | 100% | 100% | 49 s |
| Bian Cultivation | 375 | 0.67 | 30 | 0.0 | 100% | 100% | 100% | 100% | 91 s |
| Shan Cultivation | 352 | 0.59 | 28 | 0.0 | 100% | 100% | 100% | 100% | 101 s |
| Gun Cultivation | 324 | 0.42 | 26 | 0.0 | 100% | 100% | 100% | 100% | 106 s |
| Quan Cultivation | 416 | 0.67 | 32 | 0.0 | 100% | 100% | 100% | 100% | 82 s |
| Kuilei Cultivation | 627 | 1.01 | 19 | 0.0 | 100% | 100% | 100% | 100% | 52 s |
| Poison & Gu Arts | 656 | 1.05 | 35 | 0.0 | 100% | 100% | 100% | 100% | 49 s |
| Soul Cultivation | 449 | 0.67 | 33 | 0.0 | 100% | 100% | 100% | 100% | 75 s |
| Hua Cultivation | 546 | 0.99 | 27 | 0.0 | 100% | 100% | 100% | 100% | 61 s |

| Dao | Level | Path | Worth | Ability | Passive | Unity adds | DPS | Kills/min | Taken | Hunts survived | Lord survived (base) | Lord won (base) | Lord health taken (base) | Lord time (base) | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Dao of Earth | Dao Seed | Jian Cultivation | **+20%** | +11% | +9% |  | +0% | +0% | -17% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 80 s (80 s) |  |
| Dao of the Fan (no effect seen) | Dao Seed | Shan Cultivation | **+15%** | +0% | +15% |  | +0% | +8% | -13% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 100 s (101 s) |  |
| Dao of Painting | Dao Seed | Hua Cultivation | **+12%** | +12% | +0% |  | +14% | +2% | +2% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 54 s (61 s) | The farmed beast given as the one painted. |
| Dao of the Saber | Dao Seed | Dao Cultivation | **+11%** | +6% | +5% |  | +11% | +24% | 0% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 64 s (67 s) |  |
| Dao of the Soul | Dao Seed | Soul Cultivation | **+11%** | +11% | +0% |  | +15% | +33% | +3% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 65 s (75 s) |  |
| Dao of Fire | Dao Seed | Jian Cultivation | **+11%** | +11% | +0% |  | +10% | +16% | -1% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 71 s (80 s) |  |
| Dao of Lightning | Dao Seed | Jian Cultivation | **+9%** | +9% | +0% |  | +9% | +15% | 0% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 70 s (80 s) |  |
| Dao of Mist | Dao Seed | Jian Cultivation | **+8%** | +1% | +7% |  | -1% | +2% | -8% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 73 s (80 s) |  |
| Dao of the Sword | Dao Seed | Jian Cultivation | **+7%** | 0% | +8% |  | +7% | +13% | 0% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 73 s (80 s) |  |
| Dao of the Spear | Dao Seed | Qiang Cultivation | **+6%** | +1% | +5% |  | +5% | +3% | -1% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 55 s (57 s) |  |
| Dao of the Shield | Dao Seed | Kuilei Cultivation | **+5%** | +5% | +0% |  | +0% | +0% | -5% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 52 s (52 s) | On the puppeteer, with its combat puppets. |
| Dao of Ice | Dao Seed | Jian Cultivation | **+4%** | +4% | +0% |  | +0% | -2% | -4% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 78 s (80 s) |  |
| Dao of the Whip | Dao Seed | Bian Cultivation | **+4%** | +4% | +0% |  | +5% | +0% | +1% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 88 s (91 s) |  |
| Dao of Metal | Dao Seed | Jian Cultivation | **+4%** | +0% | +4% |  | +4% | +8% | +0% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 75 s (80 s) |  |
| Dao of the Staff | Dao Seed | Gun Cultivation | **+4%** | +4% | +0% |  | +4% | +26% | 0% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 105 s (106 s) |  |
| Dao of Music | Dao Seed | Kuilei Cultivation | **+4%** | +4% | +0% |  | +2% | -1% | -1% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 49 s (52 s) | On the puppeteer, with its combat puppets. |
| Dao of Darkness | Dao Seed | Jian Cultivation | **+3%** | +3% | +0% |  | +1% | +2% | -2% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 80 s (80 s) |  |
| Dao of the Palm | Dao Seed | Jian Cultivation | **+2%** | +2% | +0% |  | +3% | +2% | +1% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 75 s (80 s) |  |
| Dao of Water (no effect seen) | Dao Seed | Jian Cultivation | **+0%** | +0% | +0% |  | +0% | +0% | +0% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 80 s (80 s) |  |
| Dao of Crystal (no effect seen) | Dao Seed | Jian Cultivation | **+0%** | +0% | +0% |  | +0% | +0% | +0% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 80 s (80 s) |  |
| Dao of Blood (no effect seen) | Dao Seed | Dao Cultivation | **+0%** | +0% | +0% |  | +0% | +0% | +0% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 67 s (67 s) |  |
| Dao of Cooking (no effect seen) | Dao Seed | Jian Cultivation | **+0%** | +0% | +0% |  | +0% | +0% | +0% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 80 s (80 s) | Heals with a dish of the realm (not the pill), with and without the Dao. |
| Dao of Poison | Dao Seed | Poison & Gu Arts | **-2%** | -2% | +0% |  | +0% | +1% | +3% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 49 s (49 s) |  |
| Dao of the Bow | Dao Seed | Gong Cultivation | **-3%** | +2% | -4% |  | +2% | +3% | +5% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 49 s (49 s) |  |
| Dao of the Fist | Dao Seed | Quan Cultivation | **-47%** | -50% | +3% |  | -43% | -50% | +7% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 166 s (82 s) | Fought bare-handed (it asks for no weapon); the baseline holds the best fist weapon. Bare-handed with no Dao: -57%; so the Dao itself adds +23% over fighting bare. |

## Mid: Void Refinement (realm 6)

Hunted: **Severing Wraith** (stage 3, 882.0k health). Lord: **Heaven-Torn Colossus** (5.1M health).

Baselines (no Dao), by path:

| Path | DPS | Kills/min | Taken/s | Pills/hunt | Hunts survived | Lord survived | Lord won | Lord health taken | Lord time |
|---|---|---|---|---|---|---|---|---|---|
| Jian Cultivation | 25.7k | 1.57 | 2.9k | 0.0 | 100% | 100% | 100% | 100% | 190 s |
| Dao Cultivation | 24.6k | 1.39 | 2.7k | 0.0 | 100% | 100% | 100% | 100% | 209 s |
| Qiang Cultivation | 23.6k | 1.35 | 3.0k | 0.0 | 100% | 100% | 17% | 97% | 240 s |
| Gong Cultivation | 30.2k | 1.78 | 2.8k | 0.0 | 100% | 100% | 100% | 100% | 195 s |
| Bian Cultivation | 21.9k | 1.33 | 2.4k | 0.0 | 100% | 100% | 0% | 96% | — |
| Shan Cultivation | 20.0k | 1.15 | 2.7k | 0.0 | 100% | 100% | 67% | 99% | 229 s |
| Gun Cultivation | 21.4k | 1.31 | 2.2k | 0.0 | 100% | 100% | 0% | 89% | — |
| Quan Cultivation | 27.4k | 1.64 | 3.0k | 0.0 | 100% | 100% | 100% | 100% | 212 s |
| Kuilei Cultivation | 31.6k | 1.98 | 2.2k | 0.0 | 100% | 100% | 100% | 100% | 173 s |
| Poison & Gu Arts | 29.9k | 1.80 | 2.5k | 0.0 | 100% | 100% | 100% | 100% | 137 s |
| Soul Cultivation | 18.6k | 1.00 | 2.3k | 0.0 | 100% | 100% | 100% | 100% | 206 s |
| Hua Cultivation | 27.1k | 1.67 | 2.6k | 0.0 | 100% | 100% | 100% | 100% | 175 s |

| Dao | Level | Path | Worth | Ability | Passive | Unity adds | DPS | Kills/min | Taken | Hunts survived | Lord survived (base) | Lord won (base) | Lord health taken (base) | Lord time (base) | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Dao of the Shield | Unity with the Dao (The Wall) | Kuilei Cultivation | **+115%** | +85% | +30% | +67% | +12% | +6% | -48% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 126 s (173 s) | On the puppeteer, with its combat puppets. |
| Dao of the Soul | Unity with the Dao (Soul Flame) | Soul Cultivation | **+114%** | +82% | +32% | +0% | +53% | +68% | -29% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 118 s (206 s) |  |
| Dao of the Spear | Unity with the Dao (Through and Through) | Qiang Cultivation | **+90%** | +61% | +29% | +34% | +71% | +75% | -10% | 100% | 100% (100%) | 100% (17%) | 100% (97%) | 69 s (240 s) |  |
| Dao of the Fan | Unity with the Dao (The Wind Sent Back) | Shan Cultivation | **+89%** | +43% | +47% | +43% | +48% | +51% | -22% | 100% | 100% (100%) | 100% (67%) | 100% (99%) | 164 s (229 s) |  |
| Dao of the Sword | Unity with the Dao (One Sword Breaks All Laws) | Jian Cultivation | **+83%** | +46% | +37% | +48% | +68% | +65% | -9% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 100 s (190 s) |  |
| Dao of the Palm | Unity with the Dao (The Inner Wound) | Jian Cultivation | **+77%** | +54% | +23% | +20% | +57% | +56% | -11% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 116 s (190 s) |  |
| Dao of Painting | Unity with the Dao (Living Ink) | Hua Cultivation | **+65%** | +42% | +22% | +10% | +35% | +33% | -18% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 117 s (175 s) | The farmed beast given as the one painted. |
| Dao of Mist | Unity with the Dao (Vanish) | Jian Cultivation | **+63%** | +14% | +49% | -7% | +11% | +7% | -32% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 155 s (190 s) |  |
| Dao of Fire | Unity with the Dao (Wildfire) | Jian Cultivation | **+58%** | +40% | +18% | -1% | +53% | +51% | -3% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 118 s (190 s) |  |
| Dao of the Whip | Unity with the Dao (No Line to Block) | Bian Cultivation | **+56%** | +26% | +30% | +22% | +44% | +47% | -8% | 100% | 100% (100%) | 100% (0%) | 100% (96%) | 137 s (—) |  |
| Dao of the Saber | Unity with the Dao (One Cut) | Dao Cultivation | **+56%** | +20% | +36% | -6% | +47% | +56% | -6% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 119 s (209 s) |  |
| Dao of Earth | Unity with the Dao (The Mountain Answers) | Jian Cultivation | **+55%** | +37% | +18% | +11% | +16% | +13% | -25% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 147 s (190 s) |  |
| Dao of Metal | Unity with the Dao (Sundering) | Jian Cultivation | **+53%** | +26% | +27% | +10% | +46% | +45% | -5% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 109 s (190 s) |  |
| Dao of Lightning | Unity with the Dao (Chain Without End) | Jian Cultivation | **+47%** | +30% | +18% | +1% | +39% | +38% | -6% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 119 s (190 s) |  |
| Dao of Music | Unity with the Dao (The Chorus) | Kuilei Cultivation | **+33%** | +4% | +30% | +3% | +19% | +16% | -11% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 118 s (173 s) | On the puppeteer, with its combat puppets. |
| Dao of Darkness | Unity with the Dao (Unseen) | Jian Cultivation | **+33%** | +15% | +18% | +13% | +13% | +10% | -15% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 150 s (190 s) |  |
| Dao of the Bow | Unity with the Dao (The Second Arrow) | Gong Cultivation | **+29%** | +9% | +20% | +14% | +24% | +26% | -4% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 119 s (195 s) |  |
| Dao of Ice | Unity with the Dao (The Frozen Moment) | Jian Cultivation | **+29%** | +11% | +18% | +2% | +12% | +9% | -13% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 161 s (190 s) |  |
| Dao of the Staff | Unity with the Dao (The Firm Answer) | Gun Cultivation | **+28%** | +8% | +20% | -1% | +17% | +11% | -9% | 100% | 100% (100%) | 100% (0%) | 100% (89%) | 199 s (—) |  |
| Dao of Poison | Unity with the Dao (Blood Rot) | Poison & Gu Arts | **+27%** | +15% | +12% | +10% | +11% | +11% | -13% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 120 s (137 s) |  |
| Dao of Blood (no effect seen) | Unity with the Dao (The River Turned) | Dao Cultivation | **+24%** | +0% | +24% | +0% | +8% | +19% | -12% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 177 s (209 s) |  |
| Dao of Water (no effect seen) | Unity with the Dao (Returning Tide) | Jian Cultivation | **+18%** | +0% | +18% | +0% | +9% | +6% | -7% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 155 s (190 s) |  |
| Dao of Crystal (no effect seen) | Unity with the Dao (The Flaw Found) | Jian Cultivation | **+18%** | +0% | +18% | +0% | +9% | +6% | -7% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 113 s (190 s) |  |
| Dao of Cooking (no effect seen) | Unity with the Dao (The Feast) | Jian Cultivation | **+18%** | +0% | +18% | +0% | +9% | +6% | -7% | 100% | 100% (100%) | 100% (100%) | 100% (100%) | 155 s (190 s) | Heals with a dish of the realm (not the pill), with and without the Dao. |
| Dao of the Fist | Unity with the Dao (The Empty Hand) | Quan Cultivation | **-39%** | -70% | +32% | +4% | -44% | -46% | -9% | 100% | 100% (100%) | 0% (100%) | 79% (100%) | — (212 s) | Fought bare-handed (it asks for no weapon); the baseline holds the best fist weapon. Bare-handed with no Dao: -64%; so the Dao itself adds +72% over fighting bare. |

## Late: True Immortal (realm 11)

Hunted: **Jade Crane Immortal** (stage 3, 1.0B health). Lord: **Marshal of the Jade Court** (11.1B health).

Baselines (no Dao), by path:

| Path | DPS | Kills/min | Taken/s | Pills/hunt | Hunts survived | Lord survived | Lord won | Lord health taken | Lord time |
|---|---|---|---|---|---|---|---|---|---|
| Jian Cultivation | 15.3M | 0.67 | 3.2M | 0.0 | 100% | 7% | 0% | 23% | — |
| Dao Cultivation | 14.1M | 0.67 | 2.7M | 0.0 | 100% | 43% | 0% | 26% | — |
| Qiang Cultivation | 13.4M | 0.67 | 3.2M | 0.0 | 100% | 10% | 0% | 16% | — |
| Gong Cultivation | 18.1M | 0.96 | 3.1M | 0.0 | 100% | 0% | 0% | 18% | — |
| Bian Cultivation | 12.5M | 0.67 | 2.7M | 0.0 | 100% | 13% | 0% | 19% | — |
| Shan Cultivation | 11.4M | 0.47 | 2.8M | 0.0 | 100% | 0% | 0% | 16% | — |
| Gun Cultivation | 15.4M | 0.67 | 2.4M | 0.0 | 100% | 100% | 0% | 22% | — |
| Quan Cultivation | 18.4M | 0.93 | 3.1M | 0.0 | 100% | 93% | 0% | 27% | — |
| Kuilei Cultivation | 23.8M | 1.22 | 2.2M | 0.0 | 100% | 87% | 0% | 42% | — |
| Poison & Gu Arts | 19.0M | 1.00 | 2.7M | 0.0 | 100% | 7% | 0% | 30% | — |
| Soul Cultivation | 10.0M | 0.33 | 2.4M | 0.0 | 100% | 10% | 0% | 19% | — |
| Hua Cultivation | 15.8M | 0.67 | 2.7M | 0.0 | 100% | 0% | 0% | 24% | — |

| Dao | Level | Path | Worth | Ability | Passive | Unity adds | DPS | Kills/min | Taken | Hunts survived | Lord survived (base) | Lord won (base) | Lord health taken (base) | Lord time (base) | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Dao of the Spear | Unity with the Dao (Through and Through) | Qiang Cultivation | **+136%** | +94% | +43% | +56% | +106% | +100% | -13% | 100% | 97% (10%) | 0% (0%) | 92% (16%) | — (—) |  |
| Dao of Illusion | Unity with the Dao (The Mirror Strikes) | Jian Cultivation | **+100%** | +27% | +73% | +19% | +23% | +47% | -39% | 100% | 100% (7%) | 0% (0%) | 40% (23%) | — (—) | Takes one hit, then needs time: shows in damage taken. |
| Dao of the Sword | Unity with the Dao (One Sword Breaks All Laws) | Jian Cultivation | **+99%** | +54% | +45% | +59% | +74% | +102% | -13% | 100% | 100% (7%) | 0% (0%) | 57% (23%) | — (—) |  |
| Dao of the Shield | Unity with the Dao (The Wall) | Kuilei Cultivation | **+95%** | +59% | +36% | +41% | +15% | +9% | -41% | 100% | 100% (87%) | 0% (0%) | 55% (42%) | — (—) | On the puppeteer, with its combat puppets. |
| Dao of the Soul | Unity with the Dao (Soul Flame) | Soul Cultivation | **+91%** | +59% | +33% | +6% | +63% | +103% | -15% | 100% | 60% (10%) | 0% (0%) | 37% (19%) | — (—) |  |
| Dao of the Fan | Unity with the Dao (The Wind Sent Back) | Shan Cultivation | **+90%** | +41% | +48% | +41% | +51% | +67% | -21% | 100% | 53% (0%) | 0% (0%) | 32% (16%) | — (—) |  |
| Dao of the Palm | Unity with the Dao (The Inner Wound) | Jian Cultivation | **+87%** | +53% | +34% | +34% | +62% | +93% | -14% | 100% | 73% (7%) | 0% (0%) | 47% (23%) | — (—) |  |
| Dao of Mist | Unity with the Dao (Vanish) | Jian Cultivation | **+85%** | +25% | +60% | +7% | +15% | +33% | -38% | 100% | 100% (7%) | 0% (0%) | 38% (23%) | — (—) |  |
| Dao of the Whip | Unity with the Dao (No Line to Block) | Bian Cultivation | **+80%** | +26% | +53% | +18% | +54% | +50% | -14% | 100% | 53% (13%) | 0% (0%) | 39% (19%) | — (—) |  |
| Dao of Fire | Unity with the Dao (Wildfire) | Jian Cultivation | **+77%** | +43% | +34% | +9% | +55% | +80% | -12% | 100% | 73% (7%) | 0% (0%) | 45% (23%) | — (—) |  |
| Dao of the Saber | Unity with the Dao (One Cut) | Dao Cultivation | **+75%** | +34% | +41% | +13% | +57% | +58% | -10% | 100% | 100% (43%) | 0% (0%) | 43% (26%) | — (—) |  |
| Dao of Metal | Unity with the Dao (Sundering) | Jian Cultivation | **+75%** | +39% | +36% | +27% | +52% | +72% | -13% | 100% | 100% (7%) | 0% (0%) | 52% (23%) | — (—) |  |
| Dao of Lightning | Unity with the Dao (Chain Without End) | Jian Cultivation | **+73%** | +39% | +34% | +4% | +54% | +78% | -11% | 100% | 70% (7%) | 0% (0%) | 47% (23%) | — (—) |  |
| Dao of Painting | Unity with the Dao (Living Ink) | Hua Cultivation | **+69%** | +47% | +23% | +22% | +42% | +58% | -16% | 100% | 70% (0%) | 0% (0%) | 45% (24%) | — (—) | The farmed beast given as the one painted. |
| Dao of Earth | Unity with the Dao (The Mountain Answers) | Jian Cultivation | **+68%** | +34% | +34% | +4% | +21% | +43% | -28% | 100% | 100% (7%) | 0% (0%) | 40% (23%) | — (—) |  |
| Dao of Death | Unity with the Dao (The Reaper) | Jian Cultivation | **+66%** | +15% | +51% | +12% | +47% | +65% | -11% | 100% | 87% (7%) | 0% (0%) | 45% (23%) | — (—) | The Other Door builds on kills, so the hunt shows it and the lord fight barely does. |
| Dao of the Staff | Unity with the Dao (The Firm Answer) | Gun Cultivation | **+55%** | +8% | +47% | +6% | +16% | +40% | -25% | 100% | 100% (100%) | 0% (0%) | 34% (22%) | — (—) |  |
| Dao of Chaos | Unity with the Dao (Two at Once) | Jian Cultivation | **+50%** | +6% | +44% | 0% | +33% | +52% | -11% | 100% | 100% (7%) | 0% (0%) | 44% (23%) | — (—) |  |
| Dao of Ice | Unity with the Dao (The Frozen Moment) | Jian Cultivation | **+50%** | -1% | +50% | -2% | +13% | +22% | -24% | 100% | 80% (7%) | 0% (0%) | 37% (23%) | — (—) |  |
| Dao of Karma | Unity with the Dao (The Debt Paid) | Jian Cultivation | **+39%** | +5% | +34% | +3% | +18% | +40% | -15% | 100% | 73% (7%) | 0% (0%) | 39% (23%) | — (—) | Its Unity (doubled back on a boss) shows only in the lord column. |
| Dao of the Bow | Unity with the Dao (The Second Arrow) | Gong Cultivation | **+38%** | +9% | +29% | +10% | +23% | +13% | -11% | 100% | 3% (0%) | 0% (0%) | 32% (18%) | — (—) |  |
| Dao of Darkness | Unity with the Dao (Unseen) | Jian Cultivation | **+38%** | +5% | +33% | +5% | +18% | +33% | -14% | 100% | 100% (7%) | 0% (0%) | 39% (23%) | — (—) |  |
| Dao of Poison | Unity with the Dao (Blood Rot) | Poison & Gu Arts | **+36%** | +12% | +24% | 0% | +12% | +0% | -18% | 100% | 57% (7%) | 0% (0%) | 46% (30%) | — (—) |  |
| Dao of Balance | Unity with the Dao (The Still Point) | Jian Cultivation | **+35%** | +1% | +34% | +1% | +17% | +38% | -14% | 100% | 77% (7%) | 0% (0%) | 36% (23%) | — (—) |  |
| Dao of Water (no effect seen) | Unity with the Dao (Returning Tide) | Jian Cultivation | **+34%** | +0% | +34% | +0% | +14% | +20% | -15% | 100% | 73% (7%) | 0% (0%) | 35% (23%) | — (—) |  |
| Dao of Crystal (no effect seen) | Unity with the Dao (The Flaw Found) | Jian Cultivation | **+34%** | +0% | +34% | +0% | +14% | +20% | -15% | 100% | 100% (7%) | 0% (0%) | 50% (23%) | — (—) |  |
| Dao of Life (no effect seen) | Unity with the Dao (Second Breath) | Jian Cultivation | **+34%** | +0% | +34% | +0% | +14% | +20% | -15% | 100% | 100% (7%) | 0% (0%) | 37% (23%) | — (—) | Saves you from one death in 30 minutes: shows in survival, not damage. |
| Dao of Cooking (no effect seen) | Unity with the Dao (The Feast) | Jian Cultivation | **+34%** | +0% | +34% | +0% | +14% | +20% | -15% | 100% | 100% (100%) | 0% (0%) | 40% (34%) | — (—) | Heals with a dish of the realm (not the pill), with and without the Dao. |
| Dao of Blood (no effect seen) | Unity with the Dao (The River Turned) | Dao Cultivation | **+29%** | +0% | +29% | +0% | +16% | +0% | -10% | 100% | 100% (43%) | 0% (0%) | 34% (26%) | — (—) |  |
| Dao of Music | Unity with the Dao (The Chorus) | Kuilei Cultivation | **+27%** | +6% | +21% | -2% | +25% | +24% | -2% | 100% | 100% (87%) | 0% (0%) | 60% (42%) | — (—) | On the puppeteer, with its combat puppets. |
| Dao of the Fist | Unity with the Dao (The Empty Hand) | Quan Cultivation | **-39%** | -85% | +46% | +3% | -45% | -64% | -10% | 100% | 100% (93%) | 0% (0%) | 21% (27%) | — (—) | Fought bare-handed (it asks for no weapon); the baseline holds the best fist weapon. Bare-handed with no Dao: -67%; so the Dao itself adds +87% over fighting bare. |

## End: Immortal Venerate (realm 16)

Hunted: **Beater Spirit** (stage 3, 920.0B health). Lord: **The Emperor’s Favourite** (37252.9B health).

Baselines (no Dao), by path:

| Path | DPS | Kills/min | Taken/s | Pills/hunt | Hunts survived | Lord survived | Lord won | Lord health taken | Lord time |
|---|---|---|---|---|---|---|---|---|---|
| Jian Cultivation | 4.0B | 0.00 | 3.8B | 13.6 | 100% | 0% | 0% | 0% | — |
| Dao Cultivation | 3.8B | 0.00 | 3.2B | 4.8 | 100% | 0% | 0% | 0% | — |
| Qiang Cultivation | 3.6B | 0.00 | 3.8B | 11.5 | 100% | 0% | 0% | 0% | — |
| Gong Cultivation | 4.6B | 0.00 | 3.6B | 13.5 | 100% | 0% | 0% | 0% | — |
| Bian Cultivation | 3.4B | 0.00 | 3.1B | 7.7 | 100% | 0% | 0% | 0% | — |
| Shan Cultivation | 3.2B | 0.00 | 3.3B | 10.0 | 100% | 0% | 0% | 0% | — |
| Gun Cultivation | 4.7B | 0.00 | 2.6B | 0.0 | 100% | 0% | 0% | 0% | — |
| Quan Cultivation | 5.9B | 0.33 | 3.5B | 5.5 | 100% | 0% | 0% | 0% | — |
| Kuilei Cultivation | 11.1B | 0.67 | 2.7B | 0.3 | 100% | 0% | 0% | 1% | — |
| Poison & Gu Arts | 5.6B | 0.33 | 3.2B | 6.2 | 100% | 0% | 0% | 0% | — |
| Soul Cultivation | 3.2B | 0.00 | 2.7B | 3.3 | 100% | 0% | 0% | 0% | — |
| Hua Cultivation | 4.2B | 0.00 | 3.3B | 10.2 | 100% | 0% | 0% | 0% | — |

| Dao | Level | Path | Worth | Ability | Passive | Unity adds | DPS | Kills/min | Taken | Hunts survived | Lord survived (base) | Lord won (base) | Lord health taken (base) | Lord time (base) | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Dao of the Spear | Unity with the Dao (Through and Through) | Qiang Cultivation | **+314%** | +271% | +43% | +242% | +244% | +0% | -17% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of the Sword | Unity with the Dao (One Sword Breaks All Laws) | Jian Cultivation | **+118%** | +62% | +56% | +61% | +86% | +0% | -15% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Heavenly Tribulation | Unity with the Dao (Thunder Within) | Jian Cultivation | **+117%** | +61% | +56% | +30% | +82% | +0% | -16% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) | Given a last storm of 4 bolts a realm. |
| Dao of Illusion | Unity with the Dao (The Mirror Strikes) | Jian Cultivation | **+113%** | +35% | +78% | +15% | +23% | +0% | -42% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) | Takes one hit, then needs time: shows in damage taken. |
| Dao of the Fan | Unity with the Dao (The Wind Sent Back) | Shan Cultivation | **+103%** | +51% | +52% | +51% | +53% | +0% | -25% | 100% | 0% (0%) | 0% (0%) | 0% (0%) | — (—) |  |
| Dao of Painting | Unity with the Dao (Living Ink) | Hua Cultivation | **+97%** | +63% | +34% | +27% | +47% | +0% | -25% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) | The farmed beast given as the one painted. |
| Dao of Lightning | Unity with the Dao (Chain Without End) | Jian Cultivation | **+94%** | +64% | +30% | +32% | +56% | +0% | -20% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of the Shield | Unity with the Dao (The Wall) | Kuilei Cultivation | **+92%** | +43% | +49% | +23% | +18% | +0% | -38% | 100% | 0% (0%) | 0% (0%) | 2% (1%) | — (—) | On the puppeteer, with its combat puppets. |
| Dao of the Palm | Unity with the Dao (The Inner Wound) | Jian Cultivation | **+92%** | +61% | +30% | +33% | +64% | +0% | -14% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Earth | Unity with the Dao (The Mountain Answers) | Jian Cultivation | **+89%** | +59% | +30% | +32% | +35% | +0% | -29% | 100% | 0% (0%) | 0% (0%) | 0% (0%) | — (—) |  |
| Dao of Fire | Unity with the Dao (Wildfire) | Jian Cultivation | **+88%** | +58% | +30% | +5% | +62% | +0% | -14% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of the Saber | Unity with the Dao (One Cut) | Dao Cultivation | **+87%** | +46% | +41% | +23% | +56% | +0% | -16% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Mist | Unity with the Dao (Vanish) | Jian Cultivation | **+84%** | +19% | +65% | +4% | +12% | +0% | -39% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Metal | Unity with the Dao (Sundering) | Jian Cultivation | **+81%** | +43% | +39% | +21% | +56% | +0% | -14% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of the Soul | Unity with the Dao (Soul Flame) | Soul Cultivation | **+79%** | +47% | +32% | +2% | +61% | +0% | -10% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Death | Unity with the Dao (The Reaper) | Jian Cultivation | **+79%** | +15% | +64% | +15% | +54% | +0% | -14% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) | The Other Door builds on kills, so the hunt shows it and the lord fight barely does. |
| Dao of the Whip | Unity with the Dao (No Line to Block) | Bian Cultivation | **+77%** | +25% | +51% | +8% | +51% | +0% | -14% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Yang (no effect seen) | Unity with the Dao (The Inexhaustible) | Jian Cultivation | **+73%** | +0% | +73% | +0% | +47% | +0% | -15% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Gravity | Unity with the Dao (The Long Fall) | Jian Cultivation | **+67%** | +26% | +40% | +18% | +18% | +0% | -29% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) | Its larger share against bosses shows only in the lord column. |
| Dao of Chaos | Unity with the Dao (Two at Once) | Jian Cultivation | **+66%** | +10% | +56% | +11% | +36% | +0% | -18% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Ice | Unity with the Dao (The Frozen Moment) | Jian Cultivation | **+56%** | +16% | +40% | +2% | +14% | +0% | -27% | 100% | 0% (0%) | 0% (0%) | 0% (0%) | — (—) |  |
| Dao of Music | Unity with the Dao (The Chorus) | Kuilei Cultivation | **+52%** | +14% | +38% | -6% | +38% | +3% | -10% | 100% | 0% (0%) | 0% (0%) | 2% (1%) | — (—) | On the puppeteer, with its combat puppets. |
| Dao of the Bow | Unity with the Dao (The Second Arrow) | Gong Cultivation | **+49%** | +5% | +43% | +2% | +26% | +0% | -15% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Poison | Unity with the Dao (Blood Rot) | Poison & Gu Arts | **+46%** | +15% | +31% | +16% | +13% | +0% | -23% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Karma | Unity with the Dao (The Debt Paid) | Jian Cultivation | **+46%** | +15% | +30% | 0% | +27% | +0% | -13% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) | Its Unity (doubled back on a boss) shows only in the lord column. |
| Dao of Darkness | Unity with the Dao (Unseen) | Jian Cultivation | **+44%** | +7% | +36% | +7% | +19% | +0% | -17% | 100% | 0% (0%) | 0% (0%) | 0% (0%) | — (—) |  |
| Dao of Yin–Yang (no effect seen) | Unity with the Dao (The Turning) | Jian Cultivation | **+44%** | +0% | +44% | +0% | +26% | +0% | -12% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) | Yin and Yang given at Dao Seed, as it needs. |
| Primordial Dao | Unity with the Dao (Before Names) | Jian Cultivation | **+41%** | +10% | +30% | +0% | +23% | +0% | -13% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of the Staff | Unity with the Dao (The Firm Answer) | Gun Cultivation | **+35%** | -2% | +38% | -5% | +20% | +0% | -11% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Balance | Unity with the Dao (The Still Point) | Jian Cultivation | **+31%** | +1% | +30% | +1% | +15% | +0% | -13% | 100% | 0% (0%) | 0% (0%) | 0% (0%) | — (—) |  |
| Dao of Blood (no effect seen) | Unity with the Dao (The River Turned) | Dao Cultivation | **+31%** | +0% | +31% | +0% | +13% | +0% | -14% | 100% | 0% (0%) | 0% (0%) | 0% (0%) | — (—) |  |
| Dao of Water (no effect seen) | Unity with the Dao (Returning Tide) | Jian Cultivation | **+30%** | +0% | +30% | +0% | +14% | +0% | -13% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) |  |
| Dao of Crystal (no effect seen) | Unity with the Dao (The Flaw Found) | Jian Cultivation | **+30%** | +0% | +30% | +0% | +14% | +0% | -13% | 100% | 0% (0%) | 0% (0%) | 0% (0%) | — (—) |  |
| Dao of Life (no effect seen) | Unity with the Dao (Second Breath) | Jian Cultivation | **+30%** | +0% | +30% | +0% | +14% | +0% | -13% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) | Saves you from one death in 30 minutes: shows in survival, not damage. |
| Dao of Infinity (no effect seen) | Unity with the Dao (No Last Number) | Jian Cultivation | **+30%** | +0% | +30% | +0% | +14% | +0% | -13% | 100% | 0% (0%) | 0% (0%) | 0% (0%) | — (—) |  |
| Dao of Cooking (no effect seen) | Unity with the Dao (The Feast) | Jian Cultivation | **+30%** | +0% | +30% | +0% | +14% | +0% | -13% | 100% | 0% (0%) | 0% (0%) | 0% (0%) | — (—) | Heals with a dish of the realm (not the pill), with and without the Dao. |
| Dao of the Fist | Unity with the Dao (The Empty Hand) | Quan Cultivation | **+24%** | -27% | +51% | +6% | +7% | +0% | -13% | 100% | 0% (0%) | 0% (0%) | 1% (0%) | — (—) | Fought bare-handed (it asks for no weapon); the baseline holds the best fist weapon. Bare-handed with no Dao: -38%; so the Dao itself adds +99% over fighting bare. |

## Outliers

Against the **median ability worth** at each realm point. "Far above" is more than twice the median and at least 10 points over it; "far below" is 10 points or more under it. "No effect seen" means the ability changed nothing in the hunts (see the note above it). Defensive Daos are judged on Worth too, so one that only saves you from death (Life) or only helps against lords (Karma, Gravity) can read low here: their lord and survival columns say more.

### Early (Core Formation): median ability worth +2%

- **Far above**: Dao of Painting +12%
- **Far below**: Dao of the Fist -50%
- **No effect seen**: Dao of Water +0%, Dao of Crystal +0%, Dao of the Fan +0%, Dao of Blood +0%, Dao of Cooking +0%

### Mid (Void Refinement): median ability worth +20%

- **Far above**: Dao of the Shield +85%, Dao of the Soul +82%, Dao of the Spear +61%, Dao of the Palm +54%, Dao of the Sword +46%, Dao of the Fan +43%, Dao of Painting +42%, Dao of Fire +40%
- **Far below**: Dao of the Bow +9%, Dao of the Staff +8%, Dao of Music +4%, Dao of the Fist -70%
- **No effect seen**: Dao of Water +0%, Dao of Crystal +0%, Dao of Blood +0%, Dao of Cooking +0%

### Late (True Immortal): median ability worth +15%

- **Far above**: Dao of the Spear +94%, Dao of the Shield +59%, Dao of the Soul +59%, Dao of the Sword +54%, Dao of the Palm +53%, Dao of Painting +47%, Dao of Fire +43%, Dao of the Fan +41%, Dao of Lightning +39%, Dao of Metal +39%, Dao of Earth +34%, Dao of the Saber +34%
- **Far below**: Dao of Karma +5%, Dao of Balance +1%, Dao of Ice -1%, Dao of the Fist -85%
- **No effect seen**: Dao of Water +0%, Dao of Crystal +0%, Dao of Life +0%, Dao of Blood +0%, Dao of Cooking +0%

### End (Immortal Venerate): median ability worth +15%

- **Far above**: Dao of the Spear +271%, Dao of Lightning +64%, Dao of Painting +63%, Dao of the Sword +62%, Dao of the Palm +61%, Dao of Heavenly Tribulation +61%, Dao of Earth +59%, Dao of Fire +58%, Dao of the Fan +51%, Dao of the Soul +47%, Dao of the Saber +46%, Dao of the Shield +43%, Dao of Metal +43%, Dao of Illusion +35%
- **Far below**: Dao of Balance +1%, Dao of the Staff -2%, Dao of the Fist -27%
- **No effect seen**: Dao of Water +0%, Dao of Crystal +0%, Dao of Life +0%, Dao of Infinity +0%, Dao of Yang +0%, Dao of Yin–Yang +0%, Dao of Blood +0%, Dao of Cooking +0%


## Recommendations (by hand, from the run of 2026-12-10)

**Built and live since 2026-12-10**, so the numbers called "now" below are the old ones. They were suggestions when written. "Ability" is the slot's own worth (see above); the median at Mid, Late and End is about +15% to +20%, so that is the baseline these aim at. Each is one number to move first; rerun this sim after a change to see where it lands.

### Too strong

- **Spear, Through and Through (Unity)**: the biggest outlier in the game. Every third strike adds 5% of the foe's health, capped at 5× your attack; against late beasts with huge health it always hits the cap. Unity alone adds +34% (Mid), +56% (Late) and **+242% (End)**. Lower the cap from 5× attack to about 1× attack (or 5% of health to about 1%).
- **Shield, The Wall (Unity)**: on the puppeteer the first hit of every foe does nothing, worth +67% at Mid, +41% at Late. Make it once every 10 to 15 seconds instead of once per foe, or halve that hit instead of cancelling it.
- **Fan, The Wind Sent Back (Unity)**: almost all of Fan's worth (+41% to +51%) is the Unity. A miss sends back half your attack: try a quarter.
- **Sword, One Sword Breaks All Laws (Unity)**: the Unity is the bulk again (+48% to +61%). Ignore a quarter of the armour instead of half. One Edge itself is fine.
- **Soul, What Looks Out**: +82% Mid, +59% Late, almost none of it Unity. But the soul path is the weakest bare path (about 28% below the sword at Mid), so Soul Dao is carrying the path. Better to lift the soul path a little and then trim 15/25/35 to about 10/18/25, than to trim the Dao alone.
- **Painting, The Mountain Moves**: +42% to +63%, and already the top Dao at Early (+12% against a +2% median). Painted beast at 50/75/100% of your attack: try 30/45/60.
- **Palm, Strikes Inward**: +53% to +61%. 6/9/12% of attack to the soul every blow: try 4/6/8, or The Inner Wound every 15th blow instead of every 10th.
- **Fire, Lingering Burn**: +40% to +58%, nearly all the ability. Burn 15/25/35% of attack: try 10/17/25.
- **Earth (Unity, The Mountain Answers)** +32% and **Lightning (Unity, Chain Without End)** +32% at End: high only at End. Earth: 0.5% of your health a strike → 0.25%. Lightning: a fork forks again at an even chance → about one in three.
- **Heavenly Tribulation, Thunder Within**: +61% at End, given a last storm of 64 bolts (4 a realm, an assumption). It grows with bolts; cap it lower (3× attack → 1.5×) if storms are really that long.

### Too weak

- **Fist, Nothing Between**: worse than nothing at every point (Ability −50% Early, −70% Mid, −85% Late, −27% End), because going bare-handed costs far more than +20/30/40% attack gives back. Simplest fix: let the fist path's own weapons count as an empty hand. Otherwise the attack bonus would need to be roughly 3× what it is (about 60/90/120).
- **Staff, A Firm Stand**: about nothing (+8% Mid, −2% End), and its Unity stun of half a second does nothing measurable. Raise the answer chance 10/15/20% to about 25/35/50%, and the Unity stun to 1.5 seconds.
- **Music, A Note Held True**: +4% Mid, +6% Late, The Chorus about nothing. Beasts and puppets 10/15/20% faster: try 25/35/50%.
- **Bow, The Only Moment**: +9% Mid, +5% End: one strike a foe is too little once foes take minutes to kill. Let it hold for the first three strikes, or every tenth strike.
- **Balance, Neither Side**: +1% at Late and End. Closing the gap between your defences does little when they are close already. A new shape rather than a bigger number (the owner's call).
- **Ice, Slowing Cold**: −1% Late, +16% End. 3/4/5% per hit, up to 3 stacks: try 5/7/10%, or 5 stacks.
- **Karma, The Thread Pulled**: +5% Late, +15% End: 8/12/16% back → about 15/22/30%.

### Did nothing in these fights

- **Water, Flow Around**: never once triggered. A "big hit" is 15% of your health (`BIG_HIT_SHARE`), and a realm's ordinary beasts never hit that hard. Lower it to about 8%, or make it the first hit from each foe.
- **Crystal, See Through**: never triggered: it needs a foe weak to your blow's element, and these fights never had one. Let it also count your root's element, or turn it into a flat armour pierce.
- **Blood, The River Inside**: needs lifesteal, which a player only has from a few stances (the bot's belt had none). Give the Dao a small lifesteal of its own (about 2/3/4%) so its heal works.
- **Life, The Door Held Open**: no effect on hunting, as it should be, but it works: at Late you come out of the lord fight alive 100% of the time against 7% with no Dao. Fine as it is.
- **Infinity**, **Yang** and **Yin–Yang**: no effect alone on the sword: Infinity needs burns or venom (a pairing Dao), Yang needs a fight where qi runs short, Yin–Yang's Turning needs you below 30%. Not measured as pairs; worth a later run with Fire + Infinity.
- **Cooking, The Feast** (measured as **×3 a meal's heal**, the version now in `src/`): no effect seen at any point. A dish of the realm heals a flat amount, so tripling it is small next to the realm's health. If the Feast should matter in a fight, make it heal a share of your health (for example 10% of max health per meal) rather than a multiple of the dish.

### Weapon-resource moves

- **Stances** give a seventh to a quarter of what a plain damage art of the same path and realm gives (Early +12% against +82%; End +44% against +172%). Every stance measured is under half. Double their buff numbers, or halve their cooldowns.
- **Stuns (control arts)** give about a third to a half (Early +23% against +65%; Late +38% against +102%). Give each a strike of its realm's damage on top of the stun (a `damageMult` like the strike arts beside it).
- **Finishers** give about half to two-thirds at Early to Late (+32% against +60%, +58% against +118%) and nearly catch up at End (+93% against +147%). Raise `damagePerResource` by about 40% for the early and middle realms; the Fan, Whip and Puppet finishers are the lowest.
- **Not measured**: Formation Combat's control arts and the Five Elements chain finishers were never cast alone (they need another art or array materials to set them up). They need a belt-combination run.

### What this cannot see

- One Dao at a time, on the balance bot (common gear, no other Daos, no pairs). Pairs (Fire + Infinity, Yin + Yang + Yin–Yang) and fused Daos are not measured.
- At End the realm's beasts outlast the 3-minute hunt, so kills a minute there read 0: read DPS. The gentlest lord at Late and End is not beaten by anyone here, so read "Lord survived" and "Lord health taken".

## Weapon-resource moves against a plain damage art

Each art alone on the belt, 10 seeds, the same 3-minute hunt. **Gain** is DPS over plain strikes alone (an empty belt). A stance, a stun or a finisher is compared with the median gain of the plain damage arts (strike and flurry) of the same path at the same realm point. "Res" marks an art that spends the path's resource.

### Early (Core Formation)

| Path | Art | Role | Realm | Qi | Cooldown | Res | Casts/min | Gain | Plain arts (median) | Against them | Taken |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Bian Cultivation | Thorn-Vine Binding Art | control | 3 | 84 | 22 s |  | 3.0 | +16% | +53% | ×0.76 | -16% |
| Bian Cultivation | Serpent Storm Bind | finisher | 2 | 28 | 30 s | all | 2.0 | +13% | +53% | ×0.74 | -5% |
| Bian Cultivation | Coiling Shadow Tangle | finisher | 3 | 98 | 18 s | all | 3.3 | +32% | +53% | ×0.86 | -8% |
| Dao Cultivation | Red Sand Saber Scripture | control | 3 | 84 | 22 s |  | 3.0 | +39% | +75% | ×0.79 | -12% |
| Dao Cultivation | Blood-Drinking Fury | finisher | 2 | 28 | 30 s | all | 2.0 | +32% | +75% | ×0.75 | +2% |
| Dao Cultivation | Iron Tide Onslaught | finisher | 3 | 98 | 18 s | all | 3.3 | +63% | +75% | ×0.93 | -1% |
| Gong Cultivation | Far-Seeing Heartseeker | finisher | 2 | 28 | 30 s | all | 2.0 | +40% | +111% | ×0.66 | -2% |
| Gong Cultivation | Wind-Reading Steady Aim | stance | 3 | 98 | 18 s |  | 3.3 | +14% | +111% | ×0.54 | 0% |
| Gong Cultivation | Drifting Cloud Archery | stance | 3 | 84 | 26 s |  | 2.3 | +10% | +111% | ×0.52 | -10% |
| Gun Cultivation | Mountain-Rooted Root | finisher | 3 | 98 | 18 s | all | 3.3 | +44% | +58% | ×0.91 | -10% |
| Hua Cultivation | Coiled Ink Serpent | control | 2 | 24 | 22 s |  | 3.0 | +27% | +79% | ×0.71 | -7% |
| Hua Cultivation | Mountain-and-Water Deluge | finisher | 2 | 28 | 30 s | all | 2.0 | +35% | +79% | ×0.75 | -4% |
| Jian Cultivation | Autumn Water Sword Domain | control | 2 | 28 | 30 s |  | 2.3 | +21% | +64% | ×0.74 | -5% |
| Jian Cultivation | Falling Star Sword Will | finisher | 3 | 98 | 18 s | all | 3.3 | +39% | +64% | ×0.85 | -3% |
| Kuilei Cultivation | Joint-Lock Snare | control | 2 | 24 | 22 s |  | 3.0 | +16% | +47% | ×0.79 | -24% |
| Kuilei Cultivation | Many-Handed Overrun | finisher | 2 | 28 | 30 s | all | 2.0 | +19% | +47% | ×0.81 | -6% |
| Poison & Gu Arts | Corrosive Detonation | finisher | 2 | 28 | 30 s | 20 | 0.7 | +4% | +18% | ×0.88 | -8% |
| Qiang Cultivation | Halting Line | finisher | 2 | 28 | 30 s | all | 2.0 | +29% | +52% | ×0.85 | +1% |
| Qiang Cultivation | Piercing Frost Stance | stance | 3 | 98 | 18 s |  | 3.3 | +16% | +52% | ×0.76 | -1% |
| Quan Cultivation | Hundred-Step Surge | finisher | 2 | 28 | 30 s | all | 2.0 | +32% | +59% | ×0.83 | +0% |
| Shan Cultivation | White Crane Drift | finisher | 2 | 28 | 30 s | all | 2.0 | +10% | +61% | ×0.68 | +0% |
| Shan Cultivation | Gathered Wind Stillness | finisher | 3 | 98 | 18 s | all | 3.3 | +20% | +61% | ×0.74 | -4% |
| Shu Cultivation | Binding Seal Script | control | 2 | 24 | 22 s |  | 3.0 | +25% | +80% | ×0.69 | -13% |
| Shu Cultivation | Seal-Script Reading | finisher | 2 | 28 | 30 s | all | 2.0 | +35% | +80% | ×0.75 | -1% |
| Soul Cultivation | Warding Dominion | finisher | 2 | 28 | 30 s | all | 2.0 | +24% | +50% | ×0.83 | -6% |
| Soul Cultivation | Seven Bells Soul Guard | stance | 3 | 84 | 26 s |  | 2.3 | +0% | +50% | ×0.67 | -4% |
| Five Elements Spellcraft | Stone-Wrought Cycle | control | 2 | 28 | 30 s |  | 2.3 | +26% | +65% | ×0.76 | -6% |
| Five Elements Spellcraft | Coiling Root Snare | control | 2 | 24 | 22 s |  | 3.0 | +17% | +65% | ×0.71 | -18% |
| Five Elements Spellcraft | Five Elements Cataclysm | finisher | 2 | 50 | 30 s |  | 0 (never cast alone) | +0% | +65% | ×0.61 | +0% |
| Five Elements Spellcraft | Golden Confluence | finisher | 3 | 98 | 18 s |  | 0 (never cast alone) | +0% | +65% | ×0.61 | +0% |

### Mid (Void Refinement)

| Path | Art | Role | Realm | Qi | Cooldown | Res | Casts/min | Gain | Plain arts (median) | Against them | Taken |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Bian Cultivation | Thunder Serpent Snare | finisher | 5 | 1260 | 30 s | all | 2.0 | +18% | +69% | ×0.70 | -6% |
| Bian Cultivation | Hundred Coils Coil | finisher | 6 | 5880 | 18 s | all | 3.3 | +36% | +69% | ×0.80 | -10% |
| Dao Cultivation | Crimson Wave Momentum | finisher | 6 | 5880 | 18 s | all | 3.3 | +87% | +88% | ×0.99 | +3% |
| Dao Cultivation | Unbroken Stance | stance | 5 | 1260 | 30 s |  | 2.3 | +12% | +88% | ×0.59 | +2% |
| Formation Combat | Nine Palace Seal | control | 5 | 1260 | 30 s | 2 | 0 (never cast alone) | +0% | +64% | ×0.61 | +0% |
| Formation Combat | Star-Chained Prison | control | 6 | 5880 | 18 s | 2 | 0 (never cast alone) | +0% | +64% | ×0.61 | +0% |
| Gong Cultivation | Frost-Fletched Piercing | finisher | 5 | 1260 | 30 s | all | 2.0 | +46% | +114% | ×0.68 | +1% |
| Gong Cultivation | Nine Suns Full Draw | finisher | 6 | 5880 | 18 s | all | 3.3 | +106% | +114% | ×0.96 | +5% |
| Gun Cultivation | Unmoving Stance | finisher | 5 | 1260 | 30 s | all | 2.0 | +29% | +79% | ×0.72 | -6% |
| Hua Cultivation | Spirit-Brush Snare | finisher | 5 | 1260 | 30 s | all | 2.0 | +41% | +107% | ×0.68 | -2% |
| Jian Cultivation | Nine-Fold Sword Intent | finisher | 6 | 5880 | 18 s | all | 3.3 | +54% | +83% | ×0.84 | -4% |
| Jian Cultivation | Moonlit Sword Heart | stance | 5 | 1260 | 30 s |  | 2.3 | +13% | +83% | ×0.62 | +5% |
| Kuilei Cultivation | Jade-Cored Snare | finisher | 5 | 1260 | 30 s | all | 2.0 | +13% | +44% | ×0.78 | -23% |
| Qiang Cultivation | Starfall Reach | finisher | 5 | 1260 | 30 s | all | 2.0 | +54% | +100% | ×0.77 | -1% |
| Quan Cultivation | Nine Heavens Tempering | finisher | 6 | 5880 | 18 s | all | 3.3 | +52% | +62% | ×0.94 | -4% |
| Shan Cultivation | Frost Cloud Veil | finisher | 5 | 1260 | 30 s | all | 2.0 | +13% | +75% | ×0.65 | -3% |
| Shan Cultivation | Nine Winds Breath | finisher | 6 | 5880 | 18 s | all | 3.3 | +31% | +75% | ×0.75 | -1% |
| Shu Cultivation | Spirit-Ink Binding Word | finisher | 5 | 1260 | 30 s | all | 2.0 | +34% | +111% | ×0.63 | +1% |
| Soul Cultivation | Dream-Walking Butterfly Art | control | 5 | 1080 | 22 s |  | 3.0 | +26% | +69% | ×0.75 | -20% |
| Soul Cultivation | Heaven-Reading Suppression | finisher | 6 | 5880 | 18 s | all | 3.3 | +54% | +69% | ×0.91 | -17% |
| Five Elements Spellcraft | Nine Elements Convergence | control | 6 | 5880 | 18 s |  | 3.3 | +34% | +72% | ×0.78 | -18% |
| Five Elements Spellcraft | Verdant Cataclysm | finisher | 5 | 1260 | 30 s |  | 0 (never cast alone) | +0% | +72% | ×0.58 | +0% |

### Late (True Immortal)

| Path | Art | Role | Realm | Qi | Cooldown | Res | Casts/min | Gain | Plain arts (median) | Against them | Taken |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Bian Cultivation | Chain of Ruin Snare | finisher | 10 | 1229200 | 24 s | all | 2.7 | +39% | +84% | ×0.76 | -14% |
| Bian Cultivation | Sky-Snaring Coil | finisher | 11 | 4676000 | 30 s | all | 2.0 | +31% | +84% | ×0.71 | -7% |
| Dao Cultivation | Star-Quenching Momentum | finisher | 11 | 4676000 | 30 s | all | 2.0 | +69% | +167% | ×0.63 | +0% |
| Dao Cultivation | Ruin-Bringing Stance | stance | 10 | 1229200 | 24 s |  | 2.7 | +29% | +167% | ×0.48 | +0% |
| Formation Combat | Array of Ruin Seal | control | 10 | 1229200 | 24 s | 2 | 0 (never cast alone) | +0% | +87% | ×0.53 | +0% |
| Formation Combat | Sky-Sealing Prison | control | 11 | 4676000 | 30 s | 2 | 0 (never cast alone) | +0% | +87% | ×0.53 | +0% |
| Gong Cultivation | Star-Falling Piercing | finisher | 10 | 1229200 | 24 s | all | 2.7 | +106% | +179% | ×0.74 | -2% |
| Gong Cultivation | Sky-Nailing Full Draw | finisher | 11 | 4676000 | 30 s | all | 2.0 | +87% | +179% | ×0.67 | +5% |
| Gun Cultivation | Adamant Stance | finisher | 10 | 1229200 | 24 s | all | 2.7 | +58% | +118% | ×0.72 | -16% |
| Hua Cultivation | Star-Inked Snare | finisher | 10 | 1229200 | 24 s | all | 2.7 | +74% | +142% | ×0.72 | -21% |
| Jian Cultivation | Dragon-Tailed Sword Intent | finisher | 11 | 4676000 | 30 s | all | 2.0 | +65% | +130% | ×0.72 | -9% |
| Jian Cultivation | Sky-Severing Sword Heart | stance | 10 | 1229200 | 24 s |  | 2.7 | +31% | +130% | ×0.57 | +0% |
| Kuilei Cultivation | Star-Jointed Snare | finisher | 10 | 1229200 | 24 s | all | 2.7 | +23% | +40% | ×0.88 | -23% |
| Qiang Cultivation | Abyss-Reaching Reach | finisher | 10 | 1229200 | 24 s | all | 2.7 | +97% | +169% | ×0.73 | +4% |
| Quan Cultivation | Sky-Cracking Tempering | finisher | 11 | 4676000 | 30 s | all | 2.0 | +57% | +100% | ×0.78 | -3% |
| Shan Cultivation | Storm-Calling Veil | finisher | 10 | 1229200 | 24 s | all | 2.7 | +33% | +98% | ×0.67 | -15% |
| Shan Cultivation | Sky-Turning Breath | finisher | 11 | 4676000 | 30 s | all | 2.0 | +26% | +98% | ×0.64 | -13% |
| Shu Cultivation | Star-Inked Binding Word | finisher | 10 | 1229200 | 24 s | all | 2.7 | +73% | +168% | ×0.65 | -22% |
| Soul Cultivation | Fate-Reading Suppression | finisher | 11 | 4676000 | 30 s | all | 2.0 | +44% | +93% | ×0.74 | -14% |
| Five Elements Spellcraft | Sky-Weaving Convergence | control | 11 | 4676000 | 30 s |  | 2.3 | +38% | +102% | ×0.68 | -12% |
| Five Elements Spellcraft | Cycle-Turning Cataclysm | finisher | 10 | 1229200 | 24 s |  | 0 (never cast alone) | +0% | +102% | ×0.50 | +0% |

### End (Immortal Venerate)

| Path | Art | Role | Realm | Qi | Cooldown | Res | Casts/min | Gain | Plain arts (median) | Against them | Taken |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Bian Cultivation | Formless Chain Snare | finisher | 15 | 978600000 | 18 s | all | 3.3 | +71% | +92% | ×0.89 | -15% |
| Bian Cultivation | World-Snaring Coil | finisher | 16 | 3724000000 | 24 s | all | 2.7 | +56% | +92% | ×0.81 | -10% |
| Dao Cultivation | World-Cleaving Momentum | finisher | 16 | 3724000000 | 24 s | all | 2.7 | +141% | +164% | ×0.91 | -5% |
| Dao Cultivation | Eternal Charge Stance | stance | 15 | 978600000 | 18 s |  | 2.3 | +42% | +164% | ×0.54 | +0% |
| Formation Combat | Formless Array Seal | control | 15 | 978600000 | 18 s | 2 | 0 (never cast alone) | +0% | +120% | ×0.45 | +0% |
| Formation Combat | World-Sealing Prison | control | 16 | 3724000000 | 24 s | 2 | 0 (never cast alone) | +0% | +120% | ×0.45 | +0% |
| Gong Cultivation | Formless String Piercing | finisher | 15 | 978600000 | 18 s | all | 3.3 | +183% | +196% | ×0.96 | -7% |
| Gong Cultivation | World-Piercing Full Draw | finisher | 16 | 3724000000 | 24 s | all | 2.7 | +163% | +196% | ×0.89 | -8% |
| Gun Cultivation | Absolute Ward Stance | finisher | 15 | 978600000 | 18 s | all | 3.3 | +89% | +147% | ×0.77 | -20% |
| Hua Cultivation | Formless Stroke Snare | finisher | 15 | 978600000 | 18 s | all | 3.3 | +128% | +185% | ×0.80 | -20% |
| Jian Cultivation | World-Ending Sword Intent | finisher | 16 | 3724000000 | 24 s | all | 2.6 | +106% | +179% | ×0.74 | -3% |
| Jian Cultivation | Formless Sword Heart | stance | 15 | 978600000 | 18 s |  | 2.3 | +45% | +179% | ×0.52 | +0% |
| Kuilei Cultivation | Formless Thread Snare | finisher | 15 | 978600000 | 18 s | all | 3.3 | +23% | +33% | ×0.92 | -29% |
| Qiang Cultivation | Absolute Reach | finisher | 15 | 978600000 | 18 s | all | 3.3 | +116% | +207% | ×0.70 | -4% |
| Quan Cultivation | World-Breaking Tempering | finisher | 16 | 3724000000 | 24 s | all | 2.4 | +93% | +111% | ×0.91 | +6% |
| Shan Cultivation | Formless Wind Veil | finisher | 15 | 978600000 | 18 s | all | 3.3 | +54% | +125% | ×0.68 | -11% |
| Shan Cultivation | World-Turning Breath | finisher | 16 | 3724000000 | 24 s | all | 2.7 | +45% | +125% | ×0.64 | -2% |
| Shu Cultivation | Formless Hand Binding Word | finisher | 15 | 978600000 | 18 s | all | 3.3 | +130% | +212% | ×0.74 | -22% |
| Soul Cultivation | Ancestral Suppression | finisher | 16 | 3724000000 | 24 s | all | 2.7 | +88% | +137% | ×0.79 | -14% |
| Five Elements Spellcraft | World-Cycling Convergence | control | 16 | 3724000000 | 24 s |  | 2.7 | +56% | +137% | ×0.66 | -18% |
| Five Elements Spellcraft | Formless Element Cataclysm | finisher | 15 | 978600000 | 18 s |  | 0 (never cast alone) | +0% | +137% | ×0.42 | +0% |

### Summary by role

| Point | Role | Arts cast | Median gain | Median of plain arts beside them | Arts below half the plain arts |
|---|---|---|---|---|---|
| Early | stance | 4 | +12% | +82% | 4 of 4 |
| Early | control | 8 | +23% | +65% | 7 of 8 |
| Early | finisher | 16 | +32% | +60% | 10 of 16 |
| Mid | stance | 2 | +12% | +86% | 2 of 2 |
| Mid | control | 2 | +30% | +70% | 2 of 2 |
| Mid | finisher | 15 | +41% | +79% | 8 of 15 |
| Late | stance | 2 | +30% | +148% | 2 of 2 |
| Late | control | 1 | +38% | +102% | 1 of 1 |
| Late | finisher | 15 | +58% | +118% | 10 of 15 |
| End | stance | 2 | +44% | +172% | 2 of 2 |
| End | control | 1 | +56% | +137% | 1 of 1 |
| End | finisher | 15 | +93% | +147% | 2 of 15 |

## Applied (2026-12-10, owner: "apply them")

The tables above are the run **before** these changes. Ability worth after, from partial reruns (Mid / Late / End):

| Dao | Change | Before | After |
| --- | --- | --- | --- |
| Spear | Unity cap 5× → ½× attack; third strike ignores half the armour, not all | +61 / +82 / +271 | +31 / +22 / +33 |
| Shield | The Wall: halves the first hit from each foe, at most once every 12 s | +85 / +59 / +43 | +39 / +39 / +31 |
| Fan | Unity sends back a quarter of attack, not half | +43 / +41 / +51 | +14 / +21 / +25 |
| Sword | Unity ignores a quarter of armour, not half | +46 / +54 / +62 | +9 / +17 / +23 |
| Soul | 15/25/35 → 10/18/25 | +82 / +59 / +47 | +65 / +35 / +33 |
| Painting | 50/75/100% → 30/45/60% | +42 / +47 / +63 | +36 / +31 / +41 |
| Palm | 6/9/12% → 4/6/8% | +54 / +53 / +61 | +38 / +28 / +48 |
| Fire | 15/25/35% → 10/17/25% | +40 / +43 / +58 | +31 / +23 / +38 |
| Earth | Unity 0.5% → 0.25% of health | +37 / +34 / +59 | +31 / +31 / +43 |
| Lightning | Unity re-fork 1 in 2 → 1 in 3 | +30 / +39 / +64 | +28 / +42 / +51 |
| Tribulation | cap 3× → 1.5× attack | – / – / +61 | – / – / +51 |
| Fist | the fist path's weapons count as an empty hand | −70 / −85 / −27 | +42 / +25 / +31 |
| Staff | 25/35/50%, Unity stun 1.5 s | +8 / +8 / −2 | +18 / +20 / +12 |
| Music | 25/35/50% | +4 / +6 / +14 | +29 / +34 / +34 |
| Bow | holds for the first three strikes | +9 / +9 / +5 | +14 / +20 / +6 |
| Ice | 5/7/10% a stack | +11 / −1 / +16 | +14 / +14 / +26 |
| Karma | 15/22/30% | – / +5 / +15 | – / +3 / +34 |
| Crystal | also your root's elements | 0 / 0 / 0 | +18 / +2 / +17 |
| Water | flows around the first hit from each foe | 0 / 0 / 0 | +18 / +6 / +3 |
| Blood | +2/3/4% lifesteal of its own | 0 | not measurable (the sim does not count healing) |
| Cooking | a meal heals its amount + 10% of max health | 0 | not measurable (same) |

Weapon moves: stance buffs doubled; stuns land 70% of a realm strike on top (Red Sand Saber Scripture 60%); finishers pay 40% more a point to True Immortal; Fan finishers' share 0.6 → 1.3. Median gain over plain strikes, Early → End: stances +24% → +93%, stuns +43% → +103%, finishers +38% → +97% (plain arts +60% → +172%).

Still above the band: Soul at Mid (its path is weak; lift the path before trimming more). Still low: Bow at End, Water at Late and End. Healing (Blood, Cooking, Life) needs a sim measure that counts it.
