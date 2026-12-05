import { CURSE_BY_ID } from '../../data/curses';
import { TECHNIQUE_SLOTS } from '../../data/combat';
import {
  BEING_FORMS,
  BEING_INK_PER_PART,
  BEING_NAME_MAX,
  BEING_PART_FLOOR,
  BEING_PART_QTY,
  BEING_PARTS_MAX,
  BEING_POWER_BASE,
  BEING_POWER_PER_PART,
  CREATION_REALM,
  ETERNITY_REALM,
  LADDER_BONUS_MAX,
  LADDER_BONUS_PER_RUNG,
  LADDER_MAX,
  LADDER_STEP_MULT,
  PACT_BY_ID,
  PACT_REALM,
  UNBIND_REALM,
  UNWRITE_REALM,
  VOID_LOSS_KEEP,
  VOID_MATERIAL_EVERY,
  VOID_MAX_DEPTH,
  VOID_PURSE_GROWTH,
  VOID_PURSE_KILLS,
  VOID_REALM,
  VOID_STEP_MULT,
  type Unbinding,
} from '../../data/beyondPath';
import { highRegionParts } from '../../data/highRealms';
import { ITEMS } from '../../data/items';
import { REALMS, realmTitle } from '../../data/realms';
import type { Modifier } from '../../data/types';
import { addStat, earnStones, type GameContext, type GameState } from '../state';
import { addItem, itemCount, removeItem } from './inventory';
import { effectiveLuck } from './luck';
import { playerDuelStats, playerProgress, simulateDuel, statsAtProgress, type DuelStats } from './rivals';
import { localDateKey } from './time';
import { companionSlotCount } from './beasts';
import { slotCount } from './treasures';
import { amount } from '../numText';
import { wallClock } from '../clock';

/**
 * The Path Beyond the Dao: the power of each of the six realms past the Nameless One.
 *
 * Void Walker: a walk out through the gaps between universes once a day, a chain of fights with a purse
 * that grows, and the choice at every step between going on and going home. Abyssal Origin: a pact,
 * one bonus given up for another. Unbound Existence: one rule untied. Beyond Creation: a being made from
 * the parts of what you have killed, which fights beside you. The Unwritten: once a life, one thing that
 * happened to you did not. True Eternity: the years stop, and there is a ladder with no top.
 */

/** A gap or a rung: the world's strength at your own place in it, made harder by how far you have come. */
function foeAt(state: GameState, mult: number): DuelStats {
  const base = statsAtProgress(playerProgress(state), 1, null, 'qi', 'human');
  const defense = { ...base.defense };
  for (const k of Object.keys(defense) as (keyof typeof defense)[]) defense[k] *= mult;
  return { ...base, maxHp: base.maxHp * mult, attack: base.attack * mult, defense };
}

const oddsCache = new Map<string, number>();

function oddsAgainst(ctx: GameContext, them: DuelStats): number {
  const me = playerDuelStats(ctx);
  const luck = effectiveLuck(ctx.state, ctx.mods());
  const key = [them.maxHp, them.attack, luck, me.maxHp, me.attack, me.accuracy, me.evasion, me.attackIntervalSec].map((v) => v.toPrecision(4)).join('|');
  const hit = oddsCache.get(key);
  if (hit !== undefined) return hit;
  const rng = { seed: 0x5ea1 };
  let wins = 0;
  for (let i = 0; i < 80; i++) if (simulateDuel(rng, me, them, luck).won) wins++;
  if (oddsCache.size > 200) oddsCache.clear();
  oddsCache.set(key, wins / 80);
  return wins / 80;
}

// ── Void Walker ──────────────────────────────────────────

export function voidBlocker(state: GameState, now = wallClock()): string | null {
  if (state.player.realm < VOID_REALM) return `From ${realmTitle(VOID_REALM)}.`;
  if (state.beyond.voidWalk) return 'You are out in the gaps already.';
  if (state.beyond.voidDay === localDateKey(now)) return 'You have walked the gaps today. Tomorrow.';
  return null;
}

/** Set out: the walk is for today, whether you get far or not. */
export function startVoidWalk(ctx: GameContext, now = wallClock()): boolean {
  const s = ctx.state;
  if (voidBlocker(s, now)) return false;
  s.beyond.voidDay = localDateKey(now);
  s.beyond.voidWalk = { depth: 0, stones: 0, items: 0 };
  ctx.log('🕳️ You step out between the universes. Nothing is holding you up.', 'realm');
  ctx.invalidate();
  return true;
}

function voidFoe(state: GameState): DuelStats {
  return foeAt(state, Math.pow(VOID_STEP_MULT, state.beyond.voidWalk?.depth ?? 0));
}

export function voidOdds(ctx: GameContext): number {
  return oddsAgainst(ctx, voidFoe(ctx.state));
}

/** What the next gap would add to the purse. */
export function voidGapStones(state: GameState, depth: number): number {
  return Math.round(REALMS[state.player.realm].stats.maxQi * 0.8 * VOID_PURSE_KILLS * (1 + VOID_PURSE_GROWTH * depth));
}

/** What lies out there, at your realm. */
const voidMaterial = (state: GameState) => (state.player.realm >= CREATION_REALM ? 'unwritten_ink' : 'abyss_pearl');

function bank(ctx: GameContext, stones: number, items: number): void {
  const s = ctx.state;
  if (stones > 0) earnStones(s, stones, 'The gaps');
  if (items > 0) addItem(s, voidMaterial(s), items);
}

export interface WalkStep {
  won: boolean;
  text: string;
}

/** The next gap. Win, and the purse grows; lose, and you come home with half of it. */
export function walkOn(ctx: GameContext): WalkStep | null {
  const s = ctx.state;
  const walk = s.beyond.voidWalk;
  if (!walk || s.player.realm < VOID_REALM) return null;
  const won = simulateDuel(s.rng, playerDuelStats(ctx), voidFoe(s), effectiveLuck(s, ctx.mods())).won;
  if (!won) {
    const stones = Math.round(walk.stones * VOID_LOSS_KEEP);
    const items = Math.floor(walk.items * VOID_LOSS_KEEP);
    bank(ctx, stones, items);
    addStat(s, 'voidDepthBanked', Math.max(0, walk.depth - (s.stats.voidDepthBanked ?? 0)));
    s.beyond.voidBest = Math.max(s.beyond.voidBest, walk.depth);
    s.beyond.voidWalk = null;
    const text = `The ${ordinal(walk.depth + 1)} gap throws you back to where you started, with half of what you carried.`;
    ctx.log(`🕳️ ${text}`, 'warning');
    ctx.invalidate();
    return { won: false, text };
  }
  walk.stones += voidGapStones(s, walk.depth);
  walk.depth++;
  if (walk.depth % VOID_MATERIAL_EVERY === 0) walk.items++;
  // There is an end to it: at the last gap you turn back, and it takes you home with all of it.
  if (walk.depth >= VOID_MAX_DEPTH) {
    const text = `You have come to the last gap there is. You turn back with everything.`;
    walkHome(ctx);
    return { won: true, text };
  }
  ctx.invalidate();
  return { won: true, text: `Through the ${ordinal(walk.depth)} gap.` };
}

/** Walk home with the whole purse. */
export function walkHome(ctx: GameContext): boolean {
  const s = ctx.state;
  const walk = s.beyond.voidWalk;
  if (!walk) return false;
  bank(ctx, walk.stones, walk.items);
  addStat(s, 'voidDepthBanked', Math.max(0, walk.depth - (s.stats.voidDepthBanked ?? 0)));
  s.beyond.voidBest = Math.max(s.beyond.voidBest, walk.depth);
  s.beyond.voidWalk = null;
  ctx.log(`🕳️ You come home from ${walk.depth} ${walk.depth === 1 ? 'gap' : 'gaps'} out, with your whole purse${walk.items ? ` and ${walk.items} ${ITEMS[voidMaterial(s)].name}` : ''}.`, 'success');
  ctx.invalidate();
  return true;
}

function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}

// ── Abyssal Origin ───────────────────────────────────────

export function pactBlocker(state: GameState, id: string | null, now = wallClock()): string | null {
  if (state.player.realm < PACT_REALM) return `From ${realmTitle(PACT_REALM)}.`;
  if (id !== null && !PACT_BY_ID[id]) return 'There is no such pact.';
  if (id === state.beyond.pact) return id ? 'You are sworn to it already.' : 'You are sworn to nothing.';
  // Breaking a pact is always allowed. Swearing a new one waits a day.
  if (id !== null && state.beyond.pactDay === localDateKey(now)) return 'The abyss deals once a day. Tomorrow.';
  return null;
}

/** Swear to a pact, or (with null) break the one you have. */
export function swearPact(ctx: GameContext, id: string | null, now = wallClock()): boolean {
  const s = ctx.state;
  if (pactBlocker(s, id, now)) return false;
  s.beyond.pact = id;
  if (id) {
    s.beyond.pactDay = localDateKey(now);
    addStat(s, 'pactsSworn');
    ctx.log(`🤝 You swear to it: ${PACT_BY_ID[id].name.toLowerCase()}.`, 'realm');
  } else {
    ctx.log('🤝 You break the pact, and you get back what you gave.', 'info');
  }
  ctx.invalidate();
  return true;
}

// ── Unbound Existence ────────────────────────────────────

const unbound = (state: GameState, what: Unbinding) => state.player.realm >= UNBIND_REALM && state.beyond.unbound === what;

/** How many techniques the belt holds. */
export function beltSize(state: GameState): number {
  return TECHNIQUE_SLOTS + (unbound(state, 'technique') ? 1 : 0);
}

export const unboundTreasureSlots = (state: GameState) => (unbound(state, 'treasure') ? 1 : 0);
export const unboundCompanionSlots = (state: GameState) => (unbound(state, 'companion') ? 1 : 0);

export function unbindBlocker(state: GameState, what: Unbinding, now = wallClock()): string | null {
  if (state.player.realm < UNBIND_REALM) return `From ${realmTitle(UNBIND_REALM)}.`;
  if (state.beyond.unbound === what) return 'That one is untied already.';
  if (state.beyond.unboundDay === localDateKey(now)) return 'A rule takes a day to tie and untie. Tomorrow.';
  return null;
}

/** Make every belt the size it should be: a fifth slot while the rule is untied, and none after. */
function fitBelts(state: GameState): void {
  const size = beltSize(state);
  const fit = (belt: (string | null)[]) => {
    while (belt.length < size) belt.push(null);
    belt.length = size;
  };
  fit(state.player.loadout);
  for (const belt of Object.values(state.player.loadouts)) if (belt) fit(belt);
}

/** Untie one rule. The one you untied before goes back on, and what it held goes back with it. */
export function unbind(ctx: GameContext, what: Unbinding, now = wallClock()): boolean {
  const s = ctx.state;
  if (unbindBlocker(s, what, now)) return false;
  s.beyond.unbound = what;
  s.beyond.unboundDay = localDateKey(now);
  fitBelts(s);
  // The extra place at your side or among your treasures is only there while its rule is untied.
  s.beasts.companions = s.beasts.companions.map((uid, i) => (i < companionSlotCount(s) ? uid : null));
  s.treasures.attuned = s.treasures.attuned.map((uid, i) => (i < slotCount(s) ? uid : null));
  ctx.log('🪢 One rule lets go of you.', 'realm');
  ctx.invalidate();
  return true;
}

// ── Beyond Creation ──────────────────────────────────────

/** The parts good enough to build with: the part of every boss from Boundless Transcendent up. */
export function buildingParts(): string[] {
  return highRegionParts()
    .filter((r) => r.floor >= BEING_PART_FLOOR)
    .flatMap((r) => r.bossParts);
}

export function beingPower(state: GameState): number {
  const b = state.beyond.being;
  return b ? Math.round((BEING_POWER_BASE + BEING_POWER_PER_PART * b.parts.length) * 100) / 100 : 0;
}

/** The being, if you have made one, as an ally: only while you are still one who could. */
export function beingAlly(state: GameState): { name: string; icon: string; power: number } | null {
  const b = state.beyond.being;
  if (!b || state.player.realm < CREATION_REALM) return null;
  return { name: b.name, icon: b.icon, power: beingPower(state) };
}

export function makeBlocker(state: GameState, name: string): string | null {
  if (state.player.realm < CREATION_REALM) return `From ${realmTitle(CREATION_REALM)}.`;
  if (state.beyond.being) return 'You have made one already. It would not take it well.';
  const n = name.trim();
  if (!n) return 'It needs a name.';
  if (n.length > BEING_NAME_MAX) return `A name of ${BEING_NAME_MAX} letters at most.`;
  return null;
}

export function makeBeing(ctx: GameContext, name: string, icon: string): boolean {
  const s = ctx.state;
  if (makeBlocker(s, name) || !BEING_FORMS.some((f) => f.icon === icon)) return false;
  s.beyond.being = { name: name.trim(), icon, parts: [] };
  ctx.log(`🗿 You make something out of nothing much, and call it ${name.trim()}. It gets up.`, 'realm');
  ctx.invalidate();
  return true;
}

export const inkFor = (state: GameState) => BEING_INK_PER_PART * ((state.beyond.being?.parts.length ?? 0) + 1);

export function partBlocker(state: GameState, itemId: string): string | null {
  const b = state.beyond.being;
  if (!b) return 'Make it first.';
  if (b.parts.length >= BEING_PARTS_MAX) return 'It is finished. There is nothing more it needs.';
  if (!buildingParts().includes(itemId)) return 'That is not good enough to build with.';
  if (b.parts.includes(itemId)) return 'It has that part already.';
  if (itemCount(state, itemId) < BEING_PART_QTY) return `You need ${BEING_PART_QTY} of them.`;
  if (itemCount(state, 'unwritten_ink') < inkFor(state)) return `You need ${inkFor(state)} ${ITEMS.unwritten_ink.name}.`;
  return null;
}

export function giveBeingPart(ctx: GameContext, itemId: string): boolean {
  const s = ctx.state;
  if (partBlocker(s, itemId)) return false;
  const ink = inkFor(s);
  removeItem(s, itemId, BEING_PART_QTY);
  removeItem(s, 'unwritten_ink', ink);
  const b = s.beyond.being!;
  b.parts.push(itemId);
  addStat(s, 'beingParts');
  ctx.log(`🗿 You work the ${ITEMS[itemId].name} into ${b.name}. It looks at its new self, and it seems to approve.`, 'success');
  ctx.invalidate();
  return true;
}

// ── The Unwritten ────────────────────────────────────────

export type FailureKind = 'breakthrough' | 'tribulation' | 'heartDemon';

const FAILURE_WORDS: Record<FailureKind, string> = {
  breakthrough: 'the breakthrough that failed',
  tribulation: 'the tribulation that broke you',
  heartDemon: 'the heart demon that beat you',
};
/** The harm each kind of failure leaves, which goes with it. */
const FAILURE_BUFFS: Record<FailureKind, string[]> = {
  breakthrough: ['meridianInjury', 'qiDeviation'],
  tribulation: ['grievousInjury'],
  heartDemon: ['heartDemon'],
};

/** Called just before a failure takes anything, by one who could unwrite it. */
export function noteFailure(state: GameState, kind: FailureKind): void {
  if (state.player.realm < UNWRITE_REALM) return;
  state.beyond.lastFailure = {
    kind,
    cultivation: state.player.cultivation,
    daoHeart: state.player.daoHeart,
    stability: state.circulation.stability,
    phase: state.circulation.phase,
  };
}

/** What you could unwrite right now, in words, or null if nothing. */
export function unwritable(state: GameState): { failure: string | null; curse: string | null } {
  const f = state.beyond.lastFailure;
  return {
    failure: f ? FAILURE_WORDS[f.kind as FailureKind] : null,
    curse: state.curse ? `the ${CURSE_BY_ID[state.curse.id].name}` : null,
  };
}

export function unwriteBlocker(state: GameState, what: 'failure' | 'curse'): string | null {
  if (state.player.realm < UNWRITE_REALM) return `From ${realmTitle(UNWRITE_REALM)}.`;
  if (state.beyond.unwritten) return 'You have unwritten what this life allows.';
  if (what === 'failure' && !state.beyond.lastFailure) return 'Nothing has gone wrong that you could strike out.';
  if (what === 'curse' && !state.curse) return 'Nothing lies on you.';
  return null;
}

/** Strike one thing out. It never happened, and this life has no more of that to spend. */
export function unwrite(ctx: GameContext, what: 'failure' | 'curse'): boolean {
  const s = ctx.state;
  if (unwriteBlocker(s, what)) return false;
  if (what === 'failure') {
    const f = s.beyond.lastFailure!;
    s.player.cultivation = f.cultivation;
    s.player.daoHeart = f.daoHeart;
    s.circulation.stability = f.stability;
    s.circulation.phase = f.phase as typeof s.circulation.phase;
    const gone = FAILURE_BUFFS[f.kind as FailureKind];
    s.buffs = s.buffs.filter((b) => !gone.includes(b.id));
    s.player.hp = Math.max(s.player.hp, 1);
    s.beyond.lastFailure = null;
    ctx.log(`✒️ You strike out ${FAILURE_WORDS[f.kind as FailureKind]}. It did not happen, and you are as you were.`, 'realm');
  } else {
    const name = CURSE_BY_ID[s.curse!.id].name;
    s.curse = null;
    ctx.log(`✒️ You strike out the ${name}. Nobody ever laid it on you.`, 'realm');
  }
  s.beyond.unwritten = true;
  addStat(s, 'thingsUnwritten');
  ctx.invalidate();
  return true;
}

// ── True Eternity ────────────────────────────────────────

/** The years have stopped counting you. */
export const ageless = (state: GameState) => state.player.realm >= ETERNITY_REALM;

function ladderFoe(state: GameState): DuelStats {
  return foeAt(state, Math.pow(LADDER_STEP_MULT, state.beyond.ladder.rung));
}

export function ladderOdds(ctx: GameContext): number {
  return oddsAgainst(ctx, ladderFoe(ctx.state));
}

export function ladderBlocker(state: GameState, now = wallClock()): string | null {
  if (state.player.realm < ETERNITY_REALM) return `From ${realmTitle(ETERNITY_REALM)}.`;
  if (state.beyond.ladder.shutDay === localDateKey(now)) return 'A rung has beaten you today. It will still be there tomorrow.';
  if (state.beyond.ladder.rung >= LADDER_MAX) return 'Nobody could count further.';
  return null;
}

export function climbLadder(ctx: GameContext, now = wallClock()): WalkStep | null {
  const s = ctx.state;
  if (ladderBlocker(s, now)) return null;
  const won = simulateDuel(s.rng, playerDuelStats(ctx), ladderFoe(s), effectiveLuck(s, ctx.mods())).won;
  const ladder = s.beyond.ladder;
  if (!won) {
    ladder.shutDay = localDateKey(now);
    ctx.invalidate();
    return { won: false, text: `Rung ${amount(ladder.rung + 1)} beats you. It will still be there tomorrow.` };
  }
  ladder.rung++;
  addStat(s, 'ladderRungs');
  ctx.invalidate();
  return { won: true, text: `You stand on rung ${amount(ladder.rung)}. It goes on up.` };
}

export const ladderBonus = (rung: number) => Math.min(LADDER_BONUS_MAX, Math.round(rung * LADDER_BONUS_PER_RUNG * 10) / 10);

// ── What it all gives ────────────────────────────────────

/** The pact and the ladder as bonus sources. */
export function beyondPathSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const pact = state.beyond.pact && state.player.realm >= PACT_REALM ? PACT_BY_ID[state.beyond.pact] : null;
  if (pact) out.push({ source: `Pact: ${pact.name.toLowerCase()}`, modifiers: [pact.give, pact.take] });
  const rung = state.beyond.ladder.rung;
  if (rung > 0 && state.player.realm >= ETERNITY_REALM) {
    const v = ladderBonus(rung);
    out.push({ source: `The endless ladder, rung ${amount(rung)}`, modifiers: [{ key: 'attackPct', value: v }, { key: 'maxHpPct', value: v }] });
  }
  return out;
}
