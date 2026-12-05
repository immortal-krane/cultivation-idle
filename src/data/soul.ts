import type { ItemDef, ItemQty, ModifierKey, SkillActionDef } from './types';

/**
 * Soul cultivation (the owner's plan, approved 2026-10-16; docs/SPEC.md "Soul cultivation, the plan").
 *
 * A third cultivation beside qi and the body, opening when the Nascent Soul forms. It is nurtured
 * like qi, an action of its own that takes the slot meditation would, so time on the soul is time
 * off qi. Nine ranks, four stages each; the last stage of a rank ends in a soul trial, a short
 * scene in the Sea of Consciousness whose choices read your Dao Heart, your karma and your luck.
 *
 * The Nascent Soul's strength, graded at that breakthrough (data/realms.ts, SOUL_STRENGTHS), sets the
 * soul's pace and how high it may climb before it must be mended. A Frail soul still cultivates.
 */

/** The Soul page opens at Core Formation (the Soul Road, docs/SOUL-ROAD-PLAN.md). */
export const SOUL_REALM = 3;
export const SOUL_STAGES = ['Early', 'Middle', 'Late', 'Peak'] as const;

export interface SoulRankDef {
  rank: number;
  name: string;
  han: string;
  /** The realm the rank asks for: the soul does not run ahead of the body by more than a step. */
  realmReq: number;
  /** The stage of that realm it asks for: the three realms that share Core Formation. */
  stageReq?: number;
  /** What a soul of this rank is like. */
  trait: string;
  /** What reaching it gives, in a line, for the page. */
  gives?: string;
}

/**
 * The Soul Road: three realms before the Nascent Soul, then the nine the game always had,
 * renumbered by three. Working names for the owner.
 */
export const SOUL_RANKS: SoulRankDef[] = [
  { rank: 1, name: 'Soul Sensing', han: '感魂', realmReq: 3, stageReq: 0, trait: 'A second pulse under the first, faint, and yours.', gives: 'You feel a second pulse. The soul can be sat with.' },
  { rank: 2, name: 'Spirit Gathering', han: '聚灵', realmReq: 3, stageReq: 1, trait: 'What was scattered in you begins to come when called.', gives: 'Still Pond Meditation, a Soul Manual for everyone, and Soul Essence for a first deep sitting.' },
  { rank: 3, name: 'Sea Opening', han: '开海', realmReq: 3, stageReq: 2, trait: 'Behind the eyes, a sea, and a shore to stand on.', gives: 'You enter the Sea of Consciousness and place one memory there as an anchor.' },
  { rank: 4, name: 'Awakened Soul', han: '觉魂', realmReq: 4, trait: 'It knows itself for the first time, and is startled.', gives: 'Formed at the Nascent Soul breakthrough.' },
  { rank: 5, name: 'Condensed Soul', han: '凝魂', realmReq: 5, trait: 'Gathered from a mist into a shape, and the shape holds.', gives: 'Soul blows strike harder. A War manual’s Soul Guard catches a soul blow; a Sight manual reads the echo down a secret realm’s passage.' },
  { rank: 6, name: 'Soul Lamp', han: '魂灯', realmReq: 7, trait: 'A light that burns without oil, and shows what hides in the dark.', gives: 'Its light shows down a passage at a secret realm’s fork, and where each answer of a trial leads.' },
  { rank: 7, name: 'Divine Soul', han: '神魂', realmReq: 8, trait: 'It no longer needs the body to see, only to stand.', gives: 'You read a soul blow before it lands: it takes 15% less.' },
  { rank: 8, name: 'Primordial Spirit', han: '元神', realmReq: 10, trait: 'The self beneath the self, older than the name you were given.', gives: 'A soul avatar works your Soul Manual beside you: its focus gives a quarter more.' },
  { rank: 9, name: 'Yang Spirit', han: '阳神', realmReq: 12, trait: 'It walks out of the body in daylight and casts a shadow.', gives: 'Once a day it walks out of the body and scouts a place you have been, for something to take.' },
  { rank: 10, name: 'Immortal Soul', han: '仙魂', realmReq: 14, trait: 'It has stopped counting the body’s years.', gives: 'Once a fight, the anchor holds against a soul blow that would end you.' },
  { rank: 11, name: 'Dao Soul', han: '道魂', realmReq: 15, trait: 'Your Dao is no longer something you hold. It is what holds you.', gives: 'Imprint one Dao on the avatar: it learns 30% faster.' },
  { rank: 12, name: 'Eternal Soul', han: '永魂', realmReq: 17, trait: 'Nothing that ends can end it.', gives: 'Carry one art you learned through rebirth.' },
];

export const SOUL_RANK_BY: Record<number, SoulRankDef> = Object.fromEntries(SOUL_RANKS.map((r) => [r.rank, r]));

/** The first of the nine old realms; the three before it are the road's front. */
export const AWAKENED_RANK = 4;
/** The last rank: filling its Peak earns Eternal Memory. */
export const ETERNAL_RANK = 12;

/**
 * Soul force a stage of a rank asks for (seconds of sitting at an ordinary pace: a Stable soul, no
 * manual, Deep Contemplation). Set per realm (the Soul Road, release 4) so each realm takes about 7%
 * of the time a Human Root spends in the qi realm it asks for (`npm run soulroad`, held between 6 and
 * 8%); the three front realms together about 9% of Core Formation. It was 600 at Awakened Soul,
 * doubling to 153,600 at the Eternal Soul: 1 to 5% of the realm. Force already gathered is kept.
 */
const STAGE_FORCE = [0, 300, 450, 600, 4100, 12_300, 36_900, 49_200, 73_800, 98_500, 123_000, 147_700, 196_900, 200_000, 330_000, 400_000, 520_000, 650_000, 900_000];
export function stageForce(rank: number): number {
  return STAGE_FORCE[Math.max(1, Math.min(rank, STAGE_FORCE.length - 1))];
}

/** How a Nascent Soul's strength shapes its cultivation: its pace, and the highest rank it reaches unmended. */
export const SOUL_TALENT: Record<string, { pace: number; ceiling: number }> = {
  frail: { pace: 0.6, ceiling: 7 },
  stable: { pace: 1, ceiling: 9 },
  radiant: { pace: 1.25, ceiling: 11 },
  // The whole road, the realms past the Eternal Soul included once they open.
  divine: { pace: 1.5, ceiling: 18 },
};

/** Mending a soul: one step stronger. Soul supplies and a crafted pill, never spirit stones. */
export const SOUL_MENDING: Record<string, { to: string; realmReq: number; items: ItemQty[] }> = {
  frail: { to: 'stable', realmReq: 5, items: [{ itemId: 'soul_essence', qty: 30 }, { itemId: 'spirit_shard', qty: 10 }, { itemId: 'soul_nourishing_pill', qty: 3 }] },
  stable: { to: 'radiant', realmReq: 8, items: [{ itemId: 'soul_essence', qty: 80 }, { itemId: 'bodhi_leaf', qty: 20 }, { itemId: 'immortal_jade', qty: 6 }, { itemId: 'soul_nourishing_pill', qty: 6 }] },
  radiant: { to: 'divine', realmReq: 13, items: [{ itemId: 'soul_essence', qty: 200 }, { itemId: 'dao_fragment', qty: 10 }, { itemId: 'soul_nourishing_pill', qty: 12 }] },
};

/**
 * What every rank gives, before the method: a share per rank. Vitality and heart-demon resistance
 * were doubled in roadmap stage 47 (a rank takes 1 to 5% of its realm's time and gave too little to
 * be worth it, docs/FAIRNESS_REPORT.md section 9); tribulation resistance was not, as the late
 * tribulations are tuned to fail now and then even when you come prepared.
 */
export const SOUL_RANK_BONUS: [ModifierKey, number][] = [
  // Half again in the Soul Road's release 4, as each realm came to take about 7% of its qi realm's time.
  ['maxHpPct', 6],
  ['heartDemonResist', 9],
  ['tribulationResistPct', 2],
];

/**
 * How deep the soul is, what every rank bonus and method focus is counted by: 1 at Awakened Soul's
 * Early stage and one more a realm, as it always was. The three front realms climb from 0 to just
 * short of 1 across their twelve stages: a small bonus of their own.
 */
export function soulDepth(rank: number, stage: number): number {
  if (rank <= 0) return 0;
  if (rank < AWAKENED_RANK) return ((rank - 1) * SOUL_STAGES.length + stage) / 16;
  return rank - AWAKENED_RANK + 1 + stage / SOUL_STAGES.length;
}

/**
 * The steady soul (2026-12): what a soul keeps hold of when a breakthrough fails or a storm breaks
 * you. A plain realm of the soul gave less than a body realm for the same sitting, and its heart-demon
 * resistance guards a check a pill already wins (docs/SOUL_LEGACY_REPORT.md), so the soul road had no
 * strength of its own. Now a failure takes 4% less of your cultivation for each realm from Awakened
 * Soul, to 40% at the Soul Palace. It makes no one faster: it is there for those who walk the road.
 */
export const SOUL_KEEPS_PCT = 4;
export const SOUL_KEEPS_CAP = 40;
export function soulKeepsPct(rank: number, stage: number): number {
  if (rank < AWAKENED_RANK) return 0;
  return Math.min(SOUL_KEEPS_CAP, Math.round(soulDepth(rank, stage) * SOUL_KEEPS_PCT));
}

/** Spiritual sense the soul adds, a rank and a stage at a time (systems/sense.ts). */
export const SENSE_PER_SOUL_RANK = 30;
export const SENSE_PER_SOUL_STAGE = 6;
/** The front realms add less, so Sea Opening's Peak (30) meets Awakened Soul's Early. */
export const SENSE_PER_FRONT_RANK = 8;
export const SENSE_PER_FRONT_STAGE = 2;

export function soulSense(rank: number, stage: number): number {
  if (rank <= 0) return 0;
  if (rank < AWAKENED_RANK) return rank * SENSE_PER_FRONT_RANK + stage * SENSE_PER_FRONT_STAGE;
  return (rank - AWAKENED_RANK + 1) * SENSE_PER_SOUL_RANK + stage * SENSE_PER_SOUL_STAGE;
}

/** Imprints a soul carries into the next life, a rank at a time from Awakened Soul (systems/legacy.ts). */
export const IMPRINTS_PER_SOUL_RANK = 4;
export function soulImprints(rank: number): number {
  return Math.max(0, rank - AWAKENED_RANK + 1) * IMPRINTS_PER_SOUL_RANK;
}

// ── Soul combat (the Soul Road, release 2) ──────────────────────────

/**
 * The soul-damage bonus by realm, on soul-type hits only, counted once (systems/combat.ts): +5% at
 * Awakened Soul, +15% at Soul Lamp, +30% at the Eternal Soul's Peak. It goes by realm and stage, never
 * by unspent force, so a breakthrough never weakens the next hit. Past Eternal it stays at +30% until
 * the balance pass measures it.
 */
const SOUL_DAMAGE_BY_RANK = [0, 0, 0, 0, 5, 10, 15, 17, 19, 21, 23, 25, 27];
export function soulDamageBonusPct(rank: number, stage: number): number {
  if (rank > ETERNAL_RANK || (rank === ETERNAL_RANK && stage >= SOUL_STAGES.length - 1)) return 30;
  return SOUL_DAMAGE_BY_RANK[Math.min(rank, SOUL_DAMAGE_BY_RANK.length - 1)] ?? 0;
}

/**
 * Spiritual weakness: heavily armoured, undead and construct foes, known by their names. Their armour
 * turns at most 70% of a soul blow instead of 75%: a fifth more soul damage once the cap is reached.
 */
export const SOUL_WEAK_CAP = 0.7;
export const SOUL_WEAK_WORDS = /\b(golem|puppet|construct|automaton|skeleton|skeletal|bone|corpse|revenant|zombie|jiangshi|lich|wraith-?knight|statue|colossus|armou?red|iron-?shell|shell|tortoise|sentinel|terracotta|guardian)s?\b/i;
export function soulWeak(name: string): boolean {
  return SOUL_WEAK_WORDS.test(name) && !/spider/i.test(name);
}
/** Soul Guard: the War focus's ability, from Condensed Soul: the first soul blow of each fight is caught whole. */
export const SOUL_GUARD_RANK = 5;

/** Soul Lamp: its light can be spent at a secret realm's fork to see down a passage. */
export const SOUL_LAMP_RANK = 6;

/** Soul Ward: soul blows take this much less while it lasts (it was a flat soul defence, worth nothing late). */
export const SOUL_WARD_TURNS = 0.1;

// ── Sitting: Still and Deep Contemplation, and Clarity ──────────────

/** Clarity, 0 to 100: how steady the self is. A trial asks for `CLARITY_FOR_TRIAL`; failing one empties it. */
export const CLARITY_MAX = 100;
export const CLARITY_FOR_TRIAL = 50;
/** Still Contemplation: free, at this share of the full pace, restoring Clarity (20 every 10 minutes). */
export const STILL_PACE = 0.4;
export const STILL_CLARITY_PER_SEC = 20 / 600;
/** Deep Contemplation: the full pace, paid with Soul Essence, clouding the Sea (10 every 10 minutes). */
export const DEEP_CLARITY_PER_SEC = -10 / 600;
/** A Soul Nourishing Pill steadies the soul by this much Clarity. */
export const PILL_CLARITY = 25;
export const SOUL_PILL = 'soul_nourishing_pill';
export const SOUL_ESSENCE = 'soul_essence';

/**
 * Soul Essence a stage of Deep Contemplation spends: 2 at the front, 6 at Awakened Soul (a starter
 * offering, about seven kills of the valley's ghosts), half again each realm after. Higher grades of
 * essence come in a later release.
 */
export function essencePerStage(rank: number): number {
  if (rank < AWAKENED_RANK) return 2;
  // One Essence for 100 force at Awakened Soul, each realm after funding a quarter more force per
  // essence, in the grade the realm asks for (ESSENCE_GRADES: refined from the Divine Soul, dew from
  // the Immortal Soul).
  return Math.max(1, Math.round(((stageForce(rank) / 100) * Math.pow(0.75, rank - AWAKENED_RANK)) / essenceGrade(rank).worth));
}

/** What Spirit Gathering gives everyone: the first Soul Manual, and Essence for a first deep sitting. */
export const GATHERING_MANUAL = 'cat_soul_stillPondMeditation';
export const GATHERING_ESSENCE = 6;

/** The memory placed in the Sea at Sea Opening: an anchor the later trials answer from. */
export const SOUL_ANCHORS: { id: string; name: string; line: string }[] = [
  { id: 'master', name: 'Your master’s words', line: 'Something your master said once, that you understood only much later.' },
  { id: 'protected', name: 'Someone you protected', line: 'A face you stood in front of, when standing there cost you something.' },
  { id: 'name', name: 'Your own name', line: 'The name you were given, said the way it was said when you were small.' },
];

// ── The trials ──────────────────────────────────────────────────────

export type TrialCheck = { kind: 'heart'; min: number } | { kind: 'karma'; min?: number; max?: number } | { kind: 'luck'; difficulty: number } | { kind: 'clarity'; min: number };

export interface SoulTrialChoice {
  label: string;
  check: TrialCheck;
  pass: string;
  fail: string;
}

export interface SoulTrialDef {
  /** The rank it opens the way to (it is taken at the peak of the one before). */
  toRank: number;
  title: string;
  text: string;
  choices: SoulTrialChoice[];
}

export const SOUL_TRIALS: SoulTrialDef[] = [
  {
    toRank: 5,
    title: 'The face in the water',
    text: 'In the Sea of Consciousness there is a pool, and in the pool your own face, younger, asking why you left home.',
    choices: [
      { label: 'Tell it the truth', check: { kind: 'heart', min: 45 }, pass: 'It listens, and nods, and the water goes still. You are gathered.', fail: 'Your voice shakes on the truth. The water clouds, and the face turns away.' },
      { label: 'Tell it you had no choice', check: { kind: 'karma', max: 20 }, pass: 'It knows the lie and forgives it. Something in you condenses around the forgiving.', fail: 'It knows the lie and does not forgive it. Not yet.' },
      { label: 'Reach into the water', check: { kind: 'luck', difficulty: 0.45 }, pass: 'Your hand finds your own hand. You pull yourself out.', fail: 'There is nothing in the water but cold.' },
    ],
  },
  {
    toRank: 6,
    title: 'The lamp that will not light',
    text: 'You hold an unlit lamp in a dark that has a weight. Something in the dark is waiting for the light, and does not want it.',
    choices: [
      { label: 'Light it anyway', check: { kind: 'heart', min: 55 }, pass: 'It catches. The thing in the dark draws back, and does not come again.', fail: 'Your hand will not strike. The dark leans in.' },
      { label: 'Light it for someone else', check: { kind: 'karma', min: 10 }, pass: 'You think of someone who needs it more. The lamp lights itself.', fail: 'You think of someone, and are not sure they would thank you.' },
      { label: 'Wait for dawn', check: { kind: 'luck', difficulty: 0.55 }, pass: 'Dawn comes, inside you. The lamp was the dawn all along.', fail: 'There is no dawn in here. You wait a very long time.' },
    ],
  },
  {
    toRank: 7,
    title: 'The one you could not save',
    text: 'Someone you once failed is standing in your Sea of Consciousness, exactly as they were. They are not angry. That is worse.',
    choices: [
      { label: 'Ask their forgiveness', check: { kind: 'karma', min: 0 }, pass: 'They give it, simply. You did not know how heavy you had been.', fail: 'They would give it, but you do not believe them.' },
      { label: 'Tell them you have changed', check: { kind: 'heart', min: 60 }, pass: 'They look at you a long time and believe it. So do you.', fail: 'You have not changed enough to say it steadily.' },
      { label: 'Let them go', check: { kind: 'luck', difficulty: 0.5 }, pass: 'You open your hand. They walk away, lighter, and so do you.', fail: 'Your hand will not open.' },
    ],
  },
  {
    toRank: 8,
    title: 'The name beneath your name',
    text: 'A voice older than you asks your name. You give it. It asks again, as if you had not answered.',
    choices: [
      { label: 'Give the name you were born to', check: { kind: 'heart', min: 65 }, pass: 'You find it under the other one, small and certain. The voice says it back to you.', fail: 'You reach for it and find only the one the world calls you.' },
      { label: 'Say you have no name', check: { kind: 'luck', difficulty: 0.55 }, pass: 'The voice laughs, pleased. A spirit with no name has nothing to lose.', fail: 'The voice takes you at your word, and for a while you have none.' },
      { label: 'Ask its name first', check: { kind: 'karma', min: -50, max: 50 }, pass: 'It tells you. It is yours.', fail: 'It does not like being asked.' },
    ],
  },
  {
    toRank: 9,
    title: 'Walking out in daylight',
    text: 'Your spirit stands up out of your body and the sun is on it. Below, your body breathes on without you. It would be very easy not to go back.',
    choices: [
      { label: 'Go back', check: { kind: 'heart', min: 70 }, pass: 'You go back, because you choose to. The body welcomes you like a house with a fire lit.', fail: 'You go back, but you linger too long first, and the body has gone cold at the edges.' },
      { label: 'Cast a shadow and look at it', check: { kind: 'luck', difficulty: 0.6 }, pass: 'A spirit with a shadow is real. You return knowing it.', fail: 'There is no shadow yet. You are thinner than you thought.' },
      { label: 'Walk to the people you love', check: { kind: 'karma', min: 20 }, pass: 'You look in on each of them, unseen. Then you go home, full.', fail: 'Some of them you cannot bring yourself to look at.' },
    ],
  },
  {
    toRank: 10,
    title: 'The years you have stopped counting',
    text: 'Every year you have lived stands in a line before you, and at the end of the line, all the years you have not.',
    choices: [
      { label: 'Walk to the end of the line', check: { kind: 'heart', min: 75 }, pass: 'There is no end. You walk until that stops frightening you.', fail: 'You turn back halfway, counting again.' },
      { label: 'Embrace the first year', check: { kind: 'karma', min: 0 }, pass: 'The child you were holds on to you, and the line folds up into a single breath.', fail: 'The first year does not recognise you.' },
      { label: 'Step out of the line', check: { kind: 'luck', difficulty: 0.6 }, pass: 'Outside the line there is no counting at all.', fail: 'There is no outside. Not yet.' },
    ],
  },
  {
    toRank: 11,
    title: 'What holds you',
    text: 'Your Dao is in front of you, a thing you could put down. It asks if you would like to.',
    choices: [
      { label: 'Put it down', check: { kind: 'heart', min: 80 }, pass: 'You put it down, and are still standing, and it was holding you all along.', fail: 'You put it down and fall.' },
      { label: 'Hold it tighter', check: { kind: 'luck', difficulty: 0.6 }, pass: 'It holds you back, exactly as tight.', fail: 'It slips, the harder you hold.' },
      { label: 'Ask it what it wants', check: { kind: 'karma', min: -30, max: 30 }, pass: 'It wants what you want. That was the trial.', fail: 'It wants something you will not give it.' },
    ],
  },
  {
    toRank: 12,
    title: 'Nothing that ends',
    text: 'The Sea of Consciousness empties, wave by wave, until there is only you and the bottom of it. The bottom is very far down, and it is also you.',
    choices: [
      { label: 'Let the sea drain', check: { kind: 'heart', min: 88 }, pass: 'It drains, and you remain. Nothing that ends can end you.', fail: 'You hold on to the last wave, and the sea comes back.' },
      { label: 'Fill it again yourself', check: { kind: 'luck', difficulty: 0.65 }, pass: 'You fill it with everything you have been. It is enough. It is more than enough.', fail: 'You have not been enough things yet.' },
      { label: 'Go down to the bottom', check: { kind: 'karma', min: 30 }, pass: 'At the bottom is the first good thing you ever did. It is still shining.', fail: 'At the bottom is something you would rather not have found.' },
    ],
  },
];

export const SOUL_TRIAL_TO: Record<number, SoulTrialDef> = Object.fromEntries(SOUL_TRIALS.map((t) => [t.toRank, t]));

// ── Soul methods: the owner's Soul Arts (docs/TECHNIQUES.md, section 2) ──────

export type SoulFocus = 'war' | 'craft' | 'sight' | 'dao';

/** A method's focus, per rank. Doubled in roadmap stage 47, with the rank bonus above. */
export const SOUL_FOCUS: Record<SoulFocus, { name: string; perRank: [ModifierKey, number][]; line: string }> = {
  // Half again in the Soul Road's release 4, with the realms' longer sitting.
  war: { name: 'War', perRank: [['attackPct', 7.5], ['critChancePct', 2.4]], line: 'The soul sharpened into a weapon.' },
  craft: { name: 'Craft', perRank: [['craftQualityFlat', 1.8], ['skillSpeedPct', 7.5]], line: 'The soul turned to the work of the hands.' },
  sight: { name: 'Sight', perRank: [['opportunityChancePct', 9], ['lootChancePct', 6]], line: 'The soul turned outward, to see what is there to be found.' },
  dao: { name: 'Dao', perRank: [['insightPct', 9], ['heartDemonResist', 6]], line: 'The soul turned inward, toward understanding.' },
};

/**
 * Each Soul Art, as a method the soul is cultivated by. It is learned from the same scroll that
 * teaches its art for the soul path (data/catalogueArts.ts), so the one scroll gives both: the art to
 * fight with, and the method to hold. Its pace is its grade's potential.
 */
export interface SoulMethodDef {
  /** The soul-path technique it is learned with. */
  techniqueId: string;
  focus: SoulFocus;
  /** Pace, against an ordinary method's 1. */
  pace: number;
  /**
   * A method learned from its own scroll (roadmap stage 64), not with a soul art: its name, realm, the
   * one thing it does in a fight or a sitting (`trigger`, systems/combat.ts and modifiers), and what it
   * costs. Its pace already carries a pace drawback.
   */
  own?: { name: string; realm: number; trigger: SoulMethodTrigger; gives: string; givesMods?: [ModifierKey, number][]; drawback: string; drawbackMods?: [ModifierKey, number][]; source: 'boss' | 'pavilion' };
}

/** What a soul method of its own does: in a fight (systems/combat.ts) or as plain modifiers while held. */
export type SoulMethodTrigger = 'pressingGaze' | 'clearBell' | 'smallWorld' | 'heavenPressing' | 'thousandMirror' | 'sovereignSea';

/** Pressing Mountain Gaze: a foe whose realm is at or below your soul's rank strikes this much softer. */
export const PRESSING_GAZE_SOFTER = 0.12;
/** Clear Bell Contemplation: insight while held. */
export const CLEAR_BELL_INSIGHT = 12;
/** Small World of the Mind: a foe in the field strikes this much slower. */
export const SMALL_WORLD_SLOWER = 0.12;
/** Heaven-Pressing Will: a foe whose realm is below your soul's rank strikes this much slower. */
export const HEAVEN_PRESSING_SLOWER = 0.2;

export const SOUL_METHODS: SoulMethodDef[] = [
  { techniqueId: 'cat_soul_stillPondMeditation', focus: 'dao', pace: 1.05 },
  { techniqueId: 'cat_soul_spiritLanternVisualization', focus: 'sight', pace: 1.1 },
  { techniqueId: 'cat_soul_sevenBellsSoulGuard', focus: 'war', pace: 1.15 },
  { techniqueId: 'cat_soul_thousandThreadsSpiritSense', focus: 'sight', pace: 1.2 },
  { techniqueId: 'cat_soul_dreamWalkingButterflyArt', focus: 'dao', pace: 1.2 },
  { techniqueId: 'cat_soul_soulNeedleScripture', focus: 'war', pace: 1.25 },
  { techniqueId: 'cat_soul_mirrorPalaceSoulCanon', focus: 'craft', pace: 1.3 },
  { techniqueId: 'cat_soul_ninefoldSoulLotus', focus: 'war', pace: 1.35 },
  { techniqueId: 'cat_soul_undyingEmberSoulScripture', focus: 'craft', pace: 1.4 },
  { techniqueId: 'cat_soul_primordialTrueSelfCanon', focus: 'dao', pace: 1.5 },
  // The later chapters (release 5, 2026-11-12): the pace stays at the best there was, so a later
  // method is a choice of focus, not a faster soul.
  { techniqueId: 'cat_soul_goldenLampSoulSutra', focus: 'sight', pace: 1.5 },
  { techniqueId: 'cat_soul_venerableMindPalaceCanon', focus: 'dao', pace: 1.5 },
  { techniqueId: 'cat_soul_ancestralSoulBell', focus: 'war', pace: 1.5 },
  { techniqueId: 'cat_soul_fateReadingSoulArt', focus: 'sight', pace: 1.5 },
  { techniqueId: 'cat_soul_primordialSpiritSea', focus: 'dao', pace: 1.5 },
  { techniqueId: 'cat_soul_chaosMindForge', focus: 'craft', pace: 1.5 },
  { techniqueId: 'cat_soul_originSoulMirror', focus: 'dao', pace: 1.5 },
  { techniqueId: 'cat_soul_genesisThoughtSeeds', focus: 'craft', pace: 1.5 },
  { techniqueId: 'cat_soul_boundlessSoulSky', focus: 'sight', pace: 1.5 },
  { techniqueId: 'cat_soul_namelessSelfCanon', focus: 'war', pace: 1.5 },
  { techniqueId: 'cat_soul_eternalSoulLamp', focus: 'dao', pace: 1.5 },
  // Methods of their own (roadmap stage 64): the middle tier, one for each of suppression, insight
  // and domain, then the late tier of the same three.
  {
    techniqueId: 'sm_pressingMountainGaze', focus: 'war', pace: 1.0,
    own: { name: 'Pressing Mountain Gaze', realm: 5, trigger: 'pressingGaze', gives: `A foe whose realm is no higher than your soul’s rank strikes ${PRESSING_GAZE_SOFTER * 100}% softer.`, drawback: 'Your soul grows at an ordinary pace (×1.00).', source: 'boss' },
  },
  {
    techniqueId: 'sm_clearBellContemplation', focus: 'dao', pace: 1.25,
    own: { name: 'Clear Bell Contemplation', realm: 5, trigger: 'clearBell', gives: `Insight +${CLEAR_BELL_INSIGHT}% while held.`, drawback: 'Soul defence −10%.', drawbackMods: [['soulDefensePct', -10]], source: 'pavilion' },
  },
  {
    techniqueId: 'sm_smallWorldOfTheMind', focus: 'sight', pace: 1.2,
    own: { name: 'Small World of the Mind', realm: 6, trigger: 'smallWorld', gives: `Foes in the field it lays strike ${SMALL_WORLD_SLOWER * 100}% slower.`, drawback: 'Max qi −10%, to hold the field up.', drawbackMods: [['maxQiPct', -10]], source: 'boss' },
  },
  {
    techniqueId: 'sm_heavenPressingWill', focus: 'war', pace: 1.1,
    own: { name: 'Heaven-Pressing Will', realm: 7, trigger: 'heavenPressing', gives: `A foe whose realm is below your soul’s rank strikes ${HEAVEN_PRESSING_SLOWER * 100}% slower under its weight. It eases the Lantern in the Dreaming Sea.`, drawback: 'Heart demons find you easier: heart demon resistance −10.', drawbackMods: [['heartDemonResist', -10]], source: 'boss' },
  },
  {
    techniqueId: 'sm_thousandMirrorReflection', focus: 'dao', pace: 1.3,
    own: { name: 'Thousand-Mirror Reflection', realm: 7, trigger: 'thousandMirror', gives: 'Insight +20% and stability +10% while held.', givesMods: [['insightPct', 20], ['stabilityPct', 10]], drawback: 'Attack −6%.', drawbackMods: [['attackPct', -6]], source: 'pavilion' },
  },
  {
    techniqueId: 'sm_sovereignSeaDomain', focus: 'sight', pace: 1.25,
    own: { name: 'Sovereign Sea Domain', realm: 8, trigger: 'sovereignSea', gives: 'The weight of your sea wraps you: qi shield +15% and soul defence +15% while held.', givesMods: [['qiShieldPct', 15], ['soulDefensePct', 15]], drawback: 'Max qi −12%, to hold the sea up.', drawbackMods: [['maxQiPct', -12]], source: 'boss' },
  },
];

export const SOUL_METHOD_BY: Record<string, SoulMethodDef> = Object.fromEntries(SOUL_METHODS.map((m) => [m.techniqueId, m]));

// ── The middle road (the Soul Road, release 3) ──────────────────────

/** Divine Soul: you read a soul blow before it lands, and it takes this much less. */
export const DIVINE_READ_RANK = 7;
export const DIVINE_READ_TURNS = 0.15;
/** Primordial Spirit: a soul avatar works your manual beside you; its focus gives this much more. */
export const AVATAR_RANK = 8;
export const AVATAR_FOCUS_MULT = 1.25;
/** Yang Spirit: once a day the soul walks out and scouts a place you have been. */
export const SCOUT_RANK = 9;
/** Immortal Soul: once a fight, the anchor holds against a soul blow that would end you. */
export const ANCHOR_HOLDS_RANK = 10;
/** Dao Soul: one Dao imprinted on the avatar learns this much faster. */
export const IMPRINT_RANK = 11;
export const IMPRINT_INSIGHT_MULT = 1.3;
/** Eternal Soul: one art you learned is carried through rebirth. */
export const KEEP_ART_RANK = 12;
/** Sense the Flaw (a Craft manual): a slip in hand crafting is caught, a quarter of it. */
export const FLAW_CAUGHT = 0.25;
/** Recognize the Illusion (a Dao manual): each trial answered this life steadies you against a heart demon. */
export const ILLUSION_RESOLVE_PER_ANSWER = 4;

/** The personal answer, from the anchor placed at Sea Opening, asks a Sea this clear. */
export const PERSONAL_CLARITY = 70;

/** Soul-calming incense: lit once a stage, it burns the whole stage, through pauses and failures. */
export const INCENSE_ID = 'soul_calming_incense';
/** Lit, Deep Contemplation no longer clouds the Sea, and every sitting goes this much faster. */
export const INCENSE_PACE = 1.2;

/**
 * Soul Essence and its higher grades: a Deep stage costs `essencePerStage` in the grade the realm
 * asks for, each grade worth this many of the one before.
 */
export const ESSENCE_GRADES: { id: string; from: number; worth: number }[] = [
  { id: 'soul_essence', from: 1, worth: 1 },
  { id: 'refined_soul_essence', from: 7, worth: 5 },
  { id: 'primordial_soul_dew', from: 10, worth: 25 },
];
export function essenceGrade(rank: number): { id: string; from: number; worth: number } {
  return ESSENCE_GRADES.findLast((g) => rank >= g.from) ?? ESSENCE_GRADES[0];
}

/** Each realm's remnant, from Condensed Soul on: once a realm, won from a king, bound at the first trial. */
export const remnantId = (rank: number) => `soul_remnant_${rank}`;
export const REMNANT_FROM = 5;

export const SOUL_ROAD_ITEMS: ItemDef[] = [
  { id: 'soul_calming_incense', name: 'Soul-Calming Incense', category: 'material', icon: '🪔', sellPrice: 600, description: 'Lit for a stage of the soul, it burns the whole stage, through pauses and failures: Deep Contemplation no longer clouds the Sea, and the soul is nurtured a fifth faster.' },
  { id: 'refined_soul_essence', name: 'Refined Soul Essence', category: 'material', icon: '💠', sellPrice: 4000, description: 'Five Soul Essence pressed into one. Deep Contemplation spends it from the Divine Soul on.' },
  { id: 'primordial_soul_dew', name: 'Primordial Soul Dew', category: 'material', icon: '💧', sellPrice: 60_000, description: 'Dew that gathers on a soul older than its body. Deep Contemplation spends it from the Immortal Soul on.' },
  ...[5, 6, 7, 8, 9, 10, 11, 12].map(
    (rank): ItemDef => ({
      id: remnantId(rank),
      name: `Remnant of ${SOUL_RANK_BY[rank].name}`,
      category: 'material',
      icon: '🕯️',
      sellPrice: 0,
      description: `What is left of a soul that reached ${SOUL_RANK_BY[rank].name}, won from a king once a life. Bound at the first trial into ${SOUL_RANK_BY[rank].name}, it stays bound through failures.`,
    }),
  ),
];

export const SOUL_RECIPES: SkillActionDef[] = [
  { id: 'brew_soul_incense', skill: 'alchemy', name: 'Soul-Calming Incense', icon: '🪔', level: 40, intervalSec: 15, xp: 300, realmReq: 4, inputs: [{ itemId: 'soul_calming_orchid', qty: 2 }, { itemId: 'soul_nurturing_wood', qty: 1 }], outputs: [{ itemId: 'soul_calming_incense', qty: 1 }] },
  { id: 'refine_soul_essence', skill: 'alchemy', name: 'Refined Soul Essence', icon: '💠', level: 70, intervalSec: 20, xp: 900, realmReq: 8, inputs: [{ itemId: 'soul_essence', qty: 5 }, { itemId: 'soul_calming_orchid', qty: 1 }], outputs: [{ itemId: 'refined_soul_essence', qty: 1 }] },
  { id: 'condense_soul_dew', skill: 'alchemy', name: 'Primordial Soul Dew', icon: '💧', level: 100, intervalSec: 30, xp: 6000, realmReq: 14, inputs: [{ itemId: 'refined_soul_essence', qty: 5 }, { itemId: 'dao_fragment', qty: 1 }], outputs: [{ itemId: 'primordial_soul_dew', qty: 1 }] },
];

/**
 * The fourth answer in each trial, from the memory placed at Sea Opening (drafts for the owner to
 * approve). It asks a clear Sea rather than a strong heart, good karma or luck.
 */
export const PERSONAL_ANSWERS: Record<number, Record<string, { label: string; pass: string }>> = {
  5: {
    master: { label: 'Say what your master told you', pass: 'You say it, and the face nods as if it had waited years to hear it. The water stills.' },
    protected: { label: 'Tell it who you stood in front of', pass: 'The young face looks past you to the one you shielded, and is no longer afraid of what you became.' },
    name: { label: 'Say your name, as it was said at home', pass: 'It is the face’s name too. It smiles, and sinks, and you are gathered.' },
  },
  6: {
    master: { label: 'Light it the way you were taught', pass: 'Your hands remember your master’s before you do. The flame takes.' },
    protected: { label: 'Light it for the one you protected', pass: 'You think of them in the dark, and the lamp will not leave them there. It lights.' },
    name: { label: 'Speak your name into the wick', pass: 'The flame takes your name and burns with it, steady, and the dark draws back.' },
  },
  7: {
    master: { label: 'Tell them what your master said about failing', pass: 'They laugh, the way they used to. It was good advice for both of you.' },
    protected: { label: 'Tell them about the one you did save', pass: 'They are glad. It is enough that someone was.' },
    name: { label: 'Give them your name, and ask theirs', pass: 'You had forgotten it. They give it back to you, and you keep it.' },
  },
  8: {
    master: { label: 'Answer with the name your master called you', pass: 'Not the name the world uses. The voice accepts it, and so do you.' },
    protected: { label: 'Answer with the name they called you', pass: 'It is the truest name you have been given. The voice falls silent, satisfied.' },
    name: { label: 'Answer a third time, as a child would', pass: 'Said without fear, it is the name beneath the name. The voice says it back.' },
  },
  9: {
    master: { label: 'Go back, as your master would', pass: 'There is work left, and a teacher’s road to walk. The body is warm when you return.' },
    protected: { label: 'Go back for the one you protected', pass: 'Someone still needs you standing. The body wakes the moment you think of them.' },
    name: { label: 'Go back, calling your own name', pass: 'Your body answers to it. You step back in as easily as through a door.' },
  },
  10: {
    master: { label: 'Count only the years your master gave you', pass: 'They are the only years that need counting. The line folds into them.' },
    protected: { label: 'Find the year you stood in front of them', pass: 'That year is brighter than all the rest. You stand in it, and stop counting.' },
    name: { label: 'Say your name to every year', pass: 'Each one knows it. None of them can take it, and none of them are needed.' },
  },
  11: {
    master: { label: 'Hold it as your master held theirs', pass: 'Lightly, and without letting go. It holds you back the same way.' },
    protected: { label: 'Hold it for the one you protected', pass: 'A Dao held for someone else does not slip. It holds you both.' },
    name: { label: 'Give it your name', pass: 'It takes your name, and you take its. Neither of you puts the other down.' },
  },
  12: {
    master: { label: 'Remember your master’s last words', pass: 'They were not an ending. The sea fills with them, and you remain.' },
    protected: { label: 'Remember that they are still alive', pass: 'Something that lives because of you cannot end, and neither can you.' },
    name: { label: 'Say your name at the bottom of the sea', pass: 'It comes back from every shore at once. Nothing that ends can end it.' },
  },
};

// ── Past the Eternal Soul (the Soul Road, release 4) ────────────────

/**
 * The six realms after the Eternal Soul, each gated by a qi realm past Dao Ancestor. Their trials and
 * personal answers are drafts for the owner to approve.
 */
export const SOUL_RANKS_BEYOND: SoulRankDef[] = [
  { rank: 13, name: 'Soul Palace', han: '魂宫', realmReq: 18, trait: 'The Sea has walls now, and a hall at its centre.', gives: 'Place one soul art at the palace’s centre: it strikes a quarter harder.' },
  { rank: 14, name: 'World Soul', han: '界魂', realmReq: 24, trait: 'It is as wide as the places it has seen.', gives: 'Once a day, project your sense into the world and draw out a chance encounter.' },
  { rank: 15, name: 'Chaos Soul', han: '混魂', realmReq: 26, trait: 'What came to unmake it, it keeps.', gives: 'Hostile souls you have absorbed protect you: soul blows take another 10% less.' },
  { rank: 16, name: 'Origin Soul', han: '源魂', realmReq: 29, trait: 'It remembers the first thing that ever thought.', gives: 'A warning before a boss’s blow: bosses strike 10% less.' },
  { rank: 17, name: 'Unbound Soul', han: '无缚魂', realmReq: 33, trait: 'Nothing holds it in the body except its own wish.', gives: 'The avatar echoes the palace art: it strikes half again as hard.' },
  { rank: 18, name: 'True Self', han: '真我', realmReq: 41, trait: 'There was never anything else.', gives: 'The palace art evolves into your own: it strikes a third harder again.' },
];
SOUL_RANKS.push(...SOUL_RANKS_BEYOND);
for (const r of SOUL_RANKS_BEYOND) SOUL_RANK_BY[r.rank] = r;

/** The last rank of all. */
export const TRUE_SELF_RANK = 18;
/** The palace art: one soul art made stronger by the Soul Palace, echoed by the Unbound Soul, evolved by the True Self. */
export const PALACE_RANK = 13;
export const WORLD_SOUL_RANK = 14;
export const CHAOS_SOUL_RANK = 15;
export const CHAOS_TURNS = 0.1;
export const ORIGIN_SOUL_RANK = 16;
export const ORIGIN_WARNING = 0.1;
export function palaceArtMult(rank: number): number {
  if (rank < PALACE_RANK) return 1;
  return 1.25 * (rank >= 17 ? 1.5 : 1) * (rank >= TRUE_SELF_RANK ? 4 / 3 : 1);
}

/**
 * The Sense margin: your Sense against what a cultivator of the foe's realm has from realm alone.
 * Qi realm alone outgrows every fixed number late, so only the soul builds a margin.
 */
export const MARGIN_PER_REALM = 45;
/** Margin 150: you see a boss's next blow coming, and it takes this much less. */
export const MARGIN_SEE_BLOW = 150;
export const MARGIN_SEE_TURNS = 0.1;
/** Margin 300: you sense what lies behind a door: both passages of a fork are seen. */
export const MARGIN_SEE_DOOR = 300;

SOUL_TRIALS.push(
  {
    toRank: 13,
    title: 'The palace with no door',
    text: 'In the middle of your Sea stands a palace you did not build. It has no door, and someone inside is waiting for you to find one.',
    choices: [
      { label: 'Walk through the wall', check: { kind: 'heart', min: 90 }, pass: 'The wall was only your doubt. Inside, the hall is yours, and so is the one who waited.', fail: 'The wall is as hard as your doubt. You stand outside.' },
      { label: 'Build a door', check: { kind: 'luck', difficulty: 0.65 }, pass: 'Your hands know the shape before you do. The door opens inward.', fail: 'The door you build opens onto more wall.' },
      { label: 'Knock, and wait', check: { kind: 'karma', min: 20 }, pass: 'Someone you once helped opens it from the inside.', fail: 'Nobody comes. You have not left anyone inside.' },
    ],
  },
  {
    toRank: 14,
    title: 'Every place you have stood',
    text: 'Every place you have ever stood rises out of the Sea at once, and each one asks to be the one you belong to.',
    choices: [
      { label: 'Belong to all of them', check: { kind: 'heart', min: 92 }, pass: 'They fold into you like rivers into the sea. Your soul is as wide as the world it has seen.', fail: 'They pull in every direction, and you come apart a little.' },
      { label: 'Choose the first village', check: { kind: 'karma', min: 0 }, pass: 'The others make room for it, and grow around it.', fail: 'The village does not remember you kindly.' },
      { label: 'Close your eyes and let them find you', check: { kind: 'luck', difficulty: 0.68 }, pass: 'They find you, one by one, and stay.', fail: 'They wander off, unsure who they were looking for.' },
    ],
  },
  {
    toRank: 15,
    title: 'What came to unmake you',
    text: 'Every soul you have broken comes back, not angry, only hungry, and asks for a little of you each.',
    choices: [
      { label: 'Give each of them a little', check: { kind: 'karma', min: 30 }, pass: 'They take only what you give, and stay to guard what is left.', fail: 'They take more than you give.' },
      { label: 'Take them into yourself', check: { kind: 'heart', min: 94 }, pass: 'You hold them, all of them, and they become a wall around your Sea.', fail: 'They are heavier than you thought.' },
      { label: 'Let the chaos decide', check: { kind: 'luck', difficulty: 0.7 }, pass: 'The chaos decides you are worth keeping.', fail: 'The chaos does not decide anything at all.' },
    ],
  },
  {
    toRank: 16,
    title: 'The first thought',
    text: 'Below the bottom of the Sea there is a thought older than anything that thinks. It is waiting to be thought again.',
    choices: [
      { label: 'Think it', check: { kind: 'heart', min: 95 }, pass: 'It was a very simple thought. Now it is yours.', fail: 'It is too large for you yet.' },
      { label: 'Let it think you', check: { kind: 'luck', difficulty: 0.7 }, pass: 'You are thought, gently, and come back whole.', fail: 'It forgets you halfway through.' },
      { label: 'Leave it sleeping', check: { kind: 'karma', min: -20, max: 40 }, pass: 'Some things are better left asleep. Knowing it is the origin of wisdom.', fail: 'It wakes anyway, and does not like you.' },
    ],
  },
  {
    toRank: 17,
    title: 'The last thread',
    text: 'One thread still ties your soul to your body. It would be very easy to cut, and you would be free.',
    choices: [
      { label: 'Keep it, and choose to', check: { kind: 'heart', min: 97 }, pass: 'A thread you keep by choice is not a binding. You are unbound, and still here.', fail: 'You keep it, but only because you are afraid.' },
      { label: 'Cut it, and come back anyway', check: { kind: 'luck', difficulty: 0.72 }, pass: 'You come back because you want to. Nothing holds you now but that.', fail: 'You drift a long way before you remember the way home.' },
      { label: 'Tie it to someone else', check: { kind: 'karma', min: 40 }, pass: 'It holds to them, and they do not mind. You are free and not alone.', fail: 'There is no one who would hold it.' },
    ],
  },
  {
    toRank: 18,
    title: 'The one who was always there',
    text: 'At the centre of everything you are, someone has been sitting the whole time. They look up when you come in.',
    choices: [
      { label: 'Sit down beside them', check: { kind: 'heart', min: 99 }, pass: 'There is room for two, and then for one. There was never anything else.', fail: 'You cannot sit still yet.' },
      { label: 'Ask who they are', check: { kind: 'luck', difficulty: 0.75 }, pass: 'They tell you, and it is your name, and it is true.', fail: 'They smile and do not answer.' },
      { label: 'Thank them', check: { kind: 'karma', min: 50 }, pass: 'They have waited a long time to be thanked. They stand, and you are one.', fail: 'They accept it, and wait a while longer.' },
    ],
  },
);
for (const t of SOUL_TRIALS) SOUL_TRIAL_TO[t.toRank] = t;

Object.assign(PERSONAL_ANSWERS, {
  13: {
    master: { label: 'Open it the way your master opened theirs', pass: 'There was always a door. Your master showed you where, a long time ago.' },
    protected: { label: 'Let the one you protected let you in', pass: 'They are inside, and they open it for you as you once opened one for them.' },
    name: { label: 'Write your name on the wall', pass: 'The wall knows the name and becomes a door to it.' },
  },
  14: {
    master: { label: 'Belong where your master first found you', pass: 'Every other place grows out of that one.' },
    protected: { label: 'Belong where they are', pass: 'The world arranges itself around them, and you are wide enough to hold it.' },
    name: { label: 'Answer each place with your name', pass: 'Each one knows it now. You are the world’s, and it is yours.' },
  },
  15: {
    master: { label: 'Do what your master would have done', pass: 'Mercy, and then a wall. The broken souls stand guard.' },
    protected: { label: 'Stand in front of them, as you once did', pass: 'They see what you are guarding, and turn to guard it with you.' },
    name: { label: 'Tell them who broke them', pass: 'You say your name. They take it, and forgive it, and stay.' },
  },
  16: {
    master: { label: 'Think it with your master’s patience', pass: 'Slowly, the way you were taught. It fits.' },
    protected: { label: 'Think of them, and let that be the thought', pass: 'It was always a thought about someone. Now it is about them.' },
    name: { label: 'Let your name be the first thought', pass: 'Before anything was, there was a name. It was yours.' },
  },
  17: {
    master: { label: 'Keep it for your master’s sake', pass: 'A promise kept by choice is the lightest thread there is.' },
    protected: { label: 'Keep it for the one you protected', pass: 'They still need you here. That is not a binding. That is a reason.' },
    name: { label: 'Keep it, and call it by your name', pass: 'It was never a thread. It was you, and you are unbound.' },
  },
  18: {
    master: { label: 'Bow, as you bowed to your master', pass: 'They bow back. It was you all along, and you are home.' },
    protected: { label: 'Tell them about the one you protected', pass: 'They listen, and they smile, and they were always you.' },
    name: { label: 'Say your name to them', pass: 'They say it with you. There was never anything else.' },
  },
});

SOUL_ROAD_ITEMS.push(
  ...SOUL_RANKS_BEYOND.map(
    (r): ItemDef => ({
      id: remnantId(r.rank),
      name: `Remnant of ${r.name}`,
      category: 'material',
      icon: '🕯️',
      sellPrice: 0,
      description: `What is left of a soul that reached ${r.name}, won from a king once a life. Bound at the first trial into ${r.name}, it stays bound through failures.`,
    }),
  ),
);
