import { ITEMS } from '../data/items';
import { PUPPET_BY_ITEM } from '../data/puppets';
import type { ItemCategory, SkillActionDef, WeaponType } from '../data/types';
import { modifierLabel } from './format';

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

/** Glyphs by the gear slot (or tool) they are set into. */
const GLYPH_SLOT_GROUPS: Record<string, string> = { weapon: 'Weapon glyphs', robe: 'Robe glyphs', treasure: 'Treasure glyphs', tool: 'Tool glyphs' };

/** The kind of thing a recipe makes: a puppet by its work, a weapon by its type, anything else by its category. */
export function recipeKind(a: SkillActionDef): string {
  const id = a.outputs[0]?.itemId;
  const item = id ? ITEMS[id] : undefined;
  if (!item) return 'Other';
  const puppet = PUPPET_BY_ITEM[item.id];
  if (puppet) return puppet.kind === 'worker' ? 'Worker puppets' : 'Combat puppets';
  if (item.equip?.weaponType) return WEAPON_GROUPS[item.equip.weaponType];
  // Glyphs by where they are set, so Enchanting can be narrowed to one gear slot or tool.
  if (item.glyph) return GLYPH_SLOT_GROUPS[item.glyph.slot] ?? 'Glyphs';
  return CATEGORY_NAMES[item.category] ?? 'Other';
}

/** The kinds a profession's recipes make, in the order they first come up; one kind is no choice at all. */
export function recipeKinds(actions: SkillActionDef[]): string[] {
  const kinds = [...new Set(actions.map(recipeKind))];
  return kinds.length > 1 ? kinds : [];
}

/** What a made item does, in words: its description and the bonuses it gives, for the search. */
function whatItDoes(itemId: string): string {
  const def = ITEMS[itemId];
  if (!def) return '';
  const mods = [...(def.pill?.buff?.modifiers ?? []), ...(def.food?.buff?.modifiers ?? []), ...(def.talisman?.buff?.modifiers ?? []), ...(def.equip?.modifiers ?? [])];
  // What a pill does at once has no bonus to name it by, so each is said in the words a player would
  // type (WellHi, 2026-12-06: "Cultivation" in Alchemy should show everything that gives it).
  const p = def.pill;
  const direct = p
    ? [
        p.cultivation && 'cultivation qi',
        p.heal && 'heals vitality healing',
        p.breakthroughBonus && 'breakthrough chance',
        p.breachBonus && 'heavenly gate breach',
        p.purity && p.purity > 0 && 'qi purity',
        p.stability && 'stability',
        p.turbulence && p.turbulence < 0 && 'calms turbulence',
        p.cleanse?.length && 'cures injury heart demon',
        p.rootPurity && 'spirit root purity',
        p.lifespan && 'lifespan longevity years',
      ].filter(Boolean)
    : [];
  if (def.food?.heal) direct.push('heals vitality healing');
  return [def.description ?? '', ...mods.map((m) => modifierLabel(m.key)), ...direct].join(' ');
}

/**
 * Whether a recipe answers to the words typed: in its name, what it makes or what it takes, or what
 * the thing it makes does (Ava, 2026-11-29: "temper" found the Body Tempering Pill, not the Iron
 * Marrow Pill that speeds tempering).
 */
export function recipeMatches(a: SkillActionDef, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const said = [a.name, a.description ?? '', ...[...a.outputs, ...a.inputs].map((i) => ITEMS[i.itemId]?.name ?? ''), ...a.outputs.map((o) => whatItDoes(o.itemId))].join(' ').toLowerCase();
  return words.every((w) => said.includes(w));
}
