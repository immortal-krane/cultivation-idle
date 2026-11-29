import { describe, expect, it } from 'vitest';
import { DAO_CATEGORIES, DAOS, daosIn } from '../data/daos';
import { puppetItemId, PUPPETS } from '../data/puppets';
import { itemStatLines } from './itemStats';

describe('what an item card says a puppet does (a review, 2026-11-29)', () => {
  it('gives a combat puppet its bonuses and its blow', () => {
    const lines = itemStatLines(puppetItemId('bladePuppet'));
    expect(lines).toContain('Strikes for 50% of your attack every 2.5 s');
    expect(lines.some((l) => l.startsWith('While it fights beside you: '))).toBe(true);
  });

  it('gives a worker its pace and what it can work at', () => {
    expect(itemStatLines(puppetItemId('ironMiner'))).toEqual(expect.arrayContaining(['Works at 50% speed', 'Can work at: Mining']));
    expect(itemStatLines(puppetItemId('cloudTending')).some((l) => l.startsWith('While it works: '))).toBe(true);
  });

  it('says something for every puppet there is', () => {
    for (const p of PUPPETS) expect(itemStatLines(puppetItemId(p.id)).length, p.name).toBeGreaterThan(0);
  });
});

describe("the queue's Dao picker, grouped by kind (ActivityQueue.tsx)", () => {
  it('has every Dao in one group and no other, so grouping drops none', () => {
    const grouped = DAO_CATEGORIES.flatMap((c) => daosIn(c.id));
    expect([...grouped].sort()).toEqual(Object.keys(DAOS).sort());
  });
});
