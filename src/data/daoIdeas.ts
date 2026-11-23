import type { DaoId } from './daos';
import { REALMS } from './realms';
import type { Modifier, ModifierKey } from './types';

// Every Dao made of five ideas (roadmap stage 54, Release 3; docs/STAGE-54-BODIES-DAOS-PLAN.md).
//
// A layer over the nine levels, which stay exactly as they were (the owner's choice, 2026-11-23). Each
// idea is understood once, in the order you choose, and kept in every life after. Each gives a small
// bonus of its own. How many can be understood is set by the Dao's level (IDEA_LEVELS) and by your
// realm (IDEA_REALMS). All five understood make the Dao whole: once a fight it answers (WHOLE_DAO).

export interface DaoIdea {
  name: string;
  modifier: Modifier;
}

/** The Dao level the first, second, third, fourth and fifth idea understood asks for. */
export const IDEA_LEVELS = [2, 4, 6, 8, 9] as const;

const realm = (id: string) => REALMS.findIndex((r) => r.id === id);
/** The realm that opens a first, second, third, fourth and fifth idea in any Dao: all five for an immortal. */
export const IDEA_REALMS = [realm('foundation'), realm('coreFormation'), realm('nascentSoul'), realm('spiritSevering'), realm('earthImmortal')] as const;

/**
 * A whole Dao answers once a fight, when a blow leaves you below a third of your vitality: your blows
 * land harder for a while, more for every whole Dao, and it takes a third of the qi you hold.
 */
export const WHOLE_DAO = { below: 1 / 3, perDaoPct: 10, maxPct: 50, sec: 30, qiShare: 1 / 3 };

type Row = [string, ModifierKey, number];
const I = (rows: [Row, Row, Row, Row, Row]): DaoIdea[] => rows.map(([name, key, value]) => ({ name, modifier: { key, value } }));

export const DAO_IDEAS: Record<DaoId, DaoIdea[]> = {
  // ── Elemental ─────────────────────────────────────────────────────
  fire: I([['Kindling', 'preserveChancePct', 2], ['Burning', 'attackPct', 1.5], ['Consuming', 'critChancePct', 1], ['Heat', 'craftQualityFlat', 1], ['Ash', 'toxicityDecayPct', 5]]),
  water: I([['Stillness', 'qiRegenPct', 3], ['Flowing', 'evasionPct', 2], ['Depth', 'maxQiPct', 3], ['Erosion', 'accuracyPct', 2], ['The Sea', 'hpRegenPct', 1]]),
  earth: I([['Weight', 'physiquePct', 3], ['Bearing', 'maxHpPct', 2], ['Strata', 'gatherYieldPct', 3], ['Patience', 'stabilityPct', 3], ['The Mountain', 'qiShieldPct', 3]]),
  wood: I([['Root', 'gatherYieldPct', 3], ['Sprouting', 'farmingSpeedPct', 4], ['Branching', 'farmingYieldPct', 4], ['Bark', 'maxHpPct', 2], ['The Forest', 'hpRegenPct', 1]]),
  metal: I([['Edge', 'critChancePct', 1], ['Temper', 'preserveChancePct', 2], ['Severance', 'attackPct', 1.5], ['Ring', 'accuracyPct', 2], ['Righteousness', 'heartDemonResist', 3]]),
  wind: I([['Gust', 'attackSpeedPct', 1.5], ['Drift', 'evasionPct', 2], ['Whisper', 'accuracyPct', 2], ['Gale', 'critChancePct', 1], ['The Open Sky', 'opportunityChancePct', 3]]),
  lightning: I([['Spark', 'critChancePct', 1], ['Thunderclap', 'attackPct', 1.5], ['Swiftness', 'attackSpeedPct', 1.5], ['Judgement', 'tribulationResistPct', 4], ['The Storm', 'maxQiPct', 3]]),
  ice: I([['Frost', 'qiShieldPct', 3], ['Stillness', 'stabilityPct', 3], ['Clarity', 'insightPct', 2], ['Brittleness', 'critChancePct', 1], ['The Glacier', 'maxHpPct', 2]]),
  snow: I([['Falling', 'evasionPct', 2], ['Covering', 'maxHpPct', 2], ['Silence', 'heartDemonResist', 3], ['Drift', 'turbulenceDecayPct', 4], ['Thaw', 'hpRegenPct', 1]]),
  mist: I([['Veil', 'evasionPct', 2], ['Seeping', 'accuracyPct', 2], ['Dampness', 'qiRegenPct', 3], ['Shapelessness', 'soulDefensePct', 3], ['Dawn Haze', 'lootChancePct', 3]]),
  cloud: I([['Gathering', 'maxQiPct', 3], ['Drifting', 'evasionPct', 2], ['Towering', 'maxHpPct', 2], ['Shadow', 'soulDefensePct', 3], ['The Sea of Clouds', 'cultivationPct', 2]]),
  rain: I([['Drizzle', 'hpRegenPct', 1], ['Downpour', 'attackSpeedPct', 1.5], ['Nourishing', 'farmingYieldPct', 4], ['Cleansing', 'toxicityDecayPct', 5], ['The Monsoon', 'qiRegenPct', 3]]),
  stone: I([['Hardness', 'qiShieldPct', 3], ['Mass', 'maxHpPct', 2], ['Grain', 'gatherYieldPct', 3], ['Endurance', 'lifespanFlat', 20], ['Bedrock', 'physiquePct', 3]]),
  sand: I([['Grain', 'accuracyPct', 2], ['Shifting', 'evasionPct', 2], ['Scouring', 'attackPct', 1.5], ['Dune', 'maxHpPct', 2], ['The Hourglass', 'insightPct', 2]]),
  crystal: I([['Lattice', 'purityCapFlat', 1], ['Facet', 'critChancePct', 1], ['Clarity', 'insightPct', 2], ['Resonance', 'stabilityPct', 3], ['Flawlessness', 'craftQualityFlat', 1]]),
  magma: I([['Molten', 'attackPct', 1.5], ['Pressure', 'physiquePct', 3], ['Eruption', 'critChancePct', 1], ['Slow Flow', 'maxHpPct', 2], ['Rebirth of Stone', 'hpRegenPct', 1]]),
  light: I([['Radiance', 'insightPct', 2], ['Revealing', 'accuracyPct', 2], ['Dawn', 'cultivationPct', 2], ['Glare', 'critChancePct', 1], ['Illumination', 'heartDemonResist', 3]]),
  darkness: I([['Shade', 'evasionPct', 2], ['Devouring', 'lifestealPct', 0.5], ['Night', 'soulDefensePct', 3], ['Hidden Things', 'lootChancePct', 3], ['The Void Before', 'attackPct', 1.5]]),

  // ── Conceptual ────────────────────────────────────────────────────
  life: I([['Birth', 'maxHpPct', 2], ['Growth', 'hpRegenPct', 1], ['Breath', 'qiRegenPct', 3], ['Healing', 'toxicityDecayPct', 5], ['Continuance', 'lifespanFlat', 25]]),
  death: I([['Ending', 'attackPct', 1.5], ['Stillness', 'heartDemonResist', 3], ['Decay', 'critChancePct', 1], ['Mourning', 'soulDefensePct', 3], ['The Last Door', 'lifestealPct', 0.5]]),
  creation: I([['Making', 'craftQualityFlat', 1], ['Shaping', 'skillSpeedPct', 2], ['Spark', 'insightPct', 2], ['Craft', 'skillXpPct', 2], ['Something from Nothing', 'preserveChancePct', 2]]),
  destruction: I([['Breaking', 'critChancePct', 1], ['Ruin', 'attackPct', 1.5], ['Unravelling', 'accuracyPct', 2], ['Clearing', 'attackSpeedPct', 1.5], ['What Remains', 'maxHpPct', 2]]),
  karma: I([['Thread', 'luckFlat', 2], ['Debt', 'lootChancePct', 3], ['Return', 'heartDemonResist', 3], ['Binding', 'opportunityChancePct', 3], ['The Wheel', 'insightPct', 2]]),
  fate: I([['The Spindle', 'lootChancePct', 3], ['Knots', 'luckFlat', 2], ['Crossroads', 'opportunityChancePct', 3], ['Omen', 'tribulationResistPct', 4], ['The Cut Thread', 'critChancePct', 1]]),
  fortune: I([['Windfall', 'opportunityChancePct', 3], ['Ripeness', 'lootChancePct', 3], ['Favour', 'luckFlat', 2], ['Abundance', 'gatherYieldPct', 3], ['Readiness', 'breakthroughChance', 1]]),
  balance: I([['The Scale', 'stabilityPct', 3], ['Counterweight', 'qiShieldPct', 3], ['Centre', 'heartDemonResist', 3], ['Return', 'hpRegenPct', 1], ['Equanimity', 'turbulenceDecayPct', 4]]),
  order: I([['Measure', 'accuracyPct', 2], ['Rank', 'stabilityPct', 3], ['Law', 'heartDemonResist', 3], ['Sequence', 'skillSpeedPct', 2], ['Harmony', 'cultivationPct', 2]]),
  chaos: I([['Churn', 'attackSpeedPct', 1.5], ['Formlessness', 'evasionPct', 2], ['Upheaval', 'critChancePct', 1], ['Possibility', 'luckFlat', 2], ['Before the Places', 'maxQiPct', 3]]),
  truth: I([['Seeing', 'insightPct', 2], ['Plainness', 'accuracyPct', 2], ['Proof', 'stabilityPct', 3], ['Unveiling', 'soulDefensePct', 3], ['What Is So', 'heartDemonResist', 3]]),
  illusion: I([['Mirage', 'evasionPct', 2], ['Mask', 'soulDefensePct', 3], ['Belief', 'critChancePct', 1], ['Reflection', 'accuracyPct', 2], ['The Dream Shared', 'lootChancePct', 3]]),
  dream: I([['Sleep', 'hpRegenPct', 1], ['Wandering', 'insightPct', 2], ['Waking', 'heartDemonResist', 3], ['Nightmare', 'soulDefensePct', 3], ['The Other Life', 'cultivationPct', 2]]),
  wisdom: I([['Learning', 'pathXpPct', 4], ['Discernment', 'insightPct', 2], ['Counsel', 'skillXpPct', 2], ['Restraint', 'stabilityPct', 3], ['Understanding', 'breakthroughChance', 1]]),
  emotion: I([['Joy', 'turbulenceDecayPct', 4], ['Grief', 'soulDefensePct', 3], ['Anger', 'attackPct', 1.5], ['Longing', 'insightPct', 2], ['The Heart Moved', 'heartDemonResist', 3]]),
  desire: I([['Wanting', 'lootChancePct', 3], ['Hunger', 'lifestealPct', 0.5], ['Ambition', 'cultivationPct', 2], ['Temptation', 'luckFlat', 2], ['Fulfilment', 'opportunityChancePct', 3]]),
  freedom: I([['The Road', 'evasionPct', 2], ['Unbinding', 'turbulenceDecayPct', 4], ['Wings', 'attackSpeedPct', 1.5], ['Choice', 'opportunityChancePct', 3], ['No Master', 'heartDemonResist', 3]]),
  oblivion: I([['Forgetting', 'soulDefensePct', 3], ['Fading', 'evasionPct', 2], ['Quiet', 'heartDemonResist', 3], ['Erasure', 'critChancePct', 1], ['Nothing Left to Hurt', 'qiShieldPct', 3]]),
  eternity: I([['Enduring', 'lifespanFlat', 25], ['Changelessness', 'stabilityPct', 3], ['The Long Now', 'cultivationPct', 2], ['Memory', 'insightPct', 2], ['What Does Not End', 'maxHpPct', 2]]),
  samsara: I([['The Wheel', 'cultivationPct', 2], ['Return', 'insightPct', 2], ['Forgetting', 'heartDemonResist', 3], ['Rebirth', 'hpRegenPct', 1], ['Liberation', 'breakthroughChance', 1]]),

  // ── Cosmological ──────────────────────────────────────────────────
  heaven: I([['Will', 'tribulationResistPct', 4], ['Law', 'stabilityPct', 3], ['Mandate', 'cultivationPct', 2], ['Canopy', 'qiShieldPct', 3], ['Judgement', 'attackPct', 1.5]]),
  primordial: I([['The Egg', 'maxQiPct', 3], ['Undivided', 'qiRegenPct', 3], ['First Breath', 'cultivationPct', 2], ['Seething', 'attackPct', 1.5], ['Before Names', 'insightPct', 2]]),
  origin: I([['Source', 'cultivationPct', 2], ['Seed', 'stabilityPct', 3], ['Spring', 'qiRegenPct', 3], ['First Step', 'breakthroughChance', 1], ['Where Roads Begin', 'pathXpPct', 4]]),
  time: I([['The Moment', 'attackSpeedPct', 1.5], ['Flow', 'cultivationPct', 2], ['Age', 'lifespanFlat', 25], ['Return', 'hpRegenPct', 1], ['The River Seen', 'insightPct', 2]]),
  space: I([['Distance', 'evasionPct', 2], ['Fold', 'attackSpeedPct', 1.5], ['Boundary', 'qiShieldPct', 3], ['Doorway', 'opportunityChancePct', 3], ['Everywhere', 'accuracyPct', 2]]),
  spacetime: I([['The Fabric', 'qiShieldPct', 3], ['Ripple', 'evasionPct', 2], ['Curve', 'attackSpeedPct', 1.5], ['Instant', 'critChancePct', 1], ['One Thing', 'insightPct', 2]]),
  void: I([['Emptiness', 'qiShieldPct', 3], ['Absence', 'soulDefensePct', 3], ['Hollow', 'evasionPct', 2], ['Silence', 'heartDemonResist', 3], ['Not Nothing', 'maxQiPct', 3]]),
  infinity: I([['More', 'maxQiPct', 3], ['Unending', 'maxHpPct', 2], ['Recursion', 'insightPct', 2], ['Boundlessness', 'cultivationPct', 2], ['No Last Number', 'attackPct', 1.5]]),
  yin: I([['Shade', 'soulDefensePct', 3], ['Receiving', 'qiRegenPct', 3], ['Cold', 'qiShieldPct', 3], ['Moonwater', 'hpRegenPct', 1], ['The Still Root', 'stabilityPct', 3]]),
  yang: I([['Light', 'attackPct', 1.5], ['Moving', 'attackSpeedPct', 1.5], ['Heat', 'hpRegenPct', 1], ['Rising', 'cultivationPct', 2], ['The Bright Root', 'maxHpPct', 2]]),
  taiji: I([['Two', 'stabilityPct', 3], ['Turning', 'turbulenceDecayPct', 4], ['Centre', 'cultivationPct', 2], ['Each in the Other', 'qiShieldPct', 3], ['The Ultimate', 'insightPct', 2]]),
  sun: I([['Dawn', 'cultivationPct', 2], ['Noon', 'attackPct', 1.5], ['Corona', 'maxHpPct', 2], ['Warmth', 'hpRegenPct', 1], ['The First Fire', 'critChancePct', 1]]),
  moon: I([['Crescent', 'critChancePct', 1], ['Tide', 'qiRegenPct', 3], ['Borrowed Light', 'evasionPct', 2], ['Phases', 'stabilityPct', 3], ['The Full Moon', 'soulDefensePct', 3]]),
  star: I([['Lamp', 'insightPct', 2], ['Distance', 'accuracyPct', 2], ['Twinkling', 'luckFlat', 2], ['Falling Star', 'critChancePct', 1], ['Ten Thousand Worlds', 'opportunityChancePct', 3]]),
  constellation: I([['Pattern', 'lootChancePct', 3], ['Mansion', 'luckFlat', 2], ['Reading', 'insightPct', 2], ['The Pole', 'stabilityPct', 3], ['Meaning', 'opportunityChancePct', 3]]),
  gravity: I([['Pull', 'physiquePct', 3], ['Weight', 'qiShieldPct', 3], ['Orbit', 'evasionPct', 2], ['Collapse', 'attackPct', 1.5], ['What Holds All', 'maxHpPct', 2]]),
  celestialCycle: I([['Season', 'cultivationPct', 2], ['Age', 'lifespanFlat', 25], ['Return', 'hpRegenPct', 1], ['Wheel of Heaven', 'stabilityPct', 3], ['The Great Year', 'insightPct', 2]]),
  world: I([['Land', 'maxHpPct', 2], ['Harvest', 'gatherYieldPct', 3], ['Peoples', 'opportunityChancePct', 3], ['Borders', 'qiShieldPct', 3], ['Whole in the Mind', 'insightPct', 2]]),
  astral: I([['The Spirit Road', 'insightPct', 2], ['Projection', 'soulDefensePct', 3], ['Starlight', 'soulPacePct', 3], ['Between Worlds', 'evasionPct', 2], ['The Far Shore', 'cultivationPct', 2]]),
  tribulation: I([['The Bolt', 'tribulationResistPct', 4], ['Endurance', 'maxHpPct', 2], ['Scouring', 'attackPct', 1.5], ['Rebirth in Fire', 'hpRegenPct', 1], ['Judgement Understood', 'breakthroughChance', 1]]),

  // ── Specialized ───────────────────────────────────────────────────
  sword: I([['The Edge', 'attackPct', 1.5], ['The Point', 'critChancePct', 1], ['The Draw', 'attackSpeedPct', 1.5], ['Sword Intent', 'swordIntentGainPct', 10], ['One Cut', 'accuracyPct', 2]]),
  saber: I([['Weight', 'critChancePct', 1], ['The Sweep', 'attackPct', 1.5], ['Momentum', 'attackSpeedPct', 1.5], ['The Back of the Blade', 'qiShieldPct', 3], ['Ferocity', 'lifestealPct', 0.5]]),
  spear: I([['The Line', 'accuracyPct', 2], ['Reach', 'evasionPct', 2], ['Thrust', 'attackPct', 1.5], ['The Point', 'critChancePct', 1], ['Unbroken Advance', 'attackSpeedPct', 1.5]]),
  bow: I([['The Draw', 'attackSpeedPct', 1.5], ['The Hold', 'accuracyPct', 2], ['The Release', 'critChancePct', 1], ['Distance', 'evasionPct', 2], ['The Only Moment', 'attackPct', 1.5]]),
  staff: I([['Reach', 'qiShieldPct', 3], ['The Stand', 'maxHpPct', 2], ['Sweep', 'attackPct', 1.5], ['Balance', 'stabilityPct', 3], ['The Long Road', 'evasionPct', 2]]),
  whip: I([['The Crack', 'critChancePct', 1], ['Lash', 'attackSpeedPct', 1.5], ['The Coil', 'evasionPct', 2], ['Reach', 'accuracyPct', 2], ['No Line to Block', 'attackPct', 1.5]]),
  fan: I([['Opened', 'qiShieldPct', 3], ['Closed', 'critChancePct', 1], ['Waved', 'evasionPct', 2], ['The Breeze', 'maxQiPct', 3], ['The Folded Wind', 'attackSpeedPct', 1.5]]),
  fist: I([['The Hand', 'attackPct', 1.5], ['Rooting', 'physiquePct', 3], ['The Strike', 'critChancePct', 1], ['Hardening', 'maxHpPct', 2], ['Nothing Between', 'attackSpeedPct', 1.5]]),
  palm: I([['The Open Hand', 'soulDefensePct', 3], ['Inward Force', 'attackPct', 1.5], ['Push', 'evasionPct', 2], ['Seal', 'qiShieldPct', 3], ['The Palm That Heals', 'hpRegenPct', 1]]),
  shield: I([['Standing', 'qiShieldPct', 3], ['Bracing', 'maxHpPct', 2], ['Turning', 'evasionPct', 2], ['Wall', 'physiquePct', 3], ['For Others', 'heartDemonResist', 3]]),
  alchemy: I([['Fire Control', 'craftQualityFlat', 1], ['Herb Lore', 'gatherYieldPct', 3], ['Refining', 'preserveChancePct', 2], ['Pill Heart', 'toxicityThreshold', 4], ['The True Pill', 'skillXpPct', 2]]),
  forging: I([['The Fire', 'preserveChancePct', 2], ['The Hammer', 'skillSpeedPct', 2], ['Quenching', 'craftQualityFlat', 1], ['The Fold', 'qiShieldPct', 3], ['The Finished Blade', 'skillXpPct', 2]]),
  formation: I([['The Pattern', 'stabilityPct', 3], ['Anchor', 'qiShieldPct', 3], ['Flow', 'qiRegenPct', 3], ['The Array Eye', 'accuracyPct', 2], ['The World Arranged', 'cultivationPct', 2]]),
  talisman: I([['The Brush', 'craftQualityFlat', 1], ['Ink', 'preserveChancePct', 2], ['The Stroke', 'skillSpeedPct', 2], ['Sealing', 'qiShieldPct', 3], ['A Storm Held', 'critChancePct', 1]]),
  medicine: I([['Diagnosis', 'hpRegenPct', 1], ['Herb Lore', 'gatherYieldPct', 3], ['Dosage', 'toxicityThreshold', 4], ['Recovery', 'maxHpPct', 2], ['The Healer’s Hands', 'toxicityDecayPct', 5]]),
  poison: I([['Venom', 'toxicityThreshold', 4], ['The Dose', 'critChancePct', 1], ['Wasting', 'attackPct', 1.5], ['Immunity', 'toxicityDecayPct', 5], ['How Little', 'accuracyPct', 2]]),
  beastTaming: I([['Trust', 'skillXpPct', 2], ['The Bond', 'maxHpPct', 2], ['Feeding', 'skillSpeedPct', 2], ['The Wild Mind', 'evasionPct', 2], ['One Will', 'attackPct', 1.5]]),
  puppet: I([['Strings', 'skillSpeedPct', 2], ['The Frame', 'qiShieldPct', 3], ['Borrowed Will', 'skillXpPct', 2], ['Joints', 'attackSpeedPct', 1.5], ['The Living Puppet', 'craftQualityFlat', 1]]),
  gu: I([['Feeding', 'skillXpPct', 2], ['Hatching', 'skillSpeedPct', 2], ['The Swarm', 'attackSpeedPct', 1.5], ['Venom Kept', 'toxicityThreshold', 4], ['Lives Within', 'hpRegenPct', 1]]),
  soul: I([['The Gaze', 'soulDefensePct', 3], ['Sense', 'accuracyPct', 2], ['The Lamp', 'soulPacePct', 3], ['Projection', 'evasionPct', 2], ['What Looks Out', 'heartDemonResist', 3]]),
  blood: I([['The Pulse', 'bloodQiGainPct', 5], ['Heat', 'attackPct', 1.5], ['The River', 'hpRegenPct', 1], ['Thickening', 'maxHpPct', 2], ['Bloodline', 'lifestealPct', 0.5]]),
  strength: I([['Sinew', 'maxHpPct', 2], ['Bone', 'physiquePct', 3], ['Breath', 'temperingPct', 4], ['Endurance', 'hpRegenPct', 1], ['The Vessel', 'attackPct', 1.5]]),
  music: I([['The Note', 'stabilityPct', 3], ['Rhythm', 'attackSpeedPct', 1.5], ['Harmony', 'turbulenceDecayPct', 4], ['Silence', 'heartDemonResist', 3], ['The Song That Moves Qi', 'qiRegenPct', 3]]),
  painting: I([['The Line', 'insightPct', 2], ['Ink Wash', 'craftQualityFlat', 1], ['Empty Space', 'stabilityPct', 3], ['Likeness', 'accuracyPct', 2], ['The Mountain Moves', 'skillXpPct', 2]]),
  calligraphy: I([['The Stroke', 'craftQualityFlat', 1], ['Structure', 'stabilityPct', 3], ['Spirit Resonance', 'insightPct', 2], ['The Seal', 'qiShieldPct', 3], ['A Word That Means It', 'critChancePct', 1]]),
  cooking: I([['Fire', 'skillSpeedPct', 2], ['Seasoning', 'craftQualityFlat', 1], ['Timing', 'preserveChancePct', 2], ['Nourishment', 'hpRegenPct', 1], ['The Feast', 'maxHpPct', 2]]),
};
