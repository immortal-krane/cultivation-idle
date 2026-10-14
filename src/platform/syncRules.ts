/**
 * Which copy of a character to keep, when this device and the account may both have moved on.
 *
 * Every write to the cloud is made against the version this device last saw (`stamp`, the row's
 * `updated_at` as the server wrote it). If another device has written since, the write is refused
 * rather than landing on top of it, and these rules decide what happens instead. Before this a
 * device left open, or a phone woken from the background, pushed its old copy straight over hours
 * of play from another device ("unsynced device overwrote the cloud one happened to me 3 times").
 *
 * `touched` is whether the player has actually played on this device since that version: a key or
 * a tap while the game was open. Play time is no guide here, because the time a device spent closed
 * is caught up as play time when it opens, so an old copy can look like the longer-played one.
 */
export interface SyncBase {
  /** The cloud version this device's copy came from; null when the account has none, 'unknown' when offline from the start. */
  stamp: string | null | 'unknown';
  /** Played on this device since that version. */
  touched: boolean;
}

/** Saves whose play time differs by less than this are "the same progress"; the newer write wins. */
export const SAME_PROGRESS_SEC = 30;

/** Two stamps name the same cloud version. Compared as instants, so a different spelling of the same time still matches. */
export function sameStamp(a: string | null | 'unknown', b: string | null): boolean {
  if (a === 'unknown') return false;
  if (a === b) return true;
  if (a === null || b === null) return false;
  const x = Date.parse(a);
  return Number.isFinite(x) && x === Date.parse(b);
}

export type Opening = 'local' | 'cloud' | 'ask';

/**
 * Opening a character that is both on this device and on the account.
 *
 * With a base: if the account still holds the version this device came from, this device's copy is
 * that and more, so it is kept. If the account has moved on, it is taken, unless this device was
 * played as well, when only the player can say which to keep.
 *
 * Without one (a device that has not opened the game since this was added) the old guess stands:
 * the one with more play, if it was also saved later, else ask.
 */
export function resolveOpening(
  local: { playSec: number; lastUpdate: number },
  base: SyncBase | null,
  cloud: { playSec: number; updatedAt: number; stamp: string },
): Opening {
  if (base && base.stamp !== 'unknown') {
    if (sameStamp(base.stamp, cloud.stamp)) return 'local';
    return base.touched ? 'ask' : 'cloud';
  }
  if (base?.touched === false) return 'cloud';
  const dPlay = local.playSec - cloud.playSec;
  if (Math.abs(dPlay) < SAME_PROGRESS_SEC) return local.lastUpdate > cloud.updatedAt ? 'local' : 'cloud';
  if (dPlay > 0 && local.lastUpdate >= cloud.updatedAt - 5000) return 'local';
  if (dPlay < 0 && cloud.updatedAt >= local.lastUpdate - 5000) return 'cloud';
  return 'ask';
}

function baseKey(saveKey: string): string {
  return `${saveKey}:cloud`;
}

/** What this device knows of the cloud version its save for this slot came from. */
export function readSyncBase(saveKey: string): SyncBase | null {
  try {
    const raw = localStorage.getItem(baseKey(saveKey));
    if (!raw) return null;
    const b = JSON.parse(raw) as Partial<SyncBase>;
    if (typeof b.touched !== 'boolean' || !(b.stamp === null || typeof b.stamp === 'string')) return null;
    return { stamp: b.stamp, touched: b.touched };
  } catch {
    return null;
  }
}

export function writeSyncBase(saveKey: string, base: SyncBase): void {
  try {
    localStorage.setItem(baseKey(saveKey), JSON.stringify(base));
  } catch {
    // Storage full or blocked: the next opening falls back to the old guess.
  }
}

export function clearSyncBase(saveKey: string): void {
  try {
    localStorage.removeItem(baseKey(saveKey));
  } catch {
    // As above.
  }
}
