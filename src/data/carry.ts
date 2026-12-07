// What a life carries forward: the perks that make the next life answer to something this one did.
// See docs/SPEC.md (M7) and engine/systems/carry.ts.

export type CarryPerk =
  | 'wallRemembers'
  | 'unfinishedVerse'
  | 'familiarOpponent'
  | 'mastersMargin'
  | 'unpaidKindness'
  | 'discipleRemembers'
  | 'ashesOfStorm'
  | 'sealedBreath'
  | 'mirrorAnswers'
  | 'scarsIntoScripture'
  | 'offHand'
  | 'roadNotTaken'
  | 'oneMoreBid'
  | 'bloodlineLedger'
  | 'lastGoodSeed'
  | 'nameOnGate'
  | 'emptyChair'
  | 'twinReflections'
  | 'oneBreathTwoTruths'
  | 'smithsOwnBones'
  | 'travelingAlmanac'
  | 'incenseAcrossLifetimes'
  | 'firstMountain';

/**
 * Carry perks that became passive in the Legacy rework (docs/LEGACY-PASSIVE-REWORK.md): they work by
 * themselves and ask nothing before the wheel. A record a life before left for one of them is still
 * honoured once, so the panel shows it while it waits.
 */
export const NOW_PASSIVE: readonly CarryPerk[] = ['familiarOpponent', 'mastersMargin', 'discipleRemembers', 'ashesOfStorm', 'scarsIntoScripture', 'offHand', 'roadNotTaken', 'bloodlineLedger', 'lastGoodSeed', 'nameOnGate', 'emptyChair', 'twinReflections', 'oneBreathTwoTruths', 'smithsOwnBones', 'travelingAlmanac', 'incenseAcrossLifetimes'];

/** First Mountain: how long a life's doubled cultivation lasts, in seconds of cultivating, and by how much. */
export const MOUNTAIN_SEC = 1800;
export const MOUNTAIN_MULT = 2;

/** The Hunter's List: kills of the marked beast without its drop, after which the next always gives it. */
export const HUNT_DRY = 5;

/** Mirror Answers: the resolve an owned answer adds to the demon's next trial, and the hour a changed one doubles. */
export const MIRROR_RESOLVE = 0.08;
export const MIRROR_HOUR_SEC = 3600;

/** Scars into Scripture: the wounds it reads (cracked meridians have more than one cause, so not those). */
/** What Scars into Scripture halves once healed by time: the fight wounds and the setbacks of a body (2026-12-07). */
export const SCRIPTURE_WOUNDS = ['poisoned', 'coldQi', 'soulScar', 'crackedMeridians', 'qiDeviation', 'meridianInjury', 'temperingBacklash'] as const;

/** Off Hand: how much faster the remembered second path learns, until it is back to this share of its former level. */
export const OFF_HAND_MULT = 3;
export const OFF_HAND_SHARE = 0.5;

/** One Breath, Two Truths: comprehension a won trial gives its Dao, and how many a life. */
export const TRUTH_POINTS = 25;
export const TRUTHS_PER_LIFE = 3;

/** Smith's Own Bones: the faster forging, to which grade, and how many failed trials are forgiven. */
export const BONES_QUICK = 1;
export const BONES_QUICK_UNTIL = 3;
export const BONES_FORGIVE = 2;
export type BonesWay = 'quick' | 'forgive';

/** Traveling Almanac: every how many gatherings of the material gives it twice, and the kinds of goods it can be. */
export const ALMANAC_EVERY = 3;
export const ALMANAC_KINDS = ['herb', 'ore', 'material', 'wood'] as const;

/** Incense Across Lifetimes: the encounters it remembers, and what each answer of the return costs or gives. */
export const INCENSE_PLACES: Record<string, 'village' | 'caravan'> = { villagePlague: 'village', caravanBandits: 'caravan' };
export const INCENSE_HELPED: Record<string, string> = { villagePlague: 'give', caravanBandits: 'defend' };
export type IncenseAnswer = 'hospitality' | 'repairs' | 'amends' | 'leave';
/** Spirit stones repairs or amends cost, by realm. */
export const incenseCost = (realm: number) => Math.round(60 * Math.pow(3, realm));
export const INCENSE_KARMA = 8;
export const INCENSE_REST_SEC = 3600;

/** The Wall Remembers: the share of the Qi a failed breakthrough took that comes back (all of it, since the rework of 2026-12-06). */
export const WALL_REFUND_SHARE = 1;

/**
 * The Unfinished Verse: the share of what a life earned in a Dao, the most it can come to (points of
 * 100 in a level: a whole level, since the rework of 2026-12-06), and the genuine gains it comes back over.
 */
export const VERSE_SHARE = 0.5;
export const VERSE_CAP = 100;
export const VERSE_RELEASES = 3;

/** A Familiar Opponent: how many of a life's fallen bosses are remembered to choose from. */
export const BOSSES_REMEMBERED = 40;


// ── An Unpaid Kindness ──────────────────────────────────────────────────────────────────────────

export type KindDeedId = 'plague' | 'caravan' | 'elder';

export interface KindDeedDef {
  /** The encounter and the answer that make the debt. */
  opportunity: string;
  choice: string;
  /** Who owes it, before their name: "the headman Wu". */
  who: (surname: string) => string;
  /** What you did, to read after "you". */
  deed: (place: string) => string;
  /** The realm the repayment can find you from: the deed's own encounter asks it too. */
  minRealm: number;
}

export const KIND_DEEDS: Record<KindDeedId, KindDeedDef> = {
  plague: { opportunity: 'villagePlague', choice: 'give', minRealm: 1, who: (n) => `the family of Headman ${n}`, deed: (p) => `gave a dying village near ${p} your own healing pills` },
  caravan: { opportunity: 'caravanBandits', choice: 'defend', minRealm: 0, who: (n) => `the household of Merchant ${n}`, deed: (p) => `stood between bandits and a caravan near ${p}` },
  elder: { opportunity: 'dyingSenior', choice: 'heal', minRealm: 1, who: (n) => `the disciples of Elder ${n}`, deed: (p) => `healed a wounded elder under a pine near ${p}` },
};

export const KINDNESS_ID = 'kindnessReturned';
/** World seconds before a repayment you let pass looks for you again: an hour. */
export const KINDNESS_AGAIN_SEC = 3600;
export const KINDNESS_DISCOUNT = 0.15;
export const KINDNESS_POINTS = 5;

// ── A Disciple Remembers ────────────────────────────────────────────────────────────────────────

export type DiscipleTask = 'garden' | 'teaching' | 'letter';

export const DISCIPLE_TASK: Record<DiscipleTask, { name: string; line: string }> = {
  garden: { name: 'Tend the garden', line: 'A crop waits for you, further along the longer they had.' },
  teaching: { name: 'Keep my teaching', line: 'Comprehension in the Dao you worked hardest at, more the longer they studied it.' },
  letter: { name: 'Finish my letter', line: 'What became of your unfinished work, and where to take it up.' },
};
export const DISCIPLE_TASKS = (Object.keys(DISCIPLE_TASK) as DiscipleTask[]).map((id) => ({ id, ...DISCIPLE_TASK[id] }));

/** World seconds since the task was given that mark the second and third outcomes: one hour and twelve. */
export const DISCIPLE_TIER_SEC = [3600, 43_200] as const;
export const DISCIPLE_TEACHING_POINTS = [5, 10, 15] as const;
/** The share of its growth a barely begun garden has made. */
export const DISCIPLE_YOUNG_CROP = 0.25;
export const DISCIPLE_RARE_SEEDS = 2;
/** Closeness from which they write warmly, and below which they write stiffly. */
export const DISCIPLE_WARM = 60;
export const DISCIPLE_DISTANT = 20;
