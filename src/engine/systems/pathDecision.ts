// The Foundations audit, 8 Dec 2026: each realm of the Path Beyond the Dao names its one new decision
// and what rides on it, from the engine's own numbers, as one lead line over that realm's controls.
import {
  BEING_INK_PER_PART,
  BEING_PART_FLOOR,
  BEING_PART_QTY,
  BEING_PARTS_MAX,
  BEING_POWER_BASE,
  BEING_POWER_PER_PART,
  CREATION_REALM,
  ETERNITY_REALM,
  LADDER_BONUS_MAX,
  LADDER_BONUS_PER_RUNG,
  LADDER_STEP_MULT,
  PACT_REALM,
  PACTS,
  UNBIND_REALM,
  UNWRITE_REALM,
  VOID_LOSS_KEEP,
  VOID_MATERIAL_EVERY,
  VOID_REALM,
  VOID_STEP_MULT,
} from '../../data/beyondPath';
import { TECHNIQUE_SLOTS } from '../../data/combat';
import { realmTitle } from '../../data/realms';
import { amount } from '../numText';
import type { GameState } from '../state';
import { localDateKey } from './time';

export type PathRealm =
  | typeof VOID_REALM
  | typeof PACT_REALM
  | typeof UNBIND_REALM
  | typeof CREATION_REALM
  | typeof UNWRITE_REALM
  | typeof ETERNITY_REALM;

export interface PathDecision {
  /** The one choice this realm adds, in a few words. */
  choice: string;
  /** What rides on it, with the real numbers. */
  stakes: string;
  /** Seconds until the daily wait lifts, when one is running now (the UI words it with duration()). */
  waitSec: number | null;
  /** What the wait is for, said after the time ("until you can swear a new one"). */
  waitFor: string | null;
}

const pc = (x: number) => `${Math.round(x * 100)}%`;

/** Seconds from now to the next local midnight, when every "once a day" here comes round again. */
export function secondsToTomorrow(now: number): number {
  const d = new Date(now);
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
  return Math.max(0, Math.ceil((next - now) / 1000));
}

function waitIfToday(day: string | null | undefined, now: number): number | null {
  return day && day === localDateKey(now) ? secondsToTomorrow(now) : null;
}

/** The decision a realm of the path adds, or null for a realm that is not on it. */
export function pathDecision(state: GameState, realm: number, now: number): PathDecision | null {
  const b = state.beyond;
  switch (realm) {
    case VOID_REALM: {
      const walk = b.voidWalk;
      const stakes = walk && walk.stones > 0
        ? `each gap is ${pc(VOID_STEP_MULT - 1)} harder than the last. Go home now with ${amount(walk.stones)} stones, or lose the next fight and keep ${amount(Math.floor(walk.stones * VOID_LOSS_KEEP))}.`
        : `each gap is ${pc(VOID_STEP_MULT - 1)} harder than the last and fills the purse faster, with a rare piece every ${VOID_MATERIAL_EVERY}. Going home keeps it all; losing a fight keeps ${pc(VOID_LOSS_KEEP)}. One walk a day.`;
      return { choice: 'when to turn back', stakes, waitSec: walk ? null : waitIfToday(b.voidDay, now), waitFor: 'until your next walk' };
    }
    case PACT_REALM: {
      const takes = PACTS.map((p) => p.take.value);
      const gives = PACTS.map((p) => -p.give.value);
      return {
        choice: 'which pact to swear',
        stakes: `each gives one thing (up to +${Math.max(...takes)}%) for as long as you hold it, and takes another (up to -${Math.max(...gives)}%). Breaking it is free and gives back what you gave, but a new pact waits for tomorrow.`,
        waitSec: waitIfToday(b.pactDay, now),
        waitFor: 'until you can swear a new one',
      };
    }
    case UNBIND_REALM:
      return {
        choice: 'which rule to untie',
        stakes: `a technique slot (${TECHNIQUE_SLOTS} becomes ${TECHNIQUE_SLOTS + 1}), one more treasure attuned, or one more companion beast. Only one at a time; changing takes a day, and whatever the old rule held goes back.`,
        waitSec: waitIfToday(b.unboundDay, now),
        waitFor: 'until you can change it',
      };
    case CREATION_REALM: {
      const parts = b.being?.parts.length ?? 0;
      const ink = BEING_INK_PER_PART * (parts + 1);
      const stakes = b.being
        ? parts >= BEING_PARTS_MAX
          ? `it is finished, striking for ${pc(BEING_POWER_BASE + BEING_POWER_PER_PART * parts)} of your attack.`
          : `which part goes in next. Each takes ${BEING_PART_QTY} of a great beast's part from ${realmTitle(BEING_PART_FLOOR)} up and ${ink} ink (more each time), and adds ${pc(BEING_POWER_PER_PART)} of your attack. ${BEING_PARTS_MAX - parts} of ${BEING_PARTS_MAX} left.`
        : `one being a life, so its name and shape stay. It starts at ${pc(BEING_POWER_BASE)} of your attack and grows ${pc(BEING_POWER_PER_PART)} with each of ${BEING_PARTS_MAX} parts, up to ${pc(BEING_POWER_BASE + BEING_POWER_PER_PART * BEING_PARTS_MAX)}.`;
      return { choice: b.being ? 'what to build it from' : 'what to make', stakes, waitSec: null, waitFor: null };
    }
    case UNWRITE_REALM:
      return {
        choice: 'what to strike out',
        stakes: b.unwritten
          ? 'spent for this life. The next failure stays.'
          : 'once a life: your last failed breakthrough or tribulation, with all it took, or a curse. Spend it now and the next failure stays; wait and it may be a worse one.',
        waitSec: null,
        waitFor: null,
      };
    case ETERNITY_REALM:
      return {
        choice: 'how far to climb today',
        stakes: `each rung is ${pc(LADDER_STEP_MULT - 1)} harder than the last and adds +${LADDER_BONUS_PER_RUNG}% attack and vitality, up to +${LADDER_BONUS_MAX}%. The first rung that beats you shuts the ladder until tomorrow.`,
        waitSec: waitIfToday(b.ladder.shutDay, now),
        waitFor: 'until the ladder opens',
      };
    default:
      return null;
  }
}
