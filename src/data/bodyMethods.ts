import type { ModifierKey } from './types';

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
}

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
];

export const BODY_METHOD_BY: Record<string, BodyMethodDef> = Object.fromEntries(BODY_METHODS.map((m) => [m.techniqueId, m]));
