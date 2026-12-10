import { CHAOS_SEC, DAO_ABILITY_BY_DAO, LIFE_COOLDOWN_SEC } from '../../data/daoAbilities';
import { DAOS, type DaoId } from '../../data/daos';
import { MONSTERS } from '../../data/combat';
import type { GameState } from '../state';
import { abilitySlotCount, abilityValue } from './daoAbilities';
import { domainDaoOf, domainFor, domainState } from './domain';

// The Foundations audit, 8 Dec 2026: where the player sets their Dao abilities or their domain, say
// what it will do in the next fight they would start, and keep slots, cooldowns and the domain's Dao
// in sight. Read only: it changes nothing in the game.

/** One slotted ability as the next fight would meet it. the Foundations audit, 8 Dec 2026. */
export interface PreviewAbility {
  name: string;
  /** Seconds until it can act again; 0 when ready. Null when it has no cooldown. */
  readyInSec: number | null;
  /** Its full cooldown, null when it has none. */
  cooldownSec: number | null;
}

/** The next fight, in the terms the Dao page needs. the Foundations audit, 8 Dec 2026. */
export interface NextFightPreview {
  foe: string | null;
  slotsUsed: number;
  slotsTotal: number;
  domain: { name: string; daoName: string; chosen: boolean; attackPct: number; suppressPct: number; durationSec: number; readyInSec: number } | null;
  abilities: PreviewAbility[];
}

/** The abilities that wait between uses, and where their clock lives. the Foundations audit, 8 Dec 2026. */
function abilityCooldown(state: GameState, id: DaoId): { left: number; total: number } | null {
  if (id === 'life') return { left: state.daoPowers.cooldowns.life ?? 0, total: LIFE_COOLDOWN_SEC };
  if (id === 'chaos') return { left: state.combat?.cooldowns.daoChaos ?? 0, total: CHAOS_SEC };
  if (id === 'illusion') return { left: state.daoPowers.cooldowns.illusion ?? 0, total: abilityValue(state, 'illusion') };
  return null;
}

/** The beast you fight now, else the next fight in the queue. the Foundations audit, 8 Dec 2026. */
function nextFoe(state: GameState): string | null {
  const id = state.combat?.monsterId ?? (state.action?.type === 'combat' ? state.action.monsterId : null) ?? state.activityQueue.find((j) => j.kind === 'fight')?.monsterId ?? null;
  return id ? (MONSTERS[id]?.name ?? null) : null;
}

/** What your domain and combat abilities will do in the next fight. the Foundations audit, 8 Dec 2026. */
export function nextFightPreview(state: GameState): NextFightPreview {
  const total = abilitySlotCount(state);
  const slotted = state.legacy.daoBuild.combat.slice(0, total).filter((id): id is DaoId => !!id && !!DAO_ABILITY_BY_DAO[id]);
  const abilities = slotted
    .filter((id) => abilityValue(state, id) > 0)
    .map((id) => {
      const cd = abilityCooldown(state, id);
      return { name: DAO_ABILITY_BY_DAO[id]!.name, readyInSec: cd ? Math.ceil(cd.left) : null, cooldownSec: cd ? cd.total : null };
    });
  const d = domainFor(state);
  const domain = d
    ? {
        name: d.name,
        daoName: DAOS[domainDaoOf(state)].name,
        chosen: !!state.domainDao && state.domainDao === d.daoId,
        attackPct: d.self.find((m) => m.key === 'attackPct')?.value ?? 0,
        suppressPct: d.suppressPct,
        durationSec: d.durationSec,
        readyInSec: Math.ceil(domainState(state).ready),
      }
    : null;
  return { foe: nextFoe(state), slotsUsed: slotted.length, slotsTotal: total, domain, abilities };
}

/** The preview in one plain line. the Foundations audit, 8 Dec 2026. */
export function nextFightLine(p: NextFightPreview): string {
  const head = p.foe ? `Next fight, vs ${p.foe}:` : 'Next fight:';
  const parts: string[] = [];
  if (p.domain) parts.push(`your ${p.domain.name} adds +${p.domain.attackPct}% attack and weakens the foe ${p.domain.suppressPct}% for ${secs(p.domain.durationSec)}${p.domain.readyInSec > 0 ? ` (gathers in ${secs(p.domain.readyInSec)})` : ''}`);
  for (const a of p.abilities) parts.push(`${a.name} ${a.readyInSec === null ? 'always on' : a.readyInSec > 0 ? `ready in ${secs(a.readyInSec)}` : 'ready'}`);
  if (!parts.length) return `${head} no domain or combat ability will act.`;
  return `${head} ${parts.join('; ')}.`;
}

/** Seconds as a player reads them: 45s, 30m, 1.5h (the Foundations audit, 8 Dec 2026). */
function secs(n: number): string {
  const s = Math.max(0, Math.round(n));
  return s < 60 ? `${s}s` : s < 3600 ? `${Math.round(s / 60)}m` : `${Math.round(s / 360) / 10}h`;
}
