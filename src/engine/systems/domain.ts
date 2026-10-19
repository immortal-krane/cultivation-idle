import { ALL_DAO_ORDER, daoOpen, DAOS, type DaoId } from '../../data/daos';
import type { Modifier } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { daoLevel, highestDaoId } from './dao';

// The Dao Domain (a player's ask, El; the Combat and Techniques pass). From Spirit Severing, a
// cultivator unfolds a domain of the Dao they understand best when a foe appears: stronger inside
// it, the foe weaker, for a while, and then it must gather again. Shaped by the Dao, so a Sword Dao
// domain cuts and a Life Dao domain mends.

export const DOMAIN_REALM = 5;
/** How long a domain takes to gather again once it fades. */
export const DOMAIN_COOLDOWN_SEC = 60;
const BUFF_ID = 'daoDomain';

export interface DomainDef {
  daoId: DaoId;
  name: string;
  level: number;
  durationSec: number;
  self: Modifier[];
  suppressPct: number;
  shredPct: number;
}

/**
 * The Dao your domain takes its shape from: the one you chose, while it is open to you and past its
 * first level (Aprix), else your best.
 */
export function domainDaoOf(state: GameState): DaoId {
  const chosen = state.domainDao as DaoId | null;
  if (chosen && DAOS[chosen] && daoOpen(state.player.realm, chosen) && daoLevel(state, chosen) >= 1) return chosen;
  return highestDaoId(state);
}

/** The Daos a domain could take its shape from: every one at its first level or past it. */
export function domainChoices(state: GameState): DaoId[] {
  return ALL_DAO_ORDER.filter((id) => daoOpen(state.player.realm, id) && daoLevel(state, id) >= 1).sort((a, b) => daoLevel(state, b) - daoLevel(state, a));
}

/** Shape your domain from this Dao, or from your best (null). */
export function chooseDomainDao(g: GameContext, id: string | null): void {
  g.state.domainDao = id;
  g.invalidate();
}

/** The domain you would unfold now, or null below Spirit Severing or without a Dao to shape it. */
export function domainFor(state: GameState): DomainDef | null {
  if (state.player.realm < DOMAIN_REALM) return null;
  const daoId = domainDaoOf(state);
  const level = daoId ? daoLevel(state, daoId) : 0;
  if (!daoId || level < 1) return null;
  const dao = DAOS[daoId];
  // The Dao's own shares, deepened by the level; flat numbers are left out so a domain never falls
  // behind the realm.
  const own = dao.perLevel.filter((m) => m.key.endsWith('Pct')).map((m) => ({ key: m.key, value: Math.round(m.value * level * 1.5 * 10) / 10 }));
  const attack = { key: 'attackPct' as const, value: 5 + 2 * level };
  const merged = new Map<Modifier['key'], number>([[attack.key, attack.value]]);
  for (const m of own) merged.set(m.key, (merged.get(m.key) ?? 0) + m.value);
  return {
    daoId,
    name: `${dao.name.replace(/^Dao of (the )?/, '')} Domain`,
    level,
    durationSec: 15 + level * 2,
    self: [...merged].map(([key, value]) => ({ key, value })),
    suppressPct: 10 + level * 3,
    shredPct: 10 + level * 2,
  };
}

/**
 * Unfold the domain if it has gathered, when a foe stands in front of you. The cooldown lives with
 * the fight's other cooldowns, which carry from one foe to the next.
 */
export function maybeUnfoldDomain(g: GameContext): boolean {
  const s = g.state;
  const c = s.combat;
  if (!c || c.enemyHp <= 0 || (c.cooldowns[BUFF_ID] ?? 0) > 0) return false;
  const d = domainFor(s);
  if (!d) return false;
  c.cooldowns[BUFF_ID] = d.durationSec + DOMAIN_COOLDOWN_SEC;
  s.buffs = s.buffs.filter((b) => b.id !== BUFF_ID);
  s.buffs.push({ id: BUFF_ID, name: d.name, kind: 'technique', modifiers: d.self, remainingSec: d.durationSec });
  const e = c.effects;
  e.suppressPct = Math.max(e.suppressSec > 0 ? e.suppressPct : 0, d.suppressPct);
  e.suppressSec = Math.max(e.suppressSec, d.durationSec);
  e.shredPct = Math.max(e.shredSec > 0 ? e.shredPct : 0, d.shredPct);
  e.shredSec = Math.max(e.shredSec, d.durationSec);
  g.invalidate();
  return true;
}

/** Seconds until the domain can unfold again, and whether it is open now. */
export function domainState(state: GameState): { open: number; ready: number } {
  const open = state.buffs.find((b) => b.id === BUFF_ID)?.remainingSec ?? 0;
  const cd = state.combat?.cooldowns[BUFF_ID] ?? 0;
  return { open, ready: Math.max(0, cd - open) };
}
