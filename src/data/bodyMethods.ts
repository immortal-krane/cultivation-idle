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
];

export const BODY_METHOD_BY: Record<string, BodyMethodDef> = Object.fromEntries(BODY_METHODS.map((m) => [m.techniqueId, m]));
