// Gifts between friends (roadmap stage 9, second release; supabase/migrations/006_friends_gifts.sql).
// The owner's rules (2026-10-30): one small gift a day to each friend, from a short list, friends
// added by a friend code. What is inside a gift is decided when it is opened, from the RECEIVER's
// realm (engine/systems/gifts.ts): the server holds only its kind, so no account can pass wealth to
// another, however many accounts there are.

export type GiftKind = 'envelope' | 'pill' | 'feast' | 'feed' | 'letter' | 'guard';

/** A friend online standing guard over your next breakthrough (roadmap stage 69): what it adds to that try's chance, as a companion's watch does. */
export const FRIEND_GUARD_CHANCE = 0.05;

export const GIFT_KINDS: { id: GiftKind; name: string; icon: string; says: string }[] = [
  { id: 'envelope', name: 'A red envelope', icon: '🧧', says: 'A few spirit stones, folded in red paper.' },
  { id: 'pill', name: 'Healing pills', icon: '💊', says: 'Three of the best healing pills for their realm.' },
  { id: 'feast', name: 'A feast', icon: '🍱', says: 'Two good dishes for their realm.' },
  { id: 'feed', name: 'Beast feed', icon: '🥣', says: 'Five portions of feed for their beasts, the kind their realm can make.' },
  { id: 'letter', name: 'A letter', icon: '✉️', says: 'A few kind words, and a little luck for an hour.' },
  { id: 'guard', name: 'A watch at the door', icon: '🛡️', says: `You stand guard over their next breakthrough: +${Math.round(FRIEND_GUARD_CHANCE * 100)}% chance on that try. One friend’s watch at a time.` },
];

export const GIFT_BY_KIND = Object.fromEntries(GIFT_KINDS.map((g) => [g.id, g])) as Record<GiftKind, (typeof GIFT_KINDS)[number]>;

/** A red envelope holds this share of the receiver's stone wager (data/stele.ts, wagerFor). */
export const ENVELOPE_WAGERS = 0.05;
/** How many gifts one cultivator can open a day; the rest wait for tomorrow. */
export const GIFTS_OPENED_PER_DAY = 10;
/** Most friends an account holds (the database holds the same). */
export const MAX_FRIENDS = 100;

/** Beast feed by realm, two realms to a step (data/beasts.ts, FEED_XP). */
export const FEED_BY_REALM = ['beast_feed', 'spirit_beast_feed', 'blood_marrow_feed', 'ember_kibble', 'dragon_blood_paste', 'core_marrow_broth', 'sunfire_honey', 'starlight_nectar', 'immortal_peach_nectar'];

/**
 * What a letter can say: chosen from a list, so nothing anyone writes reaches anyone else. The
 * database holds the line's number (0 to 31).
 */
export const LETTER_LINES = [
  'May your Dao be long and your road be clear.',
  'Thinking of you. Cultivate well.',
  'May your next breakthrough come easily.',
  'May the lightning spare you.',
  'Thank you for being a friend on the road.',
  'May your heart stay still and your qi run clean.',
  'Good luck in the secret realms.',
  'The tea is better with company. Visit when you can.',
  'May your rivals stay a step behind.',
  'Rest when you need to. The Dao will wait.',
];

/** A letter's little luck, for an hour. */
export const LETTER_LUCK = 3;
