// The pages of the new places (spots/types.ts): somebody who stands there, or something that can be pressed. What they say, what
// can be asked of them, what they want done, and what they keep, which is always a page the game has already.
//
// An id is "<place>.<person or thing>", and "@<hour>" after it as a task's has: "redDust:someWell.keeper@21". The place and
// its words are data; which places there are is spots/run.ts, SPOT_BY_ID.
//
// A button's id is what it does and what it is about: "ask:<id>", "task:<task>" (doorTask.ts), "sit", or "serve:<what>", whose
// own buttons follow a ">", "work:<number>" in the same way (doorCraft.ts), "keep:<task>", a keepsake shown or used here, and
// "hear", what they have heard of another place (living/run.ts).
import { ITEMS } from '../data/items';
import { BED_PRICE } from '../data/steamCrafts';
import { itemName } from '../data/itemNames';
import { SETTLEMENT_BY_REGION, type VenueKind } from '../data/settlements';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { doctorFee } from '../data/aroundFights';
import { wounds } from '../engine/systems/aroundFights';
import { itemCount } from '../engine/systems/inventory';
import { bedWhy } from '../engine/systems/steamHome';
import { hasRead, stepOf, timesMet } from '../engine/systems/known';
import { stallsHere } from '../engine/systems/settlement';
import { fmtInt } from '../ui/format';
import { breakthroughShort } from './breakthrough';
import { purse, stones, tells } from './doorAuction';
import { buyLone, loneStock } from './loneTrader';
import { slept, workButton, workPress, worksShown } from './doorCraft';
import { delvePress } from './doorDelve';
import { guHome, guPress } from './doorGu';
import { hiddenPress } from './doorHidden';
import { ownSectPress } from './doorOwnSect';
import { doorClosed, doorPage, doorPress, under, type Keeps, type TownDoor } from './doors';
import { LINES } from './doorLines';
import { taskButtons, taskIn, taskUnder } from './doorTask';
import { hear, hearButton, tells as hears } from './living/run';
import { BOATS } from './mapWords';
import { button, came, chronicled, LONG, plain, refused, type Button, type Came, type Near, type Page } from './page';
import { all, at, isHere, landOf, lineOf, metId, nextStep, personOf, shown, SPOT_BY_ID, standing, STANDING, textOf, thingOf } from './spots/run';
import type { Ask, Service, Spot, SpotPerson, SpotThing } from './spots/types';
import type { Ctx } from './works/registry';
import { forHere, isUsed, noteUsed, theirs } from './tasks/keeps';
import { TASK_BY_ID } from './tasks/list';
import { comeTo } from './tasks/parts';
import { isDone } from './tasks/run';

interface At { spot: Spot; land: string; hour: number; said: string; p?: SpotPerson; x?: SpotThing }
function find(s: GameState, id: string): At | null {
  const [name, said = ''] = id.split('@');
  const cut = name.lastIndexOf('.');
  const spot = SPOT_BY_ID.get(name.slice(0, cut));
  const what = name.slice(cut + 1);
  const p = spot && personOf(spot, what), x = spot && thingOf(spot, what);
  if (!spot || !(p || x)) return null;
  const h = said ? Number(said) : NaN;
  const hour = h >= 0 && h <= 24 ? h % 24 : NaN;
  // Whoever has gone home, and whatever has not been found, is not there to be asked.
  if (p ? !isHere(s, spot, p, hour) : !shown(s, spot, x!)) return p ? null : { spot, land: landOf(spot), hour, said, x };
  return { spot, land: landOf(spot), hour, said, p, x };
}
const ctx = (a: At): Ctx => ({ id: at(a.spot, (a.p ?? a.x)!.id), place: a.spot.id, land: a.land, hour: a.hour });
const hiddenNow = (s: GameState, a: At): boolean => !!a.x && !shown(s, a.spot, a.x);

/** What finds those who are not quite there (spots/types.ts, `faint`). */
const turns = (s: GameState): boolean => itemCount(s, 'goose_feather') > 0;

const NOTHING: Near = { line: '', under: '', key: false, done: false };
/** What is said stands in quotation marks, unless its words already say who speaks. */
const quoted = (t: string): string => (t.includes('“') ? t : `“${t}”`);
const dot = (t: string): string => (/[.!?”]$/.test(t) ? t : `${t}.`);
const small = (name: string): string => name.replace(/^(The|An|A) /, (t) => t.toLowerCase());
/** The most letters a button's own line holds. */
const LABEL = 42;
const back = (a: At): Button => {
  const to = a.p ? `Back to ${small(a.p.name)}` : 'Back';
  return button('home', to.length > LABEL ? 'Back to them' : to);
};

export function spotNear(g: Game, id: string): Near {
  const s = g.state;
  const a = find(s, id);
  if (!a) return NOTHING;
  if (hiddenNow(s, a)) return { ...NOTHING, line: a.x!.hidden!.hint ?? '' };
  const away = refused(s, a.land);
  if (a.p) return { line: `Speak with ${small(a.p.name)}`, under: away || (a.p.faint && turns(s) ? 'Your goose feather turns towards them.' : plain(a.p.who)), key: true, done: false };
  return { line: a.x!.name, under: away || a.x!.use, key: true, done: false };
}

export function spotHome(g: Game, id: string): Came {
  const s = g.state;
  const a = find(s, id);
  if (!a) return came({});
  if (hiddenNow(s, a)) return came({ says: a.x!.hidden!.hint ?? '' });
  const away = refused(s, a.land);
  // Whoever walked over a border is answered, and nothing they do here counts yet.
  if (away) return came({ says: a.p ? quoted(lineOf(s, a.spot, a.p.lines, a.hour)) : away });
  // The page first: the day somebody is met, they greet a stranger; what is read is read by then.
  const page = homePage(g, a);
  if (a.p) g.rememberPerson(metId(a.spot, a.p.id));
  else if (!hasRead(s, at(a.spot, a.x!.id))) g.rememberBook(at(a.spot, a.x!.id));
  return came({ page });
}

export function spotPress(g: Game, id: string, pressed: string): Came {
  const s = g.state;
  const a = find(s, id);
  if (!a || hiddenNow(s, a)) return came(id.includes('@') && !a ? { toast: 'There is nobody here now.' } : {});
  const why = refused(s, a.land);
  if (why) return came({ toast: why });
  const cut = pressed.indexOf(':');
  const verb = cut < 0 ? pressed : pressed.slice(0, cut), rest = cut < 0 ? '' : pressed.slice(cut + 1);
  if (verb === 'task') return offers(s, a).includes(taskIn(pressed)) ? taskUnder(g, a.said, pressed, back(a)) : came({ page: homePage(g, a) });
  if (verb === 'ask') {
    const q = asked(s, a).find((x) => x.id === rest);
    if (!q) return came({ page: homePage(g, a) });
    const next = tryButtons(s, a, q.id), page = homePage(g, a);
    return came({ page: { ...page, text: [a.p ? quoted(q.says) : q.says], buttons: next.length ? [...next, back(a)] : page.buttons } });
  }
  if (pressed === 'hear' && a.p && hears(a.spot, a.p)) {
    const told = hear(g, at(a.spot, a.p.id), a.land, a.spot.id);
    const page = homePage(g, a);
    return came({ page: told ? { ...page, text: [quoted(told.says)], notes: [told.note, ...page.notes].filter(Boolean) } : page });
  }
  if (verb === 'sit' && a.x?.seat) {
    // The client seats them; the page goes, as on the quiet seats.
    if (s.action?.type !== 'meditate') g.meditate();
    return came({ toast: a.x.seat });
  }
  if (verb === 'serve') {
    const [what, ...inner] = rest.split('>');
    if ((a.p ?? a.x)!.serves?.includes(what as Service)) return serve(g, a, what as Service, inner.length ? inner.join('>') : null);
  }
  if (verb === 'work') {
    const [n, ...inner] = rest.split('>');
    const it = worksShown(g, a.spot, (a.p ?? a.x)!, ctx(a)).find((x) => String(x.i) === n);
    const c = it && workPress(g, a.spot, it.work, inner.length ? inner.join('>') : null, ctx(a));
    const page = under(`work:${n}`, c?.page ?? null);
    if (c?.wakes !== undefined || c?.goes || c?.sits || c?.bench || c?.bout) return { ...c, page };
    return came({ toast: c?.toast ?? '', page: page ? { ...page, buttons: [...page.buttons, back(a)] } : homePage(g, a) });
  }
  if (verb === 'keep') {
    const k = forHere(s, at(a.spot, (a.p ?? a.x)!.id)).find((x) => x.t.id === rest);
    if (!k || !noteUsed(g, k.t.id)) return came({ page: homePage(g, a) });
    return came({ page: { ...homePage(g, a), text: [a.p ? quoted(k.says) : k.says] } });
  }
  if (verb === 'rows') return came({ page: homePage(g, a, Number(rest) || 0) });
  return came({ page: homePage(g, a) });
}

// ---- Somebody, or something

type Try = NonNullable<SpotThing['asks']>[number];
/** What can be asked of them, or tried with it, now. Those of a thing that come `under` another are on that one's page. */
/** As it is answered to them: an answer that goes on by what they are, with what fits them; nothing when none does. */
const toldTo = (s: GameState, a: At, q: Try & { by?: { when: Ask[]; says: string }[] }): Try[] => {
  if (!q.by) return [q];
  const fits = q.by.find((b) => all(s, a.spot, b.when));
  return fits ? [{ ...q, says: `${q.says} ${fits.says}` }] : [];
};
const asked = (s: GameState, a: At): Try[] => ((a.p ?? a.x)!.asks ?? [] as Try[]).filter((q: Try) => all(s, a.spot, q.when)).flatMap((q: Try) => toldTo(s, a, q));
const tryButtons = (s: GameState, a: At, under?: string) => asked(s, a).filter((q) => q.under === under).map((q) => button(`ask:${q.id}`, q.ask));

/** What can be taken up: a task shows once what it waits for is done, so that nobody reads a list of shut doors. */
function offers(s: GameState, a: At): string[] {
  return ((a.p ?? a.x)!.offers ?? []).filter((id) => {
    const t = TASK_BY_ID.get(id);
    return !!t && comeTo(s, id) && (t.when?.done ?? []).every((b) => { const before = TASK_BY_ID.get(b); return before ? isDone(s, before) : stepOf(s, b) > 0; });
  });
}

/** A page holds eight rows. Whoever has more to offer has them on a second one, and what leads there stands last. */
function homePage(g: Game, a: At, n = 0): Page {
  const whole = ownPage(g, a);
  const page = whole.buttons.length <= LONG ? whole : (() => {
    const each = LONG - 1, last = Math.ceil(whole.buttons.length / each) - 1, now = Math.min(Math.max(0, n), last);
    return { ...whole, buttons: [...whole.buttons.slice(now * each, (now + 1) * each), button(`rows:${now === last ? 0 : now + 1}`, now === last ? 'Back to the first' : 'What else is there?')] };
  })();
  // Hearsay comes last, and only where the page has a row left for it.
  return a.p && hears(a.spot, a.p) && page.buttons.length < LONG ? { ...page, buttons: [...page.buttons, ...hearButton(g.state, at(a.spot, a.p.id), a.land, a.spot.id)] } : page;
}
function ownPage(g: Game, a: At): Page {
  const s = g.state;
  const w = (a.p ?? a.x)!;
  const step = a.p && a.spot.standing && timesMet(s, metId(a.spot, a.p.id)) ? nextStep(s, a.spot) : '';
  return {
    title: plain(w.name), sub: a.p ? [a.p.who && dot(a.p.who), a.spot.standing ? dot(STANDING[standing(s, a.spot)]) : ''].filter(Boolean).join(' ') : '',
    text: a.p ? [quoted(lineOf(s, a.spot, a.p.lines, a.hour))] : textOf(s, a.spot, a.x!),
    notes: step ? [step] : [],
    buttons: [
      ...tryButtons(s, a),
      ...taskButtons(g, offers(s, a)),
      ...(w.serves ?? []).map((k) => { const why = closed(g, a, k); return button(`serve:${k}`, WORDS[k], why || told(g, a, k), !why); }),
      ...worksShown(g, a.spot, w, ctx(a)).map(({ work, i }) => workButton(g, a.spot, work, i, ctx(a))),
      ...forHere(s, at(a.spot, w.id)).map((k) => button(`keep:${k.t.id}`, a.p ? 'Show what you kept' : 'Use what you kept', plain(k.name))),
      ...(a.x?.seat ? [button('sit', 'Sit down and cultivate')] : []),
    ],
  };
}

// ---- What they keep. Every page is one the game has, with its own refusals; a land that has none says so.

const VENUES: string[] = ['market', 'restaurant', 'teahouse', 'auction'];
const WORDS: Record<Service, string> = {
  ...LINES, doctor: 'Have your wounds seen to', bed: 'Ask for a bed', ferry: 'Ask about the boats', trade: 'See what is on the counter',
  master: 'Sit with them', realm: 'Stand before the way in', dungeon: 'Look down the way in', vein: 'Feel for the vein', tribulation: 'Look up', gu: 'Speak of Gu',
};
const NONE: Partial<Record<Service, string>> = {
  market: 'Nobody in this land keeps a market.', restaurant: 'No kitchen in this land cooks for strangers.', teahouse: 'There is no teahouse in this land.', auction: 'Nothing goes under the hammer in this land.',
};
/** The door of the land's town, as whoever keeps one there would open it (doors.ts), or nothing when the land has none. */
function townDoor(land: string, is: Keeps): TownDoor | null {
  const town = SETTLEMENT_BY_REGION[land];
  return town && (!VENUES.includes(is) || town.venues.includes(is as VenueKind)) ? { is, land, town, line: '' } : null;
}
const isTown = (k: Service): k is Keeps => Object.hasOwn(LINES, k);

/** Why it is shut to them now, or empty. */
function closed(g: Game, a: At, k: Service): string {
  if (isTown(k)) { const door = townDoor(a.land, k); return door ? doorClosed(g, door) : (NONE[k] ?? 'This land has no town that would do that for you.'); }
  if (k === 'doctor' || k === 'trade') {
    const door = townDoor(a.land, 'market');
    // Neither a doctor nor a trader kept at a place needs a town. Where there is one, they go home when its market does.
    return door ? doorClosed(g, door) : k === 'doctor' || !SETTLEMENT_BY_REGION[a.land] ? '' : (NONE.market ?? '');
  }
  if (k === 'vein' && !g.state.ownSect.founded) return 'A vein answers to a sect, and you have none of your own.';
  return '';
}
/** The second line of its button while it is open. */
function told(g: Game, _: At, k: Service): string {
  if (k === 'doctor') return wounds(g.state).length ? '' : 'You have no wound that wants a doctor';
  return '';
}

function serve(g: Game, a: At, k: Service, inner: string | null): Came {
  const why = closed(g, a, k);
  if (why) return came({ toast: why, page: homePage(g, a) });
  const c = served(g, a, k, inner);
  if (!c) return came({ page: homePage(g, a) });
  const page = under(`serve:${k}`, c.page);
  return { ...c, page: page && { ...page, buttons: [...page.buttons, back(a)] } };
}

/** The page of it, or null when that page leads back to whoever keeps it. */
function served(g: Game, a: At, k: Service, inner: string | null): Came | null {
  if (isTown(k)) { const door = townDoor(a.land, k)!; return inner === null ? came({ page: doorPage(g, door, '') }) : doorPress(g, door, inner); }
  if (k === 'doctor') return doctor(g, inner);
  if (k === 'trade') return counter(g, a, inner);
  if (k === 'ferry') return came({ page: boats(a) });
  if (k === 'bed') return bed(g, inner);
  if (k === 'tribulation') return came({ page: heaven(g) });
  if (k === 'gu') return inner === null ? came({ page: guHome(g) }) : guPress(g, inner);
  // The hidden things: their pages are part of a longer list, whose first page is not this place's.
  if (inner === 'home') return null;
  const opens = (a.p ?? a.x)!.opens ?? '';
  if (k === 'master') return hiddenPress(g, inner ?? 'master');
  if (k === 'vein') return ownSectPress(g, inner ?? `vein:${opens}`);
  return delvePress(g, inner ?? `${k}:${opens}`);
}

function doctor(g: Game, inner: string | null): Came {
  const s = g.state;
  // The website's button, with its price and its words (doorTown.ts, marketPage).
  const toast = inner === 'heal' && wounds(s).length ? chronicled(g, () => g.seeDoctor()) : '';
  const hurt = wounds(s), fee = doctorFee(s.player.realm);
  return came({
    toast,
    page: {
      title: 'Your wounds', sub: '', text: hurt.length ? hurt.map((b) => dot(b.name)) : ['You have no wound that wants a doctor.'], notes: purse(s),
      buttons: hurt.length ? [button('heal', `Have them seen to, ${stones(fee)}`, s.spiritStones >= fee ? '' : 'More than you have.', s.spiritStones >= fee)] : [],
    },
  });
}

function bed(g: Game, inner: string | null): Came {
  const s = g.state;
  if (inner === 'sleep') { const c = slept(g, 'inn'); if (c) return c; }
  const why = bedWhy(s, 'inn');
  return came({
    page: {
      title: 'A bed for the night', sub: '', text: ['You wake in the morning with your strength back.'], notes: purse(s),
      buttons: [button('sleep', `Sleep here, ${stones(BED_PRICE)}`, why ?? '', !why)],
    },
  });
}

const AMOUNTS = [1, 10, 100];
/** A counter with a few goods of its own. Each is sold as the land's market sells it: its price, its limits, and not at all when that one has none. */
function counter(g: Game, a: At, inner: string | null): Came {
  const s = g.state;
  const goods = a.p?.goods ?? [];
  const lone = !SETTLEMENT_BY_REGION[a.land]; // no town, so no market: what they have of their own (loneTrader.ts)
  const price = new Map((lone ? loneStock(s, a.p) : stallsHere(s)).map((e) => [e.itemId, e.price]));
  const [verb = '', x = '', ...more] = (inner ?? '').split(':');
  const list = (toast = ''): Came => came({
    toast,
    page: {
      title: 'On the counter', sub: '', text: a.p?.looks ? [quoted(a.p.looks)] : [], notes: purse(s),
      buttons: goods.map((id) => { const p = price.get(id); return button(`good:${id}`, itemName(id), p === undefined ? 'None to be had in this land now.' : stones(p), p !== undefined); }),
    },
  });
  const one = (id: string, toast = '', said: string[] = []): Came => {
    const p = price.get(id)!;
    return came({
      toast,
      page: {
        title: itemName(id), sub: `${stones(p)} each`, text: [...said, ...tells(id)], notes: [...purse(s), `You hold ${fmtInt(Math.floor(itemCount(s, id)))} of these.`],
        buttons: [...AMOUNTS.map((n) => button(`take:${n}:${id}`, `Buy ${n} for ${stones(p * n)}`, '', s.spiritStones >= p * n)), button('counter', 'Back to the counter')],
      },
    });
  };
  const good = verb === 'good' ? [x, ...more].join(':') : more.join(':');
  if (!goods.includes(good) || !price.has(good) || !ITEMS[good]) return list();
  if (verb === 'good') return one(good);
  if (verb === 'take' && AMOUNTS.includes(Number(x))) {
    const held = itemCount(s, good);
    const toast = chronicled(g, () => { if (lone) buyLone(g, a.p, good, Number(x)); else g.buyGoods(good, Number(x)); });
    return one(good, toast, a.p?.sold && itemCount(s, good) > held ? [quoted(a.p.sold)] : []);
  }
  return list();
}

/** The boats: those the land has leave from its own piers, and the client takes whoever steps into one. */
function boats(a: At): Page {
  const far = [...new Set(Object.values(BOATS[a.land] ?? {}))];
  return {
    title: 'The boats', sub: '', text: far.length ? ['From this land’s piers boats go to:', far.map((x) => x.replace(/^the /, 'The ')).join('. ') + '.'] : ['No boat from here goes further than the other bank.'],
    notes: ['The roads to other lands are on the map.'], buttons: [],
  };
}

function heaven(g: Game): Page {
  const b = breakthroughShort(g);
  return {
    title: 'The sky', sub: '', text: [b ? (b.ready ? `You are ready to break through to ${b.to}.` : `${b.to} asks for more first.`) : 'You are not at the end of your realm yet.'],
    notes: b ? [`Your chance now: ${b.chance}. The breakthrough itself is in the Cultivation menu.`] : [], buttons: [],
  };
}

// ---- A land as it is now, for the client to draw

export interface PlaceNow {
  id: string;
  /** Who is there at this hour of today, and the figure each has. `faint`: not quite there, so the client draws them so. */
  people: { id: string; name: string; look: string; faint?: true }[];
  /** What can be pressed. A hidden thing that only hints is not here but in `hints`. */
  things: string[];
  hints: string[];
  /** The objects of `changed` that are there now and the `doors` that stand open to them, and those that are not. */
  there: string[];
  gone: string[];
}
/** Every new place of a land: who is there, what shows and what has changed. Nothing is kept or changed by asking. */
export function spotsNow(g: Game, land: string, hour: number): { land: string; feather: boolean; marked: string[]; places: PlaceNow[] } {
  const s = g.state;
  const h = hour >= 0 && hour <= 24 ? hour % 24 : NaN;
  const places = [...SPOT_BY_ID.values()].filter((x) => landOf(x) === land).map((spot): PlaceNow => {
    const seen = spot.things.filter((x) => shown(s, spot, x));
    const objects = [...(spot.changed ?? []), ...(spot.doors ?? [])], there = objects.filter((c) => all(s, spot, c.when));
    return {
      id: spot.id,
      people: spot.people.filter((p) => isHere(s, spot, p, h)).map((p) => ({ id: p.id, name: p.name, look: p.look, ...(p.faint && { faint: true as const }) })),
      things: seen.map((x) => x.id), hints: spot.things.filter((x) => !seen.includes(x) && x.hidden?.hint).map((x) => x.id),
      there: there.map((c) => c.id), gone: objects.filter((c) => !there.includes(c)).map((c) => c.id),
    };
  });
  // `feather`: with one in the ring the client lets it turn when somebody faint is near. `marked`: places of this land that a keepsake showed the way to, found or not.
  // Those they only heard of or guess at, and the rest of what the map says of a place, are in mapWords (doorPlace.ts).
  const marked = theirs(s, 'map').filter((x) => isUsed(s, x.t.id) && x.use.place.startsWith(`${land}:`)).map((x) => x.use.place);
  return { land, feather: turns(s), marked: [...new Set(marked)], places };
}
