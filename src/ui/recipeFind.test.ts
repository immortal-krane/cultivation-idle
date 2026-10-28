import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { actionsForSkill } from '../data/skills';
import { recipeKind, recipeKinds, recipeMatches } from './recipeFind';

describe('finding a recipe (XjoeCZ)', () => {
  it('sorts puppets by their work and weapons by what they are', () => {
    const puppets = recipeKinds(actionsForSkill('puppetry'));
    expect(puppets).toEqual(expect.arrayContaining(['Worker puppets', 'Combat puppets']));
    const forging = recipeKinds(actionsForSkill('forging'));
    expect(forging).toEqual(expect.arrayContaining(['Swords', 'Spears', 'Robes', 'Treasures']));
    // Every forging recipe has a kind, and none is left as "Other".
    expect(actionsForSkill('forging').map(recipeKind)).not.toContain('Other');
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
});
