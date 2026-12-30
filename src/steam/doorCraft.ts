// What is worked, left and kept at the places of the Steam world, as pages (spots/types.ts, Work): a craft at its bench, what is
// left to ripen, a day's digging, the spring, the blessing, the small house and their own boat. And what goes with them wherever
// they are: the crafts they know, what waits for them, the cup, the cord and the antidote. Every rule, price and refusal is the
// engine's (docs/world-plan/night/ENGINE.md); nothing is decided here.
//
// A button's id is what it does and what it is about, parted by colons: "make:clay.cups", "put:plum:1". The one who keeps it
// puts its own name before it (doorSpot.ts, "work:<number>>").
import { ITEMS } from '../data/items';
import { compareItems, itemName } from '../data/itemNames';
import {
  BLESSINGS, BLUE_BOWLS, CRAFT_RANKS, CRAFTS, FIRING_MOST, HONEYS, isDeed, JAR_USES, PIECE_BY_ID, PIECES, PIECES_A_RANK, POT_GIVES, type CraftId, type HoneyId, type LeftKind, type Piece,
} from '../data/steamCrafts';
import { CUP, RAWS, WINES, type WineId } from '../data/steamGoods';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { activeBlessing, blessWhy, cordWhy } from '../engine/systems/blessing';
import { itemCount } from '../engine/systems/inventory';
import type { BoatChange } from '../engine/systems/kept';
import { leaveWhy, leftAt, leftViews, type LeftView } from '../engine/systems/leftThere';
import { craftRank, hasMade, knowsRecipe, pieceWhy, piecesMade, rawTool, rawWhy } from '../engine/systems/steamCraft';
import { bedWhy, chestWhy, cupWhy, fitWhy, inChest, type BedAt } from '../engine/systems/steamHome';
import { about, fmtInt } from '../ui/format';
import { itemGroup } from '../ui/itemGroups';
import { tells } from './doorAuction';
import { button, came, chronicled, type Button, type Came, type Page } from './page';
import { all, at, SPOT_BY_ID } from './spots/run';
import type { Spot, SpotPerson, SpotThing, Work } from './spots/types';
import { isMore, moreButton, morePress, type Ctx } from './works/registry';
import { collectionHolds, collectionPage, collectionPress } from './works/library';

/** Rows of a list on one page: the ways on and back stand under them, and eight fit in all. */
const ROWS = 5;
const COUNT = ['no', 'one', 'two', 'three'];
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const lower = (t: string): string => t.charAt(0).toLowerCase() + t.slice(1);
const and = (all: string[]): string => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`);
const held = (s: GameState, id: string): number => Math.floor(itemCount(s, id));
/** What it takes, with what they hold of each. */
const needs = (s: GameState, uses: [string, number][]): string => (uses.length ? `It takes ${and(uses.map(([id, n]) => `${n} ${itemName(id)} (you have ${fmtInt(held(s, id))})`))}.` : '');
const lead = button('home', 'Back');

/** The part of a long list on this page, and the way to the next. */
export function part<T>(all: T[], n: number, id: (page: number) => string): { shown: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / ROWS) - 1);
  const page = Math.min(Math.max(0, Math.floor(n) || 0), last);
  return { shown: all.slice(page * ROWS, (page + 1) * ROWS), more: last ? [button(id(page === last ? 0 : page + 1), page === last ? 'Back to the first' : `More (${page + 1} of ${last + 1})`)] : [] };
}

// ---- One button each, of whoever or whatever has it

const LEAVE: Record<LeftKind, string> = { hive: 'See to the hive', kiln: 'See to the kiln', jar: 'See to the jar', pot: 'See to the crab pot' };
const RAW: Record<string, string> = { blueClay: 'Dig clay', thinCane: 'Cut thin cane', lakeReed: 'Cut reeds', mountainPlum: 'Pick plums', pineResin: 'Gather resin', spiritClay: 'Dig where it hums',
  mothSilk: 'Gather shed silk', cloudThread: 'Catch cloud thread', glassSand: 'Sift sand', shelfStone: 'Break loose stone', teaLeaf: 'Pick tea', whaleBone: 'Gather bone', bellTin: 'Pan for tin' };
/** Whether a raw thing is one that is known here, for whoever checks the places. */
export const rawKnown = (raw: string): boolean => Object.hasOwn(RAWS, raw) && Object.hasOwn(RAW, raw);
const spotOf = (spot: Spot, w: Extract<Work, { is: 'leave' }>): string => at(spot, w.as);

/** What shows of it now, with its number in the whole list: that is its name in a button, and does not move. */
export const worksShown = (g: Game, spot: Spot, w: SpotPerson | SpotThing, c: Ctx, s = g.state): { work: Work; i: number }[] =>
  (w.works ?? []).map((work, i) => ({ work, i })).filter(({ work }) => all(s, spot, work.when) && !(isMore(work) && moreButton(g, c, work).hide)
    && (work.is !== 'water' || held(s, CUP.empty) + held(s, CUP.full) > 0) && (work.is !== 'house' || s.kept.house));

export function workButton(g: Game, spot: Spot, w: Work, i: number, c: Ctx): Button {
  const s = g.state;
  if (isMore(w)) { const b = moreButton(g, c, w); return button(`work:${i}`, w.label ?? b.label, b.why ?? b.under ?? '', !b.why); }
  const row = (label: string, under = '', why: string | null = null): Button => button(`work:${i}`, w.label ?? label, why ?? under, !why);
  if (w.is === 'craft') { const r = craftRank(s, w.craft); return row(`${r || !w.teaches ? 'Work at' : 'Learn'} ${lower(CRAFTS[w.craft].name)}`, r ? `You are ${CRAFT_RANKS[r]}` : w.teaches ? '' : rankNote(s, w.craft)); } // only a teacher teaches
  if (w.is === 'leave') { const v = leftAt(s, spotOf(spot, w)); return row(LEAVE[w.kind], v ? waits(v) : 'Nothing of yours is here'); }
  if (w.is === 'raw') { const tool = rawTool(s, w.raw); return row(RAW[w.raw] ?? 'Gather', tool ? `One more with your ${itemName(tool)}` : '', rawWhy(s, w.raw)); }
  if (w.is === 'water') return row('Fill your cup', '', cupWhy(s, 'fill'));
  if (w.is === 'blessing') return row('Ask for a blessing', BLESSINGS.fishing.line, blessWhy(s, spot.id));
  if (w.is === 'house') return row('Go into your house');
  return row('Your boat', s.kept.boat.own ? '' : 'You have no boat here');
}

/** A press on it. No page in the answer: the one who keeps it shows theirs again. */
export function workPress(g: Game, spot: Spot, w: Work, inner: string | null, c: Ctx): Came {
  const s = g.state;
  if (isMore(w)) { const { why } = moreButton(g, c, w); return why ? came({ toast: why }) : morePress(g, c, w, inner); }
  if (w.is === 'craft') return craftPress(g, w, inner);
  if (w.is === 'leave') return leavePress(g, spotOf(spot, w), w, inner);
  if (w.is === 'raw') return came({ toast: rawWhy(s, w.raw) ?? chronicled(g, () => g.gatherRaw(w.raw)) });
  if (w.is === 'water') { const why = cupWhy(s, 'fill'); g.fillCup(); return came({ toast: why ?? 'The cup is full. Walk carefully.' }); }
  if (w.is === 'blessing') return came({ toast: blessWhy(s, spot.id) ?? chronicled(g, () => g.blessAt(spot.id, 'fishing')) });
  if (w.is === 'house') return housePress(g, inner);
  return boatPress(g, inner);
}

// ---- A craft at its bench

type CraftWork = Extract<Work, { is: 'craft' }>;
const makesIt = (p: Piece): boolean => !p.from && !isDeed(p);
/** How far it is to the next rank, in words. */
export function rankNote(s: GameState, craft: CraftId): string {
  const r = craftRank(s, craft);
  if (!r) return 'Nobody has shown you how yet.';
  if (r === 4) return 'There is no higher rank in it.';
  const left = PIECES_A_RANK - (piecesMade(s, craft).length % PIECES_A_RANK);
  return `${capital(COUNT[left])} more ${left === 1 ? 'piece' : 'pieces'} that you have never made, and you are ${CRAFT_RANKS[r + 1]}.`;
}
/** Of what they may do by now, what is not made in the hand and still to come. */
function elsewhere(s: GameState, craft: CraftId): string[] {
  const r = craftRank(s, craft);
  const left = PIECES.filter((p) => p.craft === craft && p.rank <= r && !makesIt(p) && !hasMade(s, p.id));
  const by = (f: (p: Piece) => boolean, words: string): string[] => { const names = left.filter(f).map((p) => lower(p.name)); return names.length ? [`${words} ${and(names)}.`] : []; };
  return [...by((p) => !!p.from, 'Not made in the hand, and new to you:'), ...by((p) => isDeed(p), 'Done and not made, and new to you:')];
}
const onBench = (s: GameState, w: CraftWork): Piece[] =>
  PIECES.filter((p) => p.craft === w.craft && makesIt(p) && p.rank <= craftRank(s, w.craft) && (!w.pieces || w.pieces.includes(p.id)));

function craftPress(g: Game, w: CraftWork, inner: string | null): Came {
  const s = g.state;
  const [verb = '', x = ''] = (inner ?? 'home').split(':');
  if (verb === 'learn' && w.teaches) { const toast = chronicled(g, () => g.beginCraft(w.craft)); return came({ toast, page: craftPage(s, w, 0) }); }
  const p = onBench(s, w).find((q) => q.id === x);
  if (p && verb === 'piece') return came({ page: piecePage(s, p) });
  if (p && verb === 'make') return made(g, p);
  return came({ page: craftPage(s, w, verb === 'more' ? Number(x) : 0) });
}
function made(g: Game, p: Piece): Came {
  const toast = pieceWhy(g.state, p.id) ?? g.makePiece(p.id).join('\n');
  return came({ toast, page: piecePage(g.state, p) });
}

function craftPage(s: GameState, w: CraftWork, n: number): Page {
  const r = craftRank(s, w.craft);
  const { shown, more } = part(onBench(s, w), n, (p) => `more:${p}`);
  return {
    title: CRAFTS[w.craft].name, sub: r ? CRAFT_RANKS[r] : '', text: [w.says ?? CRAFTS[w.craft].says ?? ''].filter(Boolean), notes: [rankNote(s, w.craft), ...(r ? elsewhere(s, w.craft) : [])],
    buttons: r ? [...shown.map((p) => button(`piece:${p.id}`, p.name, pieceWhy(s, p.id) ?? (hasMade(s, p.id) ? '' : 'New to you'))), ...more] : w.teaches ? [button('learn', 'Ask to be shown')] : [],
  };
}
function piecePage(s: GameState, p: Piece): Page {
  const why = pieceWhy(s, p.id);
  const [id, n] = p.makes!;
  return {
    title: p.name, sub: p.craft ? CRAFTS[p.craft].name : '', text: tells(id), notes: [needs(s, p.uses ?? []), `It makes ${n} ${itemName(id)}. You have ${fmtInt(held(s, id))}.`].filter(Boolean),
    buttons: [button(`make:${p.id}`, 'Make it', why ?? '', !why), lead],
  };
}

// ---- Left there to ripen

type LeaveWork = Extract<Work, { is: 'leave' }>;
const until = (sec: number): string => (sec < 60 ? 'in under a minute' : `in ${about(sec)}`);
/** How something of theirs stands, in one line. */
function waits(v: LeftView): string {
  if (v.kind === 'jar') return v.ready ? `${v.name}, ${v.stage.toLowerCase()} old` : `${v.name}, still working. It can be opened ${until(v.nextSec)}`;
  return v.ready ? `${v.name}: ready` : `${v.name}: ready ${until(v.nextSec)}`;
}
/** Everything that could be left in such a thing, as the place allows it. */
export function choices(s: GameState, w: { kind: LeftKind; what?: string[] }): { what: string; name: string }[] {
  const all: Record<LeftKind, () => { what: string; name: string }[]> = {
    hive: () => (Object.keys(HONEYS) as HoneyId[]).map((h) => ({ what: h, name: `Set it by ${HONEYS[h].by}` })),
    jar: () => (Object.keys(WINES) as WineId[]).map((x) => ({ what: x, name: WINES[x].name })),
    // A kiln of which nothing else is said is a potter's. A glass house or a foundry names what goes into its own.
    kiln: () => PIECES.filter((p) => p.from === 'kiln' && p.craft && (w.what || p.craft === 'clay') && p.rank <= Math.max(1, craftRank(s, p.craft))).map((p) => ({ what: p.id, name: p.name })),
    pot: () => [{ what: 'lake', name: 'Let it down' }],
  };
  return all[w.kind]().filter((x) => !w.what || w.what.includes(x.what));
}
const TITLES: Record<LeftKind, string> = { hive: 'A hive', kiln: 'The kiln', jar: 'A jar in the cellar', pot: 'A crab pot' };
const EMPTY: Record<LeftKind, string> = {
  hive: 'A hive can stand here. It fills by itself, and waits when it is full.', kiln: 'It is cold and empty. What goes in comes out by itself, and nobody has to watch the fire.',
  jar: 'There is a place for a jar here. Wine gets older whether you are here or not, and never goes off.', pot: 'A pot can be let down here. It fills by itself, and waits when it is full.',
};
/** The state of it in one word: what was ready when the page was drawn. */
const stateOf = (v: LeftView): string => (v.stage || 'full').replace(/ /g, '');

function leavePress(g: Game, spot: string, w: LeaveWork, inner: string | null): Came {
  const s = g.state;
  const [verb = '', what = '', how = ''] = (inner ?? 'home').split(':');
  const may = choices(s, w).some((x) => x.what === what);
  const v = leftAt(s, spot);
  const home = (toast = ''): Came => came({ toast, page: leftPage(s, spot, w, verb === 'more' ? Number(what) : 0) });
  // The age is in the press: whoever left the page open meanwhile is not poured a wine they did not see.
  if (verb === 'take' && v?.ready && what === stateOf(v)) { const got = g.takeLeft(spot).join('\n'); return home(got); }
  if (verb === 'move' && may && v?.kind === 'hive' && !v.ready) { const moved = g.moveHive(spot, what as HoneyId); return home(moved ? 'You carry it over in the evening, when they are all at home. It begins again from here.' : ''); }
  if (v || !may) return home();
  if (verb === 'pick') return came({ page: pickPage(s, spot, w, what) });
  if (verb === 'put') {
    const opts = how === 'spirit' ? { spiritJar: true } : { n: Number(how) || 1 };
    const why = leaveWhy(s, w.kind, spot, what, opts);
    if (why) return came({ toast: why, page: w.kind === 'jar' || w.kind === 'kiln' ? pickPage(s, spot, w, what) : leftPage(s, spot, w, 0) });
    g.leaveThere(w.kind, spot, what, opts);
    const now = leftAt(s, spot);
    return home(now ? `It is left to itself now. Come back ${until(now.nextSec)}, or whenever you like.` : '');
  }
  return home();
}

function leftPage(s: GameState, spot: string, w: LeaveWork, n: number): Page {
  const v = leftAt(s, spot);
  const base = { title: TITLES[w.kind], sub: '' };
  if (v) {
    const older = v.kind === 'jar' && v.ready && v.nextSec ? [`It is a new age older ${until(v.nextSec)}.`] : [];
    const gives = v.gives.map(([id, qty]) => `${qty} ${itemName(id)}`);
    return {
      ...base, text: [`${waits(v)}.`], notes: [...(gives.length ? [`In it: ${and(gives)}.`] : []), ...older],
      buttons: [
        ...(v.ready ? [button(`take:${stateOf(v)}`, v.kind === 'jar' ? 'Open the jar' : 'Take it out', v.kind === 'jar' && v.nextSec ? 'Or leave it to get older' : '')] : []),
        ...(v.kind === 'hive' && !v.ready ? choices(s, w).filter((x) => x.what !== v.what).map((x) => button(`move:${x.what}`, x.name, 'It begins again from there')) : []),
      ],
    };
  }
  const { shown, more } = part(choices(s, w), n, (p) => `more:${p}`);
  return {
    ...base, text: [EMPTY[w.kind]], notes: w.kind === 'pot' ? [needs(s, [['crab_pot', 1]]), `It brings up ${POT_GIVES[1]} ${itemName(POT_GIVES[0])}.`] : [],
    buttons: [...shown.map((x) => {
      const why = leaveWhy(s, w.kind, spot, x.what);
      return w.kind === 'jar' || w.kind === 'kiln' ? button(`pick:${x.what}`, x.name, why ?? '') : button(`put:${x.what}:1`, x.name, why ?? '', !why);
    }), ...more],
  };
}
/** What goes in a jar or the kiln, before it does. */
function pickPage(s: GameState, spot: string, w: LeaveWork, what: string): Page {
  const row = (how: string, label: string, opts: { n?: number; spiritJar?: boolean }): Button => { const why = leaveWhy(s, w.kind, spot, what, opts); return button(`put:${what}:${how}`, label, why ?? '', !why); };
  if (w.kind === 'jar') {
    const uses = [...(PIECE_BY_ID[`brewing.${what}`].uses ?? []), ...JAR_USES];
    return {
      title: WINES[what as WineId].name, sub: 'In the cellar', text: [WINES[what as WineId].line], notes: [needs(s, [...uses, ['wine_jar', 1]]), 'It can be opened after a season, a year, three years, ten or thirty, by the world’s own seasons.'],
      buttons: [row('1', 'Seal it and leave it', {}), ...(held(s, 'spirit_clay_jar') ? [row('spirit', 'Use a jar of humming clay', { spiritJar: true })] : []), lead],
    };
  }
  const p = PIECE_BY_ID[what];
  const [id, qty] = p.makes!;
  return {
    title: p.name, sub: 'In the kiln', text: tells(id), notes: [needs(s, p.uses ?? []), `Each comes out as ${qty} ${itemName(id)}. One firing takes ${COUNT[FIRING_MOST]} at the most.`],
    buttons: [...Array.from({ length: FIRING_MOST }, (_, i) => row(String(i + 1), i ? `Fire ${COUNT[i + 1]} of them` : 'Fire one', { n: i + 1 })), lead],
  };
}

// ---- A bed, a table, a chest

/** Sleep until the morning. Null when they cannot. */
export function slept(g: Game, where: BedAt): Came | null {
  if (bedWhy(g.state, where)) return null;
  const up: { hour: number | null } = { hour: null };
  const toast = chronicled(g, () => { up.hour = g.sleepAt(where)?.hour ?? null; });
  return up.hour === null ? null : came({ toast: toast || 'You slept well, and it is morning.', wakes: up.hour });
}

const foods = (s: GameState): string[] => Object.keys(s.bank).filter((id) => ITEMS[id]?.food && held(s, id) > 0).sort(compareItems);
/** Their own table is worth a page of its own once they have a blue bowl to eat from. */
export const tableWanted = (s: GameState): boolean => BLUE_BOWLS.some((id) => held(s, id) > 0);
export const chestOwned = (s: GameState): boolean => held(s, 'furn_camphorChest') > 0;
function tablePage(s: GameState, n: number): Page {
  const { shown, more } = part(foods(s), n, (p) => `table:${p}`);
  return {
    title: 'Your own table', sub: '', text: shown.length ? [] : ['There is nothing in your ring that could be put on it.'], notes: tableWanted(s) ? ['Out of your blue bowl a meal is felt a little longer.'] : [],
    buttons: [...shown.map((id) => button(`eat:${id}`, `${itemName(id)} (${fmtInt(held(s, id))})`)), ...more, lead],
  };
}
function chestPage(s: GameState, n: number): Page {
  const { shown, more } = part(inChest(s).sort(compareItems), n, (p) => `chest:${p}`);
  return {
    title: 'The camphor chest', sub: '', text: [shown.length ? 'What lies in it cannot be sold or thrown out by mistake.' : 'It is empty, and smells of a cold morning.'], notes: ['You can still use what lies in it.'],
    buttons: [button('kinds', 'Put something in'), ...shown.map((id) => button(`lift:${id}`, `Take out ${itemName(id)}`)), ...more, lead],
  };
}
const outside = (s: GameState): string[] => Object.keys(s.bank).filter((id) => Object.hasOwn(ITEMS, id) && held(s, id) > 0 && !s.locked.includes(id));
function kindsPage(s: GameState, page: number): Page {
  const n = new Map<string, number>();
  for (const id of outside(s)) n.set(itemGroup(id), (n.get(itemGroup(id)) ?? 0) + 1);
  const { shown, more } = part([...n], page, (p) => `kinds:${p}`);
  return { title: 'What goes into the chest?', sub: '', text: [], notes: [], buttons: [...shown.map(([k, count]) => button(`shelf:0:${k}`, `${k} (${count})`)), ...more, button('chest:0', 'Back to the chest')] };
}
function kindPage(s: GameState, n: number, kind: string): Page {
  const { shown, more } = part(outside(s).filter((id) => itemGroup(id) === kind).sort(compareItems), n, (p) => `shelf:${p}:${kind}`);
  return { title: kind, sub: 'Into the chest', text: shown.length ? [] : ['There is nothing of this kind left outside it.'], notes: [], buttons: [...shown.map((id) => button(`lay:${id}`, itemName(id))), ...more, button('chest:0', 'Back to the chest')] };
}
/** A press on the table's or the chest's pages, or null when it is none of theirs. */
export function keepPress(g: Game, id: string): Came | null {
  const s = g.state;
  const [verb, ...rest] = id.split(':');
  const what = rest.join(':');
  if (verb === 'table') return came({ page: tablePage(s, Number(rest[0])) });
  if (verb === 'eat') {
    const toast = foods(s).includes(what) ? chronicled(g, () => g.eatAtHome(what)) || 'You have eaten.' : '';
    return came({ toast, page: tablePage(s, 0) });
  }
  if (!['chest', 'kinds', 'shelf', 'lay', 'lift'].includes(verb)) return null;
  if (!chestOwned(s)) return null;
  if (verb === 'kinds') return came({ page: kindsPage(s, Number(rest[0])) });
  if (verb === 'shelf') return came({ page: kindPage(s, Number(rest[0]), rest.slice(1).join(':')) });
  if (verb === 'lay' && outside(s).includes(what)) {
    const why = chestWhy(s, what);
    const toast = why ?? (g.putInChest(what) ? `${itemName(what)}: laid in the chest.` : '');
    return came({ toast, page: kindPage(s, 0, itemGroup(what)) });
  }
  if (verb === 'lift' && Object.hasOwn(ITEMS, what)) { const out = g.takeFromChest(what); return came({ toast: out ? `${itemName(what)}: taken out of the chest.` : '', page: chestPage(s, 0) }); }
  return came({ page: chestPage(s, Number(rest[0])) });
}

function housePress(g: Game, inner: string | null): Came {
  const s = g.state;
  if (inner === 'sleep') { const c = slept(g, 'house'); if (c) return c; }
  const c = inner && keepPress(g, inner);
  if (c) return c;
  const why = bedWhy(s, 'house');
  return came({ page: {
    title: 'Your small house', sub: '', text: ['One room of bamboo, and a door that says something each time it is opened. It is yours.'], notes: [],
    buttons: [button('sleep', 'Sleep until the morning', why ?? '', !why), button('table:0', 'Eat at your own table'), ...(chestOwned(s) ? [button('chest:0', 'Open the camphor chest')] : [])],
  } });
}

// ---- Their own boat, at its own post and at any landing (folk.ts, "own"): the crossing itself is the client's page

const CHANGES: Record<BoatChange, { name: string; does: string }> = {
  sail: { name: 'a small sail', does: 'She has a small sail, and is quicker for it.' }, tank: { name: 'a fish tank', does: 'She has a tank: a catch stays alive in it as far as your pond.' }, lantern: { name: 'a bow lantern', does: 'She has a lantern at the bow: at night you see what is on the water.' },
};
export function boatPress(g: Game, inner: string | null): Came {
  const s = g.state;
  const [verb = '', what = ''] = (inner ?? 'home').split(':');
  let toast = '';
  if (verb === 'fit' && Object.hasOwn(CHANGES, what)) {
    const why = fitWhy(s, what as BoatChange);
    toast = why ?? (g.fitBoat(what as BoatChange) ? CHANGES[what as BoatChange].does : '');
  }
  const { boat } = s.kept;
  if (!boat.own) return came({ toast, page: { title: 'A mooring post', sub: '', text: ['There is no boat of yours here. Somebody who builds them would have to be asked, and helped.'], notes: [], buttons: [] } });
  const kinds = Object.keys(CHANGES) as BoatChange[];
  return came({ toast, page: {
    title: 'Your boat', sub: '', text: ['She lies wherever a boat can, and takes you from any landing to any other of the same land, for nothing.'], notes: kinds.filter((k) => boat[k]).map((k) => CHANGES[k].does),
    buttons: kinds.filter((k) => !boat[k]).map((k) => { const why = fitWhy(s, k); return button(`fit:${k}`, `Fit ${CHANGES[k].name}`, why ?? '', !why); }),
  } });
}

// ---- Wherever they are: "self", "hands" (doors.ts, OWN)

const known = (s: GameState): CraftId[] => (Object.keys(CRAFTS) as CraftId[]).filter((c) => craftRank(s, c) > 0);
const remedies = (s: GameState): Piece[] => PIECES.filter((p) => p.taught && makesIt(p) && knowsRecipe(s, p.id));
/** Whether there is anything on that page yet. */
export const handsHold = (s: GameState): boolean => known(s).length + remedies(s).length + s.kept.left.length + held(s, CUP.full) + held(s, 'blessing_cord') > 0 || collectionHolds(s);
/** Where something of theirs was left, by the name of whatever it stands in. */
function whereOf(v: LeftView): string {
  const cut = v.at.lastIndexOf('.');
  const spot = SPOT_BY_ID.get(v.at.slice(0, cut));
  return [...(spot?.people ?? []), ...(spot?.things ?? [])].find((w) => w.works?.some((x) => x.is === 'leave' && x.as === v.at.slice(cut + 1)))?.name ?? '';
}

export function handsHome(g: Game): Page {
  const s = g.state;
  const drink = cupWhy(s, 'drink'), cord = cordWhy(s), left = leftViews(s), blessed = activeBlessing(s);
  return {
    title: 'What your hands know', sub: '', text: handsHold(s) ? [] : ['Nobody has shown you a craft yet, and nothing of yours is ripening anywhere.'],
    notes: blessed ? [`${BLESSINGS[blessed].name}. ${BLESSINGS[blessed].line}`] : [],
    buttons: [
      ...(known(s).length ? [button('crafts', 'Your crafts', known(s).length > 3 ? `${known(s).length} of them` : and(known(s).map((c) => CRAFTS[c].name)))] : []),
      ...(left.length ? [button('left:0', 'What waits for you', `${left.filter((v) => v.ready).length} of ${left.length} ready`)] : []),
      ...remedies(s).map((p) => button(`piece:${p.id}`, p.name, pieceWhy(s, p.id) ?? '')),
      ...(collectionHolds(s) ? [button('books', 'Your own books', 'Copied and borrowed')] : []),
      ...(held(s, CUP.full) ? [button('drink', 'Drink from your cup', drink ?? 'It gives a little of your health back', !drink)] : []),
      ...(held(s, 'blessing_cord') ? [button('cord', 'Tie on the blessing cord', cord ?? BLESSINGS.cord.line, !cord)] : []),
    ],
  };
}
export function handsPress(g: Game, id: string): Came {
  const s = g.state;
  if (id === 'books' || id.startsWith('books>')) {
    const c = id === 'books' ? came({ page: collectionPage(g) }) : collectionPress(g, id.slice(6));
    return { ...c, page: c.page && { ...c.page, buttons: [...c.page.buttons.map((b) => ({ ...b, id: `books>${b.id}` })), lead] } };
  }
  const [verb, x = ''] = id.split(':');
  const home = (toast = ''): Came => came({ toast, page: handsHome(g) });
  if (verb === 'crafts') {
    const { shown, more } = part(known(s), Number(x), (p) => `crafts:${p}`);
    return came({ page: { title: 'Your crafts', sub: '', text: shown.slice(0, 4).map((c) => `${CRAFTS[c].name}: ${CRAFT_RANKS[craftRank(s, c)]}.`), notes: ['They are worked at the benches of those who teach them.'], buttons: [...shown.map((c) => button(`craft:${c}`, CRAFTS[c].name, CRAFT_RANKS[craftRank(s, c)])), ...more, lead] } });
  }
  if (verb === 'craft' && known(s).includes(x as CraftId)) {
    const c = x as CraftId;
    const done = piecesMade(s, c).map((p) => lower(PIECE_BY_ID[p].name));
    return came({ page: { title: CRAFTS[c].name, sub: CRAFT_RANKS[craftRank(s, c)], text: [done.length ? `You have made or done: ${and(done)}.` : 'You have made nothing yet.'], notes: [rankNote(s, c), ...elsewhere(s, c)], buttons: [button('crafts', 'Back to your crafts')] } });
  }
  if (verb === 'left') {
    const n = Math.max(0, Math.floor(Number(x)) || 0), views = leftViews(s), rows = views.slice(n * 4, n * 4 + 4);
    return came({ page: { title: 'What waits for you', sub: '', text: rows.map((v) => { const where = whereOf(v); return `${waits(v)}${where ? ` (${where})` : ''}.`; }), notes: ['It waits as long as you like, and none of it spoils.'], buttons: [...(views.length > n * 4 + 4 ? [button(`left:${n + 1}`, 'More')] : []), ...(n ? [button('left:0', 'Back to the first')] : []), lead] } });
  }
  const p = remedies(s).find((r) => r.id === x);
  if (p && verb === 'piece') return came({ page: piecePage(s, p) });
  if (p && verb === 'make') return made(g, p);
  if (verb === 'drink') { const why = cupWhy(s, 'drink'); g.drinkCup(); return home(why ?? 'Cold, and clean. You feel a little better.'); }
  if (verb === 'cord') { const toast = cordWhy(s) ?? chronicled(g, () => g.tieCord()); return home(toast); }
  return home();
}
