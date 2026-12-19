import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { actionsForSkill } from '../data/skills';
import { FISH_BY_ID } from '../data/fishing';
import { byUnlockLevel, inKind, recipeKind, recipeKinds, recipeMatches } from './recipeFind';
import type { SkillActionDef } from '../data/types';

describe('finding a recipe (XjoeCZ)', () => {
  it('sorts puppets by their work and weapons by what they are', () => {
    const puppets = recipeKinds(actionsForSkill('puppetry'));
    expect(puppets).toEqual(expect.arrayContaining(['Worker puppets', 'Combat puppets']));
    const forging = recipeKinds(actionsForSkill('forging'));
    expect(forging).toEqual(expect.arrayContaining(['Swords', 'Spears', 'Robes', 'Treasures']));
    // Every forging recipe has a kind, and none is left as "Other".
    expect(actionsForSkill('forging').map(recipeKind)).not.toContain('Other');
  });

  // The UI review (2026-12-09): one category each, so pills, dishes and talismans go by what they are for.
  it('sorts pills, dishes and talismans by what they are for', () => {
    for (const skill of ['alchemy', 'cuisine', 'talismans'] as const) {
      const kinds = recipeKinds(actionsForSkill(skill));
      expect(kinds.length, skill).toBeGreaterThan(1);
      expect(kinds, skill).not.toContain('Other');
    }
    expect(recipeKinds(actionsForSkill('alchemy'))).toEqual(expect.arrayContaining(['For cultivation', 'For healing', 'For breakthroughs and storms']));
  });

  it('gives Spirit Cuisine a Fish tab of the dishes that take a fish', () => {
    const cuisine = actionsForSkill('cuisine');
    const fishy = cuisine.filter((a) => inKind(a, 'Fish'));
    expect(fishy.length).toBeGreaterThan(0);
    expect(fishy.length).toBeLessThan(cuisine.length);
    expect(recipeKinds(cuisine)).toContain('Fish');
    for (const a of fishy) expect(a.inputs.some((i) => FISH_BY_ID[i.itemId])).toBe(true);
    for (const a of cuisine.filter((x) => !fishy.includes(x))) expect(a.inputs.some((i) => FISH_BY_ID[i.itemId])).toBe(false);
    // A profession with no fish dish gets no Fish tab.
    expect(recipeKinds(actionsForSkill('forging'))).not.toContain('Fish');
  });

  it('offers no kinds where everything is one kind', () => {
    expect(recipeKinds(actionsForSkill('herbGathering'))).toEqual([]);
  });

  it('finds a recipe by a word of its name or of what it takes, in any case', () => {
    const forging = actionsForSkill('forging');
    const first = forging[0];
    expect(recipeMatches(first, first.name.split(' ')[0].toUpperCase())).toBe(true);
    // By what it takes: every recipe needing the first one's first ingredient, and that one among them.
    const takes = ITEMS[first.inputs[0].itemId].name.toLowerCase();
    expect(forging.filter((a) => recipeMatches(a, takes))).toContain(first);
    expect(recipeMatches(first, 'zzzz nothing like this')).toBe(false);
    expect(recipeMatches(first, '   ')).toBe(true);
  });

  it('finds a pill by what it does at once, not only by a bonus it gives (WellHi)', () => {
    const alchemy = actionsForSkill('alchemy');
    const gives = (word: string, has: (id: string) => boolean) => {
      const found = alchemy.filter((a) => recipeMatches(a, word));
      const wanted = alchemy.filter((a) => a.outputs.some((o) => has(o.itemId)));
      expect(wanted.length, word).toBeGreaterThan(0);
      for (const a of wanted) expect(found, `${word}: ${a.name}`).toContain(a);
    };
    gives('cultivation', (id) => !!ITEMS[id].pill?.cultivation);
    gives('lifespan', (id) => !!ITEMS[id].pill?.lifespan);
    gives('heal', (id) => !!ITEMS[id].pill?.heal);
  });

  it('lists recipes lowest level first, open ones first at one level, ties in data order', () => {
    const mk = (id: string, level: number, realmReq?: number) => ({ id, level, realmReq }) as unknown as SkillActionDef;
    const list = [mk('c', 9), mk('locked3', 3, 5), mk('a', 3), mk('locked', 1, 5), mk('b', 3), mk('d', 5)];
    const out = byUnlockLevel(list, (x) => x.realmReq === undefined).map((x) => x.id);
    expect(out).toEqual(['locked', 'a', 'b', 'locked3', 'd', 'c']);
  });
});
