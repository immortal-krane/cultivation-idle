import { GRADE_ORDER } from '../../data/grades';
import type { TechniqueDef } from '../../data/types';

/** Arts for a picker: highest grade first, then by name, so the strongest choice is on top. */
export function byGradeThenName<T extends Pick<TechniqueDef, 'grade' | 'name'>>(arts: readonly T[]): T[] {
  return [...arts].sort((a, b) => GRADE_ORDER.indexOf(b.grade) - GRADE_ORDER.indexOf(a.grade) || a.name.localeCompare(b.name));
}
