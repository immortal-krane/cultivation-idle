import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { ITEMS } from '../data/items';
import { byBloodPurity, monsterMatches } from './listSearch';

describe('list search and sort', () => {
  it('a beast is found by the name of something it drops', () => {
    const m = Object.values(MONSTERS).find((x) => x.loot.some((l) => ITEMS[l.itemId]))!;
    const drop = ITEMS[m.loot.find((l) => ITEMS[l.itemId])!.itemId].name.toLowerCase();
    expect(monsterMatches(m, drop)).toBe(true);
    expect(monsterMatches(m, m.name.toLowerCase())).toBe(true);
    expect(monsterMatches(m, 'zzz-no-such-thing')).toBe(false);
  });

  it('beasts sort by blood purity, highest first, ties keep their order', () => {
    const list = [{ n: 'a', p: 10 }, { n: 'b', p: 90 }, { n: 'c', p: 10 }, { n: 'd', p: 50 }];
    expect(byBloodPurity(list, (x) => x.p).map((x) => x.n)).toEqual(['b', 'd', 'a', 'c']);
  });
});
