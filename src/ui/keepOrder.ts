/**
 * Hold a list in the order the player first saw it. `order` is the ids captured when the page opened;
 * anyone not in it (a companion met since) goes at the end, in the order given. The list is not
 * re-sorted by a gift or a trade until the next visit.
 */
export function keepOrder<T>(list: readonly T[], order: readonly string[], idOf: (item: T) => string): T[] {
  const place = new Map(order.map((id, i) => [id, i] as const));
  const seen: T[] = [];
  const fresh: T[] = [];
  for (const item of list) (place.has(idOf(item)) ? seen : fresh).push(item);
  seen.sort((a, b) => place.get(idOf(a))! - place.get(idOf(b))!);
  return [...seen, ...fresh];
}
