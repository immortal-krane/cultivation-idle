import type { FxTone } from './bus';

export interface Toast {
  id: number;
  icon: string;
  title: string;
  text?: string;
  tone: FxTone;
  /** How many of the same kind have come together into this one (mergeToast). */
  count: number;
}

/**
 * A toast joins one already showing with the same title rather than stacking under it: four rare
 * finds at once are one "Rare find ×4", the latest named, and stay a little longer. Several at once
 * covered the whole page on a phone (Aaru, 2026-11-20). Pure, for the tests.
 */
export function mergeToast(list: Toast[], next: Omit<Toast, 'count'>, max: number): { list: Toast[]; merged: number | null } {
  const same = list.find((t) => t.title === next.title && t.tone === next.tone);
  if (same) {
    const joined = { ...same, icon: next.icon, text: next.text, count: same.count + 1 };
    // Moved to the end, as the newest.
    return { list: [...list.filter((t) => t.id !== same.id), joined], merged: same.id };
  }
  return { list: [...list.slice(-(max - 1)), { ...next, count: 1 }], merged: null };
}
