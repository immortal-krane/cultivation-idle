// Melvor/RuneScape-style XP curve. Levels go to 120; the effective cap depends on the player's realm.

export const MAX_LEVEL = 120;
const PAST_99 = 98;

const XP_TABLE: number[] = (() => {
  const table = [0, 0]; // index = level; level 1 requires 0 xp
  let points = 0;
  for (let lvl = 1; lvl < MAX_LEVEL; lvl++) {
    // Past 99 the cost of a level doubles every fourteen levels, not seven. At seven, the last twenty-one
    // levels took about 230 hours of gathering against about 85 for the first ninety-nine (O_foR_LiL_olD).
    const exponent = lvl <= PAST_99 ? lvl / 7 : PAST_99 / 7 + (lvl - PAST_99) / 14;
    points += Math.floor(lvl + 300 * Math.pow(2, exponent));
    table.push(Math.floor(points / 4));
  }
  return table;
})();

export function xpForLevel(level: number): number {
  return XP_TABLE[Math.max(1, Math.min(MAX_LEVEL, level))];
}

/** Level from total xp, clamped to `cap`. XP above the cap is kept, not lost. */
export function levelFromXp(xp: number, cap = MAX_LEVEL): number {
  let level = 1;
  while (level < cap && xp >= XP_TABLE[level + 1]) level++;
  return level;
}

/** Progress (0..1) toward the next level; 1 when capped. */
export function levelProgress(xp: number, cap = MAX_LEVEL): number {
  const level = levelFromXp(xp, cap);
  if (level >= cap) return 1;
  const cur = XP_TABLE[level];
  const next = XP_TABLE[level + 1];
  return (xp - cur) / (next - cur);
}

// Comprehension (per-action mastery) uses a gentler curve capped at 99.
export const MAX_COMPREHENSION = 99;

export function comprehensionFromXp(xp: number): number {
  return levelFromXp(xp * 4, MAX_COMPREHENSION);
}
