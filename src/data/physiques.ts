import { withShares } from './flatShares';
import type { BaseElement, Element, ItemQty, Modifier } from './types';

// Acquired physiques: forged through tempering. Innate physiques live in roots.ts. See docs/SPEC.md (M1.5) §4.
//
// Two kinds:
//   - the found methods (Iron Bone, Jade Meridian and the rest), learned from a scroll, open to anyone;
//   - the element bodies, one for each element, known to anyone whose spirit root holds it.
// A cultivator carries several at once, a slot for every major realm (engine/systems/physique.ts).
// A body forged by hand is never the equal of one heaven gave you: each element body gives about
// half of what the innate body of that element does.

export interface AcquiredPhysiqueDef {
  id: string;
  name: string;
  icon: string;
  methodName: string;
  description: string;
  /** Minimum realm to attempt each stage's trial. */
  stageRealms: [number, number, number];
  /** Consumed every tempering session. */
  materials: ItemQty[];
  /** Progress needed to reach each stage's trial. */
  progressNeeded: [number, number, number];
  fullModifiers: Modifier[];
  /**
   * An element body's element. Known without a scroll to anyone whose root holds it; a Lightning,
   * Ice or Wind body is also open to its base element (Metal, Water, Wood), at `VARIANT_VIA_BASE`
   * strength. Absent on the found methods, which anyone may forge.
   */
  element?: Element;
  /** Its name in brush, for the page. */
  han?: string;
}

export const ACQUIRED_PHYSIQUES: AcquiredPhysiqueDef[] = [
  {
    id: 'ironBone',
    name: 'Iron Bone Body',
    icon: '🦴',
    methodName: 'Iron Bone Refining Art',
    description: 'Bones soaked in beast marrow and hammered with qi until they ring like iron.',
    stageRealms: [1, 1, 2],
    materials: [{ itemId: 'boar_tusk', qty: 1 }, { itemId: 'iron_ore', qty: 2 }, { itemId: 'body_tempering_pill', qty: 1 }],
    progressNeeded: [30, 60, 120],
    fullModifiers: [{ key: 'physiqueFlat', value: 40 }, { key: 'maxHpPct', value: 20 }],
  },
  {
    id: 'jadeMeridian',
    name: 'Jade Meridian Body',
    icon: '💚',
    methodName: 'Jade Meridian Sutra',
    description: 'Meridians lined with jade essence: smooth, cool, and nearly impossible to tear.',
    stageRealms: [1, 2, 2],
    materials: [{ itemId: 'spirit_jade', qty: 2 }, { itemId: 'frost_orchid', qty: 1 }],
    progressNeeded: [30, 60, 120],
    fullModifiers: [{ key: 'stabilityPct', value: 25 }, { key: 'turbulenceDecayPct', value: 40 }, { key: 'acupointChancePct', value: 8 }],
  },
  {
    id: 'swordMarrow',
    name: 'Sword Marrow Body',
    icon: '🗡️',
    methodName: 'Sword Marrow Refinement',
    description: 'Sword intent is driven into the marrow until the whole body becomes a blade.',
    stageRealms: [2, 2, 3],
    materials: [{ itemId: 'black_iron', qty: 1 }, { itemId: 'scorch_iron', qty: 1 }, { itemId: 'serpent_gall', qty: 2 }],
    progressNeeded: [40, 80, 160],
    fullModifiers: [{ key: 'swordIntentGainPct', value: 80 }, { key: 'critChancePct', value: 8 }, { key: 'attackPct', value: 10 }],
  },
  {
    id: 'thunderTempered',
    name: 'Thunder-Tempered Body',
    icon: '⚡',
    methodName: 'Thunder Body Scripture',
    description: 'Bathed in lightning again and again until heaven’s wrath feels like rain.',
    stageRealms: [2, 3, 3],
    materials: [{ itemId: 'thunder_crystal', qty: 1 }, { itemId: 'thunderwood_bark', qty: 2 }],
    progressNeeded: [40, 80, 160],
    fullModifiers: [{ key: 'tribulationResistPct', value: 25 }, { key: 'maxHpPct', value: 15 }],
  },
  {
    id: 'goldenBlood',
    name: 'Golden Blood Body',
    icon: '🩸',
    methodName: 'Golden Blood Transformation',
    description: 'Mortal blood is burned away drop by drop and replaced with molten gold.',
    stageRealms: [3, 3, 4],
    materials: [{ itemId: 'dragon_blood_grass', qty: 1 }, { itemId: 'beast_core_3', qty: 1 }, { itemId: 'golden_essence_ore', qty: 1 }],
    progressNeeded: [50, 100, 200],
    fullModifiers: [{ key: 'maxHpPct', value: 35 }, { key: 'bloodQiGainPct', value: 80 }, { key: 'hpRegenFlat', value: 10 }],
  },
];

/** The element bodies. See the note at the top of the file. */
export const ELEMENT_PHYSIQUES: AcquiredPhysiqueDef[] = [
  {
    id: 'metalBody',
    name: 'Metal Essence Body',
    han: '金精体',
    element: 'metal',
    icon: '⚔️',
    methodName: 'Metal Essence Refining',
    description: 'Metal qi tempered into the sinews until every blow lands with an edge.',
    stageRealms: [1, 2, 3],
    materials: [{ itemId: 'iron_ore', qty: 3 }, { itemId: 'black_iron', qty: 1 }],
    progressNeeded: [30, 60, 120],
    fullModifiers: [{ key: 'attackPct', value: 8 }, { key: 'critChancePct', value: 3 }, { key: 'accuracyFlat', value: 10 }],
  },
  {
    id: 'woodBody',
    name: 'Evergreen Wood Body',
    han: '青木体',
    element: 'wood',
    icon: '🌿',
    methodName: 'Evergreen Wood Sutra',
    description: 'The body taught to grow as a tree does: slowly, and back from anything short of fire.',
    stageRealms: [1, 2, 3],
    materials: [{ itemId: 'spirit_wood', qty: 4 }, { itemId: 'jade_ginseng', qty: 1 }],
    progressNeeded: [30, 60, 120],
    fullModifiers: [{ key: 'hpRegenFlat', value: 6 }, { key: 'maxHpPct', value: 10 }, { key: 'lifespanFlat', value: 20 }],
  },
  {
    id: 'waterBody',
    name: 'Deep Water Body',
    han: '玄水体',
    element: 'water',
    icon: '💧',
    methodName: 'Deep Water Scripture',
    description: 'Meridians made patient as deep water, drawing qi in without ever seeming to try.',
    stageRealms: [1, 2, 3],
    materials: [{ itemId: 'dew_lotus', qty: 3 }, { itemId: 'spirit_jade', qty: 1 }],
    progressNeeded: [30, 60, 120],
    fullModifiers: [{ key: 'cultivationPct', value: 8 }, { key: 'qiRegenFlat', value: 4 }, { key: 'maxQiFlat', value: 60 }],
  },
  {
    id: 'fireBody',
    name: 'Blazing Fire Body',
    han: '烈火体',
    element: 'fire',
    icon: '🔥',
    methodName: 'Blazing Fire Art',
    description: 'Fire qi banked in the blood like coals: a body that runs hot and hits harder for it.',
    stageRealms: [1, 2, 3],
    materials: [{ itemId: 'flame_lily', qty: 1 }, { itemId: 'copper_ore', qty: 3 }],
    progressNeeded: [30, 60, 120],
    fullModifiers: [{ key: 'maxHpPct', value: 10 }, { key: 'bloodQiGainPct', value: 20 }, { key: 'attackPct', value: 4 }],
  },
  {
    id: 'earthBody',
    name: 'Thick Earth Body',
    han: '厚土体',
    element: 'earth',
    icon: '⛰️',
    methodName: 'Thick Earth Method',
    description: 'Earth qi packed into flesh and bone until the body stands like a hill and takes blows like one.',
    stageRealms: [1, 2, 3],
    materials: [{ itemId: 'earth_marrow_root', qty: 1 }, { itemId: 'iron_ore', qty: 2 }],
    progressNeeded: [30, 60, 120],
    fullModifiers: [{ key: 'physiqueFlat', value: 25 }, { key: 'qiShieldFlat', value: 40 }, { key: 'maxHpPct', value: 6 }],
  },
  {
    id: 'lightningBody',
    name: 'Thunder Vein Body',
    han: '雷脉体',
    element: 'lightning',
    icon: '⚡',
    methodName: 'Thunder Vein Canon',
    description: 'Lightning drawn into the meridians and kept there, so the body moves before the thought.',
    stageRealms: [2, 3, 3],
    materials: [{ itemId: 'thunder_crystal', qty: 1 }, { itemId: 'thunderwood_bark', qty: 1 }],
    progressNeeded: [40, 80, 160],
    fullModifiers: [{ key: 'attackSpeedPct', value: 10 }, { key: 'critChancePct', value: 3 }, { key: 'tribulationResistPct', value: 8 }],
  },
  {
    id: 'iceBody',
    name: 'Glacial Ice Body',
    han: '玄冰体',
    element: 'ice',
    icon: '❄️',
    methodName: 'Glacial Ice Mantra',
    description: 'Cold that settles the mind as much as the body: qi that will not boil, a soul that will not bend.',
    stageRealms: [2, 3, 3],
    materials: [{ itemId: 'frost_orchid', qty: 2 }, { itemId: 'frost_wolf_fang', qty: 1 }],
    progressNeeded: [40, 80, 160],
    fullModifiers: [{ key: 'soulDefenseFlat', value: 8 }, { key: 'stabilityPct', value: 15 }, { key: 'turbulenceDecayPct', value: 20 }],
  },
  {
    id: 'windBody',
    name: 'Gale Wind Body',
    han: '疾风体',
    element: 'wind',
    icon: '🌪️',
    methodName: 'Gale Wind Steps',
    description: 'A body made light as wind: hard to catch, quick to strike, gone before the answer comes.',
    stageRealms: [2, 3, 3],
    materials: [{ itemId: 'cloud_pine', qty: 2 }, { itemId: 'spider_silk', qty: 1 }],
    progressNeeded: [40, 80, 160],
    fullModifiers: [{ key: 'evasionFlat', value: 20 }, { key: 'attackSpeedPct', value: 6 }, { key: 'accuracyFlat', value: 8 }],
  },
];

/**
 * Fused bodies: two element bodies forged to Grade 3 fuse into one rare body, one a life (a new
 * life chooses again). The two it came from are gone and the fused body takes one slot, so fusing
 * also frees a slot. Each is worth a little more than its halves together, and it is the only
 * forged body that stands level with the ones heaven gives: the Phoenix Body beside the Nine Yang
 * Divine Body.
 */
export interface FusedBodyDef {
  id: string;
  name: string;
  han: string;
  icon: string;
  /** The two element bodies, both at Grade 3, it is fused from. */
  parents: [string, string];
  description: string;
  modifiers: Modifier[];
}

export const FUSED_BODIES: FusedBodyDef[] = [
  { id: 'phoenixBody', name: 'Phoenix Body', han: '凤凰体', icon: '🐦‍🔥', parents: ['fireBody', 'woodBody'], description: 'Fire that feeds on wood and rises again from its own ash.', modifiers: [{ key: 'maxHpPct', value: 25 }, { key: 'hpRegenFlat', value: 10 }, { key: 'bloodQiGainPct', value: 25 }, { key: 'lifespanFlat', value: 40 }] },
  { id: 'taijiBody', name: 'Taiji Body', han: '太极体', icon: '☯️', parents: ['waterBody', 'fireBody'], description: 'Fire and water turning about one centre in the dantian, each feeding the other.', modifiers: [{ key: 'cultivationPct', value: 14 }, { key: 'maxHpPct', value: 12 }, { key: 'qiRegenFlat', value: 6 }, { key: 'stabilityPct', value: 10 }] },
  { id: 'vajraBody', name: 'Vajra Body', han: '金刚体', icon: '🛡️', parents: ['metalBody', 'earthBody'], description: 'Flesh like mountain stone with a blade’s edge in it: nothing gets in, and what hits it breaks.', modifiers: [{ key: 'physiqueFlat', value: 40 }, { key: 'qiShieldFlat', value: 60 }, { key: 'attackPct', value: 10 }, { key: 'maxHpPct', value: 8 }] },
  { id: 'jadeSpringBody', name: 'Jade Spring Body', han: '玉泉体', icon: '⛲', parents: ['woodBody', 'waterBody'], description: 'A spring that never stops and a tree that never stops growing, in one body.', modifiers: [{ key: 'cultivationPct', value: 12 }, { key: 'hpRegenFlat', value: 10 }, { key: 'maxQiFlat', value: 80 }, { key: 'lifespanFlat', value: 30 }] },
  { id: 'thunderBladeBody', name: 'Thunder Blade Body', han: '雷刃体', icon: '🌩️', parents: ['lightningBody', 'metalBody'], description: 'Lightning running down a blade that is the body itself.', modifiers: [{ key: 'attackSpeedPct', value: 14 }, { key: 'critChancePct', value: 8 }, { key: 'attackPct', value: 10 }, { key: 'accuracyFlat', value: 15 }] },
  { id: 'frostSoulBody', name: 'Frost Soul Body', han: '冰魄体', icon: '🧊', parents: ['iceBody', 'waterBody'], description: 'Cold down to the soul: a mind that does not move and qi that does not boil.', modifiers: [{ key: 'soulDefenseFlat', value: 14 }, { key: 'stabilityPct', value: 25 }, { key: 'cultivationPct', value: 10 }, { key: 'turbulenceDecayPct', value: 30 }] },
  { id: 'cloudTreadingBody', name: 'Cloud-Treading Body', han: '踏云体', icon: '☁️', parents: ['windBody', 'woodBody'], description: 'Light as a leaf on the wind, and as hard to catch.', modifiers: [{ key: 'evasionFlat', value: 30 }, { key: 'attackSpeedPct', value: 8 }, { key: 'hpRegenFlat', value: 6 }, { key: 'accuracyFlat', value: 12 }] },
  { id: 'magmaBody', name: 'Magma Body', han: '熔岩体', icon: '🌋', parents: ['earthBody', 'fireBody'], description: 'The earth’s own fire under the skin: a body that burns and does not break.', modifiers: [{ key: 'physiqueFlat', value: 30 }, { key: 'maxHpPct', value: 18 }, { key: 'bloodQiGainPct', value: 25 }, { key: 'qiShieldFlat', value: 40 }] },
  { id: 'stormBody', name: 'Storm Body', han: '风雷体', icon: '⛈️', parents: ['lightningBody', 'windBody'], description: 'Wind and thunder together: gone before the first blow, back before the second.', modifiers: [{ key: 'attackSpeedPct', value: 16 }, { key: 'evasionFlat', value: 25 }, { key: 'critChancePct', value: 5 }, { key: 'tribulationResistPct', value: 12 }] },
];

export const FUSED_BY_ID: Record<string, FusedBodyDef> = Object.fromEntries(FUSED_BODIES.map((f) => [f.id, f]));

/** A Lightning, Ice or Wind body forged by a root that holds only its base element. */
export const VARIANT_VIA_BASE = 0.7;

/** Bodies carried at once, by realm: one at Qi Refining, a slot more each major realm, five at most. */
export const BODY_SLOTS_MAX = 5;
export function bodySlots(realm: number): number {
  return Math.max(1, Math.min(BODY_SLOTS_MAX, realm));
}

/** Every body there is: the found methods, then the element bodies. */
/**
 * Each flat combat bonus of a forged body brings a share of its stat (data/flatShares.ts): 15% at a
 * body's full grade, scaled with its grade like the rest; a fused body's, 20%.
 */
export const FORGED_SHARE = 15;
export const FUSED_SHARE = 20;
for (const d of [...ACQUIRED_PHYSIQUES, ...ELEMENT_PHYSIQUES]) d.fullModifiers = withShares(d.fullModifiers, FORGED_SHARE);
for (const f of FUSED_BODIES) f.modifiers = withShares(f.modifiers, FUSED_SHARE);

export const ALL_PHYSIQUES: AcquiredPhysiqueDef[] = [...ACQUIRED_PHYSIQUES, ...ELEMENT_PHYSIQUES];

export const ACQUIRED_BY_ID: Record<string, AcquiredPhysiqueDef> = Object.fromEntries(ALL_PHYSIQUES.map((p) => [p.id, p]));

/**
 * A forged body's stages, graded as the realms are. Grade 3 was once the end (it was Initial
 * Tempering, Minor Completion, Great Completion) and is still what fusing asks; Grades 4 to 6 carry a
 * body on through the later realms, their trials at Nascent Soul, Void Refinement and Earth Immortal,
 * so the bodies you forge still count when the game is two-thirds through.
 */
export const PHYSIQUE_STAGE_NAMES = ['Unformed', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'];
export const PHYSIQUE_TOP = PHYSIQUE_STAGE_NAMES.length - 1;
/** The grade two element bodies must reach to fuse. */
export const FUSE_GRADE = 3;
export const STAGE_BONUS_FRACTION = [0, 0.3, 0.6, 1, 1.4, 1.8, 2.2];
export const TRIAL_CHANCE = [0.6, 0.4, 0.25, 0.35, 0.3, 0.25];
/** The realms the trials past Grade 3 ask, whatever the body. */
export const HIGH_GRADE_REALMS = [4, 6, 9];
/** Paid at each attempt at a trial past Grade 3, kept or not: the later realms' own materials. */
export const HIGH_GRADE_TRIAL_COST: ItemQty[][] = [
  [{ itemId: 'beast_core_3', qty: 3 }, { itemId: 'golden_essence_ore', qty: 2 }],
  [{ itemId: 'beast_core_4', qty: 4 }, { itemId: 'spirit_shard', qty: 2 }],
  [{ itemId: 'beast_core_5', qty: 3 }, { itemId: 'immortal_jade', qty: 2 }],
];

/** The realm a body's trial out of this stage asks. */
export function gradeRealm(def: AcquiredPhysiqueDef, stage: number): number {
  return stage < 3 ? def.stageRealms[stage] : HIGH_GRADE_REALMS[stage - 3];
}

/** Tempering a body needs before its trial out of this stage: past Grade 3, twice the grade before. */
export function gradeProgress(def: AcquiredPhysiqueDef, stage: number): number {
  return stage < 3 ? def.progressNeeded[stage] : def.progressNeeded[2] * 2 ** (stage - 2);
}

/** What one session of tempering spends: past Grade 3, twice the body's own materials. */
export function sessionMaterials(def: AcquiredPhysiqueDef, stage: number): ItemQty[] {
  return stage < 3 ? def.materials : def.materials.map((m) => ({ itemId: m.itemId, qty: m.qty * 2 }));
}

export function gradeTrialCost(stage: number): ItemQty[] {
  return stage < 3 ? [] : HIGH_GRADE_TRIAL_COST[stage - 3];
}
export const TEMPER_SESSION_SEC = 20;
export const TEMPER_HP_DRAIN_PCT = 6;
export const TEMPER_MIN_HP_PCT = 30;
export const TRIAL_FAIL_PROGRESS_KEPT = 0.5;
/**
 * Past Grade 3 a failed trial keeps more, and steadies the next (players, 2026-11-21). The tempering a
 * grade asks doubles each time and the materials are paid at every try, so losing half of it at 25%
 * odds made a top grade cost several grades' worth of tempering in expectation. Now a failure keeps
 * three quarters, and each failure at a grade adds to the next try's chance, up to a limit.
 */
export const HIGH_TRIAL_FAIL_KEPT = 0.75;
export const TRIAL_STEADY_PER_FAIL = 0.05;
export const TRIAL_STEADY_MAX = 0.2;

/**
 * At Grade 6 a body can go further one of two ways. Specialise it: choose one of its bonuses (a body
 * kept for its cultivation speed, say) and deepen it a step at a time, each step +SPEC_STEP of that
 * bonus at full strength, to SPEC_MAX steps. Or lay it down: its slot is free, and the next body you
 * begin starts at LAID_DOWN_START, its first trials behind it.
 */
export const SPEC_MAX = 5;
export const SPEC_STEP = 0.15;
export const SPEC_CHANCE = [0.6, 0.5, 0.4, 0.32, 0.25];
export const LAID_DOWN_START = 2;
export function specCost(step: number): ItemQty[] {
  return [
    { itemId: 'beast_core_5', qty: 3 + step * 2 },
    { itemId: 'immortal_jade', qty: 2 + step },
  ];
}

/**
 * Spirit roots that can awaken into an innate physique, if heaven is feeling generous. See
 * docs/SPEC.md (M14). The root must contain every element listed, and the roll is deliberately
 * cruel: this is meant to be the thing you tell people about, not a plan.
 */
export interface RootAwakeningDef {
  physiqueId: string;
  requires: BaseElement[];
  /** Base chance when a tempering moment comes, before luck. */
  chance: number;
  omen: string;
}

export const ROOT_AWAKENINGS: RootAwakeningDef[] = [
  {
    physiqueId: 'nineYangBody',
    requires: ['fire'],
    chance: 0.02,
    omen: 'The lightning goes into your blood instead of through it, and stays there, burning.',
  },
  {
    physiqueId: 'frostYinBody',
    requires: ['water'],
    chance: 0.02,
    omen: 'Your meridians run cold and clear, and the heat of the strike simply does not reach you.',
  },
  {
    physiqueId: 'innateSwordBody',
    requires: ['metal'],
    chance: 0.018,
    omen: 'Something in your bones takes an edge, the way a blade takes one on a stone.',
  },
  {
    physiqueId: 'myriadPoisonBody',
    requires: ['wood', 'water'],
    chance: 0.012,
    omen: 'Everything that should have killed you settles instead, and makes itself at home.',
  },
  {
    physiqueId: 'spiritPupil',
    requires: ['metal', 'wood', 'water', 'fire', 'earth'],
    chance: 0.03,
    omen: 'Five elements turning at once tear something open behind your eyes, and you can see the qi.',
  },
];

/** Luck pushes the roll, but never far. A Heavenly root is not a guarantee of anything. */
export function awakeningChance(base: number, luck: number): number {
  return Math.min(0.15, base * (0.5 + luck / 50));
}
