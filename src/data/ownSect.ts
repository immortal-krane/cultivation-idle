import type { ItemQty, Modifier, RootGrade } from './types';

// Founding your own sect, unlocked at Nascent Soul. See docs/SPEC.md (M9) §2.

/** The realm index you must reach before the old sects will take you seriously. */
export const FOUND_REALM_REQ = 4; // Nascent Soul
export const FOUND_COST = 50_000;

/** A season (three months of thirty days) must pass after disbanding before you can found again. */
export const DISBAND_WAIT_DAYS = 90;
/** A banquet: loyalty to every disciple at home, once in this many in-game days. */
export const BANQUET_LOYALTY = 10;
/** Reputation for each sect tournament held (systems/sectTournament.ts), up to the cap: a sect is known for its tournament, but only so far. */
export const TOURNAMENT_REPUTATION = 10;
export const TOURNAMENT_REPUTATION_CAP = 20;
/** What each lecture you give adds to your sect's renown (systems/immortal.ts), up to so many. */
export const LECTURE_REPUTATION = 15;
export const LECTURE_REPUTATION_CAP = 20;
export const BANQUET_EVERY_DAYS = 10;
/** Its price: this many kills' worth at your realm for each disciple, and never less than ten. */
export const BANQUET_KILLS_PER_DISCIPLE = 2;
/** How loyalty drifts each day on its own: up while the sect's name stands or your karma is good. */
export const LOYALTY_DRIFT_UP = 0.6;
export const LOYALTY_DRIFT_DOWN = 0.4;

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
  /** The duty that works it, for a hall that produces (the My Sect pass). */
  duty?: Duty;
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
    effect: 'Lets disciples on Alchemy duty make pills',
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
  // Halls that make something, worked by disciples on their duty (XjoeCZ asked for buildings that
  // produce; the My Sect pass, 2026-10-19). What they make follows the sect's band (SECT_BANDS).
  {
    id: 'spiritField',
    name: 'Spirit Field',
    icon: '🌾',
    description: 'Terraces cut into the mountain and watered from the vein. Disciples tend them in shifts.',
    effect: 'Herbs of the sect’s band each day, more a level, from disciples tending it',
    baseCost: 16_000,
    baseInputs: [{ itemId: 'spirit_jade', qty: 12 }, { itemId: 'jade_ginseng', qty: 10 }],
    duty: 'tending',
  },
  {
    id: 'beastGarden',
    name: 'Beast Garden',
    icon: '🐾',
    description: 'Walled glades where the sect keeps what it has tamed, and what it has not yet.',
    effect: 'Beast meat and cores of the sect’s band each day, and now and then an egg, from disciples herding it',
    baseCost: 20_000,
    baseInputs: [{ itemId: 'spirit_jade', qty: 15 }, { itemId: 'beast_core_2', qty: 6 }],
    duty: 'herding',
  },
  {
    id: 'forgeHall',
    name: 'Forge Hall',
    icon: '⚒️',
    description: 'Anvils under the cliff, and a chimney the whole valley can see.',
    effect: 'Ore and metal of the sect’s band each day, more a level, from disciples smithing in it',
    baseCost: 18_000,
    baseInputs: [{ itemId: 'black_iron', qty: 10 }, { itemId: 'iron_ore', qty: 20 }],
    duty: 'smithing',
  },
];

/** The six halls a sect was first built with, which "The Mountain Complete" counts to level 5. */
export const FIRST_HALLS = ['discipleHall', 'scripturePavilion', 'alchemyHall', 'treasureVault', 'guardianFormation', 'spiritVein'];

export const HALL_BY_ID: Record<string, HallDef> = Object.fromEntries(HALLS.map((h) => [h.id, h]));
export const MAX_HALL_LEVEL = 5;

/**
 * The grounds (Zacksterkills: expand the sect as the abode expands). Each expansion lets every hall
 * rise a level higher, houses more disciples, and lets them climb a realm further. Stones only, and
 * priced by your realm, so it stays a sink however late you come to it.
 */
export const MAX_GROUNDS = 5;
export const DISCIPLES_PER_GROUND = 2;
export function groundsCost(done: number, realm: number): number {
  const raw = 2_000 * Math.pow(4, realm) * Math.pow(3, done);
  const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(raw)) - 2));
  return Math.round(raw / p) * p;
}
/** How high a hall may rise on grounds expanded this many times. */
export function hallCap(grounds: number): number {
  return MAX_HALL_LEVEL + grounds;
}

/** Cost of taking a hall from `level` to `level + 1`. */
export function hallUpgradeCost(hall: HallDef, level: number, realm = 4): number {
  // The levels past the first five, opened by the grounds, are priced by your realm as the grounds
  // are: a mortal sum for an immortal's hall was no price at all.
  const late = level >= MAX_HALL_LEVEL ? Math.pow(4, Math.max(0, realm - 4)) : 1;
  return Math.round(hall.baseCost * Math.pow(1.85, level) * late);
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

export type Duty = 'gathering' | 'guarding' | 'alchemy' | 'cultivating' | 'tending' | 'herding' | 'smithing';

export const DUTIES: { id: Duty; name: string; description: string }[] = [
  { id: 'gathering', name: 'Gathering', description: 'Brings back herbs and ore.' },
  { id: 'guarding', name: 'Guarding', description: 'Stands the walls. Counts when a raid comes.' },
  { id: 'alchemy', name: 'Alchemy', description: 'Works the furnaces. More pills each day.' },
  { id: 'cultivating', name: 'Cultivating', description: 'Produces nothing, and grows twice as fast.' },
  { id: 'tending', name: 'Tending', description: 'Works the Spirit Field. Herbs of the sect’s band.' },
  { id: 'herding', name: 'Herding', description: 'Keeps the Beast Garden. Beast meat and cores, and now and then an egg.' },
  { id: 'smithing', name: 'Smithing', description: 'Works the Forge Hall. Ore and metal of the sect’s band.' },
];

/**
 * What a sect's work yields, by its band: the realm of its strongest disciple, no higher than yours.
 * Herbs and ores of the band, its beast core, an egg of its kind, and the Ascension Pill of its tier;
 * never the band's rare drop, which is hunted.
 */
export interface SectBand {
  from: number;
  herbs: string[];
  ores: string[];
  core: string;
  eggs: string[];
  /** The pill the Alchemy Hall makes. */
  pill: string;
}
export const SECT_BANDS: SectBand[] = [
  { from: 0, herbs: ['spirit_grass', 'jade_ginseng'], ores: ['iron_ore', 'spirit_jade'], core: 'beast_core_2', eggs: ['egg_jadeRabbit', 'egg_cloudFox'], pill: 'qi_gathering_pill' },
  { from: 4, herbs: ['soul_calming_orchid', 'dragon_blood_grass'], ores: ['golden_essence_ore', 'earth_marrow_crystal'], core: 'beast_core_4', eggs: ['egg_frostSerpent', 'egg_thunderRoc'], pill: 'hg_4_pill' },
  { from: 7, herbs: ['purple_lingzhi', 'bodhi_leaf'], ores: ['dragonvein_jade', 'starfall_iron'], core: 'beast_core_5', eggs: ['egg_qilin', 'egg_kunPeng'], pill: 'hg_8_pill' },
  { from: 10, herbs: ['starlight_dew_grass', 'immortal_peach_blossom'], ores: ['starfall_iron', 'sky_mending_stone'], core: 'beast_core_6', eggs: ['egg_vermilionPhoenix'], pill: 'hg_11_pill' },
  { from: 13, herbs: ['tribulation_lotus', 'immortal_peach_blossom'], ores: ['sky_mending_stone', 'star_marrow'], core: 'beast_core_7', eggs: ['egg_azureDragon'], pill: 'hg_15_pill' },
];
export function sectBand(realm: number): SectBand {
  return SECT_BANDS.findLast((b) => realm >= b.from) ?? SECT_BANDS[0];
}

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
export function discipleCap(discipleHallLevel: number, grounds = 0): number {
  return discipleHallLevel * 4 + grounds * DISCIPLES_PER_GROUND;
}

/**
 * How close behind you a disciple can climb once the grounds no longer hold them back (roadmap stage
 * 47, review F23: they stopped at Spirit Severing plus the grounds, ten realms at most, while their
 * master went on for thirty more).
 */
export const DISCIPLE_LAG = 2;

/**
 * How far a disciple climbs: Spirit Severing, a realm further for each expansion, and past that up
 * to DISCIPLE_LAG realms behind you, never past you.
 */
export function discipleRealmCap(grounds: number, playerRealm: number): number {
  return Math.min(Math.max(DISCIPLE_MAX_REALM + grounds, playerRealm - DISCIPLE_LAG), Math.max(DISCIPLE_MAX_REALM, playerRealm));
}

/** Days between recruits, before reputation shortens the wait. */
export function recruitIntervalDays(discipleHallLevel: number, rep: number): number {
  if (discipleHallLevel < 1) return Infinity;
  const base = 9 - discipleHallLevel;
  return Math.max(2, base - reputationTier(rep).index);
}

/**
 * How fast a disciple climbs, by root: a better root is quicker, but not by the whole of its worth
 * at a duty. At that worth (2.4 for heavenly) a heavenly root reached Body Integration while the
 * human roots beside it reached Core Formation (Durendal, 2026-10-31); now it is half again as quick.
 */
export function growthTalent(grade: RootGrade): number {
  return { pseudo: 0.7, mixed: 0.85, human: 1, earth: 1.2, variant: 1.35, heavenly: 1.5 }[grade];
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
