import type { RiddleDef } from '../data/festivals';

/** The same order for a riddle's answers every time it is shown, and not always the right one first. */
export function shuffled(r: RiddleDef): string[] {
  let h = 0;
  for (const c of r.id) h = (h * 31 + c.charCodeAt(0)) | 0;
  const at = Math.abs(h) % 3;
  const [right, ...wrong] = r.answers;
  const out = [...wrong];
  out.splice(at, 0, right);
  return out;
}
