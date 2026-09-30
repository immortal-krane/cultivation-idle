import type { ItemQty } from './types';

// Spirit Vein Territory (灵脉). See docs/SPEC.md (M13) §5.
//
// Veins are where the earth's qi runs close enough to the surface to be worth killing over. Every
// sect in the region holds some. Once you have a sect of your own, you can take them, and then you
// have to hold them, which is the harder half.

export interface VeinDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  /** How rich it is. Drives income and how hard it is to take. */
  grade: number;
  /** Which of the six old sects holds it at the start. */
  heldBy: string;
  /** Daily yield when you hold it. */
  stonesPerDay: number;
  materialsPerDay: ItemQty[];
  /** Your own cultivation, while it is yours. */
  cultivationPct: number;
}

export const VEINS: VeinDef[] = [
  {
    id: 'coldPine',
    name: 'Cold Pine Hollow',
    icon: '🌲',
    description: 'A shallow vein under a pine wood. The smallest holding worth a name, and the one everyone starts a war over.',
    grade: 1,
    heldBy: 'azureCloud',
    stonesPerDay: 900,
    materialsPerDay: [{ itemId: 'spirit_jade', qty: 2 }],
    cultivationPct: 3,
  },
  {
    id: 'emberVent',
    name: 'The Ember Vents',
    icon: '🌋',
    description: 'Earth fire breaches the rock here. Alchemists pay for the right to sit beside it.',
    grade: 2,
    heldBy: 'hundredPills',
    stonesPerDay: 1_800,
    materialsPerDay: [{ itemId: 'scorch_iron', qty: 2 }, { itemId: 'flame_lily', qty: 3 }],
    cultivationPct: 5,
  },
  {
    id: 'beastHollow',
    name: 'Beastcall Hollow',
    icon: '🐾',
    description: 'Spirit beasts come here to den. The qi is thick and so is the risk.',
    grade: 2,
    heldBy: 'myriadBeast',
    stonesPerDay: 1_700,
    materialsPerDay: [{ itemId: 'beast_core_2', qty: 1 }],
    cultivationPct: 5,
  },
  {
    id: 'thunderTerrace',
    name: 'The Thunder Terrace',
    icon: '⚡',
    description: 'Lightning strikes the same stone here, every storm, and has for a very long time.',
    grade: 3,
    heldBy: 'heavenlyThunder',
    stonesPerDay: 3_200,
    materialsPerDay: [{ itemId: 'thunder_crystal', qty: 2 }, { itemId: 'thunderwood_bark', qty: 1 }],
    cultivationPct: 8,
  },
  {
    id: 'ninefoldArray',
    name: 'The Ninefold Array Field',
    icon: '🔯',
    description: 'Somebody laid a formation across this vein before the sects existed. It is still running.',
    grade: 3,
    heldBy: 'nineStar',
    stonesPerDay: 3_000,
    materialsPerDay: [{ itemId: 'earth_marrow_crystal', qty: 2 }],
    cultivationPct: 8,
  },
  {
    id: 'bloodPool',
    name: 'The Blood Pool',
    icon: '🌑',
    description: 'The qi here is rich and wrong. The Palace has held it for two centuries and nobody asks how.',
    grade: 4,
    heldBy: 'bloodMoon',
    stonesPerDay: 5_400,
    materialsPerDay: [{ itemId: 'golden_essence_ore', qty: 2 }, { itemId: 'bloodvine', qty: 4 }],
    cultivationPct: 11,
  },
];

export const VEIN_BY_ID: Record<string, VeinDef> = Object.fromEntries(VEINS.map((v) => [v.id, v]));

/** What it takes to hold a vein against the sect that wants it back. */
export function veinDefenceRequired(grade: number): number {
  return Math.round(260 * Math.pow(2.1, grade));
}

/** And what it takes to take it in the first place. */
export function veinAssaultRequired(grade: number): number {
  return Math.round(veinDefenceRequired(grade) * 1.35);
}

/** Days between one attempt to retake a vein and the next. */
export const RECLAIM_INTERVAL_DAYS = 18;

/** Taking a vein by force is remembered. */
export const SEIZE_KARMA = -8;

/** Losing a vein costs you the disciples who were standing on it. */
export const LOSS_DISCIPLE_CHANCE = 0.4;
