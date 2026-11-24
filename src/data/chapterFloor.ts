import { roleOf, type TechniqueRole } from './techniqueRole';
import type { TechniqueDef } from './types';

/**
 * No chapter of a family hits softer than one from an earlier realm (Atyi and multi, 2026-11-22; the
 * owner said raise them, 2026-11-23). A third of the strikes and flurries did, by damage a second:
 * the Mortal Puppet Lunge out-hit the Spirit Severing Jade-Cored Charge, and Horizon-Parting Sword
 * Scripture (True Immortal) out-hit every sword strike up to Dao Ancestor.
 *
 * A weaker one is raised to match the best of a lower realm, never past it, so an outlier lifts the
 * chapters after it to a plateau the curve then climbs out of, rather than the whole late game. Arts
 * of the same realm may still differ: they are choices, not steps. Cooldown, hits and cost stay; the
 * figures in its description move with it.
 */
export const FLOORED_ROLES = new Set<TechniqueRole>(['strike', 'flurry']);

/** Damage a second, by the art's own figures (no mastery, which shortens every cooldown alike). */
export function artDps(t: TechniqueDef): number {
  return ((t.damageMult ?? 0) * (t.hits ?? 1)) / Math.max(0.1, t.cooldownSec);
}

const asPct = (mult: number) => `${Math.round(mult * 100)}%`;

/** Raise, in place, every chapter below the best of a lower realm in its family. Returns how many. */
export function floorChapters(list: TechniqueDef[]): number {
  const order = new Map(list.map((t, i) => [t, i]));
  const families = new Map<string, TechniqueDef[]>();
  for (const t of list) {
    if (!t.damageMult) continue;
    const role = roleOf(t);
    if (!FLOORED_ROLES.has(role)) continue;
    const key = `${t.path}:${role}`;
    families.set(key, [...(families.get(key) ?? []), t]);
  }
  let raised = 0;
  for (const chapters of families.values()) {
    // The family's own order (data/techniqueFamilies.ts): realm, path level, where it was written.
    chapters.sort((a, b) => (a.realm ?? 0) - (b.realm ?? 0) || a.pathLevel - b.pathLevel || order.get(a)! - order.get(b)!);
    let bestBelow = 0;
    let bestHere = 0;
    let realm = -1;
    for (const t of chapters) {
      const r = t.realm ?? 0;
      if (r !== realm) {
        bestBelow = Math.max(bestBelow, bestHere);
        bestHere = 0;
        realm = r;
      }
      if (artDps(t) < bestBelow) {
        const hits = t.hits ?? 1;
        const old = t.damageMult!;
        const next = Math.ceil((bestBelow * Math.max(0.1, t.cooldownSec) * 100) / hits) / 100;
        t.damageMult = next;
        // The figures in its words: the total, then each blow's for a flurry. One replace for a single
        // blow, so another figure in the text (a bonus to bosses) is never touched.
        t.description = t.description.replace(asPct(old * hits), asPct(next * hits));
        if (hits > 1) t.description = t.description.replace(asPct(old), asPct(next));
        raised++;
      }
      bestHere = Math.max(bestHere, artDps(t));
    }
  }
  return raised;
}
