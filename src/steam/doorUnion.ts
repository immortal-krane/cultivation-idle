// The craft unions, whose rolls a scholar in the street keeps: joining one, the year's exam, and the shelf its hallmark opens.
// The website's union panel at the foot of each craft's page (ui/pages/SkillPage.tsx), as pages, and the Tally Exchange beside
// it (ui/TallyExchange.tsx). Every fee, exam, grade and price is the engine's (engine/systems/unions.ts, caches.ts), and every
// press is that page's button.
//
// A button's id is its page and what it is about, parted by colons, an item last: "good:alchemy:<item>".
import { TALLY } from '../data/caches';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import { DAY_REAL_SEC, YEAR_REAL_SEC } from '../data/time';
import type { SkillId } from '../data/types';
import { UNLOCK_BY_KEY, UNLOCKS } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount, sentence } from '../engine/numText';
import type { GameState } from '../engine/state';
import { daysToNewShelf, exchangeBlocker, exchangeOffer } from '../engine/systems/caches';
import { haveForCost, itemCount } from '../engine/systems/inventory';
import { natalSpares } from '../engine/systems/natal';
import { isLocked } from '../engine/systems/settlement';
import { isUnlocked } from '../engine/systems/tutorial';
import { examAnswers, examBlocker, examFor, examGradeName, examHeld, HALLMARK_SELL_MULT, joinBlocker, joinFee, union, UNION_NAMES, UNION_SKILLS, unionMarket } from '../engine/systems/unions';
import { about } from '../ui/format';
import { itemStatLines } from '../ui/itemStats';
import type { TownDoor } from './doors';
import { button, came, chronicled, plain, type Button, type Came, type Page } from './page';

/** The website's shelf sells by the ten. */
const LOT = 10;
const stones = (n: number): string => `${amount(n)} spirit ${n === 1 ? 'stone' : 'stones'}`;
const tallies = (n: number): string => `${amount(n)} Jade ${n === 1 ? 'Tally' : 'Tallies'}`;
const purse = (s: GameState): string => `You carry ${stones(s.spiritStones)}.`;
const nameOf = (skill: SkillId): string => sentence(UNION_NAMES[skill] ?? '');
const tells = (id: string): string[] => [ITEMS[id].description, ...itemStatLines(id)].map(plain).filter(Boolean);

/** The crafts with a union, in the order their pages open. */
const opensAt = (skill: SkillId): number => UNLOCKS.findIndex((u) => u.key === `skill:${skill}`);
const CRAFTS = [...UNION_SKILLS].sort((a, b) => opensAt(a) - opensAt(b));
/** A union is met on its craft's page, so it hears nobody before that page is open. The engine does not ask this itself. */
const hears = (s: GameState, skill: SkillId): boolean => isUnlocked(s, `skill:${skill}`);
const craftOf = (s: GameState, id: string): SkillId | undefined => CRAFTS.find((k) => k === id && hears(s, k));

export function unionHome(g: Game, _door: TownDoor, words = ''): Page {
  const s = g.state;
  const next = CRAFTS.find((k) => !hears(s, k));
  const held = itemCount(s, TALLY);
  return {
    title: 'The craft unions', sub: 'One for each craft, with a hall in every city', text: words ? [words] : [],
    notes: next ? [`${nameOf(next)} hears you once you know ${SKILLS[next].name}: ${UNLOCK_BY_KEY[`skill:${next}`].requirement}.`] : [],
    buttons: [
      ...CRAFTS.filter((k) => hears(s, k)).map((k) => button(`union:${k}`, nameOf(k), `${SKILLS[k].name}. ${today(s, k)}`)),
      ...(held > 0 ? [button('tallies', 'The Tally Exchange', `You hold ${tallies(held)}`)] : []),
    ],
  };
}

export function unionPress(g: Game, door: TownDoor, id: string): Came {
  const s = g.state;
  const [verb, a = '', ...rest] = id.split(':');
  const item = rest.join(':');
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (verb === 'tallies') return show(exchangePage(s));
  if (verb === 'tally') return show(tallyPage(s, [a, ...rest].join(':')));
  if (verb === 'swap') {
    const toast = chronicled(g, () => g.buyFromExchange([a, ...rest].join(':')));
    return show(exchangePage(s), toast);
  }
  const skill = craftOf(s, a);
  if (!skill) return show(unionHome(g, door));
  if (verb === 'join') {
    const toast = chronicled(g, () => g.joinUnion(skill));
    return show(unionPage(s, skill), toast);
  }
  if (verb === 'exam') return show(examPage(s, skill));
  if (verb === 'sit') {
    const toast = chronicled(g, () => g.sitExam(skill));
    return show(unionPage(s, skill), toast);
  }
  if (verb === 'shelf') return show(shelfPage(s, skill));
  if (verb === 'good') return show(goodPage(s, skill, item));
  if (verb === 'buy') {
    // The union's counter writes nothing in the Chronicle, so what was bought is said here.
    const had = itemCount(s, item);
    g.buyFromUnion(skill, item, LOT);
    const got = itemCount(s, item) - had;
    return show(goodPage(s, skill, item), got > 0 ? `You buy ${amount(got)} ${itemName(item)}.` : '');
  }
  return show(unionPage(s, skill));
}

// ---- A union

/** What there is to do with a union now, in a few words. */
function today(s: GameState, skill: SkillId): string {
  if (!union(s, skill).joined) return `Joining costs ${stones(joinFee(s))}`;
  return examBlocker(s, skill) ?? 'You hold what this year’s exam asks for';
}

function unionPage(s: GameState, skill: SkillId): Page {
  const u = union(s, skill);
  const craft = SKILLS[skill].name;
  const more = Math.round((HALLMARK_SELL_MULT - 1) * 100);
  const goods = unionMarket(skill).length;
  const exam = examFor(s, skill);
  const why = examBlocker(s, skill);
  const act: Button[] = u.joined
    ? exam ? [button(`exam:${skill}`, 'Hand in this year’s exam', why ?? '', !why)] : []
    : [button(`join:${skill}`, `Join for ${stones(joinFee(s))}`, joinBlocker(s, skill) ?? '', !joinBlocker(s, skill))];
  return {
    title: nameOf(skill), sub: `${craft}. ${u.hallmark ? 'You carry its hallmark' : u.joined ? 'You are a member' : 'You are not a member'}`,
    text: [
      u.hallmark
        ? `What your ${craft} makes sells for ${more}% more, for this life.`
        : `Each year it sets an exam. Pass it and your work carries the union’s hallmark for this life: what your ${craft} makes sells for ${more}% more${goods ? ', and the union’s shelf opens to you' : ''}.`,
    ],
    notes: [
      ...(!u.joined ? [purse(s)] : []),
      ...(u.joined && exam ? [`This year’s exam: ${exam.qty} ${ITEMS[exam.itemId].name} at ${examGradeName(skill, exam.tier)} or finer. You hold ${amount(examHeld(s, exam))}.`] : []),
      ...(u.joined && !exam ? ['The union has no exam for you yet. Raise the craft a little.'] : []),
      ...(u.joined ? [`The next year’s exam is set in ${about(YEAR_REAL_SEC - (s.time.worldSec % YEAR_REAL_SEC))}.`] : []),
    ],
    buttons: [...act, ...(u.hallmark && goods ? [button(`shelf:${skill}`, 'See the union’s shelf')] : []), button('home', 'The other unions')],
  };
}

/** What would be handed in, the lowest grades that pass first, as the engine takes them. */
function handedIn(s: GameState, exam: { itemId: string; qty: number; tier: number }): { id: string; n: number }[] {
  let left = exam.qty;
  return examAnswers(exam).flatMap((id) => {
    const n = Math.min(left, itemCount(s, id));
    left -= n;
    return n > 0 ? [{ id, n }] : [];
  });
}

function examPage(s: GameState, skill: SkillId): Page {
  const exam = examFor(s, skill);
  if (!exam || examBlocker(s, skill)) return unionPage(s, skill);
  const goes = handedIn(s, exam);
  // The engine takes these like any other, so they are named before they go.
  const kept = goes.filter((x) => natalSpares(s, x.id) < x.n).map((x) => `${itemName(x.id)} is bonded to you, and your last one would go.`);
  const locked = goes.filter((x) => isLocked(s, x.id)).map((x) => `You have locked ${itemName(x.id)}.`);
  return {
    title: 'Hand in this year’s exam', sub: nameOf(skill), text: [`The union keeps what you hand in: ${goes.map((x) => `${amount(x.n)} ${itemName(x.id)}`).join(', ')}.`], notes: [...kept, ...locked],
    buttons: [button(`union:${skill}`, 'Keep them'), button(`sit:${skill}`, 'Hand them in')],
  };
}

function shelfPage(s: GameState, skill: SkillId): Page {
  const goods = unionMarket(skill);
  if (!union(s, skill).hallmark || !goods.length) return unionPage(s, skill);
  return {
    title: 'The union’s shelf', sub: nameOf(skill), text: [], notes: [purse(s)],
    buttons: [...goods.map((x) => button(`good:${skill}:${x.itemId}`, `${itemName(x.itemId)}, ${stones(x.price)} each`, `You hold ${amount(haveForCost(s, x.itemId))}`)), button(`union:${skill}`, 'Back')],
  };
}

function goodPage(s: GameState, skill: SkillId, id: string): Page {
  const good = unionMarket(skill).find((x) => x.itemId === id);
  if (!union(s, skill).hallmark || !good) return shelfPage(s, skill);
  return {
    title: itemName(id), sub: `${stones(good.price)} each`, text: tells(id), notes: [`${purse(s)} You hold ${amount(haveForCost(s, id))} of these.`],
    buttons: [button(`buy:${skill}:${id}`, `Buy ${LOT} for ${stones(good.price * LOT)}`, '', s.spiritStones >= good.price * LOT), button(`shelf:${skill}`, 'Back to the shelf')],
  };
}

// ---- The Tally Exchange

function exchangePage(s: GameState): Page {
  const shelf = exchangeOffer(s);
  const n = daysToNewShelf(s);
  return {
    title: 'The Tally Exchange', sub: `You hold ${tallies(itemCount(s, TALLY))}`, text: shelf.length ? [] : ['Nothing is on the shelf for your realm this week.'],
    notes: [`One of each, this week. The shelf changes in ${n === 1 ? 'a day' : `${n} days`} of the world (${about(n * DAY_REAL_SEC)}).`],
    buttons: [...shelf.map((e) => button(`tally:${e.itemId}`, `${itemName(e.itemId)}, ${tallies(e.price)}`, exchangeBlocker(s, e.itemId) ?? '', !e.bought)), button('home', 'Back')],
  };
}

function tallyPage(s: GameState, id: string): Page {
  const e = exchangeOffer(s).find((x) => x.itemId === id);
  if (!e || e.bought) return exchangePage(s);
  const why = exchangeBlocker(s, id);
  return {
    title: itemName(id), sub: tallies(e.price), text: tells(id), notes: [`You hold ${tallies(itemCount(s, TALLY))}.`],
    buttons: [button(`swap:${id}`, `Take it for ${tallies(e.price)}`, why ?? '', !why), button('tallies', 'Back')],
  };
}
