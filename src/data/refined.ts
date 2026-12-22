import type { AffixFamilyId } from './gearAffixes';
import type { EquipSlot, ItemDef, ModifierKey, SkillActionDef, SkillId, TalismanEffect } from './types';

// Refined materials (roadmap stage 58, Release 2): what one craft makes from another's raw goods, so
// the crafts feed each other. The smith smelts ingots from the miner's ore, the alchemist draws
// extracts from the herbalist's herbs and brews ink for the talisman master, who presses paper from
// the herbalist's grass. (Pressing at Herb Gathering itself would make a gathering spot of it.) Each carries one property.
//
// Set in a graded craft's setup ("Work in", systems/refined.ts), a refined material is spent one a
// batch while you hold it and makes the batch finer. At the anvil its property also forges itself into
// a piece whose slot takes it, the same stat the forge's own step gives (data/gearAffixes.ts). Every
// old recipe still takes the raw material as it always did: refining is the better road, never the
// only one.

export type PropertyId = 'sharpness' | 'hardness' | 'swiftness' | 'clarity' | 'potency' | 'fluency' | 'toxicity';

export interface PropertyDef {
  id: PropertyId;
  name: string;
  /** What it does when worked in, in a few words. */
  what: string;
  /** The stat it forges into a piece of each slot that takes it. */
  forges: Partial<Record<EquipSlot, AffixFamilyId>>;
  /** What it gives an invented elixir (systems/refined.ts), and the word it lends the elixir's name. */
  elixir: { key: ModifierKey; value: number; word: string };
}

export const PROPERTIES: Record<PropertyId, PropertyDef> = {
  sharpness: { id: 'sharpness', name: 'Sharpness', what: 'a weapon comes out Keen', forges: { weapon: 'edge' }, elixir: { key: 'attackPct', value: 8, word: 'the Edge' } },
  hardness: { id: 'hardness', name: 'Hardness', what: 'a robe comes out Bulwark', forges: { robe: 'bulwark' }, elixir: { key: 'maxHpPct', value: 8, word: 'Stone' } },
  swiftness: { id: 'swiftness', name: 'Swiftness', what: 'a weapon comes out Swift, a robe Graceful', forges: { weapon: 'swift', robe: 'grace' }, elixir: { key: 'attackSpeedPct', value: 5, word: 'Wind' } },
  clarity: { id: 'clarity', name: 'Clarity', what: 'a treasure comes out Deep', forges: { treasure: 'well' }, elixir: { key: 'qiRegenPct', value: 10, word: 'Clear Water' } },
  potency: { id: 'potency', name: 'Potency', what: 'pills come out finer', forges: {}, elixir: { key: 'cultivationPct', value: 15, word: 'Vigour' } },
  fluency: { id: 'fluency', name: 'Fluency', what: 'talismans come out finer', forges: {}, elixir: { key: 'skillSpeedPct', value: 10, word: 'Flow' } },
  toxicity: { id: 'toxicity', name: 'Toxicity', what: 'the base of every blade poison', forges: {}, elixir: { key: 'lifestealPct', value: 2, word: 'Venom' } },
};

export interface RefinedDef {
  id: string;
  name: string;
  icon: string;
  property: PropertyId;
  /** The realm of the material it is refined from: it sets a forged stat's value, as the raw one would. */
  realm: number;
  /** The craft it is worked into, and the quality it adds there. */
  usedIn: SkillId;
  quality: number;
  /** Where it is made, and from what. */
  madeBy: SkillId;
  level: number;
  realmReq?: number;
  intervalSec: number;
  xp: number;
  inputs: [string, number][];
  sellPrice: number;
  description: string;
}

export const REFINED: RefinedDef[] = [
  { id: 'copper_ingot', name: 'Spirit Copper Ingot', icon: '🟫', property: 'sharpness', realm: 0, usedIn: 'forging', quality: 8, madeBy: 'forging', level: 4, intervalSec: 5, xp: 10, inputs: [['copper_ore', 4]], sellPrice: 12, description: 'Copper smelted clean of its slag. Worked into a blade, it keeps an edge.' },
  { id: 'iron_ingot', name: 'Cold Iron Ingot', icon: '⬛', property: 'sharpness', realm: 2, usedIn: 'forging', quality: 10, madeBy: 'forging', level: 18, intervalSec: 6, xp: 30, inputs: [['iron_ore', 4]], sellPrice: 30, description: 'Cold iron folded and drawn. A blade forged on it bites.' },
  { id: 'black_iron_ingot', name: 'Black Iron Ingot', icon: '🌑', property: 'hardness', realm: 3, usedIn: 'forging', quality: 12, madeBy: 'forging', level: 40, realmReq: 2, intervalSec: 8, xp: 90, inputs: [['black_iron', 3]], sellPrice: 140, description: 'Meteoric iron beaten into a bar that does not dent. A robe lined with it turns blows.' },
  { id: 'woven_silk', name: 'Woven Spirit Silk', icon: '🧵', property: 'swiftness', realm: 2, usedIn: 'forging', quality: 10, madeBy: 'forging', level: 28, realmReq: 1, intervalSec: 6, xp: 50, inputs: [['spider_silk', 4]], sellPrice: 60, description: 'Spider silk spun into a light cloth. What is made with it moves quickly.' },
  { id: 'frost_jade_plate', name: 'Frost Jade Plate', icon: '💠', property: 'clarity', realm: 3, usedIn: 'forging', quality: 12, madeBy: 'forging', level: 46, realmReq: 2, intervalSec: 8, xp: 110, inputs: [['frost_jade', 3]], sellPrice: 700, description: 'Frost jade ground flat and clear. A treasure set with it holds more qi.' },
  { id: 'spirit_grass_extract', name: 'Spirit Grass Extract', icon: '🧴', property: 'potency', realm: 0, usedIn: 'alchemy', quality: 8, madeBy: 'alchemy', level: 5, intervalSec: 5, xp: 12, inputs: [['spirit_grass', 5]], sellPrice: 8, description: 'The green heart of spirit grass, boiled down. A pill brewed with it comes out finer.' },
  { id: 'ginseng_extract', name: 'Jade Ginseng Extract', icon: '🧪', property: 'potency', realm: 1, usedIn: 'alchemy', quality: 12, madeBy: 'alchemy', level: 24, realmReq: 1, intervalSec: 7, xp: 60, inputs: [['jade_ginseng', 4]], sellPrice: 70, description: 'Jade ginseng steeped for a day and a night. A strong base for any pill.' },
  { id: 'pressed_paper', name: 'Pressed Herb Paper', icon: '📃', property: 'fluency', realm: 0, usedIn: 'talismans', quality: 8, madeBy: 'talismans', level: 6, intervalSec: 5, xp: 8, inputs: [['spirit_grass', 3], ['spirit_wood', 1]], sellPrice: 6, description: 'Grass pulp pressed on spirit wood. Ink runs on it without blotting.' },
  { id: 'lotus_ink', name: 'Lotus Dew Ink', icon: '🫙', property: 'fluency', realm: 1, usedIn: 'talismans', quality: 12, madeBy: 'alchemy', level: 16, intervalSec: 6, xp: 36, inputs: [['dew_lotus', 3], ['spirit_grass', 2]], sellPrice: 30, description: 'An alchemist’s ink, brewed from morning dew lotus. A talisman written in it holds its shape.' },
  { id: 'venom_extract', name: 'Venom Extract', icon: '🟢', property: 'toxicity', realm: 1, usedIn: 'alchemy', quality: 0, madeBy: 'alchemy', level: 20, intervalSec: 6, xp: 40, inputs: [['toad_venom', 2]], sellPrice: 40, description: 'Marsh toad venom thickened over a low fire. The base of every blade poison.' },
];

export const REFINED_BY_ID: Record<string, RefinedDef> = Object.fromEntries(REFINED.map((r) => [r.id, r]));

/** The crafts a refined material can be worked into. */
export const REFINED_CRAFTS: SkillId[] = ['forging', 'alchemy', 'talismans'];

export const REFINED_ITEMS: ItemDef[] = REFINED.map((r) => ({
  id: r.id,
  name: r.name,
  category: 'material' as const,
  icon: r.icon,
  sellPrice: r.sellPrice,
  description: `${r.description} (${PROPERTIES[r.property].name}: ${PROPERTIES[r.property].what}.)`,
}));

export function refinedActions(): SkillActionDef[] {
  return REFINED.map((r) => ({
    id: `refine_${r.id}`,
    skill: r.madeBy,
    name: r.name,
    icon: r.icon,
    level: r.level,
    intervalSec: r.intervalSec,
    xp: r.xp,
    ...(r.realmReq !== undefined ? { realmReq: r.realmReq } : {}),
    inputs: r.inputs.map(([itemId, qty]) => ({ itemId, qty })),
    outputs: [{ itemId: r.id, qty: 1 }],
    description: r.description,
  }));
}

// ── Blade poisons ────────────────────────────────────────────────────────────────────────────────

/** How many blows one coating lasts. */
export const COAT_BLOWS = 8;

const coat = (effect: Omit<Extract<NonNullable<TalismanEffect['combat']>, { kind: 'coat' }>, 'kind' | 'blows'>) => ({ talisman: { combat: { kind: 'coat' as const, blows: COAT_BLOWS, ...effect } } });

export const BLADE_POISONS: (ItemDef & { level: number; inputs: [string, number][]; xp: number })[] = [
  {
    id: 'serpent_coating', name: 'Serpent Coating', category: 'talisman', icon: '🐍', sellPrice: 60, level: 22, xp: 50, inputs: [['venom_extract', 1], ['bloodvine', 1]],
    description: `A blade poison. Set it on the talisman belt: it coats your blade for ${COAT_BLOWS} blows, each leaving 2 stacks of venom.`,
    ...coat({ venom: 2 }),
  },
  {
    id: 'numbing_coating', name: 'Numbing Coating', category: 'talisman', icon: '🫧', sellPrice: 70, level: 26, xp: 60, inputs: [['venom_extract', 1], ['dew_lotus', 2]],
    description: `A blade poison. Set it on the talisman belt: it coats your blade for ${COAT_BLOWS} blows, each holding the foe's next strike back a fifth of a second.`,
    ...coat({ slowSec: 0.2 }),
  },
  {
    id: 'withering_coating', name: 'Withering Coating', category: 'talisman', icon: '🥀', sellPrice: 80, level: 30, xp: 70, inputs: [['venom_extract', 1], ['jade_ginseng', 1]],
    description: `A blade poison. Set it on the talisman belt: it coats your blade for ${COAT_BLOWS} blows, each weakening the foe's attack by 12% for 4 seconds.`,
    ...coat({ weaken: { pct: 12, sec: 4 } }),
  },
];

export function poisonActions(): SkillActionDef[] {
  return BLADE_POISONS.map((p) => ({
    id: `brew_${p.id}`,
    skill: 'alchemy' as const,
    name: p.name,
    icon: p.icon,
    level: p.level,
    // Past level 20, a recipe asks for the realm whose ceiling reaches it (data/professions.test.ts).
    realmReq: 1,
    intervalSec: 6,
    xp: p.xp,
    inputs: p.inputs.map(([itemId, qty]) => ({ itemId, qty })),
    outputs: [{ itemId: p.id, qty: 3 }],
    description: p.description,
  }));
}

/** The plain item of a blade poison, for the items table (the recipe fields left off). */
export const BLADE_POISON_ITEMS: ItemDef[] = BLADE_POISONS.map(({ level: _l, inputs: _i, xp: _x, ...item }) => item);

// ── Inventions (roadmap stage 58, systems/refined.ts) ────────────────────────────────────────────
// An Alchemy grand master puts any three refined materials together and the game names an elixir
// from their properties. The elixir's id is its properties, so the same three properties always make
// the same elixir: `elixir@clarity.potency.sharpness`.

export const INVENTION_LEVEL = 99;
export const ELIXIR_SECONDS = 30 * 60;
export const ELIXIR_TOXICITY = 6;
const ELIXIR = 'elixir@';

/** The key of an invention made from these properties: sorted, so the order they went in does not matter. */
export const inventionKey = (props: PropertyId[]) => [...props].sort().join('.');
export const elixirId = (key: string) => ELIXIR + key;

function propsOf(key: string): PropertyId[] | null {
  const props = key.split('.') as PropertyId[];
  return props.length === 3 && props.every((p) => p in PROPERTIES) ? props : null;
}

/** The elixir's name, from its properties: "Elixir of the Edge, Wind and Clear Water". */
export function elixirName(key: string): string {
  const props = propsOf(key) ?? [];
  const words = [...new Set(props.map((p) => PROPERTIES[p].elixir.word))];
  if (words.length === 1) return `Elixir of ${words[0]}, Threefold`;
  return `Elixir of ${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

/** An invented elixir's item, built from its id the first time it is asked for (items.ts). */
export function buildElixir(id: string): ItemDef | undefined {
  if (!id.startsWith(ELIXIR)) return undefined;
  const key = id.slice(ELIXIR.length);
  const props = propsOf(key);
  if (!props || inventionKey(props) !== key) return undefined;
  const sums = new Map<ModifierKey, number>();
  for (const p of props) sums.set(PROPERTIES[p].elixir.key, (sums.get(PROPERTIES[p].elixir.key) ?? 0) + PROPERTIES[p].elixir.value);
  const name = elixirName(key);
  return {
    id,
    name,
    category: 'pill',
    icon: '⚗️',
    // What its cheapest materials sell for: at 400, three sheets of paper were a mint.
    sellPrice: props.reduce((sum, p) => sum + Math.min(...REFINED.filter((r) => r.property === p).map((r) => r.sellPrice)), 0),
    description: `An elixir of your own invention, from ${props.map((p) => PROPERTIES[p].name.toLowerCase()).join(', ')}. No shop has its recipe.`,
    pill: { toxicity: ELIXIR_TOXICITY, buff: { id: `elixir:${key}`, name, modifiers: [...sums].map(([k, value]) => ({ key: k, value })), durationSec: ELIXIR_SECONDS } },
  };
}
