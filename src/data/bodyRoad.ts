import { REALMS } from './realms';
import type { ItemDef, ItemQty, Modifier, SkillActionDef } from './types';

// The Body Road (roadmap stage 49, docs/BODY-ROAD-PLAN.md): body refining as a second road beside
// the qi realms. Twelve body realms, Skin Tempering to Dao Body, each of three stages and ended by a
// trial of endurance. The ranks of the body (physiqueRanks.ts) stay what kind of body you have; the
// road is how deeply it is tempered. Release 1 opens the road to Marrow Washing; the realms after it
// are named here, and shut, until release 4.
//
// What each cost is for:
//   - every session spends ordinary materials, in bulk, and vitality;
//   - every stage from Flesh Tempering on needs a medicinal bath, brewed at alchemy, that lasts the stage;
//   - every realm needs one rare material, won from the king that holds it, once a life;
//   - every trial spends spirit stones, and any pills you choose to bring.
// The engine is engine/systems/bodyRoad.ts.

/** The three stances (Fordal's weight classes), open from Sinew Tempering. */
export type StanceId = 'mountain' | 'river' | 'swallow';

/**
 * What a trial is like: a few crushing blows, a hail of lighter ones, or a long grind. Each favours a
 * stance, which is what makes the stance a choice: Mountain's guard for the crushing, Swallow's dodge
 * for the hail, River's restoring guard for the grind.
 */
export type TrialKind = 'crushing' | 'hail' | 'grind';

export interface BodyRealmDef {
  /** 1 to 12. */
  realm: number;
  name: string;
  han: string;
  /** The qi realm (data/realms.ts) needed to temper toward it. */
  qiRealm: number;
  /** What is tempered, for the page. */
  part: string;
  /** What reaching it does, in a line. */
  effect: string;
  /** Open in this release. The rest are named, and shut until the late road. */
  open: boolean;
  /** About how long each of its three stages is tempered, at its qi realm, in minutes. */
  minutes?: number;
  /** Spent every session. */
  materials?: ItemQty[];
  /** The bath each stage needs, from Flesh Tempering on. */
  bath?: string;
  /** The rare material its trial needs, and the king that holds it. */
  rare?: { itemId: string; holder: string };
  trial?: { name: string; kind: TrialKind; line: string };
  /** A failed trial's injury, in real minutes. */
  injuryMin?: number;
}

export const BODY_REALMS: BodyRealmDef[] = [
  {
    realm: 1, name: 'Skin Tempering', han: '皮', qiRealm: 1, part: 'skin',
    effect: 'The first physical blow of every fight is softened by half.',
    open: true, minutes: 12,
    materials: [{ itemId: 'iron_ore', qty: 2 }, { itemId: 'boar_tusk', qty: 1 }],
    rare: { itemId: 'moon_wolf_hide', holder: 'moonshadowWolfKing' },
    trial: { name: 'The Hundred Switches', kind: 'hail', line: 'Willow switches soaked in brine, struck faster than you can count.' },
    injuryMin: 10,
  },
  {
    realm: 2, name: 'Flesh Tempering', han: '肉', qiRealm: 2, part: 'flesh',
    effect: 'More Max vitality, and the medicinal baths begin.',
    open: true, minutes: 20,
    materials: [{ itemId: 'bloodvine', qty: 2 }, { itemId: 'earth_marrow_root', qty: 1 }, { itemId: 'beast_meat', qty: 2 }],
    bath: 'flesh_tempering_bath',
    rare: { itemId: 'croc_king_heart', holder: 'blackwaterCrocKing' },
    trial: { name: 'The Millstone', kind: 'grind', line: 'A millstone rolled across you, back and forth, until the flesh stops giving.' },
    injuryMin: 15,
  },
  {
    realm: 3, name: 'Sinew Tempering', han: '筋', qiRealm: 3, part: 'sinews',
    effect: 'The three stances open: Mountain, River and Swallow.',
    open: true, minutes: 30,
    materials: [{ itemId: 'black_iron', qty: 2 }, { itemId: 'thunderwood_bark', qty: 1 }, { itemId: 'spider_silk', qty: 1 }],
    bath: 'sinew_stretching_bath',
    rare: { itemId: 'wyrm_sinew', holder: 'frostWyrm' },
    trial: { name: 'The Falling Bell', kind: 'crushing', line: 'A bronze bell dropped on you from the tower, and hauled up again.' },
    injuryMin: 25,
  },
  {
    realm: 4, name: 'Bone Forging', han: '骨', qiRealm: 4, part: 'bones',
    effect: 'Body Might begins: your Physique and vitality add to your Attack.',
    open: true, minutes: 45,
    materials: [{ itemId: 'earth_marrow_crystal', qty: 1 }, { itemId: 'golden_essence_ore', qty: 1 }, { itemId: 'nether_iron', qty: 1 }],
    bath: 'bone_forging_bath',
    rare: { itemId: 'leviathan_spine', holder: 'abyssalLeviathan' },
    trial: { name: 'The Anvil', kind: 'crushing', line: 'Laid on the anvil and struck as iron is, until the bones ring.' },
    injuryMin: 35,
  },
  {
    realm: 5, name: 'Blood Refining', han: '血', qiRealm: 5, part: 'blood',
    effect: 'Body Might grows, and you choose the bloodline you will awaken.',
    open: true, minutes: 92,
    materials: [{ itemId: 'dragon_blood_grass', qty: 1 }, { itemId: 'coiling_dragon_root', qty: 1 }, { itemId: 'blood_essence', qty: 2 }],
    bath: 'blood_refining_bath',
    rare: { itemId: 'abbot_blood', holder: 'theLastAbbot' },
    trial: { name: 'The Blood Tide', kind: 'grind', line: 'Your own blood turned against you, wave after wave, until it learns who rules it.' },
    injuryMin: 45,
  },
  {
    realm: 6, name: 'Organ Tempering', han: '脏', qiRealm: 6, part: 'organs',
    effect: 'Injuries heal faster, and tempering drains less vitality.',
    open: true, minutes: 197,
    materials: [{ itemId: 'starfall_iron', qty: 1 }, { itemId: 'blood_jade_ginseng', qty: 1 }],
    bath: 'organ_cleansing_bath',
    rare: { itemId: 'colossus_heartstone', holder: 'heavenTornColossus' },
    trial: { name: 'The Hail of Stones', kind: 'hail', line: 'Stones flung from every side at once, aimed where the organs sit.' },
    injuryMin: 60,
  },
  {
    realm: 7, name: 'Marrow Washing', han: '髓', qiRealm: 7, part: 'marrow',
    effect: 'Tempering itself goes faster.',
    open: true, minutes: 281,
    materials: [{ itemId: 'sky_mending_stone', qty: 1 }, { itemId: 'immortal_peach_blossom', qty: 1 }],
    bath: 'marrow_washing_bath',
    rare: { itemId: 'margin_marrow', holder: 'theMarginItself' },
    trial: { name: 'The Washing Fire', kind: 'grind', line: 'A slow fire inside the bones, burning out everything that is not marrow.' },
    injuryMin: 75,
  },
  {
    realm: 8, name: 'Golden Body', han: '金身', qiRealm: 9, part: 'whole body',
    effect: 'Your physical blows pierce part of an enemy’s armour, more with each realm after, and a second inheritance can be practised.',
    open: true, minutes: 530,
    materials: [{ itemId: 'cloud_silver', qty: 1 }, { itemId: 'cloudsea_lingzhi', qty: 1 }],
    bath: 'golden_body_bath',
    rare: { itemId: 'gate_gold_leaf', holder: 'theThingThatWaitsAbove' },
    trial: { name: 'The Gold Furnace', kind: 'crushing', line: 'Struck in a furnace of molten gold until the gold, and not you, gives way.' },
    injuryMin: 90,
  },
  {
    realm: 9, name: 'Indestructible Body', han: '不灭', qiRealm: 11, part: 'whole body',
    effect: 'Once a fight, a blow that would end you leaves you standing on your last breath.',
    open: true, minutes: 609,
    materials: [{ itemId: 'cloud_silver', qty: 2 }, { itemId: 'cloudsea_pine_heart', qty: 1 }],
    bath: 'indestructible_bath',
    rare: { itemId: 'unbroken_plate', holder: 'marshalOfTheJadeCourt' },
    trial: { name: 'The Thousand Blades', kind: 'hail', line: 'A thousand blades thrown at once, and the body asked only not to break.' },
    injuryMin: 105,
  },
  {
    realm: 10, name: 'Immortal Body', han: '仙躯', qiRealm: 13, part: 'whole body',
    effect: 'Wounds close as you watch: a share of your Max vitality returns every minute.',
    open: true, minutes: 980,
    materials: [{ itemId: 'star_core_ore', qty: 1 }, { itemId: 'heaven_dao_grass', qty: 1 }],
    bath: 'immortal_body_bath',
    rare: { itemId: 'undefeated_blood', holder: 'theUndefeated' },
    trial: { name: 'The Long Night', kind: 'grind', line: 'Struck through a whole night without end, the body made to outlast the dark.' },
    injuryMin: 120,
  },
  {
    realm: 11, name: 'Saint Body', han: '圣躯', qiRealm: 15, part: 'whole body',
    effect: 'Qi and soul blows meet the body as a saint’s: they take less from you. A third inheritance can be practised.',
    open: true, minutes: 1260,
    materials: [{ itemId: 'dao_pattern_ore', qty: 1 }, { itemId: 'nine_turn_lotus', qty: 1 }],
    bath: 'saint_body_bath',
    rare: { itemId: 'kings_relic', holder: 'anImmortalKing' },
    trial: { name: 'The Falling Stars', kind: 'hail', line: 'Stars brought down one after another, and each must be stood under.' },
    injuryMin: 150,
  },
  {
    realm: 12, name: 'Dao Body', han: '道体', qiRealm: 17, part: 'whole body',
    effect: 'Every stance is whole in every trial, and the stance you wear gives half again as much.',
    open: true, minutes: 1005,
    materials: [{ itemId: 'dao_pattern_ore', qty: 2 }, { itemId: 'nine_turn_lotus', qty: 1 }, { itemId: 'immortal_bodhi_wood', qty: 1 }],
    bath: 'dao_body_bath',
    rare: { itemId: 'ancestor_heart', holder: 'aDaoAncestor' },
    trial: { name: 'Heaven’s Hammer', kind: 'crushing', line: 'Heaven itself takes up the hammer, to see whether a body can be a Dao.' },
    injuryMin: 180,
  },
];

export const BODY_TOP = BODY_REALMS.length;
/** The last realm open in this release. */
export const BODY_OPEN_TOP = BODY_REALMS.filter((r) => r.open).length;
export const BODY_STAGES = 3;
export const BODY_STAGE_NAMES = ['First stage', 'Second stage', 'Third stage'];

export function bodyRealmDef(realm: number): BodyRealmDef | null {
  return BODY_REALMS[realm - 1] ?? null;
}

/** Tempering a stage of this realm needs: its minutes of sessions at what a session gives at its qi realm. */
export function stageProgressNeeded(def: BodyRealmDef): number {
  return Math.round((def.minutes ?? 0) * 3 * (1 + def.qiRealm * 0.5));
}

// ── What each realm gives ───────────────────────────────────────────────────────────────────────

/** Golden Body on: the share of armour your physical blows pierce, by body realm. */
export const PIERCE_BY_REALM = [0, 0, 0, 0, 0, 0, 0, 0, 0.15, 0.2, 0.25, 0.3, 0.35];
/** Indestructible Body: the realm that stands once a fight on its last breath. */
export const INDESTRUCTIBLE_REALM = 9;
/** Immortal Body: Max vitality regained a minute, as a share. */
export const IMMORTAL_REGEN_PCT = 30;
/** Saint Body: qi and soul blows take this much less. */
export const SAINT_TURNS = 0.15;
/** Dao Body: the stance worn gives this much more, and none is off its kind in a trial. */
export const DAO_STANCE_MULT = 1.5;
export const DAO_BODY_REALM = 12;

/** Every realm reached hardens the body a little more. */
export const PHYSIQUE_PCT_PER_REALM = 5;
export const MAX_HP_PCT_PER_REALM = 3;
/** Skin Tempering: the first physical blow of each fight, softened by this share. */
export const SKIN_SOFTENS = 0.5;
export const FLESH_MAX_HP_PCT = 20;
/** Organ Tempering: injuries heal this much faster, and a session drains this much less. */
export const ORGAN_HEALS = 1.5;
export const ORGAN_DRAIN = 0.65;
/** Marrow Washing: tempering goes this much faster. */
export const MARROW_TEMPERING = 1.25;
/** A realm already reached in a past life retrains on this share of the tempering. */
export const RETRAIN_SHARE = 0.5;
/** The body method's strength grows by this many of the body's ranks for each body realm. */
export const METHOD_RANKS_PER_REALM = 0.5;

/**
 * Body Might (the plan's "counted once"): added to Attack once, after every multiplier, so nothing
 * gets it twice and fast multi-hit arts gain no more than slow strikes. It is your Physique and your
 * Max vitality, each turned into Attack by how they compare at your qi realm (a body as hard as the
 * realm's own counts as the realm's Attack), times a share that begins at Bone Forging and grows each
 * realm. Measured against the realm, it stays the same share of Attack from Bone Forging to the Dao
 * Body: late Physique and vitality outgrow Attack by orders of magnitude, and a plain share of them
 * made a bare fist cultivator's Attack five times what it was. The fist path doubles it.
 */
export const MIGHT_SHARE = [0, 0, 0, 0, 0.05, 0.07, 0.09, 0.11, 0.13, 0.15, 0.17, 0.19, 0.21];
export const MIGHT_QUAN_MULT = 2;
export const MIGHT_REALM = 4;

/** Body Might: added to Attack once, by engine/stats.ts. `base` is the qi realm's own stats. */
export function bodyMight(realm: number, quan: boolean, physical: number, maxHp: number, base: { attack: number; defense: number; hp: number }): number {
  const share = MIGHT_SHARE[Math.min(Math.max(0, realm), MIGHT_SHARE.length - 1)] ?? 0;
  if (!share) return 0;
  const body = Math.max(0, physical) * (base.attack / Math.max(1, base.defense)) + Math.max(0, maxHp) * (base.attack / Math.max(1, base.hp));
  return share * body * (quan ? MIGHT_QUAN_MULT : 1);
}

// ── Stances ─────────────────────────────────────────────────────────────────────────────────────

export const STANCE_REALM = 3;

export interface StanceDef {
  id: StanceId;
  name: string;
  han: string;
  weight: string;
  line: string;
  modifiers: Modifier[];
  /** In a fight: a chance on a plain strike landing to stagger the foe for this long. */
  stagger?: { chance: number; sec: number };
  /** In a trial: the share a guard turns, perfect and in time. */
  guard: { perfect: number; good: number };
  /** In a trial: a perfect guard gives back this share of Max vitality. */
  restore?: number;
  /** In a trial: the share of impacts slipped outright. */
  dodge?: number;
  trialLine: string;
  /** The kind of trial it suits: there its gift is at full strength, elsewhere it is less (`OFF_KIND`). */
  suits: TrialKind;
}

/**
 * A stance in a trial it does not suit: Mountain's guard is too slow for a hail and too stiff for a
 * grind, River cannot flow under crushing blows, and Swallow cannot slip what fills the whole sky.
 */
export const OFF_KIND = { guard: 0.8, restore: 0.02, dodge: 0.06 };

export const STANCES: StanceDef[] = [
  {
    id: 'mountain', name: 'Mountain', han: '山', weight: 'Heavy',
    line: 'Big hits, slower, and blows that stagger.',
    modifiers: [{ key: 'attackPct', value: 12 }, { key: 'attackSpeedPct', value: -10 }],
    stagger: { chance: 0.12, sec: 0.8 },
    guard: { perfect: 0.64, good: 0.38 },
    trialLine: 'Its guard absorbs the most, strongest against crushing blows.',
    suits: 'crushing',
  },
  {
    id: 'river', name: 'River', han: '河', weight: 'Middle',
    line: 'Balanced: a little of everything, and a body that keeps flowing.',
    modifiers: [{ key: 'attackPct', value: 4 }, { key: 'evasionPct', value: 5 }, { key: 'maxHpPct', value: 6 }],
    guard: { perfect: 0.52, good: 0.27 },
    restore: 0.07,
    trialLine: 'A perfect guard gives back vitality, most in a long grind.',
    suits: 'grind',
  },
  {
    id: 'swallow', name: 'Swallow', han: '燕', weight: 'Light',
    line: 'Fast and evasive, with lighter hits.',
    modifiers: [{ key: 'attackPct', value: -8 }, { key: 'attackSpeedPct', value: 15 }, { key: 'evasionPct', value: 12 }],
    guard: { perfect: 0.46, good: 0.22 },
    dodge: 0.18,
    trialLine: 'It slips impacts outright, most in a hail of them.',
    suits: 'hail',
  },
];

export const STANCE_BY_ID: Record<StanceId, StanceDef> = Object.fromEntries(STANCES.map((s) => [s.id, s])) as Record<StanceId, StanceDef>;

/**
 * Stance mastery (release 2): each stance grows with use, kept from life to life as a fighter keeps
 * what their body learned. A kill in a stance counts one, an impact guarded in it in a trial two.
 */
export const MASTERY_XP = [0, 40, 150, 400, 1000, 2500];
export const MASTERY_TOP = MASTERY_XP.length - 1;
export const MASTERY_NAMES = ['Unpractised', 'Practised', 'Settled', 'Seasoned', 'Mastered', 'Perfected'];
/** What each level of mastery adds: to the stance's own bonuses, its guard, its restore, slip and stagger. */
export const MASTERY_MODS_PER_LEVEL = 0.1;
export const MASTERY_GUARD_PER_LEVEL = 0.02;
export const MASTERY_RESTORE_PER_LEVEL = 0.005;
export const MASTERY_DODGE_PER_LEVEL = 0.01;
export const MASTERY_STAGGER_PER_LEVEL = 0.01;
export const MASTERY_XP_KILL = 1;
export const MASTERY_XP_GUARD = 2;

export function masteryLevel(xp: number): number {
  let lv = 0;
  for (let i = 1; i < MASTERY_XP.length; i++) if (xp >= MASTERY_XP[i]) lv = i;
  return lv;
}

/** A guard without a stance, before Sinew Tempering. */
export const PLAIN_GUARD = { perfect: 0.5, good: 0.25 };

/**
 * What a stance does in a trial of this kind, at a level of mastery. `whole`: the Dao Body, for which
 * no stance is off its kind.
 */
export function stanceInTrial(id: StanceId, kind: TrialKind, level = 0, whole = false): { guard: { perfect: number; good: number }; restore: number; dodge: number } {
  const st = STANCE_BY_ID[id];
  const suits = whole || st.suits === kind;
  const g = suits || st.id !== 'mountain' ? 1 : OFF_KIND.guard;
  const plus = level * MASTERY_GUARD_PER_LEVEL;
  return {
    guard: { perfect: Math.min(0.9, st.guard.perfect * g + plus), good: Math.min(0.8, st.guard.good * g + plus) },
    restore: st.restore ? (suits ? st.restore : OFF_KIND.restore) + level * MASTERY_RESTORE_PER_LEVEL : 0,
    dodge: st.dodge ? (suits ? st.dodge : OFF_KIND.dodge) + level * MASTERY_DODGE_PER_LEVEL : 0,
  };
}

// ── The endurance trial ─────────────────────────────────────────────────────────────────────────

/**
 * Each kind's run of impacts, as shares of your Max vitality before the realm's difficulty: they
 * rise in force toward the end. Each lands at 85% to 115% of its share.
 */
export const TRIAL_SHAPES: Record<TrialKind, number[]> = {
  crushing: [0.12, 0.17, 0.23, 0.3, 0.38, 0.46],
  hail: [0.06, 0.07, 0.08, 0.09, 0.1, 0.11, 0.12, 0.13, 0.15, 0.17],
  grind: [0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17],
};
export const TRIAL_SPREAD = 0.25;
/** Now and then an impact lands as a heavy blow: this much harder. A perfect guard matters most then. */
export const HEAVY_CHANCE = 0.15;
export const HEAVY_MULT = 1.6;

/**
 * How hard each realm's trial strikes: the shape's shares are multiplied by this. Set so that an
 * unprepared body (the bath it must have, but no stance, no body method and no pills, and no realm to
 * spare) survives about two in five at Skin Tempering, falling to about one in six at Marrow Washing,
 * while a prepared one (the stance that suits the trial, a body method and two pills) survives about
 * four in five: still short of certain. Past Marrow Washing the unprepared chance falls from about one
 * in seven at Golden Body to about one in eleven at the Dao Body. Inheritances, a bloodline and a
 * stance's mastery raise a prepared body's chance above these (bodyRoad.test.ts holds them).
 */
export const TRIAL_DIFFICULTY = [0, 1.15, 1.34, 0.9, 0.91, 1.4, 1.41, 1.45, 0.99, 1.46, 1.49, 1.48, 1.02];

/** The strategy the forecast assumes, and the one that runs a trial you do not play: a fair guard, not a perfect one. */
export const AUTO_GUARD = { perfect: 0.25, good: 0.45 };
/** It takes a pill when the next impact could finish it, or below this share. */
export const AUTO_PILL_BELOW = 0.35;

/** The healing pills a trial takes, and the share of Max vitality each gives back. At most `TRIAL_PILLS_MAX`. */
export const TRIAL_PILL_SHARE: Record<string, number> = {
  minor_healing_pill: 0.04,
  vitality_pill: 0.05,
  greater_vitality_pill: 0.06,
  supreme_vitality_pill: 0.08,
};
export const TRIAL_PILLS_MAX = 2;

/** A bath soaking in through the trial turns this share of every impact. */
export const BATH_TURNS = 0.12;
/** A body method held turns this share. */
export const METHOD_TURNS = 0.05;
/** Each qi realm past the trial's own turns this share, up to `SURPLUS_MAX`. */
export const SURPLUS_TURNS = 0.1;
export const SURPLUS_MAX = 4;
/** A realm whose rare material a past life won: the body remembers. */
export const REMEMBERED_TURNS = 0.08;

/** An injury lowers Max vitality by this share, and tempering goes at this pace, until it heals. */
export const INJURY_HP_PCT = -20;
export const INJURY_TEMPERING = 0.5;
/** Resting (nothing under way) heals an injury this much faster. */
export const REST_HEALS = 2;

/**
 * Spirit stones each attempt at a realm's trial spends, kept or not: fifteen times the Max qi of a
 * cultivator at the trial's qi realm, to two figures (900 at Skin Tempering, 2.4 million at Marrow).
 */
export function trialStoneCost(qiRealm: number): number {
  const raw = (REALMS[qiRealm]?.stats.maxQi ?? 0) * 15;
  if (raw <= 0) return 0;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)) - 1);
  return Math.round(raw / mag) * mag;
}

/** The windup before each impact in the played trial, in seconds, and the guard windows before it lands. */
export const TRIAL_WINDUP_SEC = 1.8;
export const PERFECT_WINDOW_SEC = 0.2;
export const GOOD_WINDOW_SEC = 0.5;

// ── What helps in a trial ───────────────────────────────────────────────────────────────────────

/**
 * Gifts to a trial, from inheritances and bloodlines: each turns impacts, or adds vitality, in one
 * way of its own. Summed into one set (engine/systems/bodyRoad.ts) and used alike by the forecast and
 * the trial itself.
 */
export interface TrialGifts {
  /** More vitality to stand on, as a share. */
  hp?: number;
  /** Heavy blows turned by this share. */
  heavy?: number;
  /** Heavy blows met with a guard turned by this share more. */
  heavyGuarded?: number;
  /** The first `count` impacts turned by `share`. */
  first?: { count: number; share: number };
  /** Below `below` of vitality, impacts turned by `share`. */
  low?: { below: number; share: number };
  /** Impacts of a quarter of your vitality or more turned by this share. */
  big?: number;
  /** Once a trial, falling below `below`, this share comes back. */
  second?: { below: number; share: number };
  /** Added to a pill's share. */
  pill?: number;
  /** Added to a guard's share, perfect and in time. */
  guard?: number;
  /** Added to the share slipped, and to River's restore. */
  dodge?: number;
  restore?: number;
}

// ── Inheritances (release 2) ────────────────────────────────────────────────────────────────────

export interface InheritanceDef {
  id: string;
  name: string;
  han: string;
  /** The body art: what it gives while practised. */
  art: string;
  modifiers: Modifier[];
  /** Its skill of its own, in a trial. */
  skill: string;
  gifts: TrialGifts;
  /** Where it is found: the king that guards it, and the body realm needed to understand it. */
  holder: string;
  realm: number;
  /** A hint of where to look, before it is found. */
  hint: string;
}

/** The chance a kill of its holder leaves an inheritance, once your body can understand it. */
export const INHERITANCE_CHANCE = 0.04;
/** Inheritances practised at once: one, a second at Golden Body, a third at Saint Body. */
export function inheritanceSlots(bodyRealm: number): number {
  return bodyRealm >= 11 ? 3 : bodyRealm >= 8 ? 2 : 1;
}

export const INHERITANCES: InheritanceDef[] = [
  {
    id: 'hundredHammer', name: 'Hundred-Hammer Canon', han: '百锤', holder: 'blackwaterCrocKing', realm: 1,
    art: 'The body struck a hundred times a day until the striking stops mattering.',
    modifiers: [{ key: 'physiquePct', value: 6 }],
    skill: 'Heavy blows take 15% less.', gifts: { heavy: 0.15 },
    hint: 'Something in the Black Water was taught to take a beating.',
  },
  {
    id: 'ironLung', name: 'Iron Lung Breathing', han: '铁肺', holder: 'salamanderKing', realm: 2,
    art: 'Breath held in iron lungs, deep enough to stand on.',
    modifiers: [{ key: 'maxHpPct', value: 6 }],
    skill: 'You stand on 10% more vitality in a trial.', gifts: { hp: 0.1 },
    hint: 'The Salamander King breathes fire and never seems to run short.',
  },
  {
    id: 'ghostStep', name: 'Ghost-Step Body', han: '鬼步', holder: 'ghostKing', realm: 2,
    art: 'Steps that are not quite where the eye says.',
    modifiers: [{ key: 'evasionPct', value: 6 }],
    skill: 'You slip 6% of impacts, in any stance.', gifts: { dodge: 0.06 },
    hint: 'The Ghost King of the Valley is never where it seems to be.',
  },
  {
    id: 'rootedPine', name: 'Rooted Pine Stance', han: '松根', holder: 'frostWyrm', realm: 3,
    art: 'Feet set like a pine’s roots in a cliff.',
    modifiers: [{ key: 'attackPct', value: 4 }],
    skill: 'Every guard turns 5% more.', gifts: { guard: 0.05 },
    hint: 'Pines grow on the Wyrm’s Shelf where nothing else holds on.',
  },
  {
    id: 'secondWind', name: 'Second Wind Scripture', han: '回气', holder: 'venomMother', realm: 3,
    art: 'A breath kept back for the moment the body thinks it is finished.',
    modifiers: [{ key: 'hpRegenPct', value: 5 }],
    skill: 'Once a trial, falling below a quarter of your vitality, 15% comes back.', gifts: { second: { below: 0.25, share: 0.15 } },
    hint: 'The Venom Mother’s brood keep coming back to her nest.',
  },
  {
    id: 'whaleBreath', name: 'Leviathan Breath', han: '鲸息', holder: 'abyssalLeviathan', realm: 4,
    art: 'The breath of something that dives for a day.',
    modifiers: [{ key: 'maxHpPct', value: 8 }],
    skill: 'Each pill in a trial gives back 4% more.', gifts: { pill: 0.04 },
    hint: 'The Abyssal Leviathan holds its breath longer than anything alive.',
  },
  {
    id: 'colossusFrame', name: 'Colossus Frame', han: '巨像', holder: 'heavenTornColossus', realm: 5,
    art: 'A frame like the old sky’s, which stood up and kept standing.',
    modifiers: [{ key: 'physiquePct', value: 10 }],
    skill: 'The first two impacts take 30% less.', gifts: { first: { count: 2, share: 0.3 } },
    hint: 'A piece of the old sky stands in the Severed Sky, and does not fall.',
  },
  {
    id: 'unbrokenWill', name: 'Unbroken Will', han: '不屈', holder: 'marshalOfTheJadeCourt', realm: 8,
    art: 'The will that keeps a body upright after the body has given up.',
    modifiers: [{ key: 'attackPct', value: 8 }, { key: 'maxHpPct', value: 8 }],
    skill: 'Below 30% of your vitality, impacts take 20% less.', gifts: { low: { below: 0.3, share: 0.2 } },
    hint: 'The Marshal of the Jade Court has never once been seen to kneel.',
  },
];

export const INHERITANCE_BY_ID: Record<string, InheritanceDef> = Object.fromEntries(INHERITANCES.map((i) => [i.id, i]));

// ── Bloodlines (chosen at Blood Refining, awakened in release 3) ────────────────────────────────

export const BLOODLINE_REALM = 5;

/** The four families of bloodline (the owner's list, 2026-11-19; docs/BODY-ROAD-PLAN.md). */
export type BloodlineFamily = 'beast' | 'mortal' | 'soul' | 'ancient';

export const BLOODLINE_FAMILIES: Record<BloodlineFamily, string> = {
  beast: 'Sacred beast',
  mortal: 'Mortal family',
  soul: 'Soul and underworld',
  ancient: 'Ancient and forbidden',
};

export interface BloodlineDef {
  id: string;
  name: string;
  han: string;
  family: BloodlineFamily;
  /** The named trait a child can inherit. */
  trait: { name: string; text: string };
  /** What awakening it gives the cultivator (release 3). */
  awakened: string;
  /** In a trial: what the trait gives, and what awakening adds. */
  traitGifts: TrialGifts;
  awakenedGifts: TrialGifts;
  /** What the blood gives as its purity rises (roadmap stage 54): at 30, 60 and 90. */
  purityGifts: [Modifier[], Modifier[], Modifier[]];
  /** Bonuses the trait gives while you carry it, and awakening adds (the eighteen found later). */
  traitMods?: Modifier[];
  awakenedMods?: Modifier[];
  /** How it is found; none means it can be chosen from the start (the first six). */
  find?: BloodFind;
}

/**
 * A deed that reveals a bloodline, read from what outlives a life (stats, the codex, secret realm
 * clears, lives lived), so a bloodline once found stays found.
 */
export interface BloodFind {
  hint: string;
  kind: 'hatch' | 'kill' | 'stat' | 'clear' | 'lives';
  /** A beast species (hatch), a monster (kill), a stat key (stat), a secret realm (clear). */
  id: string;
  count: number;
}

/** What a bloodline check reads: enough of a game state to say who carries what. */
interface BloodHolder {
  bodyRoad: { bloodline: string | null; awakened: boolean };
  legacy: { bodyRoad?: { bornTrait: string | null } | null };
}

/** Whether you carry this bloodline's trait: chosen this life, or born with it (systems/bodyRoad.ts, traitBloodline). */
export function bloodHeld(state: BloodHolder, id: string): boolean {
  return (state.bodyRoad.bloodline ?? state.legacy.bodyRoad?.bornTrait ?? null) === id;
}

/** Whether this bloodline is awakened in you this life. */
export function bloodAwake(state: BloodHolder, id: string): boolean {
  return state.bodyRoad.awakened && state.bodyRoad.bloodline === id;
}

// ── Purity, and a bloodline of your own (roadmap stage 54, Release 2) ─────────────────────────────

/** The purities where a bloodline's gifts wake, and what each is called. */
export const PURITY_STEPS = [30, 60, 90] as const;
export const PURITY_STEP_NAMES = ['Stirring Blood', 'Surging Blood', 'Ancestral Blood'] as const;
export const PURITY_MAX = 100;
/**
 * How the blood grows purer: by being awakened, by each stage of the road tempered in a bath, and by
 * each body trial won while you carry it. A whole Body Road from Blood Refining with every bath takes
 * an awakened line from 20 to about 90.
 */
export const PURITY_GAIN = { awaken: 20, bathStage: 2, trial: 4 };
/** A new life starts at this share of the purest any life took the bloodline it carries. */
export const PURITY_KEPT = 0.5;
/** A child carries the parent's bloodline at this share of the parent's purity. */
export const CHILD_PURITY_SHARE = 0.5;

/** A bloodline of your own: founded from Golden Body, in an awakened bloodline at Ancestral purity. */
export const FOUNDED_ID = 'founded';
export const FOUND_REALM = 8;
export const FOUND_PURITY = 90;
export const FOUND_COST: ItemQty[] = [
  { itemId: 'blood_essence', qty: 60 },
  { itemId: 'dragon_blood_grass', qty: 10 },
  { itemId: 'beast_core_5', qty: 3 },
];
/** The share of the body you found it in that a founded bloodline carries. */
export const FOUNDED_BODY_SHARE = 0.2;
/**
 * A founded line blends in other bloodlines (Zacksterkills, 2026-12-03: a family bloodline that mixes
 * nothing is hardly a family's own). Any bloodline you carried to FOUND_PURITY in some life can be
 * folded into your line, at most BLEND_MAX of them, each giving BLEND_SHARE of its trait to every
 * carrier. Each blend costs what founding cost, paid in a life that carries your line.
 */
export const BLEND_MAX = 2;
export const BLEND_SHARE = 0.5;
/** A founded line's trait and awakening, by the stance it was founded in: what that stance's own bloodline gives. */
export const FOUNDED_GIFTS: Record<StanceId, { trait: TrialGifts; awakened: TrialGifts; text: string }> = {
  mountain: { trait: { heavyGuarded: 0.1 }, awakened: { guard: 0.05 }, text: 'In a trial, a heavy blow you guard takes 10% less; awakened, every guard turns 5% more.' },
  river: { trait: { big: 0.1 }, awakened: { restore: 0.02 }, text: 'A heavy hit in a trial, a quarter of your vitality or more, takes 10% less; awakened, River’s guard gives back 2% more.' },
  swallow: { trait: { dodge: 0.03 }, awakened: { dodge: 0.04 }, text: 'In a trial you slip 3% more; awakened, 4% more again.' },
};
export const FOUNDED_PURITY_GIFTS: [Modifier[], Modifier[], Modifier[]] = [
  [{ key: 'maxHpPct', value: 5 }],
  [{ key: 'attackPct', value: 6 }],
  [{ key: 'cultivationPct', value: 5 }, { key: 'maxHpPct', value: 5 }],
];

/** Awakening a chosen bloodline: what it spends, once a life (nothing for one a past life awakened). */
export const AWAKEN_COST: ItemQty[] = [
  { itemId: 'blood_essence', qty: 20 },
  { itemId: 'dragon_blood_grass', qty: 3 },
  { itemId: 'beast_core_4', qty: 2 },
];
/** A child born to a cultivator with a bloodline carries its trait this often. */
export const CHILD_TRAIT_CHANCE = 0.6;

/** The numbers behind the six (engine/systems/combat.ts and systems/bodyRoad.ts). */
export const BLOODLINE_NUMBERS = {
  /** Iron-Shell Tortoise, awakened: a blow of this share of Max vitality, taken in Mountain, is stored. */
  tortoiseStoreAt: 0.2,
  tortoiseStun: 1.5,
  tortoiseMult: 1.5,
  /** Thunder Roc: the first miss a fight; awakened, every miss in Swallow. */
  rocTraitMult: 1.25,
  rocAwakenedMult: 1.6,
  /** Willowmere Reed: a heavy hit is this share of Max vitality or more. */
  reedHeavyAt: 0.25,
  reedTurns: 0.1,
  /** The counter: Attack times one, and four times the share of vitality the blow took. */
  reedCounterBase: 1,
  reedCounterPerShare: 4,
  /** Red Dust Physician: injuries heal faster; awakened, a failure's injury is halved. */
  physicianHeals: 1.25,
  physicianInjury: 0.5,
  /** Frost Soul Serpent: soul blows take less; awakened, a soul blow frosts the foe. */
  serpentSoulTurns: 0.1,
  serpentFrostPct: 20,
  serpentFrostSec: 5,
  /** Blood Jiao: below half your vitality. */
  jiaoBelow: 0.5,
  jiaoHealPct: 1,
  jiaoCostPct: 2,
  jiaoPierce: 0.25,
  jiaoMult: 1.3,
  /** Azure Dragon, awakened: in River, every third blow that lands on you grows a jade scale, which turns this much of the next heavy hit. */
  dragonScaleBlows: 3,
  dragonScaleTurns: 0.4,
  /** Vermilion Phoenix, awakened: once a foe, falling below this share of vitality gives back this share of what is missing. */
  phoenixBelow: 0.2,
  phoenixRestore: 0.3,
  /** Jade Qilin, awakened: the first strike at each foe. */
  qilinFirstMult: 1.5,
  /** Kun-Peng, awakened: the first heavy hit from each foe is braced against, and the next strike dives. */
  kunBraceTurns: 0.25,
  kunDive: 2,
  /** Yellow Springs Ferryman: against foes that strike the soul; awakened, each foe slain gives back vitality and qi. */
  ferrymanSoulMult: 1.1,
  ferrymanKillPct: 3,
  /** Southern Wilds Beastcaller: eggs hatch faster; awakened, your beasts strike harder. */
  beastcallerHatch: 1.25,
  beastcallerPower: 1.25,
  /** Frostpeak Bellkeeper, awakened: the first soul blow from each foe rings the bell and is struck back at this times your attack. */
  bellStrike: 1,
  /** Ghost Lantern, awakened: a foe that struck the soul, slain, gives back this share of your qi. */
  lanternQiPct: 5,
  /** Mirror Lake, awakened: a soul blow that lands on you is returned at this share. */
  mirrorReflect: 0.25,
  /** Dream Butterfly: a failed breakthrough loses this much less of the qi it would take; awakened, more again. */
  dreamKeep: 0.1,
  dreamKeepAwake: 0.15,
  /** Ancestral Soul Bell, awakened: cultivation for each life lived, to a ceiling. */
  bellPerLifePct: 1,
  bellMaxPct: 15,
  /** Taotie, awakened: each foe slain gives back this share of your vitality. */
  taotieKillPct: 4,
  /** Hundun: the first blow from each foe. */
  hundunFirstTurns: 0.15,
  /** Qiongqi: against a foe of a higher realm; awakened, every fourth strike at one lands harder and pierces armour. */
  qiongqiTraitMult: 1.1,
  qiongqiEvery: 4,
  qiongqiMult: 1.5,
  qiongqiPierce: 0.4,
};

/**
 * The first six of the owner's twenty-four: one for each stance (Iron-Shell Tortoise for Mountain,
 * Thunder Roc for Swallow, Willowmere Reed for River), a family for recovery, a link from body to
 * soul, and an aggressive choice for the fist. Chosen at Blood Refining; awakened in release 3, which
 * gives each its numbers. Willowmere Reed is reworked from the list: nothing staggers the player, so
 * its trait and counter answer a heavy hit instead.
 */
export const BLOODLINES: BloodlineDef[] = [
  {
    id: 'ironShellTortoise', name: 'Iron-Shell Tortoise', han: '铁甲龟', family: 'beast',
    trait: { name: 'Steady Pulse', text: 'In a trial, a heavy blow you guard takes 10% less.' },
    awakened: 'In Mountain stance, a blow of a fifth of your vitality stores its force: your next strike lands half again as hard and staggers. In a trial, every guard turns 5% more.',
    traitGifts: { heavyGuarded: 0.1 },
    awakenedGifts: { guard: 0.05 },
    purityGifts: [[{ key: 'maxHpPct', value: 6 }], [{ key: 'qiShieldPct', value: 10 }], [{ key: 'maxHpPct', value: 8 }, { key: 'hpRegenPct', value: 10 }]],
  },
  {
    id: 'thunderRoc', name: 'Thunder Roc', han: '雷鹏', family: 'beast',
    trait: { name: 'Stormstep', text: 'The first blow that misses you in a fight makes your next strike a quarter harder. In a trial you slip 3% more.' },
    awakened: 'In Swallow stance, every blow that misses you charges your next strike with thunder: 60% harder. In a trial you slip 4% more again.',
    traitGifts: { dodge: 0.03 },
    awakenedGifts: { dodge: 0.04 },
    purityGifts: [[{ key: 'evasionPct', value: 6 }], [{ key: 'attackSpeedPct', value: 5 }], [{ key: 'evasionPct', value: 8 }, { key: 'critChancePct', value: 3 }]],
  },
  {
    id: 'willowmereReed', name: 'Willowmere Reed', han: '柳泽苇', family: 'mortal',
    trait: { name: 'Yielding Sinew', text: 'A heavy hit, a quarter of your vitality or more, takes 10% less, in a fight or a trial.' },
    awakened: 'In River stance, a heavy hit opens a counter at once: the heavier the blow, the stronger it. River’s restoring guard gives back 2% more.',
    traitGifts: { big: 0.1 },
    awakenedGifts: { restore: 0.02 },
    purityGifts: [[{ key: 'hpRegenPct', value: 8 }], [{ key: 'maxHpPct', value: 6 }], [{ key: 'hpRegenPct', value: 10 }, { key: 'lifespanFlat', value: 20 }]],
  },
  {
    id: 'redDustPhysician', name: 'Red Dust Physician', han: '红尘医', family: 'mortal',
    trait: { name: 'Pulse Reader', text: 'Injuries heal a quarter faster, and you see which pill shortens one most. Pills in a trial give back 2% more.' },
    awakened: 'Each failed trial is diagnosed as it happens: its injury lasts half as long. Pills in a trial give back 2% more again.',
    traitGifts: { pill: 0.02 },
    awakenedGifts: { pill: 0.02 },
    purityGifts: [[{ key: 'toxicityThreshold', value: 8 }], [{ key: 'hpRegenPct', value: 10 }], [{ key: 'toxicityDecayPct', value: 25 }, { key: 'lifespanFlat', value: 25 }]],
  },
  {
    id: 'frostSoulSerpent', name: 'Frost Soul Serpent', han: '霜魂蛇', family: 'soul',
    trait: { name: 'Cold Mind', text: 'Soul blows take 10% less. In a trial, the first impact takes 15% less.' },
    awakened: 'A soul blow that lands on you leaves frost on the attacker: its blows take 20% less for 5 seconds. In a trial, the first impact takes 15% less again.',
    traitGifts: { first: { count: 1, share: 0.15 } },
    awakenedGifts: { first: { count: 1, share: 0.15 } },
    purityGifts: [[{ key: 'soulDefensePct', value: 8 }], [{ key: 'heartDemonResist', value: 10 }], [{ key: 'soulDefensePct', value: 10 }, { key: 'soulPacePct', value: 8 }]],
  },
  {
    id: 'bloodJiao', name: 'Blood Jiao', han: '血蛟', family: 'ancient',
    trait: { name: 'Crimson Tide', text: 'Below half your vitality, every strike that lands heals 1% of it. In a trial, below 30%, impacts take 10% less.' },
    awakened: 'On the fist path, below half your vitality, each strike spends 2% of what you have left to land 30% harder and pierce a quarter of the armour: the aggressive choice.',
    traitGifts: { low: { below: 0.3, share: 0.1 } },
    awakenedGifts: { low: { below: 0.3, share: 0.05 } },
    purityGifts: [[{ key: 'attackPct', value: 5 }], [{ key: 'lifestealPct', value: 2 }], [{ key: 'attackPct', value: 6 }, { key: 'bloodQiGainPct', value: 25 }]],
  },
];

/**
 * The other eighteen of the owner's twenty-four (docs/BODY-ROAD-PLAN.md), found in the world rather
 * than offered at Blood Refining. Where the owner's ability needs something the game does not have
 * (the player staggered, a breathing rhythm, dream and fate trials, a stance changed mid-fight), it is
 * reworked onto what fights and trials already do, as Willowmere Reed was; the plan's notes say how.
 */
BLOODLINES.push(
  {
    id: 'azureDragon', name: 'Azure Dragon', han: '青龙', family: 'beast',
    trait: { name: 'Dragonbreath', text: 'Vitality recovers 10% faster. In a trial, River’s guard gives back 2% more.' },
    awakened: 'In River stance, every third blow that lands on you grows a jade scale; the next heavy hit, a quarter of your vitality or more, breaks it and takes 40% less. In a trial, heavy hits take 5% less.',
    traitGifts: { restore: 0.02 },
    awakenedGifts: { big: 0.05 },
    traitMods: [{ key: 'hpRegenPct', value: 10 }],
    purityGifts: [[{ key: 'hpRegenPct', value: 8 }], [{ key: 'qiShieldPct', value: 8 }], [{ key: 'maxHpPct', value: 8 }, { key: 'qiRegenPct', value: 10 }]],
    find: { hint: 'Found by one who hatches an Azure Dragon Whelp.', kind: 'hatch', id: 'azureDragon', count: 1 },
  },
  {
    id: 'vermilionPhoenix', name: 'Vermilion Phoenix', han: '朱雀', family: 'beast',
    trait: { name: 'Warm Ash', text: 'Vitality recovers 5% faster. Pills in a trial give back 3% more.' },
    awakened: 'Once each foe, falling below a fifth of your vitality kindles an ember: 30% of what you are missing comes back at once. In a trial, falling below a fifth, 15% comes back once.',
    traitGifts: { pill: 0.03 },
    awakenedGifts: { second: { below: 0.2, share: 0.15 } },
    traitMods: [{ key: 'hpRegenPct', value: 5 }],
    purityGifts: [[{ key: 'maxHpPct', value: 5 }], [{ key: 'attackPct', value: 5 }], [{ key: 'hpRegenPct', value: 12 }, { key: 'lifespanFlat', value: 30 }]],
    find: { hint: 'Found by one who hatches a Vermilion Phoenix Chick.', kind: 'hatch', id: 'vermilionPhoenix', count: 1 },
  },
  {
    id: 'jadeQilin', name: 'Jade Qilin', han: '玉麒麟', family: 'beast',
    trait: { name: 'Auspicious Step', text: 'Fortune finds you: 8% more chance of opportunities and 3 luck. In a trial, the first impact takes 10% less.' },
    awakened: 'You see each foe coming: your first strike at it lands half again as hard. In a trial, the first impact takes 10% less again.',
    traitGifts: { first: { count: 1, share: 0.1 } },
    awakenedGifts: { first: { count: 1, share: 0.1 } },
    traitMods: [{ key: 'opportunityChancePct', value: 8 }, { key: 'luckFlat', value: 3 }],
    purityGifts: [[{ key: 'lootChancePct', value: 5 }], [{ key: 'critChancePct', value: 3 }], [{ key: 'opportunityChancePct', value: 8 }, { key: 'luckFlat', value: 4 }]],
    find: { hint: 'Found by one who hatches a Qilin Cub.', kind: 'hatch', id: 'qilin', count: 1 },
  },
  {
    id: 'kunPeng', name: 'Kun-Peng', han: '鲲鹏', family: 'beast',
    trait: { name: 'Deep Breath', text: '5% more qi. In a trial you stand on 5% more vitality.' },
    awakened: 'Fish, then bird: the first heavy hit from each foe, a quarter of your vitality or more, is braced against and takes 25% less, and your next strike dives on it twice as hard. In a trial, a heavy blow you guard takes 5% less and you slip 2% more.',
    traitGifts: { hp: 0.05 },
    awakenedGifts: { heavyGuarded: 0.05, dodge: 0.02 },
    traitMods: [{ key: 'maxQiPct', value: 5 }],
    purityGifts: [[{ key: 'maxQiPct', value: 6 }], [{ key: 'attackSpeedPct', value: 4 }], [{ key: 'maxHpPct', value: 6 }, { key: 'evasionPct', value: 6 }]],
    find: { hint: 'Found by one who hatches a Kun-Peng Hatchling.', kind: 'hatch', id: 'kunPeng', count: 1 },
  },
  {
    id: 'yellowSpringsFerryman', name: 'Yellow Springs Ferryman', han: '黄泉渡', family: 'mortal',
    trait: { name: 'Far-Bank Sight', text: 'Your strikes land 10% harder against foes that strike the soul. In a trial, the first impact takes 10% less.' },
    awakened: 'You carry the dead across: each foe you slay gives back 3% of your vitality and of your qi. In a trial, below 30% vitality, impacts take 5% less.',
    traitGifts: { first: { count: 1, share: 0.1 } },
    awakenedGifts: { low: { below: 0.3, share: 0.05 } },
    purityGifts: [[{ key: 'soulDefensePct', value: 6 }], [{ key: 'hpRegenPct', value: 8 }], [{ key: 'soulDefensePct', value: 8 }, { key: 'lifespanFlat', value: 25 }]],
    find: { hint: 'Found by one who opens the grave of a past life.', kind: 'stat', id: 'gravesOpened', count: 1 },
  },
  {
    id: 'southernBeastcaller', name: 'Southern Wilds Beastcaller', han: '南荒驭兽', family: 'mortal',
    trait: { name: 'Shared Breath', text: 'Eggs hatch a quarter faster. In a trial, every guard turns 2% more.' },
    awakened: 'Your spirit beasts fight as one with you: they strike a quarter harder. In a trial, River’s guard gives back 2% more.',
    traitGifts: { guard: 0.02 },
    awakenedGifts: { restore: 0.02 },
    purityGifts: [[{ key: 'maxHpPct', value: 5 }], [{ key: 'lootChancePct', value: 6 }], [{ key: 'attackPct', value: 5 }, { key: 'hpRegenPct', value: 8 }]],
    find: { hint: 'Found by one who has hatched ten beasts.', kind: 'stat', id: 'beastsHatched', count: 10 },
  },
  {
    id: 'frostpeakBellkeeper', name: 'Frostpeak Bellkeeper', han: '霜峰钟守', family: 'mortal',
    trait: { name: 'Clear Note', text: '8 heart demon resistance: you know an illusion by its voice. In a trial, the first impact takes 10% less.' },
    awakened: 'An inner bell: the first soul blow from each foe rings it and does you no harm, and the bell strikes the foe back for your attack. In a trial, the first impact takes 10% less again.',
    traitGifts: { first: { count: 1, share: 0.1 } },
    awakenedGifts: { first: { count: 1, share: 0.1 } },
    traitMods: [{ key: 'heartDemonResist', value: 8 }],
    purityGifts: [[{ key: 'soulDefensePct', value: 6 }], [{ key: 'heartDemonResist', value: 8 }], [{ key: 'soulDefensePct', value: 8 }, { key: 'stabilityPct', value: 6 }]],
    find: { hint: 'Found by one who climbs the Tower of the Last Bell.', kind: 'stat', id: 'dungeon_lastBellTower', count: 1 },
  },
  {
    id: 'nineKiln', name: 'Nine-Kiln Family', han: '九窑', family: 'mortal',
    trait: { name: 'Furnace Hands', text: 'You know a bath at its best heat: tempering runs 15% faster. Pills in a trial give back 2% more.' },
    awakened: 'You brew the bath to your own heat: tempering runs 20% faster again, and vitality recovers 5% faster. In a trial, every guard turns 2% more.',
    traitGifts: { pill: 0.02 },
    awakenedGifts: { guard: 0.02 },
    traitMods: [{ key: 'temperingPct', value: 15 }],
    awakenedMods: [{ key: 'temperingPct', value: 20 }, { key: 'hpRegenPct', value: 5 }],
    purityGifts: [[{ key: 'temperingPct', value: 10 }], [{ key: 'toxicityThreshold', value: 8 }], [{ key: 'maxHpPct', value: 6 }, { key: 'temperingPct', value: 10 }]],
    find: { hint: 'Found by one who has tempered the body fifty times.', kind: 'stat', id: 'temperingSessions', count: 50 },
  },
  {
    id: 'nineTailedCloudFox', name: 'Nine-Tailed Cloud Fox', han: '九尾云狐', family: 'soul',
    trait: { name: 'Second Reflection', text: '5% more evasion. In a trial you slip 2% more.' },
    awakened: 'The first blow from each foe that misses you leaves an afterimage: its next blow strikes the afterimage and does you no harm. In a trial you slip 3% more again.',
    traitGifts: { dodge: 0.02 },
    awakenedGifts: { dodge: 0.03 },
    traitMods: [{ key: 'evasionPct', value: 5 }],
    purityGifts: [[{ key: 'evasionPct', value: 5 }], [{ key: 'critChancePct', value: 3 }], [{ key: 'evasionPct', value: 6 }, { key: 'soulPacePct', value: 6 }]],
    find: { hint: 'Found by one who hatches a Nine-Tailed Cloud Fox.', kind: 'hatch', id: 'cloudFox', count: 1 },
  },
  {
    id: 'ghostLantern', name: 'Ghost Lantern', han: '鬼灯', family: 'soul',
    trait: { name: 'Wick-Sight', text: 'You see which of the fallen still carry something: 8% more loot. In a trial, below 30% vitality, impacts take 5% less.' },
    awakened: 'The lamp lights your Sea: soul cultivation runs 10% faster, and each foe that strikes the soul gives back 5% of your qi when it falls. In a trial, the first impact takes 10% less.',
    traitGifts: { low: { below: 0.3, share: 0.05 } },
    awakenedGifts: { first: { count: 1, share: 0.1 } },
    traitMods: [{ key: 'lootChancePct', value: 8 }],
    awakenedMods: [{ key: 'soulPacePct', value: 10 }],
    purityGifts: [[{ key: 'soulPacePct', value: 5 }], [{ key: 'insightPct', value: 5 }], [{ key: 'soulDefensePct', value: 8 }, { key: 'lootChancePct', value: 6 }]],
    find: { hint: 'Found by one who hatches a Lantern Moth, in the World Below.', kind: 'hatch', id: 'lanternMoth', count: 1 },
  },
  {
    id: 'mirrorLake', name: 'Mirror Lake', han: '镜湖', family: 'soul',
    trait: { name: 'Still Reflection', text: 'You know your own mind from another’s: 5 heart demon resistance and 5% soul defence. In a trial, the first impact takes 10% less.' },
    awakened: 'A soul blow that lands on you is mirrored back: the one who struck it takes a quarter of it. In a trial, the first impact takes 10% less again.',
    traitGifts: { first: { count: 1, share: 0.1 } },
    awakenedGifts: { first: { count: 1, share: 0.1 } },
    traitMods: [{ key: 'heartDemonResist', value: 5 }, { key: 'soulDefensePct', value: 5 }],
    purityGifts: [[{ key: 'soulDefensePct', value: 6 }], [{ key: 'stabilityPct', value: 6 }], [{ key: 'soulDefensePct', value: 8 }, { key: 'heartDemonResist', value: 8 }]],
    find: { hint: 'Found by one who clears the Mirror of All Lives.', kind: 'clear', id: 'mirrorOfAllLives', count: 1 },
  },
  {
    id: 'dreamButterfly', name: 'Dream Butterfly', han: '梦蝶', family: 'soul',
    trait: { name: 'Lucid Dreamer', text: 'A failed breakthrough is half a dream: it takes 10% less of your qi. In a trial, falling below 15%, 10% comes back once.' },
    awakened: 'You wake before the worst of it: a failed breakthrough takes 15% less again. In a trial, falling below a fifth, 15% comes back once.',
    traitGifts: { second: { below: 0.15, share: 0.1 } },
    awakenedGifts: { second: { below: 0.2, share: 0.15 } },
    purityGifts: [[{ key: 'insightPct', value: 5 }], [{ key: 'stabilityPct', value: 6 }], [{ key: 'breakthroughChance', value: 2 }, { key: 'soulPacePct', value: 6 }]],
    find: { hint: 'Found by one who has served five seclusions.', kind: 'stat', id: 'seclusionsServed', count: 5 },
  },
  {
    id: 'ancestralSoulBell', name: 'Ancestral Soul Bell', han: '祖魂钟', family: 'soul',
    trait: { name: 'Kin-Echo', text: 'The ancestors’ signature rings in you: 5% more Dao insight. In a trial, the first impact takes 10% less.' },
    awakened: 'The bell rings across your lives: 1% more cultivation for each life you have lived, up to 15%. In a trial you stand on 3% more vitality.',
    traitGifts: { first: { count: 1, share: 0.1 } },
    awakenedGifts: { hp: 0.03 },
    traitMods: [{ key: 'insightPct', value: 5 }],
    purityGifts: [[{ key: 'insightPct', value: 5 }], [{ key: 'soulPacePct', value: 6 }], [{ key: 'cultivationPct', value: 5 }, { key: 'heartDemonResist', value: 6 }]],
    find: { hint: 'Found by one who has lived three lives.', kind: 'lives', id: 'lives', count: 3 },
  },
  {
    id: 'taotie', name: 'Taotie', han: '饕餮', family: 'ancient',
    trait: { name: 'Essence Hunger', text: 'You sense what is still worth eating in the slain: 5% more loot. In a trial, falling below 30%, 10% comes back once.' },
    awakened: 'It devours: each foe you slay gives back 4% of your vitality. In a trial, falling below 30%, 15% comes back once.',
    traitGifts: { second: { below: 0.3, share: 0.1 } },
    awakenedGifts: { second: { below: 0.3, share: 0.15 } },
    traitMods: [{ key: 'lootChancePct', value: 5 }],
    purityGifts: [[{ key: 'maxHpPct', value: 6 }], [{ key: 'lifestealPct', value: 2 }], [{ key: 'attackPct', value: 6 }, { key: 'maxHpPct', value: 6 }]],
    find: { hint: 'Found by one who hatches a Taotie Whelp.', kind: 'hatch', id: 'chaosTaotie', count: 1 },
  },
  {
    id: 'hundun', name: 'Hundun', han: '混沌', family: 'ancient',
    trait: { name: 'Formless Pulse', text: 'A foe reads your opening slowly: its first blow takes 15% less. In a trial, the first impact takes 10% less.' },
    awakened: 'Formless, you hold a little of every stance: 5% more vitality and 5% more evasion whatever you stand in. In a trial, every guard turns 2% more, you slip 2% more, and River gives back 2% more.',
    traitGifts: { first: { count: 1, share: 0.1 } },
    awakenedGifts: { guard: 0.02, dodge: 0.02, restore: 0.02 },
    awakenedMods: [{ key: 'maxHpPct', value: 5 }, { key: 'evasionPct', value: 5 }],
    purityGifts: [[{ key: 'evasionPct', value: 5 }], [{ key: 'maxHpPct', value: 6 }], [{ key: 'attackPct', value: 5 }, { key: 'qiShieldPct', value: 8 }]],
    find: { hint: 'Found by one who hatches a Hundun Hatchling.', kind: 'hatch', id: 'chaosHundun', count: 1 },
  },
  {
    id: 'qiongqi', name: 'Qiongqi', han: '穷奇', family: 'ancient',
    trait: { name: 'Defiant Heart', text: 'Your strikes land 10% harder against a foe of a higher realm. In a trial, heavy hits take 5% less.' },
    awakened: 'Against a foe of a higher realm, every fourth strike lands half again as hard and pierces 40% of its armour. In a trial, below 30% vitality, impacts take 5% less.',
    traitGifts: { heavy: 0.05 },
    awakenedGifts: { low: { below: 0.3, share: 0.05 } },
    purityGifts: [[{ key: 'attackPct', value: 5 }], [{ key: 'critChancePct', value: 3 }], [{ key: 'attackPct', value: 6 }, { key: 'accuracyPct', value: 6 }]],
    find: { hint: 'Found by one who hatches a Qiongqi Cub.', kind: 'hatch', id: 'chaosQiongqi', count: 1 },
  },
  {
    id: 'starSwallowingWhale', name: 'Star-Swallowing Whale', han: '吞星鲸', family: 'ancient',
    trait: { name: 'Deep Reservoir', text: '8% more qi. In a trial you stand on 5% more vitality.' },
    awakened: 'It swallows what overflows: 10% more qi again, and qi recovers 15% faster. In a trial you stand on 5% more vitality again.',
    traitGifts: { hp: 0.05 },
    awakenedGifts: { hp: 0.05 },
    traitMods: [{ key: 'maxQiPct', value: 8 }],
    awakenedMods: [{ key: 'maxQiPct', value: 10 }, { key: 'qiRegenPct', value: 15 }],
    purityGifts: [[{ key: 'maxQiPct', value: 6 }], [{ key: 'qiShieldPct', value: 8 }], [{ key: 'maxHpPct', value: 6 }, { key: 'qiRegenPct', value: 10 }]],
    find: { hint: 'Found by one who slays the Abyssal Leviathan.', kind: 'kill', id: 'abyssalLeviathan', count: 1 },
  },
  {
    id: 'unwrittenAncestor', name: 'Unwritten Ancestor', han: '无名祖', family: 'ancient',
    trait: { name: 'Missing Name', text: 'Heaven struggles to place you: 3% more lasting resistance to tribulation lightning. In a trial, the first impact takes 10% less.' },
    awakened: 'Heaven cannot read what is not written: its disfavour counts one step fewer against you. In a trial, below 30% vitality, impacts take 5% less.',
    traitGifts: { first: { count: 1, share: 0.1 } },
    awakenedGifts: { low: { below: 0.3, share: 0.05 } },
    traitMods: [{ key: 'tribulationResistPct', value: 3 }],
    purityGifts: [[{ key: 'luckFlat', value: 4 }], [{ key: 'tribulationResistPct', value: 3 }], [{ key: 'heartDemonResist', value: 8 }, { key: 'lifespanFlat', value: 40 }]],
    find: { hint: 'Found by one who has unwritten something from the world.', kind: 'stat', id: 'thingsUnwritten', count: 1 },
  },
);

export const BLOODLINE_BY_ID: Record<string, BloodlineDef> = Object.fromEntries(BLOODLINES.map((b) => [b.id, b]));

// ── Items: the baths and the rare materials ─────────────────────────────────────────────────────

export const BODY_ROAD_ITEMS: ItemDef[] = [
  { id: 'flesh_tempering_bath', name: 'Flesh-Tempering Bath', category: 'material', icon: '🛁', sellPrice: 120, description: 'The medicinal bath every stage of Flesh Tempering needs. It soaks in for the whole stage: through rests, pauses and failed trials, until the stage is done.' },
  { id: 'sinew_stretching_bath', name: 'Sinew-Stretching Bath', category: 'material', icon: '🛁', sellPrice: 900, description: 'The medicinal bath every stage of Sinew Tempering needs. It soaks in for the whole stage.' },
  { id: 'bone_forging_bath', name: 'Bone-Forging Bath', category: 'material', icon: '🛁', sellPrice: 5000, description: 'The medicinal bath every stage of Bone Forging needs. It soaks in for the whole stage.' },
  { id: 'blood_refining_bath', name: 'Blood-Refining Bath', category: 'material', icon: '🛁', sellPrice: 16_000, description: 'The medicinal bath every stage of Blood Refining needs. It soaks in for the whole stage.' },
  { id: 'organ_cleansing_bath', name: 'Organ-Cleansing Bath', category: 'material', icon: '🛁', sellPrice: 40_000, description: 'The medicinal bath every stage of Organ Tempering needs. It soaks in for the whole stage.' },
  { id: 'marrow_washing_bath', name: 'Marrow-Washing Bath', category: 'material', icon: '🛁', sellPrice: 90_000, description: 'The medicinal bath every stage of Marrow Washing needs. It soaks in for the whole stage.' },
  { id: 'golden_body_bath', name: 'Golden Body Bath', category: 'material', icon: '🛁', sellPrice: 200_000, description: 'The medicinal bath every stage of Golden Body needs. It soaks in for the whole stage.' },
  { id: 'indestructible_bath', name: 'Indestructible Bath', category: 'material', icon: '🛁', sellPrice: 450_000, description: 'The medicinal bath every stage of the Indestructible Body needs. It soaks in for the whole stage.' },
  { id: 'immortal_body_bath', name: 'Immortal Body Bath', category: 'material', icon: '🛁', sellPrice: 1_000_000, description: 'The medicinal bath every stage of the Immortal Body needs. It soaks in for the whole stage.' },
  { id: 'saint_body_bath', name: 'Saint Body Bath', category: 'material', icon: '🛁', sellPrice: 2_200_000, description: 'The medicinal bath every stage of the Saint Body needs. It soaks in for the whole stage.' },
  { id: 'dao_body_bath', name: 'Dao Body Bath', category: 'material', icon: '🛁', sellPrice: 5_000_000, description: 'The medicinal bath every stage of the Dao Body needs. It soaks in for the whole stage.' },
  // Won, never bought: no market or treasury carries them, and they sell for nothing.
  { id: 'moon_wolf_hide', name: 'Moon Wolf King’s Hide', category: 'material', icon: '🐺', sellPrice: 0, description: 'The hide of the Moonshadow Wolf King, still cold with moonlight. Absorbed at the trial into Skin Tempering.' },
  { id: 'croc_king_heart', name: 'Crocodile King’s Heart', category: 'material', icon: '🫀', sellPrice: 0, description: 'The heart of the Blackwater Crocodile King. It beats once a minute, slowly, for days. Absorbed at the trial into Flesh Tempering.' },
  { id: 'wyrm_sinew', name: 'Frost Wyrm Sinew', category: 'material', icon: '🧵', sellPrice: 0, description: 'A sinew of the Frostpeak Wyrm, stronger than steel cable and colder than ice. Absorbed at the trial into Sinew Tempering.' },
  { id: 'leviathan_spine', name: 'Leviathan Spine-Bone', category: 'material', icon: '🦴', sellPrice: 0, description: 'One bone of the Abyssal Leviathan’s spine, as long as a man. Absorbed at the trial into Bone Forging.' },
  { id: 'abbot_blood', name: 'The Last Abbot’s Blood', category: 'material', icon: '🩸', sellPrice: 0, description: 'Blood of the abbot who held the doors, still warm after a thousand years. Absorbed at the trial into Blood Refining.' },
  { id: 'colossus_heartstone', name: 'Colossus Heartstone', category: 'material', icon: '🪨', sellPrice: 0, description: 'The stone that beat in the Heaven-Torn Colossus. Absorbed at the trial into Organ Tempering.' },
  { id: 'margin_marrow', name: 'Marrow of the Margin', category: 'material', icon: '⬛', sellPrice: 0, description: 'What the Margin had instead of marrow. Absorbed at the trial into Marrow Washing.' },
  { id: 'gate_gold_leaf', name: 'Heaven-Gate Gold Leaf', category: 'material', icon: '🟨', sellPrice: 0, description: 'Gold leaf from the Ascension Gate, where the Thing That Waits Above stood on it. Absorbed at the trial into Golden Body.' },
  { id: 'unbroken_plate', name: 'The Marshal’s Unbroken Plate', category: 'material', icon: '🛡️', sellPrice: 0, description: 'A plate of the Jade Court Marshal’s armour that nothing has ever dented. Absorbed at the trial into the Indestructible Body.' },
  { id: 'undefeated_blood', name: 'Blood of the Undefeated', category: 'material', icon: '🩸', sellPrice: 0, description: 'The first blood the Undefeated ever lost. Absorbed at the trial into the Immortal Body.' },
  { id: 'kings_relic', name: 'An Immortal King’s Relic', category: 'material', icon: '👑', sellPrice: 0, description: 'What an Immortal King left of himself. Absorbed at the trial into the Saint Body.' },
  { id: 'ancestor_heart', name: 'A Dao Ancestor’s Heart', category: 'material', icon: '☯️', sellPrice: 0, description: 'What beats in a Dao Ancestor where a body keeps its heart. Absorbed at the trial into the Dao Body.' },
];

export const RARE_ITEM_IDS = new Set(BODY_REALMS.flatMap((r) => (r.rare ? [r.rare.itemId] : [])));

/**
 * The baths, brewed at alchemy. Each asks only what can be had by its own realm (players, 2026-11-21):
 * the Organ-Cleansing and Marrow-Washing baths asked fifth-tier beast cores, first dropped at realm 9,
 * and the Indestructible Bath sixth-tier ones, first dropped at realm 12, so each was brewed only after
 * the body realm it serves. They take more of the tier their realm gives instead.
 */
export const BATH_RECIPES: SkillActionDef[] = [
  { id: 'brew_flesh_bath', skill: 'alchemy', name: 'Flesh-Tempering Bath', icon: '🛁', level: 32, intervalSec: 20, xp: 220, realmReq: 2, inputs: [{ itemId: 'bloodvine', qty: 8 }, { itemId: 'earth_marrow_root', qty: 4 }, { itemId: 'beast_core_2', qty: 1 }], outputs: [{ itemId: 'flesh_tempering_bath', qty: 1 }] },
  { id: 'brew_sinew_bath', skill: 'alchemy', name: 'Sinew-Stretching Bath', icon: '🛁', level: 50, intervalSec: 25, xp: 520, realmReq: 3, inputs: [{ itemId: 'ember_ginseng', qty: 4 }, { itemId: 'frost_orchid', qty: 6 }, { itemId: 'thunder_crystal', qty: 2 }, { itemId: 'beast_core_3', qty: 1 }], outputs: [{ itemId: 'sinew_stretching_bath', qty: 1 }] },
  { id: 'brew_bone_bath', skill: 'alchemy', name: 'Bone-Forging Bath', icon: '🛁', level: 64, intervalSec: 30, xp: 1100, realmReq: 4, inputs: [{ itemId: 'dragon_blood_grass', qty: 3 }, { itemId: 'snow_lotus', qty: 2 }, { itemId: 'purple_lingzhi', qty: 2 }, { itemId: 'beast_core_4', qty: 1 }], outputs: [{ itemId: 'bone_forging_bath', qty: 1 }] },
  { id: 'brew_blood_bath', skill: 'alchemy', name: 'Blood-Refining Bath', icon: '🛁', level: 76, intervalSec: 35, xp: 2000, realmReq: 5, inputs: [{ itemId: 'coiling_dragon_root', qty: 3 }, { itemId: 'sunfire_chrysanthemum', qty: 3 }, { itemId: 'bodhi_leaf', qty: 1 }, { itemId: 'beast_core_4', qty: 2 }], outputs: [{ itemId: 'blood_refining_bath', qty: 1 }] },
  { id: 'brew_organ_bath', skill: 'alchemy', name: 'Organ-Cleansing Bath', icon: '🛁', level: 88, intervalSec: 40, xp: 3200, realmReq: 6, inputs: [{ itemId: 'tribulation_lotus', qty: 2 }, { itemId: 'blood_jade_ginseng', qty: 2 }, { itemId: 'starlight_dew_grass', qty: 3 }, { itemId: 'beast_core_4', qty: 3 }], outputs: [{ itemId: 'organ_cleansing_bath', qty: 1 }] },
  { id: 'brew_marrow_bath', skill: 'alchemy', name: 'Marrow-Washing Bath', icon: '🛁', level: 96, intervalSec: 45, xp: 4800, realmReq: 7, inputs: [{ itemId: 'immortal_peach_blossom', qty: 3 }, { itemId: 'chaos_crystal', qty: 2 }, { itemId: 'tribulation_lotus', qty: 2 }, { itemId: 'beast_core_4', qty: 4 }], outputs: [{ itemId: 'marrow_washing_bath', qty: 1 }] },
  { id: 'brew_golden_bath', skill: 'alchemy', name: 'Golden Body Bath', icon: '🛁', level: 100, intervalSec: 50, xp: 7000, realmReq: 9, inputs: [{ itemId: 'cloudsea_lingzhi', qty: 3 }, { itemId: 'tribulation_lotus', qty: 2 }, { itemId: 'immortal_jade', qty: 1 }, { itemId: 'beast_core_5', qty: 2 }], outputs: [{ itemId: 'golden_body_bath', qty: 1 }] },
  { id: 'brew_indestructible_bath', skill: 'alchemy', name: 'Indestructible Bath', icon: '🛁', level: 104, intervalSec: 55, xp: 9500, realmReq: 11, inputs: [{ itemId: 'cloudsea_lingzhi', qty: 4 }, { itemId: 'void_iron', qty: 1 }, { itemId: 'beast_core_5', qty: 3 }], outputs: [{ itemId: 'indestructible_bath', qty: 1 }] },
  { id: 'brew_immortal_bath', skill: 'alchemy', name: 'Immortal Body Bath', icon: '🛁', level: 108, intervalSec: 60, xp: 13_000, realmReq: 13, inputs: [{ itemId: 'heaven_dao_grass', qty: 3 }, { itemId: 'wutong_heartwood', qty: 2 }, { itemId: 'beast_core_6', qty: 2 }], outputs: [{ itemId: 'immortal_body_bath', qty: 1 }] },
  { id: 'brew_saint_bath', skill: 'alchemy', name: 'Saint Body Bath', icon: '🛁', level: 112, intervalSec: 65, xp: 18_000, realmReq: 15, inputs: [{ itemId: 'nine_turn_lotus', qty: 3 }, { itemId: 'immortal_bodhi_wood', qty: 2 }, { itemId: 'dao_fragment', qty: 1 }, { itemId: 'beast_core_7', qty: 1 }], outputs: [{ itemId: 'saint_body_bath', qty: 1 }] },
  { id: 'brew_dao_bath', skill: 'alchemy', name: 'Dao Body Bath', icon: '🛁', level: 116, intervalSec: 70, xp: 25_000, realmReq: 17, inputs: [{ itemId: 'nine_turn_lotus', qty: 4 }, { itemId: 'dao_pattern_ore', qty: 3 }, { itemId: 'dao_fragment', qty: 2 }, { itemId: 'beast_core_8', qty: 1 }], outputs: [{ itemId: 'dao_body_bath', qty: 1 }] },
];

/** Migration (save 124): one body realm for every two ranks your body had, up to Bone Forging. */
export const MIGRATION_CAP = 4;
