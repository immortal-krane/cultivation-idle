import { RIVAL_BY_ID, RIVALS } from '../../data/rivals';
import {
  CHALLENGE_INTERVAL_DAYS,
  challengeChance,
  DUEL_INJURY_SEC,
  SETBACK_FRACTION,
  STAKE_BY_ID,
  steleTier,
  wagerFor,
  type StakeKind,
} from '../../data/stele';
import { DAY_REAL_SEC } from '../../data/time';
import { chance, nextFloat, randInt } from '../rng';
import type { GameContext, GameState } from '../state';
import { addKarma } from './karma';
import { changeRelation, duelRival, playerProgress, rivalCultivation, rivalProgress } from './rivals';

// The Ranking Stele, and life-and-death duels. See docs/M13_SPEC.md §2 and §3.

function dayIndex(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

export interface SteleEntry {
  id: string;
  name: string;
  isPlayer: boolean;
  progress: number;
  realm: number;
  stage: number;
  rank: number;
}

/** The slab, strongest first, with you cut into it alongside everyone else. */
export function stele(state: GameState): SteleEntry[] {
  const rows: Omit<SteleEntry, 'rank'>[] = RIVALS.map((r) => {
    const { realm, stage } = rivalCultivation(state, r);
    return { id: r.id, name: r.name, isPlayer: false, progress: rivalProgress(state, r), realm, stage };
  });
  rows.push({
    id: 'you',
    name: state.player.name || 'You',
    isPlayer: true,
    progress: playerProgress(state),
    realm: state.player.realm,
    stage: state.player.stage,
  });
  return rows
    .sort((a, b) => b.progress - a.progress)
    .map((row, i) => ({ ...row, rank: i + 1 }));
}

export function playerRank(state: GameState): number {
  return stele(state).find((e) => e.isPlayer)?.rank ?? 0;
}

export function playerTier(state: GameState): string {
  return steleTier(playerRank(state)).name;
}

// ── Duels you pick ───────────────────────────────────────────────────

export interface DuelOutcome {
  won: boolean;
  text: string;
  rankBefore: number;
  rankAfter: number;
}

export function duelBlocker(state: GameState, rivalId: string, stake: StakeKind): string | null {
  if (!RIVAL_BY_ID[rivalId]) return 'No such cultivator.';
  if (state.action) return 'Finish what you are doing first.';
  if (stake === 'stones' && state.spiritStones < wagerFor(state.player.realm)) {
    return `You cannot cover the wager of ${wagerFor(state.player.realm).toLocaleString()} spirit stones.`;
  }
  return null;
}

/**
 * Challenge someone on the stele. The stake decides what changes hands and what it costs you in
 * karma to demand it.
 */
export function challenge(ctx: GameContext, rivalId: string, stake: StakeKind): DuelOutcome | null {
  const s = ctx.state;
  if (duelBlocker(s, rivalId, stake)) return null;
  const rival = RIVAL_BY_ID[rivalId];
  const def = STAKE_BY_ID[stake];
  const rankBefore = playerRank(s);

  if (def.karma) addKarma(ctx, def.karma);
  const result = duelRival(ctx, rivalId);
  const wager = wagerFor(s.player.realm);

  let detail: string;
  if (result.won) {
    changeRelation(ctx, rivalId, stake === 'setback' ? -30 : -8);
    if (stake === 'stones') {
      s.spiritStones += wager;
      detail = `You take ${wager.toLocaleString()} spirit stones from them.`;
    } else if (stake === 'setback') {
      const rec = s.rivals[rivalId];
      if (rec) rec.setback += SETBACK_FRACTION;
      detail = `${rival.name} is broken. It will be a long time before they climb back.`;
    } else {
      detail = 'They bow, and mean it.';
    }
  } else {
    if (stake === 'stones') {
      const lost = Math.min(s.spiritStones, wager);
      s.spiritStones -= lost;
      detail = `They take ${lost.toLocaleString()} spirit stones.`;
    } else if (stake === 'setback') {
      // What you were willing to do to them is done to you.
      s.player.cultivation = Math.max(0, s.player.cultivation * (1 - SETBACK_FRACTION));
      s.buffs = s.buffs.filter((b) => b.id !== 'duelInjury');
      s.buffs.push({
        id: 'duelInjury',
        name: 'Broken by a duel',
        kind: 'injury',
        modifiers: [
          { key: 'cultivationPct', value: -35 },
          { key: 'maxHpPct', value: -20 },
        ],
        remainingSec: DUEL_INJURY_SEC,
      });
      detail = 'You are carried off the field. It will take a long time to undo this.';
    } else {
      detail = 'You lose, and nothing but your name is dented.';
    }
  }

  const rankAfter = playerRank(s);
  ctx.log(
    result.won ? `⚔️ You defeat ${rival.name}.` : `⚔️ ${rival.name} defeats you.`,
    result.won ? 'success' : 'danger',
  );
  ctx.invalidate();
  const margin = result.won
    ? `You end it on ${Math.round(result.playerHpPct * 100)}% of your vitality.`
    : `They end it on ${Math.round(result.rivalHpPct * 100)}% of theirs.`;
  return { won: result.won, rankBefore, rankAfter, text: `${margin} ${detail}` };
}

// ── Challenges that come to you ──────────────────────────────────────

/**
 * Standing high on the stele draws people who want your place. Runs on the calendar so a rank you
 * earned and then ignored still costs you something to hold.
 */
export function tickStele(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.created || s.player.realm < 1) return;
  const today = dayIndex(s);

  if (s.stele.lastChallengeDay < 0) {
    s.stele.lastChallengeDay = today;
    return;
  }
  if (today - s.stele.lastChallengeDay < CHALLENGE_INTERVAL_DAYS) return;
  s.stele.lastChallengeDay = today;
  if (s.stele.pending) return; // one at a time

  const board = stele(s);
  const rank = board.find((e) => e.isPlayer)?.rank ?? board.length;
  if (!chance(s.rng, challengeChance(rank, board.length))) return;

  // Somebody standing below you comes up the hill.
  const below = board.filter((e) => !e.isPlayer && e.rank > rank);
  const pool = below.length ? below : board.filter((e) => !e.isPlayer);
  if (!pool.length) return;
  const pick = pool[randInt(s.rng, 0, pool.length - 1)];

  s.stele.pending = {
    rivalId: pick.id,
    stake: nextFloat(s.rng) < 0.25 ? 'setback' : 'stones',
    atDay: today,
  };
  ctx.log(`📜 ${pick.name} has cut a challenge into the stele, naming you.`, 'warning');
  ctx.invalidate();
}

/** Accept the challenge waiting for you. */
export function answerChallenge(ctx: GameContext, accept: boolean): DuelOutcome | string | null {
  const s = ctx.state;
  const pending = s.stele.pending;
  if (!pending) return null;
  s.stele.pending = null;

  if (!accept) {
    // Refusing is allowed, and it is remembered.
    changeRelation(ctx, pending.rivalId, -5);
    addKarma(ctx, -3);
    s.stele.refused++;
    ctx.log('You let the challenge stand unanswered. People notice.', 'warning');
    ctx.invalidate();
    return 'You do not answer. Your name stays where it is, and so does the story about you.';
  }

  s.stele.answered++;
  return challenge(ctx, pending.rivalId, pending.stake);
}
