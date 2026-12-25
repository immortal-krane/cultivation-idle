// The doors of the Steam world: who, of the people already standing in it, keeps a counter, a kitchen, a teahouse, the
// town's request board or a sect's hall, and which page they open (docs/STEAM-WORLD-EXPANSION-PLAN.html, "Doors first").
//
// It adds no rule, price or reward. Each door is a page of the website's (the town's sheet, the Sects page), open when that
// page is open there and shut for the reasons it is shut there. One thing is asked besides: the engine trades in the land
// the save counts them in, so somebody who walked over a border is asked for the journey first, as at every other place.
import { REGION_MAP_BY_ID } from '../data/map';
import { ELDER_BY_ID, ELDERS } from '../data/sectElders';
import { isUpperSect, SECT_BY_ID, type SectDef } from '../data/sects';
import { SETTLEMENT_BY_REGION, type SettlementDef, type VenueKind } from '../data/settlements';
import { UNLOCK_BY_KEY, type PageKey } from '../data/unlocks';
import type { Game } from '../engine/game';
import { maskShut } from '../engine/systems/maskFace';
import { tradeBlocker } from '../engine/systems/settlement';
import { invasionsOpen } from '../engine/systems/invasion';
import { currentSect } from '../engine/systems/sect';
import { isUnlocked } from '../engine/systems/tutorial';
import { artsHome, artsPress } from './doorArts';
import { auctionHome, auctionPress } from './doorAuction';
import { bagHome, bagPress } from './doorBag';
import { beastHome, beastPress } from './doorBeast';
import { bodyHome, bodyPress } from './doorBody';
import { bossHome, bossPress } from './doorBoss';
import { clanHome, clanPress } from './doorClan';
import { deedsHome, deedsPress } from './doorDeeds';
import { handsHold, handsHome, handsPress } from './doorCraft';
import { delveHome, delvePress } from './doorDelve';
import { feastHome, feastPress } from './doorFeast';
import { fightHome, fightPress } from './doorFight';
import { guHome, guPress } from './doorGu';
import { hiddenHome, hiddenPress } from './doorHidden';
import { homeHome, homePress } from './doorHome';
import { lineHome, linePress } from './doorLine';
import { merchantHome, merchantPress } from './doorMerchant';
import { ownSectHome, ownSectPress } from './doorOwnSect';
import { peopleHome, peoplePress } from './doorPeople';
import { readHome, readPress } from './doorRead';
import { sectHome, sectPress } from './doorSect';
import { sitHome, sitPress } from './doorSit';
import { soulHome, soulPress } from './doorSoul';
import { townHome, townPress } from './doorTown';
import { treasureHome, treasurePress } from './doorTreasure';
import { unionHome, unionPress } from './doorUnion';
import { watchHome, watchPress } from './doorWatch';
import { button as row, came, refused, type Came, type Page } from './page';

/** What a town's people keep besides its four venues: the request board, the craft unions, the travelling merchants, the festivals' rites. */
export type Keeps = VenueKind | 'board' | 'union' | 'merchant' | 'feast';
export type TownDoor = { is: Keeps; land: string; town: SettlementDef; line: string };
export type SectDoor = { is: 'sect'; land: string; sect: SectDef; elder: string; line: string };
export type Door = TownDoor | SectDoor;

export const LINES: Record<Keeps, string> = {
  market: 'Trade with them', teahouse: 'Sit down for tea', restaurant: 'Ask what the kitchen has', board: 'Ask what the town wants done', auction: 'Ask what goes under the hammer',
  union: 'Ask about the craft unions', merchant: 'Ask what the caravans brought', feast: 'Ask about the festivals',
};

/**
 * What somebody of the crowd keeps, by what they are: "<land>|<what they are>|<number>", and "|keep" after it when they stand
 * behind a counter, whatever they look like (half the stalls are kept by farmers and townswomen).
 */
function keeps(town: SettlementDef, look: string, keep: boolean): TownDoor['is'] | null {
  const has = (v: VenueKind) => (town.venues.includes(v) ? v : null);
  if (look === 'teaMaster') return has('teahouse');
  if (look === 'host') return has('restaurant') ?? has('teahouse');
  if (look === 'guard') return 'board';
  if (look === 'auctioneer') return has('auction');
  if (look === 'stallholder' || keep) return has('market');
  // Those who only pass through the streets: a scholar keeps the unions' rolls, a merchant knows the caravans, a monk the feasts.
  return look === 'scholar' ? 'union' : look === 'merchant' ? 'merchant' : look === 'monk' ? 'feast' : null;
}

/** The door somebody keeps, or null when they keep none. */
export function doorAt(kind: string, id: string): Door | null {
  if (kind === 'elder') {
    const sect = SECT_BY_ID[ELDER_BY_ID[id]?.sect ?? ''];
    const land = sect && Object.keys(REGION_MAP_BY_ID).find((r) => REGION_MAP_BY_ID[r].heldBy === sect.id);
    return sect && land ? { is: 'sect', land, sect, elder: id, line: '' } : null;
  }
  const [land, look, , act] = id.split('|');
  const town = SETTLEMENT_BY_REGION[land];
  const is = kind === 'towns' && town ? keeps(town, look, act === 'keep') : null;
  return is && town ? { is, land, town, line: LINES[is] } : null;
}

/** Why a door is shut to them now, or empty. */
export function doorClosed(g: Game, door: Door | null): string {
  const s = g.state;
  if (!door) return '';
  const away = refused(s, door.land);
  if (away) return away;
  const page = door.is === 'sect' ? 'sect' : 'world';
  if (!isUnlocked(s, page)) return `${UNLOCK_BY_KEY[page].requirement} ${door.is === 'sect' ? 'before a sect will hear you' : 'before the town deals with you'}.`;
  if (door.is === 'sect') return maskShut(s, 'sect') ?? '';
  // The board, the rolls, the caravans and the feasts have their own reasons, which their pages give.
  return door.is === 'board' || door.is === 'union' || door.is === 'merchant' || door.is === 'feast' ? '' : (tradeBlocker(s, door.is) ?? '');
}

type TownPages = { home: (g: Game, door: TownDoor, words: string) => Page; press: (g: Game, door: TownDoor, button: string) => Came };
const OTHER: Partial<Record<Keeps, TownPages>> = {
  auction: { home: auctionHome, press: auctionPress },
  union: { home: unionHome, press: unionPress },
  merchant: { home: merchantHome, press: merchantPress },
  feast: { home: feastHome, press: feastPress },
};

/** A page that is reached through another: its buttons carry its name, so the press finds its way back ("watch>..."). */
export const under = (name: string, page: Page | null): Page | null => page && { ...page, buttons: page.buttons.map((b) => ({ ...b, id: `${name}>${b.id}` })) };
const through = (name: string, c: Came): Came => ({ ...c, page: under(name, c.page) });

/** The guard who keeps the board also knows what threatens the town: one more button on the board's page. */
const WATCH = 'watch>';
const guarded = (page: Page | null): Page | null => page && { ...page, buttons: [...page.buttons, row(WATCH, 'Ask what threatens the town')] };
/**
 * The watch's first page, with the way back to the board. Whoever asks the watch has been told of sieges, and from then on they
 * come (invasion.ts, invasionsOpen, waits for the two pages the website announces; the owner's rule, 2026-12-24).
 */
const SIEGE_PAGES = ['combat', 'world'];
function watch(g: Game, door: TownDoor): Page {
  const s = g.state;
  if (!invasionsOpen(s) && SIEGE_PAGES.every((p) => isUnlocked(s, p))) g.acknowledgeReveals(SIEGE_PAGES);
  const page = under('watch', watchHome(g, door, ''))!;
  return { ...page, notes: [...page.notes, ...(invasionsOpen(s) ? ['When a host comes, a town that nobody holds falls, and its stalls shut for a while. Ask any guard who keeps a board to hold the gate.'] : [])], buttons: [...page.buttons, row('home', 'Back to the board')] };
}

/** The tea master hears what the land hides: the same page as their own of that name, and a way back to the tea. */
const HEARD = 'hidden>';
const teaed = (page: Page | null): Page | null => page && { ...page, buttons: [...page.buttons, row(HEARD, 'Ask what this land hides')] };
function heard(page: Page | null): Page | null {
  const p = under('hidden', page);
  return p && { ...p, buttons: [...p.buttons, row('home', 'Back to the tea')] };
}

/** The page a door opens on. `words`: what they say as they turn to you. */
export function doorPage(g: Game, door: Door, words: string): Page {
  if (door.is === 'sect') return sectHome(g, door, words);
  const page = OTHER[door.is]?.home(g, door, words) ?? townHome(g, door, words);
  return door.is === 'board' ? guarded(page)! : door.is === 'teahouse' ? teaed(page)! : page;
}

/** A button of a door's page. The door may have shut since the page was opened: then the page goes, and they are told why. */
export function doorPress(g: Game, door: Door | null, button: string): Came {
  const why = doorClosed(g, door);
  if (!door || why) return came({ toast: why });
  if (door.is === 'sect') return sectPress(g, door, button);
  if (door.is === 'board') {
    if (button === WATCH || button === `${WATCH}home`) return came({ page: watch(g, door) });
    if (button.startsWith(WATCH)) return through('watch', watchPress(g, door, button.slice(WATCH.length)));
    // Whatever is pressed on the board leaves the board open, and the guard still knows what they knew.
    const c = townPress(g, door, button);
    return { ...c, page: guarded(c.page) };
  }
  if (door.is === 'teahouse') {
    if (button.startsWith(HEARD)) { const c = button === HEARD ? came({ page: hiddenHome(g) }) : hiddenPress(g, button.slice(HEARD.length)); return { ...c, page: heard(c.page) }; }
    const c = townPress(g, door, button);
    return { ...c, page: teaed(c.page) };
  }
  return OTHER[door.is]?.press(g, door, button) ?? townPress(g, door, button);
}

/**
 * A sect of the Upper Lands: no land here holds one, so nobody of theirs stands anywhere to be spoken to. A member the website
 * brought keeps every page of it by letter, answered by its head; nobody joins one from here.
 */
function aboveDoor(g: Game): SectDoor | null {
  const sect = currentSect(g.state);
  const head = sect && isUpperSect(sect) ? ELDERS.find((e) => e.sect === sect.id && e.role === 'head') : undefined;
  return sect && head ? { is: 'sect', land: '', sect, elder: head.id, line: '' } : null;
}
function aboveHome(g: Game): Page {
  const door = aboveDoor(g);
  const why = door ? maskShut(g.state, 'sect') : 'You belong to no sect of the Upper Lands.';
  if (!door || why) return { title: ABOVE, sub: '', text: [], notes: why ? [why] : [], buttons: [] };
  return sectHome(g, door, 'No road here goes up to them. Your letter does, and the answer comes back.');
}
function abovePress(g: Game, button: string): Came {
  const door = aboveDoor(g);
  if (!door || maskShut(g.state, 'sect') || button === 'home') return came({ page: aboveHome(g) });
  const c = sectPress(g, door, button);
  return aboveDoor(g) ? c : { ...c, page: aboveHome(g) };
}
const ABOVE = 'Your sect in the Upper Lands';

/**
 * Pages that are their own and not somebody's. The client asks for one as the kind "self" and its name, or for "all": the
 * list of them, which leads to every one. A page added here needs nothing of the client. The list opens on three parts, because a
 * menu does not scroll.
 */
type Part = 'self' | 'house' | 'road';
const PARTS: Record<Part, string> = { self: 'You', house: 'Your people and your home', road: 'Out in the world' };
/** `has`: it is listed only once there is something on it. */
type OwnPage = { part: Part; name: string; opens: PageKey; has?: (g: Game) => boolean; home: (g: Game) => Page; press: (g: Game, button: string) => Came };
const OWN: Record<string, OwnPage> = {
  deeds: { part: 'self', name: 'What you have begun', opens: 'overview', home: deedsHome, press: deedsPress },
  bag: { part: 'self', name: 'Your storage ring', opens: 'bank', home: bagHome, press: bagPress },
  arts: { part: 'self', name: 'Your manual and your arts', opens: 'techniques', home: artsHome, press: artsPress },
  body: { part: 'self', name: 'Your body', opens: 'physique', home: bodyHome, press: bodyPress },
  soul: { part: 'self', name: 'Your soul', opens: 'soul', home: soulHome, press: soulPress },
  sit: { part: 'self', name: 'Seclusion and meridians', opens: 'meridians', home: sitHome, press: sitPress },
  treasure: { part: 'self', name: 'Your treasures', opens: 'treasures', home: treasureHome, press: treasurePress },
  read: { part: 'self', name: 'Something to read', opens: 'cultivation', home: readHome, press: readPress },
  hands: { part: 'self', name: 'What your hands know', opens: 'cultivation', has: (g) => handsHold(g.state), home: handsHome, press: handsPress },
  home: { part: 'house', name: 'Your home', opens: 'abode', home: homeHome, press: homePress },
  people: { part: 'house', name: 'Those who walk with you', opens: 'companions', home: peopleHome, press: peoplePress },
  line: { part: 'house', name: 'Masters and disciples', opens: 'lineage', home: lineHome, press: linePress },
  beast: { part: 'house', name: 'Your beasts', opens: 'abode', home: beastHome, press: beastPress },
  gu: { part: 'house', name: 'Your Gu', opens: 'gu', home: guHome, press: guPress },
  clan: { part: 'house', name: 'Your clan', opens: 'clan', home: clanHome, press: clanPress },
  ownSect: { part: 'house', name: 'Your own sect', opens: 'ownSect', home: ownSectHome, press: ownSectPress },
  above: { part: 'house', name: ABOVE, opens: 'sect', has: (g) => !!aboveDoor(g), home: aboveHome, press: abovePress },
  delve: { part: 'road', name: 'Dungeons and secret realms', opens: 'combat', home: delveHome, press: delvePress },
  fight: { part: 'road', name: 'The martial stage', opens: 'martial', home: fightHome, press: fightPress },
  boss: { part: 'road', name: 'The world boss', opens: 'combat', home: bossHome, press: bossPress },
  hidden: { part: 'road', name: 'What this land hides', opens: 'world', home: hiddenHome, press: hiddenPress },
};
/** The parts that hold an open page, and in a part its open pages and the next one to open, so that nobody is shown nine shut doors. */
const LIST = 'part:';
const isPart = (p: string): p is Part => Object.hasOwn(PARTS, p);
const openIn = (g: Game, part: Part) => Object.entries(OWN).filter(([, o]) => o.part === part && isUnlocked(g.state, o.opens) && (o.has?.(g) ?? true));
function allHome(g: Game): Page {
  const parts = (Object.keys(PARTS) as Part[]).map((p) => ({ p, open: openIn(g, p) })).filter((x) => x.open.length);
  return { title: 'What is yours', sub: '', text: [], notes: [], buttons: parts.map(({ p, open }) => row(LIST + p, PARTS[p], `${open.length} ${open.length === 1 ? 'page' : 'pages'}`)) };
}
function partPage(g: Game, part: Part): Page {
  const shut = Object.values(OWN).find((o) => o.part === part && !isUnlocked(g.state, o.opens));
  return {
    title: PARTS[part], sub: 'What is yours', text: [], notes: shut ? [`${shut.name}: ${UNLOCK_BY_KEY[shut.opens].requirement}.`] : [],
    buttons: [...openIn(g, part).map(([id, o]) => row(id, o.name)), row('all', 'Back to what is yours')],
  };
}
function allPress(g: Game, button: string): Came {
  const cut = button.indexOf('>'); const name = cut < 0 ? button : button.slice(0, cut);
  if (button === 'all') return came({ page: allHome(g) });
  if (button.startsWith(LIST)) return came({ page: isPart(button.slice(LIST.length)) ? partPage(g, button.slice(LIST.length) as Part) : allHome(g) });
  if (!Object.hasOwn(OWN, name)) return came({});
  return cut < 0 ? came({ page: under(name, OWN[name].home(g)) }) : through(name, OWN[name].press(g, button.slice(cut + 1)));
}
export const ownPage = (g: Game, name: string): Came => came({ page: name === 'all' ? allHome(g) : Object.hasOwn(OWN, name) ? OWN[name].home(g) : null });
export const ownPress = (g: Game, name: string, button: string): Came => (name === 'all' ? allPress(g, button) : Object.hasOwn(OWN, name) ? OWN[name].press(g, button) : came({}));
