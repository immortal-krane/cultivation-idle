import { afterEach, describe, expect, it, vi } from 'vitest';
import { MANUAL_LIST } from '../data/manuals';
import { newSimGame } from './balance/sim';
import { tidesAt } from './systems/heavensWill';

// A manual of several elements teaches each of their Daos as you circulate it (Xie Yang, 2026-12-05).

afterEach(() => vi.useRealTimers());

describe('a multi-element manual and the Dao', () => {
  it('feeds the Dao of each element it circulates, and no other', () => {
    const manual = MANUAL_LIST.find((m) => m.elements?.join() === 'water,fire')!;
    // On a day heaven favours nothing: in the week it favoured Fire, Fire was rightly ahead (2026-12-22).
    let day = new Date(2026, 9, 1, 12).getTime();
    while (tidesAt(day).length) day += 86_400_000;
    vi.useFakeTimers();
    vi.setSystemTime(day);
    const g = newSimGame(4);
    const s = g.state;
    s.player.realm = 3;
    s.player.root = { grade: 'earth', elements: [{ element: 'water', purity: 80 }, { element: 'fire', purity: 80 }] };
    s.player.learnedManuals.push(manual.id);
    s.player.manual = manual.id;
    for (const d of Object.values(s.daos)) Object.assign(d, { level: 0, percent: 0 });
    g.invalidate();
    g.meditate();
    for (let i = 0; i < 3600; i++) g.step(1);
    const held = (id: 'water' | 'fire' | 'metal') => s.daos[id].level * 100 + s.daos[id].percent;
    expect(held('water')).toBeGreaterThan(0);
    expect(held('fire')).toBeGreaterThan(0);
    expect(held('water')).toBeCloseTo(held('fire'), 5);
    expect(held('metal')).toBe(0);
  });
});
