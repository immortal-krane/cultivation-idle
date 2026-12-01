import { allGradesOf, gradesOf, ITEMS } from '../data/items';
import { rank } from '../data/palette';
import type { ItemCategory } from '../data/types';

/** The small kinds a slot is marked with, so unlike things that share an emoji can be told apart. */
export type MarkKind = 'pill' | 'scroll' | 'material' | 'gear' | 'food' | 'glyph';

export const MARK_LABEL: Record<MarkKind, string> = {
  pill: 'Pill',
  scroll: 'Scroll',
  material: 'Material',
  gear: 'Gear',
  food: 'Food',
  glyph: 'Glyph',
};

const KIND_OF: Partial<Record<ItemCategory, MarkKind>> = {
  pill: 'pill',
  manual: 'scroll',
  herb: 'material',
  ore: 'material',
  material: 'material',
  wood: 'material',
  weapon: 'gear',
  robe: 'gear',
  treasure: 'gear',
  food: 'food',
  glyph: 'glyph',
};

export interface ItemMark {
  kind: MarkKind | null;
  kindLabel: string;
  /** 1-based rung of the grade (a Low-Grade pill is 1, Heaven-Grade 5), or 0 for an item without grades. */
  grade: number;
  gradeName: string;
  /** Border colour from the one palette; the numeral and the name carry the grade as well. */
  color: string | null;
}

/** What a storage slot shows for an item: its kind of thing and, for graded items, which rung. */
export function itemMark(id: string): ItemMark {
  const def = ITEMS[id];
  const none: ItemMark = { kind: null, kindLabel: '', grade: 0, gradeName: '', color: null };
  if (!def) return none;
  const kind = (def.glyph ? 'glyph' : KIND_OF[def.category]) ?? null;
  const base = { kind, kindLabel: kind ? MARK_LABEL[kind] : '' };
  if (def.glyph) {
    const g = def.glyph.grade;
    return { ...base, grade: g + 1, gradeName: `Grade ${g + 1}`, color: rank(g, 8) };
  }
  if (!def.grade) return { ...base, grade: 0, gradeName: '', color: null };
  // The ladder's colours, with a masterpiece (roadmap stage 58) in the top one.
  const ladder = gradesOf(id).length;
  const grades = allGradesOf(id);
  const at = grades.findIndex((g) => g.id === def.grade);
  if (at < 0) return { ...base, grade: 0, gradeName: '', color: null };
  return { ...base, grade: at + 1, gradeName: grades[at].name, color: rank(Math.min(at, ladder - 1), ladder) };
}
