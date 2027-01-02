// What a new place knows of somebody, and who and what is there now (spots/types.ts). It keeps nothing of its own: whom they
// have met, what they read and what they did is the save's one store (engine/systems/known.ts), and everything else is worked
// out from that and from the day.
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import { SECRET_REALM_BY_ID } from '../../data/secretRealms';
import { SECT_BY_ID, SECT_RANKS } from '../../data/sects';
import { CRAFT_RANKS, CRAFTS, PIECE_BY_ID } from '../../data/steamCrafts';
import { BOND_NAMES, EYE_AT, SUPPLY_AT } from '../../data/steamWorks';
import { wallClock } from '../../engine/clock';
import type { GameState } from '../../engine/state';
import { haveAnyGrade } from '../../engine/systems/inventory';
import { choiceAt, hasRead, timesMet, walkDay } from '../../engine/systems/known';
import { realmSchedule } from '../../engine/systems/secretRealm';
import { spiritualSense } from '../../engine/systems/sense';
import { craftRank, hasMade } from '../../engine/systems/steamCraft';
import { calendar } from '../../engine/systems/time';
import { LAND } from '../../world3d/regions';
import { weatherAt } from '../../world3d/sky';
import { hasMount } from '../mounts';
import { eventOn, withEvents } from '../living/run';
import { SHIPPED_EVENTS } from '../living/shipped';
import { isUsed, ofSet } from '../tasks/keeps';
import { TASK_BY_ID } from '../tasks/list';
import { inHours, isDone } from '../tasks/run';
import type { Task } from '../tasks/types';
import { SHIPPED_SPOTS } from './shipped';
import type { Ask, Line, Spot, SpotPerson, SpotThing } from './types';
import { DEF } from '../works/defs';
import { boardAsk } from '../works/board/run';
import { bondStage } from '../works/bonds';
import { stopNow } from '../living/roam';

/** Every place that is in the game, with its days in it. The drafts are not (list.ts). */
export const SPOT_BY_ID = new Map(withEvents(SHIPPED_SPOTS, SHIPPED_EVENTS).map((x) => [x.id, x]));

/** How well a place knows them, in the only words they are told. */
export const STANDING = ['Stranger', 'Known face', 'Welcome', 'Trusted', 'One of us'];

/** A place's own name for something, in the save. */
export const at = (spot: Spot, what: string): string => `${spot.id}.${what}`;
/** Under this name the days are counted on which they spoke with somebody. A task of the same word keeps its own count. */
export const metId = (spot: Spot, person: string): string => at(spot, `${person}.met`);
export const landOf = (spot: Spot): string => spot.id.slice(0, spot.id.indexOf(':'));
export const personOf = (spot: Spot, id: string): SpotPerson | undefined => spot.people.find((p) => p.id === id);
export const thingOf = (spot: Spot, id: string): SpotThing | undefined => spot.things.find((x) => x.id === id);

/** The name in the save of the last choice a task asks for, or empty when it has none (tasks/run.ts, choiceName). */
export function lastChoice(t: Task): string {
  const last = t.parts.findLastIndex((p) => p.is === 'choose');
  return last < 0 ? '' : t.parts.length > 1 ? `${t.id}.${last}` : t.id;
}

function holds(s: GameState, spot: Spot, a: Ask, known: number): boolean {
  if ('met' in a) return timesMet(s, metId(spot, a.met)) >= a.days;
  if ('did' in a) { const t = TASK_BY_ID.get(a.did); return !!t && isDone(s, t); }
  if ('chose' in a) { const t = TASK_BY_ID.get(a.chose); return !!t && !!lastChoice(t) && choiceAt(s, lastChoice(t)) === a.as; }
  if ('read' in a) return hasRead(s, at(spot, a.read));
  if ('realm' in a) return s.player.realm >= a.realm;
  if ('sense' in a) return spiritualSense(s) >= a.sense;
  if ('has' in a) return haveAnyGrade(s, a.has) >= 1;
  if ('sect' in a) return s.sect.id === a.sect;
  if ('sectRank' in a) return s.sect.id !== null && s.sect.rank >= a.sectRank;
  if ('root' in a) return s.player.root.grade === a.root && (!a.as || s.player.root.elements.some((e) => e.element === a.as));
  if ('craft' in a) return craftRank(s, a.craft) >= a.rank;
  if ('made' in a) return hasMade(s, a.made);
  if ('used' in a) return isUsed(s, a.used);
  if ('set' in a) return ofSet(s, a.set) >= a.of;
  if ('event' in a) return eventOn(s, a.event);
  if ('mount' in a) return hasMount(s);
  if ('open' in a) return Object.hasOwn(SECRET_REALM_BY_ID, a.open) && realmSchedule(SECRET_REALM_BY_ID[a.open], wallClock()).open;
  if ('owns' in a) return a.owns === 'house' ? s.kept.house : s.kept.boat.own;
  const w = s.kept.world, own = <T>(all: Record<string, T>, id: string): T | undefined => (Object.hasOwn(all, id) ? all[id] : undefined);
  if ('bond' in a) return bondStage(s, spot, a.bond) >= a.of;
  if ('knows' in a) return w.topics.includes(a.knows);
  if ('course' in a) return (own(w.courses, a.course)?.tier ?? 0) >= a.tier;
  if ('rung' in a) return (own(w.rungs, a.rung)?.rung ?? 0) >= a.of;
  if ('depth' in a) return (own(w.grounds, a.depth)?.depth ?? 0) >= a.of;
  if ('eye' in a) return EYE_AT.filter((n) => (own(w.eyes, a.eye)?.right ?? 0) >= n).length >= a.of;
  if ('board' in a) return boardAsk(s, a.board, a.of, a.who);
  if ('lent' in a) return w.loans.some((x) => x.thing === a.lent);
  if ('studied' in a) return w.shelf.studied.includes(a.studied);
  if ('won' in a) return (own(w.contests, a.won)?.won ?? 0) > 0;
  if ('supplied' in a) return SUPPLY_AT.filter((n) => (own(w.supply, a.supplied)?.times ?? 0) >= n).length >= a.of;
  if ('season' in a) return calendar(s).season === a.season;
  if ('stop' in a) return stopNow(s, a.stop) === a.at;
  return known >= a.standing;
}
/** The steps are climbed in order: each asks for its own things, and all before it. */
export function standing(s: GameState, spot: Spot): number {
  const steps = spot.standing ?? [];
  const i = steps.findIndex((asks, n) => !asks.every((a) => holds(s, spot, a, n)));
  return i < 0 ? steps.length : i;
}
export const has = (s: GameState, spot: Spot, a: Ask): boolean => holds(s, spot, a, 'standing' in a ? standing(s, spot) : 0);
export const all = (s: GameState, spot: Spot, asks: Ask[] | undefined): boolean => (asks ?? []).every((a) => has(s, spot, a));

/** Whether it is one of these hours. An hour the client does not give is none. */
const hourIn = (hour: number, h: Line['hours']): boolean => !h || (!Number.isNaN(hour) && inHours(hour, h));
/** The kind of weather over a land at an hour of today, as the walk shows it. */
export const skyNow = (s: GameState, land: string, hour: number): string => (Number.isNaN(hour) ? '' : weatherAt(land, walkDay(s), hour, calendar(s).season, LAND[land]?.seed ?? 1).kind);

/** What is said now: the last line that fits, and the stranger's when none does. */
export function lineOf(s: GameState, spot: Spot, lines: Line[], hour: number): string {
  const fits = (l: Line) => all(s, spot, l.when) && hourIn(hour, l.hours) && (!l.sky || l.sky.includes(skyNow(s, landOf(spot), hour)));
  return (lines.findLast(fits) ?? lines[0])?.says ?? '';
}
/** What is read or seen now. */
export const textOf = (s: GameState, spot: Spot, x: SpotThing): string[] => (x.text.findLast((t) => all(s, spot, t.when)) ?? x.text[0])?.says ?? [];
export const shown = (s: GameState, spot: Spot, x: SpotThing): boolean => all(s, spot, x.hidden?.until);

// ---- Who is there

/** Whose day it is that somebody comes on: their own, or that of whoever they come with. */
function leader(spot: Spot, p: SpotPerson): SpotPerson {
  const seen: SpotPerson[] = [];
  let q = p;
  while (q.comes?.with && !seen.includes(q)) {
    seen.push(q);
    q = personOf(spot, q.comes.with) ?? q;
  }
  // Two who each say that they come with the other: the first of them by name.
  return seen.includes(q) ? seen.slice(seen.indexOf(q)).sort((a, b) => a.id.localeCompare(b.id))[0] : q;
}
/** One day in so many, and never two of those rounds without it: another day of each round, by who it is. Nothing is saved. */
export function comesOn(spot: Spot, p: SpotPerson, day: number): boolean {
  if (!p.comes) return true;
  const who = leader(spot, p);
  const every = who.comes?.oneIn ?? 1;
  if (every < 2) return true;
  let h = 2166136261;
  for (const c of `${spot.id}.${who.id}:${Math.floor(day / every)}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return day % every === (h >>> 0) % every;
}
/** Whether somebody is to be found there now. When the client gives no hour, only the day is asked. */
export const isHere = (s: GameState, spot: Spot, p: SpotPerson, hour: number): boolean => all(s, spot, p.seen) && comesOn(spot, p, walkDay(s)) && (Number.isNaN(hour) || hourIn(hour, p.hours));

// ---- What is still asked of them, as somebody would say it

const inside = (name: string): string => name.replace(/^(The|An|A) /, (x) => x.toLowerCase());
/** Empty for what would give something away: an answer they have not given, a thing they have not found. */
export function askWords(s: GameState, spot: Spot, a: Ask): string {
  if ('met' in a) { const who = inside(personOf(spot, a.met)?.name ?? ''); return who && (a.days === 1 ? `speak with ${who}` : `speak with ${who} on ${a.days} days`); }
  if ('did' in a) return TASK_BY_ID.get(a.did)?.title.replace(/^./, (c) => c.toLowerCase()) ?? '';
  if ('read' in a) { const x = thingOf(spot, a.read); return x && shown(s, spot, x) ? `look at ${inside(x.name)}` : ''; }
  if ('realm' in a) return `reach ${realmTitle(a.realm)}`;
  if ('sense' in a) return 'come back with a keener spiritual sense';
  if ('has' in a) return `have ${ITEMS[a.has]?.name ?? ''} with you`;
  if ('sect' in a) return SECT_BY_ID[a.sect] ? `be of the ${SECT_BY_ID[a.sect].name}` : '';
  if ('sectRank' in a) return `stand as high as ${SECT_RANKS[a.sectRank]?.name ?? ''} in your sect`;
  if ('root' in a) return ''; // nobody can do anything about it
  if ('craft' in a) return `be ${CRAFT_RANKS[a.rank]} in ${CRAFTS[a.craft].name.toLowerCase()}`;
  if ('made' in a) return PIECE_BY_ID[a.made] ? `make or do this: ${inside(PIECE_BY_ID[a.made].name)}` : '';
  if ('bond' in a) { const who = inside(personOf(spot, a.bond)?.name ?? DEF.beasts.get(a.bond)?.name ?? ''); return who && `be ${/^[AF]/.test(BOND_NAMES[a.of]) ? (a.of === 5 ? 'family' : `${a.of === 1 ? 'an' : 'a'} ${BOND_NAMES[a.of].toLowerCase()}`) : `a ${BOND_NAMES[a.of].toLowerCase()}`} to ${who}`; }
  if ('course' in a) { const t = TASK_BY_ID.get(a.course); return t?.course ? `reach ${t.course.tiers[a.tier - 1]?.name ?? ''} in ${inside(t.title)}` : ''; }
  if ('rung' in a) return DEF.ladders.get(a.rung) ? `beat ${a.of} of ${inside(DEF.ladders.get(a.rung)!.name)}` : '';
  if ('eye' in a) return DEF.eyes.get(a.eye) ? `have the eye for ${inside(DEF.eyes.get(a.eye)!.name)}` : '';
  if ('board' in a) { const d = DEF.boards.get(a.board), p = d?.players.find((x) => x.id === a.who); return p ? `beat ${inside(p.name)} at chess` : d ? `beat ${a.of} of those who play chess here` : ''; }
  if ('studied' in a) return DEF.writings.get(a.studied) ? `study ${DEF.writings.get(a.studied)!.title}` : '';
  if ('won' in a) return DEF.contests.get(a.won) ? `win ${inside(DEF.contests.get(a.won)!.name)}` : '';
  if ('season' in a) return `come in ${a.season}`;
  if ('mount' in a) return 'have a beast that carries you';
  if ('open' in a) return Object.hasOwn(SECRET_REALM_BY_ID, a.open) ? `come while ${inside(SECRET_REALM_BY_ID[a.open].name)} is open` : '';
  return '';
}
/** What the next step of being known here still asks, or nothing at the last of them. */
export function nextStep(s: GameState, spot: Spot): string {
  const n = standing(s, spot);
  const left = (spot.standing?.[n] ?? []).filter((a) => !has(s, spot, a)).map((a) => askWords(s, spot, a)).filter(Boolean);
  return left.length ? `To be ${['a known face', 'welcome', 'trusted', 'one of them'][n]} here: ${left.join(', ')}.` : '';
}
