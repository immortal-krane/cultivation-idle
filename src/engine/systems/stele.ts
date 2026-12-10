import { relationLabel, RIVAL_BY_ID, RIVALS, SURGE_CHANCE, SURGE_DAYS, SURGE_TALENT } from '../../data/rivals';
import {
  BROKEN_DAYS,
  CHALLENGE_INTERVAL_DAYS,
  challengeChance,
  DUEL_COOLDOWN_DAYS,
  DUEL_INJURY_SEC,
  PURSE_REFILL_PER_DAY,
  SETBACK_FRACTION,
  STAKE_BY_ID,
  steleTier,
  wagerFor,
  type StakeKind,
} from '../../data/stele';
import { DAYS_PER_MONTH, DAY_REAL_SEC } from '../../data/time';
import { STELE_PURSE_SHARE } from '../../data/upperSlab';
import { chance, nextFloat, randInt } from '../rng';
import { addStat, type GameContext, type GameState, earnStones, spendStones } from '../state';
import { addKarma } from './karma';
import { duelPower } from './power';
import { changeRelation, duelRival, type DuelBlow, livingRivals, playerDuelStats, playerProgress, rivalCultivation, rivalProgress, rivalStats, simulateDuel, surging } from './rivals';
import { amount } from '../numText';
import { witness } from './natures';

// The Ranking Stele, and duels. See docs/SPEC.md (M13) §2 and §3, and "The Martial Stage, fixed".
//
// The slab is an order of names, and only duels change it. Beat someone above you and you take
// their place; they, and everyone between, drop one. Somebody below who beats you takes yours. The
// rivals fight each other too, every ten days, so the order drifts toward who is actually strongest
// even while you are away. Your cultivation decides whether you can win, not where you stand.
//
// A rival will not be challenged again for ten days after you last did. A stone wager is paid out
// of what they carry, which a loss drains and time slowly refills, so the same person cannot be
// robbed twice in a week. Someone broken in a life-and-death duel fights nobody until they mend.

/** How many fights among the rivals each ten days: about half the slab. */
const RIVAL_DUELS_PER_ROUND = Math.ceil(RIVALS.length / 2);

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

/** Everyone on the slab: the rivals still living (systems/rivals.ts, rivalGone), and you. */
const allIds = (state: GameState) => [...livingRivals(state).map((r) => r.id), 'you'];

/**
 * The slab's order, top first. Built the first time by strength (combat power), which is where a
 * fresh stele would put everyone; from then on only duels change it.
 */
export function steleOrder(state: GameState, ctx?: GameContext): string[] {
  const o = state.stele.order ?? [];
  const ALL_IDS = allIds(state);
  if (o.length === ALL_IDS.length && ALL_IDS.every((id) => o.includes(id))) return o;
  const power = (id: string) =>
    id === 'you' ? (ctx ? duelPower(playerDuelStats(ctx)).power : 0) : duelPower(rivalStats(state, RIVAL_BY_ID[id])).power;
  // Anybody already placed keeps their place; anyone new is slotted in by strength.
  const kept = o.filter((id) => ALL_IDS.includes(id));
  const missing = ALL_IDS.filter((id) => !kept.includes(id)).sort((a, b) => power(b) - power(a));
  const order = [...kept];
  for (const id of missing) {
    const at = order.findIndex((x) => power(x) < power(id));
    order.splice(at < 0 ? order.length : at, 0, id);
  }
  return order;
}

/** Make the order real in the save (engine calls only; a render reads `steleOrder`). */
function ensureOrder(ctx: GameContext): string[] {
  const order = steleOrder(ctx.state, ctx);
  ctx.state.stele.order = order;
  return order;
}

/** `winner` takes `loser`'s place if the loser stood above them; everyone between drops one. */
function takePlace(ctx: GameContext, winner: string, loser: string): void {
  const order = ensureOrder(ctx);
  const w = order.indexOf(winner);
  const l = order.indexOf(loser);
  if (w < 0 || l < 0 || w < l) return;
  order.splice(w, 1);
  order.splice(l, 0, winner);
  ctx.state.stele.order = [...order];
}

/**
 * The Butcher of Reedmoor's favour (data/lineage.ts): the rival standing just above you on the slab is
 * set back as if broken in a life-and-death duel, and drops below you. Nobody can say who did it, so
 * it costs you no karma. Returns their name, or null if nobody stands above you.
 */
export function aNameOffTheList(ctx: GameContext): string | null {
  const s = ctx.state;
  const order = ensureOrder(ctx);
  const above = order[order.indexOf('you') - 1];
  const rec = above ? s.rivals[above] : undefined;
  if (!above || !rec || !RIVAL_BY_ID[above]) return null;
  rec.setback += SETBACK_FRACTION;
  rec.brokenUntilDay = dayIndex(s) + BROKEN_DAYS;
  takePlace(ctx, 'you', above);
  ctx.invalidate();
  return RIVAL_BY_ID[above].name;
}

/** The slab, top first, with you cut into it alongside everyone else. */
export function stele(state: GameState): SteleEntry[] {
  return steleOrder(state).map((id, i) => {
    if (id === 'you') {
      return { id, name: state.player.name || 'You', isPlayer: true, progress: playerProgress(state), realm: state.player.realm, stage: state.player.stage, rank: i + 1 };
    }
    const r = RIVAL_BY_ID[id];
    const { realm, stage } = rivalCultivation(state, r);
    return { id, name: r.name, isPlayer: false, progress: rivalProgress(state, r), realm, stage, rank: i + 1 };
  });
}

export function playerRank(state: GameState): number {
  return steleOrder(state).indexOf('you') + 1;
}

// ── A rival's purse and readiness ───────────────────────────────────

/** What a rival can stake right now: a full purse is a wager at their realm, refilling daily. */
export function rivalPurse(state: GameState, rivalId: string): number {
  const rec = state.rivals[rivalId];
  const r = RIVAL_BY_ID[rivalId];
  if (!rec || !r) return 0;
  const full = wagerFor(rivalCultivation(state, r).realm);
  if (rec.purse < 0) return full;
  const days = Math.max(0, dayIndex(state) - rec.purseDay);
  return Math.min(full, Math.round(rec.purse + days * full * PURSE_REFILL_PER_DAY));
}

function setPurse(state: GameState, rivalId: string, amount: number): void {
  const rec = state.rivals[rivalId];
  if (!rec) return;
  rec.purse = Math.max(0, Math.round(amount));
  rec.purseDay = dayIndex(state);
}

/** The stones on the table in a stone duel: the wager of the lower of your two realms, no more than they carry. */
export function wagerAgainst(state: GameState, rivalId: string): number {
  const r = RIVAL_BY_ID[rivalId];
  if (!r) return 0;
  const realm = Math.min(state.player.realm, rivalCultivation(state, r).realm);
  return Math.min(wagerFor(realm), rivalPurse(state, rivalId));
}

/** Days until you may challenge this rival again (0: now). */
export function duelCooldown(state: GameState, rivalId: string): number {
  const rec = state.rivals[rivalId];
  if (!rec || rec.lastDuelDay < 0) return 0;
  return Math.max(0, rec.lastDuelDay + DUEL_COOLDOWN_DAYS - dayIndex(state));
}

// ── Duels you pick ───────────────────────────────────────────────────

export interface DuelOutcome {
  won: boolean;
  text: string;
  /** The bout blow by blow, to be watched (ui/DuelReplay.tsx). */
  blows: DuelBlow[];
  rankBefore: number;
  rankAfter: number;
}

export function duelBlocker(state: GameState, rivalId: string, stake: StakeKind, answering = false): string | null {
  const r = RIVAL_BY_ID[rivalId];
  const rec = state.rivals[rivalId];
  if (!r || !rec) return 'No such cultivator.';
  // A challenge cut against you is answered where you stand: it is over in a moment, and blocking it
  // while you meditated spent the challenge and gave nothing (2026-11-16).
  if (state.action && !answering) return 'Finish what you are doing first.';
  const today = dayIndex(state);
  if (rec.brokenUntilDay > today) return `${r.name} is still mending, and will not fight anyone for ${rec.brokenUntilDay - today} more days.`;
  if (!answering) {
    const wait = duelCooldown(state, rivalId);
    if (wait > 0) return `You fought ${r.name} lately. They will not take the field against you for ${wait} more ${wait === 1 ? 'day' : 'days'}.`;
  }
  if (stake === 'stones') {
    const wager = wagerAgainst(state, rivalId);
    const full = wagerFor(Math.min(state.player.realm, rivalCultivation(state, r).realm));
    if (wager < full * 0.1) return `${r.name} has next to nothing left to stake.`;
    if (state.spiritStones < wager) return `You cannot cover the wager of ${amount(wager)} spirit stones.`;
  }
  return null;
}

/**
 * A duel. The stake decides what changes hands and what it costs you in karma to demand it; the
 * result decides the slab.
 */
/** A friendly bout, won or lost, earns a little respect: the slow road back from a grudge. */
export const FRIENDLY_BOUT_RELATION = 3;

export function challenge(ctx: GameContext, rivalId: string, stake: StakeKind, answering = false): DuelOutcome | null {
  const s = ctx.state;
  if (duelBlocker(s, rivalId, stake, answering)) return null;
  const rival = RIVAL_BY_ID[rivalId];
  const def = STAKE_BY_ID[stake];
  ensureOrder(ctx);
  const rankBefore = playerRank(s);
  const wager = wagerAgainst(s, rivalId);
  const rec = s.rivals[rivalId];
  rec.lastDuelDay = dayIndex(s);

  // Demanding blood is on you; answering a challenge somebody else cut into the stele is not.
  if (def.karma && !answering) addKarma(ctx, def.karma, `Challenged a rival to ${def.name}`);
  // Demanding blood is a deed people hear of (roadmap stage 60); so is breaking the one who lost it.
  if (stake === 'setback' && !answering) witness(ctx, 'ruthless', `Challenged ${rival.name} to life and death`, rivalId);
  const result = duelRival(ctx, rivalId);

  let detail: string;
  if (result.won) {
    // A wager or a death-match they cut into the stele themselves was their idea: losing it stings, but
    // it is no new grudge against you for winning (Zacksterkills: a +27 rival fell to -3 for a challenge
    // they had made). Demanding blood yourself still costs the -30 it always did.
    const sour = stake === 'setback' ? (answering ? 0 : -30) : stake === 'stones' ? (answering ? 0 : -8) : FRIENDLY_BOUT_RELATION;
    changeRelation(ctx, rivalId, sour);
    takePlace(ctx, 'you', rivalId);
    if (stake === 'stones') {
      earnStones(s, wager, 'Duels and wagers');
      setPurse(s, rivalId, rivalPurse(s, rivalId) - wager);
      detail = `You take ${amount(wager)} spirit stones from them.`;
    } else if (stake === 'setback') {
      rec.setback += SETBACK_FRACTION;
      rec.brokenUntilDay = dayIndex(s) + BROKEN_DAYS;
      detail = `${rival.name} is broken. It will be a long time before they climb back.`;
    } else {
      detail = 'They bow, and mean it.';
    }
  } else {
    takePlace(ctx, rivalId, 'you');
    if (stake === 'stones') {
      const lost = Math.min(s.spiritStones, wager);
      spendStones(s, lost, 'Duels and wagers');
      setPurse(s, rivalId, rivalPurse(s, rivalId) + lost);
      detail = `They take ${amount(lost)} spirit stones.`;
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
      changeRelation(ctx, rivalId, FRIENDLY_BOUT_RELATION);
      detail = 'You lose, and nothing but your name is dented.';
    }
  }

  const rankAfter = playerRank(s);
  s.stele.bestRank = Math.min(s.stele.bestRank ?? 99, rankAfter);
  // The log names what changed hands (or that nothing did), so a bout never ends in silence.
  ctx.log(`⚔️ ${result.won ? `You defeat ${rival.name}.` : `${rival.name} defeats you.`} ${detail}`, result.won ? 'success' : 'danger');
  ctx.invalidate();
  const margin = result.won
    ? `You end it on ${Math.round(result.playerHpPct * 100)}% of your vitality.`
    : `They end it on ${Math.round(result.rivalHpPct * 100)}% of theirs.`;
  return { won: result.won, rankBefore, rankAfter, text: `${margin} ${detail}`, blows: result.blows ?? [] };
}

export interface ChallengeAllOutcome {
  /** Rivals beaten, in the order fought. */
  won: string[];
  /** The rival who beat you, which ended the run (null if none did). */
  lostTo: string | null;
  /** Rivals passed over because a single challenge would have been refused. */
  skipped: number;
  /** The last bout fought, to be watched. */
  last: DuelOutcome | null;
  rankBefore: number;
  rankAfter: number;
}

/**
 * Challenge every rival on the slab, top to bottom as it stood when you began, one bout after another,
 * and stop at the first loss. A rival who would refuse a single challenge (cooldown, mending, purse,
 * your own stones) is passed over; the same rules and costs apply to each bout. Null if nobody could
 * be challenged at all.
 */
export function challengeAll(ctx: GameContext, stake: StakeKind): ChallengeAllOutcome | null {
  const s = ctx.state;
  // The weakest first, from the foot of the slab up: a run that stops at the first loss wins the most that way.
  const ids = steleOrder(s, ctx).filter((id) => id !== 'you').reverse();
  const out: ChallengeAllOutcome = { won: [], lostTo: null, skipped: 0, last: null, rankBefore: playerRank(s), rankAfter: playerRank(s) };
  for (const id of ids) {
    if (duelBlocker(s, id, stake)) {
      out.skipped++;
      continue;
    }
    const r = challenge(ctx, id, stake);
    if (!r) {
      out.skipped++;
      continue;
    }
    out.last = r;
    if (!r.won) {
      out.lostTo = id;
      break;
    }
    out.won.push(id);
  }
  out.rankAfter = playerRank(s);
  return out.last ? out : null;
}

// ── The slab moving without you ──────────────────────────────────────

/**
 * The next round's bouts, drawn a round ahead so they can be bet on (a player's ask): two rivals next
 * to each other on the slab, each rival in one bout at most. "Next to each other" reads across your
 * name: they fought only their direct neighbours, so nobody ever crossed you, and a Body Integration
 * rival sat above you for good while Earth Immortals waited below (the owner's screenshot of the slab).
 */
function drawCard(ctx: GameContext): [string, string][] {
  const s = ctx.state;
  const order = ensureOrder(ctx);
  const today = dayIndex(s);
  const ready = (id: string) => (s.rivals[id]?.brokenUntilDay ?? -1) <= today;
  const rivalsOnly = order.filter((id) => id !== 'you');
  const pairs: [string, string][] = [];
  for (let i = 0; i + 1 < rivalsOnly.length; i++) if (ready(rivalsOnly[i]) && ready(rivalsOnly[i + 1])) pairs.push([rivalsOnly[i], rivalsOnly[i + 1]]);
  const card: [string, string][] = [];
  const used = new Set<string>();
  while (pairs.length && card.length < RIVAL_DUELS_PER_ROUND) {
    const [a, b] = pairs.splice(randInt(s.rng, 0, pairs.length - 1), 1)[0];
    if (used.has(a) || used.has(b)) continue;
    used.add(a);
    used.add(b);
    card.push([a, b]);
  }
  return card;
}

/**
 * One bout of the card: whoever stands lower now challenges the other, and takes their place if they
 * win. Returns the winner, or null when it is not fought (one of them broken since).
 */
function fightBout(ctx: GameContext, x: string, y: string): string | null {
  const s = ctx.state;
  const order = ensureOrder(ctx);
  const today = dayIndex(s);
  const ready = (id: string) => !!RIVAL_BY_ID[id] && order.includes(id) && (s.rivals[id]?.brokenUntilDay ?? -1) <= today;
  if (!ready(x) || !ready(y)) return null;
  const [upper, lower] = order.indexOf(x) < order.indexOf(y) ? [x, y] : [y, x];
  const result = simulateDuel(s.rng, rivalStats(s, RIVAL_BY_ID[lower]), rivalStats(s, RIVAL_BY_ID[upper]));
  if (!result.won) return upper;
  const me = order.indexOf('you');
  const passesYou = order.indexOf(upper) < me && order.indexOf(lower) > me;
  // Two rivals trade places and nobody else moves: your place changes only through your own duels.
  // Taking the loser's place pushed everyone between down one, you included, so a weak rival just
  // above you was pushed down with you and never fell below.
  const next = [...order];
  next[order.indexOf(upper)] = lower;
  next[order.indexOf(lower)] = upper;
  s.stele.order = next;
  // Told only when it moves you: half the slab fights each round, and the rest is the slab's business.
  if (passesYou) ctx.log(`📜 ${RIVAL_BY_ID[lower].name} has beaten ${RIVAL_BY_ID[upper].name}: they trade places, across yours on the stele.`, 'info');
  return lower;
}

/** The share of a winning bet's winnings the stele's keeper takes. */
export const BET_CUT = 0.1;
/** A long shot pays at most this many times the stake. */
export const BET_MAX_RETURN = 10;

const boutOddsCache = new Map<string, number>();

/** The chance `on` beats `other` in a bout between them as they stand now. */
export function boutOdds(state: GameState, on: string, other: string): number {
  const a = RIVAL_BY_ID[on];
  const b = RIVAL_BY_ID[other];
  if (!a || !b) return 0;
  const sa = rivalStats(state, a);
  const sb = rivalStats(state, b);
  const key = [on, other, sa.realm, Math.round(sa.maxHp), Math.round(sa.attack), sb.realm, Math.round(sb.maxHp), Math.round(sb.attack)].join('|');
  const cached = boutOddsCache.get(key);
  if (cached !== undefined) return cached;
  const rng = { seed: 0xb0a7 };
  let wins = 0;
  const runs = 120;
  for (let i = 0; i < runs; i++) if (simulateDuel(rng, sa, sb).won) wins++;
  if (boutOddsCache.size > 400) boutOddsCache.clear();
  // Never quite certain either way: a bout is a bout.
  const odds = Math.max(0.02, Math.min(0.98, wins / runs));
  boutOddsCache.set(key, odds);
  return odds;
}

/**
 * What a winning stake of `stones` on a fighter with these odds returns, the stake included: the
 * stake back, and the fair winnings less the keeper's tenth. Taken from the whole, a favourite at
 * 98% paid back less than was staked.
 */
export function betReturn(stones: number, odds: number): number {
  const winnings = (1 / Math.max(0.02, odds) - 1) * (1 - BET_CUT);
  return Math.floor(stones * Math.min(BET_MAX_RETURN, 1 + winnings));
}

/** The most you may stake on one bout: the stone wager of your realm. */
export function betLimit(state: GameState): number {
  return wagerFor(state.player.realm);
}

/** The round's bouts as they stand, drawn now if there are none yet (a save from before). */
function steleCard(ctx: GameContext): [string, string][] {
  const s = ctx.state;
  if (!s.stele.card.length) s.stele.card = drawCard(ctx);
  return s.stele.card;
}

/** Why this bet cannot be placed, or null. */
export function betBlocker(state: GameState, a: string, b: string, on: string, stones: number): string | null {
  if (state.stele.bet) return 'You already have a stake on this round.';
  if (!state.stele.card.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return 'That bout is not on the card.';
  if (on !== a && on !== b) return 'Back one of the two who fight.';
  if (!(stones >= 1)) return 'Stake something.';
  if (stones > betLimit(state)) return `No more than ${amount(betLimit(state))} stones on one bout.`;
  if (state.spiritStones < stones) return 'You do not have the stones.';
  return null;
}

/** Stake stones on one fighter of a bout on the card. Paid when the round is fought. */
export function placeBet(ctx: GameContext, a: string, b: string, on: string, stones: number): boolean {
  const s = ctx.state;
  stones = Math.floor(stones);
  if (betBlocker(s, a, b, on, stones)) return false;
  const odds = boutOdds(s, on, on === a ? b : a);
  spendStones(s, stones, 'Duels and wagers');
  s.stele.bet = { a, b, on, stones, odds };
  ctx.log(`📜 You stake ${amount(stones)} spirit stones on ${RIVAL_BY_ID[on].name}, at ${Math.round(odds * 100)}% to win.`, 'info');
  ctx.invalidate();
  return true;
}

/** Take a stake back before the round is fought. */
export function withdrawBet(ctx: GameContext): boolean {
  const s = ctx.state;
  const bet = s.stele.bet;
  if (!bet) return false;
  earnStones(s, bet.stones, 'Duels and wagers');
  s.stele.bet = null;
  ctx.invalidate();
  return true;
}

/** Days until the rivals' next round is fought. */
export function daysToRound(state: GameState): number {
  if (state.stele.lastChallengeDay < 0) return CHALLENGE_INTERVAL_DAYS;
  return Math.max(0, CHALLENGE_INTERVAL_DAYS - (dayIndex(state) - state.stele.lastChallengeDay));
}

/** The round: every bout on the card fought, your stake settled, and the next card drawn. */
function fightRound(ctx: GameContext): void {
  const s = ctx.state;
  const card = steleCard(ctx);
  const winners = new Map<string, string | null>();
  for (const [a, b] of card) winners.set(`${a}|${b}`, fightBout(ctx, a, b));
  const bet = s.stele.bet;
  if (bet) {
    s.stele.bet = null;
    const won = winners.get(`${bet.a}|${bet.b}`) ?? winners.get(`${bet.b}|${bet.a}`) ?? null;
    const name = RIVAL_BY_ID[bet.on]?.name ?? 'your fighter';
    if (won === null) {
      earnStones(s, bet.stones, 'Duels and wagers');
      ctx.log(`📜 The bout you staked on was not fought. Your ${amount(bet.stones)} stones come back.`, 'info');
    } else if (won === bet.on) {
      const paid = betReturn(bet.stones, bet.odds);
      earnStones(s, paid, 'Duels and wagers');
      addStat(s, 'betsWon', 1);
      ctx.log(`📜 ${name} wins, and so do you: ${amount(paid)} spirit stones.`, 'loot');
    } else {
      ctx.log(`📜 ${name} loses the bout, and your ${amount(bet.stones)} stones with it.`, 'warning');
    }
  }
  s.stele.card = drawCard(ctx);
}

/** How far below you, in realms, a rival may stand and still come to challenge you. */
export const CHALLENGER_REACH = 1;

/** What letting a challenge stand costs: favour with the challenger, and karma. */
export const REFUSE_RELATION = -5;
export const REFUSE_KARMA = -3;

/**
 * Whether a rival is openly hostile to you: the Grudge and Sworn Enemy tiers of data/rivals.ts
 * (relationLabel). Only they cut a life-and-death challenge against your name; a friend comes for
 * your place with a friendly bout or a wager (Zacksterkills: a Sworn Friend at +100 demanded blood).
 */
export function hostileRival(state: GameState, rivalId: string): boolean {
  const name = relationLabel(state.rivals[rivalId]?.relation ?? 0).name;
  return name === 'Grudge' || name === 'Sworn Enemy';
}

/**
 * The stake a challenger names, chosen after the challenger: a quarter of the time a hostile rival
 * wants blood; otherwise (and always, for anyone not hostile) stones when they can be wagered, else a
 * friendly bout. One roll either way, so how often challenges come and who brings them is unchanged.
 */
function stakeFor(state: GameState, rivalId: string, roll: number): StakeKind {
  if (roll < 0.25 && hostileRival(state, rivalId)) return 'setback';
  if (roll < 0.25) return 'nothing';
  return wagerAgainst(state, rivalId) > 0 ? 'stones' : 'nothing';
}

/**
 * A life-and-death challenge still standing from a rival who is no longer hostile (a save from before
 * stakes followed the tier, or favour won since it was cut): they take back the blood and stand on a
 * wager or a friendly bout instead. The challenge itself, and its day, stand.
 */
export function settlePendingStake(ctx: GameContext): void {
  const s = ctx.state;
  const pending = s.stele.pending;
  if (!pending || pending.stake !== 'setback' || hostileRival(s, pending.rivalId)) return;
  const stake: StakeKind = wagerAgainst(s, pending.rivalId) > 0 ? 'stones' : 'nothing';
  s.stele.pending = { ...pending, stake };
  const name = RIVAL_BY_ID[pending.rivalId]?.name ?? 'Your challenger';
  ctx.log(`📜 ${name} wants no blood between you: their challenge now stands as ${STAKE_BY_ID[stake].name.toLowerCase()}.`, 'info');
  ctx.invalidate();
}

/** What letting the waiting challenge stand would cost, to say before it is done. */
export function refusalCost(state: GameState): { rankNow: number; rankAfter: number; relation: number; karma: number } | null {
  const pending = state.stele.pending;
  if (!pending) return null;
  const order = state.stele.order;
  const me = order.indexOf('you');
  const them = order.indexOf(pending.rivalId);
  const rankNow = me + 1;
  return { rankNow, rankAfter: them > me && me >= 0 ? rankNow + 1 : rankNow, relation: REFUSE_RELATION, karma: REFUSE_KARMA };
}

/**
 * Every ten days: the rivals fight among themselves, and somebody below you may come to take your
 * place. Runs on the calendar, so a rank you earned and then ignored still has to be held.
 */
export function tickStele(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.created || s.player.realm < 1) return;
  settlePendingStake(ctx);
  const today = dayIndex(s);
  if (s.stele.checkedDay !== today && s.stele.lastChallengeDay >= 0) {
    s.stele.checkedDay = today;
    payAndHold(ctx, today);
  }

  if (s.stele.lastChallengeDay < 0) {
    s.stele.lastChallengeDay = today;
    ensureOrder(ctx);
    return;
  }
  if (today - s.stele.lastChallengeDay < CHALLENGE_INTERVAL_DAYS) {
    // A save from before the card, or a round when too many were mending: draw it to bet on.
    if (!s.stele.card.length && !s.stele.bet) steleCard(ctx);
    return;
  }
  s.stele.lastChallengeDay = today;
  // Half the slab fights every ten days, so the order keeps up with who has grown strong. Two fights
  // a time could not: rivals climb whole realms between visits.
  fightRound(ctx);
  if (s.stele.pending) return; // one at a time
  if (breakThrough(ctx, today)) return;

  const order = ensureOrder(ctx);
  const rank = order.indexOf('you') + 1;
  if (!chance(s.rng, challengeChance(rank, order.length))) return;

  // Somebody standing below you, and fit to fight, comes up the hill: mended, and within a realm of
  // you. A Grade 5 cutting a life-and-death challenge to a Grade 9 was a joke nobody laughed at
  // (inirlan), and lost them their place for a fight they could never win.
  const below = order
    .slice(rank)
    .filter((id) => (s.rivals[id]?.brokenUntilDay ?? -1) <= today && RIVAL_BY_ID[id] && rivalProgress(s, RIVAL_BY_ID[id]) >= playerProgress(s) - CHALLENGER_REACH);
  if (!below.length) return;
  const pick = below[randInt(s.rng, 0, below.length - 1)];
  const stake = stakeFor(s, pick, nextFloat(s.rng));
  s.stele.pending = { rivalId: pick, stake, atDay: today };
  ctx.log(`📜 ${RIVAL_BY_ID[pick].name} has cut a challenge into the stele, naming you.`, 'warning');
  ctx.invalidate();
}

/**
 * A rival's breakthrough (data/rivals.ts, SURGE_LEAD): now and then a gifted rival close behind you
 * comes out of seclusion a step past you, and names you on the stele. One at a time, and only from
 * Foundation Establishment up, so the first steps of a life are left in peace.
 */
function breakThrough(ctx: GameContext, today: number): boolean {
  const s = ctx.state;
  if (s.player.realm < 1 || RIVALS.some((r) => surging(s, r.id))) return false;
  if (!chance(s.rng, SURGE_CHANCE)) return false;
  const me = playerProgress(s);
  const near = livingRivals(s).filter(
    (r) => r.talent >= SURGE_TALENT && (s.rivals[r.id]?.brokenUntilDay ?? -1) <= today && rivalProgress(s, r) >= me - 1 && rivalProgress(s, r) < me,
  );
  if (!near.length) return false;
  const pick = near[randInt(s.rng, 0, near.length - 1)];
  s.rivals[pick.id].surgeUntilDay = today + SURGE_DAYS;
  const stake: StakeKind = wagerAgainst(s, pick.id) > 0 ? 'stones' : 'nothing';
  s.stele.pending = { rivalId: pick.id, stake, atDay: today };
  ctx.log(`📜 ${pick.name} comes out of seclusion a step past you, and cuts a challenge into the stele naming you.`, 'warning');
  ctx.invalidate();
  return true;
}

/** The month's purse for your place on the slab, at your realm (data/upperSlab.ts, STELE_PURSE_SHARE). */
export function stelePurse(state: GameState): number {
  return Math.round(wagerFor(state.player.realm) * (STELE_PURSE_SHARE[steleTier(playerRank(state)).name] ?? 0));
}

/**
 * Once a day: how long you have held the First Name (its achievement counts the longest run), and
 * at the turn of a month the purse your place has earned. A place held is now worth something.
 */
function payAndHold(ctx: GameContext, today: number): void {
  const s = ctx.state;
  const first = playerRank(s) === 1;
  if (!first) s.stele.firstSince = -1;
  else {
    if (s.stele.firstSince < 0) s.stele.firstSince = today;
    s.stats.steleFirstDays = Math.max(s.stats.steleFirstDays ?? 0, today - s.stele.firstSince);
  }
  const month = Math.floor(today / DAYS_PER_MONTH);
  if (s.stele.purseMonth < 0) {
    s.stele.purseMonth = month;
    return;
  }
  if (month <= s.stele.purseMonth) return;
  s.stele.purseMonth = month;
  const purse = stelePurse(s);
  if (purse > 0) {
    earnStones(s, purse, 'Duels and wagers');
    ctx.log(`📜 The stele's purse for the ${steleTier(playerRank(s)).name}: ${amount(purse)} spirit stones.`, 'loot');
  }
}

/**
 * How you answer a challenge cut against your name: on the terms they named, as a friendly bout
 * instead (your rank defended, nobody broken: offered against a life-and-death challenge), or not at all.
 */
export type ChallengeAnswer = 'accept' | 'friendly' | 'refuse';

/** Answer the challenge waiting for you, or let it stand. `true` and `false` are accept and refuse. */
export function answerChallenge(ctx: GameContext, answer: boolean | ChallengeAnswer): DuelOutcome | string | null {
  const s = ctx.state;
  settlePendingStake(ctx);
  const pending = s.stele.pending;
  if (!pending) return null;
  const how: ChallengeAnswer = answer === true ? 'accept' : answer === false ? 'refuse' : answer;
  s.stele.pending = null;

  if (how === 'refuse') {
    // Refusing is allowed, and it is remembered: they take your place by default.
    changeRelation(ctx, pending.rivalId, REFUSE_RELATION);
    addKarma(ctx, REFUSE_KARMA, 'Refused a challenge on the stele');
    witness(ctx, 'yield', `Let ${RIVAL_BY_ID[pending.rivalId]?.name ?? 'a rival'}'s challenge stand`, pending.rivalId);
    takePlace(ctx, pending.rivalId, 'you');
    s.stele.refused++;
    ctx.log('You let the challenge stand unanswered. They take your place on the stele by default.', 'warning');
    ctx.invalidate();
    return 'You do not answer. They take your place on the stele by default, and the story goes round.';
  }

  // Answering is never blocked by the ten days you would wait to challenge them yourself.
  const named: StakeKind = how === 'friendly' ? 'nothing' : pending.stake;
  const stonesBlocker = named === 'stones' ? duelBlocker(s, pending.rivalId, 'stones', true) : null;
  const stake = stonesBlocker ? 'nothing' : named;
  const blocked = duelBlocker(s, pending.rivalId, stake, true);
  if (blocked) {
    // Never spent for nothing: say why there is no bout, and the challenge lapses with no harm done.
    const text = `The challenge lapses: ${blocked}`;
    ctx.log(`📜 ${text}`, 'info');
    ctx.invalidate();
    return text;
  }
  s.stele.answered++;
  // Answered on the terms named, it is a challenge met; a death-match turned into a friendly bout spares them.
  const named_ = RIVAL_BY_ID[pending.rivalId]?.name ?? 'a rival';
  if (how === 'friendly' && pending.stake === 'setback') witness(ctx, 'spare', `Met ${named_}'s death-match as a friendly bout`, pending.rivalId);
  else if (how === 'accept') witness(ctx, 'stand', `Answered ${named_}'s challenge`, pending.rivalId);
  // The stones were named on the stele, but cannot change hands now (too few on either side): it is
  // fought as a friendly bout, and it says so instead of paying nothing in silence.
  if (stonesBlocker) ctx.log(`📜 The stone wager is off, so this is a friendly bout with no stones staked: ${stonesBlocker}`, 'info');
  const out = challenge(ctx, pending.rivalId, stake, true);
  if (out && stonesBlocker) out.text = `No stones were staked (${stonesBlocker}) ${out.text}`;
  return out;
}
