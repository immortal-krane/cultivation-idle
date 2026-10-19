import type { Duty } from './ownSect';

/**
 * The life of your sect's disciples (Roadmap stage 3; docs/SPEC.md, "Your sect's disciples as
 * people"). Each disciple has a nature, a short record of the things that have happened to them,
 * now and then something to ask of you, and errands you can send them on.
 *
 * Placeholders: {name} is the disciple, {other} a second disciple, and {d:they} / {d:them} /
 * {d:their} the disciple's pronouns (data/pronouns.ts). Write so the verb agrees for he and she
 * alike: past tense or "will". `text` is for the record ("Held the gate..."); `say` is what they
 * tell you when you walk up to them.
 */

// ── Natures ──────────────────────────────────────────────────────────

export interface TraitDef {
  id: string;
  name: string;
  /** What it does, in a few words, on their card. */
  effect: string;
  /** A line in their own voice. */
  say: string;
  /** Their worth at this duty, multiplied. */
  duty?: { duty: Duty; mult: number };
  /** How fast they cultivate, multiplied. */
  cultivation?: number;
  /** How fast loyalty grows, multiplied. */
  warmth?: number;
  /** How often they ask something of you, multiplied; and how much answering moves them. */
  asks?: number;
  feeling?: number;
  /** What an errand brings back, multiplied. */
  errands?: number;
}

export const TRAITS: TraitDef[] = [
  { id: 'diligent', name: 'Diligent', effect: 'Cultivates a fifth faster.', say: 'I was up before the bell again, Sect Master.', cultivation: 1.2 },
  { id: 'brave', name: 'Brave', effect: 'Counts a quarter more on the gate.', say: 'If they come again, put me at the front.', duty: { duty: 'guarding', mult: 1.25 } },
  { id: 'steady', name: 'Steady-handed', effect: 'A quarter more at the furnace.', say: 'A furnace is like a horse. It knows when your hands shake.', duty: { duty: 'alchemy', mult: 1.25 } },
  { id: 'sharpEyed', name: 'Sharp-eyed', effect: 'Gathers a quarter more.', say: 'Most people walk straight past the good herbs. I never do.', duty: { duty: 'gathering', mult: 1.25 } },
  { id: 'shrewd', name: 'Shrewd', effect: 'Errands bring back a quarter more.', say: 'Send me somewhere. I always come back with more than I left with.', errands: 1.25 },
  { id: 'cheerful', name: 'Cheerful', effect: 'Grows loyal half again as fast.', say: 'Good morning, Sect Master! It is a good morning, isn’t it?', warmth: 1.5 },
  { id: 'proud', name: 'Proud', effect: 'Asks more of you, and minds the answer more.', say: 'I will be the first of us to reach the next realm. Watch.', asks: 1.6, feeling: 1.5 },
  { id: 'quiet', name: 'Quiet', effect: 'Seldom asks for anything.', say: '…', asks: 0.4 },
];

export const TRAIT_BY_ID: Record<string, TraitDef> = Object.fromEntries(TRAITS.map((t) => [t.id, t]));

// ── Moments ──────────────────────────────────────────────────────────

export interface MomentDef {
  text: string;
  say: string;
}

/** The record keeps this many moments for each disciple, the newest last. */
export const STORY_KEEP = 6;
/** A moment younger than this many days is what they tell you about. */
export const STORY_FRESH_DAYS = 12;

/** Chance each day that a disciple has a moment at their duty. About one a week of play each. */
export const DUTY_MOMENT_CHANCE = 0.02;

export const DUTY_MOMENTS: Record<Duty, MomentDef[]> = {
  guarding: [
    { text: 'Turned back a wandering cultivator who tried the wards at dusk.', say: 'Somebody tried the wards at dusk. They did not try them twice.' },
    { text: 'Stood the night watch alone when the others were sick.', say: 'I stood the whole night watch myself. Somebody had to.' },
    { text: 'Found a gap in the east wall and filled it with {d:their} own hands.', say: 'There was a gap in the east wall. There isn’t now.' },
  ],
  alchemy: [
    { text: 'Ruined a whole batch, then made the best one the hall has seen.', say: 'I ruined a batch last week. The one after it was the best this hall has made.' },
    { text: 'Singed {d:their} eyebrows at the furnace, and laughed about it.', say: 'My eyebrows will grow back. The furnace is fine, which is what matters.' },
    { text: 'Found a cleaner way to fold the herbs, and taught it to the others.', say: 'I found a cleaner way to fold the herbs. The others are using it now.' },
  ],
  gathering: [
    { text: 'Found a stand of spirit grass past the rocks that nobody had seen.', say: 'There is spirit grass past the rocks that nobody had found. I found it.' },
    { text: 'Carried an injured hunter down the slope to the nearest village.', say: 'There was a hunter with a broken leg on the slope. I carried him down. It seemed the thing to do.' },
    { text: 'Came back soaked through, with every basket full.', say: 'It rained all day. The baskets came back full anyway.' },
  ],
  cultivating: [
    { text: 'Sat a whole night without moving, and came out of it calmer.', say: 'I sat the whole night through. Something settled in me.' },
    { text: 'Copied out a manual by hand to understand it, all forty pages.', say: 'I copied the manual out by hand, all forty pages. Now I understand the eleventh one.' },
    { text: 'Sparred with the guards and lost every bout, cheerfully.', say: 'I lost every bout to the guards. I am learning a great deal about losing.' },
  ],
  tending: [
    { text: 'Moved a whole terrace of seedlings uphill, out of the frost.', say: 'The frost was coming down the valley. The seedlings are higher up now.' },
    { text: 'Talked to the herbs while weeding, and swears they grew faster.', say: 'I talk to them while I weed. Laugh if you like. Look at the third terrace.' },
    { text: 'Found a new strain in the field, and kept it apart to see what it does.', say: 'One row came up a different colour. I have kept it apart. We will see.' },
  ],
  herding: [
    { text: 'Sat up two nights with a beast that would not eat, until it did.', say: 'The grey one would not eat. Two nights. It eats now, and it follows me about.' },
    { text: 'Was bitten, badly, and went straight back into the pen.', say: 'It bit me. It was frightened. I went back in, and now it isn’t.' },
    { text: 'Found an egg in the long grass that nobody had seen laid.', say: 'There was an egg in the long grass. Nobody saw it laid. I am keeping it warm.' },
  ],
  smithing: [
    { text: 'Kept the forge lit through a storm that put out every other fire on the mountain.', say: 'The storm put out every fire on the mountain except mine.' },
    { text: 'Worked a bar of iron for a whole day until it rang true.', say: 'It took all day. Listen to it ring, Sect Master.' },
    { text: 'Burned {d:their} hand on the anvil, and finished the piece first.', say: 'I finished the piece before I looked at my hand. The piece is better than the hand.' },
  ],
};

export const MOMENTS = {
  joined: { text: 'Came up the mountain and asked to be taken in.', say: 'I’m still learning where everything is kept, Sect Master.' },
  graduated: { text: 'Came to the sect from your own side, carrying your teaching.', say: 'Everything you taught me, I’m teaching the juniors now.' },
  breakthrough: { text: 'Broke through to {realm}.', say: 'I broke through to {realm}, Sect Master. Everything looks different from here.' },
  heldGate: { text: 'Held the gate against the {from}.', say: 'We held the gate against the {from}. I was there for all of it.' },
  sawYou: { text: 'Saw you cut down the {from}’s raiders at the gate.', say: 'I saw you at the gate when the {from} came. I won’t forget it.' },
  gateBroke: { text: 'Lived through the night the {from} broke the gate.', say: 'The night the gate broke… I don’t talk about it much.' },
  sworn: { text: 'Became sworn siblings with {other} under the old pine.', say: '{other} and I swore ourselves siblings under the old pine. Don’t laugh.' },
  rival: { text: 'Took {other} for a rival after a bout in the yard went the wrong way.', say: '{other} beat me in the yard. Not again.' },
  hunted: { text: 'Hunted in {region} and came back with {what}.', say: '{region} was hard going. I brought back what I could.' },
  envoy: { text: 'Carried your word to the {sect}, and was received by {elder}.', say: 'The {sect} received me, Sect Master. {elder} asked after you.' },
  escorted: { text: 'Saw a caravan safely through {region}, and was paid {what}.', say: 'The caravan got through {region} without a scratch. Neither did I, mostly.' },
  home: { text: 'Went home to see {d:their} family, and came back.', say: 'Thank you for letting me go home. My mother sends her thanks too, and a lot of dried plums.' },
  ignored: { text: 'Waited for an answer from you that never came.', say: 'You must have been busy, Sect Master. It doesn’t matter now.' },
} satisfies Record<string, MomentDef>;

/** Chance each day that two disciples become sworn siblings or rivals, if there are two free. */
export const BOND_CHANCE = 0.01;

// ── Requests: something a disciple asks of you ───────────────────────

/** Chance each day that somebody asks something, when nobody is waiting on an answer. */
export const REQUEST_CHANCE = 0.16;
/** Days a request waits before it is taken as no. */
export const REQUEST_DAYS = 8;

/** The pill a disciple needs to break into each realm (by the realm they are breaking into). */
export const BOTTLENECK_PILL: Record<number, { itemId: string; qty: number }> = {
  1: { itemId: 'spirit_condensing_pill', qty: 2 },
  2: { itemId: 'foundation_establishment_pill', qty: 1 },
  3: { itemId: 'core_condensing_pill', qty: 1 },
  4: { itemId: 'soul_condensation_pill', qty: 1 },
  5: { itemId: 'spirit_severing_pill', qty: 1 },
};
/** How far along their realm a disciple must be before a bottleneck can stop them. */
export const BOTTLENECK_AT = 0.6;

/** The beast core a disciple of this realm can use, and why each duty wants it. */
export function coreFor(realm: number): string {
  return `beast_core_${Math.min(4, Math.max(1, realm))}`;
}
export const CORE_REASONS: Record<Duty, string> = {
  guarding: 'to temper {d:their} body before the next raid',
  alchemy: 'for a pill {d:they} has been trying to work out',
  gathering: 'to trade with the herb-sellers in the valley for their best seeds',
  cultivating: 'to break open a stubborn meridian',
  tending: 'to bury at the head of the field, the way the old farmers do',
  herding: 'to feed a beast that has started to listen to {d:them}',
  smithing: 'to quench a blade in, which the old smiths swear by',
};

export const QUARRELS = [
  'who should have the last seat in the Scripture Pavilion',
  'whose turn it was to stand the dawn watch',
  'which of them was right about a line in the sect manual',
  'a sparring bout that both of them say they won',
];

export const SICK_RELATIVES = ['mother', 'father', 'grandmother', 'younger brother', 'older sister'];

/** Loyalty an answer is worth (before a proud disciple's feelings), and what refusing costs. */
export const ANSWER_LOYALTY = { gave: 15, cores: 10, refused: -5, ignored: -5, sided: 10, against: -8, spar: 3, leave: 15, kept: -10 };
/** Days a disciple is away when you let them go home. */
export const LEAVE_DAYS = 4;
/** What a material request moves them along their realm, as a share of it. */
export const CORES_PROGRESS = 0.35;

// ── Errands: somewhere you send them ─────────────────────────────────

export type ErrandKind = 'hunt' | 'escort' | 'envoy';

export interface ErrandDef {
  kind: ErrandKind;
  name: string;
  days: number;
  description: string;
}

export const ERRANDS: Record<ErrandKind, ErrandDef> = {
  hunt: { kind: 'hunt', name: 'Hunt', days: 4, description: 'Hunts what they can face in a region you have walked, and brings back what it drops.' },
  escort: { kind: 'escort', name: 'Escort a caravan', days: 3, description: 'Guards a merchant caravan through a region with a town, for pay.' },
  envoy: { kind: 'envoy', name: 'Carry your word', days: 3, description: 'Goes to an old sect’s hall with your compliments, and raises its regard for your sect.' },
};

/** Kills a hunting errand makes: a few, and more for a disciple worth more. */
export function huntKills(worth: number): number {
  return Math.round(3 + worth * 2);
}
/** Stones an escort pays, by the disciple's worth. */
export const ESCORT_PAY_PER_WORTH = 400;

/** How many disciples can be out on errands at once, by the Disciple Hall's level. */
export function errandSlots(discipleHall: number): number {
  return Math.max(1, Math.ceil(discipleHall / 2));
}
