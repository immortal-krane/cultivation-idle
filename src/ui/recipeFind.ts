import { FISH_BY_ID } from '../data/fishing';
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
  // Pills, dishes and talismans by what they are for (the UI review, 2026-12-09): each profession
  // makes one category only, so the category gave Alchemy, Cuisine and Talismans no way to narrow.
  const purpose = purposeOf(item.id);
  if (purpose) return purpose;
  return CATEGORY_NAMES[item.category] ?? 'Other';
}

/** The tab for recipes that cook a fish. A dish stays in its own kind too: this is a second way to find it. */
export const FISH_KIND = 'Fish';

/** Whether a recipe takes any fish as an ingredient (read from its inputs, not a hand list). */
export function usesFish(a: SkillActionDef): boolean {
  return a.inputs.some((i) => FISH_BY_ID[ITEMS[i.itemId]?.baseId ?? i.itemId]);
}

/** Whether a recipe belongs under a tab: its own kind, or Fish when it takes a fish. */
export function inKind(a: SkillActionDef, kind: string): boolean {
  return kind === FISH_KIND ? usesFish(a) : recipeKind(a) === kind;
}

/** The kinds a profession's recipes make, in the order they first come up; one kind is no choice at all. */
export function recipeKinds(actions: SkillActionDef[]): string[] {
  const kinds = [...new Set(actions.map(recipeKind))];
  if (kinds.length < 2) return [];
  return actions.some(usesFish) ? [...kinds, FISH_KIND] : kinds;
}

/** A bonus by what it serves. Fighting first: most bonuses that touch attack or vitality are for a fight. */
function purposeOfKey(key: string): string {
  if (/tribulation|breakthrough|breach/i.test(key)) return 'For breakthroughs and storms';
  if (/cultivation|maxQi|qiRegen|insight|stability|turbulence|heartDemon|toxicity|purity/i.test(key)) return 'For cultivation';
  if (/skill|gather|preserve|loot|luck|craft|yield|farming|taming/i.test(key)) return 'For work and fortune';
  return 'For fighting';
}

/**
 * What a pill, dish or talisman is for, as a group of its profession's recipes; null for anything
 * else. A pill by what it does at once first, then by the bonus it lends; a talisman by its use in a
 * fight, or by its bonus.
 */
function purposeOf(itemId: string): string | null {
  const def = ITEMS[itemId];
  if (!def) return null;
  const p = def.pill;
  if (p) {
    if (p.breakthroughBonus || p.breachBonus) return 'For breakthroughs and storms';
    if (p.heal || p.cleanse?.length) return 'For healing';
    if (p.cultivation || p.purity || p.stability || p.turbulence || p.rootPurity) return 'For cultivation';
    if (p.lifespan) return 'For a longer life';
    const key = p.buff?.modifiers[0]?.key;
    return key ? purposeOfKey(key) : 'Other pills';
  }
  if (def.food) {
    const key = def.food.buff?.modifiers[0]?.key;
    return key ? purposeOfKey(key) : 'For healing';
  }
  const t = def.talisman;
  if (t) {
    if (t.combat?.kind === 'attack') return 'Strikes';
    if (t.combat?.kind === 'shield') return 'Shields';
    if (t.combat?.kind === 'escape') return 'Escapes';
    if (t.combat?.kind === 'coat') return 'Blade poisons';
    const key = t.buff?.modifiers[0]?.key;
    return key ? purposeOfKey(key) : 'Other talismans';
  }
  return null;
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

/**
 * Recipes by the level that unlocks them, lowest first, in every list: bands, finds and favourites
 * (players, 2026-12-14: Forge and Formations read as no order at all). At the same level, what you can
 * take on now comes before what waits on a realm; ties keep data order.
 */
export function byUnlockLevel(actions: SkillActionDef[], open: (a: SkillActionDef) => boolean = () => true): SkillActionDef[] {
  return actions
    .map((a, i) => ({ a, i }))
    .sort((x, y) => x.a.level - y.a.level || Number(open(y.a)) - Number(open(x.a)) || x.i - y.i)
    .map((e) => e.a);
}
