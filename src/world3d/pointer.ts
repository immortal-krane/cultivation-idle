// Kept apart from the touch controls (TouchControls.tsx), so fast refresh can reload those on their own.

/** Whether the screen is worked with a finger rather than a mouse (M19.8). */
export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}
