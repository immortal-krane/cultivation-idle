import type { ItemQty, ModifierKey } from './types';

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

export const SOUL_REALM = 4;
export const SOUL_STAGES = ['Early', 'Middle', 'Late', 'Peak'] as const;

export interface SoulRankDef {
  rank: number;
  name: string;
  han: string;
  /** The realm the rank asks for: the soul does not run ahead of the body by more than a step. */
  realmReq: number;
  /** What a soul of this rank is like. */
  trait: string;
}

export const SOUL_RANKS: SoulRankDef[] = [
  { rank: 1, name: 'Awakened Soul', han: '觉魂', realmReq: 4, trait: 'It knows itself for the first time, and is startled.' },
  { rank: 2, name: 'Condensed Soul', han: '凝魂', realmReq: 5, trait: 'Gathered from a mist into a shape, and the shape holds.' },
  { rank: 3, name: 'Soul Lamp', han: '魂灯', realmReq: 7, trait: 'A light that burns without oil, and shows what hides in the dark.' },
  { rank: 4, name: 'Divine Soul', han: '神魂', realmReq: 8, trait: 'It no longer needs the body to see, only to stand.' },
  { rank: 5, name: 'Primordial Spirit', han: '元神', realmReq: 10, trait: 'The self beneath the self, older than the name you were given.' },
  { rank: 6, name: 'Yang Spirit', han: '阳神', realmReq: 12, trait: 'It walks out of the body in daylight and casts a shadow.' },
  { rank: 7, name: 'Immortal Soul', han: '仙魂', realmReq: 14, trait: 'It has stopped counting the body’s years.' },
  { rank: 8, name: 'Dao Soul', han: '道魂', realmReq: 15, trait: 'Your Dao is no longer something you hold. It is what holds you.' },
  { rank: 9, name: 'Eternal Soul', han: '永魂', realmReq: 17, trait: 'Nothing that ends can end it.' },
];

export const SOUL_RANK_BY: Record<number, SoulRankDef> = Object.fromEntries(SOUL_RANKS.map((r) => [r.rank, r]));

/** Soul force a stage of a rank asks for (seconds of nurturing at an ordinary pace). */
export function stageForce(rank: number): number {
  return Math.round(600 * Math.pow(2, Math.max(0, rank - 1)));
}

/** How a Nascent Soul's strength shapes its cultivation: its pace, and the highest rank it reaches unmended. */
export const SOUL_TALENT: Record<string, { pace: number; ceiling: number }> = {
  frail: { pace: 0.6, ceiling: 4 },
  stable: { pace: 1, ceiling: 6 },
  radiant: { pace: 1.25, ceiling: 8 },
  divine: { pace: 1.5, ceiling: 9 },
};

/** Mending a soul: one step stronger, for what it asks and at the realm it needs. */
export const SOUL_MENDING: Record<string, { to: string; realmReq: number; items: ItemQty[]; stones: number }> = {
  frail: { to: 'stable', realmReq: 5, items: [{ itemId: 'soul_essence', qty: 30 }, { itemId: 'spirit_shard', qty: 10 }], stones: 200 },
  stable: { to: 'radiant', realmReq: 8, items: [{ itemId: 'soul_essence', qty: 80 }, { itemId: 'bodhi_leaf', qty: 20 }, { itemId: 'immortal_jade', qty: 6 }], stones: 300 },
  radiant: { to: 'divine', realmReq: 13, items: [{ itemId: 'soul_essence', qty: 200 }, { itemId: 'dao_fragment', qty: 10 }], stones: 400 },
};

/**
 * What every rank gives, before the method: a share per rank. Vitality and heart-demon resistance
 * were doubled in roadmap stage 47 (a rank takes 1 to 5% of its realm's time and gave too little to
 * be worth it, docs/FAIRNESS_REPORT.md section 9); tribulation resistance was not, as the late
 * tribulations are tuned to fail now and then even when you come prepared.
 */
export const SOUL_RANK_BONUS: [ModifierKey, number][] = [
  ['maxHpPct', 4],
  ['heartDemonResist', 6],
  ['tribulationResistPct', 2],
];

/** Spiritual sense the soul adds, a rank and a stage at a time (systems/sense.ts). */
export const SENSE_PER_SOUL_RANK = 30;
export const SENSE_PER_SOUL_STAGE = 6;

/** Imprints a soul carries into the next life, a rank at a time (systems/legacy.ts). */
export const IMPRINTS_PER_SOUL_RANK = 4;

/** A failed trial shakes the soul for this long (real ms): half the pace, and no trial till it passes. */
export const SOUL_SHAKEN_MS = 60 * 60 * 1000;

// ── The trials ──────────────────────────────────────────────────────

export type TrialCheck = { kind: 'heart'; min: number } | { kind: 'karma'; min?: number; max?: number } | { kind: 'luck'; difficulty: number };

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
    toRank: 2,
    title: 'The face in the water',
    text: 'In the Sea of Consciousness there is a pool, and in the pool your own face, younger, asking why you left home.',
    choices: [
      { label: 'Tell it the truth', check: { kind: 'heart', min: 45 }, pass: 'It listens, and nods, and the water goes still. You are gathered.', fail: 'Your voice shakes on the truth. The water clouds, and the face turns away.' },
      { label: 'Tell it you had no choice', check: { kind: 'karma', max: 20 }, pass: 'It knows the lie and forgives it. Something in you condenses around the forgiving.', fail: 'It knows the lie and does not forgive it. Not yet.' },
      { label: 'Reach into the water', check: { kind: 'luck', difficulty: 0.45 }, pass: 'Your hand finds your own hand. You pull yourself out.', fail: 'There is nothing in the water but cold.' },
    ],
  },
  {
    toRank: 3,
    title: 'The lamp that will not light',
    text: 'You hold an unlit lamp in a dark that has a weight. Something in the dark is waiting for the light, and does not want it.',
    choices: [
      { label: 'Light it anyway', check: { kind: 'heart', min: 55 }, pass: 'It catches. The thing in the dark draws back, and does not come again.', fail: 'Your hand will not strike. The dark leans in.' },
      { label: 'Light it for someone else', check: { kind: 'karma', min: 10 }, pass: 'You think of someone who needs it more. The lamp lights itself.', fail: 'You think of someone, and are not sure they would thank you.' },
      { label: 'Wait for dawn', check: { kind: 'luck', difficulty: 0.55 }, pass: 'Dawn comes, inside you. The lamp was the dawn all along.', fail: 'There is no dawn in here. You wait a very long time.' },
    ],
  },
  {
    toRank: 4,
    title: 'The one you could not save',
    text: 'Someone you once failed is standing in your Sea of Consciousness, exactly as they were. They are not angry. That is worse.',
    choices: [
      { label: 'Ask their forgiveness', check: { kind: 'karma', min: 0 }, pass: 'They give it, simply. You did not know how heavy you had been.', fail: 'They would give it, but you do not believe them.' },
      { label: 'Tell them you have changed', check: { kind: 'heart', min: 60 }, pass: 'They look at you a long time and believe it. So do you.', fail: 'You have not changed enough to say it steadily.' },
      { label: 'Let them go', check: { kind: 'luck', difficulty: 0.5 }, pass: 'You open your hand. They walk away, lighter, and so do you.', fail: 'Your hand will not open.' },
    ],
  },
  {
    toRank: 5,
    title: 'The name beneath your name',
    text: 'A voice older than you asks your name. You give it. It asks again, as if you had not answered.',
    choices: [
      { label: 'Give the name you were born to', check: { kind: 'heart', min: 65 }, pass: 'You find it under the other one, small and certain. The voice says it back to you.', fail: 'You reach for it and find only the one the world calls you.' },
      { label: 'Say you have no name', check: { kind: 'luck', difficulty: 0.55 }, pass: 'The voice laughs, pleased. A spirit with no name has nothing to lose.', fail: 'The voice takes you at your word, and for a while you have none.' },
      { label: 'Ask its name first', check: { kind: 'karma', min: -50, max: 50 }, pass: 'It tells you. It is yours.', fail: 'It does not like being asked.' },
    ],
  },
  {
    toRank: 6,
    title: 'Walking out in daylight',
    text: 'Your spirit stands up out of your body and the sun is on it. Below, your body breathes on without you. It would be very easy not to go back.',
    choices: [
      { label: 'Go back', check: { kind: 'heart', min: 70 }, pass: 'You go back, because you choose to. The body welcomes you like a house with a fire lit.', fail: 'You go back, but you linger too long first, and the body has gone cold at the edges.' },
      { label: 'Cast a shadow and look at it', check: { kind: 'luck', difficulty: 0.6 }, pass: 'A spirit with a shadow is real. You return knowing it.', fail: 'There is no shadow yet. You are thinner than you thought.' },
      { label: 'Walk to the people you love', check: { kind: 'karma', min: 20 }, pass: 'You look in on each of them, unseen. Then you go home, full.', fail: 'Some of them you cannot bring yourself to look at.' },
    ],
  },
  {
    toRank: 7,
    title: 'The years you have stopped counting',
    text: 'Every year you have lived stands in a line before you, and at the end of the line, all the years you have not.',
    choices: [
      { label: 'Walk to the end of the line', check: { kind: 'heart', min: 75 }, pass: 'There is no end. You walk until that stops frightening you.', fail: 'You turn back halfway, counting again.' },
      { label: 'Embrace the first year', check: { kind: 'karma', min: 0 }, pass: 'The child you were holds on to you, and the line folds up into a single breath.', fail: 'The first year does not recognise you.' },
      { label: 'Step out of the line', check: { kind: 'luck', difficulty: 0.6 }, pass: 'Outside the line there is no counting at all.', fail: 'There is no outside. Not yet.' },
    ],
  },
  {
    toRank: 8,
    title: 'What holds you',
    text: 'Your Dao is in front of you, a thing you could put down. It asks if you would like to.',
    choices: [
      { label: 'Put it down', check: { kind: 'heart', min: 80 }, pass: 'You put it down, and are still standing, and it was holding you all along.', fail: 'You put it down and fall.' },
      { label: 'Hold it tighter', check: { kind: 'luck', difficulty: 0.6 }, pass: 'It holds you back, exactly as tight.', fail: 'It slips, the harder you hold.' },
      { label: 'Ask it what it wants', check: { kind: 'karma', min: -30, max: 30 }, pass: 'It wants what you want. That was the trial.', fail: 'It wants something you will not give it.' },
    ],
  },
  {
    toRank: 9,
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
  war: { name: 'War', perRank: [['attackPct', 5], ['critChancePct', 1.6]], line: 'The soul sharpened into a weapon.' },
  craft: { name: 'Craft', perRank: [['craftQualityFlat', 1.2], ['skillSpeedPct', 5]], line: 'The soul turned to the work of the hands.' },
  sight: { name: 'Sight', perRank: [['opportunityChancePct', 6], ['lootChancePct', 4]], line: 'The soul turned outward, to see what is there to be found.' },
  dao: { name: 'Dao', perRank: [['insightPct', 6], ['heartDemonResist', 4]], line: 'The soul turned inward, toward understanding.' },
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
}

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
];

export const SOUL_METHOD_BY: Record<string, SoulMethodDef> = Object.fromEntries(SOUL_METHODS.map((m) => [m.techniqueId, m]));
