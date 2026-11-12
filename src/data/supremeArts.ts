import type { Modifier, ModifierKey, SupremeGrade } from './types';

/**
 * Supreme Inheritance Arts and the Nine Sages (the owner's, docs/TECHNIQUES.md, 2026-10-16).
 *
 * Arts that define a cultivator's whole path. Each is won through its own inheritance trial and held
 * in its own belt slot, on any path. A grade measures potential: how far the art can go. Its stages
 * open gradually, from fighting with it belted, and each stage also asks for a realm, so a novice of
 * One Qi Becomes Three Pure Ones makes one fragile incarnation and a master three selves.
 *
 * What an art does in a fight is one of a few shapes the combat engine knows (systems/supreme.ts);
 * the numbers rise with the stage. Beside it, most give something while belted, as shares, so none
 * of it falls behind the realm.
 */

export type SupremeShape =
  /** Copies of you echo every swing you make. */
  | 'incarnation'
  /** Once in a while a fatal blow is turned aside and the body rebuilt. */
  | 'rebirth'
  /** A technique may come twice: more hands, more heads, more arts. */
  | 'arms'
  /** Every so often a vast form: stronger for a while. */
  | 'dharma'
  /** The foe sealed as it appears: weaker, and easier to wound. */
  | 'seal'
  /** Nothing in a fight beyond what it gives while belted. */
  | 'passive';

export interface SupremeArtDef {
  id: string;
  name: string;
  /** Its class, which sets how far it can grow: Saint up to Transcendent (not the bands of ordinary arts). */
  grade: SupremeGrade;
  /** One of the Nine Sages. */
  sage?: boolean;
  /** A sect's founding inheritance: only its own, at Supreme Elder, may seek it (systems/supreme.ts). */
  sect?: string;
  /** The realm its inheritance can first be sought at. */
  realm: number;
  shape: SupremeShape;
  /** What it gives while belted at its last stage; earlier stages give a share of it. */
  passive: [ModifierKey, number][];
  /** For an incarnation: how many copies at the last stage, and what each strikes for. */
  copies?: number;
  copyShare?: number;
  /** The catalogue's line. */
  text: string;
  /** The inheritance: where it lies and who guards it. */
  trial: string;
}

/** How far an art of each grade can go: its number of stages, and how strong its last one is. */
export const GRADE_POTENTIAL: Record<SupremeGrade, { stages: number; power: number }> = {
  saint: { stages: 5, power: 0.7 },
  immortal: { stages: 6, power: 0.8 },
  divine: { stages: 7, power: 0.9 },
  primordial: { stages: 8, power: 1 },
  chaos: { stages: 9, power: 1.1 },
  transcendent: { stages: 9, power: 1.2 },
};
/** The Nine Sages: nine stages each, a little below the supreme arts at the last. */
export const SAGE_POTENTIAL = { stages: 9, power: 0.85 };

export const STAGE_NAMES = ['Fragile', 'Taking Shape', 'Formed', 'Steady', 'Deepened', 'Mastered', 'Perfected', 'Boundless', 'Supreme'];

const A = (a: SupremeArtDef) => a;

export const SUPREME_ARTS: SupremeArtDef[] = [
  // ── The Nine Sages ──────────────────────────────────────────────
  A({ id: 'battleSage', name: 'Battle Sage Art: Ten Thousand Forms, One Strike', grade: 'saint', sage: true, realm: 5, shape: 'arms', passive: [['attackPct', 12], ['critChancePct', 6]], text: 'Adapts mastered combat techniques into a perfect response.', trial: 'On a field where every great battle of the age was fought at once, the Battle Sage waits to see which of your arts you trust.' }),
  A({ id: 'speedSage', name: 'Speed Sage Art: One Step Beyond the Horizon', grade: 'saint', sage: true, realm: 6, shape: 'passive', passive: [['attackSpeedPct', 30], ['lootChancePct', 10]], text: 'Progresses from extreme footwork to crossing space.', trial: 'A road that ends at the horizon, and a sage at the end of it who has never once been caught.' }),
  A({ id: 'powerSage', name: 'Power Sage Art: Nine Gates of Heavenly Might', grade: 'saint', sage: true, realm: 7, shape: 'dharma', passive: [['maxHpPct', 10]], text: 'Opens successive temporary power multipliers with increasing strain.', trial: 'Nine gates of bronze, each heavier than the last, and the Power Sage leaning on the ninth.' }),
  A({ id: 'weaponSage', name: 'Weapon Sage Art: All Armaments Bow', grade: 'saint', sage: true, realm: 8, shape: 'passive', passive: [['attackPct', 22], ['critChancePct', 8]], text: 'Controls weapons, contests ownership, and coordinates treasures.', trial: 'A tomb of ten thousand weapons, every one of which once refused a master. They are watching to see if you are the one.' }),
  A({ id: 'lifeSage', name: 'Life Sage Art: Eternal Ember Rebirth', grade: 'saint', sage: true, realm: 9, shape: 'rebirth', passive: [['maxHpPct', 12], ['lifespanFlat', 30]], text: 'Develops from rapid healing to regeneration from a protected life seed.', trial: 'A garden where nothing has died in ten thousand years, and a gardener who would like to know why you want to live.' }),
  A({ id: 'soulSage', name: 'Soul Sage Art: One Thought Illuminates Heaven', grade: 'saint', sage: true, realm: 10, shape: 'passive', passive: [['critChancePct', 12], ['heartDemonResist', 25], ['insightPct', 15]], text: 'Expands perception, resists illusions, and senses impending attacks.', trial: 'A palace of mirrors, each showing a thought you have had. The Soul Sage is in one of them.' }),
  A({ id: 'formationSage', name: 'Formation Sage Art: Heaven and Earth Are My Array', grade: 'saint', sage: true, realm: 11, shape: 'seal', passive: [['maxHpPct', 10], ['tribulationResistPct', 10]], text: 'Develops from portable arrays to using the landscape as a formation.', trial: 'A valley that is itself an array, and has been waiting a very long time for someone to walk into it.' }),
  A({ id: 'incarnationSage', name: 'Incarnation Sage Art: One Origin, Myriad Selves', grade: 'saint', sage: true, realm: 12, shape: 'incarnation', copies: 4, copyShare: 0.25, passive: [['insightPct', 12]], text: 'Creates avatars that divide strength and eventually share cultivation insights.', trial: 'A hall full of people who all have the Incarnation Sage’s face, and only one of them is real.' }),
  A({ id: 'suppressionSage', name: 'Suppression Sage Art: All Laws Fall Silent', grade: 'saint', sage: true, realm: 13, shape: 'seal', passive: [['heartDemonResist', 15]], text: 'Seals qi, disrupts techniques, and establishes a limited suppression domain.', trial: 'A place where nothing works: no qi, no art, no Dao. The Suppression Sage sits in the middle of it, smiling.' }),

  // ── Supreme Inheritance Arts ────────────────────────────────────
  A({ id: 'threeHeadsSixArms', name: 'Three Heads and Six Arms', grade: 'saint', realm: 7, shape: 'arms', passive: [['attackSpeedPct', 12]], text: 'Manifests additional heads and arms to wield several weapons and cast techniques simultaneously.', trial: 'A temple to a guardian god whose statue has three heads, six arms, and one opinion of you.' }),
  A({ id: 'fiveQisReturn', name: 'Five Qis Return to the Origin', grade: 'saint', realm: 7, shape: 'passive', passive: [['cultivationPct', 25], ['stabilityPct', 15]], text: 'Harmonizes five internal elemental sources into a unified cultivation foundation.', trial: 'Five springs, each of a different element, that must be drunk from in the right order.' }),
  A({ id: 'oneThoughtAvatars', name: 'One Thought Forms Ten Thousand Avatars', grade: 'immortal', realm: 9, shape: 'incarnation', copies: 6, copyShare: 0.15, passive: [['insightPct', 10]], text: 'Divides consciousness among countless lesser manifestations; more avatars mean less power in each.', trial: 'A city where every face in the street is the same master’s, and all of them want to test you at once.' }),
  A({ id: 'nineDeathsForge', name: 'Nine Deaths Forge the Immortal Self', grade: 'immortal', realm: 9, shape: 'rebirth', passive: [['maxHpPct', 15]], text: 'Survives nine prepared death-and-rebirth trials, each rebuilding the foundation more completely.', trial: 'Nine coffins in a cave. The inheritance asks you to lie down in the first.' }),
  A({ id: 'drippingBloodRebirth', name: 'Dripping Blood Rebirth', grade: 'immortal', realm: 9, shape: 'rebirth', passive: [['lifestealPct', 6]], text: 'Regenerates from a surviving blood seed containing a protected soul imprint.', trial: 'A single drop of blood, kept in jade for an age, that remembers a whole person.' }),
  A({ id: 'seventyTwoTransformations', name: 'Seventy-Two Earthly Transformations', grade: 'immortal', realm: 9, shape: 'passive', passive: [['attackSpeedPct', 18], ['critChancePct', 8], ['maxHpPct', 8]], text: 'Masters a collection of transformations for disguise, survival, and combat.', trial: 'A mountain of flowers and fruit, and a teacher who will only show you a form once.' }),
  A({ id: 'universeInSleeve', name: 'Universe Within the Sleeve', grade: 'immortal', realm: 10, shape: 'seal', passive: [['lootChancePct', 15]], text: 'Opens a sleeve-bound spatial realm that can store objects or imprison weakened enemies.', trial: 'A sleeve, left hanging on a branch, that is much bigger on the inside.' }),
  A({ id: 'oneStepEnds', name: 'One Step Crosses the Ends of Heaven', grade: 'immortal', realm: 10, shape: 'passive', passive: [['attackSpeedPct', 24], ['opportunityChancePct', 15]], text: 'Traverses enormous distances through spatial insight and a known destination anchor.', trial: 'Footprints across the sky, nine hundred li apart. Follow them.' }),
  A({ id: 'goldenLight', name: 'Golden Light Across the Earth', grade: 'immortal', realm: 10, shape: 'passive', passive: [['attackSpeedPct', 20], ['maxHpPct', 6]], text: 'Transforms the body into a swift stream of golden light for travel or escape.', trial: 'A beam of gold that crosses the land at dawn. Catch it before it reaches the sea.' }),
  A({ id: 'threeFlowers', name: 'Three Flowers Gather at the Crown', grade: 'immortal', realm: 11, shape: 'passive', passive: [['insightPct', 20], ['stabilityPct', 20], ['critChancePct', 6]], text: 'Brings essence, qi, and spirit into harmony, greatly improving control and spiritual clarity.', trial: 'Three lotuses on one stem, each of which blooms only for a different part of you.' }),
  A({ id: 'dharmaForm', name: 'Heaven and Earth Dharma Form', grade: 'divine', realm: 11, shape: 'dharma', passive: [['maxHpPct', 12]], text: 'Manifests an immense true form that magnifies strength and projects the cultivator’s Dao.', trial: 'A giant’s footprint the size of a lake, and somewhere, the giant.' }),
  A({ id: 'buddhaKingdomPalm', name: 'Buddha Kingdom in the Palm', grade: 'divine', realm: 11, shape: 'seal', passive: [['heartDemonResist', 20]], text: 'Holds a vast spiritual domain within the palm, making escape a contest of Dao comprehension.', trial: 'A monk with his hand closed. He says the world is inside it. He invites you to look.' }),
  A({ id: 'mustardSeed', name: 'A Mustard Seed Contains Mount Sumeru', grade: 'divine', realm: 12, shape: 'passive', passive: [['maxHpPct', 22], ['stabilityPct', 15]], text: 'Places an enormous internal space inside a tiny vessel without changing its outer size.', trial: 'A mustard seed on an altar, too heavy for any cultivator yet to lift.' }),
  A({ id: 'fiveColoredLight', name: 'Five-Colored Divine Light', grade: 'divine', realm: 12, shape: 'seal', passive: [['tribulationResistPct', 15]], text: 'Captures or suppresses treasures and techniques aligned with the five elements.', trial: 'Five lights, one of each element, circling a peak. Each would like to take something from you.' }),
  A({ id: 'yinYangWheel', name: 'Yin–Yang Grinding Wheel', grade: 'divine', realm: 12, shape: 'seal', passive: [['lifestealPct', 8]], text: 'Grinds opposing energies together to dismantle attacks and refine their remnants.', trial: 'A millstone of black and white that has been turning since the world split in two.' }),
  A({ id: 'greatDream', name: 'Great Dream of Ten Thousand Autumns', grade: 'divine', realm: 12, shape: 'passive', passive: [['insightPct', 30]], text: 'Lives through long subjective dream experiences to seek insight; cannot replace real cultivation resources.', trial: 'A pillow on a stone bed. Lie down, and live a whole other life before the rice is cooked.' }),
  A({ id: 'threePureOnes', name: 'One Qi Becomes Three Pure Ones', grade: 'primordial', realm: 12, shape: 'incarnation', copies: 2, copyShare: 0.8, passive: [['cultivationPct', 15], ['insightPct', 15]], text: 'Manifests three incarnations sharing one origin. Each can cultivate a different path, then reunite their insights.', trial: 'Three old men on one mountain, who are one old man, who would like to see if you can be three.' }),
  A({ id: 'threeLives', name: 'Three Lives Return to One', grade: 'primordial', realm: 13, shape: 'dharma', passive: [['lifespanFlat', 40], ['maxHpPct', 10]], text: 'Unites manifestations of the cultivator’s past, present, and possible future into one body.', trial: 'A stone by a river where three of you are waiting: who you were, who you are, and who you might be.' }),
  A({ id: 'oneBreathThings', name: 'One Breath Transforms Ten Thousand Things', grade: 'primordial', realm: 13, shape: 'incarnation', copies: 3, copyShare: 0.35, passive: [['craftQualityFlat', 6]], text: 'Transforms refined qi into creatures, weapons, or natural phenomena the cultivator understands.', trial: 'A sage who breathes out, and the breath becomes a crane, a sword, a storm. Breathe back.' }),
  A({ id: 'dreamWorld', name: 'One Dream Gives Birth to a World', grade: 'primordial', realm: 13, shape: 'passive', passive: [['insightPct', 25], ['cultivationPct', 15]], text: 'Develops a persistent dream realm whose inhabitants and laws grow alongside its creator.', trial: 'A world that exists only while someone is dreaming it, and its dreamer is very old.' }),
  A({ id: 'worldFurnace', name: 'Heaven and Earth Become the Furnace', grade: 'primordial', realm: 13, shape: 'passive', passive: [['craftQualityFlat', 10], ['skillSpeedPct', 25]], text: 'Turns a prepared territory into a vast refining furnace, with the caster responsible for maintaining its balance.', trial: 'A valley that has been one great furnace for an age, and the fire that keeps it would like a rest.' }),
  A({ id: 'flowersWorlds', name: 'One Thought, Flowers Bloom; One Thought, Worlds Wither', grade: 'primordial', realm: 14, shape: 'seal', passive: [['farmingSpeedPct', 30], ['lifestealPct', 5]], text: 'Alternates a domain between accelerated flourishing and spiritual decline.', trial: 'A field that blooms and dies with every breath of the one who sits in it.' }),
  A({ id: 'bodyIsWorld', name: 'My Body Is a World', grade: 'primordial', realm: 14, shape: 'passive', passive: [['maxHpPct', 25], ['cultivationPct', 15], ['lifespanFlat', 40]], text: 'Transforms the inner cultivation system into a developing world: meridians become rivers, the dantian becomes its heavens.', trial: 'A sleeping giant whose body has become a country. Its heart is the inheritance.' }),
  A({ id: 'threeCorpses', name: 'Sever the Three Corpses to Prove the Dao', grade: 'primordial', realm: 14, shape: 'incarnation', copies: 3, copyShare: 0.45, passive: [['heartDemonResist', 30]], text: 'Externalizes powerful attachments into three autonomous embodiments, requiring reconciliation or mastery to advance.', trial: 'Three corpses wearing your face: your good, your evil, and your self. They do not get along.' }),
  A({ id: 'heavenDevouring', name: 'Heaven-Devouring Earth-Refining Scripture', grade: 'chaos', realm: 15, shape: 'seal', passive: [['lifestealPct', 10], ['attackPct', 12]], text: 'Devours external energy and refines it through an inner crucible, risking contamination and overload.', trial: 'A pit at the end of the world that eats light. At its bottom, something has been eating for a very long time.' }),
  A({ id: 'everyParticle', name: 'Every Particle Holds a Heaven', grade: 'chaos', realm: 15, shape: 'dharma', passive: [['maxHpPct', 15], ['stabilityPct', 15]], text: 'Cultivates countless tiny internal domains that collectively support an immense reservoir of power.', trial: 'A grain of sand with a sky in it, and in the sky another grain of sand.' }),
  A({ id: 'tenThousandDaos', name: 'Ten Thousand Daos Return to One', grade: 'transcendent', realm: 16, shape: 'passive', passive: [['insightPct', 30], ['attackPct', 15], ['cultivationPct', 15]], text: 'Unifies mastered Daos into a single personal principle without losing their individual applications.', trial: 'Every Dao you have touched, waiting in a ring, to see whether you can hold them all at once.' }),
  A({ id: 'beyondThreeRealms', name: 'Beyond the Three Realms, Outside the Five Elements', grade: 'transcendent', realm: 16, shape: 'passive', passive: [['tribulationResistPct', 30], ['heartDemonResist', 30], ['lifespanFlat', 60]], text: 'Gradually frees the cultivator from specific worldly bindings, rather than granting blanket invulnerability.', trial: 'A door with no wall around it. Walk through, and leave something behind.' }),
  A({ id: 'nameOnEternity', name: 'One Name Inscribed Upon Eternity', grade: 'transcendent', realm: 17, shape: 'rebirth', passive: [['maxHpPct', 20], ['lifespanFlat', 50]], text: 'Anchors the self to a prepared Dao inscription, allowing costly reconstruction while that anchor survives.', trial: 'A stele at the end of time with room for one more name.' }),
  A({ id: 'oneDaoArts', name: 'One Dao Gives Birth to Ten Thousand Arts', grade: 'transcendent', realm: 17, shape: 'arms', passive: [['attackPct', 18], ['insightPct', 20]], text: 'Creates new techniques directly from a deeply mastered personal Dao.', trial: 'An empty scroll that writes itself, slowly, in the hand of whoever deserves it.' }),
  // ── The founding inheritances of the six sects (the Sects pass, 2026-10-18) ──
  A({ id: 'sect_azureCloud', sect: 'azureCloud', name: 'Azure Cloud Founding Sword: One Sword Splits the Sky', grade: 'immortal', realm: 9, shape: 'arms', passive: [['attackPct', 14], ['critChancePct', 8], ['swordIntentGainPct', 40]], text: 'The founder’s own sword art: a single cut that comes twice, because the sky it splits takes a moment to notice.', trial: 'Behind the sect’s highest peak, a sword stands in the stone where the founder left it. Its shadow guards it.' }),
  A({ id: 'sect_hundredPills', sect: 'hundredPills', name: 'Hundred Pills Valley: The Nine-Furnace Heart', grade: 'immortal', realm: 9, shape: 'rebirth', passive: [['craftQualityFlat', 10], ['maxHpPct', 10], ['toxicityThreshold', 30]], text: 'A body refined like a pill in nine furnaces; when it breaks, it is refined again.', trial: 'The founder’s first furnace, still lit, in a hall no disciple has entered for a thousand years. Something tends it.' }),
  A({ id: 'sect_myriadBeast', sect: 'myriadBeast', name: 'Myriad Beast Mountain: King of Ten Thousand Beasts', grade: 'immortal', realm: 9, shape: 'incarnation', copies: 3, copyShare: 0.2, passive: [['lootChancePct', 15], ['maxHpPct', 8]], text: 'The founder’s beasts, bound in spirit: three of them run beside you and strike when you do.', trial: 'The summit lair where the founder slept among his beasts. They are still there, and they remember him.' }),
  A({ id: 'sect_heavenlyThunder', sect: 'heavenlyThunder', name: 'Heavenly Thunder Monastery: Vajra Thunder Body', grade: 'immortal', realm: 9, shape: 'dharma', passive: [['tribulationResistPct', 20], ['physiquePct', 15]], text: 'The founding abbot’s body art: struck by heaven, the body rises as a vajra form, larger than the storm.', trial: 'The bell tower the founding abbot stood in for a hundred tribulations. The bell still rings when lightning comes.' }),
  A({ id: 'sect_nineStar', sect: 'nineStar', name: 'Nine Star Pavilion: Nine Stars Lock the Heavens', grade: 'immortal', realm: 9, shape: 'seal', passive: [['insightPct', 15], ['stabilityPct', 15]], text: 'Nine stars laid over the foe as it appears, and it fights inside an array it cannot see the edge of.', trial: 'The founder’s observatory, sealed by an array that has been calculating your arrival since before you were born.' }),
  A({ id: 'sect_bloodMoon', sect: 'bloodMoon', name: 'Blood Moon Palace: Crimson Moon Eclipse', grade: 'immortal', realm: 9, shape: 'passive', passive: [['lifestealPct', 6], ['attackPct', 12], ['cultivationPct', 8]], text: 'The Palace Mistress’s founding art: a red moon over every fight, and every wound you give feeds you.', trial: 'Under the Palace, a pool that reflects a moon that is not in the sky. The first Mistress is waiting in the reflection.' }),
  // The Upper Lands' founders (data/sects.ts, UPPER_SECTS): their trials ask more of you.
  A({ id: 'sect_severedSky', sect: 'severedSky', name: 'Severed Sky Sword Court: The Cut That Heaven Remembers', grade: 'immortal', realm: 11, shape: 'arms', passive: [['attackPct', 16], ['critChancePct', 8], ['tribulationResistPct', 18]], text: 'The first Lord’s cut, the one the sky still bears: every strike lands twice, once now and once when heaven notices.', trial: 'On the highest of the falling stones the first Lord’s sword stands in the rock, and the wound above it opens a little wider as you climb.' }),
  A({ id: 'sect_marginShadow', sect: 'marginShadow', name: 'Margin Shadow Hall: The Unremembered Step', grade: 'immortal', realm: 11, shape: 'passive', passive: [['lifestealPct', 7], ['attackPct', 14], ['critChancePct', 6]], text: 'The founder’s art of being forgotten mid-fight: the foe loses you between one breath and the next, and you feed on the gap.', trial: 'Past the last marker on the margin, where the founder walked off the map. Their shadow is still waiting there to be followed.' }),
  A({ id: 'sect_nineCauldron', sect: 'nineCauldron', name: 'Nine Cauldron Hall: Body of the Ninth Fire', grade: 'immortal', realm: 11, shape: 'rebirth', passive: [['craftQualityFlat', 12], ['maxHpPct', 12], ['toxicityThreshold', 35]], text: 'A body tempered in the ninth furnace: broken, it goes back into the fire and comes out whole.', trial: 'Inside the ninth cauldron itself, lid closed, where the founder sat down to be refined and has not yet finished.' }),
];

export const SUPREME_BY_ID: Record<string, SupremeArtDef> = Object.fromEntries(SUPREME_ARTS.map((a) => [a.id, a]));

/** How many stages an art has, and how strong its last one is. */
export function potentialOf(def: SupremeArtDef): { stages: number; power: number } {
  return def.sage ? SAGE_POTENTIAL : (GRADE_POTENTIAL[def.grade] ?? { stages: 5, power: 0.7 });
}

/** The realm each stage asks for: from the art's own realm, spread across the realms above it. */
export function stageRealm(def: SupremeArtDef, stage: number): number {
  const { stages } = potentialOf(def);
  if (stage <= 1) return def.realm;
  return Math.min(17, def.realm + Math.round(((stage - 1) * (17 - def.realm)) / Math.max(1, stages - 1)));
}

/** Mastery needed to reach a stage, in fights won with the art belted (a boss counts for ten). */
export function stageMastery(stage: number): number {
  return stage <= 1 ? 0 : Math.round(150 * Math.pow(2.6, stage - 2));
}

/** What the art gives while belted at a stage, a share of its last stage's. */
export function supremePassive(def: SupremeArtDef, stage: number): Modifier[] {
  const { stages, power } = potentialOf(def);
  const share = (stage / stages) * power / 0.85;
  return def.passive.map(([key, value]) => ({ key, value: Math.round(value * share * 10) / 10 }));
}

/** How far through its stages an art is, 0 to 1 at the last, times its potential. */
export function stageStrength(def: SupremeArtDef, stage: number): number {
  const { stages, power } = potentialOf(def);
  return (stage / stages) * power;
}

/** The inheritance trial, in three steps. */
export const TRIAL_STEPS = ['The guardian', 'The question', 'The price'] as const;
