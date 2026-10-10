import type { ItemQty, Modifier, RootGrade } from './types';

// Founding your own sect, unlocked at Nascent Soul. See docs/SPEC.md (M9) §2.

/** The realm index you must reach before the old sects will take you seriously. */
export const FOUND_REALM_REQ = 4; // Nascent Soul
export const FOUND_COST = 50_000;

export interface HallDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  /** What each level buys, written for the player. */
  effect: string;
  baseCost: number;
  /** Materials for the first level. Scales with level. */
  baseInputs: ItemQty[];
}

export const HALLS: HallDef[] = [
  {
    id: 'discipleHall',
    name: 'Disciple Hall',
    icon: '🏯',
    description: 'Where those who come to you are housed, fed and given a name in the register.',
    effect: '+4 disciples, and they arrive sooner',
    baseCost: 12_000,
    baseInputs: [{ itemId: 'spirit_jade', qty: 20 }],
  },
  {
    id: 'scripturePavilion',
    name: 'Scripture Pavilion',
    icon: '📜',
    description: 'Copied manuals, stacked to the rafters. Disciples read here until they stop being disciples.',
    effect: '+20% disciple cultivation speed',
    baseCost: 15_000,
    baseInputs: [{ itemId: 'spirit_jade', qty: 15 }, { itemId: 'thunderwood_bark', qty: 5 }],
  },
  {
    id: 'alchemyHall',
    name: 'Alchemy Hall',
    icon: '⚗️',
    description: 'Furnaces kept lit at all hours. The smell never quite leaves the stone.',
    effect: 'Produces pills each day',
    baseCost: 18_000,
    baseInputs: [{ itemId: 'scorch_iron', qty: 10 }, { itemId: 'spirit_jade', qty: 10 }],
  },
  {
    id: 'treasureVault',
    name: 'Treasure Vault',
    icon: '🏛️',
    description: 'Tribute, spoils and dues. A sect that cannot pay its disciples does not keep them.',
    effect: 'Produces spirit stones each day',
    baseCost: 20_000,
    baseInputs: [{ itemId: 'black_iron', qty: 8 }],
  },
  {
    id: 'guardianFormation',
    name: 'Guardian Formation',
    icon: '🛡️',
    description: 'Arrays sunk into the mountain itself. The old sects will test them.',
    effect: 'Holds the gate against raids, and every guard counts 15% more a level',
    baseCost: 22_000,
    baseInputs: [{ itemId: 'earth_marrow_crystal', qty: 10 }, { itemId: 'spirit_jade', qty: 20 }],
  },
  {
    id: 'spiritVein',
    name: 'Spirit Vein',
    icon: '💠',
    description: 'The reason you chose this mountain. Dig deep enough and the earth breathes qi.',
    effect: '+6% your own cultivation, and the vein sometimes yields a treasure',
    baseCost: 30_000,
    baseInputs: [{ itemId: 'earth_marrow_crystal', qty: 15 }, { itemId: 'golden_essence_ore', qty: 5 }],
  },
];

export const HALL_BY_ID: Record<string, HallDef> = Object.fromEntries(HALLS.map((h) => [h.id, h]));
export const MAX_HALL_LEVEL = 5;

/** Cost of taking a hall from `level` to `level + 1`. */
export function hallUpgradeCost(hall: HallDef, level: number): number {
  return Math.round(hall.baseCost * Math.pow(1.85, level));
}

export function hallUpgradeInputs(hall: HallDef, level: number): ItemQty[] {
  return hall.baseInputs.map((i) => ({ itemId: i.itemId, qty: i.qty * (level + 1) }));
}

export interface SpecialtyDef {
  id: string;
  name: string;
  description: string;
  modifiers: Modifier[];
}

/** Chosen once, at founding. It shapes what your sect is known for. */
export const SPECIALTIES: SpecialtyDef[] = [
  {
    id: 'sword',
    name: 'Sword Hall',
    description: 'One edge, drawn ten thousand times.',
    modifiers: [{ key: 'attackPct', value: 12 }, { key: 'critChancePct', value: 4 }],
  },
  {
    id: 'pill',
    name: 'Pill Gate',
    description: 'The furnaces never cool, and neighbours come to buy.',
    modifiers: [{ key: 'craftQualityFlat', value: 8 }, { key: 'skillXpPct', value: 12 }],
  },
  {
    id: 'body',
    name: 'Stone Body Temple',
    description: 'Disciples are made to carry stone up the mountain before they are taught anything.',
    modifiers: [{ key: 'maxHpPct', value: 15 }, { key: 'physiqueFlat', value: 20 }],
  },
  {
    id: 'talisman',
    name: 'Cinnabar Pavilion',
    description: 'Paper, ink and a steady hand outlast most swords.',
    modifiers: [{ key: 'skillSpeedPct', value: 14 }, { key: 'qiShieldFlat', value: 30 }],
  },
  {
    id: 'seclusion',
    name: 'Cloud Seclusion',
    description: 'Few disciples, little noise, and a great deal of cultivation.',
    modifiers: [{ key: 'cultivationPct', value: 14 }, { key: 'insightPct', value: 10 }],
  },
];

export const SPECIALTY_BY_ID: Record<string, SpecialtyDef> = Object.fromEntries(
  SPECIALTIES.map((s) => [s.id, s]),
);

export type Duty = 'gathering' | 'guarding' | 'alchemy' | 'cultivating';

export const DUTIES: { id: Duty; name: string; description: string }[] = [
  { id: 'gathering', name: 'Gathering', description: 'Brings back herbs and ore.' },
  { id: 'guarding', name: 'Guarding', description: 'Stands the walls. Counts when a raid comes.' },
  { id: 'alchemy', name: 'Alchemy', description: 'Works the furnaces. More pills each day.' },
  { id: 'cultivating', name: 'Cultivating', description: 'Produces nothing, and grows twice as fast.' },
];

export const REPUTATION_TIERS = [
  { min: 0, name: 'Unknown', description: 'A name on a mountain nobody has walked up.' },
  { min: 150, name: 'Minor Sect', description: 'The nearest town knows who you are.' },
  { min: 600, name: 'Notable Sect', description: 'Invitations arrive. So do challenges.' },
  { min: 1800, name: 'Great Sect', description: 'The old six count you among them, unwillingly.' },
  { min: 5000, name: 'Dominant Sect', description: 'What you decide, the region follows.' },
];

export function reputationTier(rep: number): { index: number; name: string; description: string } {
  let i = 0;
  for (let k = 0; k < REPUTATION_TIERS.length; k++) if (rep >= REPUTATION_TIERS[k].min) i = k;
  return { index: i, ...REPUTATION_TIERS[i] };
}

/** Talent of a recruit, reusing the spirit root grades the player already understands. */
export const RECRUIT_GRADE_WEIGHTS: { grade: RootGrade; weight: number }[] = [
  { grade: 'pseudo', weight: 30 },
  { grade: 'mixed', weight: 28 },
  { grade: 'human', weight: 25 },
  { grade: 'earth', weight: 12 },
  { grade: 'variant', weight: 3 },
  { grade: 'heavenly', weight: 1 },
];

export const DISCIPLE_SURNAMES = [
  'Li', 'Wang', 'Zhang', 'Chen', 'Yang', 'Zhao', 'Huang', 'Zhou', 'Wu', 'Xu',
  'Sun', 'Ma', 'Zhu', 'Hu', 'Guo', 'Lin', 'He', 'Gao', 'Luo', 'Song',
];

export const DISCIPLE_GIVEN = [
  'Yun', 'Xue', 'Feng', 'Lan', 'Shan', 'Hai', 'Ming', 'Qing', 'Zhen', 'Ruo',
  'Jing', 'Yan', 'Bai', 'Mo', 'Tian', 'Ling', 'Wei', 'Rong', 'Shu', 'Xing',
  'Jian', 'Yu', 'Nian', 'Cang', 'Hong', 'Zi', 'Chun', 'Yao', 'Kun', 'Sheng',
];

/** The highest realm a sect disciple climbs to on their own (index into REALMS). */
export const DISCIPLE_MAX_REALM = 5;

/**
 * A disciple of your own lineage, taught by hand, who graduates into your sect (lineage.ts). They
 * arrive this loyal: they knelt to you before there was a sect to join.
 */
export const GRADUATE_LOYALTY = 90;
/** They must have broken through under your teaching at least once to be worth sending. */
export const GRADUATE_MIN_REALM = 1;

/** Disciple cap and recruitment both come from the Disciple Hall. */
export function discipleCap(discipleHallLevel: number): number {
  return discipleHallLevel * 4;
}

/** Days between recruits, before reputation shortens the wait. */
export function recruitIntervalDays(discipleHallLevel: number, rep: number): number {
  if (discipleHallLevel < 1) return Infinity;
  const base = 9 - discipleHallLevel;
  return Math.max(2, base - reputationTier(rep).index);
}

/** A disciple's worth at a duty, from realm and talent. */
export function discipleOutput(realmIndex: number, grade: RootGrade): number {
  const talent = { pseudo: 0.6, mixed: 0.8, human: 1, earth: 1.4, variant: 1.8, heavenly: 2.4 }[grade];
  return (realmIndex + 1) * talent;
}

/**
 * How hard a raid hits, given how much you are worth robbing. It levels off: past a point the old
 * sects send their best, and there is no one better to send. It used to climb with reputation for
 * ever, and since every disciple adds reputation, a full sect drew raids three times stronger than
 * any gate could be, and a player with every guard and the formation at its height lost them all.
 */
export function raidPower(rep: number): number {
  return Math.round(40 + RAID_POWER_CEILING * (1 - Math.exp(-rep / 2000)));
}
export const RAID_POWER_CEILING = 1100;
/** A raid lands anywhere from a quarter weaker to a quarter stronger than its power. */
export const RAID_SWING = 0.25;

/** What one disciple on guarding duty adds to the gate, before the formation strengthens it. */
export function guardStrength(realmIndex: number, grade: RootGrade): number {
  return discipleOutput(realmIndex, grade) * 12;
}

/**
 * The gate a raid has to break: the formation's arrays plus everyone on the walls, and the
 * formation makes every guard count for more (15% a level). At its height, with a third of a full
 * sect guarding, it holds against the strongest raid; the formation alone holds through Great Sect.
 */
export function gateStrength(formationLevel: number, guards: number): number {
  return Math.round((formationLevel * 90 + guards) * (1 + formationLevel * 0.15));
}

/**
 * A raid met in person (Roadmap stage 3). One sighted on the road reaches the gate a day later,
 * four minutes, which is the time there is to go and meet it; unmet by then, or sighted while you
 * were away or sealed in, the gate meets it alone as it always has.
 */
export const RAID_WARNING_DAYS = 1;
/** The longest a raid met in person lasts, in seconds, before the gate settles what is left of it. */
export const RAID_FIGHT_SEC = 300;
/** How many come up the road: five against a Minor Sect, one more for each tier above. */
export function raidParty(rep: number): number {
  return Math.min(8, 4 + reputationTier(rep).index);
}
/** Loyalty each disciple gains when the gate holds: more when they saw their master at it. */
export const RAID_HELD_LOYALTY = 3;
export const RAID_HELD_IN_PERSON_LOYALTY = 6;

/** Days between raids. A bigger name is hit more often. */
export function raidIntervalDays(rep: number): number {
  return Math.max(6, 24 - reputationTier(rep).index * 4);
}
