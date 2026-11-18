import { REALMS } from '../data/realms';
import { exportString } from '../engine/save';
import type { GameState } from '../engine/state';

// Earlier copies of each cultivator, kept in this browser (a review, 2026-11-10: a save that could not
// be written failed silently, and there was nothing to go back to). They live in IndexedDB, not beside
// the save: localStorage is a few megabytes for every cultivator together, and filling it is one of
// the ways a save fails. A copy is taken at most once an hour, and at once when a save fails, and the
// last BACKUPS_KEPT of each cultivator are kept. Nothing here leaves the device.

const DB_NAME = 'ascendant-dao-backups';
const STORE = 'copies';
// Five: a copy kept of whatever an import or a restore replaces must not push out the hourly ones.
export const BACKUPS_KEPT = 5;
export const BACKUP_EVERY_MS = 60 * 60 * 1000;

export interface BackupInfo {
  id: string;
  key: string;
  at: number;
  name: string;
  where: string;
}

interface Backup extends BackupInfo {
  data: string;
}

let dbPromise: Promise<IDBDatabase> | null = null;
/** When each save key was last copied, this session, so a copy is not looked for every fifteen seconds. */
const lastAt = new Map<string, number>();

function open(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('no IndexedDB'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore(STORE, { keyPath: 'id' });
      store.createIndex('key', 'key');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  dbPromise.catch(() => {
    dbPromise = null;
  });
  return dbPromise;
}

function done(req: IDBRequest | IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    if ('oncomplete' in req) {
      req.oncomplete = () => resolve();
      req.onerror = () => reject(req.error);
      req.onabort = () => reject(req.error);
    } else {
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    }
  });
}

async function all(key: string): Promise<Backup[]> {
  const db = await open();
  const req = db.transaction(STORE).objectStore(STORE).index('key').getAll(key);
  await done(req);
  return (req.result as Backup[]).sort((a, b) => b.at - a.at);
}

/**
 * Keep a copy of this cultivator, unless one was kept within the hour. `now` forces it (a save that
 * could not be written). Never throws: a backup that cannot be made must not stop the game.
 */
export async function keepBackup(key: string, state: GameState, now = false, at = Date.now()): Promise<boolean> {
  try {
    if (!now) {
      if (!lastAt.has(key)) lastAt.set(key, (await all(key))[0]?.at ?? 0);
      if (at - (lastAt.get(key) ?? 0) < BACKUP_EVERY_MS) return false;
    }
    lastAt.set(key, at);
    const realm = REALMS[state.player.realm];
    const copy: Backup = {
      id: `${key}|${at}`,
      key,
      at,
      name: state.player.name || 'Nameless Cultivator',
      where: realm ? `${realm.name}, ${realm.stageNames[state.player.stage] ?? ''}`.replace(/, $/, '') : '',
      data: exportString(state),
    };
    const db = await open();
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    store.put(copy);
    await done(tx);
    const older = (await all(key)).slice(BACKUPS_KEPT);
    if (older.length) {
      const del = db.transaction(STORE, 'readwrite');
      for (const b of older) del.objectStore(STORE).delete(b.id);
      await done(del);
    }
    return true;
  } catch {
    return false;
  }
}

/** This cultivator's copies, newest first, without their contents. */
export async function listBackups(key: string): Promise<BackupInfo[]> {
  try {
    return (await all(key)).map(({ id, key: k, at, name, where }) => ({ id, key: k, at, name, where }));
  } catch {
    return [];
  }
}

/** Let every copy of this cultivator go (a guest cultivator started over). Never throws. */
export async function forgetBackups(key: string): Promise<void> {
  lastAt.delete(key);
  try {
    const db = await open();
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const req = store.index('key').getAllKeys(key);
    await done(req);
    for (const id of req.result) store.delete(id);
    await done(tx);
  } catch {
    // Nothing to do: the copies stay listed under the guest's earlier copies until they age out.
  }
}

/** A copy's export string, to restore with the game's import. */
export async function backupData(id: string): Promise<string | null> {
  try {
    const db = await open();
    const req = db.transaction(STORE).objectStore(STORE).get(id);
    await done(req);
    return (req.result as Backup | undefined)?.data ?? null;
  } catch {
    return null;
  }
}
