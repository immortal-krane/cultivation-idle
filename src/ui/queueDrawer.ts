// Open the top bar's queue drawer from anywhere (a stuck job's way back, ui/ReturnBar.tsx).

const listeners = new Set<() => void>();

export function openQueueDrawer(): void {
  listeners.forEach((l) => l());
}

/** The drawer listens; returns the way to stop. */
export function onOpenQueueDrawer(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
