/**
 * What just changed by a press, with the way to put it back (roadmap stage 55). New players changed
 * the detail level, the walking settings or the queue by accident and could not tell what had
 * happened. One offer at a time; a newer change takes the line over (ui/UndoLine.tsx draws it).
 */

export interface UndoOffer {
  id: number;
  text: string;
  undo: () => void;
}

let current: UndoOffer | null = null;
let nextId = 1;
const listeners = new Set<(o: UndoOffer | null) => void>();

export function currentUndo(): UndoOffer | null {
  return current;
}

/** Replace the offer shown, or clear it with null. */
export function publishUndo(o: UndoOffer | null): void {
  current = o;
  for (const fn of listeners) fn(o);
}

/** Say what just changed, with Put it back. */
export function offerUndo(text: string, undo: () => void): void {
  publishUndo({ id: nextId++, text, undo });
}

export function onUndo(fn: (o: UndoOffer | null) => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
