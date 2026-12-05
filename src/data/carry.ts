// What a life carries forward: the perks that make the next life answer to something this one did.
// See docs/SPEC.md (M7) and engine/systems/carry.ts.

export type CarryPerk = 'wallRemembers' | 'unfinishedVerse' | 'familiarOpponent' | 'mastersMargin' | 'unpaidKindness' | 'discipleRemembers';

/** The Wall Remembers: the share of the Qi a failed breakthrough took that comes back. */
export const WALL_REFUND_SHARE = 0.5;

/** The Unfinished Verse: the share of what a life earned in a Dao, and the most it can come to (points of 100 in a level). */
export const VERSE_SHARE = 0.25;
export const VERSE_CAP = 20;

/** A Familiar Opponent: how many of a life's fallen bosses are remembered to choose from. */
export const BOSSES_REMEMBERED = 40;

/** The Master's Margin: pieces more from the first batch of the recipe. */
export const MARGIN_EXTRA = 1;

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
