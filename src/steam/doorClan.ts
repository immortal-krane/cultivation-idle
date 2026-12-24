// Their family and clan: the children they raise with a Dao companion, the clan those grow into, its trading house, its
// towns, and what is sealed in its hall for the next of their blood. The website's Clan page (ui/pages/ClanPage.tsx) as
// pages. Every rule, price and refusal is the engine's (engine/systems/clan.ts, finds.ts), and every press is that page's
// button. A Dao companion is found on their own page (doorPeople.ts), and a town is rented, bought or stormed by asking its
// guard (doorWatch.ts): this page shows what is held and says where to go.
//
// Nobody can type here yet, so a child keeps the name they were born with and a clan takes the family's, which is what the
// website does when its field is left empty. What is done once, or could be paid for twice, names what it was offered for
// (the number of the next caravan, the seat they leave, this life), so one pressed again on an old page does nothing.
import {
  BANDIT_TAKE, CARAVAN_PRESTIGE_CAP, CARAVAN_SIZES, CARAVANS_MAX, CHILD_BOND_LEVEL, CHILD_MONTHS, CLAN_TIERS, CULTIVATE_AGE, GROWN_AGE, MAX_CHILDREN, PRESTIGE_PER_CARAVAN, PRESTIGE_PER_CHILD_REALM, PRESTIGE_PER_TOWN, type CaravanSize,
} from '../data/clan';
import { itemName } from '../data/itemNames';
import { ITEMS } from '../data/items';
import { realmTitle } from '../data/realms';
import { ROOT_GRADES, VARIANT_BASE } from '../data/roots';
import { SECT_BY_ID } from '../data/sects';
import { SETTLEMENT_BY_ID, SETTLEMENTS, TIERS, type SettlementDef } from '../data/settlements';
import { DAY_REAL_SEC, DAYS_PER_MONTH } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import { LAYERED } from '../engine/modifiers';
import { amount } from '../engine/numText';
import type { ChildState, GameState } from '../engine/state';
import { bloodlineDef } from '../engine/systems/bodyRoad';
import {
  ageOf, ageText, caravanBlocker, caravanSlots, caravanStake, caravanTerms, childBlocker, childCeiling, childGiftBlocker, clanLineModifiers, clanPrestige, clanTier, comesToRetake, contestableTowns, contestBlocker, dutyBlocker, familyDuelStats, familyName, foundBlocker, foundCost, garrison, grownChildren,
  holdChance, isGrown, lessonBlocker, moveCost, overseerOf, townHolder, townTribute,
} from '../engine/systems/clan';
import { partnerDef } from '../engine/systems/companions';
import { inheritance, SEAL_AT_BIRTH, sealBlocker, sealStillHeld, sealWaiting } from '../engine/systems/finds';
import { holdingTag, type ClanAsset } from '../engine/systems/foundationsClanSect';
import { regionName } from '../engine/systems/map';
import { nurtureItems } from '../engine/systems/nurture';
import { sealOrigin } from '../engine/systems/pastLifeDeeds';
import { duelPower, powerAgainst } from '../engine/systems/power';
import { queueShortOf, readQueue, removalHoldsUp } from '../engine/systems/queueProjection';
import { localDateKey } from '../engine/systems/time';
import { isUnlocked } from '../engine/systems/tutorial';
import { describeLayered, describeModifier, duration, pct } from '../ui/format';
import { powerTone } from '../ui/powerTone';
import { button, came, chronicled, LONG, plain, type Button, type Came, type Page } from './page';

const TITLE = 'Your clan';
const back = (to = 'home', label = 'Back'): Button => button(to, label);
const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
const stones = (n: number): string => `${amount(n)} spirit ${n === 1 ? 'stone' : 'stones'}`;
const purse = (s: GameState): string => `You hold ${stones(s.spiritStones)}.`;
const today = (s: GameState): number => Math.floor(s.time.worldSec / DAY_REAL_SEC);
const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
/** Days of the world, and how long that is at play. */
const days = (n: number): string => `${count(n, 'day')} of the world (${duration(n * DAY_REAL_SEC)})`;
/** A number out of a button's id, or -1. */
const whole = (t: string | undefined): number => (/^\d{1,9}$/.test(t ?? '') ? Number(t) : -1);
const townAt = (id: string | undefined): SettlementDef | null => (id && Object.hasOwn(SETTLEMENT_BY_ID, id) ? SETTLEMENT_BY_ID[id] : null);
const where = (t: SettlementDef): string => `${TIERS[t.tier].name}, ${regionName(t.regionId)}`;
const whose = (asset: ClanAsset): string => { const tag = holdingTag(asset); return `${tag.label}: ${tag.line}`; };
/** The part of a list on this page, and the button that turns to the next. */
function turn<T>(all: T[], n: number, id: (page: number) => string): { rows: T[]; more: Button[] } {
  const last = Math.max(0, Math.ceil(all.length / LONG) - 1);
  const at = Math.max(0, Math.min(n, last));
  return { rows: all.slice(at * LONG, (at + 1) * LONG), more: last ? [button(id(at === last ? 0 : at + 1), at === last ? 'Back to the first' : `More (${at + 1} of ${last + 1})`)] : [] };
}

export function clanHome(g: Game): Page {
  const s = g.state;
  if (!isUnlocked(s, 'clan')) return { title: TITLE, sub: '', text: [], notes: [`${UNLOCK_BY_KEY.clan.requirement} before you have a family to raise.`], buttons: [] };
  const c = s.clan;
  const slots = caravanSlots(s);
  const open = contestableTowns(s, wallClock()).length;
  const held = [...(c.towns.length ? [`${c.towns.length} held`] : []), ...(c.leases?.length ? [`${c.leases.length} rented`] : [])];
  return {
    title: c.founded ? plain(c.name) : TITLE, sub: c.founded ? `${clanTier(s).name}, prestige ${clanPrestige(s)}` : 'Not founded yet',
    text: c.expecting ? [onTheWay(s)] : [], notes: [],
    buttons: [
      button('family', 'Your family', familyWaits(s)),
      ...(c.founded ? [
        button('stand', 'How the clan stands', `Seated in ${townAt(c.seat ?? '')?.name ?? 'no town'}`),
        button('house', 'The trading house', c.caravans.length < slots ? `${c.caravans.length} of ${count(slots, 'caravan')} on the road` : 'Every caravan it runs is on the road'),
        button('towns:0', 'Its towns', open ? `${count(open, 'town')} of a sect you are at war with can be stormed` : held.join(', ') || 'None yet'),
        button('seal', 'Sealed for your blood', sealedNow(s) ? 'Done for this life' : 'Once a life'),
      ] : [button('found:0', 'Found a clan', foundBlocker(s, SETTLEMENTS[0].id) ?? `A seat in a town costs ${stones(foundCost(s))}`)]),
    ],
  };
}

export function clanPress(g: Game, id: string): Came {
  const s = g.state;
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (!isUnlocked(s, 'clan')) return show(clanHome(g));
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void, page: () => Page): Came => {
    const toast = chronicled(g, press);
    return show(page(), toast);
  };
  const [verb, a = '', b = '', c = '', d = '', e = ''] = id.split(':');
  switch (verb) {
    case 'family': return show(familyPage(g));
    case 'raise': return show(childBlocker(s) ? familyPage(g) : raisePage(g));
    case 'raised': return !childBlocker(s) && whole(a) === s.clan.nextUid ? pressed(() => g.decideOnChild(), () => familyPage(g)) : show(familyPage(g));
    case 'child': case 'name': case 'named': case 'teach': case 'time': case 'gifts': case 'offer': case 'hand': case 'duties': case 'duty': {
      const child = s.clan.children.find((x) => x.uid === whole(a));
      return child ? childPress(g, child, verb, b, c, show, pressed) : show(familyPage(g));
    }
  }
  if (!s.clan.founded) {
    const town = townAt(a);
    const free = !!town && !foundBlocker(s, town.id);
    if (verb === 'founded' && town && free) return pressed(() => g.foundClan(town.id, ''), () => clanHome(g));
    if (verb === 'seat' && town && free) return show(seatPage(g, town));
    return show(verb === 'found' || verb === 'seat' || verb === 'founded' ? foundPage(g, whole(a)) : clanHome(g));
  }
  switch (verb) {
    case 'stand': return show(standPage(g));
    case 'move': return show(seatStays(s) ? standPage(g) : movePage(g, whole(a)));
    case 'moveTo': case 'moved': {
      const town = townAt(verb === 'moveTo' ? a : b);
      if (!town || town.id === s.clan.seat || seatStays(s) || (verb === 'moved' && a !== s.clan.seat)) return show(standPage(g));
      return verb === 'moveTo' ? show(movingPage(g, town)) : pressed(() => g.moveClanSeat(town.id), () => standPage(g));
    }
    case 'house': return show(housePage(g));
    case 'again': {
      const cv = s.clan.caravans.find((x) => x.id === whole(a));
      if (cv && overseerOf(s) && (b === 'on' || b === 'off') && !!cv.again !== (b === 'on')) g.setCaravanAgain(cv.id, b === 'on');
      return show(housePage(g));
    }
    case 'to': return show(roadsPage(g, whole(a)));
    case 'load': case 'riders': case 'send': {
      const given = verb === 'send' ? [b, c, d, e] : [a, b, c, d];
      const load = loaded(s, given);
      if (!load) return show(roadsPage(g, 0));
      if (verb === 'riders') return show(ridersPage(g, load));
      // One who was to ride, or who runs the house, may be busy elsewhere since: then they look at it again.
      if (verb === 'load' || whole(a) !== s.clan.nextCaravan || keyOf(load) !== given.join(':') || caravanBlocker(s, load.to, load.size, load.rider)) return show(verb === 'send' && whole(a) !== s.clan.nextCaravan ? housePage(g) : loadPage(g, load));
      return pressed(() => g.sendCaravan(load.to, load.size, load.rider, load.again), () => housePage(g));
    }
    case 'towns': return show(townsPage(g, whole(a)));
    case 'town': return show(townPage(g, townAt(a)));
    case 'sects': return show(sectsPage(g, whole(a)));
    case 'seal': return show(sealPage(g));
    case 'sealing': case 'sealed': {
      const text = verb === 'sealing' ? a : b;
      const n = Number(text);
      // Late purses run past what a whole number holds, so the amount is read back as it was written ("1e+25").
      const fair = Number.isInteger(n) && String(n) === text && !sealBlocker(s, n) && (verb === 'sealing' || whole(a) === s.legacy.lives);
      if (!fair) return show(sealPage(g));
      return verb === 'sealing' ? show(sealingPage(g, n)) : pressed(() => g.sealInheritance(n), () => sealPage(g));
    }
    default: return show(clanHome(g));
  }
}

type Show = (page: Page, toast?: string) => Came;
type Pressed = (press: () => void, page: () => Page) => Came;

// ---- The family

function onTheWay(s: GameState): string {
  return `A child is on the way: in ${days(Math.max(0, (s.clan.expecting?.dueDay ?? 0) - today(s)))}.`;
}
const afternoonHad = (c: ChildState): boolean => c.timeDate === localDateKey(wallClock());
/** What waits for them among their children, or how many there are. */
function familyWaits(s: GameState): string {
  const kids = s.clan.children;
  if (!kids.length) return s.clan.expecting ? 'A child is on the way' : (childBlocker(s) ?? 'You could raise a child together');
  const now = wallClock();
  const n = [
    [kids.filter((c) => !c.named).length, 'to name'], [kids.filter((c) => !lessonBlocker(s, c.uid, now)).length, 'to teach today'], [kids.filter((c) => !afternoonHad(c)).length, 'to spend an afternoon with'],
  ] as const;
  return [count(kids.length, 'child', 'children'), ...n.filter(([many]) => many).map(([many, what]) => `${many} ${what}`)].join(', ');
}

function familyPage(g: Game): Page {
  const s = g.state;
  const why = childBlocker(s);
  const kids = s.clan.children;
  return {
    title: 'Your family', sub: kids.length ? count(kids.length, 'child', 'children') : '',
    text: s.clan.expecting ? [onTheWay(s)] : [],
    notes: [
      ...(s.clan.expecting || !kids.length ? [] : [whose({ kind: 'child' })]),
      ...(!s.clan.expecting && why && (!s.companions.partner || why.startsWith('Your bond')) ? [`With your Dao companion, once your bond reaches level ${CHILD_BOND_LEVEL}, you can raise a child together. See to that among those who walk with you.`] : []),
    ],
    buttons: [
      ...kids.map((c) => button(`child:${c.uid}`, plain(c.name), `${capital(ageText(s, c))}. ${cultivates(s, c) ? cultivation(c) : 'Too young to cultivate'}${c.named ? '' : '. To be named'}`)),
      ...(s.clan.expecting ? [] : [button('raise', 'Raise a child together', why ?? '', !why)]),
      back(),
    ],
  };
}

function raisePage(g: Game): Page {
  const s = g.state;
  return {
    title: 'Raise a child together', sub: `With ${partnerDef(s)?.name ?? 'your Dao companion'}`, text: [`In ${CHILD_MONTHS} months of the world (${duration(CHILD_MONTHS * DAYS_PER_MONTH * DAY_REAL_SEC)}), they will be here.`],
    notes: [`Up to ${MAX_CHILDREN}, a couple of years apart. A year of the world is a day of yours. A child cultivates from ${CULTIVATE_AGE} and is grown at ${GROWN_AGE}.`],
    buttons: [back('family', 'Not now'), button(`raised:${s.clan.nextUid}`, 'Raise a child together')],
  };
}

// ---- One child

const cultivates = (s: GameState, c: ChildState): boolean => ageOf(s, c) >= CULTIVATE_AGE;
const cultivation = (c: ChildState): string => `${realmTitle(c.realm)}, ${Math.floor(c.progress * 100)}%`;
/** An element as a child's root has it: a variant root's is the mutated one (the website's rule). */
function elementName(c: ChildState, e: string): string {
  const name = (c.grade === 'variant' && Object.entries(VARIANT_BASE).find(([, base]) => base === e)?.[0]) || e;
  return capital(name);
}
function dutyWords(c: ChildState): string {
  return c.duty === 'escort' ? 'Riding with a caravan' : c.duty === 'overseer' ? 'Running the trading house' : c.duty === 'guard' ? `Guarding ${townAt(c.guardTown ?? '')?.name ?? 'a town'}` : 'Cultivating, half again as fast';
}

function childPress(g: Game, c: ChildState, verb: string, b: string, more: string, show: Show, pressed: Pressed): Came {
  const s = g.state;
  const uid = c.uid;
  const now = wallClock();
  const its = (): Page => childPage(g, c);
  switch (verb) {
    case 'name': return show(c.named ? its() : namePage(c));
    case 'named': {
      if (c.named) return show(its());
      g.nameChild(uid, c.name);
      return show(its(), c.named ? `${plain(c.name)} it is.` : '');
    }
    case 'teach': return lessonBlocker(s, uid, now) ? show(its()) : pressed(() => g.teachChild(uid), its);
    case 'time': return afternoonHad(c) ? show(its()) : pressed(() => g.spendTimeWithChild(uid), its);
    case 'gifts': return show(giftsPage(g, c, whole(b)));
    case 'offer': case 'hand': {
      // Only what the website lists: the engine would also take something they have locked away.
      if (!nurtureItems(s).includes(b)) return show(giftsPage(g, c, 0));
      if (verb === 'offer' || childGiftBlocker(s, uid, b, now)) return show(offerPage(g, c, b));
      return pressed(() => g.giveToChild(uid, b), its);
    }
    case 'duties': return show(dutiesPage(g, c, whole(b)));
    case 'duty': {
      const to = b === 'guard' ? (townAt(more)?.id ?? null) : null;
      // The engine takes any word for a duty, so only the website's three are passed on.
      if ((b !== 'cultivate' && b !== 'overseer' && b !== 'guard') || (c.duty === b && c.guardTown === to) || dutyBlocker(s, uid, b, to)) return show(dutiesPage(g, c, 0));
      return pressed(() => g.setChildDuty(uid, b, to), its);
    }
    default: return show(its());
  }
}

function childPage(g: Game, c: ChildState): Page {
  const s = g.state;
  const now = wallClock();
  const blood = bloodlineDef(s, c.trait);
  const lesson = lessonBlocker(s, c.uid, now);
  const had = afternoonHad(c);
  const gift = nurtureItems(s)[0];
  return {
    title: plain(c.name), sub: `Your ${c.gender === 'male' ? 'son' : 'daughter'}, ${ageText(s, c)}`,
    text: [`${ROOT_GRADES[c.grade].name}: ${c.elements.map((e) => elementName(c, e)).join(', ')}.${blood ? ` Inherited ${blood.trait.name} from the ${blood.name}.` : ''}`],
    notes: [
      cultivates(s, c) ? `${cultivation(c)}.${c.realm >= childCeiling(s) && c.progress >= 0.999 ? ' A child stops one realm below yours, and goes on when you break through.' : ''}` : `Too young to cultivate. From ${CULTIVATE_AGE}.`,
      `Closeness ${Math.round(c.closeness)} of 100.`,
    ],
    buttons: [
      ...(c.named ? [] : [button(`name:${c.uid}`, 'Name them')]),
      button(`teach:${c.uid}`, 'Teach', lesson ?? 'Once a day: moves their cultivation on and brings them closer to you', !lesson),
      button(`time:${c.uid}`, 'Spend the afternoon', had ? 'Tomorrow' : 'Closeness, once a day', !had),
      ...(gift ? [button(`gifts:${c.uid}:0`, 'Give them something', childGiftBlocker(s, c.uid, gift, now) ?? 'Once a day')] : []),
      ...(isGrown(s, c) ? [button(`duties:${c.uid}:0`, 'Their duty', dutyWords(c), c.duty !== 'escort')] : []),
      back('family'),
    ],
  };
}

function namePage(c: ChildState): Page {
  return {
    title: 'Name them', sub: '', text: [`They were born ${plain(c.name)}. Keep that name?`], notes: ['A child is named once, and you cannot write a name of your own here yet.'],
    buttons: [back(`child:${c.uid}`, 'Not now'), button(`named:${c.uid}`, `Name them ${plain(c.name)}`)],
  };
}

function giftsPage(g: Game, c: ChildState, n: number): Page {
  const s = g.state;
  const all = nurtureItems(s);
  if (!all.length) return childPage(g, c);
  const { rows, more } = turn(all, n, (p) => `gifts:${c.uid}:${p}`);
  return {
    title: `Something for ${plain(c.name)}`, sub: '', text: [], notes: [childGiftBlocker(s, c.uid, rows[0], wallClock()) ?? `Once a day. It helps them on, and they will remember it.${isGrown(s, c) ? '' : ' It gives a child not yet grown a year of growing.'}`],
    buttons: [...rows.map((id) => button(`offer:${c.uid}:${id}`, `${itemName(id)} (${amount(s.bank[id])})`)), ...more, back(`child:${c.uid}`)],
  };
}

function offerPage(g: Game, c: ChildState, item: string): Page {
  const s = g.state;
  const why = childGiftBlocker(s, c.uid, item, wallClock());
  const reading = readQueue(s);
  const queue = removalHoldsUp(s, item, 1, reading)
    ? 'Your queue is counting on this one: give it and a queued craft waits.'
    : queueShortOf(s, item, reading) ? 'A queued craft is already short of this; the gift does not make it wait longer.' : '';
  return {
    title: `Give ${plain(c.name)} ${itemName(item)}?`, sub: '', text: [plain(ITEMS[item].description)], notes: [why ?? `You have ${amount(s.bank[item])}. One is given, and gone.`, ...(!why && queue ? [queue] : [])],
    buttons: [back(`gifts:${c.uid}:0`, 'Keep it'), button(`hand:${c.uid}:${item}`, 'Give it', '', !why)],
  };
}

function dutiesPage(g: Game, c: ChildState, n: number): Page {
  const s = g.state;
  if (!isGrown(s, c) || c.duty === 'escort') return childPage(g, c);
  const overseer = overseerOf(s);
  const { rows, more } = turn(s.clan.towns.filter((t) => c.duty !== 'guard' || c.guardTown !== t.id), n, (p) => `duties:${c.uid}:${p}`);
  return {
    title: `A duty for ${plain(c.name)}`, sub: dutyWords(c), text: [],
    notes: [
      ...(overseer && overseer.uid !== c.uid ? [`${plain(overseer.name)} runs the trading house.`] : []),
      ...(c.duty === 'overseer' && s.clan.caravans.some((x) => x.again) ? ['With nobody running the trading house, no caravan goes out again by itself.'] : []),
    ],
    buttons: [
      ...(c.duty === 'cultivate' ? [] : [button(`duty:${c.uid}:cultivate`, 'Cultivating', 'Half again as fast')]),
      ...(s.clan.founded && !overseer ? [button(`duty:${c.uid}:overseer`, 'Running the trading house', 'They can send a caravan out again each time it comes home')] : []),
      ...rows.map((t) => button(`duty:${c.uid}:guard:${t.id}`, `Guarding ${townAt(t.id)?.name ?? t.id}`, mayFall(s, t) ? `It holds ${pct(holdChance(s, t.id))} of the time as it is` : 'No sect comes for it')),
      ...more, back(`child:${c.uid}`),
    ],
  };
}

// ---- Founding it

const defaultName = (s: GameState): string => `${plain(familyName(s))} Clan`;

function foundPage(g: Game, n: number): Page {
  const s = g.state;
  const cost = foundCost(s);
  const page: Page = {
    title: 'Found a clan', sub: stones(cost), notes: [],
    text: ['A clan needs a child of your blood and a seat in a town. Its trading house sends caravans from there, and in a war it can take the towns a sect holds.'], buttons: [back()],
  };
  if (foundBlocker(s, SETTLEMENTS[0].id)) {
    const child = s.clan.children.length > 0;
    page.notes = [
      `${child ? 'You have' : 'You need'} a child of your blood.${!child && s.clan.expecting ? ' One is on the way.' : ''}`,
      `${s.spiritStones >= cost ? 'You have' : 'You need'} ${stones(cost)}. ${purse(s)}`,
    ];
    return page;
  }
  const { rows, more } = turn(SETTLEMENTS, n, (p) => `found:${p}`);
  return { ...page, notes: ['Which town is its seat?'], buttons: [...rows.map((t) => button(`seat:${t.id}`, t.name, where(t))), ...more, back()] };
}

function seatPage(g: Game, t: SettlementDef): Page {
  const s = g.state;
  const cost = stones(foundCost(s));
  return {
    title: `The ${defaultName(s)}`, sub: `Seated in ${t.name}`, text: [`Found the ${defaultName(s)}, with its seat in ${t.name}, for ${cost}?`],
    notes: ['It takes your family’s name, and keeps it. You cannot write one of your own here yet.', 'The seat can be moved later, for spirit stones.', purse(s)],
    buttons: [back('found:0', 'Not now'), button(`founded:${t.id}`, `Found the clan, ${cost}`)],
  };
}

// ---- How it stands, and its seat

/** Why the seat stays where it is, or null. The page's own guards, which the engine keeps too without a word. */
const seatStays = (s: GameState): string | null => (s.clan.caravans.length ? 'Not while caravans are on the road.' : s.spiritStones < moveCost(s) ? `It costs ${stones(moveCost(s))}.` : null);

function standPage(g: Game): Page {
  const s = g.state;
  const tier = clanTier(s);
  const next = CLAN_TIERS.find((t) => t.prestige > clanPrestige(s));
  const caravans = s.clan.caravansHome * PRESTIGE_PER_CARAVAN;
  const line = clanLineModifiers(s);
  const old = s.legacy.clanLine;
  const stays = seatStays(s);
  return {
    title: plain(s.clan.name), sub: `${tier.name}, prestige ${clanPrestige(s)}`,
    text: [`Seated in ${townAt(s.clan.seat ?? '')?.name ?? 'no town'}.${tier.modifiers.length ? ` Its standing gives you ${tier.modifiers.map((m) => (LAYERED.has(m.key) ? describeLayered : describeModifier)(m.key, m.value)).join(', ')}.` : ''}`],
    notes: [
      `Children’s realms ${s.clan.children.reduce((n, c) => n + c.realm, 0) * PRESTIGE_PER_CHILD_REALM}, towns held ${s.clan.towns.length * PRESTIGE_PER_TOWN}, caravans ${Math.min(CARAVAN_PRESTIGE_CAP, caravans)} of ${CARAVAN_PRESTIGE_CAP}${caravans >= CARAVAN_PRESTIGE_CAP ? ' (full)' : ''}.${next ? ` ${next.name} at ${next.prestige}.` : ''}`,
      ...(line.length && old ? [`You were born into it: a past life of yours raised it to ${(CLAN_TIERS[old.tier] ?? CLAN_TIERS[0]).name.toLowerCase()}. Its blood gives you ${line.map((m) => describeModifier(m.key, m.value)).join(', ')}.`] : []),
      'When this life ends, the next is born into the clan: its name and seat stand, and the higher you raise it, the stronger the blood it leaves you. The children, towns and caravans stay with this life.',
    ],
    buttons: [button('move:0', 'Move the seat', stays ?? stones(moveCost(s)), !stays), back()],
  };
}

function movePage(g: Game, n: number): Page {
  const s = g.state;
  const { rows, more } = turn(SETTLEMENTS.filter((t) => t.id !== s.clan.seat), n, (p) => `move:${p}`);
  return { title: 'Move the seat', sub: stones(moveCost(s)), text: ['To which town?'], notes: [], buttons: [...rows.map((t) => button(`moveTo:${t.id}`, t.name, where(t))), ...more, back('stand', 'Leave it where it is')] };
}

function movingPage(g: Game, t: SettlementDef): Page {
  const s = g.state;
  const cost = stones(moveCost(s));
  return {
    title: `Move the seat to ${t.name}`, sub: cost, text: ['Caravans set out from the seat, so every road is measured from there.'], notes: [purse(s)],
    buttons: [back('stand', 'Not now'), button(`moved:${s.clan.seat}:${t.id}`, `Move it, ${cost}`)],
  };
}

// ---- The trading house

/** A caravan being loaded: where to, how much, who rides along, and whether it goes out again. */
interface Load { to: string; size: CaravanSize; rider: number | null; again: boolean }
const keyOf = (l: Load): string => `${l.to}:${l.size}:${l.rider ?? '-'}:${l.again ? 'on' : 'off'}`;
/** Grown children who could ride along: the website's list. */
const riders = (s: GameState): ChildState[] => grownChildren(s).filter((c) => c.duty !== 'escort' && c.duty !== 'overseer');
/** The load a button's id names, without what is no longer so, or null when it goes nowhere. */
function loaded(s: GameState, [to, size, rider, again]: string[]): Load | null {
  const town = townAt(to);
  const goods = CARAVAN_SIZES.find((x) => x.id === size);
  if (!town || town.id === s.clan.seat || !goods) return null;
  return { to: town.id, size: goods.id, rider: riders(s).find((c) => c.uid === whole(rider))?.uid ?? null, again: again === 'on' && !!overseerOf(s) };
}
/** The road there and back in time, what it earns, and the danger. */
function roadWords(s: GameState, to: string, escorted: boolean): string {
  const t = caravanTerms(s, to, escorted);
  return Number.isFinite(t.days) ? `Away ${duration(t.days * DAY_REAL_SEC)}, a profit of ${pct(t.profit)}, bandits ${pct(t.bandits)} of the time` : 'No road goes there';
}

function housePage(g: Game): Page {
  const s = g.state;
  const slots = caravanSlots(s);
  const overseer = overseerOf(s);
  const out = s.clan.caravans;
  const lines = out.map((cv) => {
    const rode = s.clan.children.find((c) => c.uid === cv.escort);
    return { cv, line: `To ${townAt(cv.to)?.name ?? 'a town'}, ${stones(cv.stake)} of goods${rode ? `, with ${plain(rode.name)}` : ''}. Back in ${duration(Math.max(0, cv.back - today(s)) * DAY_REAL_SEC)}` };
  });
  const full = out.length >= slots;
  return {
    title: 'The trading house', sub: `${out.length} of ${count(slots, 'caravan')} on the road`,
    text: out.length ? [] : ['Caravans carry goods from the seat to another town’s market and come home with the takings.'],
    notes: [
      ...(overseer ? [`${plain(overseer.name)} runs the house, and can send a caravan out again each time it comes home.`] : lines.map((x) => `${x.line}.`)),
      ...(slots < CARAVANS_MAX ? [`It runs one caravan more for each town you hold or rent, up to ${CARAVANS_MAX}.`] : []),
      ...(out.length ? [whose({ kind: 'caravan' })] : []),
    ],
    buttons: [
      button('to:0', 'Send a caravan', full ? 'Every caravan the house runs is on the road.' : '', !full),
      ...(overseer ? lines.map(({ cv, line }) => button(`again:${cv.id}:${cv.again ? 'off' : 'on'}`, cv.again ? 'Keep this one home when it is back' : 'Send this one again when it is back', line)) : []),
      back(),
    ],
  };
}

function roadsPage(g: Game, n: number): Page {
  const s = g.state;
  if (s.clan.caravans.length >= caravanSlots(s)) return housePage(g);
  const { rows, more } = turn(SETTLEMENTS.filter((t) => t.id !== s.clan.seat), n, (p) => `to:${p}`);
  return {
    title: 'Send a caravan', sub: `From ${townAt(s.clan.seat ?? '')?.name ?? 'the seat'}`, text: ['To which market?'], notes: [],
    buttons: [...rows.map((t) => button(`load:${keyOf({ to: t.id, size: 'train', rider: null, again: false })}`, t.name, roadWords(s, t.id, false))), ...more, back('house')],
  };
}

function loadPage(g: Game, l: Load): Page {
  const s = g.state;
  const why = caravanBlocker(s, l.to, l.size, l.rider);
  const stake = caravanStake(s, l.size);
  const rider = s.clan.children.find((c) => c.uid === l.rider);
  const overseer = overseerOf(s);
  const change = (c: Partial<Load>): string => keyOf({ ...l, ...c });
  return {
    title: `A caravan to ${townAt(l.to)?.name ?? 'a town'}`, sub: `${CARAVAN_SIZES.find((x) => x.id === l.size)?.name}, ${stones(stake)} of goods`, text: [`${roadWords(s, l.to, !!rider)}.`],
    notes: [
      `Bandits who catch it take ${pct(BANDIT_TAKE)} of what it carries.`,
      ...(rider ? [`${plain(rider.name)} rides along${rider.duty === 'guard' ? `, and leaves ${townAt(rider.guardTown ?? '')?.name ?? 'their town'} unguarded` : ''}.`] : []),
      ...(l.again && overseer ? [`It goes out again each time it comes home. ${plain(overseer.name)} sees to it.`] : []),
      purse(s),
    ],
    buttons: [
      button(`send:${s.clan.nextCaravan}:${keyOf(l)}`, 'Send the caravan', why ?? `It carries ${stones(stake)} of yours`, !why),
      ...CARAVAN_SIZES.filter((x) => x.id !== l.size).map((x) => button(`load:${change({ size: x.id })}`, `${x.name} instead`, stones(caravanStake(s, x.id)))),
      ...(rider || riders(s).length ? [button(`riders:${keyOf(l)}`, 'Who rides along', rider ? plain(rider.name) : 'Nobody. A grown child keeps most bandits off')] : []),
      ...(overseer ? [button(`load:${change({ again: !l.again })}`, l.again ? 'Send it only once' : 'Send it again each time it comes home')] : []),
      back('to:0', 'Another town'), back('house', 'Not now'),
    ],
  };
}

function ridersPage(g: Game, l: Load): Page {
  const s = g.state;
  const all = riders(s).filter((c) => c.uid !== l.rider);
  return {
    title: 'Who rides along', sub: `To ${townAt(l.to)?.name ?? 'a town'}`, text: ['A grown child riding along keeps most bandits off.'], notes: all.length ? [] : ['No other grown child is free to ride.'],
    buttons: [
      ...all.map((c) => button(`load:${keyOf({ ...l, rider: c.uid })}`, plain(c.name), dutyWords(c))),
      ...(l.rider === null ? [] : [button(`load:${keyOf({ ...l, rider: null })}`, 'Nobody', roadWords(s, l.to, false))]),
      back(`load:${keyOf(l)}`),
    ],
  };
}

// ---- Its towns. They are rented, bought and stormed at their own gate (doorWatch.ts)

const GATE = 'A town is rented, bought or stormed in the town itself: ask the guard who keeps its request board what threatens it.';
const mayFall = (s: GameState, t: { id: string; bought?: boolean }): boolean => !t.bought && !!townHolder(t.id) && comesToRetake(s, townHolder(t.id)!);
const holderOf = (id: string): string => SECT_BY_ID[townHolder(id) ?? '']?.name ?? 'a sect';

function townsPage(g: Game, n: number): Page {
  const s = g.state;
  const c = s.clan;
  const all = [
    ...contestableTowns(s, wallClock()).map((t) => ({ id: t.id, under: `Held by the ${holderOf(t.id)}, and you are at war` })),
    ...c.towns.map((t) => ({ id: t.id, under: `${t.bought ? 'Bought outright' : `Taken from the ${holderOf(t.id)}`}. ${stones(townTribute(s, t.id))} a day` })),
    // One rented from a sect they are at war with is on the list already.
    ...(c.leases ?? []).map((l) => ({ id: l.id, under: `Rented. ${stones(townTribute(s, l.id))} a day` })),
  ].filter((t, i, list) => list.findIndex((x) => x.id === t.id) === i);
  const { rows, more } = turn(all, n, (p) => `towns:${p}`);
  return {
    title: 'The clan’s towns', sub: `${c.towns.length} held, ${(c.leases ?? []).length} rented`, text: all.length ? [] : ['The clan holds no town yet. A town held pays a tribute every day.'], notes: [GATE],
    buttons: [...rows.map((t) => button(`town:${t.id}`, townAt(t.id)?.name ?? t.id, t.under)), ...more, button('sects:0', 'Towns the sects hold'), back()],
  };
}

function townPage(g: Game, t: SettlementDef | null): Page {
  const s = g.state;
  if (!t) return townsPage(g, 0);
  const held = s.clan.towns.find((x) => x.id === t.id);
  const lease = (s.clan.leases ?? []).find((x) => x.id === t.id);
  const open = contestableTowns(s, wallClock()).some((x) => x.id === t.id);
  if (!held && !lease && !open) return townsPage(g, 0);
  const pays = `It pays ${stones(townTribute(s, t.id))} a day.`;
  const page: Page = { title: t.name, sub: where(t), text: [], notes: [], buttons: [back('towns:0')] };
  if (held) {
    const guards = s.clan.children.filter((c) => c.duty === 'guard' && c.guardTown === t.id).map((c) => plain(c.name));
    page.text.push(`${held.bought ? 'Bought outright.' : `Taken from the ${holderOf(t.id)}.`} ${pays}`);
    if (mayFall(s, held)) page.notes.push(`Once a month its old sect may come for it, and it holds ${pct(holdChance(s, t.id))} of the time. Children set to guard it make it hold.`);
    else if (!held.bought) page.notes.push(`The ${holderOf(t.id)} answers to your sect and will not come for it.`);
    if (guards.length) page.notes.push(`Guarded by ${guards.join(', ')}.`);
    page.notes.push(whose({ kind: 'town', bought: held.bought }));
  }
  if (lease) page.text.push(`Rented for ${days(Math.max(0, lease.untilDay - today(s)))} more. ${pays} It adds no prestige.`);
  if (open) {
    const us = familyDuelStats(g);
    const commander = garrison(s, t.id)[2].stats;
    page.text.push(`You are at war with the ${holderOf(t.id)}, and its town can be stormed: two guards and its commander, one after another, with your grown children at your side.`);
    page.notes.push(`Its commander, against you and your family, is ${powerTone(powerAgainst(us, commander, false).theirs, duelPower(us).power).word}.`, contestBlocker(s, t.id, wallClock()) ?? 'Go there, and ask the guard who keeps its request board.');
  }
  return page;
}

function sectsPage(g: Game, n: number): Page {
  const s = g.state;
  const { rows, more } = turn(SETTLEMENTS.filter((t) => townHolder(t.id) && !s.clan.towns.some((x) => x.id === t.id)), n, (p) => `sects:${p}`);
  return {
    title: 'Towns the sects hold', sub: '', text: ['While you are at war with a sect, through your own sect or your sect’s war of the week, its town can be stormed.'],
    notes: rows.length ? rows.map((t) => `${t.name}: the ${holderOf(t.id)}.`) : ['The clan holds every one of them.'], buttons: [...more, back('towns:0')],
  };
}

// ---- Sealed in its hall

const sealedNow = (s: GameState): boolean => inheritance(s).sealed?.life === s.legacy.lives;
/** Parts of what they hold, the most the hall takes first. The website lets one write any amount up to that. */
const PARTS: [string, number][] = [['Half of what you hold', 0.5], ['A quarter of it', 0.25], ['A tenth of it', 0.1]];

function sealPage(g: Game): Page {
  const s = g.state;
  const now = inheritance(s).sealed;
  const waiting = sealWaiting(s);
  const { held, next } = sealStillHeld(s);
  const origin = waiting ? sealOrigin(s, waiting.life) : null;
  const seen = new Set<number>();
  const parts = PARTS.map(([label, share]) => ({ label, n: Math.floor(s.spiritStones * share) })).filter(({ n }) => !sealBlocker(s, n) && !seen.has(n) && seen.add(n));
  return {
    title: 'Sealed for your blood', sub: `In the hall of the ${plain(s.clan.name)}`,
    text: sealedNow(s) && now ? [`${stones(now.stones)} are sealed for the next of your blood, the last of them to be opened at ${realmTitle(now.realm)}.`] : [`Seal up to half of what you hold in the clan’s hall, once a life. The next of your blood takes ${pct(SEAL_AT_BIRTH)} of it at birth and more at each realm they reach, the last at the realm you are in now, ${realmTitle(s.player.realm)}.`],
    notes: [
      ...(waiting ? [`${stones(held)} still sealed by life ${waiting.life}. ${next.length ? `The next part opens to you at ${realmTitle(next[0].realm)}: ${stones(next[0].stones)}${next.length > 1 ? `, and the last at ${realmTitle(waiting.realm)}` : ''}.` : ''}`.trim()] : []),
      ...(origin ? [plain(origin)] : []),
      sealedNow(s) ? 'You have sealed this life’s inheritance already.' : parts.length ? purse(s) : (sealBlocker(s, 1) ?? purse(s)),
    ],
    buttons: [...parts.map(({ label, n }) => button(`sealing:${n}`, label, stones(n))), back()],
  };
}

function sealingPage(g: Game, n: number): Page {
  const s = g.state;
  const { held } = sealStillHeld(s);
  return {
    title: `Seal ${stones(n)}`, sub: 'For the next of your blood', text: ['They are gone from this life, and it is done once a life.'],
    notes: [...(held > 0 ? [`What an earlier life sealed is sealed again with them: the ${stones(held)} still to come would no longer open to you in this life.`] : []), purse(s)],
    buttons: [back('seal', 'Keep them'), button(`sealed:${s.legacy.lives}:${n}`, 'Seal them')],
  };
}
