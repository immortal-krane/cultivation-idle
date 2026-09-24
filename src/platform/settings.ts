import { useSyncExternalStore } from 'react';
import type { DetailLevel } from '../data/detail';

// Per-device presentation settings (audio & effects). Deliberately not part of the save. See docs/M8_SPEC.md §5.

export interface DeviceSettings {
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  muted: boolean;
  visualEffects: boolean;
  reducedMotion: boolean;
  /** How much of itself the interface shows. See src/data/detail.ts. */
  detail: DetailLevel;
  /** Set once the player has been asked which of the three they want. */
  detailChosen: boolean;
}

const KEY = 'ascendant-dao:settings:v1';

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

const DEFAULTS: DeviceSettings = {
  masterVolume: 0.7,
  sfxVolume: 0.8,
  musicVolume: 0.45,
  muted: false,
  visualEffects: true,
  reducedMotion: prefersReducedMotion(),
  // Standard until asked. Somebody who never answers gets the middle, not the deep end, and an
  // existing player is caught by `detailChosen` below rather than by this.
  detail: 2,
  detailChosen: false,
};

/**
 * Reconcile a saved settings file with the defaults.
 *
 * Exported and pure so it can be tested: it carries two rules that are easy to get wrong and
 * expensive to get wrong, and neither is reachable through the storage-backed `load` below in a
 * test environment with no localStorage. See settings.test.ts.
 */
export function reconcile(saved: Partial<DeviceSettings> | null): DeviceSettings {
  if (!saved) return { ...DEFAULTS };
  const merged = { ...DEFAULTS, ...saved };
  // Somebody who has been playing chose the full interface by putting up with it, and must not
  // have it quietly taken away by an update. Only a settings file written before this existed can
  // be missing `detail`, and any such file belongs to an existing player.
  if (saved.detail === undefined) {
    merged.detail = 3;
    merged.detailChosen = true;
  }
  // A level from a hand-edited file, or from a future version, must not leave the stylesheet keyed
  // to a value none of its rules match — which renders as the full interface, or, if a rule is
  // ever written the other way round, as a blank screen.
  if (merged.detail !== 1 && merged.detail !== 2 && merged.detail !== 3) merged.detail = 2;
  return merged;
}

function load(): DeviceSettings {
  try {
    const raw = localStorage.getItem(KEY);
    return reconcile(raw ? (JSON.parse(raw) as Partial<DeviceSettings>) : null);
  } catch {
    return { ...DEFAULTS };
  }
}

let current = load();
const listeners = new Set<() => void>();

export function getSettings(): DeviceSettings {
  return current;
}

export function updateSettings(patch: Partial<DeviceSettings>): void {
  current = { ...current, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage unavailable; settings still apply for this session.
  }
  for (const fn of listeners) fn();
}

export function subscribeSettings(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useSettings(): DeviceSettings {
  return useSyncExternalStore(subscribeSettings, getSettings);
}
