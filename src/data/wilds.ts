/**
 * Teahouse rumours and the request board (roadmap stage 57, Release 2; docs/STAGE-57-WORLD-PLAN.md).
 * Talk heard over a cup, some of it true, each checked by going there; and every town's board of
 * three requests a week: a delivery, a cull and a grudge.
 */

// ── Rumours ──────────────────────────────────────────────

export type RumourKind = 'cache' | 'bloom' | 'terror';

/** Once a day in each town's teahouse, one rumour. */
export const RUMOURS_HELD = 3;
/** Most rumours are true; luck tips it (each point of luck over 50 adds this much, and under takes it). */
export const RUMOUR_TRUE = 0.6;
export const RUMOUR_TRUE_PER_LUCK = 0.004;
/** A rumour goes stale after this many days unchecked. */
export const RUMOUR_DAYS = 30;
/** A buried purse, in kills of your realm. */
export const CACHE_KILLS = 15;
/** A bloom: each of the land's own herbs, this many times its usual handful. */
export const BLOOM_MULT = 3;
/** A sighting of the land's terror: this many tracks toward its lair. */
export const SIGHTING_TRACKS = 12;

export const RUMOUR_WORDS: Record<RumourKind, { icon: string; heard: string; found: string; nothing: string }> = {
  cache: {
    icon: '💰',
    heard: 'A caravan master swears a smuggler buried a purse in {region} and never came back for it.',
    found: 'In {region}, under a cairn just where the talk said, a smuggler’s purse: {gain}.',
    nothing: 'You turn over every cairn in {region}. Nothing. Teahouse talk.',
  },
  bloom: {
    icon: '🌸',
    heard: 'An herb-picker says the spirit herbs of {region} are blooming all at once this month.',
    found: 'The slopes of {region} are thick with bloom, as the talk said. You gather {gain}.',
    nothing: '{region}’s herbs are no thicker than any other month. The herb-picker wanted the patch to herself.',
  },
  terror: {
    icon: '👣',
    heard: 'A hunter, still pale, says he saw {terror} in {region} not three days ago.',
    found: 'Fresh sign of {terror} in {region}, where the hunter said: {gain}.',
    nothing: 'No sign of {terror} in {region}. Whatever the hunter saw, it was not that.',
  },
};

// ── The request board ────────────────────────────────────

export type RequestKind = 'deliver' | 'cull' | 'grudge';

/** Each town's board holds this many a week, and you carry at most this many at once. */
export const BOARD_SIZE = 3;
export const REQUESTS_HELD = 3;
/** A board week, in game days. */
export const BOARD_WEEK_DAYS = 7;
/** A delivery wants this many of a land's herb; a cull, this many of one beast. */
export const DELIVER_QTY: [number, number] = [5, 12];
export const CULL_QTY: [number, number] = [15, 30];
/** What each pays: a delivery its goods' worth this many times; a cull and a grudge, kills of your realm. */
export const DELIVER_PAY_MULT = 3;
export const CULL_PAY_PER_KILL = 2;
export const GRUDGE_PAY_KILLS = 25;

export const REQUEST_WORDS: Record<RequestKind, { icon: string; name: string }> = {
  deliver: { icon: '📦', name: 'Delivery' },
  cull: { icon: '🗡️', name: 'Cull' },
  grudge: { icon: '🩸', name: 'Grudge' },
};

/** Who wants it, by kind: picked by the board's week, so a town's board reads differently each time. */
export const REQUESTERS: Record<RequestKind, string[]> = {
  deliver: ['An apothecary', 'The innkeeper', 'A pill hall’s steward', 'A widow with a sick son', 'The magistrate’s cook'],
  cull: ['The village headman', 'A shepherd', 'The caravan guild', 'A charcoal burner', 'The ferrymen'],
  grudge: ['A young swordsman', 'A merchant’s daughter', 'An old hunter', 'A disgraced disciple', 'A temple keeper'],
};
