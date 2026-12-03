import { ITEMS } from '../data/items';

/** The kinds of thing traded, in the order a buyer or seller looks for them: the auction's and the market's. */
export const ITEM_GROUPS: [string, string[]][] = [
  ['Gear', ['weapon', 'robe', 'treasure']],
  ['Pills', ['pill']],
  ['Talismans and formations', ['talisman', 'formation', 'puppet']],
  ['Scrolls', ['manual']],
  ['Eggs', ['egg']],
  ['Materials', ['material', 'ore', 'wood', 'currency']],
  ['Herbs and food', ['herb', 'food']],
  ['Tools', ['tool']],
  // Glyphs had no group, so the auction never offered them for consignment (Laughterer, 2026-11-10).
  ['Glyphs', ['glyph']],
  ['Furniture', ['furniture']],
];

/** The group an item is traded under, or 'Other'. */
export function itemGroup(itemId: string): string {
  const cat = ITEMS[itemId]?.category;
  return ITEM_GROUPS.find(([, kinds]) => kinds.includes(cat))?.[0] ?? 'Other';
}

/** A kind of its own on the sect's shelves (Jesus Kistus Amogus: "exclude all gear"): everything but gear. */
export const NOT_GEAR = 'All but gear';

/** Whether an item is shown under a kind tab: 'All', 'All but gear', or one of ITEM_GROUPS. */
export function inKind(itemId: string, kind: string): boolean {
  if (kind === 'All') return true;
  if (kind === NOT_GEAR) return itemGroup(itemId) !== 'Gear';
  return itemGroup(itemId) === kind;
}
