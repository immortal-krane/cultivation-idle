import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error - a plain .mjs build script, with no type declarations
import { hanInSource } from './build-fonts.mjs';

/**
 * The brush face ships cut down to the characters the game writes (scripts/build-fonts.mjs). A seal
 * or heading added without re-cutting it would quietly fall back to the system's plain face, so
 * every Chinese character in src/ must be in the cut font.
 */
describe('the cut brush face', () => {
  it('holds every Chinese character the source writes (run `npm run fonts` if not)', () => {
    const held = new Set<string>([...JSON.parse(readFileSync(new URL('../src/assets/fonts/ma-shan-zheng.json', import.meta.url), 'utf8')).chars]);
    const missing = (hanInSource() as string[]).filter((c) => !held.has(c));
    expect(missing.join('')).toBe('');
  });
});
