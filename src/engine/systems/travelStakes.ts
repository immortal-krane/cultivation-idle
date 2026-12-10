// What a journey is for and what it risks, and the next field clue to follow (the Foundations audit,
// 8 Dec 2026). Read only: nothing here changes the game.
//
// - travelStakes: before you set out, when you would arrive, how dangerous the place is, and the one
//   thing that takes you there (a request, a marked hidden place, teahouse talk, else what only grows there).
// - nextFieldClue: the nearest clue you already hold (a hidden place a map marked, a rumour), where it is
//   and where you come back to. Never names a place no map or rumour has told you of, and never says
//   whether a rumour is true.

import { REGIONS, MONSTERS } from '../../data/combat';
import { HIDDEN_PLACES } from '../../data/hiddenPlaces';
import { ITEMS } from '../../data/items';
import { ambushChance, daysText, neighboursOf, REGION_MAP_BY_ID, regionDanger } from '../../data/map';
import { realmTitle } from '../../data/realms';
import { SETTLEMENT_BY_ID, SETTLEMENT_BY_REGION } from '../../data/settlements';
import { TERROR_SLAIN_AMBUSH_MULT } from '../../data/terrors';
import { DAY_REAL_SEC } from '../../data/time';
import type { RumourKind } from '../../data/wilds';
import type { GameState } from '../state';
import { abilityValue, atUnity } from './daoAbilities';
import { itemCount } from './inventory';
import { currentRegionId, isTravelling, planRoute, regionName, roadDaysTo } from './map';
import { nothingDares } from './recognition';
import { seasonAmbushMult, weatherAmbushMult } from './weather';
import { requestProgress, requestsHeld, rumourDaysLeft, rumoursHeld, terrorSlain } from './wilds';

// ── Before the road ──────────────────────────────────────

export interface TravelStakes {
  /** Days on the road from where you stand (over several roads if need be); null with no way there. */
  days: number | null;
  /** Real seconds those days take. */
  arriveSec: number;
  /** The land's danger word (Quiet .. Lethal). */
  danger: string;
  /** Chance in percent of an ambush on the last road in, as things stand today. 0 when nothing dares. */
  ambushPct: number;
  /** The strongest beasts there, when they are above your realm. */
  beastsAbove: string | null;
  /** Worth a warning colour: a hostile land, or beasts above you. */
  risky: boolean;
  /** The one thing that takes you there. */
  purpose: string;
  /** Where that came from: something you took on, or the land itself. */
  purposeFrom: 'request' | 'hidden' | 'rumour' | 'land';
}

const RUMOUR_SHORT: Record<RumourKind, string> = {
  cache: 'the teahouse talk of a buried purse',
  bloom: 'the teahouse talk of herbs in bloom',
  terror: 'the hunter’s talk of a sighting',
};

/** Days on the road to a land, straight or over several roads; null with no way at all. */
export function daysTo(state: GameState, toId: string, fromId = currentRegionId(state)): number | null {
  if (toId === fromId) return 0;
  if (neighboursOf(fromId).includes(toId)) return roadDaysTo(state, toId, fromId);
  return planRoute(state, toId, fromId)?.days ?? null;
}

/** The chance of an ambush on the road into a land, today, in whole percent. */
export function ambushPctTo(state: GameState, toId: string): number {
  const to = REGION_MAP_BY_ID[toId];
  if (!to || nothingDares(state, toId) || atUnity(state, 'snow')) return 0;
  const fog = weatherAmbushMult(state) * seasonAmbushMult(state) * (terrorSlain(state, toId) ? TERROR_SLAIN_AMBUSH_MULT : 1);
  return Math.round(ambushChance(to.danger) * (1 - abilityValue(state, 'snow') / 100) * fog * 100);
}

/** The one thing that takes you to a land: what you took on first, else what only it gives. */
export function travelPurpose(state: GameState, toId: string): { text: string; from: TravelStakes['purposeFrom'] } {
  for (const r of requestsHeld(state)) {
    if (r.kind !== 'deliver') continue;
    const town = SETTLEMENT_BY_ID[r.townId];
    const item = ITEMS[r.target]?.name ?? r.target;
    const got = requestProgress(state, r);
    if (got >= r.qty && town?.regionId === toId) return { text: `Hand in ${r.qty} ${item} at ${town.name}.`, from: 'request' };
    if (got < r.qty && r.regionId === toId) return { text: `Gather ${r.qty - got} more ${item} here, for ${town?.name ?? 'a town'}.`, from: 'request' };
  }
  const place = HIDDEN_PLACES.find((p) => p.regionId === toId && state.roads.revealed.includes(p.id) && !state.roads.found.includes(p.id));
  if (place) return { text: `Find ${place.name}, which your map marked.`, from: 'hidden' };
  const rumour = rumoursHeld(state).find((r) => r.regionId === toId);
  if (rumour) return { text: `See whether ${RUMOUR_SHORT[rumour.kind]} is true. Arriving settles it.`, from: 'rumour' };
  const r = REGION_MAP_BY_ID[toId];
  const natives = (r?.natives ?? []).map((n) => ITEMS[n.itemId]?.name ?? n.itemId);
  if (natives.length) return { text: `Gathered only here: ${natives.join(', ')}.`, from: 'land' };
  const town = SETTLEMENT_BY_REGION[toId];
  return { text: town?.specialtyNote ?? r?.terrain ?? '', from: 'land' };
}

/** Everything worth knowing before setting out for a land. Null for a land not on any map. */
export function travelStakes(state: GameState, toId: string): TravelStakes | null {
  const r = REGION_MAP_BY_ID[toId];
  if (!r) return null;
  const days = daysTo(state, toId);
  const top = (REGIONS.find((x) => x.id === toId)?.monsters ?? []).reduce((n, id) => Math.max(n, MONSTERS[id]?.realm ?? 0), 0);
  const beastsAbove = top > state.player.realm ? realmTitle(top) : null;
  const purpose = travelPurpose(state, toId);
  return {
    days,
    arriveSec: (days ?? 0) * DAY_REAL_SEC,
    danger: regionDanger(r.danger),
    ambushPct: ambushPctTo(state, toId),
    beastsAbove,
    risky: r.danger >= 4 || !!beastsAbove,
    purpose: purpose.text,
    purposeFrom: purpose.from,
  };
}

// ── The next clue in the field ───────────────────────────

export interface FieldClue {
  kind: 'hidden' | 'rumour' | 'map';
  /** What it is: a hidden place's name, or what the talk was about. */
  what: string;
  /** Where it is, when you know: a land you have been told of. */
  regionId: string | null;
  /** The clue's own words: the map's hint, or a reminder the talk may be wrong. */
  detail: string;
  /** Days on the road there from where you stand or are headed; 0 when there; null with no way. */
  days: number | null;
  /** Where to come back to afterwards: where you set out from. Null when the clue is where you are. */
  returnTo: string | null;
  /** For a rumour, the days before it goes stale. */
  staleIn?: number;
  /** How many other clues you hold besides this one. */
  more: number;
}

/**
 * The nearest clue you hold. A hidden place counts only once a map has marked it, and a rumour only
 * as somewhere you heard of; whether a rumour is true stays unknown until you arrive. With neither,
 * an unread map in the ring is the clue (it names nowhere). Null with nothing to follow.
 */
export function nextFieldClue(state: GameState): FieldClue | null {
  const from = isTravelling(state) ? state.map.travellingTo! : currentRegionId(state);
  const held: Omit<FieldClue, 'more' | 'returnTo' | 'days'>[] = [];
  for (const p of HIDDEN_PLACES) {
    if (!state.roads.revealed.includes(p.id) || state.roads.found.includes(p.id)) continue;
    held.push({ kind: 'hidden', what: p.name, regionId: p.regionId, detail: p.hint });
  }
  for (const r of rumoursHeld(state)) {
    held.push({ kind: 'rumour', what: RUMOUR_SHORT[r.kind], regionId: r.regionId, detail: 'It may be only talk.', staleIn: rumourDaysLeft(state, r) });
  }
  if (!held.length) {
    const map = Object.keys(state.bank).find((id) => ITEMS[id]?.road === 'map' && itemCount(state, id) > 0);
    if (!map) return null;
    return { kind: 'map', what: ITEMS[map].name, regionId: null, detail: 'Read it in the Storage Ring to learn where it leads.', days: null, returnTo: null, more: 0 };
  }
  const ranked = held
    .map((c) => ({ ...c, days: daysTo(state, c.regionId!, from) }))
    .sort((a, b) => (a.days ?? Infinity) - (b.days ?? Infinity) || (a.kind === 'hidden' ? -1 : 1) - (b.kind === 'hidden' ? -1 : 1));
  const best = ranked[0];
  return { ...best, returnTo: best.regionId === from ? null : from, more: ranked.length - 1 };
}

/** The clue as one line, for where the player looks. */
export function fieldClueText(state: GameState, c: FieldClue): string {
  if (c.kind === 'map') return `🧭 Next clue: ${c.what}, unread. ${c.detail}`;
  const where = regionName(c.regionId!);
  const what = c.kind === 'hidden' ? `${c.what}, in ${where}: ${c.detail}` : `${c.what} in ${where}. ${c.detail}`;
  const road =
    c.days === 0
      ? isTravelling(state)
        ? ' Where you are headed.'
        : c.kind === 'hidden'
          ? ' You are there: walk out to it.'
          : ' You are there.'
      : c.days === null
        ? ' No road you can survive goes there yet.'
        : ` ${daysText(c.days)} on the road${c.returnTo ? `, then back to ${regionName(c.returnTo)}` : ''}.`;
  const stale = c.staleIn !== undefined ? ` Stale in ${daysText(c.staleIn)}.` : '';
  const more = c.more ? ` (${c.more} more held.)` : '';
  return `🧭 Next clue: ${what}${road}${stale}${more}`;
}
