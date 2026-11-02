import { describe, expect, it } from 'vitest';
import { sourcePageOf } from './systems/skills';
import { itemSources } from './systems/codex';
import { REGIONS } from '../data/combat';
import { REGION_MAP_BY_ID } from '../data/map';

// Getting around the game (the roadmap): where a thing comes from, as a page a button can open.

describe('where a thing comes from', () => {
  it('a gathered herb is a profession, a crafted pill its craft, a beast part Combat', () => {
    expect(sourcePageOf('spirit_grass')?.page).toBe('skill:herbGathering');
    expect(sourcePageOf('spirit_ink')?.page).toBe('skill:talismans');
    expect(sourcePageOf('wolf_pelt')?.page).toBe('combat');
    expect(sourcePageOf('no_such_thing')).toBeNull();
  });
});

describe('a Go button beside where a thing comes from', () => {
  it('opens the hunting ground that drops it, or the place that sells it, not only the page (WalterGrey)', () => {
    const drop = itemSources('wolf_pelt').find((x) => x.page === 'combat')!;
    expect(drop.to).toMatch(/^combat:/);
    expect(REGIONS.some((r) => `combat:${r.id}` === drop.to)).toBe(true);
    const sold = Object.values(REGION_MAP_BY_ID).length && itemSources('spirit_jade').find((x) => x.hint === 'Sold at a market');
    if (sold && sold.to) expect(REGION_MAP_BY_ID[sold.to.slice('world:'.length)]).toBeDefined();
  });
});
