import { UNLOCKS, UNLOCK_BY_KEY, type PageKey, type Unlock } from '../../data/unlocks';
import type { GameState } from '../state';

/**
 * Which parts of the game are open, which are still closed, and what has already been explained.
 *
 * Three separate ideas live in TutorialState and it is worth keeping them apart:
 *
 * - `announced` — a page has been REVEALED. This is a permanent record, not a derived value:
 *   rebirth sets your realm back to zero, and a returning cultivator must not have to re-earn the
 *   map they already walked.
 * - `seen` — the page has been VISITED and its one-paragraph introduction dismissed. Separate
 *   because a player can be shown that Alchemy exists days before they first open it.
 * - `off` — the player asked the game to stop explaining itself. Everything stays unlocked;
 *   only the teaching stops.
 */

/** Pages that are open from the first breath, computed once. */
const ALWAYS: PageKey[] = UNLOCKS.filter((u) => u.when === null).map((u) => u.key);

export function isUnlocked(s: GameState, key: PageKey | string): boolean {
  // Remembered first. A reveal is permanent — see the note above about rebirth.
  if (s.tutorial.announced.includes(key)) return true;
  const u = UNLOCK_BY_KEY[key];
  // A page nobody wrote a rule for is open. Better a stray page than an unreachable one, and
  // `unlocks.test.ts` fails if any page in the router lacks an entry.
  if (!u) return true;
  if (u.when !== null && !u.when(s)) return false;
  // And everything it is downstream of. The Martial Stage's condition is "you are in a sect",
  // which says nothing about having been shown what a sect is; `needs` says that.
  return (u.needs ?? []).every((need) => isUnlocked(s, need));
}

/** Everything currently open, in reveal order. */
export function unlockedKeys(s: GameState): PageKey[] {
  return UNLOCKS.filter((u) => isUnlocked(s, u.key)).map((u) => u.key);
}

/**
 * Pages that have just become available and have not been announced yet.
 *
 * The caller announces them and then calls `markAnnounced`. Several can arrive at once — a
 * breakthrough to Foundation Establishment opens seven — so this returns a list and the UI shows
 * them as one card with several entries rather than seven modals in a row.
 */
export function pendingReveals(s: GameState): Unlock[] {
  return UNLOCKS.filter((u) => !s.tutorial.announced.includes(u.key) && isUnlocked(s, u.key));
}

export function markAnnounced(s: GameState, keys: string[]): void {
  const next = new Set(s.tutorial.announced);
  for (const k of keys) next.add(k);
  s.tutorial.announced = [...next];
}

/** Has this page's own introduction been read? */
export function introSeen(s: GameState, key: PageKey | string): boolean {
  return s.tutorial.off || s.tutorial.seen.includes(key);
}

export function markIntroSeen(s: GameState, key: string): void {
  if (!s.tutorial.seen.includes(key)) s.tutorial.seen = [...s.tutorial.seen, key];
}

/**
 * Bring an existing save up to date without burying it in announcements.
 *
 * A cultivator at Spirit Severing has every page open. Without this, the first tick after the
 * update would hand them a card listing all thirty-five of them. So on the first load of a save
 * that has already started, everything currently open is marked announced silently, and only what
 * they open FROM NOW ON is announced. A brand new character has nothing but the always-open pages,
 * which is exactly the four we want the opening to introduce.
 */
export function seedTutorial(s: GameState): void {
  if (s.tutorial.seeded) return;
  s.tutorial.seeded = true;
  if (!s.created) return; // A character not yet made has nothing to catch up on.
  markAnnounced(s, unlockedKeys(s));
  // An existing save has been played without any of this; do not lecture it page by page either.
  s.tutorial.seen = [...s.tutorial.announced];
  s.tutorial.opened = true;
}

/** Called after character creation, so the opening sequence runs for a genuinely new cultivator. */
export function beginTutorial(s: GameState): void {
  s.tutorial.seeded = true;
  s.tutorial.opened = false;
  markAnnounced(s, ALWAYS);
  s.tutorial.seen = [];
}
