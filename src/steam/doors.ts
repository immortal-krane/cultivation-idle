// The doors of the Steam world: who, of the people already standing in it, keeps a counter, a kitchen, a teahouse, the
// town's request board or a sect's hall, and which page they open (docs/STEAM-WORLD-EXPANSION-PLAN.html, "Doors first").
//
// It adds no rule, price or reward. Each door is a page of the website's (the town's sheet, the Sects page), open when that
// page is open there and shut for the reasons it is shut there. One thing is asked besides: the engine trades in the land
// the save counts them in, so somebody who walked over a border is asked for the journey first, as at every other place.
import { REGION_MAP_BY_ID } from '../data/map';
import { ELDER_BY_ID } from '../data/sectElders';
import { SECT_BY_ID, type SectDef } from '../data/sects';
import { SETTLEMENT_BY_REGION, type SettlementDef, type VenueKind } from '../data/settlements';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { maskShut } from '../engine/systems/maskFace';
import { tradeBlocker } from '../engine/systems/settlement';
import { isUnlocked } from '../engine/systems/tutorial';
import { artsHome, artsPress } from './doorArts';
import { bagHome, bagPress } from './doorBag';
import { homeHome, homePress } from './doorHome';
import { readHome, readPress } from './doorRead';
import { sectHome, sectPress } from './doorSect';
import { townHome, townPress } from './doorTown';
import { came, refused, type Came, type Page } from './page';

export type TownDoor = { is: VenueKind | 'board'; land: string; town: SettlementDef; line: string };
export type SectDoor = { is: 'sect'; land: string; sect: SectDef; elder: string; line: string };
export type Door = TownDoor | SectDoor;

const LINES: Record<TownDoor['is'], string> = {
  market: 'Trade with them', teahouse: 'Sit down for tea', restaurant: 'Ask what the kitchen has', board: 'Ask what the town wants done', auction: '',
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
  // The auction house is not open on Steam yet: its people only talk.
  if (look === 'auctioneer') return null;
  return look === 'stallholder' || keep ? has('market') : null;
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
  return door.is === 'board' ? '' : (tradeBlocker(s, door.is) ?? '');
}

/** The page a door opens on. `words`: what they say as they turn to you. */
export const doorPage = (g: Game, door: Door, words: string): Page => (door.is === 'sect' ? sectHome(g, door, words) : townHome(g, door, words));

/** A button of a door's page. The door may have shut since the page was opened: then the page goes, and they are told why. */
export function doorPress(g: Game, door: Door | null, button: string): Came {
  const why = doorClosed(g, door);
  if (!door || why) return came({ toast: why });
  return door.is === 'sect' ? sectPress(g, door, button) : townPress(g, door, button);
}

/**
 * Pages that are their own and not somebody's: the storage ring, their arts and method, their home, their books. The client
 * asks for one as the kind "self" and its name.
 */
const OWN: Record<string, { home: (g: Game) => Page; press: (g: Game, button: string) => Came }> = {
  bag: { home: bagHome, press: bagPress },
  arts: { home: artsHome, press: artsPress },
  home: { home: homeHome, press: homePress },
  read: { home: readHome, press: readPress },
};
export const ownPage = (g: Game, name: string): Came => came({ page: OWN[name]?.home(g) ?? null });
export const ownPress = (g: Game, name: string, button: string): Came => OWN[name]?.press(g, button) ?? came({});
