/** Parts of the drawing the frame-time test (e2e-frametime) has switched off, to measure them. Dev and test builds only. */
export function walkSkipped(what: string): boolean {
  if (!(import.meta.env.DEV || import.meta.env.MODE === 'a11y')) return false;
  return !!(window as unknown as { __walkSkip?: Set<string> }).__walkSkip?.has(what);
}
