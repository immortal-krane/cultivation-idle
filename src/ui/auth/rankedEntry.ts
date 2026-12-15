// The Foundations audit, 8 Dec 2026: entering Ranked Ascent names the character, the mode and what it
// does to everything else, and practice is told apart from what the season counts.

/**
 * The line under the season form, as it is filled in. A season cultivator is a new first life on the
 * server, one per account each season (supabase/functions/ranked-ascent refuses a second), kept apart
 * from the account's slots (platform/session.ts playRanked plays it under its own save key).
 */
export function rankedEntryLine(name: string, pathName: string, endsOn: string): string {
  const who = name.trim() ? `Enter ranked as ${name.trim()}, on ${pathName}` : `Enter ranked on ${pathName}`;
  return `${who}: a fresh first life for this season, and you get one per account. Your cultivators above are untouched. What the server checks counts toward the season board until ${endsOn}.`;
}

/** The line on the button that opens the one there is. Its name is not known until it opens. */
export const RANKED_CONTINUE_LINE = 'Opens your season cultivator. Your cultivators above are untouched, and what the server checks counts toward the season board.';

/**
 * Practice fights (engine/practice.ts) are fought on a copy, outside the game's commands, so the
 * season server never sees them. Said only in a season, where it matters.
 */
export function practiceSeasonNote(seasonal: boolean): string | null {
  return seasonal ? 'In a season, practice stays on this device: the server never sees it, and it counts toward no board, first or deed.' : null;
}

/** Folded away only for someone not taking part: a season cultivator's card always shows. */
export const rankedFolded = (hidden: boolean, mine: boolean): boolean => hidden && !mine;
