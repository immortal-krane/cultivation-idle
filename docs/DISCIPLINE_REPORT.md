# Discipline report

Written by scripts/discipline-report.test.ts for docs/CHALLENGE-RUNS-PLAN.md. Human root (3 elements, purity 60), sword path, a prepared player (realm gear, breakthrough pills, tribulation supplies).

Measured 2026-12-05. Runs: `npx vitest run scripts/discipline-report.test.ts --mode disciplines` with DISC_ONLY (climb, general, arts), DISC_UNTIL, DISC_VARIANTS, DISC_ARTS_REALM and DISC_OUT.

## 1. Hours to Grade 5 · Nascent Soul, 40 seeds each

Cap 80 h. Median, the slowest quarter (75th percentile) and the worst seed; "x None" is the median against no discipline.

| Discipline | Reached | Median | 75th | Worst | x None | Tribulations lost (all seeds) | Breakthroughs failed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| None (luck 50) | 40/40 | 25.5 h | 27.4 h | 32.2 h | 1.00 | 1 | 201 |
| No Star (luck 0, misfortune +20%) | 39/40 | 24.7 h | 26.5 h | 73.3 h | 0.97 | 42 | 334 |
| No Star without the misfortune bonus | 38/40 | 28.2 h | 29.4 h | 38.7 h | 1.11 | 41 | 302 |
| Bare Hands (no gear) | 40/40 | 27.1 h | 29.6 h | 47.2 h | 1.06 | 9 | 228 |

## 1b. Hours to Grade 6 · Spirit Severing, 40 seeds each

Cap 300 h. Median, the slowest quarter (75th percentile) and the worst seed; "x None" is the median against no discipline.

| Discipline | Reached | Median | 75th | Worst | x None | Tribulations lost (all seeds) | Breakthroughs failed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| None (luck 50) | 40/40 | 60.8 h | 68.2 h | 120.1 h | 1.00 | 1 | 334 |
| No Star without the misfortune bonus | 39/40 | 73.9 h | 82.6 h | 213.0 h | 1.22 | 177 | 682 |
| Bare Hands (no gear) | 40/40 | 66.2 h | 76.0 h | 96.3 h | 1.09 | 13 | 366 |

## 2. The Fallen Divine General, by path

A 15-minute fight in the real combat engine at each stage of Grade 5 · Nascent Soul, with realm gear and with none (Bare Hands). "won 3:20" is the first kill; "lost" is a defeat; "—" is neither in 15 minutes.

| Path | Stage 1 geared | Stage 1 bare | Stage 2 geared | Stage 2 bare | Stage 3 geared | Stage 3 bare | Stage 4 geared | Stage 4 bare |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| jian | won 2:40 | lost | won 2:30 | lost | won 2:10 | lost | won 2:10 | lost |
|  | bare, later: Grade 6 · Spirit Severing: won 3:10, Grade 7 · Void Refinement: won 0:30 |
| dao | won 2:50 | lost | won 2:20 | lost | won 2:10 | lost | won 2:10 | lost |
|  | bare, later: Grade 6 · Spirit Severing: won 2:50, Grade 7 · Void Refinement: won 0:10 |
| qiang | won 3:20 | lost | won 2:40 | lost | won 2:20 | lost | won 2:10 | lost |
|  | bare, later: Grade 6 · Spirit Severing: won 4:40, Grade 7 · Void Refinement: won 0:20 |
| gun | won 3:10 | lost | won 2:50 | lost | won 2:50 | lost | won 2:50 | lost |
|  | bare, later: Grade 6 · Spirit Severing: won 4:40, Grade 7 · Void Refinement: won 0:20 |
| bian | won 2:10 | lost | won 2:00 | lost | won 2:00 | lost | won 1:30 | lost |
|  | bare, later: Grade 6 · Spirit Severing: won 4:30, Grade 7 · Void Refinement: won 0:20 |
| shan | won 2:00 | lost | won 2:00 | lost | won 1:50 | lost | won 1:40 | lost |
|  | bare, later: Grade 6 · Spirit Severing: won 4:00, Grade 7 · Void Refinement: won 0:20 |
| quan | won 2:50 | won 8:10 | won 2:20 | won 6:50 | won 2:20 | won 6:20 | won 2:20 | won 5:20 |
|  | bare, later: Grade 6 · Spirit Severing: won 1:30, Grade 7 · Void Refinement: won 0:10 |
| gong | won 2:00 | lost | won 2:00 | lost | won 1:50 | lost | won 1:40 | lost |
|  | bare, later: Grade 6 · Spirit Severing: won 4:30, Grade 7 · Void Refinement: won 0:20 |
| kuilei | won 2:00 | lost | won 2:00 | lost | won 1:50 | lost | won 2:00 | lost |
|  | bare, later: Grade 6 · Spirit Severing: won 3:10, Grade 7 · Void Refinement: won 0:10 |
| hua | won 1:20 | lost | won 1:20 | lost | won 1:10 | lost | won 1:10 | lost |
|  | bare, later: Grade 6 · Spirit Severing: won 3:10, Grade 7 · Void Refinement: won 0:20 |
| shu | won 1:40 | lost | won 1:30 | lost | won 1:30 | lost | won 1:30 | lost |
|  | bare, later: Grade 6 · Spirit Severing: won 6:50, Grade 7 · Void Refinement: won 0:50 |

## 3. Self-Taught: arts to level 50, and path XP across the 24 beasts of Grade 3 · Foundation Establishment

Arts: how many of the path's arts usable at Foundation open by level 50, and how many of those are innate (learned by walking the path). Path XP a minute, summed over a 10-minute fight with each Foundation beast at its own stage, with every art and with innate arts only; "lost" counts the beasts that beat the bot.

| Path | Arts to 50 | Innate | XP/min, all arts | XP/min, innate only | Innate x all |
| --- | --- | --- | --- | --- | --- |
| jian | 15 | 9 | 4628 (lost 6) | 4558 (lost 7) | 0.98 |
| dao | 11 | 9 | 29586 (lost 0) | 29586 (lost 0) | 1.00 |
| qiang | 11 | 9 | 32530 (lost 0) | 32530 (lost 0) | 1.00 |
| gun | 11 | 9 | 20960 (lost 0) | 20960 (lost 0) | 1.00 |
| bian | 11 | 9 | 38803 (lost 0) | 37900 (lost 0) | 0.98 |
| shan | 11 | 9 | 34458 (lost 0) | 30258 (lost 0) | 0.88 |
| quan | 15 | 9 | 28562 (lost 0) | 28562 (lost 0) | 1.00 |
| gong | 12 | 9 | 46704 (lost 0) | 43927 (lost 0) | 0.94 |
| kuilei | 12 | 9 | 43651 (lost 0) | 38796 (lost 0) | 0.89 |
| hua | 12 | 9 | 48899 (lost 0) | 43521 (lost 0) | 0.89 |
| shu | 12 | 9 | 48020 (lost 0) | 42563 (lost 0) | 0.89 |

## 3b. Self-Taught: arts to level 50, and path XP across the 23 beasts of Grade 5 · Nascent Soul

Arts: how many of the path's arts usable at Foundation open by level 50, and how many of those are innate (learned by walking the path). Path XP a minute, summed over a 10-minute fight with each Foundation beast at its own stage, with every art and with innate arts only; "lost" counts the beasts that beat the bot.

| Path | Arts to 50 | Innate | XP/min, all arts | XP/min, innate only | Innate x all |
| --- | --- | --- | --- | --- | --- |
| jian | 21 | 13 | 250044 (lost 2) | 226354 (lost 2) | 0.91 |
| dao | 18 | 13 | 235233 (lost 1) | 217924 (lost 1) | 0.93 |
| qiang | 17 | 13 | 209380 (lost 2) | 198014 (lost 2) | 0.95 |
| gun | 17 | 13 | 212213 (lost 1) | 203182 (lost 1) | 0.96 |
| bian | 19 | 15 | 281845 (lost 1) | 295111 (lost 2) | 1.05 |
| shan | 17 | 13 | 308984 (lost 2) | 284549 (lost 1) | 0.92 |
| quan | 22 | 13 | 241912 (lost 1) | 233092 (lost 1) | 0.96 |
| gong | 18 | 13 | 319458 (lost 2) | 308612 (lost 3) | 0.97 |
| kuilei | 18 | 13 | 345174 (lost 1) | 315005 (lost 1) | 0.91 |
| hua | 18 | 13 | 389769 (lost 2) | 355330 (lost 2) | 0.91 |
| shu | 18 | 13 | 366289 (lost 2) | 366289 (lost 2) | 1.00 |

