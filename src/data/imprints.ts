// The Imprint rework's second pass (the owner's Ascendant_Dao_Imprint_Perk_Rework.md, 2026-12-06):
// every ranked node keeps the stat its ranks already pay, and its first rank also opens a mechanic
// that pays on a life lived again (owner: "on the same node"). The numbers here are the doc's
// starting points; engine/systems/imprints.ts and the branch files beside it do the work.

// ── Cultivation ─────────────────────────────────────────────────────────────────────────────────

/** The Second Attempt (Steady Base): what the try after a failure at the same wall gains. */
export const SECOND_ATTEMPT = 0.1;
/** Overflowing Dantian (Deep Dantian): minutes of your meditation a full stage can bank. */
export const OVERFLOW_MIN = 20;
/** Still Waters (Calm Qi): the share of turbulence the first seclusion of a realm clears. */
export const STILL_SHARE = 0.5;

// ── Dao ─────────────────────────────────────────────────────────────────────────────────────────

/**
 * A genuine insight: one gain worth at least this share of the Dao's level bar. The trickle of
 * contemplation and of a meditation lap is smaller, so it never spends a charge.
 */
export const GENUINE_INSIGHT_SHARE = 0.01;
/** A Question Worth Asking (Dao Memory): insights a realm doubled, and Qi and Truth's three after a realm's first breakthrough. */
export const QUESTION_CHARGES = 3;
export const TRUTH_CHARGES = 3;
/** Know Your Demon (Heart of the Dao): how much a prepared answer weakens the demon's strongest pressure. */
export const KNOW_DEMON_SHARE = 0.25;
/** A Gate Worn Thin (Acupoint Echo): failures on one gate that earn a try without materials. */
export const GATE_FAILS_FOR_FREE = 2;
/** Lightning Rod (Lightning Remembered): how much more the chosen talisman turns on its first bolt. */
export const ROD_MORE = 0.5;
/** The Unfinished Verse: the share banked, the most (a level), and the gains it is given back over. */
export const VERSE_BANK_SHARE = 0.5;
export const VERSE_BANK_CAP = 100;
export const VERSE_RELEASES = 3;

// ── Body ────────────────────────────────────────────────────────────────────────────────────────

/** Iron Before Flesh (Body Remembered): the shield after a major breakthrough, and the fights it lasts. */
export const IRON_SHARE = 0.25;
export const IRON_FIGHTS = 3;
/** Read the Opening (Warrior's Echo): the first blow against a foe already beaten this life. */
export const OPENING_MULT = 2;
/** Walk Beside My Shadow (The Path Remembered): path XP until halfway back to its best. */
export const SHADOW_MULT = 2;
export const SHADOW_SHARE = 0.5;
/** Tempering Mold (Tempered Soul): failed trials, paid in full, before one retry free of materials. */
export const MOLD_FAILS = 2;

// ── Crafts ──────────────────────────────────────────────────────────────────────────────────────

/** Apprentice's Notebook (Craftsman's Soul): distinct recipes stamped, and the XP each gives. */
export const NOTEBOOK_STAMPS = 5;
export const NOTEBOOK_MULT = 3;
/** Gather to Order (Gatherer's Eye): every how many gatherings of the ingredient give one more. */
export const ORDER_EVERY = 3;
/** A Maker's Mark (Artisan's Hands): crafts of one recipe below the quality wanted before the next is lifted a step. */
export const MAKERS_MARK_AFTER = 3;
/** A Day at the Kiln (Swift Hands): completions in a row before the rest of the batch is quicker, and by how much. */
export const KILN_AFTER = 5;
export const KILN_FASTER = 0.25;
/** The Master's Margin: batches a life that each give back their dearest ordinary ingredient. */
export const MARGIN_BATCHES = 3;

// ── Fortune ─────────────────────────────────────────────────────────────────────────────────────

/** Roots Run Deep (Purified Roots): the chosen element gets the rank's purity once more. */
export const ROOTS_DEEP_PER_RANK = 5;

/** An Appointment with Fate (Heaven's Favour): the families an encounter can be asked of. */
export const FATE_FAMILIES = {
  people: { name: 'People', icon: '🤝', text: 'a rival, a companion or someone from before' },
  treasure: { name: 'Discovery', icon: '🗺️', text: 'something found while out gathering and exploring' },
  insight: { name: 'Insight', icon: '🧘', text: 'something met in stillness, while you cultivate' },
  battle: { name: 'Battle', icon: '⚔️', text: 'something met on the road of fighting' },
} as const;
export type FateFamily = keyof typeof FATE_FAMILIES;

// ── Life ────────────────────────────────────────────────────────────────────────────────────────

/** Hidden Inheritance: credit toward cave rooms and stations is worth this much more than stones. */
export const INHERIT_CREDIT_MULT = 2;
/** The Ageless's final retreat: years bought, and the lifespan pills or stones it costs. */
export const RETREAT_YEARS_SHARE = 0.1;

// ── Keystones ───────────────────────────────────────────────────────────────────────────────────

/** Enlightened Soul: the share of a genuine gain in the first bound Dao the second also gains. */
export const BOUND_SHARE = 0.25;
/** Indomitable Frame: the shield after a lethal blow turned, as a share of vitality. */
export const FRAME_SHIELD = 0.15;

// ── Confluences ─────────────────────────────────────────────────────────────────────────────────

/** Mind over Flesh: the health it rises at, the share of current Qi it spends at most, and the blows the barrier takes. */
export const MIND_AT = 0.3;
export const MIND_QI = 0.2;
export const MIND_HITS = 2;
/** Forged Body: paid tempering sessions per improvement of the bound robe, its most, and each one's physique. */
export const FORGED_EVERY = 5;
export const FORGED_MAX = 3;
export const FORGED_DEFENSE_PCT = 5;

// ── The twelve extra perks ──────────────────────────────────────────────────────────────────────

/** Borrowed Dawn: the share of the first offline hour's Qi set aside, and the breakthrough chance it makes. */
export const DAWN_SHARE = 0.5;
export const DAWN_CHANCE = 0.05;
/** Dao in the Workshop: crafts a realm that teach the bound Dao, and each one's insight as a share of its level. */
export const WORKSHOP_CRAFTS = 10;
export const WORKSHOP_SHARE = 0.01;
/** The crafts each elemental Dao can be bound to. */
export const WORKSHOP_DAOS: Partial<Record<string, string[]>> = {
  fire: ['alchemy', 'forging', 'cuisine'],
  metal: ['forging'],
  magma: ['forging'],
  earth: ['formations'],
  stone: ['formations'],
  crystal: ['enchanting', 'formations'],
  lightning: ['talismans', 'enchanting'],
  wind: ['talismans'],
  water: ['cuisine', 'alchemy'],
  ice: ['alchemy'],
  wood: ['puppetry'],
  light: ['enchanting'],
};
/** A Rival Worth Keeping: the regard a sparring partner needs, and the share of a path level a spar teaches. */
export const SPAR_RELATION = 30;
export const SPAR_SHARE = 0.25;
/** A Collector's Bargain: duplicate trophies of a boss given for one it has never dropped for you. */
export const BARGAIN_GIVE = 3;
/** Master and Apprentice: units the apprentice makes from the ingredients set aside. */
export const APPRENTICE_UNITS = 5;

// ── The passive rework (docs/LEGACY-PASSIVE-REWORK.md, accepted 2026-12-07) ─────────────────────

/** Ashes of the Storm: the retry storm's bolts strike this hard. */
export const ASHES_MULT = 0.75;
/** One Breath, Two Truths: the two chosen Daos count as at least this level from birth. */
export const BREATH_LEVEL = 5;
/** A Third Answer: the riddle that answers itself pays this share of a level. */
export const THIRD_ANSWER_SHARE = 0.25;
/** Dao in the Workshop: each level of the bound Dao takes this much off the craft's interval. */
export const WORKSHOP_PER_LEVEL = 0.03;
/** Off Hand: the second technique's share of damage, healing and buffs (stuns stay at the old share). */
export const OFF_HAND_CAST_SHARE = 0.5;
/** Scars Remember: the listed debuffs land at this share. */
export const SCARS_SHARE = 0.5;
/** Salvage the Wreck: a Fierce fire's ruin chance with the perk. */
export const FIERCE_RUIN_WITH_SALVAGE = 0.05;
/** Almanac: the chance of one extra unit per gathering, and per puppet's finished unit. */
export const ALMANAC_CHANCE = 0.05;
export const ALMANAC_PUPPET_CHANCE = 0.01;
/** Master and Apprentice: the extra worker's speed. */
export const APPRENTICE_SPEED = 1;
/** The Collector: boss drop chances are multiplied by this. */
export const COLLECTOR_MULT = 1.1;
/** The Hunter's List: beast lore counts each kill this many times. */
export const HUNTER_LORE_MULT = 2;
/** Roads Taken: points added to each luck check, and the cap it cannot pass. */
export const ROADS_POINTS = 0.1;
export const ROADS_CAP = 0.95;
/** Incense for the Road: cultivation per place remembered, and region worth in places. */
export const INCENSE_PER = 0.001;
export const INCENSE_REGION_WORTH = 3;
/** A Disciple Remembers: bout odds per shared life and their cap. */
export const DISCIPLE_POINTS = 0.02;
export const DISCIPLE_CAP = 0.1;
/** Bloodline Keeps: young purity floor over the parents' average. */
export const BLOODLINE_OVER = 1;
