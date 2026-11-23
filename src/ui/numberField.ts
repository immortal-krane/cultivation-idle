/** A number typed into a field: a cleared or half-typed one counts as nought, never NaN. */
export function wholeOrZero(value: string): number {
  const n = Number(value);
  return value.trim() === '' || !Number.isFinite(n) ? 0 : n;
}
