// Pools: how hot is too hot, the herbs that are only taken for a lesson, and the body road's own bath.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bodyRealmDef } from '../../../data/bodyRoad';
import { STARTER_MANUALS } from '../../../data/manuals';
import { WALK_DAY_SEC } from '../../../data/time';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { createInitialState, type GameState } from '../../state';
import { playerStats } from '../../stats';
import { bathHere, bears, heatOf, herbsWhy, soak, soakInBath, soakWithHerbs, type Pool } from './pool';

let now = 0;
let g: Game;
const s = (): GameState => g.state;
beforeEach(() => {
  now = Date.UTC(2026, 9, 6, 12);
  setClock(() => now);
  g = new Game(createInitialState(7, now), 'world-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  s().time.worldSec = 1440 * 10;
});
afterEach(() => { g.dispose(); setClock(null); });

const DAY = 86_400_000;
const at = (heat: 1 | 2 | 3 | 4 | 5): Pool<never> => ({ id: `p${heat}`, name: 'A pool', heat, says: 'Warm.', herbs: [['spirit_grass', 2]] });
const body = (realm: number, stage = 0): void => { Object.assign(s().bodyRoad, { realm, stage, progress: 0, bath: false }); s().player.realm = Math.max(s().player.realm, 1); };

describe('a pool', () => {
  it('is borne by whose body is hard enough, stood for a moment one degree above, and shut beyond it', () => {
    s().player.realm = 0;
    expect([1, 2, 3, 4].map((h) => heatOf(s(), at(h as 1)))).toEqual(['fine', 'fine', 'moment', 'never']);
    expect([soak(g, at(4), true), soak(g, at(3), true), soak(g, at(1), false)]).toEqual([null, 'moment', null]);
    body(3); expect(bears(s())).toBe(5);
    body(0); s().player.realm = 6; expect(bears(s())).toBe(5);
  });

  it('gives back a little health once a day, and only warmth after that', () => {
    const { maxHp } = playerStats(s(), g.mods());
    s().player.hp = maxHp * 0.1;
    expect(soak(g, at(1), true)).toBe('rest');
    expect(s().player.hp).toBeCloseTo(maxHp * 0.3, 5);
    expect(soak(g, at(2), true)).toBe('again');
    expect(s().player.hp).toBeCloseTo(maxHp * 0.3, 5);
    s().time.worldSec += WALK_DAY_SEC;
    s().player.hp = maxHp;
    expect(soak(g, at(1), true)).toBe('rest');
    expect(s().player.hp).toBe(maxHp);
  });

  it('takes the herbs for the day’s one body lesson, and never without it', () => {
    body(0); s().bank.spirit_grass = 5;
    expect(soakWithHerbs(g, at(1), true).join()).toContain('body lesson');
    expect(s().bank.spirit_grass).toBe(3);
    expect(soakWithHerbs(g, at(1), true)).toEqual([]);
    expect([s().bank.spirit_grass, herbsWhy(s(), at(1), true)]).toEqual([3, expect.stringContaining('lesson today')]);
    now += DAY;
    body(0, 3);
    expect(soakWithHerbs(g, at(1), true)).toEqual([]);
    body(0); s().player.realm = 1;
    expect(herbsWhy(s(), at(3), true)).toContain('long enough');
    s().bank.spirit_grass = 1;
    expect(herbsWhy(s(), at(1), true)).toContain('1 of 2');
    expect(soakWithHerbs(g, at(1), true)).toEqual([]);
    expect(s().bank.spirit_grass).toBe(1);
  });

  it('is where a bath of the body road can be poured in, when the stage waits for one and it is in the ring', () => {
    body(1); s().player.realm = 2;
    const { bath } = bodyRealmDef(2)!;
    expect(bathHere(s(), at(1), true)).toBe(false);
    s().bank[bath!] = 1;
    expect(herbsWhy(s(), at(1), true)).toContain('medicinal bath');
    expect([soakInBath(g, at(1), false), soakInBath(g, at(1), true), soakInBath(g, at(1), true)]).toEqual([false, true, false]);
    expect([s().bodyRoad.bath, s().bank[bath!] ?? 0]).toEqual([true, 0]);
  });

  it('is closed in a ranked season', () => {
    s().legacy.seasonal = true;
    expect(soak(g, at(1), true)).toBeNull();
  });
});
