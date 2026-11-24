/**
 * Profile statuses: one short line a cultivator shows about themselves, chosen from this fixed list
 * (never free text, so nothing needs moderating). Saved as the line's number; null is no status.
 * The list only ever grows at the end, because a saved number points into it.
 */
export const PROFILE_STATUSES = [
  'In closed-door cultivation.',
  'Seeking a Dao companion.',
  'Walking the mortal world.',
  'Hunting in the wilds.',
  'Tempering the body.',
  'Reading the old scrolls.',
  'At the furnace, refining pills.',
  'Forging at the anvil.',
  'Drawing talismans.',
  'Seeking a worthy master.',
  'Seeking disciples.',
  'Gathering herbs on the mountain.',
  'Preparing for tribulation.',
  'Recovering from a breakthrough.',
  'Looking for a sect.',
  'Travelling between realms.',
  'Open to a friendly duel.',
  'Hunting a treasure of heaven and earth.',
  'Resting. Do not disturb.',
  'Walking my own road.',
] as const;

export function isProfileStatus(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < PROFILE_STATUSES.length;
}
