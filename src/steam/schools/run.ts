// What a school remembers of somebody, and what it makes of it: standing, rank, bouts, pupils and the yearly day.
// Nothing here is a number that is shown: standing is five words, and a rank is a name on a board.
import { realmTitle } from '../../data/realms';
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { hasRead, lastStamp, metToday, stepOf, timesMet, walkDay } from '../../engine/systems/known';
import type { DuelResult } from '../../engine/systems/rivals';
import { calendar } from '../../engine/systems/time';
import { TASK_BY_ID } from '../tasks/list';
import { isDone } from '../tasks/run';
import type { Pupil, Rank, School, SchoolPerson, Want, Way } from './types';

export const STANDING = ['Stranger', 'Known face', 'Welcome', 'Trusted', 'One of us'];
/** A school's own name for something, in the save. */
export const at = (h: School, what: string): string => `${h.id}.${what}`;
export const personOf = (h: School, id: string): SchoolPerson | undefined => h.people.find((p) => p.id === id);
export const nameOf = (h: School, id: string): string => personOf(h, id)?.name ?? id;

export const rankOf = (s: GameState, h: School): number => Math.min(h.ranks.length, stepOf(s, at(h, 'rank')));
export const belongs = (s: GameState, h: School): boolean => { const t = TASK_BY_ID.get(h.join); return !!t && isDone(s, t); };
export const bookId = (h: School, i: number): string => at(h, `book${i + 1}`);
/** Books are taken down one by one: how many have been read, from the first. */
export const booksRead = (s: GameState, h: School): number => { const i = h.shelf.findIndex((_, n) => !hasRead(s, bookId(h, n))); return i < 0 ? h.shelf.length : i; };
export const heard = (s: GameState, h: School): number => Math.min(h.story.parts.length, stepOf(s, at(h, 'story')));
export const grownOf = (s: GameState, h: School, pupil: string): number => stepOf(s, at(h, `grown.${pupil}`));

export function has(s: GameState, h: School, w: Want): boolean {
  if ('met' in w) return timesMet(s, at(h, w.met)) >= w.days;
  if ('did' in w) { const t = TASK_BY_ID.get(w.did); return !!t && isDone(s, t); }
  if ('read' in w) return booksRead(s, h) >= w.read;
  if ('faced' in w) return stepOf(s, at(h, `faced.${w.faced}`)) > 0;
  if ('beat' in w) return stepOf(s, at(h, `beat.${w.beat}`)) > 0;
  if ('heard' in w) return heard(s, h) >= w.heard;
  if ('rank' in w) return rankOf(s, h) >= w.rank;
  if ('realm' in w) return s.player.realm >= w.realm;
  if ('taught' in w) return stepOf(s, at(h, `lessons.${w.taught}`)) > 0;
  return stepOf(s, at(h, 'stood')) > 0;
}

/** What is asked, as somebody would say it. */
export function wantWords(h: School, w: Want): string {
  if ('met' in w) return w.days === 1 ? `Speak with ${nameOf(h, w.met)}` : `Speak with ${nameOf(h, w.met)} on ${w.days} days`;
  if ('did' in w) return TASK_BY_ID.get(w.did)?.title ?? '';
  if ('read' in w) return w.read === 1 ? 'Read a book from the shelf' : w.read >= h.shelf.length ? 'Read every book on the shelf' : `Read ${w.read} books from the shelf`;
  if ('faced' in w) return `Stand a bout with ${nameOf(h, w.faced)}`;
  if ('beat' in w) return `Win a bout with ${nameOf(h, w.beat)}`;
  if ('heard' in w) return `Hear more from ${nameOf(h, h.head)}`;
  if ('rank' in w) return `Be written on the board as ${h.ranks[w.rank - 1].name}`;
  if ('realm' in w) return `Reach ${realmTitle(w.realm)}`;
  if ('taught' in w) return `Give ${nameOf(h, w.taught)} a lesson`;
  return `Stand on ${h.day.name}`;
}
export const undone = (s: GameState, h: School, wants: Want[]): Want[] => wants.filter((w) => !has(s, h, w));

/** How well somebody knows them: 0 is a stranger, 4 one of them. Every step asks for its own things, and all those before it. */
export function standing(s: GameState, h: School, p: SchoolPerson): number {
  const i = p.standing.findIndex((wants) => undone(s, h, wants).length > 0);
  return i < 0 ? p.standing.length : i;
}

// ---- Ranks

export const nextRank = (s: GameState, h: School): Rank | undefined => h.ranks[rankOf(s, h)];
export function passed(s: GameState, h: School, n: number): boolean {
  const { exam } = h.ranks[n];
  if ('task' in exam) { const t = TASK_BY_ID.get(exam.task); return !!t && isDone(s, t); }
  return stepOf(s, at(h, `exam${n + 1}`)) > 0;
}
/** Write them on the board under the next rank, if everything it asks is done. */
export function raise(g: Game, h: School): Rank | null {
  const s = g.state;
  const n = rankOf(s, h);
  const r = h.ranks[n];
  return r && belongs(s, h) && !undone(s, h, r.wants).length && passed(s, h, n) && g.rememberStep(at(h, 'rank'), n + 1) ? r : null;
}

// ---- Bouts

export const WAYS: Way[] = ['wait', 'press', 'circle'];
const RIGHT = 1.15;
const WRONG = 0.88;
/** What answers somebody who stands another way each day. */
export const wayOn = (h: School, who: string, day: number): Way => {
  let n = 2166136261;
  for (const c of `${h.id}:${who}:${day}`) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return WAYS[(n >>> 0) % 3];
};
export interface Bout { right: boolean; r: DuelResult }
export function meet(g: Game, who: Parameters<Game['friendlyBout']>[0], open: Way, way: Way): Bout {
  const right = way === open;
  return { right, r: g.friendlyBout(who, right ? RIGHT : WRONG) };
}
/** How it went, from the blows themselves: what they landed, and what most decided it. */
export function howItWent({ r }: Bout): string {
  const of = (by: 'you' | 'them') => { const b = r.blows!.filter((x) => x.by === by); return { hit: b.filter((x) => x.dmg > 0).length, all: b.length, hard: b.filter((x) => x.crit).length }; };
  const you = of('you'), them = of('them');
  const count = `You landed ${you.hit} of ${you.all}, and took ${them.hit}.`;
  if (r.won) return count;
  if (r.seconds >= 90) return `${count} Neither of you would finish it, and you were the more tired.`;
  if (you.all && you.hit / you.all < 0.65) return `${count} You were reaching. A blow thrown from too far off is a gift.`;
  if (them.hard > you.hard) return `${count} One of theirs came through the middle, where your hands were not.`;
  if (them.hit > you.hit) return `${count} They were quicker to begin again after each blow than you were.`;
  return `${count} It was close: one blow more and it was yours.`;
}
/** One bout a day with each of them, so that a loss is worth a thought. */
export const foughtToday = (s: GameState, h: School, who: string): boolean => metToday(s, at(h, `bout.${who}`));
export function noteBout(g: Game, h: School, who: string, won: boolean): void {
  g.rememberPerson(at(h, `bout.${who}`));
  if (!stepOf(g.state, at(h, `faced.${who}`))) g.rememberStep(at(h, `faced.${who}`), 1);
  if (won && !stepOf(g.state, at(h, `beat.${who}`))) g.rememberStep(at(h, `beat.${who}`), 1);
}

// ---- The day of the villages: once a year, one bout after another, and it can be left and gone on with

const year = (s: GameState): number => calendar(s).year;
const DAY_COUNT = 10;
const inYear = (s: GameState, name: string): number => { const n = lastStamp(s, name); return Math.floor(n / DAY_COUNT) === year(s) ? n % DAY_COUNT : 0; };
/** How many of this year's bouts they have fought and won. */
export const dayAt = (s: GameState, h: School): { fought: number; won: number } => ({ fought: inYear(s, at(h, 'day')), won: inYear(s, at(h, 'dayWon')) });
export function dayBout(g: Game, h: School, way: Way): { b: Bout; open: Way; ended: boolean } | null {
  const s = g.state;
  const { fought, won } = dayAt(s, h);
  if (fought >= h.day.others.length) return null;
  const open = dayOpen(s, h, fought);
  const b = meet(g, { edge: 0.88 + fought * 0.05 }, open, way);
  g.rememberStamp(at(h, 'day'), year(s) * DAY_COUNT + fought + 1);
  if (b.r.won) g.rememberStamp(at(h, 'dayWon'), year(s) * DAY_COUNT + won + 1);
  const ended = fought + 1 >= h.day.others.length;
  if (ended && !stepOf(s, at(h, 'stood'))) g.rememberStep(at(h, 'stood'), 1);
  if (ended && dayAt(s, h).won === h.day.others.length) g.rememberStep(at(h, 'first'), stepOf(s, at(h, 'first')) + 1);
  return { b, open, ended };
}
export const dayOpen = (s: GameState, h: School, i: number): Way => wayOn(h, h.day.others[i].from, year(s));

// ---- Pupils

/** Lessons a pupil can take in between one yearly bout and the next, and how many of them must have been the right ones. */
export const LESSONS = 4;
export const LESSONS_RIGHT = 3;
const YEARS_MOST = 20;
export const pupilOf = (h: School, id: string): Pupil | undefined => h.pupils.find((p) => p.id === id);
const years = (s: GameState, h: School, id: string): number => stepOf(s, at(h, `years.${id}`));
export const lessonsGiven = (s: GameState, h: School, id: string): number => stepOf(s, at(h, `lessons.${id}`)) - years(s, h, id) * LESSONS;
const lessonsRight = (s: GameState, h: School, id: string): number => stepOf(s, at(h, `right.${id}`)) - years(s, h, id) * LESSONS;
export const allGrown = (s: GameState, h: School, p: Pupil): boolean => grownOf(s, h, p.id) >= p.grows.length;

/** Why no lesson can be given now, or empty. */
export function lessonShut(s: GameState, h: School, p: Pupil): string {
  if (rankOf(s, h) < h.ranks.length) return `Only an ${h.ranks[h.ranks.length - 1].name} teaches.`;
  if (allGrown(s, h, p)) return 'There is nothing left that you can teach them.';
  if (lessonsGiven(s, h, p.id) >= LESSONS) return `They have enough to practise. ${h.day.name.charAt(0).toUpperCase()}${h.day.name.slice(1)} will show what it was worth.`;
  if (metToday(s, at(h, `lesson.${p.id}`))) return 'They have had their lesson today.';
  return '';
}
/** Have them practise something. Whether it was the right thing is not said: the year shows it. */
export function teach(g: Game, h: School, p: Pupil, practice: string): boolean {
  const s = g.state;
  if (lessonShut(s, h, p) || !h.practices.some((x) => x.id === practice)) return false;
  g.rememberPerson(at(h, `lesson.${p.id}`));
  g.rememberStep(at(h, `lessons.${p.id}`), stepOf(s, at(h, `lessons.${p.id}`)) + 1);
  if (p.grows[grownOf(s, h, p.id)].needs === practice) g.rememberStep(at(h, `right.${p.id}`), stepOf(s, at(h, `right.${p.id}`)) + 1);
  return true;
}
/** Why a pupil cannot be brought to this year's day, or empty. */
export function bringShut(s: GameState, h: School, p: Pupil): string {
  if (allGrown(s, h, p)) return 'They go by themselves now.';
  if (lastStamp(s, at(h, `brought.${p.id}`)) === year(s)) return 'They have stood this year.';
  if (lessonsGiven(s, h, p.id) < LESSONS) return 'They are not ready. Teach them first.';
  return years(s, h, p.id) >= YEARS_MOST ? 'They have stopped going.' : '';
}
/** A pupil stands their bout: it goes as they were taught. */
export function bring(g: Game, h: School, p: Pupil): { won: boolean; words: string } | null {
  const s = g.state;
  if (bringShut(s, h, p)) return null;
  const stage = p.grows[grownOf(s, h, p.id)];
  const won = lessonsRight(s, h, p.id) >= LESSONS_RIGHT;
  g.rememberStamp(at(h, `brought.${p.id}`), year(s));
  g.rememberStep(at(h, `years.${p.id}`), years(s, h, p.id) + 1);
  // A new year begins with an empty count: the store only counts up, so what was missed is written off.
  for (let n = stepOf(s, at(h, `right.${p.id}`)); n < years(s, h, p.id) * LESSONS; n++) g.rememberStep(at(h, `right.${p.id}`), n + 1);
  if (won) g.rememberStep(at(h, `grown.${p.id}`), grownOf(s, h, p.id) + 1);
  return { won, words: won ? stage.won : stage.lost };
}

/** For the walk's day, where a page wants it. */
export const today = walkDay;
