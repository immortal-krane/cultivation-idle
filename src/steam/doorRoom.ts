// The page of a thing in an ordinary building (rooms/types.ts): what one sees, and the pages the game has already behind it: the
// town's market, its board, a bed, a shelf of books. It adds no price and no reward but a small pay for a hand lent, once a day
// in the whole land. A button's id is "do:<which of the thing's acts>", with the inner page's own buttons after a ">".
import { REGION_MAP_BY_ID } from '../data/map';
import { eldersOf } from '../data/sectElders';
import { SECT_BY_ID } from '../data/sects';
import { SETTLEMENT_BY_REGION, type VenueKind } from '../data/settlements';
import { BED_PRICE } from '../data/steamCrafts';
import type { Game } from '../engine/game';
import { metToday } from '../engine/systems/known';
import { payWords } from '../engine/systems/knownGive';
import { bedWhy, cupWhy } from '../engine/systems/steamHome';
import { isUnlocked } from '../engine/systems/tutorial';
import { purse, stones } from './doorAuction';
import { slept } from './doorCraft';
import { readPress } from './doorRead';
import { sitPress } from './doorSit';
import { doorAt, doorClosed, doorPage, doorPress, LINES, under, type Door, type Keeps } from './doors';
import { hear, hearButton } from './living/run';
import { button, came, plain, refused, type Button, type Came, type Near, type Page } from './page';
import { homesId, mayUse, rightOf, roomAt, sayOf, STORY_DAYS, daysKnown, storyOf, workId, workPay, type Room } from './rooms/run';
import type { RoomAct } from './rooms/types';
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
      return [button(`do:${i}`, act.label ?? shown?.label ?? WORDS[act.is] ?? '', why || shown?.under || told(act), !why)];
    }).concat(hearsay(r) ? hearButton(s, innId(r), r.land) : []) : [],
  };
}

const WORDS: Partial<Record<RoomAct['is'], string>> = {
  ...LINES, bed: 'Ask for a bed', sect: 'Speak with whoever keeps the hall', sit: 'Sit down and cultivate', wall: 'Face the wall', water: 'Fill the stone cup', work: 'Lend a hand', books: 'Take one down',
};
const told = (act: RoomAct): string => (act.is === 'bed' ? stones(BED_PRICE) : '');

/** What this land has none of is not offered at all: a bed stands in a land with no market as well. */
function offered(g: Game, r: Room, act: RoomAct): boolean {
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

/** Why it cannot be done now, or empty. */
function shutNow(g: Game, r: Room, act: RoomAct): string {
  if (isDoor(act.is)) return doorClosed(g, doorOf(r, act.is));
  if (act.is === 'bench' && !isUnlocked(g.state, `skill:${act.craft}`)) return 'You have not learned this craft yet.';
  if (act.is === 'use') return moreButton(g, ctx(r), act.work).why ?? '';
  if (act.is === 'work' && metToday(g.state, `${workId(r)}.paid`)) return 'You have lent a hand in this land today.';
  return '';
}

/** What comes of it, or null when that leads back to the thing itself. */
function done(g: Game, r: Room, act: RoomAct, inner: string | null): RoomCame | null {
  const s = g.state;
  if (isDoor(act.is)) { const door = doorOf(r, act.is)!; return inner === null ? came({ page: doorPage(g, door, '') }) : doorPress(g, door, inner); }
  switch (act.is) {
    case 'bed': {
      const c = inner === 'sleep' ? slept(g, 'inn') : null;
      if (c) return c;
      const why = bedWhy(s, 'inn');
      return came({ page: { title: 'A bed for the night', sub: '', text: ['You wake in the morning with your strength back.'], notes: purse(s), buttons: [button('sleep', `Sleep here, ${stones(BED_PRICE)}`, why ?? '', !why)] } });
    }
    case 'bench': return { ...came({}), bench: act.craft };
    // "home" is the first page of all their books, which is not on this shelf.
    case 'books': {
      const c = inner === 'home' ? null : readPress(g, inner ?? (act.book ? `book:${act.book}:0` : `kind:${act.shelf}`));
      return c && { ...c, page: c.page && { ...c.page, buttons: c.page.buttons.filter((b) => b.id !== 'home') } };
    }
    case 'sit':
      // The client seats them; the page goes, as on the quiet seats.
      if (s.action?.type !== 'meditate') g.meditate();
      return came({ toast: act.says });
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
