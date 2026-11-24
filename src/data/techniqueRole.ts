import type { TechniqueDef } from './types';

// An art's role in its family (data/techniqueFamilies.ts). Apart from the families, so the art list
// itself (data/combat.ts) can use it without a loop between the two files.

export type TechniqueRole = 'strike' | 'flurry' | 'finisher' | 'control' | 'weaken' | 'affliction' | 'stance' | 'guard' | 'mend';

const GUARD_KEYS = new Set(['physiqueFlat', 'qiShieldFlat', 'physiquePct', 'qiShieldPct', 'evasionFlat', 'evasionPct', 'maxHpPct']);

/** What an art is for, read from what it does. The first that fits, in this order. */
export function roleOf(t: TechniqueDef): TechniqueRole {
  if (t.resourceCost === 'all' || t.damagePerResource || t.detonatePerStack || t.chainDamagePerLink) return 'finisher';
  if (t.stunSec) return 'control';
  if (t.shred || t.suppress) return 'weaken';
  if (t.venomStacks || t.dot) return 'affliction';
  if ((t.hits ?? 1) > 1) return 'flurry';
  if (t.damageMult) return 'strike';
  if (t.healPctMaxHp) return 'mend';
  if (t.buff && t.buff.modifiers.every((m) => GUARD_KEYS.has(m.key))) return 'guard';
  if (t.buff) return 'stance';
  return 'strike';
}
