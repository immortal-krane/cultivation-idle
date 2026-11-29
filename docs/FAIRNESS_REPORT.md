# Fairness Report

> **Generated file.** Produced by `npm run fairness` (roadmap stage 47, Fairer balance). Do not edit by hand.

Generated 2026-11-29T21:32:13.260Z (799 s simulating). It measures; nothing in the game is changed by it.

The bot is the balance bot (src/engine/balance/sim.ts): it meditates on the best route, pushes Dao bottlenecks, waits out injuries and toxicity, and tries each breakthrough at the peak. It keeps its starter manual and never hunts, crafts or joins a sect, so read hours against each other, not as a player's.

## Findings

- Roots: at Spirit Severing the Heavenly Root takes 30.3 h, the Human 57.0 h (×1.9), the slowest ordinary grade 84.0 h (×2.8). Target: rare roots up to about ×2.
- Roots that did not reach Body Integration in 160 hours (median): Heavenly (wood, purity 78); Variant (wind, purity 78); Earth (wood, fire, purity 68); Human (3, purity 65); Mixed (4, purity 65); Pseudo (5, purity 65); Human, worst roll (purity 30); Pseudo, worst roll (purity 30).
- Luck: to Spirit Severing, the unluckiest of 40 seeds took ×1.38 the median (1 in 10: ×1.21).
- Failure streaks: median longest 5, worst 9 in a row.
- Paths in a hunt: weakest Gun Cultivation ×0.60 of the median, strongest Kuilei Cultivation ×1.59.
- Arts: slotted arts add 198% to a hunt on average, 26% to a world boss assault, 131% to a blow on a secret realm's floor.
- No thin realm: every realm has 3 or more beasts and a dungeon, and none goes two realms running without a new recipe.
- The daily pill last changes at Golden Immortal (Heavenly Dao Pill); disciples reach Beyond Creation behind a cultivator at True Eternity.
- Sect contribution: the slowest rank is Grand Elder, about 181 missions from the rank below.
- Soul cultivation: all nine ranks take about 4160 hours of nurturing; section 9 gives each rank's share of its realm and what it gives.
- Later lives: Core Formation took 3.5 h in a first life and 1.9 h in a tenth (×0.54).

## 1. Spirit roots

30 seeds each, up to 160 hours, the prepared bot (realm gear, the realm's breakthrough pill and tribulation supplies). Each root takes the starter manual creation ranks first for it. Median hours to reach each realm, and the speed of the root itself (count and purity, before the manual).

| Root | Speed | Manual | Qi Refining | Foundation Establishment | Core Formation | Nascent Soul | Spirit Severing | Void Refinement | Body Integration | Breakthroughs failed |
|---|---|---|---|---|---|---|---|---|---|---|
| Heavenly (wood, purity 78) | ×1.28 | Azure Wood Scripture | 13 min | 48 min | 3.0 h | 14.1 h | 30.3 h | 102.4 h | — | 60% |
| Variant (wind, purity 78) | ×1.28 | Azure Wood Scripture | 13 min | 48 min | 3.1 h | 14.2 h | 30.8 h | 105.5 h | — | 61% |
| Earth (wood, fire, purity 68) | ×0.84 | Azure Wood Scripture | 14 min | 57 min | 3.2 h | 19.2 h | 45.8 h | 138.6 h | — | 64% |
| Human (3, purity 65) | ×0.64 | Azure Wood Scripture | 15 min | 1.1 h | 3.6 h | 24.1 h | 57.0 h | — | — | 62% |
| Mixed (4, purity 65) | ×0.55 | Azure Wood Scripture | 15 min | 1.2 h | 3.8 h | 29.8 h | 77.4 h | — | — | 58% |
| Pseudo (5, purity 65) | ×0.50 | Azure Wood Scripture | 16 min | 1.3 h | 4.3 h | 32.2 h | 84.0 h | — | — | 71% |
| Human, worst roll (purity 30) | ×0.44 | Azure Wood Scripture | 17 min | 1.3 h | 4.4 h | 38.6 h | 86.8 h | — | — | 62% |
| Pseudo, worst roll (purity 30) | ×0.35 | Azure Wood Scripture | 18 min | 1.7 h | 5.4 h | 45.7 h | 115.9 h | — | — | 71% |

Times against the Human Root (the common one), at the last realm every root reached:

| Root | Spirit Severing | Against Human |
|---|---|---|
| Heavenly (wood, purity 78) | 30.3 h | ×0.53 |
| Variant (wind, purity 78) | 30.8 h | ×0.54 |
| Earth (wood, fire, purity 68) | 45.8 h | ×0.80 |
| Human (3, purity 65) | 57.0 h | ×1.00 |
| Mixed (4, purity 65) | 77.4 h | ×1.36 |
| Pseudo (5, purity 65) | 84.0 h | ×1.47 |
| Human, worst roll (purity 30) | 86.8 h | ×1.52 |
| Pseudo, worst roll (purity 30) | 115.9 h | ×2.03 |

## 2. Unlucky runs

Human Root, prepared bot, 40 seeds. A failed breakthrough already adds 5% to the next try, up to 25% (the Foundation wall has its own rule), and a success resets it.

| Realm | Median | Unlucky (1 in 10) | Worst | Worst ÷ median |
|---|---|---|---|---|
| Qi Refining | 15 min | 20 min | 45 min | ×3.05 |
| Foundation Establishment | 1.1 h | 1.2 h | 1.6 h | ×1.55 |
| Core Formation | 3.6 h | 4.8 h | 5.3 h | ×1.50 |
| Nascent Soul | 24.1 h | 27.8 h | 34.6 h | ×1.44 |
| Spirit Severing | 56.7 h | 68.5 h | 78.0 h | ×1.38 |

Longest run of failed breakthroughs in a row: median 5, 1 in 10 6, worst 9.

## 3. What preparing is worth

Human Root, 10 seeds, median hours. "meditation" brings nothing; "prepared" brings gear, the realm's pill and tribulation supplies.

| Realm | Meditation | Prepared | Saved |
|---|---|---|---|
| Qi Refining | 15 min | 15 min | 0% |
| Foundation Establishment | 1.1 h | 1.1 h | 7% |
| Core Formation | 26.3 h | 3.4 h | 87% |
| Nascent Soul | — | 25.2 h | — |
| Spirit Severing | — | 59.4 h | — |

What one breakthrough asks you to make, and the crafting time for it (the time at the bench, not gathering the inputs):

| To reach | Pill | Warding talismans | Craft time |
|---|---|---|---|
| Qi Refining | — | — | — |
| Foundation Establishment | Foundation Establishment Pill | — | 0 min |
| Core Formation | Golden Core Condensing Pill | 5 | 1 min |
| Nascent Soul | Soul Condensation Pill | 9 | 2 min |
| Spirit Severing | Spirit Severing Pill | 12 | 2 min |
| Void Refinement | Void Crossing Pill | 18 | 3 min |
| Body Integration | Voidtouched Ascension Pill | 33 | 6 min |
| Great Ascension | Voidtouched Ascension Pill | 38 | 7 min |
| Earth Immortal | Ascendant Ascension Pill | 43 | 7 min |
| Heaven Immortal | Jade Immortal Ascension Pill | 48 | 8 min |
| True Immortal | Jade Immortal Ascension Pill | 53 | 9 min |
| Golden Immortal | Void-Forged Ascension Pill | 58 | 10 min |
| Immortal Lord | Void-Forged Ascension Pill | 63 | 11 min |
| Immortal King | Dao-Marked Ascension Pill | 68 | 12 min |
| Immortal Emperor | Dao-Marked Ascension Pill | 73 | 12 min |
| Immortal Venerate | Ageless Ascension Pill | 78 | 13 min |
| Dao Ancestor | Ageless Ascension Pill | 83 | 14 min |

Past Dao Ancestor every tribulation asks 83 talismans, and the high-grade pills (one forged tier every realm or two) carry on.

## 4. Every fighting path in a hunt

A cultivator of each path, geared for the realm (its own weapon, the realm's robe and treasure, path at 60% of the realm's skill cap with every art it opens), hunts an ordinary beast of the realm for ten minutes. Damage a minute, counted in whole beasts; † died.

| Path | Qi Refining | Core Formation | Spirit Severing | Body Integration | Earth Immortal | True Immortal | Immortal Lord | Immortal Emperor | Dao Ancestor |
|---|---|---|---|---|---|---|---|---|---|
| Jian Cultivation | 3.0 | 0.3 | 0.8 | shut | 0.9 | 0.6 | 0.3 † | 0.3 † | 0.2 † |
| Dao Cultivation | 6.2 | 1.0 | 0.7 | shut | 0.9 | 0.6 | 0.3 | 0.3 | 0.2 † |
| Qiang Cultivation | 7.1 | 1.0 | 0.7 | shut | 0.8 | 0.5 | 0.3 † | 0.3 † | 0.2 † |
| Gun Cultivation | 3.0 | 0.3 | 0.4 | shut | 0.5 | 0.3 | 0.2 | 0.2 | 0.1 † |
| Bian Cultivation | 7.2 | 0.8 | 0.8 | shut | 0.8 † | 0.5 † | 0.3 † | 0.3 † | 0.2 † |
| Shan Cultivation | 6.6 | 0.8 | 0.8 | shut | 0.7 † | 0.5 † | 0.3 † | 0.3 † | 0.2 † |
| Gong Cultivation | 7.7 | 1.2 | 0.9 | shut | 0.9 † | 0.6 † | 0.3 † | 0.3 † | 0.2 † |
| Kuilei Cultivation | 7.6 | 1.1 | 0.9 | shut | 1.2 | 0.8 | 0.6 † | 0.6 † | 0.5 † |
| Hua Cultivation | 7.7 | 1.0 | 0.8 | shut | 0.7 † | 0.5 † | 0.3 † | 0.2 † | 0.2 † |
| Shu Cultivation | 7.6 | 1.0 | 0.8 | shut | 0.7 † | 0.5 | 0.3 † | 0.3 † | 0.2 † |
| Quan Cultivation | 3.1 | 0.5 | 0.4 | shut | 0.5 | 0.3 | 0.2 | 0.2 | 0.1 |
| Soul Cultivation | 6.2 | 0.7 | 0.8 | shut | 0.5 † | 0.3 † | 0.2 † | 0.2 † | 0.1 † |
| Five Elements Spellcraft | 4.4 | 1.0 | 0.9 | shut | 0.8 † | 0.5 † | 0.4 † | 0.3 † | 0.2 † |
| Poison & Gu Arts | 5.4 | 1.1 | 1.0 | shut | 1.0 † | 0.7 | 0.5 † | 0.4 † | 0.3 † |
| Formation Combat | 4.4 | 0.7 | 0.6 | shut | 0.6 † | 0.4 | 0.3 † | 0.2 † | 0.1 † |

Compared where the median path deals a beast's worth in five minutes: Qi Refining, Core Formation, Spirit Severing, Earth Immortal, True Immortal, Immortal Lord, Immortal Emperor. Past those the bot's plain gear is the wall for every path (a player carries Daos, legacy and much more).

Each path against the median path (damage a minute, median over the realms):

Gun Cultivation ×0.60, Quan Cultivation ×0.64, Soul Cultivation ×0.69 (died 4×), Formation Combat ×0.79 (died 3×), Shan Cultivation ×0.94 (died 4×), Hua Cultivation ×0.94 (died 4×), Bian Cultivation ×1.00 (died 4×), Shu Cultivation ×1.00 (died 3×), Qiang Cultivation ×1.02 (died 2×), Five Elements Spellcraft ×1.03 (died 4×), Dao Cultivation ×1.09, Gong Cultivation ×1.13 (died 4×), Jian Cultivation ×1.13 (died 2×), Poison & Gu Arts ×1.25 (died 3×), Kuilei Cultivation ×1.59 (died 2×).

## 5. What arts are worth in each kind of fight

A cultivator at Spirit Severing, with their arts slotted and with none. Hunts use the real combat engine. World bosses, rivals and the other quick fights count a share of your arts (systems/rivals.ts, duelArts), measured from a full set of the arts a path teaches itself; a secret realm's floors count them whole.

| Path | Hunt, arts | Hunt, none | Arts add | World boss share, arts | World boss share, none | Arts add | Secret realm floor, arts add |
|---|---|---|---|---|---|---|---|
| Jian Cultivation | 0.8 | 0.2 | 287% | 1.95% | 1.57% | 24% | 119% |
| Dao Cultivation | 0.7 | 0.2 | 228% | 2.03% | 1.64% | 23% | 117% |
| Qiang Cultivation | 0.7 | 0.2 | 311% | 1.67% | 1.32% | 26% | 132% |
| Gun Cultivation | 0.4 | 0.2 | 106% | 2.00% | 1.55% | 29% | 144% |
| Bian Cultivation | 0.8 | 0.3 | 186% | 2.44% | 1.93% | 26% | 132% |
| Shan Cultivation | 0.8 | 0.2 | 245% | 1.75% | 1.41% | 24% | 122% |
| Gong Cultivation | 0.9 | 0.2 | 318% | 1.84% | 1.43% | 29% | 145% |
| Kuilei Cultivation | 0.9 | 0.5 | 84% | 1.84% | 1.45% | 28% | 138% |
| Hua Cultivation | 0.8 | 0.3 | 234% | 2.00% | 1.56% | 28% | 140% |
| Shu Cultivation | 0.8 | 0.3 | 208% | 2.04% | 1.61% | 27% | 134% |
| Quan Cultivation | 0.4 | 0.2 | 81% | 2.38% | 1.81% | 32% | 159% |
| Soul Cultivation | 0.8 | 0.3 | 160% | 1.72% | 1.36% | 26% | 130% |
| Five Elements Spellcraft | 0.9 | 0.2 | 269% | 1.96% | 1.46% | 34% | 170% |
| Poison & Gu Arts | 1.0 | 0.7 | 50% | 1.65% | 1.36% | 21% | 105% |
| Formation Combat | 0.6 | 0.2 | 208% | 1.55% | 1.34% | 16% | 80% |

## 6. Coming back after a rebirth

Human Root, 4 seeds, prepared bot, no imprints spent. Median hours of the new life to each realm (up to 200 h).

| Life | Qi Refining | Foundation Establishment | Core Formation | Nascent Soul | Spirit Severing | Void Refinement | Body Integration |
|---|---|---|---|---|---|---|---|
| First life | 15 min | 1.1 h | 3.5 h | 28.3 h | 91.9 h | 151.8 h | — |
| After a short first life (30 h) | 15 min | 1.6 h | 3.4 h | 24.3 h | 56.7 h | 173.9 h | — |
| After a long first life (150 h) | 15 min | 1.1 h | 3.8 h | 29.1 h | 66.4 h | 196.8 h | — |

## 7. Content by realm

What each open realm has to do. Recipes count those that open at the realm (by realm requirement, or by skill level between the last realm's cap and this one's).

| Realm | Beasts | Bosses | Dungeons | Secret realms | World bosses | Recipes | Daily pill | Disciples reach |
|---|---|---|---|---|---|---|---|---|
| Grade 1 · Body Tempering | 6 | 0 | 1 | 1 | 0 | 86 | Qi Gathering Pill | Spirit Severing |
| Grade 2 · Qi Refining | 10 | 2 | 3 | 2 | 1 | 81 | Base Consolidation Pill | Spirit Severing |
| Grade 3 · Foundation Establishment | 21 | 3 | 4 | 2 | 1 | 75 | Purity Refining Pill | Spirit Severing |
| Grade 4 · Core Formation | 18 | 7 | 3 | 2 | 1 | 71 | Thunder-Warding Pill | Spirit Severing |
| Grade 5 · Nascent Soul | 17 | 6 | 2 | 1 | 1 | 66 | Heart-Calming Pill | Spirit Severing |
| Grade 6 · Spirit Severing | 12 | 2 | 1 | 1 | 0 | 30 | Bodhi Insight Pill | Spirit Severing |
| Grade 7 · Void Refinement | 12 | 2 | 1 | 1 | 1 | 45 | Bodhi Insight Pill | Void Refinement |
| Grade 8 · Body Integration | 12 | 2 | 1 | 1 | 0 | 1 | Bodhi Insight Pill | Body Integration |
| Grade 9 · Great Ascension | 12 | 2 | 1 | 1 | 1 | 19 | Cloudsea Marrow Pill | Great Ascension |
| Earth Immortal | 12 | 2 | 1 | 1 | 1 | 51 | Cloudsea Marrow Pill | Great Ascension |
| Heaven Immortal | 14 | 3 | 1 | 1 | 0 | 3 | Cloudsea Marrow Pill | Great Ascension |
| True Immortal | 7 | 1 | 1 | 1 | 1 | 19 | Cloudsea Marrow Pill | Earth Immortal |
| Golden Immortal | 7 | 1 | 1 | 1 | 0 | 30 | Heavenly Dao Pill | Heaven Immortal |
| Immortal Lord | 7 | 1 | 1 | 1 | 1 | 22 | Heavenly Dao Pill | True Immortal |
| Immortal King | 7 | 1 | 1 | 1 | 0 | 1 | Heavenly Dao Pill | Golden Immortal |
| Immortal Emperor | 7 | 1 | 1 | 1 | 1 | 50 | Heavenly Dao Pill | Immortal Lord |
| Immortal Venerate | 7 | 1 | 1 | 1 | 1 | 0 | Heavenly Dao Pill | Immortal King |
| Dao Ancestor | 10 | 2 | 1 | 1 | 1 | 19 | Heavenly Dao Pill | Immortal Emperor |
| Dao Sovereign | 9 | 1 | 1 | 1 | 0 | 31 | Heavenly Dao Pill | Immortal Venerate |
| Dao Emperor | 7 | 1 | 1 | 1 | 1 | 21 | Heavenly Dao Pill | Dao Ancestor |
| Dao Supreme | 8 | 2 | 1 | 1 | 0 | 21 | Heavenly Dao Pill | Dao Sovereign |
| Heavenly Transcendent | 9 | 1 | 1 | 1 | 0 | 0 | Heavenly Dao Pill | Dao Emperor |
| Fate Severing | 7 | 1 | 1 | 1 | 1 | 21 | Heavenly Dao Pill | Dao Supreme |
| Eternal Sovereign | 8 | 2 | 1 | 1 | 0 | 21 | Heavenly Dao Pill | Heavenly Transcendent |
| Primordial Monarch | 9 | 1 | 1 | 1 | 0 | 0 | Heavenly Dao Pill | Fate Severing |
| Primordial Emperor | 7 | 1 | 2 | 1 | 1 | 21 | Heavenly Dao Pill | Eternal Sovereign |
| Chaos Sovereign | 8 | 2 | 1 | 1 | 0 | 21 | Heavenly Dao Pill | Primordial Monarch |
| Chaos Emperor | 9 | 1 | 1 | 1 | 0 | 0 | Heavenly Dao Pill | Primordial Emperor |
| Chaos Supreme | 7 | 1 | 1 | 1 | 1 | 21 | Heavenly Dao Pill | Chaos Sovereign |
| Origin Lord | 8 | 2 | 1 | 1 | 0 | 21 | Heavenly Dao Pill | Chaos Emperor |
| Origin Sovereign | 9 | 1 | 1 | 1 | 0 | 0 | Heavenly Dao Pill | Chaos Supreme |
| Origin Emperor | 7 | 1 | 1 | 1 | 1 | 21 | Heavenly Dao Pill | Origin Lord |
| Genesis Supreme | 8 | 2 | 1 | 1 | 0 | 21 | Heavenly Dao Pill | Origin Sovereign |
| Boundless Transcendent | 9 | 1 | 1 | 1 | 0 | 0 | Heavenly Dao Pill | Origin Emperor |
| Eternal Origin | 7 | 1 | 1 | 1 | 1 | 21 | Heavenly Dao Pill | Genesis Supreme |
| Nameless One | 8 | 2 | 1 | 1 | 0 | 21 | Heavenly Dao Pill | Boundless Transcendent |
| Void Walker | 5 | 1 | 1 | 1 | 0 | 0 | Heavenly Dao Pill | Eternal Origin |
| Abyssal Origin | 5 | 1 | 1 | 1 | 1 | 21 | Heavenly Dao Pill | Nameless One |
| Unbound Existence | 5 | 1 | 1 | 1 | 0 | 21 | Heavenly Dao Pill | Void Walker |
| Beyond Creation | 5 | 1 | 1 | 1 | 0 | 0 | Heavenly Dao Pill | Abyssal Origin |
| The Unwritten | 5 | 1 | 1 | 1 | 1 | 21 | Heavenly Dao Pill | Unbound Existence |
| True Eternity | 5 | 1 | 1 | 1 | 0 | 21 | Heavenly Dao Pill | Beyond Creation |

Disciples: ordinary disciples climb to Spirit Severing plus one realm for each expansion of the grounds (three expansions shown), and past that to 2 realms behind you, never past you. The daily pill last changes at Golden Immortal.

## 8. Sect contribution

Missions refill the moment one is done, so what a rank costs is missions. The average mission pays by the realm you are at, over the board's mix (hunts, gathering, deliveries, cultivation, dungeons). Measured at the realm each rank first asks for.

| Rank | Realm it asks | Contribution from the rank below | Average mission pays | Missions |
|---|---|---|---|---|
| Outer Disciple | Body Tempering | 200 | 83 | 3 |
| Inner Disciple | Qi Refining | 800 | 141 | 6 |
| Core Disciple | Foundation Establishment | 4,000 | 200 | 21 |
| Elder | Core Formation | 20,000 | 344 | 59 |
| Grand Elder | Nascent Soul | 95,000 | 527 | 181 |
| Supreme Elder | Body Integration | 230,000 | 1,310 | 176 |
| Sect Protector | Heaven Immortal | 400,000 | 2,443 | 164 |
| Sect Ancestor | Immortal Lord | 550,000 | 3,926 | 141 |

## 9. Soul cultivation

Hours of Soul Nurturing for each rank (four stages, a Stable soul, no method), against the hours a well-built cultivator with a Human Root spends cultivating the realm the rank asks for (data/realms.ts, PACE_STAGE_DAYS). Nurturing takes meditation's place, so its hours are hours off qi. What it gives is at the rank's peak, with the War method's focus as an example.

| Rank | Realm it asks | Nurturing | That realm | Share | Vitality and tribulation resistance | War focus attack |
|---|---|---|---|---|---|---|
| Soul Sensing | Core Formation | 20 min | 16.3 h | 2% | +11% | +13% |
| Spirit Gathering | Core Formation | 30 min | 16.3 h | 3% | +17% | +21% |
| Sea Opening | Core Formation | 40 min | 16.3 h | 4% | +23% | +28% |
| Awakened Soul | Nascent Soul | 4.6 h | 65.1 h | 7% | +29% | +36% |
| Condensed Soul | Spirit Severing | 13.7 h | 195.3 h | 7% | +35% | +43% |
| Soul Lamp | Body Integration | 41.0 h | 586.0 h | 7% | +41% | +51% |
| Divine Soul | Great Ascension | 54.7 h | 781.4 h | 7% | +47% | +58% |
| Primordial Spirit | Heaven Immortal | 82.0 h | 1172.0 h | 7% | +53% | +66% |
| Yang Spirit | Golden Immortal | 109.4 h | 1562.7 h | 7% | +59% | +73% |
| Immortal Soul | Immortal King | 136.7 h | 1953.4 h | 7% | +65% | +81% |
| Dao Soul | Immortal Emperor | 164.1 h | 2344.1 h | 7% | +71% | +88% |
| Eternal Soul | Dao Ancestor | 218.8 h | 3125.4 h | 7% | +77% | +96% |
| Soul Palace | Dao Sovereign | 222.2 h | 3516.1 h | 6% | +83% | +103% |
| World Soul | Primordial Monarch | 366.7 h | 5860.2 h | 6% | +89% | +111% |
| Chaos Soul | Chaos Sovereign | 444.4 h | 6641.5 h | 7% | +95% | +118% |
| Origin Soul | Origin Lord | 577.8 h | 7813.6 h | 7% | +101% | +126% |
| Unbound Soul | Boundless Transcendent | 722.2 h | 9376.3 h | 8% | +107% | +133% |
| True Self | True Eternity | 1000.0 h | 12501.7 h | 8% | +113% | +141% |

## 10. Later lives

Human Root, 4 seeds, prepared bot. Every earlier life ends at late Void Refinement with a built abode, skills in the sixties and Daos at level 3, and its imprints are bought in the order a reviewing player gave (the abode first, then what carries skills over). Median hours of the life to each realm.

| Life | Qi Refining | Foundation Establishment | Core Formation | Nascent Soul | Spirit Severing |
|---|---|---|---|---|---|
| Life 1 | 15 min | 1.1 h | 3.5 h | 28.3 h | 50.3 h |
| Life 2 | 18 min | 1.0 h | 2.4 h | 20.8 h | 50.2 h |
| Life 5 | 11 min | 43 min | 1.6 h | 10.2 h | 24.6 h |
| Life 10 | 10 min | 41 min | 1.9 h | 9.2 h | 19.1 h |
