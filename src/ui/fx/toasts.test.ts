import { describe, expect, it } from 'vitest';
import { mergeToast, type Toast } from './toasts';

const find = (id: number, text: string) => ({ id, icon: '💎', title: 'Rare find', text, tone: 'gold' as const });

describe('toasts that come together', () => {
  it('make four rare finds one, the newest named, with how many', () => {
    let list: Toast[] = [];
    for (let i = 1; i <= 4; i++) list = mergeToast(list, find(i, `Scroll ${i}`), 2).list;
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id: 1, count: 4, text: 'Scroll 4' });
  });

  it('keep different kinds apart, and no more than the screen takes', () => {
    let list: Toast[] = [];
    list = mergeToast(list, find(1, 'a'), 2).list;
    list = mergeToast(list, { id: 2, icon: '⚔', title: 'Defeated', tone: 'crimson' }, 2).list;
    list = mergeToast(list, { id: 3, icon: '🌟', title: 'Breakthrough', tone: 'jade' }, 2).list;
    expect(list.map((t) => t.title)).toEqual(['Defeated', 'Breakthrough']);
    // One joining an older toast brings it to the front, as the newest.
    list = mergeToast(list, { id: 4, icon: '⚔', title: 'Defeated', tone: 'crimson' }, 2).list;
    expect(list.map((t) => t.title)).toEqual(['Breakthrough', 'Defeated']);
    expect(list[1].count).toBe(2);
  });
});
