import type { ModifierKey, PathId } from './types';

/**
 * Body methods (the owner, 2026-10-16: a cultivator holds one core scripture, one body method and one
 * soul method). The catalogue's body refinement arts (docs/TECHNIQUES.md, section 3), held on the
 * Physique page as the way the body is tempered. Each is learned from the same scroll as its art for
 * the fist path (data/catalogueArts.ts), so one scroll gives the art and the method, on any path.
 * What it gives grows with your body's rank (data/physiqueRanks.ts), from Mortal to Transcendent.
 */
export interface BodyMethodDef {
  techniqueId: string;
  /** What it gives at each rank of the body. */
  perRank: [ModifierKey, number][];
  line: string;
  /**
   * A path's own method (roadmap stage 64), learned from its own scroll rather than with an art:
   * its name, the realm it belongs to, its path, its style and what it costs (`perRank` negatives).
   * On its own path it gives everything; on another, PATH_METHOD_OFF_PATH of it, drawback and all.
   */
  own?: { name: string; realm: number; path: PathId; style: 'guard' | 'berserk' | 'counter'; drawback: [ModifierKey, number][]; source: 'boss' | 'pavilion' };
}

/** A path method held on another path gives this share of itself (roadmap stage 64). */
export const PATH_METHOD_OFF_PATH = 0.5;

export const BODY_METHODS: BodyMethodDef[] = [
  { techniqueId: 'cat_quan_ironReedConditioning', perRank: [['maxHpPct', 1.2]], line: 'A body that bends and does not break.' },
  { techniqueId: 'cat_quan_bronzeBellBodyArt', perRank: [['maxHpPct', 1], ['heartDemonResist', 0.6]], line: 'Skin and muscle that ring like bronze under a blow.' },
  { techniqueId: 'cat_quan_jadeMarrowWashingScripture', perRank: [['maxHpPct', 1], ['lifestealPct', 0.25]], line: 'Marrow washed clean, and a body that mends itself.' },
  { techniqueId: 'cat_quan_hundredBeastsSinewCanon', perRank: [['attackSpeedPct', 1.2], ['maxHpPct', 0.6]], line: 'The sinews of a hundred beasts, and their quickness.' },
  { techniqueId: 'cat_quan_mountainCarryingTitanArt', perRank: [['attackPct', 1.4], ['maxHpPct', 0.8]], line: 'Strength enough to carry a mountain, and a stance it cannot move.' },
  { techniqueId: 'cat_quan_thunderForgedMeridianBody', perRank: [['attackPct', 1.2], ['tribulationResistPct', 1.2]], line: 'Meridians tempered by lightning, and no longer afraid of it.' },
  { techniqueId: 'cat_quan_crimsonFurnaceBloodScripture', perRank: [['maxHpPct', 1.6], ['bloodQiGainPct', 2]], line: 'Blood refined into a reserve the body can burn.' },
  { techniqueId: 'cat_quan_diamondLotusSaintBody', perRank: [['maxHpPct', 1.8], ['critChancePct', 0.4]], line: 'Hard as diamond outside, flowing as water within.' },
  { techniqueId: 'cat_quan_ashRebirthBodyCanon', perRank: [['maxHpPct', 1.5], ['lifestealPct', 0.4]], line: 'Flesh that rebuilds itself from what it has stored.' },
  { techniqueId: 'cat_quan_worldBearingPrimordialFrame', perRank: [['maxHpPct', 2], ['attackPct', 1.2]], line: 'A frame that can bear the weight of a world.' },
  // The later chapters (technique overhaul, release 5, 2026-11-12): side by side with the old, each
  // a different body more than a stronger one, since a method's strength stops at Dao Ancestor's grade.
  { techniqueId: 'cat_quan_goldenBodyOfAHundredForgings', perRank: [['maxHpPct', 1.6], ['heartDemonResist', 0.8]], line: 'A body hammered until it rings like gold.' },
  { techniqueId: 'cat_quan_venerableDragonElephantFrame', perRank: [['attackPct', 1.6], ['maxHpPct', 1]], line: 'The strength of a dragon and the weight of an elephant.' },
  { techniqueId: 'cat_quan_ancestralBloodFurnace', perRank: [['maxHpPct', 1.4], ['bloodQiGainPct', 2.5]], line: 'Blood that burns like a furnace and feeds on the fight.' },
  { techniqueId: 'cat_quan_fateDefyingBoneCanon', perRank: [['maxHpPct', 2], ['tribulationResistPct', 1]], line: 'Bones that no longer hold to what was written for them.' },
  { techniqueId: 'cat_quan_primordialGiantsBody', perRank: [['attackPct', 1.8], ['maxHpPct', 0.8]], line: 'The giant every body remembers, awake.' },
  { techniqueId: 'cat_quan_chaosTemperedFlesh', perRank: [['maxHpPct', 1.6], ['lifestealPct', 0.5]], line: 'Flesh tempered in chaos, quick to close its wounds.' },
  { techniqueId: 'cat_quan_originMarrowRebirth', perRank: [['maxHpPct', 1.8], ['heartDemonResist', 1.2]], line: 'Marrow returned to its first purity.' },
  { techniqueId: 'cat_quan_genesisStarBody', perRank: [['attackPct', 1.4], ['critChancePct', 0.6]], line: 'Meridians that burn with gathered starlight.' },
  { techniqueId: 'cat_quan_boundlessVajraBody', perRank: [['maxHpPct', 2.4], ['attackPct', 0.8]], line: 'A body without an edge to break.' },
  { techniqueId: 'cat_quan_abyssForgedSinews', perRank: [['attackSpeedPct', 1.6], ['attackPct', 1]], line: 'Sinews from the deep, quick as a snapping cable.' },
  { techniqueId: 'cat_quan_eternalUndyingFrame', perRank: [['maxHpPct', 2.2], ['lifestealPct', 0.5]], line: 'A frame that takes back what the world takes from it.' },
  // A body for each path (roadmap stage 64, Adorian): one method of its own for each of the fourteen
  // paths that had none. Each has a drawback, scaled with the body like the rest.
  { techniqueId: 'pm_jian_swordSpineTempering', perRank: [['attackPct', 1.2], ['critChancePct', 0.4]], line: 'A spine tempered straight as a blade: each blow taken is answered.', own: { name: 'Sword-Spine Tempering', realm: 3, path: 'jian', style: 'counter', drawback: [['maxHpPct', -0.5]], source: 'boss' } },
  { techniqueId: 'pm_dao_bloodEdgeBody', perRank: [['attackPct', 1.8]], line: 'The lower the blood runs, the harder the edge bites.', own: { name: 'Blood-Edge Body', realm: 4, path: 'dao', style: 'berserk', drawback: [['hpRegenPct', -1.5]], source: 'boss' } },
  { techniqueId: 'pm_qiang_ironShaftStance', perRank: [['maxHpPct', 1.4], ['physiquePct', 0.8]], line: 'Feet planted, shaft braced: the first charge breaks on you.', own: { name: 'Iron-Shaft Stance', realm: 2, path: 'qiang', style: 'guard', drawback: [['attackSpeedPct', -0.4]], source: 'pavilion' } },
  { techniqueId: 'pm_gun_mountainPoleFrame', perRank: [['maxHpPct', 1.8]], line: 'A frame like a carrying pole: it bends under a mountain and does not snap.', own: { name: 'Mountain-Pole Frame', realm: 2, path: 'gun', style: 'guard', drawback: [['critChancePct', -0.3]], source: 'pavilion' } },
  { techniqueId: 'pm_bian_coilingSerpentSinew', perRank: [['evasionPct', 1.2], ['attackSpeedPct', 0.6]], line: 'Sinews that coil and strike back from where the blow missed.', own: { name: 'Coiling Serpent Sinew', realm: 4, path: 'bian', style: 'counter', drawback: [['maxHpPct', -0.4]], source: 'boss' } },
  { techniqueId: 'pm_shan_windBoneLightness', perRank: [['attackSpeedPct', 1], ['evasionPct', 0.8]], line: 'Bones light as a fan’s ribs, and as quick.', own: { name: 'Wind-Bone Lightness', realm: 3, path: 'shan', style: 'counter', drawback: [['physiquePct', -0.6]], source: 'boss' } },
  { techniqueId: 'pm_gong_drawnStringBack', perRank: [['critChancePct', 0.6], ['accuracyPct', 1]], line: 'A back that holds the string at full draw for as long as it takes.', own: { name: 'Drawn-String Back', realm: 2, path: 'gong', style: 'berserk', drawback: [['physiquePct', -0.5]], source: 'pavilion' } },
  { techniqueId: 'pm_kuilei_threadHandDiscipline', perRank: [['maxHpPct', 1.2], ['qiShieldPct', 1]], line: 'Hands that never let go of the threads, so the puppets stand between you and the blow.', own: { name: 'Thread-Hand Discipline', realm: 3, path: 'kuilei', style: 'guard', drawback: [['attackPct', -0.4]], source: 'boss' } },
  { techniqueId: 'pm_hua_inkWashedSkin', perRank: [['maxHpPct', 1], ['hpRegenPct', 1.6]], line: 'Skin washed in ink: a wound is painted over before it is felt.', own: { name: 'Ink-Washed Skin', realm: 3, path: 'hua', style: 'guard', drawback: [['attackSpeedPct', -0.4]], source: 'boss' } },
  { techniqueId: 'pm_shu_brushBoneWrit', perRank: [['physiquePct', 1.2], ['accuracyPct', 0.8]], line: 'Every stroke laid on a foe is a word written into your own bones.', own: { name: 'Brush-Bone Writ', realm: 2, path: 'shu', style: 'counter', drawback: [['evasionPct', -0.4]], source: 'pavilion' } },
  { techniqueId: 'pm_soul_shellOfTheQuietMind', perRank: [['soulDefensePct', 1.4], ['maxHpPct', 0.8]], line: 'A body that keeps the mind quiet, and so takes the soul’s blows on itself.', own: { name: 'Shell of the Quiet Mind', realm: 4, path: 'soul', style: 'guard', drawback: [['temperingPct', -1]], source: 'boss' } },
  { techniqueId: 'pm_spell_fivePhaseVessel', perRank: [['qiShieldPct', 1.2], ['maxQiPct', 0.8]], line: 'A body that holds all five phases, so none of them can break it.', own: { name: 'Five-Phase Vessel', realm: 4, path: 'spell', style: 'counter', drawback: [['maxHpPct', -0.4]], source: 'boss' } },
  { techniqueId: 'pm_poison_hundredVenomBody', perRank: [['attackPct', 1.2], ['toxicityThreshold', 1]], line: 'Blood that has drunk a hundred venoms and asks for more.', own: { name: 'Hundred-Venom Body', realm: 3, path: 'poison', style: 'berserk', drawback: [['hpRegenPct', -1.2]], source: 'boss' } },
  { techniqueId: 'pm_formation_arrayAnchoredStance', perRank: [['maxHpPct', 1.2], ['physiquePct', 1]], line: 'Stand inside your own array and the ground itself holds you up.', own: { name: 'Array-Anchored Stance', realm: 2, path: 'formation', style: 'guard', drawback: [['evasionPct', -0.5]], source: 'pavilion' } },
];

export const BODY_METHOD_BY: Record<string, BodyMethodDef> = Object.fromEntries(BODY_METHODS.map((m) => [m.techniqueId, m]));

/** The paths' own methods (roadmap stage 64). */
export const PATH_METHODS = BODY_METHODS.filter((m) => m.own);
