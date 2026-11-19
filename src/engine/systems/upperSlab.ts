import { PATHS } from '../../data/combat';
import { DAYS_PER_MONTH, DAY_REAL_SEC } from '../../data/time';
import { UPPER_OPENS } from '../../data/upperMap';
import { wagerFor } from '../../data/stele';
import {
  UPPER_CHALLENGES_PER_DAY,
  UPPER_DEFEND_DAYS,
  UPPER_NAME_BY_ID,
  UPPER_NAMES,
  UPPER_PURSE_SHARE,
  UPPER_REACH,
  upperTier,
  type UpperNameDef,
} from '../../data/upperSlab';
import { ROOT_COUNT, rootPace } from '../../data/roots';
import { realmTitle } from '../../data/realms';
import { addStat, type GameContext, type GameState, earnStones } from '../state';
import { cultivationAt, duelOddsAgainst, playerDuelStats, referenceProgressAt, referenceSecAt, simulateDuel, statsAtProgress, type DuelBlow, type DuelStats } from './rivals';
import { effectiveLuck } from './luck';
import { amount } from '../numText';

// The Upper Slab (data/upperSlab.ts): thirty names of the immortal realms, climbed by duels. Your
// place moves only when you fight or are fought; the names around it keep growing on their own clock.

const dayOf = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);

/** Whether the slab has opened to you: at Spirit Severing, with the Upper Lands. */
export function upperSlabOpen(state: GameState): boolean {
  return state.upperSlab.openedAt >= 0 || state.player.realm >= UPPER_OPENS;
}

/**
 * A name's progress (in realms): where it stood the day the slab opened, and on from there. It stood
 * relative to your realm that day, Spirit Severing at the least: a cultivator already far past it
 * when the slab first opened would otherwise have found most of it beneath them.
 */
export function upperProgress(state: GameState, def: UpperNameDef): number {
  const opened = state.upperSlab.openedAt >= 0;
  const since = opened ? Math.max(0, state.time.worldSec - state.upperSlab.openedAt) : 0;
  const anchor = opened ? state.upperSlab.anchor : Math.max(UPPER_OPENS, state.player.realm);
  const pace = def.talent * rootPace(ROOT_COUNT[def.root]);
  return referenceProgressAt(referenceSecAt(anchor + def.ahead) + since * pace);
}

export function upperStats(state: GameState, def: UpperNameDef): DuelStats {
  return statsAtProgress(upperProgress(state, def), def.talent, def.element, PATHS[def.path].damageType, def.root);
}

/** The names, strongest first. Your place is `place` names down (0: first). */
export function upperNames(state: GameState): UpperNameDef[] {
  return [...UPPER_NAMES].sort((a, b) => upperProgress(state, b) - upperProgress(state, a) || a.id.localeCompare(b.id));
}

/** Your place on the slab, 1 at the top. */
export function upperPlace(state: GameState): number {
  return state.upperSlab.place + 1;
}

/** Where a name stands now, as a realm and stage. */
export function upperRealmOf(state: GameState, def: UpperNameDef): string {
  const c = cultivationAt(Math.min(upperProgress(state, def), 99));
  return realmTitle(c.realm);
}

/** The names you may challenge today: up to three directly above you. */
export function upperTargets(state: GameState): UpperNameDef[] {
  const names = upperNames(state);
  const p = state.upperSlab.place;
  return names.slice(Math.max(0, p - UPPER_REACH), p).reverse();
}

export function upperBlocker(state: GameState, id: string): string | null {
  if (!upperSlabOpen(state)) return `The Upper Slab opens at ${realmTitle(UPPER_OPENS)}.`;
  if (!upperTargets(state).some((d) => d.id === id)) return 'Only the three names just above yours can be challenged.';
  const u = state.upperSlab;
  const today = dayOf(state);
  const fought = u.day === today ? u.fought : [];
  if (fought.includes(id)) return 'You have already fought them today.';
  if (fought.length >= UPPER_CHALLENGES_PER_DAY) return `${UPPER_CHALLENGES_PER_DAY} challenges a day. Come back tomorrow.`;
  if (state.combat || state.action?.type === 'invasion') return 'Not in the middle of a fight.';
  return null;
}

export function upperOdds(g: GameContext, id: string): number {
  const def = UPPER_NAME_BY_ID[id];
  return def ? duelOddsAgainst(g, `upper:${id}`, upperStats(g.state, def)) : 0;
}

export interface UpperOutcome {
  won: boolean;
  text: string;
  /** The bout blow by blow, to be watched (ui/DuelReplay.tsx). */
  blows: DuelBlow[];
}

/** Fight a name above you. Win, and their place is yours; everyone between moves down one. */
export function challengeUpper(ctx: GameContext, id: string): UpperOutcome | null {
  const s = ctx.state;
  if (upperBlocker(s, id)) return null;
  openUpperSlab(ctx);
  const def = UPPER_NAME_BY_ID[id];
  const u = s.upperSlab;
  const today = dayOf(s);
  if (u.day !== today) {
    u.day = today;
    u.fought = [];
  }
  u.fought.push(id);
  const names = upperNames(s);
  const at = names.findIndex((d) => d.id === id);
  const result = simulateDuel(s.rng, playerDuelStats(ctx), upperStats(s, def), effectiveLuck(s, ctx.mods()), true);
  addStat(s, result.won ? 'duelsWon' : 'duelsLost');
  if (result.won) {
    u.wins++;
    u.place = at;
    u.best = Math.min(u.best, at + 1);
    ctx.log(`⚔️ You defeat ${def.name}, ${def.epithet}. Your name is cut at ${at + 1} on the Upper Slab.`, 'success');
  } else {
    u.losses++;
    ctx.log(`⚔️ ${def.name}, ${def.epithet}, defeats you on the Upper Slab.`, 'danger');
  }
  ctx.invalidate();
  return {
    won: result.won,
    blows: result.blows ?? [],
    text: result.won
      ? `You end it on ${Math.round(result.playerHpPct * 100)}% of your vitality. Your name now stands at ${at + 1}.`
      : `They end it on ${Math.round(result.rivalHpPct * 100)}% of theirs. Your name stays where it was.`,
  };
}

/** The slab opens to you: your name is cut at its foot. */
function openUpperSlab(ctx: GameContext): void {
  const s = ctx.state;
  if (s.upperSlab.openedAt >= 0) return;
  s.upperSlab.openedAt = s.time.worldSec;
  s.upperSlab.anchor = Math.max(UPPER_OPENS, s.player.realm);
  s.upperSlab.place = UPPER_NAMES.length;
  s.upperSlab.best = UPPER_NAMES.length + 1;
  s.upperSlab.defendDay = dayOf(s);
  s.upperSlab.purseMonth = Math.floor(dayOf(s) / DAYS_PER_MONTH);
  ctx.log('📜 Your name is cut at the foot of the Upper Slab, below thirty cultivators of the immortal realms.', 'realm');
}

/** The month's purse for a place on the Upper Slab, at your realm. */
export function upperPurse(state: GameState): number {
  const share = UPPER_PURSE_SHARE[upperTier(upperPlace(state)).name] ?? 0;
  return Math.round(wagerFor(state.player.realm) * share);
}

/**
 * Once a day: the slab opens when you reach it, the month's purse is paid, and every ten days the
 * name just below you comes up to try your place. Lose, and you drop one.
 */
export function tickUpperSlab(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.created || !upperSlabOpen(s)) return;
  if (s.upperSlab.openedAt < 0) {
    openUpperSlab(ctx);
    ctx.invalidate();
    return;
  }
  const u = s.upperSlab;
  const today = dayOf(s);
  const month = Math.floor(today / DAYS_PER_MONTH);
  if (month > u.purseMonth) {
    u.purseMonth = month;
    const purse = upperPurse(s);
    if (purse > 0) {
      earnStones(s, purse, 'Duels and wagers');
      ctx.log(`📜 The Upper Slab's purse for ${upperTier(upperPlace(s)).name}: ${amount(purse)} spirit stones.`, 'loot');
    }
  }
  if (today - u.defendDay < UPPER_DEFEND_DAYS) return;
  u.defendDay = today;
  const below = upperNames(s)[u.place];
  if (!below || u.place >= UPPER_NAMES.length) return;
  const result = simulateDuel(s.rng, upperStats(s, below), playerDuelStats(ctx));
  if (result.won) {
    u.place = Math.min(UPPER_NAMES.length, u.place + 1);
    ctx.log(`📜 ${below.name}, ${below.epithet}, came up the steps for your place on the Upper Slab and took it. You stand at ${upperPlace(s)}.`, 'warning');
  } else {
    ctx.log(`📜 ${below.name} came up the steps for your place on the Upper Slab and went back down. You hold ${upperPlace(s)}.`, 'info');
  }
  ctx.invalidate();
}
