// Your circle has a life (roadmap stage 60, Release 2; docs/STAGE-60-PEOPLE-PLAN.md).
//
// Friends turn up at your door, a friend at a full bond can be sworn as kin, the people you know
// have news of their own, and some things you do together give nothing at all. Everything here is
// small: a visit is a kindness, not a source to farm, and an idle player loses nothing.

// ── Friends who come to you ─────────────────────────────────────────

/** Chance each in-game day that a close friend or sworn kin turns up: about one visit in two weeks. */
export const VISIT_CHANCE_PER_DAY = 0.07;

export type VisitKind = 'wine' | 'spar' | 'road' | 'loan';

/** A jar of wine: a little rest, which steadies your Dao Heart. */
export const VISIT_WINE_HEART = 3;
/** A spar: insight in their Dao, a fifth of a favour of insight (data/natures.ts, FAVOUR_INSIGHT). */
export const VISIT_SPAR_INSIGHT = 30;
/** Help on the road: they fight beside you for this many in-game days. */
export const VISIT_ROAD_DAYS = 1;
/** A loan comes only when you hold fewer stones than this, before the realm's scale (x 4^realm). */
export const LOAN_SHORT = 40;
/** What a loan brings, before the realm's scale: an encounter's haul (FAVOUR_STONES). */
export const LOAN_STONES = 100;
/** Days a friend waits before minding a loan not paid back, and between each time they mind it again. */
export const LOAN_DUE_DAYS = 20;
export const LOAN_MIND_EVERY = 10;
/** Affinity a friend loses each time a loan is late; a Mercenary or Shrewd one twice as much. */
export const LOAN_LATE_AFFINITY = 3;

export const VISIT_LINES: Record<VisitKind, string[]> = {
  wine: [
    '{name} turns up with a jar of osmanthus wine and stays until it is empty. You sleep well.',
    '{name} knocks with a jar under one arm. "Nothing to celebrate. That is the point." You rest.',
    '{name} sits on your step with two cups and a warm jar, and for an evening nobody cultivates.',
  ],
  spar: [
    '{name} drops by and will not leave until you have crossed hands a few times. You see something new.',
    '{name} asks for a spar, "a light one", and it is not. You come away understanding more.',
    '{name} wants to try a move on someone. It is you. You learn from it.',
  ],
  road: [
    '{name} hears you are on the road and falls in beside you. "I was going this way anyway."',
    '{name} finds you before a hunt. "Two blades are better than one. Today, anyway."',
    '{name} catches up with you. "Point me at whatever you are fighting."',
  ],
  loan: [
    '{name} sees how thin your purse is and presses stones into your hand. "Pay me back when you can."',
    '{name} says nothing about your empty pouch, and leaves it fuller. "A loan. Do not make it a gift."',
    '{name} lends you stones without being asked. "I know you are good for it."',
  ],
};

// ── Sworn kin ─────────────────────────────────────────────────────

/** Affinity a friend must stand at before you may swear kinship. */
export const SWORN_AFFINITY = 100;
/** At most this many sworn kin at once. */
export const SWORN_MAX = 3;
/**
 * What the first of your sworn kin adds beside you in a fight, as a share of what they could do
 * (systems/allies.ts). Your Dao companion's is 0.4 and grows with your bond; kin stand a little behind.
 */
export const SWORN_ALLY_SHARE = 0.3;
/** What a bond broken (a betrayal, data/natures.ts 'betray') costs each of your sworn kin, on top of their nature. */
export const SWORN_BETRAY_AFFINITY = 5;

export const SWORN_LINES = [
  'You and {name} burn incense before heaven and earth: not born on the same day, but sworn to stand together.',
  'Three cups, three bows, and an oath. You and {name} are kin now, and the teahouse drinks to it.',
  '{name} cuts a palm and so do you. "Kin, then. For as long as either of us lives."',
];

// ── News of your circle ─────────────────────────────────────────────

/** Chance each in-game day of one piece of news from someone you know: about one in ten days. */
export const NEWS_CHANCE_PER_DAY = 0.1;
/** How much news each person's card keeps. */
export const NEWS_KEEP = 4;
/** Children a married friend may have in one life. */
export const CHILDREN_MAX = 2;
/** Days you have to send words of comfort after a loss, and what kindness then brings. */
export const COMFORT_DAYS = 10;
export const COMFORT_AFFINITY = 4;

export type NewsKind = 'breakthrough' | 'wed' | 'child' | 'loss';

/**
 * Who in a friend's life may die: far people only (owner, 2026-12-02). Never a friend, sworn kin,
 * your Dao companion or a beast.
 */
export const FAR_PEOPLE = ['grandmother', 'grandfather', 'old master', 'aunt', 'uncle', 'eldest cousin', 'old teacher'];

export const NEWS_LINES: Record<NewsKind, string[]> = {
  breakthrough: [
    '{name} broke through after a long seclusion, and sent word before anyone else.',
    'Word comes that {name} broke through. {c:They} sent you a note: "Your turn."',
    '{name} came out of seclusion a stage higher, and you hear {c:they} went looking for a fight at once.',
  ],
  wed: [
    '{name} has married a cultivator from the next valley. The letter asks why you were not there.',
    '{name} took a Dao companion of {c:their} own. You hear the wedding went on three days.',
  ],
  child: [
    '{name} has a child. {c:They} says it already cries louder than any thunder tribulation.',
    'A letter from {name}: a child, healthy and loud, and a request that you be called uncle or aunt.',
  ],
  loss: [
    '{name} has lost {c:their} {far}. {c:They} wrote only a line.',
    'Word comes that {name}\'s {far} passed in the night, of old age. {c:They} is in mourning.',
  ],
};

export const COMFORT_LINES = [
  'You write to {name}, and {c:they} writes back: "Thank you. It helped."',
  'You go to {name} and sit with {c:them} a while. Neither of you says much.',
];

// ── For the fun of it ─────────────────────────────────────────────

/** Something to do with someone for no reward at all: no count, no reminder, no daily limit. */
export interface PastimeDef {
  id: string;
  name: string;
  /** With a person (your Dao companion, a close friend or sworn kin), or with a tamed beast. */
  with: 'person' | 'beast';
  lines: string[];
}

export const PASTIMES: PastimeDef[] = [
  { id: 'clouds', name: 'Watch the clouds', with: 'person', lines: ['You and {name} lie on the ridge and name the clouds. {name} insists one is a crane.', 'You and {name} watch the clouds go over until the sun goes with them.'] },
  { id: 'go', name: 'Play go', with: 'person', lines: ['You and {name} play go until the lamp burns low. {name} wins, and pretends not to be pleased.', '{name} loses at go and asks for another game at once.'] },
  { id: 'koi', name: 'Feed the koi', with: 'person', lines: ['You and {name} feed the koi. One fat old fish takes every crumb.', '{name} gives the koi names. They do not answer to them.'] },
  { id: 'tea', name: 'Share a pot of tea', with: 'person', lines: ['You and {name} share a pot of tea and talk of nothing much.', '{name} brews the tea too strong, and you drink it anyway.'] },
  { id: 'race', name: 'Race to the ridge', with: 'beast', lines: ['You race {name} to the ridge. {name} wins, as it always does.', '{name} lets you lead until the last stretch, then is gone.'] },
  { id: 'groom', name: 'Brush its coat', with: 'beast', lines: ['You brush {name} until it leans its whole weight on you.', '{name} pretends not to like being brushed, and does not move.'] },
  { id: 'nap', name: 'Nap in the sun', with: 'beast', lines: ['You and {name} sleep in the sun all afternoon.', '{name} curls up against you and snores.'] },
];

export const PASTIME_BY_ID: Record<string, PastimeDef> = Object.fromEntries(PASTIMES.map((p) => [p.id, p]));

/** How someone of each nature takes an idle hour with you (data/natures.ts); the first trait speaks. */
/** Cast are written he or she (data/companions.ts), so the verbs here are singular. */
export const PASTIME_MOOD: Record<string, string> = {
  just: '{c:They} seems at ease, for once.',
  merciful: '{c:They} smiles the whole time.',
  ruthless: '{c:They} pretends it is a waste of time, and stays.',
  proud: '{c:They} would never say {c:they} enjoyed it.',
  ambitious: '{c:They} only mentions cultivating twice.',
  loyal: '{c:They} says {c:they} would do it again any day.',
  mercenary: '{c:They} does not ask what it was worth.',
  curious: '{c:They} asks a hundred questions about everything you pass.',
  quiet: '{c:They} says almost nothing, and seems glad of it.',
  cheerful: '{c:They} laughs at everything.',
  diligent: '{c:They} only fidgets a little about the work waiting.',
  brave: '{c:They} dares you to do it again tomorrow.',
  steady: '{c:They} takes it as seriously as the furnace.',
  sharpEyed: '{c:They} points out every bird.',
  shrewd: '{c:They} watches you as much as the game.',
  wicked: '{c:They} cheats, a little, and grins about it.',
  restless: '{c:They} wants to go somewhere else halfway through.',
  patient: '{c:They} would happily stay all day.',
};
