import { describe, expect, it } from 'vitest';
import { CONTRIBUTORS } from './contributors';

// The Contributor Tablet (roadmap stage 48): every line names someone, says what shipped, and when.
describe('the Contributor Tablet', () => {
  it('has a name, an idea and a real ship date on every line, and no line twice', () => {
    for (const c of CONTRIBUTORS) {
      expect(c.name.trim(), 'a line with no name').not.toBe('');
      expect(c.idea.trim(), `${c.name}: no idea given`).not.toBe('');
      expect(c.shipped, `${c.name}: ship date not YYYY-MM-DD`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(c.shipped)), `${c.name}: not a real date`).toBe(false);
    }
    const keys = CONTRIBUTORS.map((c) => `${c.name}:${c.idea}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
