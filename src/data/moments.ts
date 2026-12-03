import type { BaseElement } from './types';
import type { TechniqueRole } from './techniqueRole';

// Fights that read the moment (roadmap stage 61, Release 1; docs/STAGE-61-FIGHTS-PLAN.md).
//
// Arts that work together: an element lingers on a foe and the next one can react with it; two arts
// that feed each other become a named combo; every path's resource surges when it is full; each
// mastery tier gives one clear gift; and arts that feel alike get jobs of their own. Each is small on
// its own: a fight read well ends a little sooner, and the climb stays as long as it was.

// ── Elements that linger ─────────────────────────────────────────

/** The marks a foe can carry: the five phases, and the lightning and cold your Daos call down. */
export type MarkElement = BaseElement | 'lightning' | 'ice';

export const MARKS: Record<MarkElement, { name: string; icon: string }> = {
  metal: { name: 'Cut', icon: '🗡️' },
  wood: { name: 'Rooted', icon: '🌿' },
  water: { name: 'Soaked', icon: '💧' },
  fire: { name: 'Kindled', icon: '🔥' },
  earth: { name: 'Weighted', icon: '⛰️' },
  lightning: { name: 'Charged', icon: '⚡' },
  ice: { name: 'Chilled', icon: '❄️' },
};

/** How long a mark lingers, and how long an art at Minor Success or better leaves it. */
export const MARK_SEC = 6;
export const MARK_SEC_MINOR = 9;

export type ReactionKind = 'weaken' | 'shred' | 'burst' | 'delay' | 'stun';

export interface ReactionDef {
  id: string;
  name: string;
  /** The element that lands, and the mark it lands on. */
  by: MarkElement;
  on: MarkElement;
  kind: ReactionKind;
  /** weaken and shred: per cent; burst: share of the blow, again; delay: share of its attack interval; stun: seconds. */
  value: number;
  /** How long a weakening or a melted guard lasts. */
  sec?: number;
  /** One line for the Codex and the fight screen. */
  line: string;
}

/** The overcoming cycle of the five phases, and three that the sky adds. */
export const REACTIONS: ReactionDef[] = [
  { id: 'steam', name: 'Steam', by: 'water', on: 'fire', kind: 'weaken', value: 20, sec: 4, line: 'Water on a kindled foe: it strikes blind, 20% weaker for 4 s.' },
  { id: 'molten', name: 'Molten', by: 'fire', on: 'metal', kind: 'shred', value: 20, sec: 5, line: 'Fire on a cut foe: its guard melts, 20% for 5 s.' },
  { id: 'felled', name: 'Felled', by: 'metal', on: 'wood', kind: 'burst', value: 0.4, line: 'Metal on a rooted foe: a deep cut, 40% more on the blow.' },
  { id: 'uprooted', name: 'Uprooted', by: 'wood', on: 'earth', kind: 'delay', value: 0.5, line: 'Wood on a weighted foe: its footing breaks, and its next blow comes half a beat late.' },
  { id: 'dammed', name: 'Dammed', by: 'earth', on: 'water', kind: 'stun', value: 1, line: 'Earth on a soaked foe: the flow stops, and it is held still for 1 s.' },
  { id: 'conducted', name: 'Conducted', by: 'lightning', on: 'water', kind: 'stun', value: 1.5, line: 'Lightning on a soaked foe: it is stunned for 1.5 s.' },
  { id: 'frozen', name: 'Frozen', by: 'ice', on: 'water', kind: 'delay', value: 0.6, line: 'Cold on a soaked foe: it freezes, and its next blow comes late.' },
  { id: 'shattered', name: 'Shattered', by: 'fire', on: 'ice', kind: 'burst', value: 0.6, line: 'Fire on a chilled foe: the ice bursts, 60% more on the blow.' },
];

export function reactionOf(by: MarkElement, on: MarkElement): ReactionDef | undefined {
  return REACTIONS.find((r) => r.by === by && r.on === on);
}

// ── Named combos ─────────────────────────────────────────────────

/** Seconds after the first art in which the second makes the combo. */
export const COMBO_WINDOW_SEC = 4;
/** Both arts at Major Success to find a combo; once found, Minor Success is enough in any later life. */
export const COMBO_TIER = 2;
export const COMBO_KEPT_TIER = 1;
/** What a combo adds to the second art's blow. */
export const COMBO_MULT = 1.15;

/** Arts that set a foe up, and arts that cash it in. */
export const SETUP_ROLES: TechniqueRole[] = ['control', 'weaken', 'affliction'];
export const PAYOFF_ROLES: TechniqueRole[] = ['strike', 'flurry', 'finisher'];

const IMAGES = ['Falling Plum', 'Broken Moon', 'Thunder', 'Still Water', 'Red Dawn', 'Iron Rain', 'Hidden Dragon', 'White Crane', 'Autumn Wind', 'Burning Lotus', 'Silent Peak', 'Cold Star', 'Jade Gate', 'Black Tide'];
const JOINS = ['over', 'after', 'beneath', 'through', 'before'];

function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h >>> 0;
}

/** The name a pair of arts goes by, the same in every life: "Thunder over Still Water". */
export function comboName(first: string, second: string): string {
  const h = hash(`${first}>${second}`);
  const a = h % IMAGES.length;
  let b = (h >>> 8) % IMAGES.length;
  if (b === a) b = (b + 1) % IMAGES.length;
  return `${IMAGES[a]} ${JOINS[(h >>> 16) % JOINS.length]} ${IMAGES[b]}`;
}

export const comboId = (first: string, second: string) => `${first}>${second}`;

// ── Intent on every path ─────────────────────────────────────────

export type SurgeKind = 'pierce' | 'mult' | 'crit' | 'stun' | 'turn' | 'qi' | 'shred' | 'weaken' | 'mend';

export interface SurgeDef {
  kind: SurgeKind;
  value: number;
  /** What it does, for the resource bar: "the art cuts through 30% of its guard". */
  line: string;
}

/** A damaging art cast with the path's resource full surges, once in this many seconds. */
export const SURGE_COOLDOWN_SEC = 10;
/** How long a weakening or a soaked guard from a surge lasts. */
export const SURGE_EFFECT_SEC = 6;

export const SURGES: Record<string, SurgeDef> = {
  swordIntent: { kind: 'pierce', value: 0.3, line: 'the art cuts through 30% of its guard' },
  bladeMomentum: { kind: 'mult', value: 1.3, line: 'the art cleaves, 30% harder' },
  spearFocus: { kind: 'pierce', value: 0.5, line: 'the art finds the gap, through half its guard' },
  rootedStance: { kind: 'turn', value: 1, line: 'your stance turns its next blow aside' },
  coilingForce: { kind: 'stun', value: 1, line: 'the coil snaps, and it is stunned for 1 s' },
  windGather: { kind: 'qi', value: 8, line: 'the gathered wind gives back 8% of your qi' },
  drawnString: { kind: 'crit', value: 1, line: 'the art is a sure critical blow' },
  puppetStrings: { kind: 'turn', value: 1, line: 'a puppet steps in front of its next blow' },
  inkWash: { kind: 'shred', value: 15, line: 'ink soaks its guard, 15% for 6 s' },
  brushIntent: { kind: 'mult', value: 1.25, line: 'the words bite, 25% harder' },
  bloodQi: { kind: 'mend', value: 5, line: 'you mend 5% of your vitality' },
  soulEnergy: { kind: 'weaken', value: 20, line: 'its will falters, 20% weaker for 6 s' },
  elementChain: { kind: 'mult', value: 1.3, line: 'the cycle closes, 30% harder' },
  venom: { kind: 'shred', value: 20, line: 'the venom eats its guard, 20% for 6 s' },
  arrayCharge: { kind: 'stun', value: 1, line: 'the arrays close, and it is stunned for 1 s' },
};

// ── Mastery milestones ───────────────────────────────────────────

/** Perfection's gift by role: what the art does that little bit more. */
export const PERFECTION_GIFTS: Record<TechniqueRole, string> = {
  strike: 'it cuts through 15% of the guard',
  flurry: 'it cuts through 15% of the guard',
  finisher: 'it cuts through 25% of the guard',
  control: 'its hold lasts half a second longer',
  weaken: 'what it weakens stays weak 2 s longer',
  affliction: 'what it leaves behind lasts 2 s longer, or bites with one more stack',
  stance: 'it lasts a quarter longer',
  guard: 'it lasts a quarter longer',
  mend: 'it mends a tenth more',
};

export const PERFECTION_PIERCE: Partial<Record<TechniqueRole, number>> = { strike: 0.15, flurry: 0.15, finisher: 0.25 };
export const PERFECTION_HOLD_SEC = 0.5;
export const PERFECTION_LINGER_SEC = 2;
export const PERFECTION_BUFF_SHARE = 1.25;
export const PERFECTION_MEND_SHARE = 1.1;

/** The gift each named tier brings, by index (0 is the first, Initial, which brings none). */
export function milestoneGift(tier: number, role: TechniqueRole): string | null {
  switch (tier) {
    case 1:
      return 'its element lingers on the foe longer';
    case 2:
      return 'it can join a named combo';
    case 3:
      return PERFECTION_GIFTS[role];
    case 4:
      return 'it costs half, and its name is written in gold';
    default:
      return null;
  }
}

// ── Jobs ─────────────────────────────────────────────────────────

/**
 * Arts that feel alike, given jobs of their own. A control art is a breaker: cast as the foe gathers for
 * its blow, it breaks the blow. A weakening art is a waiter: it opens the guard, and the next finisher
 * through it strikes harder.
 */
export type ArtJob = 'breaker' | 'waiter';

export function jobOf(role: TechniqueRole): ArtJob | null {
  return role === 'control' ? 'breaker' : role === 'weaken' ? 'waiter' : null;
}

/** A breaker cast this close to the foe's blow breaks it: the blow is lost, and it starts again. */
export const BREAK_WINDOW_SEC = 1;
/** A waiter keeps the guard open this long, and the finisher through it strikes this much harder. */
export const OPENED_SEC = 6;
export const OPENED_MULT = 1.2;

export const JOB_LINES: Record<ArtJob, string> = {
  breaker: 'Breaker: cast as the foe gathers for its blow, it breaks the blow.',
  waiter: 'Waiter: it opens the guard, and the next finisher within 6 s strikes 20% harder.',
};
