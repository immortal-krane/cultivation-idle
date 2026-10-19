/**
 * What your Dao companion and close friends ask of you, and the days you spend on the road with your
 * companion (the Dao Companion pass, 2026-10-19; the owner's choices). Lines take {name} (theirs),
 * {item}, {qty}, {monster} and {region}; pronouns are {c:they}, {c:them} and {c:their} (data/pronouns.ts, fillPronouns).
 */

export type CompanionAskKind = 'gift' | 'foe' | 'meet';

export const ASK_LINES: Record<CompanionAskKind, string[]> = {
  gift: [
    '{name} is close to a threshold and needs {qty} {item} to settle the last of it, and would rather ask you than a stranger.',
    '{name} has been looking for {item} for a month. Somebody said you would know where to find {qty}.',
    '{name} wants {qty} {item} for a cauldron that has been cold too long, and asks you before anyone else.',
  ],
  foe: [
    'A {monster} has followed {name} on the road for days. {name} asks you to deal with {qty} of them before it becomes a habit.',
    '{name} lost a friend to the {monster}s, and asks only that {qty} fewer of them walk the world.',
    'The {monster}s have taken to sleeping where {name} meditates. With {qty} of them gone, {c:they} could sit in peace.',
  ],
  meet: [
    '{name} asks you to meet {c:them} in {region}, and will not say why, only that it is worth the walk.',
    '{name} has found something in {region} and wants to show you before anyone else sees it.',
    '{name} will be in {region} for a few days and would like company that is not a stranger.',
  ],
};

/** What they say when you answer. */
export const ASK_THANKS: Record<CompanionAskKind, string[]> = {
  gift: ['{name} turned the {item} over in {c:their} hands and did not say thank you, which is how you knew {c:they} meant it.'],
  foe: ['{name} heard it was done, and for once had nothing clever to say.'],
  meet: ['{name} was waiting where {c:they} said. It was worth the walk.'],
};

/** Days a request stands before it lapses. */
export const ASK_DAYS = 6;
/** The chance each in-game day that someone asks, when nobody is waiting on you. */
export const ASK_CHANCE_PER_DAY = 0.15;
/** Affinity for answering, and what a lapsed or refused request costs. */
export const ASK_AFFINITY = 10;
export const ASK_LAPSE_AFFINITY = 3;
/** Bond with your Dao companion for answering one of theirs. */
export const ASK_BOND = 150;
/** How many of a monster a "foe" request asks for. */
export const ASK_FOE_QTY = 5;

/**
 * Outings with your Dao companion: days on the road in a region you know. The two of you are away
 * from the meditation mat, so dual cultivation waits until you are back.
 */
export const OUTING_DAYS = 6;
/** Days between the end of one outing and the start of the next. */
export const OUTING_REST_DAYS = 4;
/** The region's goods brought home: its natives, this many times over. */
export const OUTING_GOODS_MULT = 4;
export const OUTING_BOND = 220;
/** The chance of a moment between you, told in the chronicle. */
export const OUTING_MOMENT_CHANCE = 0.4;

export const OUTING_MOMENTS: string[] = [
  'On the third night in {region} {name} fell asleep against your shoulder and pretended, in the morning, not to have.',
  '{name} found a hot spring above {region} and would not leave it for a whole day. You did not argue.',
  'A storm pinned you both under an overhang in {region}. {name} told you about the first time {c:they} held a blade.',
  'In {region} a child asked {name} for an immortal’s blessing. {name} laughed. You gave it instead, and the child believed you.',
  '{name} beat you at weiqi in a teahouse in {region}, and was unbearable about it for the rest of the trip.',
  'You and {name} climbed to the highest point in {region} at dawn and watched the qi lift off the valley like mist.',
  '{name} bought you something useless in a market in {region}, and you kept it.',
  'A bandit in {region} mistook {name} for an easy mark. You only had to watch.',
];
