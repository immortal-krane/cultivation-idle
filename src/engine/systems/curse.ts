import { CASTER_EDGE, CURSE_BY_ID, CURSE_CHANCE_PER_MONTH, CURSE_CORES, CURSE_HUNT, CURSE_REALM, CURSES, type CurseDef } from '../../data/curses';
import { ITEMS } from '../../data/items';
import { coreOfRealm } from '../../data/highRealms';
import { wagerFor } from '../../data/stele';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../../data/time';
import type { Modifier } from '../../data/types';
import { chance, randInt } from '../rng';
import { addStat, type GameContext, type GameState, earnStones } from '../state';
import { itemCount, removeItem } from './inventory';
import { effectiveLuck } from './luck';
import { playerDuelStats, playerProgress, rivalStatsAt, simulateDuel, type DuelResult, type DuelStats } from './rivals';
import { RIVAL_BY_ID } from '../../data/rivals';
import { amount } from '../numText';

// Trouble from a higher realm (data/curses.ts): laid now and then once you are within reach of the
// sky, and lifted only by your own hand, in three steps.

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

/** The curse on you, if any. */
export function activeCurse(state: GameState): CurseDef | null {
  return state.curse ? (CURSE_BY_ID[state.curse.id] ?? null) : null;
}

/** Whether a curse holds your Dao companion away from you. */
export function partnerHeld(state: GameState): boolean {
  return !!activeCurse(state)?.takesPartner;
}

/** Whether a curse holds your personal disciples away from you. */
export function pupilsHeld(state: GameState): boolean {
  return !!activeCurse(state)?.takesPupils;
}

/** What the curse takes, as a bonus source. */
export function curseSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const c = activeCurse(state);
  return c && c.modifiers.length ? [{ source: `Curse: ${c.name}`, modifiers: c.modifiers }] : [];
}

/** Once a month, within reach of the sky and with no curse on you: perhaps one comes. */
export function tickCurse(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.created || s.player.realm < CURSE_REALM) return;
  const month = Math.floor(today(s) / DAYS_PER_MONTH);
  if (s.curseMonth < 0) {
    s.curseMonth = month;
    return;
  }
  // The hunt for its signs counts the beasts you fell, from the moment the step begins.
  if (s.curse && s.curse.step === 0 && (s.stats.kills ?? 0) - s.curse.base >= CURSE_HUNT) {
    s.curse.step = 1;
    ctx.log(`🕯️ The beasts you have cut down carried its mark, and you have read enough of it: the ${activeCurse(s)!.name} is drawn out through beast cores.`, 'info');
    ctx.invalidate();
  }
  if (month === s.curseMonth) return;
  s.curseMonth = month;
  if (s.curse || !chance(s.rng, CURSE_CHANCE_PER_MONTH)) return;
  // Somebody bound to you cannot be taken if there is nobody, so only what can be taken is chosen.
  const can = CURSES.filter((c) => (!c.takesPartner || s.companions.partner) && (!c.takesPupils || s.lineage.disciples.length));
  const c = can[randInt(s.rng, 0, can.length - 1)];
  s.curse = { id: c.id, since: today(s), step: 0, base: s.stats.kills ?? 0, tryDay: -1 };
  ctx.log(`🕯️ A curse from above: the ${c.name}, laid by ${c.caster}. ${c.effect} It will not lift by itself: The World page has what is known.`, 'danger');
  ctx.invalidate();
}

/**
 * The beast core the curse is drawn out through: the one the beasts of your realm drop (data/
 * highRealms.ts, coreOfRealm). It was the realm less one, which at Heaven Immortal asked for
 * Eighth-Tier cores that nothing below Immortal Venerate drops (Void2's report).
 */
export function curseCore(state: GameState): string {
  return coreOfRealm(state.player.realm);
}

/** How far the hunt for its signs has come. */
export function huntProgress(state: GameState): number {
  return state.curse ? Math.min(CURSE_HUNT, (state.stats.kills ?? 0) - state.curse.base) : 0;
}

/** Why the cores cannot be offered now, or null. */
export function offerBlocker(state: GameState): string | null {
  if (!state.curse || state.curse.step !== 1) return 'Not yet.';
  const core = curseCore(state);
  if (itemCount(state, core) < CURSE_CORES) return `Needs ${CURSE_CORES} ${ITEMS[core].name}s; you have ${itemCount(state, core)}.`;
  return null;
}

/** Burn the cores to draw the curse out to where its caster can be found. */
export function offerCores(ctx: GameContext): boolean {
  const s = ctx.state;
  if (offerBlocker(s)) return false;
  removeItem(s, curseCore(s), CURSE_CORES);
  s.curse!.step = 2;
  ctx.log(`🕯️ The cores burn black, and the curse pulls toward the one who laid it. You know where they are now.`, 'info');
  ctx.invalidate();
  return true;
}

/**
 * The caster, as they stand when you find them: a little past you, armed as a rival of that rank
 * would be (systems/rivals.ts, rivalStatsAt), with the slab's plain middle as their measure.
 */
export function casterStats(state: GameState): DuelStats {
  return rivalStatsAt(playerProgress(state) + CASTER_EDGE, RIVAL_BY_ID.moQingyu, false);
}

/** Why the caster cannot be faced now, or null. */
export function faceBlocker(state: GameState): string | null {
  if (!state.curse || state.curse.step !== 2) return 'Not yet.';
  if (state.curse.tryDay === today(state)) return 'You faced them today. Mend, and go again tomorrow.';
  return null;
}

/** Face the caster. Win, and the curse is lifted; lose, and try again tomorrow. */
export function faceCaster(ctx: GameContext): DuelResult | null {
  const s = ctx.state;
  if (faceBlocker(s)) return null;
  const c = activeCurse(s)!;
  s.curse!.tryDay = today(s);
  const result = simulateDuel(s.rng, playerDuelStats(ctx), casterStats(s), effectiveLuck(s, ctx.mods()));
  if (result.won) {
    const purse = wagerFor(s.player.realm);
    earnStones(s, purse, 'Curses');
    s.curse = null;
    addStat(s, 'cursesLifted');
    ctx.log(`🕯️ You beat ${c.caster}, and the ${c.name} lifts. What they carried is yours: ${amount(purse)} spirit stones.`, 'loot');
  } else {
    ctx.log(`🕯️ ${c.caster[0].toUpperCase()}${c.caster.slice(1)} throws you back down the mountain. The ${c.name} holds. Tomorrow.`, 'warning');
  }
  ctx.invalidate();
  return result;
}
