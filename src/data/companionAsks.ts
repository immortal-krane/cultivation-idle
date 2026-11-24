import type { Line } from './linePicker';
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

/**
 * What the game remembers, as a request or a thanks reads it (NPC dialogue pass, data/linePicker.ts).
 * `affinity` is theirs for you (Devoted from 80, Close from 40, Acquainted from 20), `bondLevel` your
 * bond with your Dao companion, and `outings` whether the two of you have ever come home from the road.
 */
export interface AskCtx {
  affinity: number;
  partner: boolean;
  bondLevel: number;
  outings: boolean;
}

const devoted = (c: AskCtx) => c.affinity >= 80;
const close = (c: AskCtx) => c.affinity >= 40 && c.affinity < 80;
const newer = (c: AskCtx) => c.affinity < 40;
const bonded = (c: AskCtx) => c.partner && c.bondLevel >= 3;
const roadTogether = (c: AskCtx) => c.partner && c.outings;

/** Requests that fit where the two of you stand. The lines in ASK_LINES stay the plain rotation. */
export const ASK_LINES_IF: Record<CompanionAskKind, Line<AskCtx>[]> = {
  gift: [
    { when: devoted, text: '{name} has stopped pretending it is for anyone else. It is {qty} {item}, and you are the only one {c:they} would ask.' },
    { when: newer, text: '{name} hesitates over it. {c:they} would not ask a stranger for {qty} {item}, and you are not quite one any more.' },
    { when: bonded, text: '{name} says {c:they} could find {qty} {item} alone, and would rather find it with you. It is the same request, said gently.' },
  ],
  foe: [
    { when: devoted, text: '{name} does not ask you to take on the {monster}s alone. Leave {qty} for {c:them}, and stand where {c:they} can see you.' },
    { when: close, text: '{name} has been counting the {monster}s on the road. {qty} fewer would let both of you sleep better.' },
    { when: roadTogether, text: 'The {monster}s have found the road you and {name} walked together. {name} asks you to clear {qty} of them, for the memory of it.' },
  ],
  meet: [
    { when: roadTogether, text: '{name} wants to see {region} with you again, and says so as if it were a small thing.' },
    { when: devoted, text: '{name} asks you to come to {region}. There is nothing in it for either of you, and {name} says that is the point.' },
    { when: newer, text: '{name} asks you to meet {c:them} in {region}, then adds that it is fine if you cannot. It does not sound fine.' },
  ],
};

/** What they say when you answer, by how close the two of you are. */
export const ASK_THANKS_IF: Record<CompanionAskKind, Line<AskCtx>[]> = {
  gift: [
    { when: devoted, text: '{name} did not look at the {item}. {c:they} looked at you, and the thanks was all there.' },
    { when: newer, text: '{name} took the {item} with both hands, and said thank you twice, as if once might not be enough.' },
    { when: bonded, text: '{name} set the {item} down carefully and took your hand instead of saying anything.' },
  ],
  foe: [
    { when: devoted, text: '{name} walked the road at dusk without a glance over {c:their} shoulder, and told you only that it was quiet.' },
    { when: newer, text: '{name} says it was kind of you, and looks surprised to hear {c:themself} say it.' },
    { when: roadTogether, text: '{name} says the road is the way {c:they} remembered it now, and that is a thing {c:they} had not expected to miss.' },
  ],
  meet: [
    { when: devoted, text: '{name} showed you the place without a word of explanation, because by now none was needed.' },
    { when: newer, text: '{name} was early, and pretended it was luck.' },
    { when: roadTogether, text: '{name} sat beside you in {region} the way {c:they} did on the road, and the quiet was easy.' },
  ],
};
