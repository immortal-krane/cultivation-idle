// A contest on its own days (data/steamWorks.ts, ContestDef): one to four decisions, and then where they came among the named rivals.
// Nothing is rolled. What they bring is measured from what they can do anyway, the rivals have a good or a bad day by the date, and
// every decision is written down as it is made, so no page opened again brings another end.
//
// What they bring, 0 to 100:
//
//   a profession   its level, 99 or more is 100
//   a craft        25 Helper, 50 Apprentice, 75 Hand, 95 Trusted Hand
//   a course       the tiers in even steps, and between two of them how near the best run is to the next: 100 is a quarter faster
//                  than the last tier asks, or every mark of it
//   a ladder       the share of its rungs that are beaten
//   an eye         35 at the first rank, 65 at the second, 100 at the third, and evenly between them
//   the body       the realms of the body road, the early ones worth most (BODY), and evenly between them
//   the sword      70 for the Jian path's level (99 is all of it), 30 for the Dao of the Sword
//
// The decisions are worth what is written beside them, but together no more than half of what they bring and ten: good advice in hands
// that cannot follow it wins nothing. Rivals have a strength against the sum of both.
import { MAX_DAO_LEVEL } from '../../../data/daos';
import type { CraftId } from '../../../data/steamCrafts';
import { EYE_AT, type ContestDef, type CourseDef, type RivalDef } from '../../../data/steamWorks';
import { pathLevel } from '../../modifiers';
import type { GameContext, GameState } from '../../state';
import { RANKED } from '../blessing';
import { daoLevel } from '../dao';
import { takeStep, walkDay } from '../known';
import { gainAt } from '../knownGain';
import { skillLevel } from '../skills';
import { craftRank } from '../steamCraft';
import { courseOf, tierOf } from './course';
import { eyeOf, hashOf } from './eye';
import { isKey, WORLD_MOST, type WorldKept } from './state';

const CRAFT = [0, 25, 50, 75, 95];
const EYE = [0, 35, 65, 100];
const BODY = [0, 20, 35, 47, 57, 66, 74, 81, 87, 92, 96, 98, 100];
const STAGES = 3;
/** So much of what they decide counts whatever they bring. */
export const ADVICE_FREE = 10;
/** A rival is this much better or worse at the most, by the day. */
export const SPREAD = 5;

/** What the caller knows and the engine does not: the course or the number of rungs that it is measured by. */
export interface Against { course?: CourseDef; rungs?: number }
const share = (x: number): number => Math.min(1, Math.max(0, x));
/** How far a value has come along steps that lie at these numbers, read off beside them. */
function between(n: number, at: number[], worth: number[]): number {
  const i = at.findLastIndex((x) => n >= x);
  return i >= at.length - 1 ? worth[worth.length - 1] : worth[i] + (worth[i + 1] - worth[i]) * share((n - at[i]) / (at[i + 1] - at[i]));
}
function courseShare(def: CourseDef, best: number): number {
  const t = tierOf(def, best), n = def.tiers.length;
  if (def.by === 'marks') { const at = [0, ...def.tiers.map((x) => x.marks ?? 0)]; return t >= n ? 1 : (t + share((best - at[t]) / (at[t + 1] - at[t]))) / n; }
  const at = def.tiers.map((x) => x.within ?? 1), last = at[n - 1];
  const from = t ? at[t - 1] : at[0] * 2, to = t < n ? at[t] : last * 0.75;
  return (t + share((from - best) / (from - to))) / (n + 1);
}
/** What they bring to it today, 0 to 100. */
export function measureOf(s: GameState, by: ContestDef['by'], { course, rungs = 0 }: Against = {}): number {
  const n = (): number => {
    if ('skill' in by) return (skillLevel(s, by.skill) / 99) * 100;
    if ('craft' in by) return CRAFT[craftRank(s, by.craft as CraftId)];
    if ('course' in by) { const { best, runs } = courseOf(s, by.course); return course && runs ? courseShare(course, best) * 100 : 0; }
    if ('ladder' in by) { const all = s.kept.world.rungs; return rungs && Object.hasOwn(all, by.ladder) ? (all[by.ladder].rung / rungs) * 100 : 0; }
    if ('eye' in by) return between(eyeOf(s, by.eye).right, [0, ...EYE_AT], EYE);
    if ('body' in by) return between(s.bodyRoad.realm + Math.min(STAGES, s.bodyRoad.stage) / (STAGES + 1), BODY.map((_, i) => i), BODY);
    return (pathLevel(s, 'jian') / 99) * 70 + (daoLevel(s, 'sword') / MAX_DAO_LEVEL) * 30;
  };
  return Math.round(share(n() / 100) * 100);
}
/** Both together: what they bring, and what they decided. */
export const scoreOf = (measure: number, decided: number): number => Math.max(0, Math.round(measure + Math.min(decided, measure / 2 + ADVICE_FREE)));

/** The rivals as they are on this day, the best first. */
export const rivalsOn = (key: string, def: ContestDef, day: number): (RivalDef & { at: number })[] =>
  def.rivals.map((r) => ({ ...r, at: r.strength + (hashOf(`${key}/${day}/${r.name}`) % (SPREAD * 2 + 1)) - SPREAD })).sort((a, b) => b.at - a.at || (a.name < b.name ? -1 : 1));

// ---- The day itself

type Kept = WorldKept['contests'][string];
const NONE: Kept = { day: -1, times: 0, won: 0, best: 0 };
const read = (s: GameState, key: string): Kept => (Object.hasOwn(s.kept.world.contests, key) ? s.kept.world.contests[key] : NONE);
/** Beside its record each contest has one line for the day they are in it: `times` holds the decisions, one figure each, `best` the place. */
const today = (key: string): string => `${key}.now`;
const FIGURES = 6;
const decided = (code: number): number[] => { const out: number[] = []; for (let c = code; c > 0; c = Math.floor(c / FIGURES)) out.push((c % FIGURES) - 1); return out; };

/** How often they were in it, how often they won, and their best place, 0 when they never came to an end. */
export const contestOf = (s: GameState, key: string): { times: number; won: number; best: number } => { const { times, won, best } = read(s, key); return { times, won, best }; };
/** Where they are in today's: which decision is next, 0 the first, and the place once it is over, 0 before. Null when they are not in it. */
export function contestToday(s: GameState, key: string): { turn: number; place: number } | null {
  const now = read(s, today(key));
  return now.day === walkDay(s) ? { turn: decided(now.times).length, place: now.best } : null;
}
/** Why their name cannot be put down now, or null. `on`: whether it is held today, which the caller knows. */
export function enterWhy(s: GameState, key: string, on: boolean): string | null {
  const all = s.kept.world.contests;
  if (s.legacy.seasonal) return RANKED;
  if (!on) return 'It is not held today.';
  if (contestToday(s, key)) return 'Your name is on the list for today already.';
  return isKey(today(key)) && (Object.hasOwn(all, today(key)) || Object.keys(all).length < WORLD_MOST - 1) ? null : 'There is no room left on the list.';
}
export function enterContest(g: GameContext, key: string, on: boolean): boolean {
  const s = g.state;
  if (enterWhy(s, key, on)) return false;
  s.kept.world.contests[today(key)] = { day: walkDay(s), times: 0, won: 0, best: 0 };
  g.invalidate();
  return true;
}

export interface Decided { says: string; /** After the last of them: 1 is the first place. */ place: number; first: boolean; said: string[] }
/** One decision. `turn`: which one the page asked for, so that an old page decides nothing. */
export function decide(g: GameContext, key: string, def: ContestDef, on: boolean, turn: number, option: string, against: Against = {}): Decided | null {
  const s = g.state, all = s.kept.world.contests, at = contestToday(s, key);
  const i = def.turns[turn]?.options.findIndex((o) => o.id === option) ?? -1;
  if (s.legacy.seasonal || !on || !at || at.place || at.turn !== turn || i < 0 || i > FIGURES - 2) return null;
  const row = all[today(key)];
  row.times += (i + 1) * FIGURES ** turn;
  const { says } = def.turns[turn].options[i];
  g.invalidate();
  if (turn + 1 < def.turns.length) return { says, place: 0, first: false, said: [] };

  const sum = decided(row.times).reduce((n, o, t) => n + (def.turns[t].options[o]?.by ?? 0), 0);
  const score = scoreOf(measureOf(s, def.by, against), sum);
  const place = 1 + rivalsOn(key, def, walkDay(s)).filter((r) => r.at > score).length;
  const had = contestOf(s, key), won = place === 1;
  row.best = place;
  all[key] = { day: walkDay(s), times: had.times + 1, won: had.won + (won ? 1 : 0), best: had.best ? Math.min(had.best, place) : place };
  // Under the contest's own name and not the town's, and once in all their lives.
  const said = won && def.gives && takeStep(s, `${def.id}.gave`, 1) ? gainAt(g, `${def.id}.won`, def.gives) : [];
  return { says, place, first: won && !had.won, said };
}
