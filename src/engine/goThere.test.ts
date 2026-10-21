import { describe, expect, it } from 'vitest';
import { sourcePageOf } from './systems/skills';

// Getting around the game (the roadmap): where a thing comes from, as a page a button can open.

describe('where a thing comes from', () => {
  it('a gathered herb is a profession, a crafted pill its craft, a beast part Combat', () => {
    expect(sourcePageOf('spirit_grass')?.page).toBe('skill:herbGathering');
    expect(sourcePageOf('spirit_ink')?.page).toBe('skill:talismans');
    expect(sourcePageOf('wolf_pelt')?.page).toBe('combat');
    expect(sourcePageOf('no_such_thing')).toBeNull();
  });
});
