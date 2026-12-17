import { REGION_MAP_BY_ID } from '../data/map';
import type { GameState } from '../engine/state';
import { handoffOf } from './handoff';

/**
 * Where the Steam edition left the cultivator standing in 3D (acceptance case 6).
 *
 * The Steam client owns this one record and nothing else in the save: it lives under the save's
 * `steam` key, which the website never reads or writes. The website keeps it as it found it, because
 * loading a save keeps every key it does not know (engine/save.ts, mergeDefaults), so no save version
 * is needed for it. A rebirth starts a fresh state and drops it, which is the right answer: the new
 * life does not begin where the old one stood.
 *
 * The record names the life and the region it was made in, so the Steam client can tell when the
 * website moved on meanwhile (map travel, a rebirth) and put the cultivator somewhere that fits
 * instead of somewhere it can no longer be.
 */
export interface SteamPlace {
  regionId: string;
  /** A named spot in that region's walk (an arrival, a door, a waystation), never free coordinates alone. */
  spot: string;
  /** Metres in the region's walk, for a spot that is a stretch of road rather than a door. */
  x: number;
  z: number;
  /** legacy.lives when it was written. */
  life: number;
  /** The realm needed to stand there (a World Below or Upper Lands region asks for one). */
  realmReq: number;
  /** Wall-clock ms it was written. */
  at: number;
  /**
   * The exact footing, for a world with floors over floors (a cave, a bridge, an upper hall): metres up,
   * which way they faced in degrees, and the hour of the day in the Steam world. Absent in older records.
   */
  y?: number;
  facing?: number;
  hour?: number;
  /**
   * The region the save counted them in when it was written, if they had walked over a border into another one. While
   * the save still says the same, nobody has travelled since. Absent in older records: then the region itself must agree.
   */
  counts?: string;
}

export type ReturnReason = 'kept' | 'reborn' | 'moved' | 'sealed' | 'travelling' | 'none';

export interface ReturnSpot {
  regionId: string;
  spot: string;
  x: number;
  z: number;
  reason: ReturnReason;
  /** What the Steam client says on arrival, when it did not put the cultivator back where it left. */
  said: string | null;
}

const ARRIVAL = 'arrival';

/** The save as stored may carry the Steam record; GameState does not type it, on purpose. */
export function steamPlaceOf(save: GameState | Record<string, unknown>): SteamPlace | null {
  const p = (save as Record<string, unknown>).steam as { place?: SteamPlace } | undefined;
  const place = p?.place;
  if (!place || typeof place.regionId !== 'string' || typeof place.spot !== 'string') return null;
  return place;
}

/** The places found in the Steam walk, for fast travel (steam.found). A rebirth starts the list again. */
export function steamFoundOf(save: GameState | Record<string, unknown>): string[] {
  const f = ((save as Record<string, unknown>).steam as { found?: unknown } | undefined)?.found;
  return Array.isArray(f) ? f.filter((x): x is string => typeof x === 'string') : [];
}

function arrivalOf(regionId: string, reason: ReturnReason, said: string | null): ReturnSpot {
  return { regionId, spot: ARRIVAL, x: 0, z: 0, reason, said };
}

/** Where the Steam client puts the cultivator when it opens, given the save as it is now. */
export function returnSpot(save: GameState | Record<string, unknown>): ReturnSpot {
  const h = handoffOf(save as GameState);
  const map = ((save as Record<string, unknown>).map ?? {}) as { travellingTo?: string | null };
  const place = steamPlaceOf(save);
  if (!place) return arrivalOf(h.regionId, 'none', null);
  if (place.life !== h.lives) return arrivalOf(h.regionId, 'reborn', 'A new life begins where this one was born, not where the last one stood.');
  if (map.travellingTo) return arrivalOf(h.regionId, 'travelling', 'You are on the road: you set out from here.');
  if (place.regionId !== h.regionId && place.counts !== h.regionId) return arrivalOf(h.regionId, 'moved', 'You travelled by the map since you were last here, so you arrive where the map left you.');
  const req = Math.max(place.realmReq, REGION_MAP_BY_ID[place.regionId]?.realmReq ?? 0);
  if (h.realm < req) return arrivalOf(h.regionId, 'sealed', 'Your realm no longer opens the place you left, so you stand at its edge.');
  return { regionId: place.regionId, spot: place.spot, x: place.x, z: place.z, reason: 'kept', said: null };
}
