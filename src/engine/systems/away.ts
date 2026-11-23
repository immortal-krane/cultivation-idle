import { MONSTERS } from '../../data/combat';
import { DUNGEON_BY_ID } from '../../data/dungeons';
import { ITEMS } from '../../data/items';
import { realmStageName } from '../../data/realms';
import { SKILL_ACTIONS } from '../../data/skills';
import { DAY_REAL_SEC } from '../../data/time';
import type { ActionState, GameState } from '../state';
import { queueWaiting } from './activityQueue';
import { amount } from '../numText';

/**
 * What happened while you were away, told as a short passage rather than a table.
 *
 * The summary used to open on "Qi cultivated 41,233" and go on in rows. Every number was right and
 * none of them said what had happened to you. This says it the way the Chronicle would: how long
 * the world turned, what you spent it doing, where it left you, and the few moments worth telling.
 * The numbers are still there underneath for anyone who wants them. Nothing here is invented: every
 * sentence is built from something the catch-up measured.
 */

export interface AwayFacts {
  seconds: number;
  simulatedSeconds: number;
  cycles: number;
  kills: number;
  items: Record<string, number>;
  spiritStones: number;
  defeated: boolean;
  from: { realm: number; stage: number };
  to: { realm: number; stage: number };
  /** What you were doing when you left. */
  action: ActionState | null;
  /** Chronicle lines from the absence worth retelling, most important first. */
  moments: string[];
}

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const say = (n: number) => (n < NUMBER_WORDS.length ? NUMBER_WORDS[n] : amount(n));
const plural = (n: number, one: string, many = `${one}s`) => `${say(n)} ${n === 1 ? one : many}`;
const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** How long the world turned: in-game days (DAY_REAL_SEC each), or hours when less than a day. */
export function worldTime(seconds: number): string {
  const days = seconds / DAY_REAL_SEC;
  if (days >= 1.5) return plural(Math.round(days), 'day');
  const hours = Math.max(1, Math.round(days * 24));
  return hours >= 20 ? 'a day' : plural(hours, 'hour');
}

/** The best of what you brought back: the largest gain that is not spirit stones. */
function bestHaul(items: Record<string, number>): string | null {
  const gains = Object.entries(items).filter(([id, n]) => n > 0 && ITEMS[id]);
  if (!gains.length) return null;
  gains.sort((a, b) => b[1] - a[1]);
  const [id, n] = gains[0];
  const more = gains.length > 1 ? ', among other things' : '';
  return `${amount(n)}× ${ITEMS[id].name}${more}`;
}

export function awayStory(f: AwayFacts): string[] {
  const out: string[] = [];
  const gained = f.to.realm * 100 + f.to.stage - (f.from.realm * 100 + f.from.stage);
  const where = realmStageName(f.to.realm, f.to.stage);

  // How long.
  let opening = `${capital(worldTime(f.simulatedSeconds))} passed in the world while you were gone.`;
  if (f.simulatedSeconds < f.seconds) opening += ` Heaven only counts so much absence, and it stopped counting there.`;
  out.push(opening);

  // Doing what.
  const a = f.action;
  if (a?.type === 'meditate') {
    const sat = f.cycles > 0 ? `You sat in stillness and turned your qi through ${plural(f.cycles, 'cycle')}.` : 'You sat in stillness.';
    out.push(
      gained > 0
        ? `${sat} ${capital(realmStageName(f.from.realm, f.from.stage))} gave way, and you are now at ${where}.`
        : `${sat} Your qi deepened, though ${where} has not yet given way.`,
    );
  } else if (a?.type === 'combat' || a?.type === 'dungeon' || a?.type === 'invasion') {
    const foe = a.type === 'combat' ? MONSTERS[a.monsterId]?.name : a.type === 'dungeon' ? DUNGEON_BY_ID[a.dungeonId]?.name : null;
    const haul = bestHaul(f.items);
    const hunted =
      a.type === 'combat'
        ? `You hunted ${foe ? `the ${foe}` : 'the wilds'}`
        : a.type === 'invasion'
          ? 'You went out to meet the invaders'
          : `You fought through ${foe ? `the ${foe}` : 'the dungeon'}`;
    out.push(
      f.kills > 0
        ? `${hunted} and brought down ${plural(f.kills, 'foe')}${haul ? `, coming back with ${haul}` : ''}.`
        : `${hunted}, and nothing fell.`,
    );
  } else if (a?.type === 'skill') {
    const act = SKILL_ACTIONS[a.actionId];
    const haul = bestHaul(f.items);
    out.push(`You kept at ${act ? act.name.toLowerCase() : 'your craft'}${haul ? ` and have ${haul} to show for it` : ''}.`);
  } else if (a) {
    out.push('You kept at what you were doing.');
  } else {
    out.push('You did nothing in particular, and a little qi found its way to you all the same.');
  }
  if (gained > 0 && a?.type !== 'meditate') out.push(`You are now at ${where}.`);
  if (f.spiritStones > 0 && a?.type !== 'skill') out.push(`Your purse is ${amount(Math.floor(f.spiritStones))} spirit stones heavier.`);

  // What happened along the way.
  if (f.moments.length) out.push(`Along the way: ${f.moments.slice(0, 3).map((m) => m.replace(/[.!]$/, '')).join('; ')}.`);
  if (f.defeated) out.push('Once, a fight went badly. You withdrew, and went back to meditating while you healed.');
  return out;
}

// ── What you were doing, and when it changed (the roadmap's stage 33, a review, 2026-11-10) ──
// The away report said what came of an absence, not when the work stopped or why: a long brew that
// ran dry in the first hour read the same as one that ran all night.

/** One stretch of the absence spent on one thing, and why it ended (the Chronicle's line), if it did. */
export interface WorkStretch {
  label: string;
  sec: number;
  why: string | null;
  /**
   * What kind of time it was (roadmap stage 52, release 4): work you or the queue chose, the default
   * activity filling in because nothing was scheduled, the queue waiting on jobs it could not start,
   * or nothing at all. Absent in a report from before this was told.
   */
  kind?: StretchKind;
  /** While waiting: the first reason a job gave, for the fix beside it. */
  waitingFor?: string | null;
}

export type StretchKind = 'work' | 'fillin' | 'waiting' | 'stopped';

/** What kind of time this moment is. */
export function stretchKind(state: GameState): StretchKind {
  const a = state.action;
  if (!a) return 'stopped';
  if (queueWaiting(state)) return 'waiting';
  if ('idle' in a && a.idle) return 'fillin';
  return 'work';
}

/** Why the queue is waiting, from its first waiting job, or null. */
export function waitingReason(state: GameState): string | null {
  return state.activityQueue.find((j) => j.waiting)?.waiting ?? null;
}

/** Seconds of each kind in an absence. Stretches from an older report count as work. */
export function stretchTotals(work: WorkStretch[]): Record<StretchKind, number> {
  const out: Record<StretchKind, number> = { work: 0, fillin: 0, waiting: 0, stopped: 0 };
  for (const w of work) out[w.kind ?? 'work'] += w.sec;
  return out;
}

/** What an action is, in a few words. */
export function activityLabel(a: ActionState | null): string {
  if (!a) return 'Idle';
  switch (a.type) {
    case 'meditate':
      return 'Meditating';
    case 'skill':
      return SKILL_ACTIONS[a.actionId]?.name ?? 'Working';
    case 'combat':
      return `Fighting ${MONSTERS[a.monsterId]?.name ?? 'beasts'}`;
    case 'dungeon':
      return `In ${DUNGEON_BY_ID[a.dungeonId]?.name ?? 'a dungeon'}`;
    case 'invasion':
      return 'Holding a town';
    case 'temper':
      return 'Tempering your body';
    case 'nurtureSoul':
      return 'Nurturing your soul';
    case 'refineDantian':
      return 'Refining your dantian';
    case 'contemplate':
      return 'Contemplating a Dao';
    case 'comprehendUnique':
      return 'Comprehending your own Dao';
    case 'tendWorld':
      return 'Tending a world';
  }
}

/** The same thing being done, whatever its progress: a change of this is a change of work. */
export function activityKey(a: ActionState | null): string {
  if (!a) return '';
  switch (a.type) {
    case 'skill':
      return `skill:${a.actionId}`;
    case 'combat':
      return `combat:${a.monsterId}`;
    case 'dungeon':
      return `dungeon:${a.dungeonId}`;
    case 'contemplate':
      return `contemplate:${a.daoId}`;
    case 'tendWorld':
      return `tendWorld:${a.world}`;
    default:
      return a.type;
  }
}

/** At most this many stretches are told; the rest are folded into the last. */
export const WORK_STRETCHES_MAX = 6;
