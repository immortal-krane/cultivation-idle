import { useEffect, useState } from 'react';

// Kept apart from the touch controls (TouchControls.tsx), so fast refresh can reload those on their own.

/** Whether the screen is worked with a finger rather than a mouse (M19.8). */
export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

/**
 * Whether to show the thumbstick and the finger buttons: on a phone from the start, and anywhere
 * else from the first time a finger lands.
 *
 * The browser's answer alone (isCoarsePointer) is about the main pointer only, and a phone with a
 * pen, a tablet with a keyboard case and a laptop with a touch screen all say "a mouse". Their
 * players were shown W A S D and had no way to walk their own cave abode (a review, 2026-11-29).
 * A real touch settles it, and a mouse on those machines never brings the stick up.
 */
export function useFingers(): boolean {
  const [touch, setTouch] = useState(isCoarsePointer);
  useEffect(() => {
    if (touch) return;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') setTouch(true);
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onDown);
  }, [touch]);
  return touch;
}
