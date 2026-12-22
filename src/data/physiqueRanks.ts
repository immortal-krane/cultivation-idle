import type { DaoId } from './daos';
import { withShares } from './flatShares';
import { PHYSIQUES } from './roots';
import { SECRET_BODIES } from './secretBodies';
import type { Element, ItemQty, Modifier, ModifierKey, PathId } from './types';

// The body's ranks: the owner's thirteen, Mortal to Transcendent, four physiques to a rank.
//
// Every cultivator has one body that climbs (engine/systems/ascent.ts). It is born Mortal, sometimes
// Tempered, and now and then of the Heaven rank: those are the innate bodies of data/roots.ts, which
// keep their ids, so a save that had one has it still. To rise a rank you choose one of that rank's
// physiques that fits who you are, temper the body until it is ready, and pass a trial that asks
// for the realm and the materials of the rank. The forged bodies (data/physiques.ts) are carried
// beside it, as they always were.

export interface PhysiqueRankDef {
  rank: number;
  name: string;
  han: string;
  /** The realm needed to face the trial into this rank. The first is the body you are born with. */
  realmReq: number;
  /** What a body of this rank is like (the owner's words). */
  trait: string;
  /** About how long the body is tempered, at the rank's realm, before its trial. */
  minutes: number;
  /** Before luck and Dao Heart. */
  trialChance: number;
  /** Paid at each attempt, kept or not. */
  trialCost: ItemQty[];
  /** How strong a physique of this rank is against the Heaven rank, which is today's innate bodies. */
  mult: number;
}

export const PHYSIQUE_RANKS: PhysiqueRankDef[] = [
  { rank: 1, name: 'Mortal', han: '凡体', realmReq: 0, trait: 'Few physical advantages, if any; cultivation depends heavily on effort and resources.', minutes: 0, trialChance: 1, trialCost: [], mult: 0.1 },
  { rank: 2, name: 'Tempered', han: '淬体', realmReq: 1, trait: 'Naturally strong skin, bones, blood or endurance.', minutes: 15, trialChance: 0.8, trialCost: [{ itemId: 'boar_tusk', qty: 5 }, { itemId: 'iron_ore', qty: 10 }], mult: 0.25 },
  { rank: 3, name: 'Spiritual', han: '灵体', realmReq: 2, trait: 'Better qi absorption, clearer meridians, or affinity with spiritual plants.', minutes: 30, trialChance: 0.75, trialCost: [{ itemId: 'spirit_jade', qty: 6 }, { itemId: 'beast_core_1', qty: 3 }], mult: 0.45 },
  { rank: 4, name: 'Earth', han: '地体', realmReq: 3, trait: 'Strong elemental affinity; draws strength from the land.', minutes: 45, trialChance: 0.7, trialCost: [{ itemId: 'black_iron', qty: 6 }, { itemId: 'beast_core_2', qty: 4 }], mult: 0.7 },
  { rank: 5, name: 'Heaven', han: '天体', realmReq: 4, trait: 'Exceptional meridians and powerful elemental or yin–yang talents.', minutes: 60, trialChance: 0.65, trialCost: [{ itemId: 'golden_essence_ore', qty: 4 }, { itemId: 'beast_core_3', qty: 4 }], mult: 1 },
  { rank: 6, name: 'King', han: '王体', realmReq: 5, trait: 'Overwhelming talent within one combat path; can suppress weaker physiques.', minutes: 90, trialChance: 0.6, trialCost: [{ itemId: 'earth_marrow_crystal', qty: 6 }, { itemId: 'beast_core_4', qty: 4 }], mult: 1.3 },
  { rank: 7, name: 'Emperor', han: '帝体', realmReq: 6, trait: 'Several talents that complete each other, immense qi, and a bloodline’s power.', minutes: 120, trialChance: 0.55, trialCost: [{ itemId: 'spirit_shard', qty: 3 }, { itemId: 'beast_core_4', qty: 8 }], mult: 1.6 },
  { rank: 8, name: 'Saint', han: '圣体', realmReq: 8, trait: 'A natural resonance with the Dao, quickening comprehension and purification.', minutes: 150, trialChance: 0.5, trialCost: [{ itemId: 'ascendant_marrow', qty: 3 }, { itemId: 'beast_core_4', qty: 12 }], mult: 2 },
  { rank: 9, name: 'Immortal', han: '仙体', realmReq: 9, trait: 'Extraordinary longevity, regeneration, and resistance to decay.', minutes: 180, trialChance: 0.45, trialCost: [{ itemId: 'immortal_jade', qty: 3 }, { itemId: 'beast_core_5', qty: 4 }], mult: 2.4 },
  { rank: 10, name: 'Divine', han: '神体', realmReq: 11, trait: 'Innate authority over a force, such as sunlight or heaven’s lightning.', minutes: 240, trialChance: 0.42, trialCost: [{ itemId: 'void_iron', qty: 3 }, { itemId: 'beast_core_5', qty: 8 }], mult: 2.8 },
  { rank: 11, name: 'Primordial', han: '太初', realmReq: 13, trait: 'Affinity with the first forces, from which worlds and life arose.', minutes: 300, trialChance: 0.38, trialCost: [{ itemId: 'void_iron', qty: 5 }, { itemId: 'beast_core_6', qty: 5 }], mult: 3.2 },
  { rank: 12, name: 'Chaos', han: '混沌', realmReq: 15, trait: 'Withstands and refines chaos itself; can hold affinities that should not meet.', minutes: 360, trialChance: 0.34, trialCost: [{ itemId: 'dao_fragment', qty: 3 }, { itemId: 'beast_core_7', qty: 5 }], mult: 3.6 },
  { rank: 13, name: 'Transcendent', han: '超脱', realmReq: 17, trait: 'Unites many Daos, and in the end passes beyond what a body can be.', minutes: 480, trialChance: 0.3, trialCost: [{ itemId: 'dao_fragment', qty: 6 }, { itemId: 'beast_core_8', qty: 5 }], mult: 4 },
];

export const TOP_RANK = PHYSIQUE_RANKS.length;
/** The rank of the bodies heaven gives: the old innate bodies, today's measure. */
export const HEAVEN_RANK = 5;
export function rankDef(rank: number): PhysiqueRankDef {
  return PHYSIQUE_RANKS[Math.max(1, Math.min(TOP_RANK, rank)) - 1];
}

/**
 * What lets you take a physique: any one of these is enough, and none at all means anyone may.
 * Every rank has at least one physique anybody may take (physiqueRanks.test.ts).
 */
export type BodyRequirement =
  | { root: Element[] }
  | { roots: number }
  | { path: PathId }
  | { dao: DaoId; level: number }
  | { skill: string; level: number }
  | { beasts: number }
  | { mastered: number }
  | { lives: number }
  | { was: string[] };

export interface RankedPhysiqueDef {
  id: string;
  name: string;
  rank: number;
  icon: string;
  description: string;
  /** At full strength: already scaled to the rank. */
  modifiers: Modifier[];
  requires: BodyRequirement[];
  /** Given by heaven only: at birth, in an awakening, by an inheritance. Never chosen. */
  innateOnly?: boolean;
  /** Heaven resents it: a step of the heavens' disfavour (systems/disfavour.ts). Every Chaos and Transcendent body is. */
  heavenJealous?: boolean;
  /** A born body's price (data/roots.ts, stage 54): shown beside its gift. */
  price?: string;
  /** A secret body (data/secretBodies.ts, stage 54): earned by a deed, then chosen at birth. */
  secret?: boolean;
}

/** The rank from which every body is heaven-jealous. */
export const HEAVEN_JEALOUS_RANK = 12;

/** Whether heaven resents this body: the great ones, and a few heaven gave and regrets. */
export function isHeavenJealous(def: RankedPhysiqueDef): boolean {
  return !!def.heavenJealous || def.rank >= HEAVEN_JEALOUS_RANK;
}

/**
 * Values are written at the Heaven rank's measure and scaled by the rank. Chances and speeds grow
 * more slowly than the rest (the square root of the rank's multiple), so a Transcendent body does
 * not crit every blow.
 */
const SLOW: ModifierKey[] = [
  'critChancePct', 'attackSpeedPct', 'tribulationResistPct', 'lifestealPct', 'breakthroughChance', 'acupointChancePct',
  'opportunityChancePct', 'lootChancePct', 'luckFlat', 'heartDemonResist', 'preserveChancePct', 'gatherYieldPct',
  // Lifespan too, since lifespans became about a hundred years a realm (data/realms.ts).
  'lifespanFlat',
];

function scale(rank: number, mods: [ModifierKey, number][]): Modifier[] {
  const m = rankDef(rank).mult;
  return mods.map(([key, v]) => {
    const f = SLOW.includes(key) ? Math.sqrt(m) : m;
    const value = v * f;
    return { key, value: Math.abs(value) >= 10 ? Math.round(value) : Math.round(value * 10) / 10 };
  });
}

/**
 * The share of a stat each flat combat bonus brings with it (data/flatShares.ts), higher for a higher
 * rank: 18% at the Heaven rank, as the innate bodies of data/roots.ts have it.
 */
const rankShare = (rank: number) => 8 + 2 * rank;

function p(id: string, rank: number, name: string, icon: string, description: string, mods: [ModifierKey, number][], requires: BodyRequirement[] = []): RankedPhysiqueDef {
  return { id, name, rank, icon, description, modifiers: withShares(scale(rank, mods), rankShare(rank)), requires };
}

/** The innate bodies of data/roots.ts at the Heaven rank, their numbers as they always were. */
function innate(id: string, icon: string, requires: BodyRequirement[], innateOnly = false, heavenJealous = false): RankedPhysiqueDef {
  const def = PHYSIQUES.find((x) => x.id === id)!;
  return { id, name: def.name, rank: HEAVEN_RANK, icon, description: def.description, modifiers: def.modifiers, requires, innateOnly: innateOnly || undefined, heavenJealous: heavenJealous || undefined, price: def.price };
}

export const RANKED_PHYSIQUES: RankedPhysiqueDef[] = [
  // 1 · Mortal: what you are born with, nearly always. Anyone may be any of them.
  p('ordinaryBody', 1, 'Ordinary Body', '🧍', 'Nothing special, and nothing in the way.', []),
  p('sturdyBone', 1, 'Sturdy Bone Body', '🦴', 'Heavy bones that take a fall well.', [['physiqueFlat', 40], ['maxHpPct', 15]]),
  p('keenSense', 1, 'Keen Sense Body', '👁️', 'Sharp eyes and quick ears.', [['accuracyFlat', 30], ['evasionFlat', 20]]),
  p('enduringBody', 1, 'Enduring Body', '🐢', 'Slow to tire and slow to age.', [['hpRegenFlat', 20], ['lifespanFlat', 15]]),

  // 2 · Tempered
  p('ironSkin', 2, 'Iron Skin Physique', '🛡️', 'Skin that turns a blade aside before qi has to.', [['qiShieldFlat', 120], ['maxHpPct', 20]]),
  p('copperBone', 2, 'Copper Bone Physique', '🥉', 'Bones that ring when struck, and strike back.', [['physiqueFlat', 60], ['attackPct', 12]]),
  p('stoneMarrow', 2, 'Stone Marrow Physique', '🪨', 'Marrow dense as stone: deep reserves, slow to drain.', [['maxHpPct', 35], ['hpRegenFlat', 10]]),
  p('flowingBlood', 2, 'Flowing Blood Physique', '🩸', 'Blood that runs strong and heals the body as it goes.', [['bloodQiGainPct', 50], ['hpRegenFlat', 15]]),

  // 3 · Spiritual
  p('spiritGathering', 3, 'Spirit Gathering Body', '🌀', 'Qi gathers to it as water runs downhill.', [['cultivationPct', 25], ['qiRegenFlat', 12]]),
  p('clearMeridian', 3, 'Clear Meridian Body', '💠', 'Meridians clear as glass, and steady with it.', [['stabilityPct', 30], ['turbulenceDecayPct', 40], ['acupointChancePct', 8]]),
  p('jadeBone', 3, 'Jade Bone Physique', '🟢', 'Bones of jade: hard, cool, and kind to the soul.', [['physiqueFlat', 80], ['soulDefenseFlat', 15]], [{ root: ['earth', 'metal'] }]),
  p('hundredHerbs', 3, 'Hundred Herbs Body', '🌿', 'A body that knows every herb, and that no poison surprises.', [['toxicityThreshold', 60], ['farmingYieldPct', 30], ['craftQualityFlat', 6]], [{ skill: 'alchemy', level: 15 }, { skill: 'herbGathering', level: 20 }, { root: ['wood'] }]),

  // 4 · Earth
  p('deepEarth', 4, 'Deep Earth Body', '⛰️', 'Rooted in the deep earth, and as patient.', [['maxHpPct', 30], ['hpRegenFlat', 20], ['tribulationResistPct', 10]]),
  p('mountainRoot', 4, 'Mountain Root Physique', '🏔️', 'A body that stands like a mountain and takes blows like one.', [['physiqueFlat', 100], ['qiShieldFlat', 150], ['maxHpPct', 15]], [{ root: ['earth'] }]),
  p('ancientForest', 4, 'Ancient Forest Physique', '🌳', 'Old wood that grows back from anything short of fire.', [['lifespanFlat', 30], ['hpRegenFlat', 25], ['farmingSpeedPct', 40]], [{ root: ['wood'] }]),
  p('oceanVein', 4, 'Ocean Vein Body', '🌊', 'Meridians wide as a sea, filling without seeming to try.', [['maxQiFlat', 300], ['qiRegenFlat', 15], ['cultivationPct', 15]], [{ root: ['water', 'ice'] }]),

  // 5 · Heaven: the innate bodies, and the Heavenly Thunder Body anyone who has lived to be struck may take.
  p('heavenlyThunder', 5, 'Heavenly Thunder Body', '⚡', 'Lightning drunk until it is the body’s own.', [['tribulationResistPct', 20], ['attackSpeedPct', 10], ['critChancePct', 5]]),
  innate('nineYangBody', '☀️', [{ root: ['fire'] }]),
  innate('frostYinBody', '🌙', [{ root: ['water', 'ice'] }]),
  p('fiveElements', 5, 'Five Elements Body', '🖐️', 'Five elements turning in balance, each feeding the next.', [['cultivationPct', 15], ['maxHpPct', 15], ['insightPct', 10]], [{ roots: 3 }]),
  innate('innateSwordBody', '🗡️', [], true),
  innate('myriadPoisonBody', '🧪', [], true),
  innate('spiritPupil', '👁️', [], true),
  // Heaven-jealous (stage 52): the Dao comes too easily to it, and heaven counts that against it.
  innate('heavenSpeakingBody', '🗨️', [], true, true),
  // Bodies with a price (stage 54): born to, never chosen, and left behind with their price at King.
  innate('candlewickBody', '🕯️', [], true),
  innate('hairlineJadeMeridians', '🪨', [], true),
  innate('dryRiverbedMeridians', '🏜️', [], true),
  innate('openPoreBody', '🫧', [], true),
  innate('illStarred', '🌑', [], true),
  innate('tyrantsFrame', '🦬', [], true),
  // Secret bodies (stage 54, Release 2): earned by a deed across lives, chosen at birth, never rolled.
  ...SECRET_BODIES.map(
    (b): RankedPhysiqueDef => ({ id: b.id, name: b.name, rank: HEAVEN_RANK, icon: b.icon, description: b.description, modifiers: withShares(b.modifiers, 18), requires: [], innateOnly: true, heavenJealous: b.heavenJealous || undefined, secret: true }),
  ),

  // 6 · King
  p('stormKing', 6, 'Storm King Body', '🌪️', 'Wind and thunder answer it before it asks.', [['attackSpeedPct', 12], ['evasionFlat', 60], ['accuracyFlat', 40]]),
  p('swordKing', 6, 'Sword King Physique', '⚔️', 'The whole body a sword, and every other blade bows to it.', [['swordIntentGainPct', 100], ['attackPct', 20], ['critChancePct', 6]], [{ path: 'jian' }]),
  p('flameSovereign', 6, 'Flame Sovereign Body', '🔥', 'Fire that obeys, and burns what it is told to.', [['attackPct', 18], ['bloodQiGainPct', 60], ['maxHpPct', 15]], [{ root: ['fire'] }]),
  p('frostMonarch', 6, 'Frost Monarch Physique', '❄️', 'Cold that rules: a soul that will not bend, qi that will not boil.', [['soulDefenseFlat', 20], ['qiShieldFlat', 200], ['stabilityPct', 25]], [{ root: ['ice', 'water'] }]),

  // 7 · Emperor
  p('dragonEmperor', 7, 'Dragon Emperor Physique', '🐉', 'A dragon’s blood and a dragon’s appetite for qi.', [['maxHpPct', 30], ['attackPct', 20], ['maxQiFlat', 400]]),
  p('phoenixEmperor', 7, 'Phoenix Emperor Body', '🐦‍🔥', 'Burns, and rises from its own ash.', [['hpRegenFlat', 40], ['lifespanFlat', 40], ['bloodQiGainPct', 50]], [{ root: ['fire'] }, { was: ['nineYangBody', 'flameSovereign'] }]),
  p('imperialStar', 7, 'Imperial Star Physique', '🌟', 'Born under a ruling star, and lucky with it.', [['cultivationPct', 20], ['insightPct', 15], ['luckFlat', 4]], [{ dao: 'fate', level: 1 }, { dao: 'light', level: 3 }]),
  p('myriadBeastEmperor', 7, 'Myriad Beast Emperor Body', '🦁', 'Every beast knows its sovereign by the smell of it.', [['attackPct', 15], ['maxHpPct', 20], ['pathXpPct', 20]], [{ beasts: 3 }]),

  // 8 · Saint
  p('stainlessSaint', 8, 'Stainless Saint Body', '🤍', 'Nothing clings to it: not poison, not doubt.', [['insightPct', 25], ['toxicityThreshold', 120], ['heartDemonResist', 15]]),
  p('heavenlySwordSaint', 8, 'Heavenly Sword Saint Physique', '🗡️', 'A sword that has understood why it cuts.', [['swordIntentGainPct', 150], ['critChancePct', 8], ['insightPct', 10]], [{ path: 'jian' }, { dao: 'sword', level: 3 }]),
  p('samsaraSaint', 8, 'Samsara Saint Body', '♾️', 'Remembers more of its lives than it should.', [['insightPct', 20], ['lifespanFlat', 50], ['pathXpPct', 15]], [{ dao: 'samsara', level: 1 }, { lives: 2 }]),
  p('lotusSaint', 8, 'Lotus Saint Physique', '🪷', 'A lotus out of the mud: pure, and steady on the water.', [['stabilityPct', 40], ['turbulenceDecayPct', 60], ['heartDemonResist', 20]], [{ dao: 'life', level: 2 }, { dao: 'wood', level: 4 }]),

  // 9 · Immortal
  p('eternalYouth', 9, 'Eternal Youth Immortal Body', '🌸', 'Time passes it by on the other side of the road.', [['lifespanFlat', 100], ['hpRegenFlat', 50]]),
  p('undyingImmortal', 9, 'Undying Immortal Physique', '💀', 'Has been dead, and did not care for it.', [['maxHpPct', 40], ['lifestealPct', 5], ['hpRegenFlat', 60]], [{ dao: 'death', level: 2 }, { dao: 'blood', level: 4 }]),
  p('voidwalker', 9, 'Voidwalker Immortal Body', '🌌', 'Steps through the places between places.', [['evasionFlat', 100], ['attackSpeedPct', 12], ['soulDefenseFlat', 25]], [{ dao: 'void', level: 1 }, { dao: 'space', level: 1 }]),
  p('celestialImmortal', 9, 'Celestial Immortal Physique', '☁️', 'Heaven’s own qi, breathed as air.', [['cultivationPct', 25], ['maxQiFlat', 600], ['qiRegenFlat', 30]], [{ dao: 'heaven', level: 1 }]),

  // 10 · Divine
  p('heavenlyPunishment', 10, 'Heavenly Punishment Body', '⚖️', 'Heaven’s judgement, carried in a body.', [['tribulationResistPct', 25], ['attackPct', 25], ['critChancePct', 8]]),
  p('sunGod', 10, 'Sun God Physique', '🌞', 'The sun’s authority: it burns, and it is obeyed.', [['attackPct', 30], ['bloodQiGainPct', 80]], [{ dao: 'sun', level: 1 }, { root: ['fire'] }]),
  p('moonGod', 10, 'Moon God Physique', '🌕', 'The moon’s authority over tides, sleep and the soul.', [['cultivationPct', 25], ['soulDefenseFlat', 30]], [{ dao: 'moon', level: 1 }, { root: ['water', 'ice'] }]),
  p('divineCreation', 10, 'Divine Creation Body', '✨', 'What its hands make, the world keeps.', [['craftQualityFlat', 15], ['skillXpPct', 30], ['insightPct', 15]], [{ dao: 'creation', level: 2 }]),

  // 11 · Primordial
  p('primordialDragon', 11, 'Primordial Dragon Body', '🐲', 'The first dragon, before there were names for things.', [['maxHpPct', 45], ['attackPct', 30]]),
  p('originSpirit', 11, 'Origin Spirit Physique', '🔆', 'A spirit from where spirits come from.', [['insightPct', 30], ['cultivationPct', 25]], [{ dao: 'origin', level: 1 }]),
  p('primordialYinYang', 11, 'Primordial Yin–Yang Body', '☯️', 'Yin and yang as they were before they parted.', [['cultivationPct', 20], ['stabilityPct', 40], ['maxQiFlat', 800]], [{ dao: 'taiji', level: 1 }, { was: ['nineYangBody', 'frostYinBody'] }]),
  p('worldGenesis', 11, 'World Genesis Physique', '🌍', 'A small world turning inside the body.', [['lifespanFlat', 120], ['insightPct', 20], ['farmingYieldPct', 50]], [{ dao: 'world', level: 1 }]),

  // 12 · Chaos
  p('primordialChaos', 12, 'Primordial Chaos Body', '🌑', 'Chaos before order, held in one body.', [['attackPct', 30], ['maxHpPct', 30], ['cultivationPct', 20]]),
  p('chaosDevouring', 12, 'Chaos Devouring Physique', '🕳️', 'Eats what it strikes, and grows on it.', [['lifestealPct', 8], ['bloodQiGainPct', 100], ['attackPct', 25]], [{ dao: 'chaos', level: 2 }]),
  p('chaosCreation', 12, 'Chaos Creation Body', '🌋', 'Makes order out of chaos, as the first world was made.', [['craftQualityFlat', 20], ['insightPct', 30], ['skillXpPct', 30]], [{ dao: 'creation', level: 4 }]),
  p('boundlessChaos', 12, 'Boundless Chaos Physique', '♒', 'No edge to it anywhere.', [['maxQiFlat', 1000], ['qiRegenFlat', 50], ['evasionFlat', 120]], [{ dao: 'infinity', level: 1 }]),

  // 13 · Transcendent
  p('absoluteOrigin', 13, 'Absolute Origin Body', '⭕', 'Back to where everything began, and past it.', [['cultivationPct', 30], ['maxHpPct', 30], ['lifespanFlat', 150]]),
  p('infiniteDao', 13, 'Infinite Dao Body', '📿', 'Every Dao it has mastered runs through it at once.', [['insightPct', 40], ['cultivationPct', 30]], [{ mastered: 5 }]),
  p('beyondHeaven', 13, 'Beyond-Heaven Physique', '🌠', 'Heaven no longer has anything to say to it.', [['tribulationResistPct', 25], ['attackPct', 35], ['maxHpPct', 35]], [{ dao: 'heaven', level: 5 }]),
  p('myriadDaosUnity', 13, 'Myriad Daos Unity Physique', '🕸️', 'Ten thousand Daos made one.', [['insightPct', 50], ['attackPct', 25], ['maxHpPct', 25]], [{ mastered: 10 }]),
];

export const RANKED_BY_ID: Record<string, RankedPhysiqueDef> = Object.fromEntries(RANKED_PHYSIQUES.map((d) => [d.id, d]));

/** The body you have when nothing else is said: a Mortal's. */
export const ORDINARY_BODY = 'ordinaryBody';

export function physiquesOfRank(rank: number): RankedPhysiqueDef[] {
  return RANKED_PHYSIQUES.filter((d) => d.rank === rank);
}

/** Born Tempered rather than Mortal, when heaven gives no innate body. */
export const BORN_TEMPERED_CHANCE = 0.25;

/**
 * Tempering progress to a rank's trial: its minutes of 20 s sessions, at what a session gives at
 * the rank's realm (engine/systems/physique.ts, progressPerSession). A higher realm, or the Quan
 * path, gets there sooner.
 */
export function rankProgressNeeded(rank: number): number {
  const r = rankDef(rank);
  return Math.round(r.minutes * 3 * (1 + r.realmReq * 0.5));
}

/**
 * A rank whose realm is already behind you is caught up on, not fought for: this share of the
 * tempering, no trial materials, and a trial that cannot fail. You still choose its physique. So a
 * cultivator who comes to the body late (a save from before the ranks, or a life that put it off)
 * climbs back to its realm in an evening or two, without being handed the ranks for nothing.
 */
export const CATCH_UP_SHARE = 0.25;
