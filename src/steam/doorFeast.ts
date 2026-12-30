// The festivals, and what is done on their day, asked of a monk in the street. The website's Festivals panel
// (ui/FestivalsPanel.tsx), as pages, and Facing the Wall beside it (ui/pages/FacingWall.tsx). The dates are the real
// calendar's; every rite, payment and limit is the engine's (engine/systems/festivals.ts, seclusion.ts), and every press is
// that page's button.
//
// A button's id is its page and what it is about, parted by colons. A riddle's guess names the answer by its place on the
// lantern, "guess:<riddle>:<0 to 2>", so that nothing on the page tells which is right.
import { FESTIVAL_BY_ID, RACE_STROKES, RIDDLES_PER_DAY, type FestivalId } from '../data/festivals';
import { ALIGNMENT_INFO, alignmentOf } from '../data/sects';
import { WALL_KARMA_PER_DAY, WALL_TERM, wallDays } from '../data/seclusion';
import type { Modifier } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { currentRiddle, festivalNow, localDay, riddlesToday, riteBlocker, upcomingFestivals, type FestivalTime } from '../engine/systems/festivals';
import { earlyExit, facingWall, seclusionProgress, termRealSeconds, wallBlocker } from '../engine/systems/seclusion';
import { isUnlocked } from '../engine/systems/tutorial';
import { about, describeModifier, duration } from '../ui/format';
import { shuffled } from '../ui/lanternRiddles';
import { SEASON_HAND_NOTE } from '../ui/seasonHand';
import type { TownDoor } from './doors';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const list = (mods: Modifier[]): string => mods.map((m) => describeModifier(m.key, m.value)).join(', ');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** A day of the player's own calendar: "5 February". */
const dayOf = (ms: number): string => `${new Date(ms).getDate()} ${MONTHS[new Date(ms).getMonth()]}`;
/** From its first day to its last: "5 to 11 February". */
function span(t: FestivalTime): string {
  const [from, to] = [dayOf(t.start), dayOf(t.end - 1)];
  const month = to.slice(to.indexOf(' '));
  return `${from.endsWith(month) ? from.slice(0, -month.length) : from} to ${to}`;
}
function until(t: FestivalTime, now: number): string {
  const n = t.firstDay - localDay(now);
  return n === 1 ? 'tomorrow' : `in ${n} days`;
}
/** The festivals after the one on now, soonest first. */
function coming(now: number): FestivalTime[] {
  const on = festivalNow(now);
  return upcomingFestivals(now).filter((t) => t.def.id !== on?.def.id);
}
/** The website keeps its festivals with its hunts and world events, so they open with that page. */
const open = (s: GameState): boolean => isUnlocked(s, 'combat');
const whole = (t: string | undefined): number => (/^\d{1,2}$/.test(t ?? '') ? Number(t) : 0);

export function feastHome(g: Game, door: TownDoor, words = ''): Page {
  const s = g.state;
  const now = wallClock();
  const text = words ? [words] : [];
  if (!open(s)) return { title: 'The festivals', sub: door.town.name, text, notes: [`${UNLOCK_BY_KEY.combat.requirement} before you keep a festival.`], buttons: [] };
  const on = festivalNow(now);
  const next = coming(now)[0];
  const others = [...(next ? [button('year:0', 'The festivals to come')] : []), ...wallRow(s)];
  if (!on) {
    const notes = ['No festival is on today.', ...(next ? [`The next is ${named(next)}, ${until(next, now)}: ${span(next)}.`] : [])];
    return { title: 'The festivals', sub: door.town.name, text, notes, buttons: others };
  }
  const { rite, food } = on.def;
  const blessing = s.buffs.find((b) => b.id === 'festivalRite');
  return {
    title: on.def.name, sub: `On until ${dayOf(on.end - 1)}`, text: [...text, plain(on.def.description)],
    notes: [
      ...(blessing ? [`${blessing.name} is with you: ${list(blessing.modifiers)}, for ${duration(blessing.remainingSec)}.`] : []),
      `Every town kitchen serves ${food.name} while it lasts: ${list(food.buff.modifiers)}, for ${duration(food.buff.durationSec)}.`,
    ],
    buttons: [rite.kind === 'riddles' ? lanternRow(s, now) : button(rite.kind === 'race' ? 'race' : `rite:${on.def.id}`, rite.name, riteBlocker(s, now) ?? plain(rite.description), !riteBlocker(s, now)), ...others],
  };
}
/** "the Lantern Festival", but "Qingming" alone. */
const named = (t: FestivalTime): string => (/Festival$|Solstice$/.test(t.def.name) ? `the ${t.def.name}` : t.def.name);

export function feastPress(g: Game, door: TownDoor, id: string): Came {
  const s = g.state;
  const now = wallClock();
  const [verb, a = '', b = ''] = id.split(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (!open(s)) return show(feastHome(g, door));
  const on = festivalNow(now);
  // A rite names its festival: the day may have passed since the page was opened.
  if (verb === 'rite' && on?.def.id === a) {
    const toast = chronicled(g, () => g.keepFestivalRite());
    return show(feastHome(g, door), toast);
  }
  if (on?.def.rite.kind === 'riddles') {
    if (verb === 'lantern') return show(lanternPage(s, now));
    if (verb === 'guess') {
      const r = currentRiddle(s, now);
      const answer = r && r.id === a && /^[0-2]$/.test(b) ? shuffled(r)[Number(b)] : undefined;
      const toast = r && answer ? chronicled(g, () => g.guessRiddle(r.id, answer)) : '';
      return show(lanternPage(s, now), toast);
    }
  }
  if (on?.def.rite.kind === 'race' && !riteBlocker(s, now)) {
    if (verb === 'race') return show(racePage(s, on));
    if (verb === 'row') {
      const toast = chronicled(g, () => g.rowBoatRace(STEADY));
      return show(feastHome(g, door), toast);
    }
  }
  if (verb === 'year') return show(yearPage(s, now, whole(a)));
  if (verb === 'day') return show(dayPage(s, now, a, whole(b)));
  if (wallOpen(s)) {
    if (verb === 'wall') return show(wallPage(s));
    if (verb === 'seal' && !wallShut(s)) return show(sealPage(s));
    if (verb === 'face' && !wallShut(s)) {
      const toast = chronicled(g, () => g.faceWall());
      return show(wallPage(s), toast);
    }
    if (verb === 'turn' && facingWall(s)) return show(turnPage(s));
    if (verb === 'leave' && facingWall(s)) {
      const toast = chronicled(g, () => g.breakSeclusion());
      return show(wallPage(s), toast);
    }
  }
  return show(feastHome(g, door));
}

// ---- The day itself

const lanternRow = (s: GameState, now: number): Button => {
  const read = `${riddlesToday(s, now)} of ${RIDDLES_PER_DAY} read today`;
  const left = currentRiddle(s, now);
  return button('lantern', FESTIVAL_BY_ID.lantern.rite.name, left ? `${read}. Guess right and the lantern-keeper pays you` : `${read}. More are hung tomorrow`, !!left);
};

function lanternPage(s: GameState, now: number): Page {
  const r = currentRiddle(s, now);
  return {
    title: 'A riddle on a lantern', sub: `${riddlesToday(s, now)} of ${RIDDLES_PER_DAY} read today`,
    text: [r ? plain(r.text) : 'You have read every lantern on the street today. More are hung tomorrow.'], notes: r ? ['One guess at each.'] : [],
    buttons: [...(r ? shuffled(r).map((a, i) => button(`guess:${r.id}:${i}`, a)) : []), button('home', r ? 'Leave it for now' : 'Back')],
  };
}

/** Rowing without the drum, as the website offers beside its race to the beat: half the strokes in time. */
const STEADY = Math.floor(RACE_STROKES / 2);

function racePage(s: GameState, on: FestivalTime): Page {
  return {
    title: on.def.rite.name, sub: on.def.name, text: ['Four crews, one river, one drum. The purse goes by the place your boat comes in.'],
    notes: [`Rowing steadily counts as ${STEADY} of the ${RACE_STROKES} strokes in time with the drum.`, 'One race a day.', ...(s.legacy.seasonal ? [SEASON_HAND_NOTE] : [])],
    buttons: [button('row', 'Row steadily'), button('home', 'Not now')],
  };
}

// ---- The year

function yearPage(s: GameState, now: number, n: number): Page {
  const all = coming(now);
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.min(n, last);
  return {
    title: 'The festivals to come', sub: 'By your own calendar', text: [], notes: s.festivals.keepsakes.length ? [`You hold the keepsakes of ${s.festivals.keepsakes.length}.`] : [],
    buttons: [
      ...all.slice(at * LONG, (at + 1) * LONG).map((t) => button(`day:${t.def.id}:${at}`, t.def.name, `${span(t)}, ${until(t, now)}`)),
      ...(last ? [button(`year:${at === last ? 0 : at + 1}`, at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : []),
      button('home', 'Back'),
    ],
  };
}

function dayPage(s: GameState, now: number, id: string, n: number): Page {
  const t = coming(now).find((x) => x.def.id === id);
  if (!t) return yearPage(s, now, n);
  const { rite, food, keepsake } = t.def;
  return {
    title: t.def.name, sub: `${span(t)}, ${until(t, now)}`, text: [plain(t.def.description)],
    notes: [
      `It falls on ${t.def.when}.`, `${rite.name}: ${plain(rite.description)}`, `The kitchens serve ${food.name}: ${list(food.buff.modifiers)}, for ${duration(food.buff.durationSec)}.`,
      ...(s.festivals.keepsakes.includes(id as FestivalId) ? [`You hold its keepsake: ${keepsake.name}.`] : []),
    ],
    buttons: [button(`year:${n}`, 'Back')],
  };
}

// ---- Facing the Wall

/** The website shows the wall on its Sects and Seclusion pages. */
const wallOpen = (s: GameState): boolean => isUnlocked(s, 'sect') || isUnlocked(s, 'seclusion');
const karmaOf = (s: GameState): number => Math.round(s.player.karma);
const signed = (n: number): string => `${n > 0 ? '+' : ''}${n}`;
const days = (n: number): string => `${n} ${n === 1 ? 'day' : 'days'}`;
/** Why they cannot sit down before it, or null. The website offers nothing for a part of one point, which the engine would take. */
const wallShut = (s: GameState): string | null => (karmaOf(s) === 0 && !facingWall(s) ? 'Heaven keeps no count against you. There is nothing to face.' : wallBlocker(s));

function wallRow(s: GameState): Button[] {
  if (!wallOpen(s) || (karmaOf(s) === 0 && !facingWall(s))) return [];
  const p = seclusionProgress(s);
  return [button('wall', 'Face the wall', facingWall(s) ? `You sit before it now, ${p.served} of ${days(p.total)}` : `Your karma stands at ${signed(karmaOf(s))}. It can be returned to 0`)];
}

function wallPage(s: GameState): Page {
  const karma = karmaOf(s);
  const page: Page = { title: 'Facing the Wall', sub: `Karma ${signed(karma)}, ${ALIGNMENT_INFO[alignmentOf(karma)].name}`, text: [], notes: [], buttons: [] };
  const back = button('home', 'Back');
  const wall = facingWall(s) ? s.seclusion.wall : null;
  if (wall) {
    const p = seclusionProgress(s);
    return {
      ...page, text: [`You sat down with ${signed(Math.round(wall.karma))} karma. When the door opens it will be 0.`, 'Nothing else is available until the term is served, or until you turn away yourself.'],
      notes: [`${p.served} of ${days(p.total)} served. The door opens in ${duration(p.realSecLeft)}.`], buttons: [button('turn', 'Turn from the wall early'), back],
    };
  }
  const why = wallShut(s);
  if (karma === 0) return { ...page, text: why ? [why] : [], buttons: [back] };
  return {
    ...page, text: [`Sit before a bare wall and do nothing else, a day for every ${WALL_KARMA_PER_DAY} points, and your karma returns to 0.`],
    notes: [`It would take ${wallTerm(s)}.`, ...(why ? [why] : [])], buttons: [button('seal', 'Sit down before the wall', '', !why), back],
  };
}
/** How long the wall would hold them: days of the world, with the time they take. */
function wallTerm(s: GameState): string {
  const n = wallDays(s.player.karma);
  return `${days(n)} of the world (${about(termRealSeconds(s, { ...WALL_TERM, days: n }))})`;
}

function sealPage(s: GameState): Page {
  return {
    title: 'Seal the door', sub: '', text: [`Seal the door and face the wall for ${wallTerm(s)}? You cannot act until it opens.`],
    notes: ['No gathering, fighting or tempering until then.', `Turn away early and only the share you served is cleared, and ${heartCost(earlyExit(s).heartLoss)}.`],
    buttons: [button('wall', 'Not now'), button('face', 'Face the wall')],
  };
}

function turnPage(s: GameState): Page {
  const p = seclusionProgress(s);
  return {
    title: 'Turn from the wall', sub: '', text: [`Turn from the wall after ${p.served} of ${days(p.total)}? Only that share of your karma is cleared, and ${heartCost(earlyExit(s).heartLoss)}.`], notes: [],
    buttons: [button('wall', 'Stay before it'), button('leave', 'Turn away')],
  };
}
const heartCost = (loss: number): string => (loss > 0 ? `you lose ${loss} Dao Heart` : 'your Dao Heart holds');
