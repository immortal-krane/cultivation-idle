// What a cultivator remembers of the world, and the world of them: the books they have read, the people who know them, and
// how far they have come with a place they are looking into (the Steam world, docs/STEAM-WORLD-EXPANSION-PLAN.html).
//
// One store for all of it, so that the save changed shape once. It pays nothing and unlocks nothing by itself. Ids are the
// caller's own words ("herbsAzure", "cloudrest:herbs1", "soulValley:drownedStair"): the engine keeps them and does not know
// the books or the people, whose text is only in the Steam build.
//
// A next life keeps what was read and looked into, so nothing found once is found again. The people meet a stranger.
import { DAY_REAL_SEC } from '../../data/time';
import type { GameState } from '../state';

export interface KnownPerson {
  /** On how many days of the game's calendar they have spoken. */
  met: number;
  /** The last of those days. */
  day: number;
}
export interface KnownState {
  read: string[];
  people: Record<string, KnownPerson>;
  /** A place being looked into, to the last step taken there (1 is the first). */
  steps: Record<string, number>;
}
export const newKnown = (): KnownState => ({ read: [], people: {}, steps: {} });

/** The most of each kind a save holds: far more than the world has, and small enough that no save grows without end. */
export const KNOWN_MOST = 2000;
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
/** They spoke with this person today. Counts once a day of the game's calendar. */
export function noteMet(s: GameState, person: string): boolean {
  if (!isName(person)) return false;
  const { people } = s.known;
  const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  const was = Object.hasOwn(people, person) ? people[person] : undefined;
  if (was ? was.day >= today : Object.keys(people).length >= KNOWN_MOST) return false;
  people[person] = { met: (was?.met ?? 0) + 1, day: today };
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

/** What the next life keeps. */
export const knownAfterRebirth = (old: GameState): KnownState => ({ ...newKnown(), read: [...old.known.read], steps: { ...old.known.steps } });

/** A store from outside, made safe to read (save.ts, repair). */
export function repairKnown(s: GameState): void {
  const { read, people, steps } = s.known;
  s.known = {
    read: [...new Set((read as unknown[]).filter(isName))].slice(0, KNOWN_MOST),
    people: Object.fromEntries(Object.entries(people as Record<string, unknown>)
      .filter(([id, p]) => isName(id) && typeof p === 'object' && p !== null)
      .map(([id, p]) => [id, { met: whole((p as KnownPerson).met, 1e6), day: whole((p as KnownPerson).day, 1e9) }] as const)
      .filter(([, p]) => p.met > 0).slice(0, KNOWN_MOST)),
    steps: Object.fromEntries(Object.entries(steps as Record<string, unknown>)
      .map(([id, n]) => [id, whole(n, STEP_MOST)] as const).filter(([id, n]) => isName(id) && n > 0).slice(0, KNOWN_MOST)),
  };
}
