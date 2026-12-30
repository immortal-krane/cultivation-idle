// The page of a thing in an ordinary building (rooms/types.ts): what one sees, and the pages the game has already behind it: the
// town's market, its board, a bed, a shelf of books. It adds no price and no reward but a small pay for a hand lent, once a day
// in the whole land. A button's id is "do:<which of the thing's acts>", with the inner page's own buttons after a ">".
import { doctorFee, WOUNDS, type WoundId } from '../data/aroundFights';
import { REGION_MAP_BY_ID } from '../data/map';
import { eldersOf } from '../data/sectElders';
import { SECT_BY_ID } from '../data/sects';
import { SETTLEMENT_BY_REGION, type VenueKind } from '../data/settlements';
import { ITEMS } from '../data/items';
import { BED_PRICE } from '../data/steamCrafts';
import type { Game } from '../engine/game';
import { spendStones, type GameState } from '../engine/state';
import { wounds } from '../engine/systems/aroundFights';
import { RANKED } from '../engine/systems/blessing';
import { activeMeal, payAnyGrade } from '../engine/systems/inventory';
import { metToday, noteMet, walkDay } from '../engine/systems/known';
import { cannotPart, payWords } from '../engine/systems/knownGive';
import { bedWhy, cupWhy } from '../engine/systems/steamHome';
import { shrineBless, shrineGives, shrineWhy } from '../engine/systems/settlement';
import { calendar } from '../engine/systems/time';
import { skillLevel } from '../engine/systems/skills';
import { eyeOf, eyeRank } from '../engine/systems/world/eye';
import { isUnlocked } from '../engine/systems/tutorial';
import { describeModifier, duration } from '../ui/format';
import { purse, stones, viewing } from './doorAuction';
import { boatPress, slept } from './doorCraft';
import { readPress } from './doorRead';
import { sitPress } from './doorSit';
import { doorAt, doorClosed, doorPage, doorPress, ownPage, ownPress, under, type Door, type Keeps } from './doors';
import { LINES } from './doorLines';
import { hear, hearButton } from './living/run';
import { button, came, plain, refused, type Button, type Came, type Near, type Page } from './page';
import { homesId, isIn, mayUse, pick, rightOf, roomAt, sayOf, STORY_DAYS, daysKnown, storyOf, workId, workPay, type Room } from './rooms/run';
import { inHours } from './tasks/run';
import type { RoomAct, Wants } from './rooms/types';
import { cartSays, cartsAt, groundsOf, oreTold, rareOre, roamsTold } from './rooms/where';
import { OWNS } from './works/own';
import { moreButton, morePress, type Ctx } from './works/registry';

/** `bench`: the client opens this craft's own page, as it does at a bench. */
export type RoomCame = Came;

const NOTHING: Near = { line: '', under: '', key: false, done: false };
const VENUES: string[] = ['market', 'restaurant', 'teahouse', 'auction'];
const BACK = button('home', 'Back');

export function roomNear(g: Game, id: string): Near {
  const r = roomAt(id);
  if (!r) return NOTHING;
  return { line: r.thing.name, under: refused(g.state, r.land) || r.thing.use, key: true, done: false };
}

export function roomHome(g: Game, id: string): RoomCame {
  const r = roomAt(id);
  if (!r) return came({});
  const away = refused(g.state, r.land);
  // Whoever walked over a border sees the thing, and nothing they do here counts yet.
  if (away) return came({ says: away });
  const page = home(g, r);
  if (r.thing.id === 'door') g.rememberPerson(homesId(r));
  return came({ page });
}

export function roomPress(g: Game, id: string, pressed: string): RoomCame {
  const s = g.state;
  const r = roomAt(id);
  if (!r) return came({});
  const away = refused(s, r.land);
  if (away) return came({ toast: away });
  if (pressed === 'hear' && hearsay(r) && mayUse(s, r)) {
    const told = hear(g, innId(r), r.land);
    const page = home(g, r);
    return came({ page: told ? { ...page, text: [told.says], notes: told.note ? [told.note] : [] } : page });
  }
  const [head, ...rest] = pressed.split('>');
  const act = head.startsWith('do:') && mayUse(s, r) ? (r.thing.does ?? [])[Number(head.slice(3))] : undefined;
  if (!act || !offered(g, r, act)) return came({ page: home(g, r) });
  const why = shutNow(g, r, act);
  if (why) return came({ toast: why, page: home(g, r) });
  const c = done(g, r, act, rest.length ? rest.join('>') : null);
  if (!c) return came({ page: home(g, r) });
  const page = under(head, c.page);
  if (act.is === 'use' && !page && !c.goes && !c.sits && !c.bench && c.wakes === undefined) return { ...c, page: home(g, r) };
  return { ...c, page: page && { ...page, buttons: [...page.buttons, BACK] } };
}
/** What the second layer keeps of a house is kept for its town: every inn of a town is one inn to it. */
const ctx = (r: Room): Ctx => ({ id: `${r.land}:room.${r.town}.${r.kind.id}.${r.thing.id}`, place: `${r.land}:room.${r.town}.${r.kind.id}`, land: r.land, hour: r.hour });

/** Whoever lets beds stands at a counter that travellers come to, and hears what they say (living/run.ts). */
const hearsay = (r: Room): boolean => r.thing.id === 'counter' && !!r.thing.does?.some((act) => act.is === 'bed');
const innId = (r: Room): string => `inn.${r.town}`;

function home(g: Game, r: Room): Page {
  const s = g.state;
  const mine = mayUse(s, r);
  const story = r.thing.id === 'door' && daysKnown(s, r) >= STORY_DAYS ? storyOf(r) : '';
  return {
    title: r.thing.name, sub: '', text: mine ? [sayOf(s, r), story].filter(Boolean) : [r.thing.leave!.not], notes: [],
    buttons: mine ? (r.thing.does ?? []).flatMap((act, i): Button[] => {
      if (!offered(g, r, act)) return [];
      const why = shutNow(g, r, act), shown = act.is === 'use' ? moreButton(g, ctx(r), act.work) : null;
      return [button(`do:${i}`, act.label ?? shown?.label ?? WORDS[act.is] ?? '', why || shown?.under || (act.is === 'cart' ? cartSays(cartsAt(s)) : told(act)), !why)];
    }).concat(hearsay(r) ? hearButton(s, innId(r), r.land) : []) : [],
  };
}

const WORDS: Partial<Record<RoomAct['is'], string>> = {
  ...LINES, bed: 'Ask for a bed', sect: 'Speak with whoever keeps the hall', sit: 'Sit down and cultivate', wall: 'Face the wall', water: 'Fill the stone cup', work: 'Lend a hand', books: 'Take one down', heal: 'Have a wound seen to', slip: 'Draw a slip', offer: 'Leave something',
};
const goods = (all: [string, number][]): string => all.map(([id, n]) => `${n} ${ITEMS[id].name}`).join(' and ');
const told = (act: RoomAct): string => (act.is === 'hire' ? `${stones(hirePrice(act))}, until tomorrow` : act.is === 'bed' ? stones(BED_PRICE) : act.is === 'offer' ? goods(act.goods) : '');

/** What this land has none of is not offered at all: a bed stands in a land with no market as well. */
function offered(g: Game, r: Room, act: RoomAct): boolean {
  if (!isIn(r, act) || (act.wants?.member !== undefined && !holder(r))) return false;
  if (act.season && act.season !== calendar(g.state).season && !(act.is === 'use' && moreButton(g, ctx(r), act.work).under)) return false;
  if (act.is === 'heal') return !!doorOf(r, 'market');
  if (act.is === 'cart') return !!doorOf(r, 'merchant') && !!cartsAt(g.state).length;
  if (act.is === 'dug') return !!rareOre(g.state, r.land);
  if (act.is === 'roams') return !!groundsOf(r.land).length;
  if (act.is === 'own') return act.page === 'boat' ? g.state.kept.boat.own : isUnlocked(g.state, OWNS[act.page]);
  if (act.is === 'hire') return daysKnown(g.state, r) < act.until || hired(g.state, r, act);
  if (act.is === 'viewing') return !!doorOf(r, 'auction');
  if (act.is === 'wall') return !!Math.round(g.state.player.karma) && isUnlocked(g.state, 'meridians') && isUnlocked(g.state, 'seclusion');
  if (act.is === 'water') return !cupWhy(g.state, 'fill');
  if (act.is === 'work') return !!workPay(r);
  if (act.is === 'use') return !moreButton(g, ctx(r), act.work).hide;
  return !isDoor(act.is) || !!doorOf(r, act.is);
}
const isDoor = (is: string): is is Keeps | 'sect' => is === 'sect' || Object.hasOwn(LINES, is);
/** The town's own door of this name, or the first elder's of the sect that holds the land. */
function doorOf(r: Room, is: Keeps | 'sect'): Door | null {
  if (is === 'sect') {
    const sect = SECT_BY_ID[REGION_MAP_BY_ID[r.land].heldBy ?? ''], elder = sect && eldersOf(sect.id)[0];
    return elder ? doorAt('elder', elder.id) : null;
  }
  const town = SETTLEMENT_BY_REGION[r.land];
  return town && (!VENUES.includes(is) || town.venues.includes(is as VenueKind)) ? { is, land: r.land, town, line: '' } : null;
}

/** What the town's doctor would see to, and for how much. The healing and the price are the engine's (aroundFights.ts). */
function doctorPage(s: GameState): Page {
  const hurt = wounds(s), fee = doctorFee(s.player.realm), can = s.spiritStones >= fee;
  return {
    title: 'The doctor', sub: '', notes: purse(s),
    text: hurt.length ? hurt.map((b) => `${b.name}: ${WOUNDS[b.id as WoundId].slows}.`) : ['You put out your tongue, and it is looked at for some time. There is nothing the matter with you. You may put it back.'],
    buttons: hurt.length ? [button('doctor', `Be seen to, ${stones(fee)}`, can ? 'All of it at once' : 'You have not got so much.', can)] : [],
  };
}

const holder = (r: Room): string => REGION_MAP_BY_ID[r.land].heldBy ?? '';
function lacks(s: GameState, r: Room, w: Wants): boolean {
  return (w.member !== undefined && !(s.sect.id === holder(r) && s.sect.rank >= w.member)) || s.player.realm < (w.realm ?? 0) || daysKnown(s, r) < (w.known ?? 0)
    || (!!w.skill && skillLevel(s, w.skill.id) < w.skill.level);
}
/** Under this name the day is kept on which something was laid down in this town. */
const offerId = (r: Room): string => `${r.land}:room.${r.town}.offer`;

/** Under this name the day is kept on which they ate with a family of this town. */
const mealId = (r: Room): string => `${r.land}:room.${r.town}.meal`;

type Hire = Extract<RoomAct, { is: 'hire' }>;
const hirePrice = (act: Hire): number => act.beds * BED_PRICE;
/** Under this name the day is kept on which it was hired in this town. */
const hireId = (r: Room, act: Hire): string => `${r.land}:room.${r.town}.hire.${act.craft}`;
const hired = (s: GameState, r: Room, act: Hire): boolean => metToday(s, hireId(r, act));

/** Why it cannot be done now, or empty. */
function shutNow(g: Game, r: Room, act: RoomAct): string {
  if (act.wants && lacks(g.state, r, act.wants)) return act.wants.not;
  if (act.is === 'offer') return g.state.legacy.seasonal ? RANKED : metToday(g.state, offerId(r)) ? 'You have left something here today.' : (cannotPart(g.state, act.goods.map(([itemId, qty]) => ({ itemId, qty }))) ?? '');
  if (isDoor(act.is)) return doorClosed(g, doorOf(r, act.is));
  if (act.is === 'heal') return doorClosed(g, doorOf(r, 'market'));
  if (act.is === 'cart') return doorClosed(g, doorOf(r, 'merchant'));
  if (act.is === 'viewing') return doorClosed(g, doorOf(r, 'auction'));
  if (act.is === 'hire' && g.state.legacy.seasonal) return RANKED;
  if ((act.is === 'bench' || act.is === 'hire') && !isUnlocked(g.state, `skill:${act.craft}`)) return 'You have not learned this craft yet.';
  if (act.is === 'meal') return metToday(g.state, mealId(r)) ? act.had : !Number.isNaN(r.hour) && inHours(r.hour, act.hours) ? '' : act.early;
  if (act.is === 'bless') return shrineWhy(g.state);
  if (act.is === 'use') return moreButton(g, ctx(r), act.work).why ?? '';
  if (act.is === 'work' && metToday(g.state, `${workId(r)}.paid`)) return 'You have lent a hand in this land today.';
  return '';
}

/** What comes of it, or null when that leads back to the thing itself. */
function done(g: Game, r: Room, act: RoomAct, inner: string | null): RoomCame | null {
  const s = g.state;
  if (isDoor(act.is)) {
    const door = doorOf(r, act.is)!, go = inner ?? ('opens' in act ? act.opens?.replace('{land}', r.land) : undefined);
    return go === undefined ? came({ page: doorPage(g, door, '') }) : doorPress(g, door, go);
  }
  switch (act.is) {
    // One cart in town is opened at once; with two, their list comes first.
    case 'cart': {
      const door = doorOf(r, 'merchant')!, here = cartsAt(s);
      if (inner !== null) return doorPress(g, door, inner);
      return here.length === 1 ? doorPress(g, door, `cart:${here[0].merchant.id}`) : came({ page: doorPage(g, door, '') });
    }
    case 'dug': return came({ page: { title: act.label ?? '', sub: '', ...oreTold(s, r.land), buttons: [] } });
    case 'roams': return came({ page: { title: act.label ?? '', sub: '', text: roamsTold(r.land), notes: [], buttons: [] } });
    case 'look': return came({ page: { title: act.label ?? '', sub: '', text: [act.text], notes: [], buttons: [] } });
    case 'bed': {
      const c = inner === 'sleep' ? slept(g, 'inn') : null;
      if (c) return c;
      const why = bedWhy(s, 'inn');
      return came({ page: { title: 'A bed for the night', sub: '', text: ['You wake in the morning with your strength back.'], notes: purse(s), buttons: [button('sleep', `Sleep here, ${stones(BED_PRICE)}`, why ?? '', !why)] } });
    }
    case 'heal': {
      const c = inner === 'doctor' ? doorPress(g, doorOf(r, 'market'), 'doctor') : null;
      return came({ toast: c?.toast ?? '', page: doctorPage(g.state) });
    }
    case 'own': return act.page === 'boat' ? boatPress(g, inner) : inner === null ? ownPage(g, act.page) : ownPress(g, act.page, inner);
    case 'bench': return { ...came({}), bench: act.craft };
    case 'hire': {
      if (hired(s, r, act)) return { ...came({}), bench: act.craft };
      const price = hirePrice(act), can = s.spiritStones >= price;
      const paid = inner === 'hire' && can && g.world((x) => {
        if (!noteMet(x.state, hireId(r, act))) return false;
        spendStones(x.state, price, 'Hired for the day');
        x.invalidate();
        return true;
      });
      if (paid) return { ...came({ toast: 'It is yours until tomorrow.' }), bench: act.craft };
      return came({ page: { title: act.label ?? '', sub: '', text: ['You pay, and it is yours until tomorrow, as often as you come back to it. Whoever is known in this town pays nothing.'], notes: purse(s), buttons: [button('hire', `Hire it, ${stones(price)}`, can ? '' : 'You have not got so much.', can)] } });
    }
    case 'viewing': return came({ page: viewing(s, eyeRank(eyeOf(s, `${ctx(r).place}.${act.eye}`).right), inner) });
    // "home" is the first page of all their books, which is not on this shelf.
    case 'books': {
      const c = inner === 'home' ? null : readPress(g, inner ?? (act.book ? `book:${act.book}:0` : `kind:${act.shelf}`));
      return c && { ...c, page: c.page && { ...c.page, buttons: c.page.buttons.filter((b) => b.id !== 'home') } };
    }
    case 'sit':
      // The client seats them; the page goes, as on the quiet seats.
      if (s.action?.type !== 'meditate') g.meditate();
      return came({ toast: act.says });
    case 'meal':
      g.world((x) => noteMet(x.state, mealId(r)));
      return came({ page: { title: act.label ?? '', sub: '', text: [act.says[pick(`${r.land}/${r.town}/${r.kind.id}/meal/${walkDay(s)}`, act.says.length)]], notes: [], buttons: [] } });
    case 'play': {
      const { title, acts } = act.plays[calendar(s).season], n = Math.min(acts.length - 1, Math.max(0, Math.floor(Number(inner?.split(':')[1])) || 0));
      return came({ page: { title, sub: '', text: [acts[n]], notes: [], buttons: n + 1 < acts.length ? [button(`act:${n + 1}`, 'Drink your tea, and wait for the next act')] : [] } });
    }
    case 'slip': return came({ page: { title: act.label ?? WORDS.slip!, sub: '', text: [act.slips[pick(`${r.land}/${r.town}/slip/${walkDay(s)}`, act.slips.length)]], notes: ['There is one for each day. Tomorrow it is another.'], buttons: [] } });
    case 'bless': {
      if (inner === 'bless') return g.world((x) => shrineBless(x, act.name)) ? came({ toast: act.end }) : null;
      const meal = activeMeal(s), gives = shrineGives();
      return came({ page: { title: act.label ?? act.name, sub: '', text: [act.says], buttons: [button('bless', 'Ask for it')], notes: [
        `${gives.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}, for ${duration(gives.durationSec)}. One a day, at whichever shrine.`,
        meal ? `It takes the place of ${meal.name}, which would hold for another ${duration(meal.remainingSec)}.` : 'It takes the place of a meal or a tea: whichever comes last is the one that holds.',
      ] } });
    }
    case 'offer': {
      if (inner !== 'give') return came({ page: { title: act.label ?? WORDS.offer!, sub: '', text: [act.says], notes: [], buttons: [button('give', `Leave ${goods(act.goods)}`)] } });
      const left = g.world((x) => {
        if (!noteMet(x.state, offerId(r))) return false;
        for (const [id, n] of act.goods) payAnyGrade(x.state, id, n);
        x.invalidate();
        return true;
      });
      return left ? came({ toast: plain([act.end, ...(act.gives ? g.gainAt(offerId(r), act.gives) : [])].join('\n')) }) : null;
    }
    case 'use': return morePress(g, ctx(r), act.work, inner);
    case 'wall': return inner === 'home' ? null : sitPress(g, inner ?? 'wall');
    case 'water': return g.fillCup() ? came({ toast: 'The stone cup is full.' }) : null;
    case 'work': {
      const right = rightOf(s, r, act);
      const page: Page = { title: act.label ?? WORDS.work!, sub: '', text: [act.says, right.tell], notes: [], buttons: act.among.map((x) => button(x.id, x.label)) };
      if (inner === null) return came({ page });
      if (inner !== right.id) return came({ page: { ...page, text: [act.wrong, right.tell] } });
      const pay = workPay(r)!;
      return came({ toast: plain(g.payForWork(workId(r), pay) ? `${act.end}\nYou are given ${payWords(pay)}.` : act.end) });
    }
    default: return null;
  }
}
