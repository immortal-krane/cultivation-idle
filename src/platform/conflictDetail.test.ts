import { describe, expect, it } from 'vitest';
import { createInitialState } from '../engine/state';
import { copyDetail, lifeWarning } from './conflictDetail';

describe('the conflict screen’s detail (idle audit, Phase 3 row 9)', () => {
  it('says which life each copy is in, and warns when one holds a rebirth', () => {
    const first = createInitialState(1, 0);
    first.player.realm = 9;
    const reborn = createInitialState(2, 0);
    reborn.legacy.lives = 1;
    reborn.legacy.perks = { a: 2, b: 0, c: 1 };
    reborn.legacy.rootsFound = ['void'];
    const a = copyDetail(first);
    const b = copyDetail(reborn);
    expect(a.life).toBe(1);
    expect(b).toMatchObject({ life: 2, perks: 2, namedRoots: 1 });
    expect(lifeWarning(a, b)).toMatch(/^The cloud’s copy is in life 2, a life further on/);
    expect(lifeWarning(b, a)).toMatch(/^This device’s copy is in life 2/);
    expect(lifeWarning(a, a)).toBeNull();
  });
});
