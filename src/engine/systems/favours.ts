import { ALL_DAO_ORDER, DAO_PERCENT_MAX, MAX_DAO_LEVEL } from '../../data/daos';
import { MASTER_BY_ID } from '../../data/lineage';
import { playerStats } from '../stats';
import type { GameContext, GameState } from '../state';
import { aNameOffTheList } from './stele';

/**
 * A master's favour, called in once (data/lineage.ts). It used to be marked as called and then do
 * nothing anywhere (a player asked what Elder Ku's had done: nothing). Each now does what it says:
 *
 * - **At once:** Elder Ku opens the vault (the Daos you have begun are understood to the edge of
 *   their next level); the Butcher of Reedmoor takes a name off his list (the rival just above you on
 *   the stele is broken).
 * - **Waiting to be spent** (`favourArmed`), on the next thing it names: the Hermit's sword in your
 *   next tribulation, Grandmother Ye's furnace on your next pill, the Monk at your next heart demon,
 *   the Widow at your next defeat, the Sky-Sealing Monk's one bolt, the Mistress's certain
 *   breakthrough, and the One Who Came Back's next ascension.
 */

/** The Hermit of Cold Pine Ridge's sword takes this share of every bolt of the next tribulation. */
export const HERMIT_CUT = 0.4;
/** The Sky-Sealing Monk takes whole the bolt that would leave you below this share of your vitality. */
export const MONK_SAVE_BELOW = 0.25;
/** The Widow turns a defeat aside with you standing on this share of your vitality. */
export const WIDOW_HP = 0.5;
/** Elder Ku's vault: how many of your Daos it carries to the edge of their next level. */
export const VAULT_DAOS = 3;

/**
 * The masters of the top realms whose favour works as an earlier master's does: the Sovereign's as
 * the Mistress's (a certain breakthrough), the Ancestor's as the One Who Came Back's (heaven's
 * gentlest storm).
 */
const FAVOUR_LIKE: Record<string, string> = { walkerWhoCameBack: 'fallingStarMistress', firstDraftOfYou: 'theOneWhoReturned', cloudCraneSovereign: 'fallingStarMistress', namelessAncestor: 'theOneWhoReturned', sovereignOfTheEmptyThrone: 'fallingStarMistress', weaverWhoCutHerOwnThread: 'theOneWhoReturned', keeperOfTheFirstFire: 'fallingStarMistress', firstLawgiver: 'theOneWhoReturned', smithOfTwoWorlds: 'fallingStarMistress', oneWhoForgotTheirName: 'theOneWhoReturned' };

/** Whether this master's favour (or one that works as it does) has been called in and is waiting. */
export function favourWaiting(state: GameState, masterId: string): boolean {
  const current = state.lineage.masterId;
  return state.lineage.favourArmed && !!current && (current === masterId || FAVOUR_LIKE[current] === masterId);
}

/** Spends a waiting favour, saying so in your own master's name. False if it was not waiting. */
export function spendFavour(ctx: GameContext, masterId: string, what: string): boolean {
  if (!favourWaiting(ctx.state, masterId)) return false;
  ctx.state.lineage.favourArmed = false;
  ctx.log(`${MASTER_BY_ID[ctx.state.lineage.masterId ?? masterId]?.name ?? 'Your master'}: ${what}`, 'realm');
  ctx.invalidate();
  return true;
}

/**
 * What a favour does at the moment it is called, for those that act at once; null for those that
 * wait. Called by lineage.ts callFavour, after it is marked as called.
 */
export function favourAtOnce(ctx: GameContext, masterId: string): string | null {
  const s = ctx.state;
  if (masterId === 'nineStarArchivist') {
    // The sealed shelves: the Daos you have begun understood to the edge of their next level. Those
    // already at the edge are passed over (players found it spent itself on Daos that were full, the
    // Dao of Gu above all, which fills itself): the highest of the rest, the least understood first.
    const begun = ALL_DAO_ORDER.filter((id) => s.daos[id].level < MAX_DAO_LEVEL && s.daos[id].percent < DAO_PERCENT_MAX && (s.daos[id].level > 0 || s.daos[id].percent > 0))
      .sort((a, b) => s.daos[b].level - s.daos[a].level || s.daos[a].percent - s.daos[b].percent)
      .slice(0, VAULT_DAOS);
    for (const id of begun) s.daos[id].percent = DAO_PERCENT_MAX;
    s.lineage.favourArmed = false;
    ctx.invalidate();
    return begun.length
      ? `You come out of the vault understanding ${begun.length === 1 ? 'one of your Daos' : `${begun.length} of your Daos`} to the edge of the next level: each waits only for its breakthrough.`
      : 'You read until your eyes give out, but you have begun no Dao for it to deepen. It was not wasted; it was early.';
  }
  if (masterId === 'reedmoorButcher') {
    const name = aNameOffTheList(ctx);
    s.lineage.favourArmed = false;
    return name ? `${name} is found broken at the bottom of a ravine and will be a long time recovering. You stand above them on the stele now.` : 'Nobody stands above you on the stele. He shrugs and keeps the name for later; there is no later.';
  }
  return null;
}

/** The Widow of the Ash Gate's favour: a defeat turned aside, standing on half your vitality. True if it was. */
export function turnDefeatAside(ctx: GameContext): boolean {
  if (!spendFavour(ctx, 'ashGateWidow', 'She holds the line. The blow that should have ended it does not.')) return false;
  ctx.state.player.hp = playerStats(ctx.state, ctx.mods()).maxHp * WIDOW_HP;
  return true;
}
