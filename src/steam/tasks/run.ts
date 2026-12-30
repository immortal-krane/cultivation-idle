// Doing a task (tasks/types.ts): what is next, whether what the client reports counts, and what is told of it.
//
// One thing is in hand at a time (known.ts, `doing`), and it is kept by the save, so that somebody who closes the game with a
// load on their back still has it. Each part finished is a step at the task's own name, for good. When all of it is done it may
// pay a little, once a day (knownGive.ts, payForWork), and leave a keepsake, which is only its name.
import { realmTitle } from '../../data/realms';
import { SECT_BY_ID, SECT_RANKS } from '../../data/sects';
import { CRAFT_RANKS, CRAFTS } from '../../data/steamCrafts';
import { WALK_DAY_SEC } from '../../data/time';
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { choiceAt, metToday, stepOf, walkDay } from '../../engine/systems/known';
import { fairGain, type Gain } from '../../engine/systems/knownGain';
import { fairPay, giveBlocker, payWords } from '../../engine/systems/knownGive';
import { fairOrder, orderWhy, type Order } from '../../engine/systems/orders';
import { craftRank } from '../../engine/systems/steamCraft';
import type { CourseHand } from '../../data/steamWorks';
import { courseOf, ranCourse } from '../../engine/systems/world/course';
import { calendar, calendarAt } from '../../engine/systems/time';
import { weatherAt } from '../../world3d/sky';
import { LAND } from '../../world3d/regions';
import { hasMount } from '../mounts';
import { refused } from '../page';
import type { Guess, Hours, Mark, Marks, Part, Task, When } from './types';

/** What came of it. `ended`: the last part is done. `fresh`: a part was finished, and another waits. */
export interface Told { words: string; ended?: true; fresh?: true }
const DONE = 'It is done.';
const told = (words: string): Told => ({ words });

const clock = (h: number): string => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
export const inHours = (hour: number, [from, until]: Hours): boolean => (from <= until ? hour >= from && hour < until : hour >= from || hour < until);
const only = (h: Hours): string => `This can only be done between ${clock(h[0])} and ${clock(h[1])}.`;

export const isDone = (s: GameState, t: Task): boolean => stepOf(s, t.id) >= t.parts.length;
export const inHand = (s: GameState, t: Task): boolean => s.known.doing?.id === t.id;
/** Which part they are at: the one in hand, or the first not done. One that can be done again starts over. */
export function partNow(s: GameState, t: Task): number {
  const { doing } = s.known;
  if (doing?.id === t.id) return Math.min(doing.part, t.parts.length - 1);
  return isDone(s, t) ? 0 : stepOf(s, t.id);
}
/** A delivery as the engine takes it (engine/systems/orders.ts). */
export const orderOf = (t: Task): Order => ({ id: t.id, land: t.land, ...(t.order?.wants && { wants: t.order.wants }) });
/** What is told before it is begun, and at its end: another word for whoever has done it before. */
export const asksOf = (s: GameState, t: Task): string[] => (isDone(s, t) && t.later?.asks) || t.asks;
export function endOf(s: GameState, t: Task, first: boolean): string | undefined {
  const ends = first ? undefined : t.later?.ends;
  return ends?.length ? ends[Math.floor(walkDay(s) / (t.when?.every?.days ?? 1)) % ends.length] || undefined : t.end;
}
const triesOf = (t: Task): string => `${t.id}.tries`;
/** One wrong guess of today's, written down so that putting it down gives no new tries. */
const tryOf = (t: Task, part: number, i: number): string => `${triesOf(t)}${part}.${i}`;

/** How many of the walk's days until the calendar has this season: 0 while it has. */
export function daysToSeason(s: GameState, season: NonNullable<When['season']>): number {
  if (calendar(s).season === season) return 0;
  let d = 1;
  while (calendarAt((walkDay(s) + d) * WALK_DAY_SEC).season !== season) d++;
  return d;
}
const notFor = (days: number): string => (days === 1 ? 'Not today. Come tomorrow.' : `Not today. Come in ${days} days.`);

/** Why it cannot be begun, or gone on with, at this hour of the walk's day. Empty when it can. */
export function whyNot(s: GameState, t: Task, hour: number, find: (id: string) => Task | undefined): string {
  if (isDone(s, t) && !t.again) return 'You have done this.';
  const away = refused(s, t.land);
  if (away) return away;
  const w = t.when;
  if (w?.sect && s.sect.id !== w.sect) return `This is for the ${SECT_BY_ID[w.sect]?.name ?? 'sect'}’s own.`;
  if (w?.sectRank && (s.sect.id === null || s.sect.rank < w.sectRank)) return `This is for ${SECT_RANKS[w.sectRank]?.name ?? 'those of a higher rank'} and above.`;
  if (w?.craft && craftRank(s, w.craft.is) < w.craft.rank) return `This is for ${CRAFT_RANKS[w.craft.rank]} in ${CRAFTS[w.craft.is].name.toLowerCase()}.`;
  if (w?.mount && !hasMount(s)) return 'This is for somebody with a beast that carries them.';
  if (w?.realm && s.player.realm < w.realm) return `This wants ${realmTitle(w.realm)}.`;
  // An errand (doorLore.ts) is no task: of that only its step is known.
  const before = w?.done?.find((id) => { const b = find(id); return b ? !isDone(s, b) : !stepOf(s, id); });
  if (before) return `First: ${find(before)?.title ?? 'do what they asked you for'}.`;
  const no = w?.unless && find(w.unless.chose);
  if (no && choiceAt(s, choiceName(no, no.parts.findLastIndex((x) => x.is === 'choose'))) === w!.unless!.as) return w!.unless!.says;
  const p = t.parts[partNow(s, t)];
  // A course is run as often as they like: only the pay for it is once a day.
  if ((isDone(s, t) || p.nextDay) && metToday(s, t.id) && !t.course) return 'That is enough for today. Come back tomorrow.';
  if (p.is === 'guess' && metToday(s, triesOf(t))) return 'You have had your tries today. Come back tomorrow.';
  if (w?.every && walkDay(s) % w.every.days !== w.every.on) {
    return notFor((w.every.on - (walkDay(s) % w.every.days) + w.every.days) % w.every.days);
  }
  const season = w?.season ? daysToSeason(s, w.season) : 0;
  if (season) return notFor(season);
  if (w?.hours && !inHours(hour, w.hours)) return only(w.hours);
  // Asked before they set out: what they carry, and whether the board still has work this week.
  if (t.order) { const no = orderWhy(s, orderOf(t)); if (no) return no; }
  if (w?.sky && !w.sky.includes(weatherAt(t.land, walkDay(s), hour, calendar(s).season, LAND[t.land]?.seed ?? 1).kind)) return 'The weather is not right for it.';
  return '';
}

/** Take it up. What was in hand before is put down. */
export function begin(g: Game, t: Task, hour: number, find: (id: string) => Task | undefined): string {
  const why = whyNot(g.state, t, hour, find);
  if (why) return why;
  const part = partNow(g.state, t), p = t.parts[part];
  const marks = p.is === 'guess' ? p.among.filter((_, i) => metToday(g.state, tryOf(t, part, i))).map((x) => x.id) : [];
  g.setDoing({ id: t.id, part, marks, since: Date.now() });
  return '';
}

/** Put it down: the parts finished stay finished. */
export const putDown = (g: Game, t: Task): boolean => inHand(g.state, t) && g.setDoing(null);

/** This part again from its start. */
const again = (g: Game, words: string): Told => {
  const d = g.state.known.doing!;
  g.setDoing({ ...d, marks: [], since: Date.now() });
  return told(words);
};

export const choiceName = (t: Task, part: number): string => (t.parts.length > 1 ? `${t.id}.${part}` : t.id);
/** What they have kept of a task that is done, or nothing. */
export function keepOf(s: GameState, t: Task): string {
  if (!t.keep || !isDone(s, t)) return '';
  if (typeof t.keep === 'string') return t.keep;
  const last = t.parts.findLastIndex((p) => p.is === 'choose');
  const chose = choiceAt(s, choiceName(t, last));
  return Object.hasOwn(t.keep, chose) ? t.keep[chose] : '';
}

/** What it gives at its end, by their answer where that matters. */
export function gainOf(s: GameState, t: Task): Gain | undefined {
  if (!t.givesBy) return t.gives;
  const chose = choiceAt(s, choiceName(t, t.parts.findLastIndex((p) => p.is === 'choose')));
  return Object.hasOwn(t.givesBy, chose) ? t.givesBy[chose] : undefined;
}

const secs = (n: number): string => (n < 100 ? `${n.toFixed(1)} seconds` : `${Math.floor(n / 60)} minutes ${Math.round(n % 60)} seconds`);
/** Their own best, as the board has it, or empty before the first run. */
export function bestOf(s: GameState, t: Task): string {
  const had = courseOf(s, t.id);
  if (!t.course || !had.runs) return '';
  const last = t.parts[0].is === 'marks' ? t.parts[0].marks.length : 0;
  return `${t.course.by === 'time' ? secs(had.best) : `${had.best} of ${last}`}${had.tier ? `, ${t.course.tiers[had.tier - 1].name}` : ''}`;
}
/** A course has been run, to its end or, by marks, to where they came down. */
function ran(g: Game, t: Task, score: number, says?: string): Told {
  const was = courseOf(g.state, t.id), course = t.course!;
  const r = g.world((x) => ranCourse(x, t.id, course, score));
  const of = t.parts[0].is === 'marks' ? t.parts[0].marks.length : 0;
  const here = course.by === 'time' ? `${secs(score)}.` : `${score} of ${of}.`;
  const best = !was.runs ? '' : r.best ? 'It is your best so far.' : `Your best is ${course.by === 'time' ? secs(was.best) : `${was.best} of ${of}`}.`;
  const f = finish(g, t);
  return { words: [says, f.words === DONE ? '' : f.words, [here, best].filter(Boolean).join(' '), r.tier > r.was ? `${course.tiers[r.tier - 1].name}: that is what this counts as here.` : '', ...r.said].filter(Boolean).join('\n'), ended: true };
}

/** The part in hand is done: the step is taken, and the next one is in hand unless it waits for another day. */
function finish(g: Game, t: Task, stepTaken = false): Told {
  const s = g.state;
  const part = partNow(s, t);
  const first = stepTaken || (stepOf(s, t.id) === part && g.rememberStep(t.id, part + 1));
  // Done again, only the end of it is written down: what is put down half way can be begun afresh the same day.
  if (first || part + 1 >= t.parts.length) g.rememberPerson(t.id);
  if (part + 1 >= t.parts.length) {
    g.setDoing(null);
    // Only from a step taken now, or as work that can be done again: a finished thing pays nobody twice.
    const paid = t.pay && (first || t.again) && g.payForWork(t.id, t.pay) ? `You are given ${payWords(t.pay)}.` : '';
    const carried = t.order ? g.deliver(orderOf(t)) : 0;
    const had = t.owns === 'boat' && s.kept.boat.own ? t.better : undefined, put = had?.fits.find(([k]) => g.betterBoat(k));
    if (t.owns) { if (t.owns === 'house') g.takeHouse(); else g.takeBoat(); }
    const gain = gainOf(s, t);
    const gained = gain ? g.gainAt(t.id, gain) : [];
    const kept = first ? keepOf(s, t) : '';
    return { words: [had ? [had.end, put?.[1]].filter(Boolean).join('\n') : endOf(s, t, first) ?? (paid || carried || kept || gained.length ? '' : DONE), paid, carried ? `You are paid ${payWords({ stones: carried })}.` : '', ...gained, kept && `You keep it: ${kept}.`].filter(Boolean).join('\n'), ended: true };
  }
  const next = t.parts[part + 1];
  g.setDoing(next.nextDay ? null : { id: t.id, part: part + 1, marks: [], since: Date.now() });
  return { words: next.nextDay ? 'That is enough for today. Come back tomorrow.' : (next.says ?? ''), fresh: true };
}

/** Something said first, and then what came of the part. A plain "It is done." adds nothing to it. */
const after = (says: string | undefined, f: Told): Told => ({ ...f, words: [says, f.words === DONE && says ? '' : f.words].filter(Boolean).join('\n') });

const wanted = (p: Marks): number => Math.min(p.need ?? p.marks.length, p.marks.length);
/** The marks that count now: the next one, or all that are left. */
function open(p: Marks, did: string[]): Mark[] {
  const left = p.marks.filter((m) => !did.includes(m.id));
  return p.inOrder ? left.slice(0, 1) : left;
}
/** A part against the clock runs from its first mark, or from its beginning when it has only one. */
const running = (p: Marks, did: string[]): boolean => p.within !== undefined && (did.length > 0 || p.marks.length === 1);
const lateBy = (p: Marks, did: string[], since: number): boolean => running(p, did) && Date.now() - since > p.within! * 1000;

/** Seconds that a round of a course by hand takes at the least. Its marks lie on one spot, so nothing else would stand between the first and the last. */
export const HAND_LEAST: Record<CourseHand, number> = { aim: 0.8, breath: 1.5, steady: 2.5, tap: 1.5 };

/** The client says a mark was reached, or gives the word for what ended it. */
export function report(g: Game, t: Task, word: string, hour: number): Told {
  const s = g.state;
  let d = s.known.doing;
  const p = t.parts[partNow(s, t)];
  if (!d || !inHand(s, t) || p.is !== 'marks') return told('');
  // Begun later than it is now: the clock was put back since. That is no fast run, and nobody waits until it has caught up.
  if (d.since > Date.now() && p.marks.some((m) => m.id === word)) {
    if (running(p, d.marks) || (t.course?.by === 'time' && d.marks.length)) return again(g, 'The clock was put back. Begin again.');
    d = { ...d, since: Date.now() };
    g.setDoing(d);
  }
  if (p.spoilt && Object.hasOwn(p.spoilt, word)) return t.course?.by === 'marks' && d.marks.length ? ran(g, t, d.marks.length, p.spoilt[word]) : again(g, p.spoilt[word]);
  if (lateBy(p, d.marks, d.since)) return again(g, 'Too slow. Begin again.');
  const mark = open(p, d.marks).find((m) => m.id === word);
  if (!mark) return told('');
  if (mark.hours && !inHours(hour, mark.hours)) return told(only(mark.hours));
  if (mark.after && !t.course?.hand && Date.now() - d.since < mark.after * 1000) return told('Not yet.');
  // Sooner than a hand could have done it: it does not count, and the round is still to be done.
  if (t.course?.hand && Date.now() - d.since < HAND_LEAST[t.course.hand] * 1000) return told('');
  const marks = [...d.marks, word];
  if (marks.length >= wanted(p)) {
    // A delivery that cannot be handed over now is not over: they still have it in hand, and can come back with what is missing.
    const no = t.order && partNow(s, t) + 1 >= t.parts.length ? orderWhy(s, orderOf(t)) : null;
    if (t.course) return ran(g, t, t.course.by === 'time' ? Math.max(0.1, Math.round((Date.now() - d.since) / 100) / 10) : marks.length, mark.says);
    return no ? told(no) : after(mark.says, finish(g, t));
  }
  g.setDoing({ ...d, marks, since: (p.within !== undefined || t.course?.by === 'time') && d.marks.length ? d.since : Date.now() });
  return told(mark.says ?? `${marks.length} of ${wanted(p)}`);
}

/** Which is the right one today: the same all day, and nobody's to choose. */
export function rightToday(s: GameState, t: Task, p: Guess): string {
  let h = 2166136261;
  for (const c of `${t.id}:${walkDay(s)}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return p.among[(h >>> 0) % p.among.length].id;
}

/** One of a page's own presses: "choose:<id>", "turn:<id>", "guess:<id>", "give:<step>:<way>". The step is in the last so that the same press sent twice gives once. */
export function press(g: Game, t: Task, verb: string, a: string, b: string): Told {
  const s = g.state;
  const d = s.known.doing;
  const part = partNow(s, t);
  const p: Part = t.parts[part];
  if (!d || !inHand(s, t)) return told('');
  if (verb === 'choose' && p.is === 'choose') {
    const o = p.options.find((x) => x.id === a);
    if (!o) return told('');
    g.rememberChoice(choiceName(t, part), o.id);
    const done = finish(g, t);
    // What came of it is said over the next part's page, which says by itself what is asked there.
    return done.ended ? after(o.says, done) : told(o.says ?? '');
  }
  if (verb === 'turn' && p.is === 'solve') {
    if (!p.turns.some((x) => x.id === a)) return told('');
    if (p.right[d.marks.length] !== a) return again(g, p.wrong);
    if (d.marks.length + 1 === p.right.length) return finish(g, t);
    g.setDoing({ ...d, marks: [...d.marks, a] });
    return told('');
  }
  if (verb === 'guess' && p.is === 'guess') {
    if (!p.among.some((x) => x.id === a) || d.marks.includes(a)) return told('');
    if (a === rightToday(s, t, p)) return finish(g, t);
    g.rememberPerson(tryOf(t, part, p.among.findIndex((x) => x.id === a)));
    if (d.marks.length + 1 < p.tries) g.setDoing({ ...d, marks: [...d.marks, a] });
    else { g.rememberPerson(triesOf(t)); g.setDoing(null); }
    return told(p.wrong);
  }
  if (verb === 'give' && p.is === 'give') {
    const gift = /^\d$/.test(b) ? p.gives[Number(b)] : undefined;
    if (!gift || Number(a) !== part + 1) return told('');
    const why = giveBlocker(s, t.id, part + 1, gift);
    if (why) return told(why);
    return g.giveForStep(t.id, part + 1, gift) ? finish(g, t, true) : told('');
  }
  return told('');
}

/** What the client needs to show for the thing in hand, and which marks to light. */
export interface Hand { id: string; title: string; says: string; left: string[]; did: number; of: number; holding: string; seconds: number;
  /** The words that can spoil this part, for the client to watch for, and the hours of those of its marks that have any. */
  spoils: string[]; opens: Record<string, [number, number]>;
  /** For a course by time: seconds gone since the first mark, -1 before it. The client counts on from there. */
  gone?: number;
}
export function hand(s: GameState, t: Task): Hand | null {
  const d = s.known.doing;
  if (!d || !inHand(s, t)) return null;
  const p = t.parts[partNow(s, t)];
  const base = { id: t.id, title: t.title, says: p.says ?? asksOf(s, t)[0] ?? '' };
  if (p.is !== 'marks') return { ...base, left: [], did: 0, of: 0, holding: '', seconds: -1, spoils: [], opens: {} };
  const late = lateBy(p, d.marks, d.since);
  const did = late ? [] : d.marks;
  const gone = Math.max(0, Date.now() - d.since) / 1000;
  const seconds = running(p, did) ? Math.max(0, Math.ceil(p.within! - gone)) : -1;
  return { ...base, left: open(p, did).map((m) => m.id), did: did.length, of: wanted(p), holding: p.holding ?? '', seconds, spoils: Object.keys(p.spoilt ?? {}), opens: Object.fromEntries(p.marks.filter((m) => m.hours).map((m) => [m.id, m.hours!])), ...(t.course?.by === 'time' && { gone: did.length ? gone : -1 }) };
}

const NAME = /^[A-Za-z][\w.-]{0,29}$/;
/** What is wrong with a task as it is written, for the tests: nothing here may ship with a line of it. */
export function faults(t: Task, all: Task[]): string[] {
  const out: string[] = [];
  const say = (bad: unknown, what: string) => { if (bad) out.push(`${t.id}: ${what}`); };
  const named = (ids: string[], what: string) => { say(ids.some((x) => !NAME.test(x)) || new Set(ids).size !== ids.length, `${what} need names of their own`); };
  say(!/^[A-Za-z][\w:.-]{0,49}$/.test(t.id), 'a name the save does not take');
  say(!t.parts.length || t.parts.length > 60, 'no parts, or too many');
  say(!t.asks.length, 'nothing is asked');
  say(t.later && !t.again, 'has words for a second time, and is done only once');
  say(t.later && !(t.later.asks?.length || t.later.ends?.length), 'has nothing to say the second time');
  say(t.when?.hours?.some((h) => h < 0 || h > 24), 'hours that are none');
  say(t.when?.every && !(t.when.every.days > 1 && t.when.every.on >= 0 && t.when.every.on < t.when.every.days), 'a day that never comes');
  say(t.when?.done?.some((id) => id === t.id), 'waits for itself');
  say(t.pay && !fairPay(t.pay), 'pays what no day of work pays');
  say([t.gives, ...Object.values(t.givesBy ?? {})].some((x) => x && !fairGain(x)), 'gives what no place may give');
  if (t.givesBy) {
    const last = t.parts.findLast((p) => p.is === 'choose');
    say(t.gives, 'gives twice, for any answer and by the answer');
    say(last?.is !== 'choose' || Object.keys(t.givesBy).some((k) => !last.options.some((o) => o.id === k)), 'gives something for an answer that is none');
  }
  say(t.order && !fairOrder(orderOf(t)), 'is an order that no board would take');
  say(t.order && t.pay, 'is paid twice, as work and as a delivery');
  say(t.order && t.parts.at(-1)?.is !== 'marks', 'is a delivery that arrives nowhere: its last part is a mark at the other place');
  say(t.when?.sect && !Object.hasOwn(SECT_BY_ID, t.when.sect), 'waits for a sect that is none');
  say(t.when?.sectRank !== undefined && !SECT_RANKS[t.when.sectRank], 'waits for a rank that no sect has');
  say(t.when?.craft && !(Object.hasOwn(CRAFTS, t.when.craft.is) && t.when.craft.rank >= 1 && t.when.craft.rank <= 4), 'waits for a craft or a rank that is none');
  say(t.owns && t.again, 'gives a house or a boat more than once');
  say(t.better && t.owns !== 'boat', 'makes a boat better and gives none');
  if (t.course) {
    const [p] = t.parts, { by, tiers, hand } = t.course;
    say(hand !== undefined && by !== 'marks', 'is a course by hand, and only one by marks can be that');
    say(hand !== undefined && !Object.hasOwn(HAND_LEAST, hand), 'is a course by a hand that is none');
    say(!t.again || t.parts.length !== 1 || p.is !== 'marks' || !p.inOrder || p.need !== undefined || p.within !== undefined, 'is a course, and wants `again` and one part, all its marks in order and with no other clock');
    say(p.is === 'marks' && p.marks.length < 3, 'is a course of fewer than three marks');
    say(t.order || t.gives || t.givesBy, 'is a course, and gives by its tiers and nothing else');
    say(!tiers.length || tiers.length > 7 || tiers.some((x) => !x.name), 'is a course with no tiers, or too many');
    const n = tiers.map((x) => (by === 'time' ? x.within : x.marks) ?? NaN);
    say(n.some((x, i) => !(x > 0) || (i > 0 && (by === 'time' ? x >= n[i - 1] : x <= n[i - 1]))), 'is a course whose tiers do not get harder');
    say(by === 'marks' && p.is === 'marks' && Math.max(...n) > p.marks.length, 'is a course with more to reach than it has marks');
    say(by === 'marks' && p.is === 'marks' && !Object.keys(p.spoilt ?? {}).length, 'is a course by marks that nothing ever ends');
    say(tiers.some((x) => x.gives && !fairGain(x.gives)), 'gives at a tier what no place may give');
  }
  if (t.keep && typeof t.keep !== 'string') {
    const last = t.parts.findLast((p) => p.is === 'choose');
    say(last?.is !== 'choose' || Object.keys(t.keep).sort().join() !== last.options.map((o) => o.id).sort().join(), 'a keepsake that belongs to no answer');
  }
  t.parts.forEach((p, i) => {
    say(i === 0 && p.nextDay, 'its first part waits for another day');
    // Done again it would take the gift, the day or the choice a second time.
    say(t.again && (p.is === 'give' || p.is === 'choose' || p.nextDay), 'cannot be done again');
    if (p.is === 'marks') {
      named(p.marks.map((m) => m.id), 'marks');
      say(!p.marks.length || p.marks.length > 60 || (p.need ?? 1) < 1 || (p.need ?? 0) > p.marks.length, 'marks that cannot all be reached');
      say(p.within !== undefined && (p.within <= 0 || p.marks.some((m) => m.after)), 'one clock at a time');
      say(Object.keys(p.spoilt ?? {}).some((w) => p.marks.some((m) => m.id === w)), 'a mark that spoils itself');
      say(p.marks.some((m) => (m.after ?? 0) > WALK_DAY_SEC), 'a wait longer than a day');
    } else if (p.is === 'choose') { named(p.options.map((o) => o.id), 'options'); say(p.options.length < 2 || p.options.length > 8, 'no choice, or too much of one'); }
    else if (p.is === 'solve') { named(p.turns.map((x) => x.id), 'turns'); say(p.turns.length > 10 || p.right.length < 2 || p.right.length > 60 || p.right.some((r) => !p.turns.some((x) => x.id === r)), 'cannot be solved'); }
    else if (p.is === 'guess') { named(p.among.map((x) => x.id), 'guesses'); say(p.among.some((x) => !x.tell !== !p.among[0].tell), 'gives only some of them away'); say(p.among.length < 2 || p.among.length > 10 || p.tries < 1 || p.tries >= p.among.length, 'no guess at all'); }
    else say(!p.gives.length || p.gives.length > 9, 'nothing to give');
  });
  say(all.filter((x) => x.id === t.id).length !== 1, 'a name used twice');
  return out;
}
