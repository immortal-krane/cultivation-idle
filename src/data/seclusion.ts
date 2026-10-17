// Closed-Door Seclusion (闭关). See docs/SPEC.md (M11) §1.
//
// You seal the cave and commit to a stretch of time. Cultivation runs far faster and your qi
// settles, but you cannot act, and the world does not wait: auctions open and close, missions
// expire, rivals advance, your sect is raided and you hear about it afterwards.
//
// The point is that waiting becomes a decision with a price, rather than an absence.

export interface SeclusionTermDef {
  id: string;
  name: string;
  /** In-game days sealed in. */
  days: number;
  /** Cultivation multiplier for the whole term, seeking insight. */
  cultivationMult: number;
  /** Cultivation multiplier for the whole term, cultivating qi alone: faster, and no insight. */
  qiMult: number;
  /** Turbulence drains this many extra points per day. */
  calmPerDay: number;
  /** Dao insight granted on completion, scaled by realm. */
  insight: number;
  description: string;
}

// Worth at most double, for the longest term (it was up to 3.4x). The pace of cultivation is set for
// a cultivator meditating normally (data/realms.ts); at 3.4x a night sealed in was a whole realm.
// Sealed in for qi alone, a term runs a quarter faster again and gives up its insight.
export const SECLUSION_TERMS: SeclusionTermDef[] = [
  {
    id: 'short',
    name: 'A short retreat',
    days: 7,
    cultivationMult: 1.25,
    qiMult: 1.5,
    calmPerDay: 3,
    insight: 30,
    description: 'A week behind a sealed door. Long enough to settle a turbulent core, short enough that little changes outside.',
  },
  {
    id: 'season',
    name: 'A season sealed',
    days: 30,
    cultivationMult: 1.5,
    qiMult: 1.75,
    calmPerDay: 5,
    insight: 140,
    description: 'A month. You will come out to missions expired and at least one auction missed.',
  },
  // A player found the jump from a month (two hours of play) to a year (a whole day) too wide to
  // plan around. Three months sit between: about six hours, a working day or a night's sleep.
  {
    id: 'quarter',
    name: 'Three months behind the door',
    days: 90,
    cultivationMult: 1.6,
    qiMult: 1.85,
    calmPerDay: 6,
    insight: 330,
    description: 'A full season. The weather will have turned, and so will a few of the people who knew you.',
  },
  {
    id: 'year',
    name: 'A year and a day',
    days: 365,
    cultivationMult: 1.75,
    qiMult: 2,
    calmPerDay: 8,
    insight: 900,
    description: 'The classical term. Rivals will have moved. Somebody will have assumed you were dead.',
  },
  {
    id: 'decade',
    name: 'Ten years of silence',
    days: 3650,
    cultivationMult: 2,
    qiMult: 2.25,
    calmPerDay: 12,
    insight: 6000,
    description: 'For those with lifespan to spend and nothing left outside worth attending to.',
  },
];

export const SECLUSION_BY_ID: Record<string, SeclusionTermDef> = Object.fromEntries(
  SECLUSION_TERMS.map((t) => [t.id, t]),
);

/**
 * What a term is for, chosen when the door is sealed: insight (the term's insight when it is served,
 * and cultivation a little faster), qi (cultivation faster still, and no insight), or the heart (no
 * faster cultivation and no insight: the Dao Heart settles instead, a little each day).
 */
export type SeclusionFocus = 'insight' | 'qi' | 'heart' | 'soul';

/**
 * Settling the heart: each day sealed in, the Dao Heart closes this share of the way to 100. Slow
 * near the top on purpose: from 50, a season (30 days) brings it to about 63, three months to about
 * 80, a year to about 99. A player asked how to raise it besides Opportunities, which are slow; this
 * is a way that costs real time and the term's cultivation, so it is earned rather than bought.
 */
export const HEART_SETTLE_PER_DAY = 0.01;

/** The Dao Heart a term settling the heart would end at, from where it is now. */
export function heartAfter(daoHeart: number, days: number): number {
  return 100 - (100 - daoHeart) * Math.pow(1 - HEART_SETTLE_PER_DAY, days);
}

/** Breaking seclusion early keeps only this share of the term's reward. */
/**
 * Moments behind the door (the Seclusion pass): now and then during a term something happens, and
 * you choose what to do with it. Each has a default, taken when you are away and it goes unanswered:
 * the safe one, so being away never costs you anything but the chance.
 */
export type MomentKind = 'vision' | 'whisper' | 'knock' | 'tide';

export interface MomentDef {
  title: string;
  text: string;
  choices: { id: string; label: string; hint: string }[];
  /** Taken when the moment passes unanswered. */
  fallback: string;
}

export const MOMENTS: Record<MomentKind, MomentDef> = {
  vision: {
    title: 'A vision',
    text: 'Deep in the breath, something opens: a road, a river, a figure that might be you, walking the Dao ahead of you.',
    choices: [
      { id: 'follow', label: 'Follow it', hint: 'Insight into your chosen Dao' },
      { id: 'pass', label: 'Let it pass', hint: 'A little Dao Heart' },
    ],
    fallback: 'pass',
  },
  whisper: {
    title: 'A whisper',
    text: 'In the silence something speaks in your own voice, and it knows every doubt you have ever had.',
    choices: [
      { id: 'face', label: 'Face it', hint: 'A steady heart wins Dao Heart and insight; a shaken one loses some' },
      { id: 'ignore', label: 'Keep breathing', hint: 'Nothing gained, nothing lost' },
    ],
    fallback: 'ignore',
  },
  knock: {
    title: 'A knock at the door',
    text: 'Three knocks, patient. Whoever it is does not call out, and does not go away.',
    choices: [
      { id: 'open', label: 'Open it a crack', hint: 'Whoever it is leaves something' },
      { id: 'silent', label: 'Stay silent', hint: 'Calmer qi, a steadier heart' },
    ],
    fallback: 'silent',
  },
  tide: {
    title: 'A tide of qi',
    text: 'The qi of the mountain rises around you all at once, more than you could ever draw on a common day.',
    choices: [
      { id: 'draw', label: 'Draw it in', hint: 'Qi: about ten minutes of meditation at once' },
      { id: 'steady', label: 'Let it steady you', hint: 'Stability for your base' },
    ],
    fallback: 'steady',
  },
};

/** How many moments a term holds: one for a short term, up to four for ten years. */
export function momentsFor(days: number): number {
  return days <= 30 ? 1 : days <= 90 ? 2 : days <= 365 ? 3 : 4;
}

export const EARLY_EXIT_KEEP = 0.25;
/** And it costs this much Dao Heart: you promised yourself something and did not do it. */
export const EARLY_EXIT_DAO_HEART = 8;

/** Seclusion is only available once your foundation can survive being left alone. */
export const SECLUSION_REALM_REQ = 1;

/**
 * A term longer than the years you have left will kill you in the cave. The game refuses rather
 * than letting a player sleepwalk into it.
 */
export function yearsOf(days: number): number {
  return days / 365;
}

// ── Facing the Wall (面壁思过) ────────────────────────────────────────────────────────────────
//
// A term of its own behind the sealed door: not to cultivate but to sit before a bare wall until
// what you did stops weighing on heaven's ledger. It returns karma to nothing, from either side:
// the demonic cultivator who wants a righteous sect's gate open, the righteous one who wants to be
// left out of heaven's reckoning. It is the same sealed door as any other term (nothing else can be
// done, the world moves on), and it lasts a day for every five points of karma you carry.

export const WALL_TERM_ID = 'wall';
/** Karma the wall takes away per day faced. So the worst ledger, 100 either way, is 20 days. */
export const WALL_KARMA_PER_DAY = 5;

/** Days it takes to face down a ledger of this karma. */
export function wallDays(karma: number): number {
  return Math.max(1, Math.ceil(Math.abs(karma) / WALL_KARMA_PER_DAY));
}

/** The wall as a term. Its length is set when you sit down (`wallDays`), so `days` here is a floor. */
export const WALL_TERM: SeclusionTermDef = {
  id: WALL_TERM_ID,
  name: 'Facing the Wall',
  days: 1,
  // You are not cultivating so much as being still: the ordinary trickle, nothing more.
  cultivationMult: 1,
  qiMult: 1,
  calmPerDay: 2,
  insight: 0,
  description: 'Sit before a bare wall until heaven stops keeping count. Your karma returns to nothing.',
};
