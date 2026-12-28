// What is wrong with the definitions of the second layer as they are written (data/steamWorks.ts). For spots/more.test.ts only; no
// part of the game reads this file. It is handed the checks that spots/faults.ts has already: asks, texts, tasks.
import { DAOS } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { CROP_BY_ID } from '../../data/farming';
import { SKILLS } from '../../data/skills';
import { CRAFTS } from '../../data/steamCrafts';
import type { Goods } from '../../data/steamWorks';
import { fairOrder } from '../../engine/systems/orders';
import { fairGain, type Gain } from '../../engine/systems/knownGain';
import { SHELVES } from '../books';
import { HANDS, mindOf, tried } from './board/run';
import { parse, RED } from './board/rules';
import type { Ask, Spot } from '../spots/types';
import type { Task } from '../tasks/types';
import { OWNS } from './own';
import type { Defs, More, MoreWork } from './types';

export interface With {
  bad: (at: string, why: string) => void;
  note: (at: string, why: string) => void;
  asks: (at: string, spot: Spot, all: Ask[] | undefined) => void;
  task: (id: string) => Task | undefined;
  places: Set<string>;
  events: Set<string>;
  defs: Defs;
}
const ID = /^[A-Za-z][\w:.-]{0,49}$/, WORD = /^[a-z][A-Za-z0-9]{0,23}$/;
const LABEL = 42, PAGE = 900, SAID = 420, NAME = 40;
const plainItem = (id: string): boolean => Object.hasOwn(ITEMS, id) && !ITEMS[id].baseId;

/** Whether a work of the second layer leads to something. */
export function workFault(w: MoreWork, spot: Spot, x: With): string {
  const { defs } = x, has = (list: { id: string }[], id: string, what: string): string => (list.some((d) => d.id === id) ? '' : `there is no ${what} "${id}"`);
  switch (w.is) {
    case 'bench': return Object.hasOwn(SKILLS, w.craft) ? '' : `there is no profession "${w.craft}"`;
    case 'spar': return has(defs.ladders, w.ladder, 'ladder');
    case 'order': return has(defs.makers, w.maker, 'maker');
    case 'library': return has(defs.libraries, w.library, 'library');
    case 'grow': return spot.id.startsWith('willowmere:') ? 'a bed yields goods, and Willowmere gives no more of them' : !WORD.test(w.as) ? '"as" is one short word that starts small' : (w.crops ?? []).some((c) => !Object.hasOwn(CROP_BY_ID, c)) ? `a crop that is none, only ${Object.keys(CROP_BY_ID).join(', ')}` : [...spot.people, ...spot.things].flatMap((y) => y.works ?? []).filter((y) => y.is === 'grow' && y.as === w.as).length > 1 ? `two beds are called "${w.as}"` : '';
    case 'care': return has(defs.beasts, w.beast, 'kept animal');
    case 'dwell': return has(defs.grounds, w.ground, 'ground');
    case 'judge': return has(defs.eyes, w.eye, 'eye');
    case 'borrow': return has(defs.lenders, w.lender, 'lender');
    case 'contest': return has(defs.contests, w.contest, 'contest');
    case 'board': return has(defs.boards, w.board, 'board') || (w.who && !defs.boards.find((d) => d.id === w.board)!.players.some((p) => p.id === w.who) ? `nobody at that board is called "${w.who}"` : '');
    case 'pledge': return '';
    case 'own': return Object.hasOwn(OWNS, w.page) ? '' : `there is no page of their own called "${w.page}"`;
    case 'ride': return has(defs.rides, w.line, 'ride');
    case 'rooms': return has(defs.inns, w.inn, 'inn');
    case 'pool': return has(defs.pools, w.pool, 'pool');
    case 'supply': return has(defs.supplies, w.house, 'house to supply');
    case 'records': return w.courses.length ? w.courses.filter((c) => !x.task(c)?.course).map((c) => `"${c}" is no course`).join(', ') : 'a board with no course on it';
    default: return !w.likes.length || w.likes.length > 6 || w.likes.some((i) => !plainItem(i)) ? 'likes nothing that is an item, or more than six' : w.says.length > SAID ? 'says too much' : '';
  }
}

export function moreFaults(m: More, spot: Spot, x: With): void {
  const at = m.id;
  const gain = (w: string, g: Gain | undefined) => { if (g && !fairGain(g)) x.bad(w, `gives what no place may give: ${JSON.stringify(g)}`); if (g?.topic && !x.defs.topics.some((t) => t.id === g.topic)) x.bad(w, `there is no topic "${g.topic}"`); };
  const goods = (w: string, all: Goods) => { if (!all.length || all.length > 5) x.bad(w, 'takes 1 to 5 kinds of goods'); for (const [id, n] of all) { if (!plainItem(id)) x.bad(w, `there is no plain item "${id}"`); if (!(Number.isInteger(n) && n > 0 && n <= 50)) x.bad(w, `${n} of ${id} is no number of them`); } };
  const long = (w: string, t: string, most: number) => { if (!t || t.length > most) x.bad(w, `is ${t?.length ?? 0} letters long: 1 to ${most} fit`); };
  const count = (w: string, n: number, from: number, to: number) => { if (n < from || n > to) x.bad(w, `has ${n}, and wants ${from} to ${to}`); };
  const define = <T extends { id: string; place: string }>(kind: string, all: T[] | undefined, one: (d: T, w: string) => void) => {
    for (const d of all ?? []) {
      const w = `${at} ${kind} ${d.id}`;
      if (!ID.test(d.id)) x.bad(w, 'an id is a letter and then letters, figures, points: up to 50 in all, or what it gives cannot be written down');
      if (d.place !== m.id) x.bad(w, `belongs to "${d.place}", and stands in ${m.id}`);
      one(d, w);
    }
  };
  for (const p of Object.keys(m.people ?? {})) if (!spot.people.some((q) => q.id === p)) x.bad(at, `nobody here is called "${p}"`);
  for (const p of Object.keys(m.things ?? {})) if (!spot.things.some((q) => q.id === p)) x.bad(at, `there is no thing "${p}" here`);
  for (const n of [...(m.newPeople ?? []), ...(m.newThings ?? []), ...(m.changed ?? []).filter((c) => c.by)]) if (n.by && n.by === n.id) x.bad(`${at}.${n.id}`, 'stands beside itself');

  define('ladder', m.ladders, (d, w) => {
    long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); long(`${w} top`, d.top, SAID); count(`${w} rungs`, d.rungs.length, 2, 12);
    d.rungs.forEach((r, i) => { const v = `${w} rungs[${i}]`; long(`${v} name`, r.name, NAME); for (const t of [r.tell, r.wins, r.loses]) long(v, t, SAID); if (!(r.edge >= 0.5 && r.edge <= 1.5)) x.bad(v, 'edge is 0.5 to 1.5'); if (i && r.edge < d.rungs[i - 1].edge) x.bad(v, 'is weaker than the one before'); gain(v, r.gives); });
    if (new Set(d.rungs.map((r) => r.right)).size < Math.min(3, d.rungs.length)) x.note(w, 'nearly all are beaten the same way');
  });
  define('maker', m.makers, (d, w) => {
    long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); long(`${w} done`, d.done, SAID); count(`${w} makes`, d.makes.length, 1, 12);
    if (d.who && !spot.people.some((p) => p.id === d.who)) x.bad(w, `nobody here is called "${d.who}"`);
    for (const k of d.makes) { const v = `${w} ${k.what}`; if (!plainItem(k.what)) x.bad(v, 'is no plain item'); goods(v, k.uses); if (k.uses.some(([i]) => i === k.what)) x.bad(v, 'is made of itself'); if (!(k.hours >= 1 && k.hours <= 72)) x.bad(v, 'takes 1 to 72 hours'); if (!(Number.isInteger(k.n) && k.n > 0 && k.n <= 10)) x.bad(v, 'is 1 to 10 at once'); if (k.bond !== undefined && !(d.who && k.bond >= 0 && k.bond <= 5)) x.bad(v, 'waits for a bond with somebody who is not named'); }
    if (new Set(d.makes.map((k) => k.what)).size !== d.makes.length) x.bad(w, 'makes the same twice');
  });
  define('library', m.libraries, (d, w) => {
    long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); count(`${w} floors`, d.floors.length, 1, 5);
    d.floors.forEach((f, i) => { const v = `${w} floors[${i}]`; long(`${v} name`, f.name, NAME); x.asks(v, spot, f.when); if (!f.when !== !f.shut) x.bad(v, 'a floor that is shut to some says who may enter, and one that is open does not'); if (f.shut) long(`${v} shut`, f.shut, SAID); for (const b of f.books) if (!x.defs.writings.some((y) => y.id === b)) x.bad(v, `there is no book "${b}"`); for (const s of f.shelves ?? []) if (!SHELVES.some((y) => y.id === s)) x.bad(v, `the game has no shelf "${s}", only ${SHELVES.map((y) => y.id).join(', ')}`); if (!f.books.length && !f.shelves?.length) x.bad(v, 'has no books at all'); });
  });
  define('book', m.writings, (d, w) => {
    long(`${w} title`, d.title, NAME + 10); count(`${w} pages`, d.pages.length, 2, 12); d.pages.forEach((p, i) => long(`${w} pages[${i}]`, p, 700));
    if (d.study) { long(`${w} study`, d.study.says, SAID); if (!(d.study.hours >= 1 && d.study.hours <= 48)) x.bad(w, 'is studied for 1 to 48 hours'); gain(w, d.study.gives); if (d.study.topic && !x.defs.topics.some((t) => t.id === d.study!.topic)) x.bad(w, `there is no topic "${d.study.topic}"`); }
    if (d.damaged) { goods(`${w} mend`, d.damaged.mend); long(`${w} damaged`, d.damaged.says, SAID); if (!d.damaged.pages.length || d.damaged.pages.some((p) => p < 0 || p >= d.pages.length)) x.bad(w, 'pages that are none are damaged'); }
    if (!x.defs.libraries.some((l) => l.floors.some((f) => f.books.includes(d.id)))) x.bad(w, 'stands in no library');
  });
  define('topic', m.topics, (d, w) => { long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, SAID); });
  define('animal', m.beasts, (d, w) => {
    long(`${w} name`, d.name, NAME); count(`${w} eats`, d.eats.length, 1, 4); count(`${w} says`, d.says.length, 2, 6);
    for (const i of [...d.eats, ...(d.likes ? [d.likes] : [])]) if (!plainItem(i)) x.bad(w, `there is no plain item "${i}"`);
    if (d.likes && !d.eats.includes(d.likes)) x.bad(w, 'likes something it does not eat');
    if (d.says[0].of !== 0 || d.says.some((s, i) => i > 0 && s.of <= d.says[i - 1].of) || d.says.some((s) => s.of > 5)) x.bad(w, 'its words go from stage 0 upwards, to 5 at the most');
    d.says.forEach((s) => long(w, s.says, SAID)); for (const t of Object.values(d.does)) long(w, t, SAID);
    if (d.unseen !== undefined && !(Number.isInteger(d.unseen) && d.unseen >= 1 && d.unseen <= 5)) x.bad(w, 'is first seen at a stage from 1 to 5');
    for (const y of d.gives ?? []) { if (!(y.of >= 1 && y.of <= 5)) x.bad(w, 'gives at a stage from 1 to 5'); gain(w, y.gain); }
  });
  define('ground', m.grounds, (d, w) => {
    long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); count(`${w} depths`, d.depths.length, 2, 7); if (!Object.hasOwn(DAOS, d.dao)) x.bad(w, `there is no Dao "${d.dao}"`);
    d.depths.forEach((p, i) => { const v = `${w} depths[${i}]`; long(`${v} name`, p.name, NAME); long(`${v} says`, p.says, PAGE); long(`${v} hint`, p.hint, SAID); x.asks(v, spot, p.when); if (!(p.minutes >= 1 && p.minutes <= 30)) x.bad(v, 'is sat for 1 to 30 minutes'); if (p.topic && !x.defs.topics.some((t) => t.id === p.topic)) x.bad(v, `there is no topic "${p.topic}"`); if (i > 0 && !p.when?.length) x.bad(v, 'asks for nothing: a deeper sitting waits for a realm, a keener sense or something known'); });
  });
  define('eye', m.eyes, (d, w) => {
    long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); count(`${w} answers`, d.answers.length, 2, 6); count(`${w} lots`, d.lots.length, 6, 40);
    if (d.skill && !Object.hasOwn(SKILLS, d.skill)) x.bad(w, `there is no profession "${d.skill}"`);
    for (const a of d.answers) long(`${w} ${a.id}`, a.label, LABEL);
    for (const l of d.lots) { if (!d.answers.some((a) => a.id === l.right)) x.bad(`${w} ${l.id}`, `"${l.right}" is no answer`); long(`${w} ${l.id}`, l.says, SAID); long(`${w} ${l.id} why`, l.why, SAID / 2); }
    if (new Set(d.lots.map((l) => l.id)).size !== d.lots.length) x.bad(w, 'two lots have one id');
    for (const a of d.answers) if (!d.lots.some((l) => l.right === a.id)) x.bad(w, `"${a.id}" is never right`);
    for (const g of d.gives ?? []) gain(w, g);
  });
  define('lender', m.lenders, (d, w) => {
    long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); long(`${w} late`, d.late, SAID); count(`${w} things`, d.things.length, 1, 7);
    if (d.who && !spot.people.some((p) => p.id === d.who)) x.bad(w, `nobody here is called "${d.who}"`);
    for (const t of d.things) { if (!ID.test(t.id)) x.bad(w, `"${t.id}" is no id`); long(`${w} ${t.id}`, t.name, NAME); long(`${w} ${t.id}`, t.says, SAID); long(`${w} ${t.id}`, t.back, SAID); if (!(t.days >= 1 && t.days <= 30)) x.bad(w, 'lends for 1 to 30 days'); }
  });
  define('contest', m.contests, (d, w) => {
    long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); for (const t of [d.won, d.placed, d.last]) long(w, t, SAID); count(`${w} turns`, d.turns.length, 1, 4); count(`${w} rivals`, d.rivals.length, 2, 7); gain(w, d.gives);
    if ('event' in d.on ? !x.events.has(d.on.event) : !(d.on.every >= 2 && d.on.every <= 60 && d.on.day >= 0 && d.on.day < d.on.every)) x.bad(w, 'is held on a day that there is not');
    if ('skill' in d.by && !Object.hasOwn(SKILLS, d.by.skill) || 'craft' in d.by && !Object.hasOwn(CRAFTS, d.by.craft) || 'course' in d.by && !x.task(d.by.course)?.course || 'ladder' in d.by && !x.defs.ladders.some((l) => 'ladder' in d.by && l.id === d.by.ladder) || 'eye' in d.by && !x.defs.eyes.some((l) => 'eye' in d.by && l.id === d.by.eye)) x.bad(w, `is measured by something that is none: ${JSON.stringify(d.by)}`);
    d.turns.forEach((t, i) => { const v = `${w} turns[${i}]`; long(v, t.says, SAID); count(v, t.options.length, 2, 5); for (const o of t.options) { long(`${v} ${o.id}`, o.label, LABEL); long(`${v} ${o.id}`, o.says, SAID); if (!(o.by >= -10 && o.by <= 20)) x.bad(v, 'an answer is worth -10 to 20'); } if (new Set(t.options.map((o) => o.by)).size < 2) x.bad(v, 'makes no difference'); });
    for (const r of d.rivals) { long(w, r.name, NAME); long(w, r.says, SAID); if (!(r.strength >= 0 && r.strength <= 110)) x.bad(w, 'a rival is 0 to 110 strong'); }
  });
  define('board', m.boards, (d, w) => {
    long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); count(`${w} players`, d.players.length, 2, 7); count(`${w} studies`, d.studies?.length ?? 0, 0, 7);
    if (new Set([...d.players, ...(d.studies ?? [])].map((p) => p.id)).size !== d.players.length + (d.studies?.length ?? 0)) x.bad(w, 'two of its people or games have one id');
    d.players.forEach((p, i) => {
      const v = `${w} ${p.id}`, { depth, miss = 0, ...likes } = mindOf(p);
      if (!WORD.test(p.id) || p.id === 'day') x.bad(v, 'an id is one short word that starts small, and not "day"');
      if (p.person && !spot.people.some((q) => q.id === p.person)) x.bad(v, `nobody here is called "${p.person}"`);
      long(`${v} name`, p.name, NAME); long(`${v} who`, p.who, SAID); long(`${v} tell`, p.tell, SAID); if (p.shut) long(`${v} shut`, p.shut, SAID);
      x.asks(v, spot, p.when); if (p.shut && !p.when) x.bad(v, 'is shut to nobody'); if (!i && p.when) x.bad(v, 'the first of them plays with anybody');
      if (![1, 2, 3, 4, 5].includes(depth) || !(miss >= 0 && miss <= 60) || [likes.attack, likes.guard, likes.greed, likes.keep].some((n) => n !== undefined && !(n >= 0 && n <= 2))) x.bad(v, 'looks 1 to 5 ahead, overlooks 0 to 60 in a hundred, and likes things 0 to 2');
      if (p.gives && (p.gives.length > 4 || p.gives.some((h) => h === 'even' || !HANDS.includes(h)))) x.bad(v, 'gives what nobody can give');
      for (const [k, all] of Object.entries(p.says)) { count(`${v} ${k}`, all.length, 1, 6); for (const t of all) long(`${v} ${k}`, t, SAID / 2); }
      gain(v, p.first);
    });
    for (const y of d.studies ?? []) {
      const v = `${w} ${y.id}`; if (!WORD.test(y.id)) x.bad(v, 'an id is one short word that starts small'); long(`${v} name`, y.name, NAME); for (const t of [y.says, y.done, y.again]) long(v, t, SAID);
      if (parse(y.at)?.side !== RED || !tried(y, '')?.yours) x.bad(v, 'is no position with red to move');
    }
    if (d.day) {
      long(`${w} day name`, d.day.name, NAME); for (const t of [d.day.says, d.day.won, d.day.placed, d.day.last]) long(`${w} day`, t, SAID); if (!x.events.has(d.day.event)) x.bad(w, `there is no day called "${d.day.event}"`); if (!d.players.some((p) => p.id === d.day!.who)) x.bad(w, 'nobody plays them all'); if (!HANDS.includes(d.day.without)) x.bad(w, 'gives what nobody can give');
      count(`${w} rivals`, d.day.rivals.length, 2, 7); for (const r of d.day.rivals) { long(w, r.name, NAME); long(w, r.says, SAID); if (!(r.lasts >= 5 && r.lasts <= 120)) x.bad(w, 'a rival lasts 5 to 120 moves'); } gain(w, d.day.first);
    }
    count(`${w} names`, d.names.length, 1, 5); d.names.forEach((n, i) => { long(w, n.name, NAME); if (!(n.beaten >= 1 && n.beaten <= d.players.length) || (i && n.beaten <= d.names[i - 1].beaten)) x.bad(w, 'its names go upwards, by how many are beaten'); });
  });
  define('ride', m.rides, (d, w) => {
    long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); count(`${w} stops`, d.stops.length, 1, 6); count(`${w} talk`, d.talk.length, 2, 20); for (const t of d.talk) long(w, t, SAID / 2 + 90);
    if (!(d.fare >= 0 && d.fare <= 5)) x.bad(w, 'costs 0 to 5 stones');
    for (const s of d.stops) { if (!x.places.has(s.place)) x.bad(w, `there is no place "${s.place}"`); else if (s.place === m.id) x.bad(w, 'goes to where it is already'); else if (s.place.split(':')[0] !== m.id.split(':')[0]) x.bad(w, 'goes to another land: that is a journey on the map'); long(w, s.name, LABEL); x.asks(w, spot, s.when); if (!s.when !== !s.shut) x.bad(w, 'a stop that is shut to some says why, and one that is open does not'); }
  });
  define('inn', m.inns, (d, w) => { long(`${w} name`, d.name, NAME); count(`${w} rooms`, d.rooms.length, 1, 5); count(`${w} book`, d.book.length, 3, 20); for (const t of d.book) long(w, t, SAID / 2 + 90); for (const r of d.rooms) { long(w, r.name, LABEL); long(w, r.says, SAID); if (![1, 3, 8].includes(r.price)) x.bad(w, 'a room costs 1, 3 or 8 beds'); x.asks(w, spot, r.when); } });
  define('pools', m.pools, (d, w) => { long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); count(`${w} pools`, d.pools.length, 1, 7); for (const p of d.pools) { long(w, p.name, LABEL); long(w, p.says, SAID); x.asks(w, spot, p.when); if (!p.when !== !p.shut) x.bad(w, 'a pool that is shut to some says why, and one that is open does not'); if (p.herbs) goods(w, p.herbs); } });
  define('house', m.supplies, (d, w) => {
    long(`${w} name`, d.name, NAME); long(`${w} says`, d.says, PAGE); count(`${w} wants`, d.wants.length, 3, 12);
    d.wants.forEach((y, i) => { goods(`${w} wants[${i}]`, y.goods); long(`${w} wants[${i}]`, y.says, SAID); if (!fairOrder({ id: 'x', land: m.id.split(':')[0], wants: y.goods.map(([itemId, qty]) => ({ itemId, qty })) })) x.bad(`${w} wants[${i}]`, 'is worth more than an order may be (60 stones)'); });
    for (const t of [...d.ranks]) long(w, t, NAME); for (const t of d.thanks) long(w, t, SAID);
  });
  define('roam', m.roams, (d, w) => { if (d.rests) x.asks(w, spot, [{ did: d.rests }]); long(`${w} name`, d.name, NAME); count(`${w} stops`, d.stops.length, 2, 6); if (!(d.days >= 1 && d.days <= 15)) x.bad(w, 'stands 1 to 15 days at a stop'); for (const s of d.stops) { if (!WORD.test(s.id)) x.bad(w, 'a stop has one short word for an id'); long(w, s.near, 90); long(w, s.says, SAID); } });
}
