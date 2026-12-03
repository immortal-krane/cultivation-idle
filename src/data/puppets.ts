import { CRAFT_GRADES, type GradeDef } from './crafting';
import type { Modifier, SkillId } from './types';

// Puppetry. See docs/SPEC.md (M6) §3.

export interface PuppetDef {
  id: string;
  name: string;
  icon: string;
  kind: 'worker' | 'combat';
  /** Worker: fraction of normal action speed. */
  speed?: number;
  /** Worker: skills it can perform. */
  skills?: SkillId[];
  /** Worker: it crafts as well as gathers, from what is in your storage ring (systems/puppets.ts). */
  crafts?: boolean;
  /** Bonuses while installed: a combat puppet's in the fight, a worker's (tending the fields) from its slot. */
  modifiers?: Modifier[];
  /** Combat: fraction of your attack per strike. */
  combatPower?: number;
  sellPrice: number;
  description: string;
}

const ALL_GATHERING: SkillId[] = ['herbGathering', 'mining', 'woodcutting', 'divination'];
const ALL_CRAFTING: SkillId[] = ['alchemy', 'forging', 'talismans', 'formations', 'cuisine', 'beastTaming', 'puppetry', 'enchanting'];

export const PUPPETS: PuppetDef[] = [
  { id: 'woodenGatherer', name: 'Wooden Gatherer Puppet', icon: '🪵', kind: 'worker', speed: 0.5, skills: ['herbGathering', 'woodcutting', 'fishing'], sellPrice: 80, description: 'Clumsy, tireless and never bored. It picks herbs, fells trees and sits by the water with a line.' },
  { id: 'ironMiner', name: 'Iron Miner Puppet', icon: '⛏️', kind: 'worker', speed: 0.5, skills: ['mining'], sellPrice: 300, description: 'Iron arms that never tire of swinging a pick.' },
  { id: 'bronzeGuardian', name: 'Bronze Guardian Puppet', icon: '🗿', kind: 'combat', modifiers: [{ key: 'physiqueFlat', value: 20 }, { key: 'maxHpPct', value: 5 }], combatPower: 0.2, sellPrice: 900, description: 'Stands between you and harm, and punches back.' },
  { id: 'spiritJadeWorker', name: 'Spirit Jade Worker Puppet', icon: '🟢', kind: 'worker', speed: 0.75, skills: ALL_GATHERING, sellPrice: 2500, description: 'A jade core gives it enough wit to read the stars.' },
  { id: 'bladePuppet', name: 'Thousand-Blade Puppet', icon: '🗡️', kind: 'combat', modifiers: [{ key: 'attackPct', value: 5 }], combatPower: 0.5, sellPrice: 6000, description: 'Twelve arms, twelve blades, no hesitation.' },
  { id: 'starIronWorker', name: 'Star Iron Worker Puppet', icon: '🌠', kind: 'worker', speed: 1, skills: ALL_GATHERING, sellPrice: 20000, description: 'As skilled as a living disciple, and it does not ask for a stipend.' },
  { id: 'heavenlyGeneral', name: 'Heavenly General Puppet', icon: '🪖', kind: 'combat', modifiers: [{ key: 'attackPct', value: 10 }, { key: 'physiqueFlat', value: 60 }], combatPower: 0.9, sellPrice: 60000, description: 'Built in the image of a general of heaven. Its halberd splits boulders.' },
  // The upper levels (docs/SPEC.md, "Every profession to 99"). No worker is faster than your own
  // hands: the new ones also tend the spirit fields while they work.
  { id: 'ironBloodWarden', name: 'Iron-Blood Warden Puppet', icon: '🛡️', kind: 'combat', modifiers: [{ key: 'maxHpPct', value: 8 }, { key: 'attackPct', value: 4 }], combatPower: 0.7, sellPrice: 14000, description: 'Lacquered in blood maple, and it does not step back.' },
  { id: 'cloudTending', name: 'Cloud-Tending Worker Puppet', icon: '🌥️', kind: 'worker', speed: 1, skills: ALL_GATHERING, modifiers: [{ key: 'farmingSpeedPct', value: 10 }], sellPrice: 70000, description: 'Works the wilds as well as you do, and waters the fields on its way past.' },
  { id: 'nineDragon', name: 'Nine-Dragon War Puppet', icon: '🐉', kind: 'combat', modifiers: [{ key: 'attackPct', value: 12 }, { key: 'maxHpPct', value: 8 }], combatPower: 1.2, sellPrice: 150000, description: 'Nine dragons carved down its spine, and each one bites.' },
  { id: 'myriadHands', name: 'Myriad-Hands Worker Puppet', icon: '🙌', kind: 'worker', speed: 1, skills: ALL_GATHERING, modifiers: [{ key: 'farmingSpeedPct', value: 20 }], sellPrice: 400000, description: 'A hundred small hands. Half of them gather, and the other half weed.' },
  // Crafting puppets (a player's ask): they work a recipe from what you keep, slower than your own
  // hands and always plain, as a gatherer puppet gathers.
  { id: 'furnaceTender', name: 'Furnace-Tending Puppet', icon: '⚗️', kind: 'worker', speed: 0.5, crafts: true, skills: ['alchemy', 'cuisine'], sellPrice: 1500, description: 'It keeps the fire even and stirs when it is told. It has never once improvised.' },
  { id: 'anvilStriker', name: 'Anvil-Striking Puppet', icon: '🔨', kind: 'worker', speed: 0.5, crafts: true, skills: ['forging', 'puppetry'], sellPrice: 1800, description: 'One arm holds the tongs, the other the hammer, and neither ever tires.' },
  { id: 'brushHolder', name: 'Brush-Holding Puppet', icon: '🖌️', kind: 'worker', speed: 0.5, crafts: true, skills: ['talismans', 'formations', 'beastTaming', 'enchanting'], sellPrice: 2600, description: 'A steady wrist on a jade core: its lines are never inspired, and never wrong.' },
  { id: 'myriadArtisan', name: 'Myriad-Artisan Puppet', icon: '🏺', kind: 'worker', speed: 0.75, crafts: true, skills: ALL_CRAFTING, sellPrice: 90000, description: 'It has watched you at every bench in the abode, and remembers all of it.' },
  { id: 'heavenSplitting', name: 'Heaven-Splitting Colossus', icon: '🗿', kind: 'combat', modifiers: [{ key: 'attackPct', value: 16 }, { key: 'maxHpPct', value: 12 }, { key: 'critChancePct', value: 3 }], combatPower: 1.6, sellPrice: 900000, description: 'Built from a stone that once mended the sky. It is not gentle with anything else.' },
  // Past 99 (data/pastNinetyNine.ts): built on cloudsea cores in the immortal world.
  { id: 'immortalGeneral', name: 'Immortal General Puppet', icon: '🪖', kind: 'combat', modifiers: [{ key: 'attackPct', value: 20 }, { key: 'maxHpPct', value: 15 }, { key: 'critChancePct', value: 4 }], combatPower: 2, sellPrice: 3_000_000, description: 'A general of cloud silver who has never lost a battle, because it has only fought the ones you chose.' },
  { id: 'daoArtisan', name: 'Dao-Artisan Puppet', icon: '🏺', kind: 'worker', speed: 0.9, crafts: true, skills: ALL_CRAFTING, modifiers: [{ key: 'skillXpPct', value: 8 }], sellPrice: 6_000_000, description: 'Its hands follow the Dao-patterns in whatever they hold. Watching it work, you learn a little.' },
  { id: 'primevalColossus', name: 'Primeval Colossus', icon: '🗿', kind: 'combat', modifiers: [{ key: 'attackPct', value: 26 }, { key: 'maxHpPct', value: 20 }, { key: 'critChancePct', value: 5 }], combatPower: 2.6, sellPrice: 15_000_000, description: 'Chaos gold over a core of the first tree. When it moves, the ground remembers being made.' },
];

export const puppetItemId = (id: string) => `puppet_${id}`;

/**
 * A puppet at a better grade (Stage 15): its bonuses and its share of your attack larger by the
 * grade's share, and a worker quicker by it. It was held to your own pace, so a Masterwork and a
 * Heaven-Made Spirit Jade worker both ran at it and the grade meant nothing (2026-11-16): a better
 * grade now works past your hands by its share, as every other graded thing is stronger by it.
 */
function gradedPuppet(p: PuppetDef, g: GradeDef): PuppetDef {
  const m = g.mult;
  return {
    ...p,
    name: `${g.name} ${p.name}`,
    speed: p.speed === undefined ? undefined : Math.round(p.speed * m * 1000) / 1000,
    modifiers: p.modifiers?.map((x) => ({ key: x.key, value: Math.round(x.value * m * 1000) / 1000 })),
    combatPower: p.combatPower === undefined ? undefined : Math.round(p.combatPower * m * 1000) / 1000,
  };
}

/** Every puppet by its item id, the graded ones too (data/items.ts makes their items). */
export const PUPPET_BY_ITEM: Record<string, PuppetDef> = Object.fromEntries(
  PUPPETS.flatMap((p) => [[puppetItemId(p.id), p] as const, ...CRAFT_GRADES.filter((g) => g.suffix).map((g) => [puppetItemId(p.id) + g.suffix, gradedPuppet(p, g)] as const)]),
);

/**
 * Worker slots: three from the workshop's levels (data/abode.ts workerSlotsFor), and three more
 * from spiritual sense once the workshop is fully built, one at each of these marks (the Reaching,
 * Far-Seeing and Boundless bands). O_foR_LiL_olD: one puppet on each resource, another crafting.
 */
export const MAX_WORKERS = 6;
/** Room for workers past those: A Borrowed Will, the Puppet Dao's utility ability, adds up to two more. */
export const WORKER_ROOM = MAX_WORKERS + 2;
export const SENSE_WORKER_MARKS = [120, 300, 700];
export const SENSE_WORKERS_WORKSHOP = 5;
/** Share of normal skill xp earned from puppet work: a tenth. Working a skill by hand is worth ten times as much. */
export const PUPPET_XP_MULT = 0.1;
/** A fully built workshop tunes its puppets to a fifth: a help to a slow profession, still well short of hands. */
export const PUPPET_XP_MULT_FULL = 0.2;
export const PUPPET_STRIKE_SEC = 2.5;
