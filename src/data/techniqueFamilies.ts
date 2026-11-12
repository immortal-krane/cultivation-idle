import { TECHNIQUE_LIST } from './combat';
import type { PathId, TechniqueDef } from './types';

/**
 * Families of arts (the technique overhaul, release 4, 2026-11-12).
 *
 * An art belongs to the family of its path and its role: every sword finisher is a chapter of the
 * sword's finishers, oldest first. A new chapter starts with half the mastery of the best earlier
 * chapter you have practised, so moving up to a newer art does not mean the whole grind again
 * (the owner chose "half carries over", 2026-11-11). The older arts are the first chapters because
 * they open first.
 */

export type TechniqueRole = 'strike' | 'flurry' | 'finisher' | 'control' | 'weaken' | 'affliction' | 'stance' | 'guard' | 'mend';

/** How a role is named on a card and in the filters, and the order the filters list them in. */
export const ROLES: Record<TechniqueRole, { name: string; plural: string; line: string }> = {
  strike: { name: 'Strike', plural: 'Strikes', line: 'A single blow.' },
  flurry: { name: 'Flurry', plural: 'Flurries', line: 'Several blows at once.' },
  finisher: { name: 'Finisher', plural: 'Finishers', line: 'Spends what the path has built for one great blow.' },
  control: { name: 'Control', plural: 'Control', line: 'Stuns or binds the foe.' },
  weaken: { name: 'Weakening', plural: 'Weakening', line: 'Breaks the foe’s guard or blunts its blows.' },
  affliction: { name: 'Affliction', plural: 'Afflictions', line: 'Venom, burning and rot that keep on hurting.' },
  stance: { name: 'Stance', plural: 'Stances', line: 'Makes you stronger for a while.' },
  guard: { name: 'Guard', plural: 'Guards', line: 'Makes you harder to hurt for a while.' },
  mend: { name: 'Mending', plural: 'Mending', line: 'Restores your vitality.' },
};
export const ROLE_ORDER = Object.keys(ROLES) as TechniqueRole[];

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

export interface Family {
  key: string;
  path: PathId;
  role: TechniqueRole;
  /** Chapters, oldest first: by realm, then path level, then where the art was written. */
  chapters: string[];
}

function buildFamilies(): { families: Record<string, Family>; of: Record<string, { family: string; chapter: number }> } {
  const families: Record<string, Family> = {};
  const order = new Map(TECHNIQUE_LIST.map((t, i) => [t.id, i]));
  for (const t of TECHNIQUE_LIST) {
    const role = roleOf(t);
    const key = `${t.path}:${role}`;
    (families[key] ??= { key, path: t.path, role, chapters: [] }).chapters.push(t.id);
  }
  const of: Record<string, { family: string; chapter: number }> = {};
  for (const f of Object.values(families)) {
    const byId = (id: string) => TECHNIQUE_LIST[order.get(id)!];
    f.chapters.sort((a, b) => (byId(a).realm ?? 0) - (byId(b).realm ?? 0) || byId(a).pathLevel - byId(b).pathLevel || order.get(a)! - order.get(b)!);
    f.chapters.forEach((id, i) => (of[id] = { family: f.key, chapter: i + 1 }));
  }
  return { families, of };
}

const built = buildFamilies();
export const FAMILIES = built.families;
/** Each art's family and its chapter in it (1 is the first). */
export const FAMILY_OF = built.of;

/** The share of the best earlier chapter's mastery a new chapter starts with. */
export const FAMILY_CARRY = 0.5;

/**
 * Casts an art counts as having, for its mastery: its own, or half of the best earlier chapter in its
 * family, whichever is more. `own` is the save's record of casts per art.
 */
export function familyUses(own: Record<string, number>, id: string): number {
  const at = FAMILY_OF[id];
  const mine = own[id] ?? 0;
  if (!at || at.chapter === 1) return mine;
  let best = 0;
  for (const c of FAMILIES[at.family].chapters) {
    const eff = Math.max(own[c] ?? 0, Math.floor(best * FAMILY_CARRY));
    if (c === id) return eff;
    best = Math.max(best, eff);
  }
  return mine;
}

/** The earlier chapter a new one draws its mastery from, if it draws any: for the card to name. */
export function carriedFrom(own: Record<string, number>, id: string): { id: string; uses: number } | null {
  const at = FAMILY_OF[id];
  if (!at || at.chapter === 1) return null;
  let best: { id: string; uses: number } | null = null;
  for (const c of FAMILIES[at.family].chapters) {
    if (c === id) break;
    const eff = familyUses(own, c);
    if (eff > 0 && (!best || eff > best.uses)) best = { id: c, uses: eff };
  }
  if (!best || Math.floor(best.uses * FAMILY_CARRY) <= (own[id] ?? 0)) return null;
  return best;
}
