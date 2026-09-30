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
  /** Combat: bonuses while installed. */
  modifiers?: Modifier[];
  /** Combat: fraction of your attack per strike. */
  combatPower?: number;
  sellPrice: number;
  description: string;
}

const ALL_GATHERING: SkillId[] = ['herbGathering', 'mining', 'woodcutting', 'divination'];

export const PUPPETS: PuppetDef[] = [
  { id: 'woodenGatherer', name: 'Wooden Gatherer Puppet', icon: '🪵', kind: 'worker', speed: 0.5, skills: ['herbGathering', 'woodcutting'], sellPrice: 80, description: 'Clumsy, tireless and never bored. It picks herbs and fells trees.' },
  { id: 'ironMiner', name: 'Iron Miner Puppet', icon: '⛏️', kind: 'worker', speed: 0.5, skills: ['mining'], sellPrice: 300, description: 'Iron arms that never tire of swinging a pick.' },
  { id: 'bronzeGuardian', name: 'Bronze Guardian Puppet', icon: '🗿', kind: 'combat', modifiers: [{ key: 'physiqueFlat', value: 20 }, { key: 'maxHpPct', value: 5 }], combatPower: 0.2, sellPrice: 900, description: 'Stands between you and harm, and punches back.' },
  { id: 'spiritJadeWorker', name: 'Spirit Jade Worker Puppet', icon: '🟢', kind: 'worker', speed: 0.75, skills: ALL_GATHERING, sellPrice: 2500, description: 'A jade core gives it enough wit to read the stars.' },
  { id: 'bladePuppet', name: 'Thousand-Blade Puppet', icon: '🗡️', kind: 'combat', modifiers: [{ key: 'attackPct', value: 5 }], combatPower: 0.5, sellPrice: 6000, description: 'Twelve arms, twelve blades, no hesitation.' },
  { id: 'starIronWorker', name: 'Star Iron Worker Puppet', icon: '🌠', kind: 'worker', speed: 1, skills: ALL_GATHERING, sellPrice: 20000, description: 'As skilled as a living disciple, and it does not ask for a stipend.' },
  { id: 'heavenlyGeneral', name: 'Heavenly General Puppet', icon: '🪖', kind: 'combat', modifiers: [{ key: 'attackPct', value: 10 }, { key: 'physiqueFlat', value: 60 }], combatPower: 0.9, sellPrice: 60000, description: 'Built in the image of a general of heaven. Its halberd splits boulders.' },
];

export const PUPPET_BY_ID: Record<string, PuppetDef> = Object.fromEntries(PUPPETS.map((p) => [p.id, p]));
export const puppetItemId = (id: string) => `puppet_${id}`;
export const PUPPET_BY_ITEM: Record<string, PuppetDef> = Object.fromEntries(PUPPETS.map((p) => [puppetItemId(p.id), p]));

export const MAX_WORKERS = 3;
/** Share of normal skill xp earned from puppet work: a tenth. Working a skill by hand is worth ten times as much. */
export const PUPPET_XP_MULT = 0.1;
export const PUPPET_STRIKE_SEC = 2.5;
