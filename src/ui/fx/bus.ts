// A tiny channel for presentation effects, so engine-driven feedback never touches game state. See docs/SPEC.md (M8) §4.

export type FxTone = 'gold' | 'jade' | 'violet' | 'crimson';

export type FxEvent =
  | { type: 'breakthrough'; title: string; subtitle: string }
  | { type: 'toast'; icon: string; title: string; text?: string; tone: FxTone }
  | { type: 'flash'; tone: 'white' | 'crimson' }
  /**
   * A smaller cousin of the breakthrough: an emblem that blooms in the middle of the screen, rings
   * out, and names what just happened. For the moments that deserve more than a toast and less
   * than the whole screen — an acupoint forced open, a boss brought down, a Dao comprehended.
   */
  | { type: 'burst'; icon: string; title: string; subtitle?: string; tone: FxTone };

const listeners = new Set<(e: FxEvent) => void>();

export function emitFx(event: FxEvent): void {
  for (const fn of listeners) fn(event);
}

export function onFx(fn: (e: FxEvent) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
