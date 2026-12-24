// What a cultivator remembers of the world, and the world of them: the books they have read, the people who know them, and
// how far they have come with a place they are looking into (the Steam world, docs/STEAM-WORLD-EXPANSION-PLAN.html).
//
// One store for all of it, so that the save changed shape once. It pays nothing and unlocks nothing by itself. Ids are the
// caller's own words ("herbsAzure", "cloudrest:herbs1", "soulValley:drownedStair"): the engine keeps them and does not know
// the books or the people, whose text is only in the Steam build.
//
// A next life keeps what was read and looked into, so nothing found once is found again. The people meet a stranger.
import { WALK_DAY_SEC } from '../../data/time';
import type { GameState } from '../state';

export interface KnownPerson {
  /** On how many days of the Steam walk they have spoken: the days one sees go by there. */
  met: number;
  /** The last of those days. */
  day: number;
}
export interface KnownState {
  read: string[];
  people: Record<string, KnownPerson>;
  /** A place being looked into, to the last step taken there (1 is the first). */
  steps: Record<string, number>;
  /** What they chose where there was one choice, by the place. */
  chose: Record<string, string>;
  /** The one thing they have in hand now, or null: what it is, the part they are at (0 is the first), what of that is done, and when it was last touched (ms). */
  doing: KnownDoing | null;
}
export interface KnownDoing { id: string; part: number; marks: string[]; since: number }
export const newKnown = (): KnownState => ({ read: [], people: {}, steps: {}, chose: {}, doing: null });

/**
 * The most of each kind a save holds: more than the world has, and small enough that no save grows without end. The need, for
 * 258 places: about eight people at each, and five things to do there that write down up to three names, is 5,900 names of people
 * and days, 2,600 steps and 2,100 books. That is about six tenths of a megabyte. With every list full it is still under 1.3,
 * and the save service takes two for the whole save (known.test.ts).
 */
export const KNOWN_MOST = 4000;
export const PEOPLE_MOST = 8000;
const STEP_MOST = 99;
const NAME = /^[A-Za-z][\w:.-]{0,59}$/;
/** An id this store takes. Names every object has already ("constructor") are not ids. */
const isName = (id: unknown): id is string => typeof id === 'string' && NAME.test(id) && !(id in Object.prototype);
const whole = (n: unknown, most: number): number => (typeof n === 'number' && Number.isFinite(n) ? Math.min(most, Math.max(0, Math.floor(n))) : 0);

export const hasRead = (s: GameState, book: string): boolean => s.known.read.includes(book);
/** They have read this. Says whether it is new to them. */
export function noteRead(s: GameState, book: string): boolean {
  if (!isName(book) || hasRead(s, book) || s.known.read.length >= KNOWN_MOST) return false;
  s.known.read.push(book);
  return true;
}

/** On how many days this person has spoken with them: 0 is a stranger. */
export const timesMet = (s: GameState, person: string): number => (Object.hasOwn(s.known.people, person) ? s.known.people[person].met : 0);
export const walkDay = (s: GameState): number => Math.floor(s.time.worldSec / WALK_DAY_SEC);
/** Whether today has been counted already for this name. */
export const metToday = (s: GameState, person: string): boolean => timesMet(s, person) > 0 && s.known.people[person].day >= walkDay(s);
/** They spoke with this person today. Counts once a day. */
export function noteMet(s: GameState, person: string): boolean {
  if (!isName(person)) return false;
  const { people } = s.known;
  const today = walkDay(s);
  const was = Object.hasOwn(people, person) ? people[person] : undefined;
  if (was ? was.day >= today : Object.keys(people).length >= PEOPLE_MOST) return false;
  people[person] = { met: (was?.met ?? 0) + 1, day: today };
  return true;
}

/**
 * The day, year or other count something last happened in, for what is had once in each: kept as a person is, under a name no
 * person has, with the caller's own number for the day. -1 is never. A next life starts afresh.
 */
export const lastStamp = (s: GameState, name: string): number => (timesMet(s, name) > 0 ? s.known.people[name].day : -1);
/** For what is had once on a real day: had on this one, or on a later one that the clock has been set back from. */
export const hadBy = (s: GameState, name: string, day: number): boolean => lastStamp(s, name) >= day;
/** It happened in this one. False when that is written down already. */
export function noteStamp(s: GameState, name: string, stamp: number): boolean {
  if (!isName(name) || !Number.isInteger(stamp) || stamp < 0 || lastStamp(s, name) === stamp) return false;
  const { people } = s.known;
  const was = timesMet(s, name);
  if (!was && Object.keys(people).length >= PEOPLE_MOST) return false;
  people[name] = { met: was + 1, day: stamp };
  return true;
}

export const stepOf = (s: GameState, place: string): number => (Object.hasOwn(s.known.steps, place) ? s.known.steps[place] : 0);
/** The next step at a place, taken in order: a step already taken, or one that skips another, changes nothing. */
export function takeStep(s: GameState, place: string, step: number): boolean {
  if (!isName(place) || step > STEP_MOST || step !== stepOf(s, place) + 1) return false;
  if (step === 1 && Object.keys(s.known.steps).length >= KNOWN_MOST) return false;
  s.known.steps[place] = step;
  return true;
}

export const choiceAt = (s: GameState, place: string): string => (Object.hasOwn(s.known.chose, place) ? s.known.chose[place] : '');
/** They chose this at a place. The first choice stands. */
export function noteChoice(s: GameState, place: string, choice: string): boolean {
  if (!isName(place) || !isName(choice) || choiceAt(s, place) || Object.keys(s.known.chose).length >= KNOWN_MOST) return false;
  s.known.chose[place] = choice;
  return true;
}

/** The most marks one part of a thing in hand can have. */
export const MARKS_MOST = 60;
/** Take something in hand, change what of it is done, or put it down (null). */
export function setDoing(s: GameState, doing: KnownDoing | null): boolean {
  if (doing && (!isName(doing.id) || whole(doing.part, STEP_MOST) !== doing.part || doing.marks.length > MARKS_MOST || !doing.marks.every(isName) || !Number.isFinite(doing.since))) return false;
  if (!doing && !s.known.doing) return false;
  s.known.doing = doing && { id: doing.id, part: doing.part, marks: [...doing.marks], since: doing.since };
  return true;
}

/** What the next life keeps. What was in hand is let go. */
export const knownAfterRebirth = (old: GameState): KnownState => ({ ...newKnown(), read: [...old.known.read], steps: { ...old.known.steps }, chose: { ...old.known.chose } });

/** Names that only say something was had today: pay, a blessing, a day's digging, a wrong guess. Yesterday's are let go, so that they do not pile up. */
const DAY_ONLY = /^raw\.|\.(paid|blessed)$|\.tries\d+\.\d+$/;

/** A store from outside, made safe to read (save.ts, repair). */
export function repairKnown(s: GameState): void {
  const { read, people, steps, chose } = s.known;
  const doing = s.known.doing as Partial<KnownDoing> | null;
  const today = walkDay(s);
  s.known = {
    read: [...new Set((read as unknown[]).filter(isName))].slice(0, KNOWN_MOST),
    people: Object.fromEntries(Object.entries(people as Record<string, unknown>)
      .filter(([id, p]) => isName(id) && typeof p === 'object' && p !== null)
      .map(([id, p]) => [id, { met: whole((p as KnownPerson).met, 1e6), day: whole((p as KnownPerson).day, 1e9) }] as const)
      .filter(([id, p]) => p.met > 0 && !(DAY_ONLY.test(id) && p.day < today)).slice(0, PEOPLE_MOST)),
    steps: Object.fromEntries(Object.entries(steps as Record<string, unknown>)
      .map(([id, n]) => [id, whole(n, STEP_MOST)] as const).filter(([id, n]) => isName(id) && n > 0).slice(0, KNOWN_MOST)),
    chose: Object.fromEntries(Object.entries((chose ?? {}) as Record<string, unknown>).filter((x): x is [string, string] => isName(x[0]) && isName(x[1])).slice(0, KNOWN_MOST)),
    doing: doing && isName(doing.id) && Array.isArray(doing.marks) ? { id: doing.id, part: whole(doing.part, STEP_MOST), marks: doing.marks.filter(isName).slice(0, MARKS_MOST), since: whole(doing.since, 1e15) } : null,
  };
}
