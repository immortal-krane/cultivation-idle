// What a number box settles on when the player is done with it (ui/DraftNumber.tsx). While they type,
// the box holds exactly what they typed: it can be emptied, "30" typed one digit at a time, pasted
// over or have its selected digits replaced. Only on leaving it (or Enter) is the text read.

export interface DraftLimits {
  min: number;
  max: number;
  /** Whole numbers only (a count, a percentage). Default true. */
  whole?: boolean;
}

/**
 * The number a finished draft stands for: clamped into its limits when it reads as a number, and
 * `last` (the value it held before) when it is empty or does not read as one.
 */
export function settleDraft(text: string, last: number, { min, max, whole = true }: DraftLimits): number {
  const t = text.trim();
  if (t === '') return last;
  const n = Number(t);
  if (!Number.isFinite(n)) return last;
  const v = whole ? Math.round(n) : n;
  return Math.min(max, Math.max(min, v));
}

/** The number a draft already stands for while it is typed, or null while it is not one inside the limits yet. */
export function draftValue(text: string, { min, max, whole = true }: DraftLimits): number | null {
  const t = text.trim();
  if (t === '') return null;
  const n = Number(t);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  if (whole && !Number.isInteger(n)) return null;
  return n;
}
