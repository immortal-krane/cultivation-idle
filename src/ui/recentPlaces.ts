// Places you set out for lately, newest first, on this device (roadmap stage 52: recent places on the
// map, so a regular trip is one press to open again). Kept short, and a private window keeps none.

const KEY = 'ascendant-dao:recent-places';
const MAX = 5;

export function recentPlaces(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string').slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function rememberPlace(regionId: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([regionId, ...recentPlaces().filter((x) => x !== regionId)].slice(0, MAX)));
  } catch {
    // Private windows refuse storage; the list is simply not kept.
  }
}

const MEAL_KEY = 'ascendant-dao:last-meal';

/** The dish you last ordered at a restaurant, for Order again. */
export function lastMeal(): string | null {
  try {
    return localStorage.getItem(MEAL_KEY);
  } catch {
    return null;
  }
}

export function rememberMeal(itemId: string): void {
  try {
    localStorage.setItem(MEAL_KEY, itemId);
  } catch {
    // Not kept in a private window.
  }
}
