/**
 * A life worth remembering (roadmap stage 46, release 1): what each life is remembered by, and the
 * weapon that earns a name in it.
 *
 * A weapon's deeds are counted while it is in your hand: every kill, a boss as many, a tribulation
 * survived as more. Enough of them and it earns a name; more, and the name grows. What a name gives
 * is small on purpose, a share of that weapon's own stats, so keeping an old weapon costs something
 * to give up but never carries a realm.
 */

/** What one deed is worth toward a weapon's name. */
export const DEED_WORTH = { kill: 1, boss: 25, storm: 100 } as const;

/** The deeds each rank of a name asks, and the share of the weapon's own stats it adds (percent). */
export const NAME_RANKS: { deeds: number; pct: number; word: string }[] = [
  { deeds: 1_000, pct: 2, word: 'Named' },
  { deeds: 5_000, pct: 3, word: 'Known' },
  { deeds: 20_000, pct: 4, word: 'Storied' },
  { deeds: 60_000, pct: 5, word: 'Renowned' },
  { deeds: 150_000, pct: 6, word: 'Legendary' },
];

/** The longest name a player may give a weapon. */
export const WEAPON_NAME_MAX = 30;

/** A won fight ending below this share of vitality is a narrow escape worth remembering. */
export const NARROW_BELOW = 0.25;

/** The names a weapon may earn, by what it has done most: chosen by the weapon, never by chance. */
export const WEAPON_NAMES = {
  kill: ['Ten Thousand Graves', 'Red Harvest', 'Widowmaker', 'Last Breath', 'Grave Wind', 'Unresting', 'Crow Feast', 'Long Night'],
  boss: ['Kingsbane', 'Crown Breaker', 'Lord Feller', 'Tyrant’s End', 'Throne Cleaver', 'Old Bane', 'Mountain Breaker', 'Sky Render'],
  storm: ['Stormborn', 'Heaven’s Answer', 'Thunder Drinker', 'Lightning Kept', 'Skyfire', 'Bolt Mother', 'Cloud Splitter', 'Tempest Heart'],
} as const;
