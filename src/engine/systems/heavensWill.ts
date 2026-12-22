import { PATHS } from '../../data/combat';
import { ALL_DAO_ORDER, DAOS, type DaoId } from '../../data/daos';
import {
  TIDE_CHANCE_DAYS,
  TIDE_CYCLE_DAYS,
  TIDE_EPOCH,
  TIDE_FAVOUR_SHARE,
  TIDE_LANE_KINDS,
  TIDE_LANE_OFFSET,
  TIDE_PCT,
  TIDE_QUIET_BEFORE,
  TIDE_TIERS,
  TIDE_TURN_LINE,
  TIDE_WILL_DAYS,
  TIDE_WILL_SHARE,
  type Tide,
  type TideTarget,
} from '../../data/heavensWill';

export type { Tide };
import { alignmentOf } from '../../data/sects';
import type { PathId } from '../../data/types';
import { chance, randInt, weightedPick, type RngState } from '../rng';
import type { GameContext, GameState } from '../state';
import { localDay } from './festivals';

// Heaven's Will (data/heavensWill.ts). The tides are read from the real calendar, the same for
// everyone: each of two lanes runs a cycle of days, and each cycle holds one tide, rolled from the
// lane and the cycle's number alone. What is in force now is kept in the save (`state.heaven.tides`)
// by the tick, so everything that reads it stays a plain function of the state.

const DAY_MS = 86_400_000;
const EPOCH_DAY = Date.UTC(TIDE_EPOCH.year, TIDE_EPOCH.month - 1, TIDE_EPOCH.day) / DAY_MS;
const PATH_IDS = Object.keys(PATHS) as PathId[];


/** A small, fixed hash: the same lane and cycle give the same tide on every device. */
function seedFor(lane: number, cycle: number): RngState {
  let h = 0x811c9dc5 ^ (lane * 0x9e3779b1);
  h = Math.imul(h ^ (cycle + 0x5bd1e995), 0x01000193);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return { seed: h | 0 };
}

function pickTarget(rng: RngState, lane: number): TideTarget {
  const kinds = TIDE_LANE_KINDS[lane];
  const kind = kinds[randInt(rng, 0, kinds.length - 1)];
  switch (kind) {
    case 'path':
      return { kind, path: PATH_IDS[randInt(rng, 0, PATH_IDS.length - 1)] };
    case 'dao':
      return { kind, dao: ALL_DAO_ORDER[randInt(rng, 0, ALL_DAO_ORDER.length - 1)] };
    case 'alignment':
      return { kind, alignment: chance(rng, 0.5) ? 'righteous' : 'demonic' };
    default:
      return { kind } as TideTarget;
  }
}

/** The tide of one lane's cycle. */
export function tideOf(lane: number, cycle: number): Tide {
  const rng = seedFor(lane, cycle);
  const will = chance(rng, TIDE_WILL_SHARE);
  const favour = chance(rng, TIDE_FAVOUR_SHARE);
  // Heaven's will leans harder than chance does.
  const tier = weightedPick(rng, [0, 1, 2], (t) => (will ? [1, 2, 2][t] : [3, 2, 0][t]));
  const [lo, hi] = will ? TIDE_WILL_DAYS : TIDE_CHANCE_DAYS;
  const length = randInt(rng, lo, hi);
  const quiet = randInt(rng, TIDE_QUIET_BEFORE[0], TIDE_QUIET_BEFORE[1]);
  const target = pickTarget(rng, lane);
  const cycleStart = EPOCH_DAY + lane * TIDE_LANE_OFFSET + cycle * TIDE_CYCLE_DAYS;
  const startDay = cycleStart + quiet;
  return { key: `${lane}:${cycle}`, lane, target, tier, favour, will, startDay, endDay: startDay + length - 1 };
}

function cycleOf(lane: number, day: number): number {
  return Math.floor((day - EPOCH_DAY - lane * TIDE_LANE_OFFSET) / TIDE_CYCLE_DAYS);
}

/** The tides in force on a day (a day number). At most one a lane. */
export function tidesOnDay(day: number): Tide[] {
  const out: Tide[] = [];
  for (let lane = 0; lane < TIDE_LANE_KINDS.length; lane++) {
    const t = tideOf(lane, cycleOf(lane, day));
    if (day >= t.startDay && day <= t.endDay) out.push(t);
  }
  return out;
}

export function tidesAt(now: number): Tide[] {
  return tidesOnDay(localDay(now));
}

/** The next tide to begin after a day, on either lane. */
export function nextTide(day: number): Tide {
  const found: Tide[] = [];
  for (let lane = 0; lane < TIDE_LANE_KINDS.length; lane++) {
    for (let c = cycleOf(lane, day); c <= cycleOf(lane, day) + 1; c++) {
      const t = tideOf(lane, c);
      if (t.startDay > day) found.push(t);
    }
  }
  return found.sort((a, b) => a.startDay - b.startDay)[0];
}

/** How the target is named: "the Sword path", "the Fire Dao", "the righteous". */
export function tideSubject(t: TideTarget): string {
  switch (t.kind) {
    case 'path':
      return `the ${PATHS[t.path].name} path`;
    case 'dao':
      return `the ${DAOS[t.dao].name}`;
    case 'alignment':
      return t.alignment === 'righteous' ? 'the righteous' : 'the demonic';
    case 'sects':
      return 'the sects';
    case 'beasts':
      return 'the beasts that cultivate';
  }
}

/** The tide's effect as a signed percentage. */
export function tidePct(t: Tide): number {
  const pct = TIDE_PCT[t.target.kind][t.tier];
  return t.favour ? pct : -pct;
}

/** What it does, in a few words: "cultivation on it 8% faster". */
export function tideEffect(t: Tide): string {
  const pct = Math.abs(tidePct(t));
  const up = t.favour;
  switch (t.target.kind) {
    case 'path':
      return `cultivation on it ${pct}% ${up ? 'faster' : 'slower'}`;
    case 'dao':
      return `insight into it ${pct}% ${up ? 'easier' : 'harder'}`;
    case 'alignment':
      return `their cultivation ${pct}% ${up ? 'faster' : 'slower'}`;
    case 'sects':
      return `sect contribution ${pct}% ${up ? 'higher' : 'lower'}`;
    case 'beasts':
      return `beasts grow and hatch ${pct}% ${up ? 'faster' : 'slower'}`;
  }
}

/** "Heaven favours the Sword path (Turning): cultivation on it 8% faster." */
export function describeTide(t: Tide): string {
  return `Heaven ${t.favour ? 'favours' : 'turns against'} ${tideSubject(t.target)} (${TIDE_TIERS[t.tier].name}): ${tideEffect(t)}.`;
}

/** Whether a tide touches you as you are now. */
export function tideTouches(state: GameState, t: Tide): boolean {
  const target = t.target;
  switch (target.kind) {
    case 'path':
      return state.player.activePath === target.path;
    case 'dao':
      return !!state.daos[target.dao];
    case 'alignment':
      return alignmentOf(state.player.karma) === target.alignment;
    case 'sects':
      return !!state.sect.id;
    case 'beasts':
      return state.beasts.owned.length > 0 || state.beasts.incubators.some(Boolean);
  }
}

function heavenTides(state: GameState): Tide[] {
  return state.heaven?.tides ?? [];
}

/** What the tides add to cultivation now: your path and your standing with heaven. */
export function tideCultivation(state: GameState): { pct: number; label: string } {
  let pct = 0;
  const labels: string[] = [];
  for (const t of heavenTides(state)) {
    const k = t.target.kind;
    if ((k === 'path' || k === 'alignment') && tideTouches(state, t)) {
      pct += tidePct(t);
      labels.push(`Heaven ${t.favour ? 'favours' : 'turns against'} ${tideSubject(t.target)}`);
    }
  }
  return { pct, label: labels.join('; ') };
}

/** Insight into a Dao, times this. */
export function tideInsightMult(state: GameState, dao: DaoId): number {
  let mult = 1;
  for (const t of heavenTides(state)) if (t.target.kind === 'dao' && t.target.dao === dao) mult *= 1 + tidePct(t) / 100;
  return mult;
}

/** Sect contribution earned, times this. */
export function tideContributionMult(state: GameState): number {
  let mult = 1;
  for (const t of heavenTides(state)) if (t.target.kind === 'sects') mult *= 1 + tidePct(t) / 100;
  return mult;
}

/** Beasts' growth from feeding and eggs' hatching, times this. */
export function tideBeastMult(state: GameState): number {
  let mult = 1;
  for (const t of heavenTides(state)) if (t.target.kind === 'beasts') mult *= 1 + tidePct(t) / 100;
  return mult;
}

/** The tides that have begun and not yet been marked on the map. */
export function unseenTides(state: GameState): Tide[] {
  const seen = state.heaven?.seen ?? [];
  return heavenTides(state).filter((t) => !seen.includes(t.key));
}

const KEEP_KEYS = 8;

/** The tides last found right for a day (tickHeaven): asked again on every step of it. */
let checked: { day: number; tides: Tide[] | null; count: number } = { day: NaN, tides: null, count: 0 };

/** Keep the tides in force up to date with the calendar, and say when one begins or passes. */
export function tickHeaven(g: GameContext, now: number): void {
  const s = g.state;
  // The tides turn with the day: the ones in force were checked against this day already.
  const day = localDay(now);
  const held = s.heaven?.tides;
  if (held && held === checked.tides && held.length === checked.count && day === checked.day) return;
  s.heaven ??= { tides: [], seen: [], read: [], overcome: [], jealousy: 0, quietSec: 0, huntDueSec: -1, hunt: null, fetters: {} };
  const fresh = tidesAt(now);
  const old = s.heaven.tides;
  if (fresh.length === old.length && fresh.every((t, i) => t.key === old[i].key)) {
    checked = { day, tides: old, count: old.length };
    return;
  }
  for (const t of old) if (!fresh.some((f) => f.key === t.key)) g.log(`☯ The tide passes: heaven no longer ${t.favour ? 'favours' : 'turns against'} ${tideSubject(t.target)}.`, 'info');
  for (const t of fresh) if (!old.some((o) => o.key === t.key)) g.log(`☯ ${TIDE_TURN_LINE}. ${describeTide(t)}`, t.favour ? 'success' : 'warning');
  s.heaven.tides = fresh;
  // Only what is still in force, or still to come, is worth remembering.
  const live = new Set(fresh.map((t) => t.key));
  const keep = (keys: string[]) => keys.filter((k) => live.has(k) || k === nextTide(localDay(now)).key).slice(-KEEP_KEYS);
  s.heaven.seen = keep(s.heaven.seen);
  s.heaven.read = keep(s.heaven.read);
  g.invalidate();
}

/** The map has shown these tides beginning: its seal does not stamp them again. */
export function markTidesSeen(state: GameState): void {
  if (!state.heaven) return;
  const keys = state.heaven.tides.map((t) => t.key).filter((k) => !state.heaven.seen.includes(k));
  if (keys.length) state.heaven.seen = [...state.heaven.seen, ...keys].slice(-KEEP_KEYS);
}

/** Heaven's Calendar, read: which tides are heaven's will, when each ends, and what comes next. */
export function readHeavensCalendar(state: GameState, now: number): string {
  state.heaven ??= { tides: [], seen: [], read: [], overcome: [], jealousy: 0, quietSec: 0, huntDueSec: -1, hunt: null, fetters: {} };
  const day = localDay(now);
  const tides = tidesOnDay(day);
  const next = nextTide(day);
  state.heaven.read = [...new Set([...state.heaven.read, ...tides.map((t) => t.key), next.key])].slice(-KEEP_KEYS);
  const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`;
  const parts = tides.map(
    (t) => `${describeTide(t)} ${t.will ? 'It is heaven’s will' : 'It is only chance'}, and ends in ${days(t.endDay - day + 1)}.`,
  );
  if (!parts.length) parts.push('Heaven’s calendar is quiet.');
  parts.push(`In ${days(next.startDay - day)}, heaven will ${next.favour ? 'favour' : 'turn against'} ${tideSubject(next.target)}.`);
  return parts.join(' ');
}

/** Whether a Heaven's Calendar has shown this tide for what it is. */
export function tideRead(state: GameState, t: Tide): boolean {
  return !!state.heaven?.read.includes(t.key);
}

/** Days left in a tide, counting today. */
export function tideDaysLeft(t: Tide, now: number): number {
  return t.endDay - localDay(now) + 1;
}
