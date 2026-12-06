import { gradeIndex } from '../data/grades';
import type { BaseElement, CultivationManualDef } from '../data/types';

/** The element choices of the Cultivation Manuals list: one element, or the manuals that circulate several. */
export type ManualElementFilter = 'all' | BaseElement | 'several';

/**
 * The Cultivation Manuals in the order a player reads a ladder: Mortal grade first, up to the highest,
 * then by realm and name (Adorian: "pretty unordered"). With an element chosen, only a manual whose
 * element you can see, one you have learned, is kept: an unread scroll does not give its element away.
 */
export function manualsShown(list: CultivationManualDef[], learned: (id: string) => boolean, element: ManualElementFilter): CultivationManualDef[] {
  const elementsOf = (m: CultivationManualDef): BaseElement[] => m.elements ?? (m.element ? [m.element] : []);
  return list
    .filter((m) => element === 'all' || (learned(m.id) && (element === 'several' ? elementsOf(m).length > 1 : elementsOf(m).includes(element))))
    .sort((a, b) => gradeIndex(a.grade) - gradeIndex(b.grade) || a.realm - b.realm || a.name.localeCompare(b.name));
}
