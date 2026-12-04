import { ACHIEVEMENT_BY_ID } from '../../data/achievements';
import { achievementCeiling, killCeiling, powerCeiling, RANKING_NAME_MAX, rankingTierOf, wealthCeiling } from '../../data/heavenlyRanking';
import { LADDER_MAX } from '../../data/beyondPath';
import { PRESS_MAX, PRESS_REALM } from './beyond';
import { raceOf, type RaceId } from '../../data/races';
import { REALMS } from '../../data/realms';
import { wornTitle } from '../../data/titles';
import type { BaseElement, DamageType } from '../../data/types';
import { addStat, type GameContext, type GameState } from '../state';
import { effectiveLuck } from './luck';
import { duelPower } from './power';
import { playerDuelStats, simulateDuel, type DuelResult, type DuelStats } from './rivals';
import { localDateKey } from './time';
import { profileCardOf } from './profileCard';
import type { Gender } from '../../data/pronouns';
import type { Alignment } from '../../data/sects';

// The Heavenly Ranking's rules (data/heavenlyRanking.ts): what a cultivator publishes, whether
// another's published build can be believed, and a duel against it. Nothing here talks to the
// server; platform/heavenlyRanking.ts does that.

/** One cultivator on the ranking, as the database holds them. */
export interface RankingEntry {
  user_id: string;
  slot: number;
  name: string;
  title: string | null;
  race: RaceId;
  path: string;
  realm: number;
  stage: number;
  power: number;
  kills: number;
  achievements: number;
  wealth: number;
  lives: number;
  /** The rung of True Eternity's ladder (migration 011). */
  eternity: number;
  /** Works crafted, foes above your realm and terrors slain, and this life's age (migration 033). Absent until it has been run. */
  crafted?: number;
  feared?: number;
  age?: number;
  /** Seconds played, across every life (migration 025): what `kills` is held against. Null from older clients. */
  played?: number | null;
  /** What the profile card is drawn from (migration 026). Absent until that has been run. */
  element?: BaseElement | null;
  alignment?: Alignment | null;
  gender?: Gender | null;
  /** An index into data/profileStatus.ts, or null. */
  status?: number | null;
  /** Not read with the board: fetched when somebody weighs them up or challenges them. */
  build?: DuelStats | null;
  updated_at?: string;
}

export type PublishedRow = Omit<RankingEntry, 'user_id' | 'slot' | 'updated_at'>;

/** What this cultivator publishes: their standing on every board, and the build that fights for them. */
export function rankingRow(ctx: GameContext): PublishedRow {
  const s = ctx.state;
  const build = playerDuelStats(ctx);
  const lives = s.legacy.lives + 1;
  const playSec = Math.floor(Math.max(0, s.playSec || 0));
  const card = profileCardOf(ctx);
  return {
    name: (s.player.name || 'Nameless Cultivator').replace(/\s+/g, ' ').trim().slice(0, RANKING_NAME_MAX),
    title: wornTitle(s)?.slice(0, 40) ?? null,
    race: raceOf(s).id,
    path: s.player.activePath,
    realm: s.player.realm,
    stage: Math.min(9, s.player.stage),
    power: Math.min(duelPower(build).power, powerCeiling(s.player.realm)),
    // Held to what the time played allows (migration 025), as power and wealth are to their ceilings.
    kills: Math.min(1_000_000_000, killCeiling(playSec), Math.floor(s.stats.kills ?? 0)),
    // Only achievements the game still has, and no more than this life and realm can hold (migration 025).
    achievements: Math.min(achievementCeiling(s.player.realm, lives), Object.keys(s.legacy.achievements).filter((id) => ACHIEVEMENT_BY_ID[id]).length),
    // Numeric on the server since migration 007, so the richest past Dao Ancestor are not all tied.
    wealth: Math.min(Math.floor(s.spiritStones), wealthCeiling(s.player.realm)),
    lives,
    played: playSec,
    eternity: Math.min(LADDER_MAX, s.beyond.ladder.rung),
    crafted: Math.min(1_000_000_000, killCeiling(playSec), Math.floor(s.stats.worksCrafted ?? 0)),
    // Never more than every kill (the database holds it there too).
    feared: Math.min(Math.min(1_000_000_000, killCeiling(playSec), Math.floor(s.stats.kills ?? 0)), Math.floor((s.stats.killsAboveRealm ?? 0) + (s.stats.terrorsSlain ?? 0))),
    age: Math.min(1_000_000, Math.floor(s.player.ageYears)),
    element: card.element,
    alignment: card.alignment,
    gender: card.gender,
    status: card.status,
    // `ward` is not published: whoever reads the build knows it is a cultivator's (trustedBuild).
    build: { ...build, ward: undefined, mastered: build.mastered ? [...build.mastered] : undefined },
  };
}

const ELEMENTS: (BaseElement | null)[] = ['metal', 'wood', 'water', 'fire', 'earth', null];
const DAMAGE: DamageType[] = ['physical', 'qi', 'soul'];

/**
 * Another cultivator's build, if it can be believed: whole numbers where numbers belong, its realm
 * the one on the board, and its power inside the realm's ceiling. The database refuses the worst
 * already; this is the game refusing to fight a build that was changed after it was checked.
 */
export function trustedBuild(e: RankingEntry): DuelStats | null {
  const b = e.build as Partial<DuelStats> | null;
  if (!b || typeof b !== 'object') return null;
  const nums = [b.realm, b.maxHp, b.attack, b.accuracy, b.evasion, b.attackIntervalSec, b.critChance, b.defense?.physical, b.defense?.qi, b.defense?.soul];
  if (!nums.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)) return null;
  if (b.realm !== e.realm || !REALMS[b.realm] || b.attackIntervalSec! < 0.2) return null;
  if (!ELEMENTS.includes((b.element ?? null) as BaseElement | null) || !DAMAGE.includes(b.damageType as DamageType)) return null;
  const build: DuelStats = {
    realm: b.realm!, maxHp: b.maxHp!, attack: b.attack!, accuracy: b.accuracy!, evasion: b.evasion!,
    defense: { physical: b.defense!.physical, qi: b.defense!.qi, soul: b.defense!.soul },
    attackIntervalSec: b.attackIntervalSec!, critChance: Math.min(100, b.critChance!),
    // Crit past 100% (stats.ts, critMultOf), held to what the game can give: three crit damage at most.
    critMult: typeof b.critMult === 'number' && Number.isFinite(b.critMult) ? Math.max(1.5, Math.min(3, b.critMult)) : undefined,
    element: b.element ?? null, damageType: b.damageType as DamageType,
    mastered: Array.isArray(b.mastered) ? b.mastered.filter((x): x is BaseElement => ELEMENTS.includes(x)) : undefined,
    mastery: typeof b.mastery === 'number' && Number.isFinite(b.mastery) ? Math.max(0, Math.min(1, b.mastery)) : undefined,
    // A Dao Emperor's suppression (systems/beyond.ts): theirs as well as yours, held to what the game gives.
    presses: typeof b.presses === 'number' && Number.isFinite(b.presses) && b.realm! >= PRESS_REALM ? Math.max(0, Math.min(PRESS_MAX, b.presses)) : undefined,
    // Another player's armour is their own, as yours is (rivals.ts, DuelStats).
    ward: true,
  };
  return duelPower(build).power <= powerCeiling(b.realm!) ? build : null;
}

/** Who a ranking entry is, for keeping one challenge a day each. */
export function entryKey(e: Pick<RankingEntry, 'user_id' | 'slot'>): string {
  return `${e.user_id}:${e.slot}`;
}

/** Why you cannot challenge this cultivator now, or null. `me` is your own account and slot, if signed in. */
export function challengeBlocker(state: GameState, e: RankingEntry, me: { userId: string; slot: number } | null, now: number): string | null {
  if (!me) return 'Sign in to a cloud save to duel other cultivators.';
  const ineligible = rankingIneligible(state);
  if (ineligible) return ineligible;
  if (!state.online.ranked) return 'Join the ranking first: a duel is fought by both builds, so yours must be on it too.';
  if (e.user_id === me.userId && e.slot === me.slot) return 'That is you.';
  const theirs = rankingTierOf(e.realm);
  const mine = rankingTierOf(state.player.realm);
  if (theirs.id !== mine.id) return `They duel among the ${theirs.name} realms, and you among the ${mine.name}.`;
  if (state.online.duels[entryKey(e)] === localDateKey(now)) return 'You fought them today. Tomorrow.';
  // Undefined is not yet fetched, which is no reason to refuse. The challenge fetches it first.
  if (e.build !== undefined && !trustedBuild(e)) return 'Their published build cannot be read. They need to play again for it to be put right.';
  return null;
}

/**
 * Duel another player's cultivator, fought by the build they last published: once a day each. A
 * win is counted, and only that: no stones change hands, so nothing here is worth farming.
 */
export function challengeCultivator(ctx: GameContext, e: RankingEntry, me: { userId: string; slot: number } | null, now: number): DuelResult | null {
  const s = ctx.state;
  if (challengeBlocker(s, e, me, now)) return null;
  const them = trustedBuild(e);
  if (!them) return null;
  s.online.duels[entryKey(e)] = localDateKey(now);
  // Keep the record to the last few hundred opponents.
  const keys = Object.keys(s.online.duels);
  if (keys.length > 300) for (const k of keys.slice(0, keys.length - 300)) delete s.online.duels[k];
  const result = simulateDuel(s.rng, playerDuelStats(ctx), them, effectiveLuck(s, ctx.mods()));
  addStat(s, 'playerDuels');
  if (result.won) addStat(s, 'playerDuelsWon');
  ctx.log(result.won ? `☯️ You meet ${e.name} on the Heavenly Ranking and win.` : `☯️ ${e.name} beats you on the Heavenly Ranking.`, result.won ? 'success' : 'info');
  ctx.invalidate();
  return result;
}

/** What the ranking page says to a cultivator whose save was marked as edited (engine/save.ts). */
export const EDITED_INELIGIBLE = 'This save was marked as edited. You can keep playing, but this cultivator is ineligible for public rankings.';

/**
 * Why this cultivator may not stand on a public board (the Heavenly Ranking, and the player sects'
 * board that goes with it), or null. The one rule: the page, joining, the refresh after a cloud save
 * and the sects' board all ask here. Only this save is judged, never the account: one edited
 * cultivator does not take another off.
 */
export function rankingIneligible(state: Pick<GameState, 'edited'>): string | null {
  return state.edited ? EDITED_INELIGIBLE : null;
}

/** Join or leave the ranking. Leaving takes you off it the next time the game reaches the server. */
export function setRanked(ctx: GameContext, on: boolean): void {
  if (on && rankingIneligible(ctx.state)) return;
  ctx.state.online.ranked = on;
  ctx.invalidate();
}
