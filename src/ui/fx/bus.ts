// A tiny channel for presentation effects, so engine-driven feedback never touches game state. See docs/M8_SPEC.md §4.

export type FxTone = 'gold' | 'jade' | 'violet' | 'crimson';

export type FxEvent =
  | { type: 'breakthrough'; title: string; subtitle: string }
  | { type: 'toast'; icon: string; title: string; text?: string; tone: FxTone }
  | { type: 'flash'; tone: 'white' | 'crimson' };

const listeners = new Set<(e: FxEvent) => void>();

export function emitFx(event: FxEvent): void {
  for (const fn of listeners) fn(event);
}

export function onFx(fn: (e: FxEvent) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
