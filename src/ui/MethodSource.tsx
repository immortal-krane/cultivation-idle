import { MONSTERS } from '../data/combat';
import { PATH_SCROLL_BY_ID, PATH_SCROLL_DROP, pavilionRank } from '../data/pathManuals';
import { realmTitle } from '../data/realms';
import { SECT_RANKS } from '../data/sects';
import type { Modifier } from '../data/types';
import { describeModifier } from './format';

/**
 * Where a manual or method of roadmap stage 64 is found (data/pathManuals.ts), in words: the boss that
 * carries its scroll, or the pavilion shelf. Null for anything else.
 */
export function methodSource(id: string): string | null {
  const scroll = PATH_SCROLL_BY_ID[id];
  if (!scroll) return null;
  // The rank by name, as the pavilion's shelf shows it: "rank 4" sent players looking for a fourth floor (memx86, 2026-12-05).
  if (scroll.source === 'pavilion') return `Every sect’s Scripture Pavilion, under “The sect’s own teachings”, from the rank of ${SECT_RANKS[pavilionRank(scroll.realm)].name}.`;
  const boss = Object.values(MONSTERS).find((m) => m.loot.some((l) => l.itemId === scroll.itemId));
  return boss ? `${boss.name}, a boss of ${realmTitle(boss.realm)}, leaves its scroll ${Math.round(PATH_SCROLL_DROP * 100)}% of the time.` : null;
}

/** The change from one set of modifiers to another, key by key, as words: "+12% attack, −8% max vitality". */
export function modifierChange(next: Modifier[], held: Modifier[]): string {
  const sum = new Map<Modifier['key'], number>();
  for (const m of next) sum.set(m.key, (sum.get(m.key) ?? 0) + m.value);
  for (const m of held) sum.set(m.key, (sum.get(m.key) ?? 0) - m.value);
  const parts = [...sum]
    .map(([key, value]) => ({ key, value: Math.round(value * 10) / 10 }))
    .filter((m) => m.value !== 0)
    .map((m) => describeModifier(m.key, m.value));
  return parts.length ? parts.join(', ') : 'nothing changes';
}
