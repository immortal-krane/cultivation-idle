/**
 * React keys taken from what each entry says, not from where it stands in the list. Entries that say
 * the same thing (two identical lines, the same karma change twice in a second) are told apart by
 * how many came before them, so every key is unique and an entry keeps its key when others are added.
 */
export function keyed<T>(list: readonly T[], keyOf: (item: T) => string): { item: T; key: string; index: number }[] {
  const seen = new Map<string, number>();
  return list.map((item, index) => {
    const base = keyOf(item);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return { item, index, key: n ? `${base}#${n}` : base };
  });
}
