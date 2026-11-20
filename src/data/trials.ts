import type { SkillId } from './types';

/**
 * Realm trials: three tasks for each realm from Core Formation to Dao Ancestor. The climb past Spirit
 * Severing opens almost nothing of its own, and "no new mechanics, the same grind" is the commonest
 * complaint about other idle cultivation games. A trial sends you to a different corner of the game
 * in each long realm, and its reward lasts the life. Every number is checked against what can be
 * reached at that realm (trials.test.ts).
 */

export type TrialTask =
  | { kind: 'skill'; skill: SkillId; level: number }
  | { kind: 'soul'; rank: number }
  | { kind: 'refine'; level: number }
  | { kind: 'natal' }
  | { kind: 'gates'; count: number }
  | { kind: 'rooms'; levels: number }
  | { kind: 'glyphs'; count: number };

export interface TrialDef {
  realm: number;
  name: string;
  tasks: [TrialTask, TrialTask, TrialTask];
}

/** Cultivation for each trial completed this life, in a bonus of its own. */
export const TRIAL_CULTIVATION_PCT = 2;
/** Dao Imprints for each trial completed this life. */
export const TRIAL_IMPRINTS = 6;
/** The trials that open another natal treasure, at Spirit Severing and at Earth Immortal. */
export const TRIAL_BOND_REALMS = [5, 9];

const skill = (s: SkillId, level: number): TrialTask => ({ kind: 'skill', skill: s, level });
const soul = (rank: number): TrialTask => ({ kind: 'soul', rank });
const refine = (level: number): TrialTask => ({ kind: 'refine', level });
const natal: TrialTask = { kind: 'natal' };
const gates = (count: number): TrialTask => ({ kind: 'gates', count });
const rooms = (levels: number): TrialTask => ({ kind: 'rooms', levels });
const glyphs = (count: number): TrialTask => ({ kind: 'glyphs', count });

export const TRIALS: TrialDef[] = [
  { realm: 3, name: 'Trial of the Golden Furnace', tasks: [skill('alchemy', 30), rooms(6), natal] },
  { realm: 4, name: 'Trial of the Newborn Soul', tasks: [skill('forging', 40), soul(4), glyphs(2)] },
  { realm: 5, name: 'Trial of the Severed Thread', tasks: [skill('formations', 45), soul(5), natal] },
  { realm: 6, name: 'Trial of the Empty Hall', tasks: [skill('talismans', 55), gates(6), glyphs(4)] },
  { realm: 7, name: 'Trial of the Whole Body', tasks: [skill('cuisine', 60), refine(6), natal] },
  { realm: 8, name: 'Trial of the Long Ascent', tasks: [skill('herbGathering', 65), soul(7), glyphs(6)] },
  { realm: 9, name: 'Trial of Earth and Root', tasks: [skill('mining', 70), gates(8), natal] },
  { realm: 10, name: 'Trial of the Open Sky', tasks: [skill('woodcutting', 75), soul(8), refine(9)] },
  { realm: 11, name: 'Trial of the True Name', tasks: [skill('alchemy', 80), glyphs(8), natal] },
  { realm: 12, name: 'Trial of the Golden Body', tasks: [skill('forging', 85), soul(9), rooms(24)] },
  { realm: 13, name: 'Trial of the Lord’s Seat', tasks: [skill('formations', 90), rooms(32), natal] },
  { realm: 14, name: 'Trial of the King’s Court', tasks: [skill('talismans', 95), soul(10), refine(12)] },
  { realm: 15, name: 'Trial of the Emperor’s Road', tasks: [skill('cuisine', 99), soul(11), natal] },
  { realm: 16, name: 'Trial of the Venerated', tasks: [skill('herbGathering', 99), glyphs(10), refine(13)] },
  { realm: 17, name: 'Trial of the Ancestor', tasks: [skill('mining', 99), soul(12), natal] },
];

export const TRIAL_BY_REALM: Record<number, TrialDef> = Object.fromEntries(TRIALS.map((t) => [t.realm, t]));
