/**
 * The sidebar's groups in the order a player set (roadmap stage 40, Haru). Kept as titles on this
 * device (platform/settings.ts, navOrder): groups named there come first in that order; any group not
 * named (one that has opened since, or one a newer version added) keeps its own place after them.
 */
export function navGroupOrder<T extends { title: string }>(groups: T[], order: string[]): T[] {
  const rank = (t: string) => {
    const i = order.indexOf(t);
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  return groups
    .map((g, i) => ({ g, i }))
    .sort((a, b) => rank(a.g.title) - rank(b.g.title) || a.i - b.i)
    .map((x) => x.g);
}

/** The titles with the one at `index` moved `by` places (−1 up, +1 down), kept within the list. */
export function moveGroup(titles: string[], index: number, by: number): string[] {
  const to = Math.max(0, Math.min(titles.length - 1, index + by));
  const out = [...titles];
  const [it] = out.splice(index, 1);
  out.splice(to, 0, it);
  return out;
}
