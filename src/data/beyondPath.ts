import type { Modifier } from './types';

/**
 * The Path Beyond the Dao: what each of the six realms past the Nameless One lets you do. The numbers
 * and the words live here, the working in systems/beyondPath.ts.
 */

export const VOID_REALM = 36;
export const PACT_REALM = 37;
export const UNBIND_REALM = 38;
export const CREATION_REALM = 39;
export const UNWRITE_REALM = 40;
export const ETERNITY_REALM = 41;

// ── Void Walker ──────────────────────────────────────────

/** How much harder each gap is than the one before: it is your own strength that decides how far you get. */
export const VOID_STEP_MULT = 1.16;
/** The purse a gap adds, in plain kills of your realm's stones, growing by this much a gap. */
export const VOID_PURSE_KILLS = 2;
export const VOID_PURSE_GROWTH = 0.15;
/** Every this many gaps, a piece of what lies out there goes in the purse. */
export const VOID_MATERIAL_EVERY = 5;
/** What is left of the purse if a gap beats you. */
export const VOID_LOSS_KEEP = 0.5;
/** Nobody has been further. */
export const VOID_MAX_DEPTH = 99;

// ── Abyssal Origin ───────────────────────────────────────

export interface PactDef {
  id: string;
  name: string;
  /** What the abyss asks for it. */
  give: Modifier;
  take: Modifier;
  says: string;
}

export const PACTS: PactDef[] = [
  { id: 'bloodForEdge', name: 'Blood for an edge', give: { key: 'maxHpPct', value: -15 }, take: { key: 'attackPct', value: 25 }, says: 'You will strike harder, and there will be less of you to hit.' },
  { id: 'edgeForBlood', name: 'An edge for blood', give: { key: 'attackPct', value: -15 }, take: { key: 'maxHpPct', value: 25 }, says: 'You will last, and it will take you longer to finish anything.' },
  { id: 'strengthForStudy', name: 'Strength for study', give: { key: 'attackPct', value: -12 }, take: { key: 'insightPct', value: 25 }, says: 'The Daos come easier to someone who is not always fighting.' },
  { id: 'studyForSpeed', name: 'Study for speed', give: { key: 'insightPct', value: -15 }, take: { key: 'cultivationPct', value: 25 }, says: 'Your qi will run faster than you can understand it.' },
  { id: 'speedForLuck', name: 'Haste for fortune', give: { key: 'cultivationPct', value: -15 }, take: { key: 'luckFlat', value: 6 }, says: 'Go slowly, and good things have time to find you.' },
  { id: 'luckForSkill', name: 'Fortune for craft', give: { key: 'luckFlat', value: -4 }, take: { key: 'skillSpeedPct', value: 25 }, says: 'You will have to make your own luck, and you will be quicker at it.' },
  { id: 'craftForHaste', name: 'Craft for quickness', give: { key: 'skillSpeedPct', value: -15 }, take: { key: 'attackSpeedPct', value: 12 }, says: 'Your hands learn one thing, and forget the others.' },
];

export const PACT_BY_ID: Record<string, PactDef> = Object.fromEntries(PACTS.map((p) => [p.id, p]));

// ── Unbound Existence ────────────────────────────────────

export type Unbinding = 'technique' | 'treasure' | 'companion';

export const UNBINDINGS: { id: Unbinding; name: string; says: string }[] = [
  { id: 'technique', name: 'The rule of four techniques', says: 'One more technique on the belt, on every path.' },
  { id: 'treasure', name: 'The rule of attunement', says: 'One more treasure attuned.' },
  { id: 'companion', name: 'The rule of the pen', says: 'One more companion beast at your side.' },
];

// ── Beyond Creation ──────────────────────────────────────

export const BEING_NAME_MAX = 24;
export const BEING_PARTS_MAX = 5;
/** A beast's boss part goes in whole, and it takes this many of them. */
export const BEING_PART_QTY = 3;
/** And this much ink for each part it already has, plus one. */
export const BEING_INK_PER_PART = 2;
/** The realm a boss's part has to come from to be worth building with. */
export const BEING_PART_FLOOR = 33;
/** A strike's share of your attack: what it starts with, and what each part adds. */
export const BEING_POWER_BASE = 0.25;
export const BEING_POWER_PER_PART = 0.16;

export const BEING_FORMS: { icon: string; name: string }[] = [
  { icon: '🐉', name: 'A beast' },
  { icon: '🗿', name: 'A figure' },
  { icon: '⚔️', name: 'A blade that walks' },
  { icon: '🌑', name: 'A shape with no name' },
];

// ── True Eternity ────────────────────────────────────────

/** How much harder each rung of the ladder is than the last. */
export const LADDER_STEP_MULT = 1.14;
/** What each rung gives, up to the most it can. */
export const LADDER_BONUS_PER_RUNG = 0.2;
export const LADDER_BONUS_MAX = 40;
/** The most the ranking will take. */
export const LADDER_MAX = 1_000_000;
