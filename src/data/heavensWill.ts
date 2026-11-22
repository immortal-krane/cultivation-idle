import type { DaoId } from './daos';
import type { PathId } from './types';

// Heaven's Will (roadmap stage 52, Release 1; docs/STAGE-52-HEAVENS-PLAN.md). For days at a time the
// heavens lean toward one thing, or against it: a path, a Dao, the righteous or the demonic, the
// sects, or the beasts that cultivate. At most two tides run at once. They follow the real calendar
// and are the same for everyone, so players can talk about the same tide. Some are heaven's will,
// steadier and stronger; others only chance. A Divination reading, Heaven's Calendar, tells which,
// and when each ends.

export type TideTarget =
  | { kind: 'path'; path: PathId }
  | { kind: 'dao'; dao: DaoId }
  | { kind: 'alignment'; alignment: 'righteous' | 'demonic' }
  | { kind: 'sects' }
  | { kind: 'beasts' };

export type TideKind = TideTarget['kind'];

export interface Tide {
  /** `lane:cycle`, the same for everyone. */
  key: string;
  lane: number;
  target: TideTarget;
  /** 0, 1 or 2: Stirring, Turning, Sweeping. */
  tier: number;
  /** Toward (true) or against. */
  favour: boolean;
  /** Heaven's will, or only chance. Shown only once a Heaven's Calendar has been read. */
  will: boolean;
  /** First and last day it holds (day numbers, as `localDay`). */
  startDay: number;
  endDay: number;
}

export interface TideTierDef {
  name: string;
  han: string;
}

/** Three strengths, weakest first. */
export const TIDE_TIERS: TideTierDef[] = [
  { name: 'Stirring', han: '動' },
  { name: 'Turning', han: '轉' },
  { name: 'Sweeping', han: '蕩' },
];

/** What a tide does at each tier (index 0-2), as a percentage, before its sign. */
export const TIDE_PCT: Record<TideKind, readonly [number, number, number]> = {
  // Cultivation, on that path.
  path: [4, 8, 12],
  // Insight into that Dao.
  dao: [10, 20, 30],
  // Cultivation, for those heaven counts as righteous (or demonic).
  alignment: [3, 6, 9],
  // Sect contribution earned.
  sects: [10, 20, 30],
  // Beasts' growth from feeding, and eggs' hatching.
  beasts: [10, 20, 30],
};

/** Days are counted from here (a local date). Two lanes of tides, each a cycle of CYCLE_DAYS. */
export const TIDE_EPOCH = { year: 2026, month: 11, day: 1 };
export const TIDE_CYCLE_DAYS = 12;
/** Lane two starts its cycles half a cycle after lane one, so the two seldom begin together. */
export const TIDE_LANE_OFFSET = 6;
/** Lane one leans on what you do; lane two on who you are among. They never pull on the same thing. */
export const TIDE_LANE_KINDS: readonly (readonly TideKind[])[] = [
  ['path', 'dao'],
  ['alignment', 'sects', 'beasts'],
];
/** Share of tides that are heaven's will rather than chance. */
export const TIDE_WILL_SHARE = 0.6;
/** Share of tides that favour rather than turn against. */
export const TIDE_FAVOUR_SHARE = 0.6;
/** How long each kind lasts, in days (inclusive), and how many quiet days may come before it. */
export const TIDE_WILL_DAYS = [6, 9] as const;
export const TIDE_CHANCE_DAYS = [3, 6] as const;
export const TIDE_QUIET_BEFORE = [0, 2] as const;
/** The Divination level Heaven's Calendar opens at. */
export const HEAVENS_CALENDAR_LEVEL = 15;

export const TIDE_TURN_LINE = 'The Heavens Turn';
export const TIDE_QUIET_LINE = 'Heaven’s calendar is quiet.';
