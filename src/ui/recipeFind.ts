import { ITEMS } from '../data/items';
import { PUPPET_BY_ITEM } from '../data/puppets';
import type { ItemCategory, SkillActionDef, WeaponType } from '../data/types';

// Finding a recipe on a profession's page (the roadmap's recipe search). XjoeCZ, of Puppetry: "there
// are many recipes, I take long to find what I need", and Artifact Forging has 120 of them. A
// recipe is found by a word from its name, what it makes or what it takes, and narrowed by what kind
// of thing it makes.

/** What each kind of item is called as a group, here and in the Codex. */
export const CATEGORY_NAMES: Partial<Record<ItemCategory, string>> = {
  herb: 'Herbs', ore: 'Ores', wood: 'Woods', material: 'Materials', pill: 'Pills', food: 'Food', weapon: 'Weapons',
  robe: 'Robes', treasure: 'Treasures', manual: 'Manuals & Scrolls', talisman: 'Talismans', tool: 'Tools & Flames',
  formation: 'Formation Discs', egg: 'Eggs', puppet: 'Puppets', currency: 'Currency', furniture: 'Furniture', glyph: 'Glyphs',
};

/** Weapons by what they are, as a smith sorts them. */
const WEAPON_GROUPS: Record<WeaponType, string> = {
  jian: 'Swords', dao: 'Sabers', qiang: 'Spears', gun: 'Staves', bian: 'Whips & Chains', shan: 'War Fans', fist: 'Gauntlets', gong: 'Bows', xian: 'Puppet Threads', huabi: 'Painting Brushes', maobi: 'Writing Brushes',
};

/** The kind of thing a recipe makes: a puppet by its work, a weapon by its type, anything else by its category. */
export function recipeKind(a: SkillActionDef): string {
  const id = a.outputs[0]?.itemId;
  const item = id ? ITEMS[id] : undefined;
  if (!item) return 'Other';
  const puppet = PUPPET_BY_ITEM[item.id];
  if (puppet) return puppet.kind === 'worker' ? 'Worker puppets' : 'Combat puppets';
  if (item.equip?.weaponType) return WEAPON_GROUPS[item.equip.weaponType];
  return CATEGORY_NAMES[item.category] ?? 'Other';
}

/** The kinds a profession's recipes make, in the order they first come up; one kind is no choice at all. */
export function recipeKinds(actions: SkillActionDef[]): string[] {
  const kinds = [...new Set(actions.map(recipeKind))];
  return kinds.length > 1 ? kinds : [];
}

/** Whether a recipe answers to the words typed: in its name, what it makes or what it takes. */
export function recipeMatches(a: SkillActionDef, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const said = [a.name, a.description ?? '', ...[...a.outputs, ...a.inputs].map((i) => ITEMS[i.itemId]?.name ?? '')].join(' ').toLowerCase();
  return words.every((w) => said.includes(w));
}
