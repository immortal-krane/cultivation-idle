// What the Steam game's map asks of the engine: what a land is, and the two ways the website lets a cultivator go there, the
// teleportation array and the road (engine/systems/map.ts). It adds no rule: every price, lock and refusal is the website's own.
import { daysText, neighboursOf, REGION_MAP_BY_ID, regionDanger, roadSupplies } from '../data/map';
import { REALMS } from '../data/realms';
import { SECT_BY_ID } from '../data/sects';
import { DAY_REAL_SEC } from '../data/time';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import {
  currentRegionId, isTravelling, journeyDays, planRoute, regionName, roadDaysTo, teleportBlocker, teleportCost, travelBlocker, travelDaysLeft,
} from '../engine/systems/map';

/** Real time on the road, in words: a day of the game is a few real minutes. */
function real(days: number): string {
  const min = (days * DAY_REAL_SEC) / 60;
  if (min < 1) return 'less than a minute';
  if (min < 90) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Where the save has them, and how far along a road they are. Small: it goes with every look the client takes. */
export function mapShort(g: Game): { realm: number; here: string; to: string; toName: string; left: string; part: number } {
  const s = g.state;
  const to = isTravelling(s) ? s.map.travellingTo! : '';
  const left = travelDaysLeft(s);
  const whole = journeyDays(s);
  return {
    realm: s.player.realm, here: currentRegionId(s), to, toName: to ? regionName(to) : '',
    left: to ? `${daysText(left)}, about ${real(left)}` : '',
    part: to && whole > 0 ? Math.max(0, Math.min(1, 1 - left / whole)) : 0,
  };
}

/** Everything the map's card says of one land. `lock`: what opens it, or empty when their realm is enough. */
export function landPage(g: Game, id: string) {
  const s = g.state;
  const def = REGION_MAP_BY_ID[id];
  if (!def) return null;
  const here = currentRegionId(s);
  const lock = s.player.realm < def.realmReq ? `Opens at ${REALMS[def.realmReq].name}` : '';
  const seen = s.map.visited.includes(id);
  const array = teleportBlocker(s, id);
  const cost = teleportCost(s, id);
  const straight = neighboursOf(here).includes(id);
  const days = straight ? roadDaysTo(s, id) : 0;
  const way = straight || id === here ? null : planRoute(s, id);
  const road = travelBlocker(s, id);
  return {
    id, name: regionName(id), here: here === id, seen, lock,
    terrain: def.terrain, weather: def.weather, about: def.atmosphere,
    danger: regionDanger(def.danger),
    held: def.heldBy ? (SECT_BY_ID[def.heldBy]?.name ?? '') : '',
    stones: amount(Math.floor(s.spiritStones)),
    array: {
      can: array === null, why: lock || (array ?? ''),
      cost: Number.isFinite(cost) ? amount(cost) : '',
      first: !seen,
    },
    road: {
      straight, can: straight && road === null, why: lock || (road ?? ''),
      time: straight ? daysText(days) : '', real: straight ? real(days) : '', supplies: straight ? amount(roadSupplies(days)) : '',
      // With no road straight there: the way round, for the reader to take a leg at a time.
      way: way && way.stops.length > 1 ? `By road it is ${daysText(way.days)} by way of ${way.stops.slice(0, -1).map(regionName).join(', then ')}.` : '',
    },
  };
}

/** Through the array. Why not, or empty when they stand there. */
export function byArray(g: Game, id: string): string {
  const why = teleportBlocker(g.state, id);
  return why ?? (g.teleportTo(id) ? '' : 'The array stays dark.');
}

/** Out onto the road. Why not, or empty when they have set out. */
export function byRoad(g: Game, id: string): string {
  const why = travelBlocker(g.state, id);
  return why ?? (g.travelTo(id) ? '' : 'The road is closed.');
}
