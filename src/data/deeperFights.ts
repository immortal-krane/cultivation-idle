// Foes that learn, chaos dungeons and a second path (roadmap stage 61, Release 3;
// docs/STAGE-61-FIGHTS-PLAN.md). The owner's answers: only bosses and named foes learn, and a second
// path comes at 30% strength from Nascent Soul.

// ── Foes that learn ───────────────────────────────────────────────

/** A boss or named foe that has taken the same art this many times in one fight watches it (a tell). */
export const LEARN_WATCH = 4;
/** And at this many it has learned it: a guard against that art from then on. */
export const LEARN_AT = 6;
/** A learned art lands for this share of its blow, and its hold (a stun) for this share of its length. */
export const LEARNED_SHARE = 0.6;

// ── Chaos dungeons ────────────────────────────────────────────────

/** A dungeon cleared this many times opens its chaos version. */
export const CHAOS_AFTER = 10;
/** Between floors of a chaos run, vitality returns at this share of its usual pace. */
export const CHAOS_HEAL_SHARE = 0.25;
/** The chaos cache: the chance at the dungeon's rarest chest drop, on every chaos clear. */
export const CHAOS_RARE_CHANCE = 0.3;
/** And its spirit stones, as a multiple of the ordinary chest's. */
export const CHAOS_STONES_MULT = 1.5;

// ── A second path ─────────────────────────────────────────────────

/** From Nascent Soul (realm 4), a second path's arts on a belt of their own. */
export const SECOND_PATH_REALM = 4;
/** At this share of their strength: blows, mending, strengthening and holds alike. */
export const SECOND_PATH_SHARE = 0.3;
/** Places on the second belt. */
export const SECOND_BELT_SIZE = 3;
/** The second path's experience from each kill, as a share of what the first takes. */
export const SECOND_PATH_XP_SHARE = 0.3;
