import { describe, expect, it } from 'vitest';
import { ITEMS, ITEM_LIST } from './items';
import { compareItems, gradesForSearch, gradeToOpen, itemBaseName, itemGradeLabel, itemMatches, itemName, sortItems } from './itemNames';

describe('item names', () => {
  it('puts a real grade after the name', () => {
    expect(ITEMS.clear_mind_pill_heaven.name).toBe('Heaven-Grade Clear Mind Pill');
    expect(itemName('clear_mind_pill_heaven')).toBe('Clear Mind Pill (Heaven Grade)');
    expect(itemName('clear_mind_pill_low')).toBe('Clear Mind Pill (Low Grade)');
    expect(itemName('iron_sword_fine')).toBe('Cold Iron Sword (Fine)');
    expect(itemName('heavens_mandate_talisman_heavenmade')).toBe('Heaven’s Mandate Talisman (Heaven-Made)');
    expect(itemBaseName('iron_sword_mythic')).toBe('Cold Iron Sword');
    expect(itemGradeLabel('iron_sword_mythic')).toBe('Mythic');
  });

  it('leaves plain, ungraded and proper names as they are', () => {
    // The base of a graded item is the plain one, and says no grade.
    expect(itemName('clear_mind_pill')).toBe('Clear Mind Pill');
    expect(itemName('iron_sword')).toBe('Cold Iron Sword');
    // A proper name that starts with a grade-like word, and a meaningful prefix.
    expect(itemName('heavens_mandate_talisman')).toBe('Heaven’s Mandate Talisman');
    expect(itemName('manual_five_elements')).toBe('Jade Slip: Five Elements Primordial Sutra');
    expect(itemName('tech_vajra')).toBe('Martial Scroll: Unbreakable Vajra Body');
    // Something without grades at all, and an id nothing knows.
    expect(itemName('lotus_seed_cake')).toBe('Lotus Seed Cake');
    expect(itemName('no_such_item')).toBe('no_such_item');
  });

  it('keeps a forged piece’s own words and moves only its grade', () => {
    const id = 'iron_sword_fine@edge1r0+m1';
    expect(ITEMS[id]?.name).toBe('Keen I Fine Cold Iron Sword +1');
    expect(itemName(id)).toBe('Keen I Cold Iron Sword +1 (Fine)');
  });

  it('finds an item by its name, its grade, or the name it used to have', () => {
    expect(itemMatches('clear_mind_pill_heaven', 'clear mind')).toBe(true);
    expect(itemMatches('clear_mind_pill_heaven', 'heaven grade')).toBe(true);
    expect(itemMatches('clear_mind_pill_heaven', 'Heaven-Grade Clear Mind')).toBe(true);
    expect(itemMatches('clear_mind_pill_heaven', 'pill heaven')).toBe(true);
    expect(itemMatches('clear_mind_pill_heaven', 'iron')).toBe(false);
    expect(itemMatches('clear_mind_pill', '')).toBe(true);
  });

  it('changes no id and names every item', () => {
    for (const def of ITEM_LIST) {
      expect(itemName(def.id).length).toBeGreaterThan(0);
      // Every graded variant is found under its plain name.
      if (def.baseId && def.baseId !== def.id) expect(itemName(def.id).startsWith(ITEMS[def.baseId].name)).toBe(true);
    }
  });
});

describe('a grade chosen by search (Storage Ring, 2026-11-25)', () => {
  // Held lowest first, as the ring's slot keeps them.
  const held = ['clear_mind_pill_low', 'clear_mind_pill_heaven'];

  it('opens the grade the search names, not the best held', () => {
    expect(gradeToOpen(held, null, 'low grade clear mind')).toBe('clear_mind_pill_low');
    expect(gradeToOpen(held, null, 'Clear Mind Pill (Low Grade)')).toBe('clear_mind_pill_low');
    expect(gradeToOpen(held, null, 'heaven grade clear mind')).toBe('clear_mind_pill_heaven');
  });

  it('opens the best held when the search names no grade, or nothing is typed', () => {
    expect(gradeToOpen(held, null, 'clear mind')).toBe('clear_mind_pill_heaven');
    expect(gradeToOpen(held, null, '')).toBe('clear_mind_pill_heaven');
    expect(gradeToOpen(held, undefined, '   ')).toBe('clear_mind_pill_heaven');
  });

  it('keeps a grade picked by hand while it is held, and lets it go when it is not', () => {
    expect(gradeToOpen(held, 'clear_mind_pill_heaven', 'low grade clear mind')).toBe('clear_mind_pill_heaven');
    expect(gradeToOpen(held, 'clear_mind_pill_high', 'low grade clear mind')).toBe('clear_mind_pill_low');
    expect(gradeToOpen([], null, 'low')).toBeUndefined();
  });

  it('marks junk only on the grades the search points at', () => {
    expect(gradesForSearch(held, 'low grade clear mind')).toEqual(['clear_mind_pill_low']);
    expect(gradesForSearch(held, 'clear mind')).toEqual(held);
    expect(gradesForSearch(held, '')).toEqual(held);
  });

  it('finds the plain grade by its grade name too', () => {
    expect(itemMatches('clear_mind_pill', 'mid grade clear mind')).toBe(true);
    expect(itemMatches('clear_mind_pill', 'low grade clear mind')).toBe(false);
    expect(itemMatches('clear_mind_pill_heaven', 'low grade clear mind')).toBe(false);
    expect(gradeToOpen(['clear_mind_pill_low', 'clear_mind_pill', 'clear_mind_pill_heaven'], null, 'mid-grade clear mind')).toBe('clear_mind_pill');
  });
});

describe('item order', () => {
  it('groups grades under their name, in the game’s grade order', () => {
    const ids = ['iron_sword_mythic', 'clear_mind_pill_heaven', 'iron_sword', 'clear_mind_pill_low', 'clear_mind_pill', 'iron_sword_fine', 'clear_mind_pill_high', 'lotus_seed_cake'];
    expect(sortItems(ids)).toEqual(['clear_mind_pill_low', 'clear_mind_pill', 'clear_mind_pill_high', 'clear_mind_pill_heaven', 'iron_sword', 'iron_sword_fine', 'iron_sword_mythic', 'lotus_seed_cake']);
  });

  it('is stable: the same items in any order come out the same', () => {
    const ids = ITEM_LIST.slice(0, 400).map((d) => d.id);
    const once = sortItems(ids);
    expect(sortItems([...ids].reverse())).toEqual(once);
    for (let i = 1; i < once.length; i++) expect(compareItems(once[i - 1], once[i])).toBeLessThan(0);
  });
});
