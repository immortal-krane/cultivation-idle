import { cloudSum } from '../engine/save';
import type { SteamPlace } from './steamPlace';

/**
 * What the Steam client is allowed to change in a cultivator's save, written out in TypeScript so the
 * C# client (unity/.../Crossplay/SteamWrite.cs) can be held to the same bytes by the shared vectors.
 *
 * The Steam prototype does not run the idle simulation itself (docs/CROSSPLAY-DESIGN.md, "One engine").
 * So it never touches progression: it rewrites only its own `steam` record and leaves every other value
 * exactly as it came, including fields it does not know, and signs the row again (cloudSum) so the
 * website does not take it for an edited save.
 *
 * It refuses a save from a newer version than it knows: an older Steam build must not write over what
 * it cannot read (acceptance case 4). The player is asked to update; nothing is written.
 */
type Raw = Record<string, unknown>;

export type SteamWrite = { ok: true; data: Raw } | { ok: false; reason: 'update-required' | 'not-a-save' };

/**
 * `found`: the places this cultivator has found in the Steam walk (spot ids), for fast travel. Kept in
 * the save, beside the place, so they follow the cultivator to another PC. Left as it was when omitted.
 */
export function steamPatch(row: Raw, place: SteamPlace, knownVersion: number, found?: string[]): SteamWrite {
  if (!row || typeof row.version !== 'number') return { ok: false, reason: 'not-a-save' };
  if (row.version > knownVersion) return { ok: false, reason: 'update-required' };
  const data = JSON.parse(JSON.stringify(row)) as Raw;
  const claimed = data.csum;
  delete data.csum;
  // A row changed by hand keeps the website's mark for it (engine/save.ts, `edited`): signing it again
  // must not make it look clean.
  if (typeof claimed === 'string' && claimed !== cloudSum(data)) data.edited = true;
  const steam = data.steam && typeof data.steam === 'object' ? (data.steam as Raw) : {};
  data.steam = found ? { ...steam, place, found: [...found] } : { ...steam, place };
  data.csum = cloudSum(data);
  return { ok: true, data };
}
