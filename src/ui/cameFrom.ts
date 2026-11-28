// The way back from an errand (a review, 2026-11-28): a panel that cannot go on until something is done
// on another page sends you there, and that page offers the way back to the exact card you left. The
// galaxy's steward panel sends you to Master & Disciples for a disciple of your own, and the door
// there takes you back to the world that wanted one. Kept in memory only: a reload forgets it.

export interface CameFrom {
  /** The page this errand leads to, as `useGo` takes it: only that page offers the way back. */
  to: string;
  /** Where Back goes, and the card to find there. */
  page: string;
  focus?: string;
  /** What you left, by name: "the Dao of Fire". */
  label: string;
}

let from: CameFrom | null = null;

export function setCameFrom(v: CameFrom | null): void {
  from = v;
}

/** The errand that led to this page, if one did. Read once as the page opens. */
export function cameFromFor(to: string): CameFrom | null {
  return from?.to === to ? from : null;
}
