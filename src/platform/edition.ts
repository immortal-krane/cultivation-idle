import type { MapLayer } from '../data/map';
import { useSettings } from './settings';

/**
 * Which game this is, and which of its 3D places it opens (roadmap stage 62).
 *
 * - itch: the cave abode only. The embed is a frame on somebody else's page, with a 1,000-file zip;
 *   the outdoor world does not belong in it.
 * - web: the cave abode and the Mortal Lands, walked.
 * - steam: the Unity game (unity/), which reads the same towns (shared/layout). It is listed here so
 *   the one table says what each edition is for; this build is never it.
 *
 * The Upper Lands and the world below are planned for Steam and open nowhere yet: a layer joins an
 * edition's list only when its entrances and its destinations can be walked.
 */
export type Edition = 'itch' | 'web' | 'steam';

export const EDITION: Edition = import.meta.env.MODE === 'itch' ? 'itch' : 'web';

/** The maps each edition lets you walk out of doors today. */
export const OUTDOOR_LAYERS: Record<Edition, readonly MapLayer[]> = {
  itch: [],
  web: ['mortal'],
  steam: ['mortal'],
};

/** The maps each edition is meant to reach, built or not: what "planned" means on a button. */
export const OUTDOOR_PLANNED: Record<Edition, readonly MapLayer[]> = {
  itch: [],
  web: ['mortal'],
  steam: ['mortal', 'upper', 'below'],
};

/** The cave abode in 3D: every edition has it, for a player who wants 3D at all (Settings). */
export function caveOpen(wants3d: boolean): boolean {
  return wants3d;
}

/**
 * Walking out of doors (the World page's Walk, your own sect's grounds, a storm or raiders met in
 * person). With `layer`, whether that map can be walked; without, whether this edition walks at all.
 */
export function outdoorOpen(wants3d: boolean, edition: Edition = EDITION, layer?: MapLayer): boolean {
  if (!wants3d) return false;
  const layers = OUTDOOR_LAYERS[edition];
  return layer ? layers.includes(layer) : layers.length > 0;
}

export const useCave = () => caveOpen(useSettings().walking);
export const useOutdoor = () => outdoorOpen(useSettings().walking);
