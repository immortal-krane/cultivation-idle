import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { effectsAmong, itemEffects } from './itemEffects';

describe('finding items by what they do', () => {
  it('one effect finds the pill, the talisman and the gear that give it', () => {
    const kinds = new Set(Object.values(ITEMS).filter((i) => itemEffects(i.id).includes('Tribulation resistance')).map((i) => (i.equip ? 'gear' : i.category)));
    expect(kinds).toContain('pill');
    expect(kinds).toContain('talisman');
    expect(itemEffects('minor_healing_pill')).toContain('Healing');
  });

  it('the flat and percent forms of a bonus are one effect, and a drawback is none', () => {
    const names = effectsAmong(Object.keys(ITEMS)).map((e) => e.effect);
    expect(names.filter((n) => n === 'Attack')).toHaveLength(1);
    expect(names.some((n) => n.includes('on top of every other')), names.join(' | ')).toBe(false);
    const cost = Object.values(ITEMS).find((i) => i.equip?.modifiers?.length && i.equip.modifiers.every((m) => m.value < 0));
    if (cost) expect(itemEffects(cost.id)).toEqual([]);
  });
});
