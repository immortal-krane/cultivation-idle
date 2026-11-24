import { describe, expect, it } from 'vitest';
import { ITEM_LIST } from '../data/items';
import { itemMark } from './itemMark';

describe('itemMark', () => {
  it('tells unlike items that share an emoji apart', () => {
    expect(itemMark('minor_healing_pill').kind).toBe('pill');
    expect(itemMark('spirit_jade').kind).toBe('material');
    expect(itemMark('jade_furnace').kind).toBeNull();
  });
  it('ranks a low pill below a peak pill, with a name for each', () => {
    const low = itemMark('minor_healing_pill_low');
    const peak = itemMark('minor_healing_pill_peak');
    expect(low.grade).toBe(1);
    expect(peak.grade).toBe(4);
    expect(low.gradeName).toBe('Low-Grade');
    expect(peak.gradeName).toBe('Peak-Grade');
    expect(low.color).not.toBe(peak.color);
  });
  it('leaves plain materials unmarked by grade and knows unknown ids', () => {
    expect(itemMark('spirit_jade').grade).toBe(0);
    expect(itemMark('nope').kind).toBeNull();
  });
  it('marks gear, scrolls and glyphs', () => {
    expect(itemMark('iron_sword').kind).toBe('gear');
    expect(itemMark('iron_sword_fine').grade).toBe(2);
    const glyph = ITEM_LIST.find((i) => i.glyph)!;
    expect(itemMark(glyph.id).kind).toBe('glyph');
    expect(itemMark(glyph.id).grade).toBe(glyph.glyph!.grade + 1);
  });
});
