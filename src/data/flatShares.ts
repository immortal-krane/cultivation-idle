import type { Modifier, ModifierKey } from './types';

// A combat stat's flat bonus is worth a great deal at Qi Refining and next to nothing later. The
// Daos learned this first (2026-10-18, Zyrteq): each flat bonus also gives a share of the same stat.
// Bodies do the same now, forged, fused and born alike (Max4 and Mostnongenericname, 2026-10-31),
// so a body chosen early is still worth having at the top of the ladder.

/** The share each flat combat stat brings with it. */
const SHARE_OF: Partial<Record<ModifierKey, ModifierKey>> = {
  physiqueFlat: 'physiquePct',
  qiShieldFlat: 'qiShieldPct',
  soulDefenseFlat: 'soulDefensePct',
  accuracyFlat: 'accuracyPct',
  evasionFlat: 'evasionPct',
  maxQiFlat: 'maxQiPct',
  qiRegenFlat: 'qiRegenPct',
  maxHpFlat: 'maxHpPct',
  attackFlat: 'attackPct',
  hpRegenFlat: 'hpRegenPct',
};

/**
 * The modifiers with a share of the stat beside every flat combat bonus: `pct` per cent of it, added
 * to any share of that stat already there. Vitality regeneration's share is of your vitality a
 * minute (engine/stats.ts), so it comes at a tenth of the others.
 */
export function withShares(mods: Modifier[], pct: number): Modifier[] {
  const out = mods.map((m) => ({ ...m }));
  for (const m of mods) {
    const key = SHARE_OF[m.key];
    if (!key) continue;
    const value = key === 'hpRegenPct' ? pct / 10 : pct;
    const there = out.find((x) => x.key === key);
    if (there) there.value += value;
    else out.push({ key, value });
  }
  return out;
}
