import type { DaoId } from './daos';
import type { ItemQty, Modifier, PathId } from './types';
import { FOLLOW_UP_LINKS, FOLLOW_UPS, LATE_OPPORTUNITIES } from './lateOpportunities';
import { ECHO_OPPORTUNITIES } from './lifeEchoes';
import { HERMITS } from './roads';
import { WANDERERS } from './wanderers';

// Opportunities (机缘): fortuitous encounters with choices. See docs/SPEC.md (M1.5) §2.
// Spirit stone amounts scale ×4 and insight ×3 per realm; everything else is literal.

export type OpportunitySource = 'meditate' | 'explore' | 'combat';

export type Check =
  | { kind: 'luck'; difficulty: number }
  | { kind: 'daoHeart'; min: number }
  | { kind: 'daoLevel'; min: number }
  | { kind: 'path'; path: PathId }
  /** A simulated duel against this opportunity's rival. */
  | { kind: 'duel' };

export interface Outcome {
  text: string;
  items?: ItemQty[];
  /** One entry is drawn by weight. */
  lootTable?: { itemId: string; qty: number; weight: number }[];
  stones?: number;
  /**
   * Which Dao it feeds. 'highest' is your best Dao still below Unity, for what comes from your own
   * heart; 'fated' is a Dao fortune picks, leaning to the ones you know least, for what belongs to
   * none in particular. An outcome with both insight and an epiphany gives them to the same Dao.
   */
  insight?: { dao: DaoId | 'highest' | 'fated'; amount: number };
  epiphany?: DaoId | 'highest' | 'fated';
  purity?: number;
  stability?: number;
  daoHeart?: number;
  turbulence?: number;
  /** Fraction of max vitality lost (positive number = damage). */
  damagePct?: number;
  deviation?: boolean;
  karma?: number;
  /** Change in relationship with this opportunity's rival. */
  rivalRelation?: number;
  /** Sets the rival's cultivation back by this fraction of their pace. */
  rivalSetback?: number;
  /** Dao companions (docs/SPEC.md ("Dao Companions") §5). */
  meetCompanion?: boolean;
  companionAffinity?: number;
  bond?: number;
  /** Your Dao companion breaks through to their next stage, and keeps it (systems/companions.ts, liftPartner). */
  partnerBreakthrough?: boolean;
  /** Lowers affinity with every candidate except your partner. */
  distanceOthers?: number;
  dissolveBond?: boolean;
  buff?: { id: string; name: string; kind: 'pill' | 'injury'; modifiers: Modifier[]; durationSec: number };
  /**
   * A Heaven and Earth Treasure (docs/SPEC.md (M9) §1). 'random' draws one suited to your realm.
   * It arrives wild: finding it is not the same as holding it.
   */
  treasure?: string | 'random';
  /** An encounter that comes back this many real hours later (data/lateOpportunities.ts). */
  followUp?: { id: string; hours: number };
  /** A lead on a treasure, to be followed by exploring (systems/treasureLeads.ts). */
  treasureLead?: boolean;
  /**
   * What an echo of a past life gives (roadmap stage 46, systems/lifeEchoes.ts): the old weapon, a
   * disciple's descendant at your door, or the hands' memory of an art.
   */
  echo?: 'heirloom' | 'line' | 'art';
  /** A wandering master's art (data/roads.ts): the next art your path would teach you, now. */
  hermit?: 'art';
}

export interface Choice {
  id: string;
  label: string;
  cost?: { stones?: number; items?: ItemQty[]; hpPct?: number };
  check?: Check;
  success: Outcome;
  failure?: Outcome;
}

export interface OpportunityDef {
  id: string;
  title: string;
  icon: string;
  sources: OpportunitySource[];
  minRealm: number;
  weight: number;
  /** Met only by a cultivator of this martial path: an encounter written for one weapon. */
  path?: PathId;
  /** Involves a rival (text may use {rival}); optional relationship bounds for who can appear. */
  rival?: { minRelation?: number; maxRelation?: number };
  /** Involves a Dao companion candidate (text may use {companion}, {companionTitle}, {companionMeet}). */
  companion?: { stage: 'unmet' | 'courting' | 'partner'; minAffinity?: number; jealousy?: boolean; betrayal?: boolean; breakthrough?: boolean; unattached?: boolean };
  text: string;
  choices: Choice[];
  /** Only ever arrives as a follow-up to an earlier choice, never at random. */
  followUpOnly?: boolean;
  /** Comes only from what a past life carried (data/carry.ts): never drawn, and listed once met. */
  carried?: boolean;
  /** Meets something a past life left in the world (systems/lifeEchoes.ts); only while one of this kind waits. */
  echo?: 'heirloom' | 'line' | 'art';
  /** Met only on foot, out in the wilds of the walk (data/wanderers.ts). */
  wanderer?: boolean;
}

const LEAVE: Choice = { id: 'leave', label: 'Walk away', success: { text: 'Some fortunes are not meant for you. You walk on.' } };

export const OPPORTUNITIES: OpportunityDef[] = [
  // ── Heaven and Earth Treasures (docs/SPEC.md (M9) §1) ──────────────
  {
    id: 'earthFireVent', title: 'Earth Fire Vent', icon: '🌋', sources: ['explore'], minRealm: 2, weight: 4,
    text: 'The rock underfoot is too warm. Below, through a crack no wider than a hand, something burns with a colour fire should not have.',
    choices: [
      {
        id: 'reach', label: 'Widen the crack and reach in', cost: { hpPct: 0.25 }, check: { kind: 'luck', difficulty: 0.5 },
        success: { text: 'Your sleeve goes up at once, but your fingers close on something that fights back.', treasure: 'random' },
        failure: { text: 'The vent answers with a column of flame. You are thrown clear, skin blistered.', damagePct: 0.35, buff: { id: 'ventBurns', name: 'Deep Burns', kind: 'injury', modifiers: [{ key: 'maxHpPct', value: -15 }], durationSec: 1800 } },
      },
      {
        id: 'study', label: 'Sit and study the flow before touching anything', check: { kind: 'daoLevel', min: 3 },
        success: { text: 'You watch it breathe for an hour, learn where it thins, and take it at the pause.', treasure: 'random', insight: { dao: 'fire', amount: 40 } },
        failure: { text: 'You watch until the vent seals itself, and learn only that you were too slow.', insight: { dao: 'fire', amount: 15 } },
      },
      LEAVE,
    ],
  },
  {
    id: 'treasureContest', title: 'Three Cultivators, One Prize', icon: '⚔️', sources: ['explore', 'combat'], minRealm: 3, weight: 3,
    text: 'Three cultivators stand around something none of them dares pick up. Two are already wounded. They notice you at the same moment.',
    choices: [
      {
        id: 'fight', label: 'Take it from all three', cost: { hpPct: 0.2 }, check: { kind: 'duel' },
        success: { text: 'They break. Whatever it is, it is yours, and it does not seem pleased about the change of owner.', treasure: 'random', karma: -6 },
        failure: { text: 'Three against one was always the wrong arithmetic. You are driven off with nothing.', damagePct: 0.45 },
      },
      {
        id: 'wait', label: 'Withdraw and wait for them to finish each other', check: { kind: 'luck', difficulty: 0.45 },
        success: { text: 'You return at dusk. Two are dead, one has fled, and the prize is still lying where it fell.', treasure: 'random', karma: -2 },
        failure: { text: 'You return at dusk to trampled ground and no prize at all.', stones: 40 },
      },
      LEAVE,
    ],
  },
  {
    id: 'frozenLakeHeart', title: 'The Heart of the Frozen Lake', icon: '🧊', sources: ['explore'], minRealm: 2, weight: 4,
    text: 'The lake has been frozen since before the sect below it was founded. Something at its centre is colder than the ice.',
    choices: [
      {
        id: 'cut', label: 'Cut down through the ice', cost: { hpPct: 0.15 }, check: { kind: 'luck', difficulty: 0.45 },
        success: { text: 'Forty feet down the ice turns clear as glass, and what is inside it turns to look at you.', treasure: 'random' },
        failure: { text: 'The ice closes over your shaft faster than you can dig. Your hands are numb for days.', damagePct: 0.2, turbulence: 10 },
      },
      { id: 'leave', label: 'Some things are frozen for a reason', success: { text: 'You walk the long way around the lake.', daoHeart: 2 } },
    ],
  },
  {
    id: 'ruinedCaveAbode', title: 'Ruined Cave Abode', icon: '🏚️', sources: ['explore', 'combat'], minRealm: 0, weight: 10,
    text: 'Behind a waterfall lies the collapsed cave abode of a long-dead cultivator. A faded formation still flickers across the inner door.',
    choices: [
      {
        id: 'search', label: 'Search the outer chambers carefully', check: { kind: 'luck', difficulty: 0.35 },
        success: { text: 'Beneath a fallen shelf you find a sealed jade box.', stones: 30, lootTable: [{ itemId: 'manual_azure_wood', qty: 1, weight: 2 }, { itemId: 'manual_golden_edge', qty: 1, weight: 2 }, { itemId: 'tech_bronze_skin', qty: 1, weight: 2 }, { itemId: 'forging_iron_bone', qty: 1, weight: 1 }, { itemId: 'dao_enlightenment_tea', qty: 2, weight: 3 }] },
        failure: { text: 'Only dust and bones.', stones: 5 },
      },
      {
        id: 'break', label: 'Break the formation and enter the sanctum', cost: { hpPct: 0.2 }, check: { kind: 'luck', difficulty: 0.55 },
        success: { text: 'The formation shatters. The old master’s true treasures lie before you.', stones: 120, lootTable: [{ itemId: 'forging_jade_meridian', qty: 1, weight: 2 }, { itemId: 'forging_iron_bone', qty: 1, weight: 2 }, { itemId: 'stele_rubbing', qty: 1, weight: 2 }, { itemId: 'meridian_breaking_pill', qty: 1, weight: 3 }, { itemId: 'heavens_fortune_pendant', qty: 1, weight: 1 }] },
        failure: { text: 'The formation lashes back and throws you from the cave.', damagePct: 0.3, buff: { id: 'formationBacklash', name: 'Formation Backlash', kind: 'injury', modifiers: [{ key: 'cultivationPct', value: -30 }], durationSec: 1200 } },
      },
      LEAVE,
    ],
  },
  {
    id: 'dyingSenior', title: 'The Dying Senior', icon: '🧓', sources: ['explore', 'combat'], minRealm: 1, weight: 6,
    text: '“Child… my enemies are close.” A gravely wounded elder leans against a pine. “Take my legacy, and my vengeance.”',
    choices: [
      {
        id: 'accept', label: 'Accept the inheritance', check: { kind: 'daoHeart', min: 45 },
        success: { text: 'He presses his forehead to yours. A lifetime of tempering floods your mind before his breath stills.', insight: { dao: 'strength', amount: 60 }, lootTable: [{ itemId: 'forging_iron_bone', qty: 1, weight: 3 }, { itemId: 'forging_sword_marrow', qty: 1, weight: 2 }, { itemId: 'forging_thunder_body', qty: 1, weight: 1 }] },
        failure: { text: 'Your will wavers; his enemies arrive before he finishes. You flee, wounded, with only a fragment.', damagePct: 0.4, items: [{ itemId: 'stele_rubbing', qty: 1 }] },
      },
      {
        id: 'heal', label: 'Give him two Minor Healing Pills', cost: { items: [{ itemId: 'minor_healing_pill', qty: 2 }] },
        success: { text: 'He recovers enough to escape, and leaves you a pointer on the Dao and a purse.', stones: 50, daoHeart: 3, karma: 5, insight: { dao: 'fated', amount: 120 } },
      },
      { id: 'leave', label: 'Walk away', success: { text: 'You leave him to his fate. Something in your heart hardens.', daoHeart: -2, karma: -3 } },
    ],
  },
  {
    id: 'spiritSpring', title: 'Hidden Spirit Spring', icon: '⛲', sources: ['meditate', 'explore'], minRealm: 0, weight: 10,
    text: 'Your spiritual sense brushes against a hidden spring, its water thick with qi.',
    choices: [
      { id: 'bathe', label: 'Bathe and circulate within it', success: { text: 'The spring washes impurities from your meridians.', purity: 8, stability: 20 } },
      { id: 'bottle', label: 'Bottle the spring water', success: { text: 'You fill every flask you carry.', items: [{ itemId: 'spirit_spring_water', qty: 3 }] } },
    ],
  },
  {
    id: 'guardedHerb', title: 'Beast-Guarded Herb', icon: '🌿', sources: ['explore', 'combat'], minRealm: 0, weight: 8,
    text: 'A spirit herb ripens on a cliff ledge. Something large breathes in the cave beside it.',
    choices: [
      {
        id: 'fight', label: 'Challenge the guardian', cost: { hpPct: 0.25 }, check: { kind: 'luck', difficulty: 0.4 },
        success: { text: 'The beast falls. The herb, and its core, are yours.', items: [{ itemId: 'hundred_year_ginseng', qty: 2 }], lootTable: [{ itemId: 'beast_core_1', qty: 2, weight: 2 }, { itemId: 'beast_core_2', qty: 1, weight: 1 }] },
        failure: { text: 'It is far stronger than it looked. You barely escape.', damagePct: 0.35 },
      },
      {
        id: 'sneak', label: 'Wait for it to sleep, then sneak in', check: { kind: 'luck', difficulty: 0.6 },
        success: { text: 'You slip away with the herb before it stirs.', items: [{ itemId: 'hundred_year_ginseng', qty: 1 }] },
        failure: { text: 'A pebble falls. Claws follow.', damagePct: 0.5 },
      },
      LEAVE,
    ],
  },
  {
    id: 'lightningTree', title: 'Lightning-Struck Tree', icon: '🌩️', sources: ['explore', 'meditate'], minRealm: 1, weight: 6,
    text: 'A thunderstorm splits an ancient tree before your eyes. The air still hums with heaven’s wrath.',
    choices: [
      {
        id: 'study', label: 'Sit beneath it and feel the lightning’s path', check: { kind: 'luck', difficulty: 0.7 },
        success: { text: 'For one heartbeat you see the shape of heaven’s punishment. Epiphany!', insight: { dao: 'lightning', amount: 150 }, epiphany: 'lightning' },
        failure: { text: 'The traces fade before you grasp them, but something remains.', insight: { dao: 'lightning', amount: 150 } },
      },
      { id: 'harvest', label: 'Harvest the scorched wood', success: { text: 'The bark still crackles in your hands.', items: [{ itemId: 'thunderwood_bark', qty: 4 }] } },
    ],
  },
  {
    id: 'wanderingAlchemist', title: 'The Wandering Alchemist', icon: '🧪', sources: ['explore'], minRealm: 0, weight: 7,
    text: 'A hunched alchemist with a furnace strapped to his back offers his wares “for the fated only.”',
    choices: [
      { id: 'tea', label: 'Buy Dao Enlightenment Tea', cost: { stones: 320 }, success: { text: '“Drink it when the Dao resists you.”', items: [{ itemId: 'dao_enlightenment_tea', qty: 2 }] } },
      { id: 'pill', label: 'Buy a Meridian Breaking Pill', cost: { stones: 600 }, success: { text: '“A gate is only a wall to those who knock politely.”', items: [{ itemId: 'meridian_breaking_pill', qty: 1 }] } },
      { id: 'leave', label: 'Decline politely', success: { text: 'He shrugs and vanishes around the bend.' } },
    ],
  },
  {
    id: 'heartIllusion', title: 'Illusion of the Heart', icon: '🎭', sources: ['meditate'], minRealm: 1, weight: 6,
    text: 'Mid-cycle, the world dissolves. You stand before everyone you have ever failed, and they speak with your voice.',
    choices: [
      {
        id: 'face', label: 'Face the illusion', check: { kind: 'daoHeart', min: 55 },
        success: { text: 'You answer each of them. The illusion shatters and your heart is clearer than before.', daoHeart: 5, insight: { dao: 'highest', amount: 100 } },
        failure: { text: 'Their words find the cracks in you. Your qi runs wild.', deviation: true, daoHeart: -3 },
      },
      { id: 'wake', label: 'Force yourself awake', success: { text: 'You tear free, gasping. Your circulation is in chaos.', turbulence: 35 } },
    ],
  },
  {
    id: 'swordTomb', title: 'Valley of Buried Swords', icon: '⚔️', sources: ['combat', 'explore'], minRealm: 1, weight: 4,
    text: 'A valley of rusted swords driven into the earth, the graves of a fallen sword sect. One blade still hums.',
    choices: [
      {
        id: 'draw', label: 'Draw the humming sword', check: { kind: 'luck', difficulty: 0.5 },
        success: { text: 'The blade crumbles to rust, but its intent remains, and it chooses you.', insight: { dao: 'sword', amount: 150 }, lootTable: [{ itemId: 'forging_sword_marrow', qty: 1, weight: 2 }, { itemId: 'dao_seed_sword', qty: 1, weight: 3 }] },
        failure: { text: 'The sword intent judges you unworthy and lashes out.', damagePct: 0.3 },
      },
      { id: 'bow', label: 'Bow to the fallen swordsmen', success: { text: 'In the silence you feel a faint echo of their Dao.', insight: { dao: 'sword', amount: 80 }, daoHeart: 1 } },
    ],
  },
  {
    id: 'beastBloodPool', title: 'Beast King’s Blood Pool', icon: '🩸', sources: ['combat'], minRealm: 2, weight: 4,
    text: 'In a slain beast king’s lair, a pool of its blood has congealed into warm crimson jade.',
    choices: [
      {
        id: 'bathe', label: 'Bathe in the blood', cost: { hpPct: 0.3 }, check: { kind: 'luck', difficulty: 0.45 },
        success: { text: 'The beast’s bloodline burns into yours, and carved into the pool’s floor is the method that made it.', items: [{ itemId: 'blood_essence', qty: 5 }], lootTable: [{ itemId: 'forging_golden_blood', qty: 1, weight: 2 }, { itemId: 'forging_iron_bone', qty: 1, weight: 2 }, { itemId: 'dao_seed_strength', qty: 1, weight: 2 }] },
        failure: { text: 'The beast’s rage floods your mind.', damagePct: 0.2, buff: { id: 'bloodFrenzy', name: 'Blood Frenzy', kind: 'injury', modifiers: [{ key: 'cultivationPct', value: -20 }, { key: 'attackPct', value: 15 }], durationSec: 1800 } },
      },
      { id: 'collect', label: 'Carefully collect the blood', success: { text: 'Enough blood essence for a dozen pills.', items: [{ itemId: 'blood_essence', qty: 6 }] } },
    ],
  },
  {
    id: 'fallingStars', title: 'Night of Falling Stars', icon: '🌠', sources: ['meditate', 'explore'], minRealm: 0, weight: 5,
    text: 'The night sky breaks open in a rain of falling stars.',
    choices: [
      {
        id: 'contemplate', label: 'Contemplate the stars’ paths', check: { kind: 'luck', difficulty: 0.75 },
        success: { text: 'The stars trace the shape of your Dao. Epiphany!', insight: { dao: 'fated', amount: 120 }, epiphany: 'fated' },
        failure: { text: 'Beautiful, and a little instructive.', insight: { dao: 'fated', amount: 120 } },
      },
      { id: 'collect', label: 'Chase down the fallen star iron', success: { text: 'Still warm, heavy with starlight.', items: [{ itemId: 'black_iron', qty: 3 }] } },
    ],
  },
  {
    id: 'meridianMap', title: 'Map of the Heavenly Gates', icon: '🗺️', sources: ['explore'], minRealm: 1, weight: 4,
    text: 'Inside a rotted scroll case: a map of the body’s Heavenly Gates, annotated in a genius’s hand.',
    choices: [
      {
        id: 'study', label: 'Study the annotations', check: { kind: 'luck', difficulty: 0.5 },
        success: { text: 'The genius’s insights become yours for a while, and a pill is tucked in the case.', items: [{ itemId: 'meridian_breaking_pill', qty: 1 }], buff: { id: 'gateInsight', name: 'Gate Insight', kind: 'pill', modifiers: [{ key: 'acupointChancePct', value: 10 }], durationSec: 3600 } },
        failure: { text: 'Most of it is beyond you, but not all.', buff: { id: 'gateInsight', name: 'Gate Insight', kind: 'pill', modifiers: [{ key: 'acupointChancePct', value: 5 }], durationSec: 1800 } },
      },
      { id: 'sell', label: 'Sell it to a collector', success: { text: 'The collector pays handsomely.', stones: 150 } },
    ],
  },
  {
    id: 'ancientStele', title: 'The Ancient Dao Stele', icon: '🪨', sources: ['explore', 'meditate'], minRealm: 1, weight: 5,
    text: 'A moss-covered stele carved with a single character that seems to shift as you look at it.',
    choices: [
      {
        id: 'comprehend', label: 'Comprehend the character', check: { kind: 'daoLevel', min: 1 },
        success: { text: 'The character opens like a door. You take a rubbing of what lies behind it.', insight: { dao: 'fated', amount: 150 }, items: [{ itemId: 'stele_rubbing', qty: 1 }] },
        failure: { text: 'It is too deep for you yet, though you glimpse its edge.', insight: { dao: 'fated', amount: 60 } },
      },
      {
        id: 'rub', label: 'Take a rubbing to study later', check: { kind: 'luck', difficulty: 0.4 },
        success: { text: 'A clean rubbing.', items: [{ itemId: 'stele_rubbing', qty: 1 }] },
        failure: { text: 'The ink smears, the character refuses to be copied.' },
      },
    ],
  },
  {
    id: 'jadeMarrowVein', title: 'Jade Marrow Hollow', icon: '🟢', sources: ['explore'], minRealm: 1, weight: 5,
    text: 'Your pick breaks into a hollow lined with milk-white jade marrow.',
    choices: [
      {
        id: 'absorb', label: 'Absorb its essence', check: { kind: 'luck', difficulty: 0.5 },
        success: { text: 'The essence settles into your meridians, and a jade slip is embedded in the wall.', purity: 10, items: [{ itemId: 'spirit_jade', qty: 6 }], lootTable: [{ itemId: 'forging_jade_meridian', qty: 1, weight: 1 }, { itemId: 'spirit_spring_water', qty: 3, weight: 2 }] },
        failure: { text: 'Most of the essence escapes before you can draw it in.', purity: 4, items: [{ itemId: 'spirit_jade', qty: 3 }] },
      },
      { id: 'mine', label: 'Mine it out', success: { text: 'Heavy sacks of spirit jade.', items: [{ itemId: 'spirit_jade', qty: 8 }, { itemId: 'earth_marrow_crystal', qty: 1 }] } },
    ],
  },
  {
    id: 'thunderPool', title: 'Pool of Liquid Lightning', icon: '🌀', sources: ['combat', 'explore'], minRealm: 2, weight: 4,
    text: 'At a storm-wracked summit, lightning has pooled into liquid light.',
    choices: [
      {
        id: 'temper', label: 'Temper your body in the pool', cost: { hpPct: 0.4 }, check: { kind: 'luck', difficulty: 0.55 },
        success: { text: 'You rise from the pool with lightning in your bones.', insight: { dao: 'lightning', amount: 200 }, lootTable: [{ itemId: 'forging_thunder_body', qty: 1, weight: 2 }, { itemId: 'dao_seed_lightning', qty: 1, weight: 2 }, { itemId: 'lightning_warding_talisman', qty: 3, weight: 2 }] },
        failure: { text: 'The lightning scorches your meridians.', damagePct: 0.3, buff: { id: 'scorchedMeridians', name: 'Scorched Meridians', kind: 'injury', modifiers: [{ key: 'cultivationPct', value: -30 }], durationSec: 1800 } },
      },
      { id: 'collect', label: 'Collect crystallized lightning', success: { text: 'You chip crystals from the pool’s edge.', items: [{ itemId: 'thunder_crystal', qty: 3 }, { itemId: 'lightning_warding_talisman', qty: 1 }] } },
    ],
  },
  // ── M4: karmic encounters ────────────────────────────────
  {
    id: 'caravanBandits', title: 'Bandits and the Caravan', icon: '🐴', sources: ['explore', 'combat'], minRealm: 0, weight: 6,
    text: 'Screams on the mountain road: bandits, a rogue cultivator among them, are cutting down a merchant caravan.',
    choices: [
      {
        id: 'defend', label: 'Defend the caravan', cost: { hpPct: 0.15 }, check: { kind: 'luck', difficulty: 0.35 },
        success: { text: 'The bandits scatter. The grateful merchants press silver and medicine on you.', stones: 60, karma: 8, lootTable: [{ itemId: 'qi_gathering_pill', qty: 3, weight: 3 }, { itemId: 'base_consolidation_pill', qty: 1, weight: 2 }, { itemId: 'koi_scale_amulet', qty: 1, weight: 1 }] },
        failure: { text: 'You drive them off, but the rogue cultivator’s blade finds you.', damagePct: 0.25, karma: 4 },
      },
      { id: 'rob', label: 'Take a share of the plunder', success: { text: 'The bandits welcome another blade. The silver is heavy; so is something else.', stones: 150, karma: -12, daoHeart: -2 } },
      { id: 'pass', label: 'Pass by', success: { text: 'You walk on. The screams follow you a long way.', karma: -2 } },
    ],
  },
  {
    id: 'captiveDemon', title: 'A Captured Demonic Cultivator', icon: '⛓️', sources: ['explore', 'combat'], minRealm: 1, weight: 4,
    text: 'Righteous disciples have bound a wounded Blood Moon cultivator. They leave him in your custody while they fetch their elder.',
    choices: [
      { id: 'execute', label: 'Execute him', success: { text: 'Justice, swift and cold. His soul essence lingers in the air.', karma: 3, daoHeart: 1, items: [{ itemId: 'soul_essence', qty: 2 }] } },
      { id: 'free', label: 'Cut his bonds', success: { text: 'In gratitude he whispers a demonic art before vanishing into the dark.', karma: -8, lootTable: [{ itemId: 'tech_soul_needle', qty: 1, weight: 2 }, { itemId: 'tech_mind_shatter', qty: 1, weight: 1 }, { itemId: 'blood_essence', qty: 3, weight: 2 }] } },
      { id: 'handOver', label: 'Hand him over for the bounty', success: { text: 'The elder pays the bounty and makes note of your name.', stones: 200, karma: 2 } },
    ],
  },
  {
    id: 'villagePlague', title: 'The Plague Village', icon: '🏘️', sources: ['explore'], minRealm: 1, weight: 4,
    text: 'A mountain village is dying of a qi-poisoning plague. Their elder begs any passing cultivator for medicine.',
    choices: [
      { id: 'give', label: 'Give them five Minor Healing Pills', cost: { items: [{ itemId: 'minor_healing_pill', qty: 5 }] }, success: { text: 'The village lives. Their prayers settle warmly in your heart.', karma: 12, daoHeart: 3, insight: { dao: 'wood', amount: 80 } } },
      { id: 'sell', label: 'Sell them five pills, dearly', cost: { items: [{ itemId: 'minor_healing_pill', qty: 5 }] }, success: { text: 'They pay with everything they have.', stones: 250, karma: -8 } },
      { id: 'leave', label: 'Leave them to fate', success: { text: 'Heaven sees all, the old saying goes.', karma: -3 } },
    ],
  },
  // What a life carried forward (data/carry.ts): the words are filled from the deed.
  {
    id: 'kindnessReturned', title: 'A Debt Remembered', icon: '🎐', sources: [], minRealm: 0, weight: 0, followUpOnly: true, carried: true,
    text: 'A young stranger bows low. “I come from {who}. Our elders still tell how you {deed}, in a life before this one. Let us repay it, as you choose.”',
    choices: [
      { id: 'shelter', label: 'Take their shelter', success: { text: 'You rest under their roof, tended as one of their own. Your wounds close and your qi runs easy.', buff: { id: 'kindnessShelter', name: 'Their Shelter', kind: 'pill', modifiers: [{ key: 'hpRegenPct', value: 50 }, { key: 'cultivationPct', value: 10 }], durationSec: 3600 } } },
      { id: 'merchant', label: 'Take a letter to the merchants', success: { text: 'They write you an introduction that any wandering merchant will honour, once.' } },
      { id: 'favor', label: 'Ask them to hold the favour', success: { text: 'They promise their healer will come the next time you are hurt, wherever you are.' } },
    ],
  },
  // ── M4: rival encounters ─────────────────────────────────
  {
    id: 'rivalTreasure', title: 'A Contested Treasure', icon: '⚔️', sources: ['explore', 'combat'], minRealm: 1, weight: 6, rival: {},
    text: 'You and {rival} sense the same spirit treasure at the same moment. Neither of you steps back.',
    choices: [
      {
        id: 'duel', label: 'Duel for it', check: { kind: 'duel' },
        success: { text: 'You win. {rival} leaves, humiliated.', rivalRelation: -10, lootTable: [{ itemId: 'hundred_year_ginseng', qty: 2, weight: 2 }, { itemId: 'beast_core_2', qty: 1, weight: 2 }, { itemId: 'stele_rubbing', qty: 1, weight: 1 }, { itemId: 'meridian_breaking_pill', qty: 1, weight: 1 }] },
        failure: { text: '{rival} bests you and walks away with the treasure.', damagePct: 0.25, rivalRelation: -5 },
      },
      { id: 'share', label: 'Propose to share it', success: { text: 'You split it. {rival} nods with grudging respect.', rivalRelation: 10, items: [{ itemId: 'hundred_year_ginseng', qty: 1 }] } },
      { id: 'yield', label: 'Yield', success: { text: '{rival} takes it without a word of thanks.', rivalRelation: 5, daoHeart: -1 } },
    ],
  },
  {
    id: 'rivalAmbush', title: 'Ambush on the Road', icon: '🗡️', sources: ['explore', 'combat'], minRealm: 1, weight: 5, rival: { maxRelation: -30 },
    text: '{rival} steps out of the trees, killing intent unhidden. “Our feud ends today.”',
    choices: [
      {
        id: 'fight', label: 'Fight', check: { kind: 'duel' },
        success: { text: '{rival} flees, bleeding, and drops a storage pouch.', stones: 200, rivalRelation: -10, lootTable: [{ itemId: 'meridian_breaking_pill', qty: 1, weight: 1 }, { itemId: 'stele_rubbing', qty: 1, weight: 1 }, { itemId: 'beast_core_2', qty: 2, weight: 2 }] },
        failure: { text: '{rival} leaves you broken on the road.', damagePct: 0.5, buff: { id: 'rivalWounds', name: 'Wounds of a Feud', kind: 'injury', modifiers: [{ key: 'cultivationPct', value: -25 }], durationSec: 1800 } },
      },
      {
        id: 'flee', label: 'Flee', check: { kind: 'luck', difficulty: 0.5 },
        success: { text: 'You vanish into the mist before {rival} can strike.' },
        failure: { text: 'A parting blow catches you as you run.', damagePct: 0.3 },
      },
      { id: 'reconcile', label: 'Offer spirit stones to end the feud', cost: { stones: 300 }, success: { text: 'Spirit stones and a bowed head buy a fragile peace.', rivalRelation: 25 } },
    ],
  },
  {
    id: 'rivalGift', title: 'A Gift from a Friend', icon: '🎁', sources: ['meditate', 'explore'], minRealm: 1, weight: 4, rival: { minRelation: 30 },
    text: 'A messenger talisman arrives from {rival}, wrapped around a small parcel.',
    choices: [
      { id: 'accept', label: 'Accept gratefully', success: { text: '“For the road,” the note reads.', rivalRelation: 3, lootTable: [{ itemId: 'dao_enlightenment_tea', qty: 2, weight: 2 }, { itemId: 'thunder_warding_pill', qty: 1, weight: 1 }, { itemId: 'spirit_spring_water', qty: 3, weight: 2 }, { itemId: 'meridian_breaking_pill', qty: 1, weight: 1 }] } },
      { id: 'reciprocate', label: 'Send a gift in return', cost: { stones: 150 }, success: { text: 'The bond between you deepens.', rivalRelation: 12, daoHeart: 1 } },
    ],
  },
  {
    id: 'rivalBreakthrough', title: 'A Rival’s Breakthrough', icon: '🌀', sources: ['meditate', 'explore'], minRealm: 1, weight: 4, rival: {},
    text: 'Heaven and earth qi churns over a nearby peak, {rival} is attempting a breakthrough, unguarded.',
    choices: [
      { id: 'protect', label: 'Stand guard', success: { text: 'You keep watch until it is done. {rival} will not forget this.', rivalRelation: 15, karma: 5, insight: { dao: 'fated', amount: 80 } } },
      { id: 'observe', label: 'Watch and learn', success: { text: 'Watching another’s breakthrough teaches you more than you expected.', insight: { dao: 'fated', amount: 150 } } },
      {
        id: 'sabotage', label: 'Disrupt the breakthrough', check: { kind: 'luck', difficulty: 0.4 },
        success: { text: '{rival}’s breakthrough collapses. {r:They} will know who did it.', karma: -15, rivalRelation: -40, rivalSetback: 0.1 },
        failure: { text: '{rival} catches you in the act, and punishes you for it.', karma: -10, rivalRelation: -50, damagePct: 0.3 },
      },
    ],
  },
];

// ── Dao companions (docs/SPEC.md ("Dao Companions") §5) ───────────────
OPPORTUNITIES.push(
  {
    id: 'companionMeeting', title: 'A Fateful Meeting', icon: '🌸', sources: ['meditate', 'explore', 'combat'], minRealm: 0, weight: 5, companion: { stage: 'unmet' },
    text: '{companionMeet}',
    choices: [
      { id: 'greet', label: 'Introduce yourself', success: { text: 'You exchange names with {companion}. The road feels a little less lonely.', meetCompanion: true, companionAffinity: 8 } },
      {
        id: 'help', label: 'Offer your help', check: { kind: 'luck', difficulty: 0.4 },
        success: { text: '{companion} will not forget how you stepped in.', meetCompanion: true, companionAffinity: 18, karma: 4 },
        failure: { text: 'You stumble, but {companion} laughs and helps you up anyway.', meetCompanion: true, companionAffinity: 10, damagePct: 0.15 },
      },
      { id: 'pass', label: 'Keep to yourself', success: { text: 'You nod and move on. Some meetings are not meant to be, yet.' } },
    ],
  },
  {
    id: 'companionStroll', title: 'An Invitation', icon: '🍃', sources: ['meditate', 'explore'], minRealm: 0, weight: 4, companion: { stage: 'courting', minAffinity: 20 },
    text: '{companion} asks whether you would walk the mountain paths together this evening.',
    choices: [
      { id: 'walk', label: 'Walk together', success: { text: 'The evening passes too quickly.', companionAffinity: 8, insight: { dao: 'fated', amount: 40 } } },
      { id: 'lantern', label: 'Buy lanterns at the night market', cost: { stones: 60 }, success: { text: '{companion} keeps the lantern long after it burns out.', companionAffinity: 14 } },
      { id: 'decline', label: 'Decline, cultivation comes first', success: { text: '{companion} hides {c:their} disappointment well. Not well enough.', companionAffinity: -4, daoHeart: 1 } },
    ],
  },
  {
    id: 'companionDanger', title: 'Cornered', icon: '🐾', sources: ['explore', 'combat'], minRealm: 1, weight: 3, companion: { stage: 'courting', minAffinity: 30 },
    text: 'A pack of spirit beasts has {companion} cornered against a ravine.',
    choices: [
      {
        id: 'charge', label: 'Charge in', check: { kind: 'luck', difficulty: 0.35 },
        success: { text: 'You drive the beasts off together, back to back.', companionAffinity: 20, lootTable: [{ itemId: 'beast_core_1', qty: 2, weight: 2 }, { itemId: 'beast_core_2', qty: 1, weight: 1 }] },
        failure: { text: 'You take claws meant for {companion}, who binds your wounds in silence.', companionAffinity: 14, damagePct: 0.35 },
      },
      { id: 'talisman', label: 'Hurl a Fireball Talisman', cost: { items: [{ itemId: 'fireball_talisman', qty: 1 }] }, success: { text: 'Flame scatters the pack. {companion} lets out a shaky laugh.', companionAffinity: 12 } },
      { id: 'flee', label: 'Leave {c:them} to it', success: { text: '{companion} escapes on {c:their} own, and remembers who did not help.', companionAffinity: -15, karma: -3 } },
    ],
  },
  {
    id: 'companionConfession', title: 'Beneath the Moon', icon: '🌕', sources: ['meditate'], minRealm: 1, weight: 3, companion: { stage: 'courting', minAffinity: 65, unattached: true },
    text: 'Under a full moon, {companion} speaks quietly of the long road ahead, and asks whether you mean to walk it alone.',
    choices: [
      { id: 'together', label: '“Not if you walk it with me.”', success: { text: '{companion} is silent for a long moment, then takes your hand.', companionAffinity: 12, daoHeart: 2 } },
      { id: 'undecided', label: '“I don’t know yet.”', success: { text: '“Then I will wait,” {companion} says, and means it.', companionAffinity: 3 } },
    ],
  },
  {
    id: 'partnerEvening', title: 'A Quiet Evening', icon: '🍵', sources: ['meditate'], minRealm: 0, weight: 5, companion: { stage: 'partner' },
    text: 'The cave abode is quiet. {companion} sets out two cups of spirit tea.',
    choices: [
      { id: 'tea', label: 'Share the tea', success: { text: 'Warmth, and the sound of rain on stone.', bond: 40, stability: 10, daoHeart: 1 } },
      { id: 'cultivate', label: 'Circulate qi together', success: { text: 'Your qi flows through each other like two rivers joining.', bond: 25, insight: { dao: 'fated', amount: 90 } } },
    ],
  },
  {
    id: 'partnerBreakthrough', title: 'Your Partner’s Breakthrough', icon: '🌀', sources: ['meditate', 'explore'], minRealm: 1, weight: 3, companion: { stage: 'partner', breakthrough: true },
    text: '{companion} enters seclusion to break through. The qi around the cave grows wild.',
    choices: [
      { id: 'guard', label: 'Stand guard', success: { text: 'Nothing disturbs {companion}, who emerges stronger and finds you still waiting.', bond: 60, karma: 2, partnerBreakthrough: true } },
      { id: 'lend', label: 'Pour your own qi into {c:them}', cost: { hpPct: 0.3 }, success: { text: 'Your qi steadies {c:theirs}. The breakthrough holds, and so does something between you.', bond: 120, daoHeart: 2, partnerBreakthrough: true } },
    ],
  },
  {
    id: 'partnerJealousy', title: 'A Jealous Heart', icon: '💢', sources: ['meditate', 'explore', 'combat'], minRealm: 0, weight: 4, companion: { stage: 'partner', jealousy: true },
    text: '{companion} has noticed how much time you spend with others, and is very carefully not saying anything about it.',
    choices: [
      { id: 'reassure', label: 'Reassure {c:them} with a gift', cost: { stones: 150 }, success: { text: '{companion} pretends it was never a problem, and smiles for the rest of the day.', bond: 30 } },
      { id: 'distance', label: 'Keep your distance from the others', success: { text: 'Old friendships cool. {companion} does not ask why, but notices.', bond: 60, distanceOthers: 15 } },
      { id: 'dismiss', label: '“You’re imagining things.”', success: { text: 'The words land badly. {companion} goes quiet for days.', bond: -80, daoHeart: -2 } },
    ],
  },
  {
    id: 'partnerBetrayal', title: 'A Knife in the Dark', icon: '🗡️', sources: ['meditate', 'explore', 'combat'], minRealm: 1, weight: 3, companion: { stage: 'partner', betrayal: true },
    text: 'You wake to find {companion} standing over you with a hidden blade, {c:their} face unreadable. Your paths have drifted far apart.',
    choices: [
      {
        id: 'confront', label: 'Meet {c:their} eyes and speak plainly', check: { kind: 'daoHeart', min: 60 },
        success: { text: 'The blade trembles, then falls. {companion} weeps, and stays.', bond: 150, daoHeart: 3 },
        failure: { text: 'Your voice wavers. The blade does not.', damagePct: 0.5, dissolveBond: true },
      },
      { id: 'strike', label: 'Strike first', success: { text: 'You are faster. {companion} flees into the night with a wound that will never quite heal.', dissolveBond: true, karma: -6, stones: 200 } },
      {
        id: 'plead', label: 'Remind {c:them} of your vow', check: { kind: 'luck', difficulty: 0.5 },
        success: { text: '{companion} remembers the moon, the tea, the storm, and lowers the blade.', bond: 40 },
        failure: { text: '{companion} is gone by morning. So is the vow.', dissolveBond: true },
      },
    ],
  },
);

// The later realms' encounters, and the ones that come back (data/lateOpportunities.ts).
OPPORTUNITIES.push(...LATE_OPPORTUNITIES, ...FOLLOW_UPS, ...ECHO_OPPORTUNITIES, ...HERMITS, ...WANDERERS);
for (const link of FOLLOW_UP_LINKS) {
  const choice = OPPORTUNITIES.find((o) => o.id === link.opportunity)?.choices.find((c) => c.id === link.choice);
  if (choice) choice.success.followUp = { id: link.followUp, hours: link.hours };
}

export const OPPORTUNITY_BY_ID: Record<string, OpportunityDef> = Object.fromEntries(OPPORTUNITIES.map((o) => [o.id, o]));

export const OPPORTUNITY_CHANCE_PER_MIN = 0.012;
export const OPPORTUNITY_INBOX_MAX = 5;
export const OPPORTUNITY_EXPIRE_MS = 24 * 3600 * 1000;
