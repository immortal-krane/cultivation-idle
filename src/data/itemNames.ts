import { allGradesOf, ITEMS } from './items';

/**
 * How an item's name is shown and how item lists are put in order (the UI cleanup, 2026-11-25).
 *
 * A graded variant is built as "<Grade> <Name>" (items.ts: pillVariant, equipVariant, craftVariant),
 * so a list in name order scattered one pill across the alphabet: every Heaven-Grade pill under H,
 * every Fine robe under F. Shown here as "<Name> (<Grade>)" instead, the grade read from the item's
 * own `grade` and `baseId`, never from the words of its name, so a proper name or a meaningful
 * prefix ("Scroll: ", "Heaven’s Mandate Talisman", a Heaven-grade manual) is left exactly as it is.
 * Ids are untouched: this only changes what is shown.
 */

/** The grade's name as a reader says it: "Heaven-Grade" reads "Heaven Grade"; "Heaven-Made" stays. */
function gradeLabel(name: string): string {
  return name.replace(/-Grade$/, ' Grade');
}

interface NameParts {
  /** The name without its grade: "Clear Mind Pill", "Keen I Iron Sword +1". */
  base: string;
  /** The grade shown after it ("Heaven Grade"), or '' for a plain item or one without grades. */
  grade: string;
  /** Where the grade sits in its ladder, lowest first; 0 for anything without one. */
  rank: number;
}

const PARTS = new Map<string, NameParts>();

function partsOf(id: string): NameParts {
  const hit = PARTS.get(id);
  if (hit) return hit;
  const def = ITEMS[id];
  let parts: NameParts;
  if (!def) {
    parts = { base: id, grade: '', rank: 0 };
  } else {
    const ladder = def.grade ? allGradesOf(id) : [];
    const rank = Math.max(0, ladder.findIndex((g) => g.id === def.grade));
    const gradeName = ladder[rank]?.name ?? '';
    // Only a variant (one with a base of its own) carries its grade in its name; the base item is the
    // plain one and its name has none. A forged piece ("Keen I Fine Iron Sword +1") has it in the middle.
    const plain = def.baseId && def.baseId !== id ? ITEMS[def.baseId]?.name : undefined;
    const marked = gradeName && plain ? `${gradeName} ${plain}` : '';
    parts = marked && def.name.includes(marked) ? { base: def.name.replace(marked, plain!), grade: gradeLabel(gradeName), rank } : { base: def.name, grade: '', rank };
  }
  PARTS.set(id, parts);
  return parts;
}

/** The name to show: "Clear Mind Pill (Heaven Grade)" for a graded one, the item's own name otherwise. */
export function itemName(id: string): string {
  const p = partsOf(id);
  return p.grade ? `${p.base} (${p.grade})` : p.base;
}

/** The name without its grade, for lists that show the grade on its own. */
export function itemBaseName(id: string): string {
  return partsOf(id).base;
}

/** The grade shown after the name ("Heaven Grade"), or '' when the name carries none. */
export function itemGradeLabel(id: string): string {
  return partsOf(id).grade;
}

/**
 * Everything a search can find an item by, lower case: the name shown, the name as it used to be
 * written ("heaven-grade clear mind pill"), and the grade both ways.
 */
export function itemSearchText(id: string): string {
  const def = ITEMS[id];
  const p = partsOf(id);
  // The plain item of a graded one is a grade too (a pill's plain one is Mid-Grade), though its name
  // does not say so: "mid grade clear mind" finds it, as "low grade clear mind" finds the Low one.
  const own = !p.grade && def?.grade && (!def.baseId || def.baseId === id) ? (allGradesOf(id).find((g) => g.id === def.grade)?.name ?? '') : '';
  const grade = p.grade || gradeLabel(own);
  return [itemName(id), def?.name ?? '', grade, grade.replace(' ', '-')].join('\n').toLowerCase();
}

/** Whether an item matches what was typed: every word typed is somewhere in its names. */
export function itemMatches(id: string, query: string): boolean {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = itemSearchText(id);
  return words.every((w) => text.includes(w));
}

/**
 * The grades of one item that a search points at: those it matches, or every one of them when it
 * matches none (the slot was found by something else, or nothing is typed). Lowest grade first, as
 * given. "low grade clear mind" points at the Low-Grade pill only, never the Heaven-Grade one.
 */
export function gradesForSearch(grades: readonly string[], query: string): string[] {
  if (!query.trim()) return [...grades];
  const hit = grades.filter((g) => itemMatches(g, query));
  return hit.length ? hit : [...grades];
}

/**
 * Which grade of a slot is shown, used, sold or marked: the one picked, while it is still held;
 * otherwise the best of the grades the search points at. `held` is lowest grade first.
 */
export function gradeToOpen(held: readonly string[], picked: string | null | undefined, query: string): string | undefined {
  if (picked && held.includes(picked)) return picked;
  const pointed = gradesForSearch(held, query);
  return pointed[pointed.length - 1];
}

const COLLATOR = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

/**
 * The one order for an alphabetical item list: by the name without its grade, then up the game's
 * own grade ladder within that name (Low before Mid before Heaven), then by id, so two lists of the
 * same items always come out the same.
 */
export function compareItems(a: string, b: string): number {
  const pa = partsOf(a);
  const pb = partsOf(b);
  return COLLATOR.compare(pa.base, pb.base) || pa.rank - pb.rank || (a < b ? -1 : a > b ? 1 : 0);
}

/** A list of ids in that order, as a new array. */
export function sortItems<T extends string>(ids: Iterable<T>): T[] {
  return [...ids].sort(compareItems);
}
