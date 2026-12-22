import { PATH_METHODS } from './bodyMethods';
import { MANUAL_LIST } from './manuals';
import { REALMS } from './realms';
import { SOUL_METHODS } from './soul';
import type { ItemDef, MonsterDef } from './types';

/**
 * Where the manuals of roadmap stage 64 are found: the first qi tier (burst, sustain, control), a
 * body method for each of the fourteen paths that had none, and the middle soul tier. Each comes on
 * a scroll of its own, found where its `source` says: on the bosses of its realm (the first realm
 * at or above it that has any), or on the shelf of every sect's scripture pavilion.
 */

export interface PathManualScroll {
  itemId: string;
  /** What it teaches, and as what. */
  kind: 'manual' | 'method';
  id: string;
  name: string;
  realm: number;
  source: 'boss' | 'pavilion';
}

const QI = MANUAL_LIST.filter((m) => m.own).map<PathManualScroll>((m) => ({ itemId: `scroll_${m.id}`, kind: 'manual', id: m.id, name: m.name, realm: m.realm, source: m.own!.source }));
const BODY = PATH_METHODS.map<PathManualScroll>((m) => ({ itemId: `scroll_${m.techniqueId}`, kind: 'method', id: m.techniqueId, name: m.own!.name, realm: m.own!.realm, source: m.own!.source }));
const SOUL = SOUL_METHODS.filter((m) => m.own).map<PathManualScroll>((m) => ({ itemId: `scroll_${m.techniqueId}`, kind: 'method', id: m.techniqueId, name: m.own!.name, realm: m.own!.realm, source: m.own!.source }));

export const PATH_MANUAL_SCROLLS: PathManualScroll[] = [...QI, ...BODY, ...SOUL];
export const PATH_SCROLL_BY_ID: Record<string, PathManualScroll> = Object.fromEntries(PATH_MANUAL_SCROLLS.map((s) => [s.id, s]));

/** The chance a boss of the scroll's realm leaves it. */
export const PATH_SCROLL_DROP = 0.06;
/** A pavilion scroll's price in contribution, and the sect rank it asks for. */
export const pavilionCost = (realm: number) => 400 * (realm + 1);
export const pavilionRank = (realm: number) => Math.min(4, Math.max(1, realm - 1));

const price = (realm: number) => 150 * 3 ** realm;

export function pathManualItems(): ItemDef[] {
  return PATH_MANUAL_SCROLLS.map((s) => ({
    id: s.itemId,
    name: `Scroll: ${s.name}`,
    category: 'manual',
    icon: s.kind === 'manual' ? '📗' : '📙',
    sellPrice: price(s.realm),
    description: `${s.kind === 'manual' ? 'A cultivation method' : SOUL.some((x) => x.id === s.id) ? 'A soul method' : 'A body method'} for ${REALMS[s.realm]?.name ?? 'an old realm'}. Read it to learn it.`,
    teaches: { kind: s.kind, id: s.id },
  }));
}

/** The pavilion's share: one shelf entry for each pavilion scroll, the same in every sect. */
export function pavilionShelf(): { itemId: string; cost: number; rank: number }[] {
  return PATH_MANUAL_SCROLLS.filter((s) => s.source === 'pavilion').map((s) => ({ itemId: s.itemId, cost: pavilionCost(s.realm), rank: pavilionRank(s.realm) }));
}

/** Put each boss scroll on a boss of its realm, round the realm's bosses. Called once, by combat.ts. */
export function addPathManualDrops(monsters: Record<string, MonsterDef>): void {
  const turn = new Map<number, number>();
  for (const s of PATH_MANUAL_SCROLLS) {
    if (s.source !== 'boss') continue;
    for (let r = s.realm; r < REALMS.length; r++) {
      const list = Object.values(monsters)
        .filter((m) => m.boss && m.realm === r)
        .sort((a, b) => a.id.localeCompare(b.id));
      if (!list.length) continue;
      const i = turn.get(r) ?? 0;
      turn.set(r, i + 1);
      list[i % list.length].loot.push({ itemId: s.itemId, min: 1, max: 1, chance: PATH_SCROLL_DROP });
      break;
    }
  }
}
