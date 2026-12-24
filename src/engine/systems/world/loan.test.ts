import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import { LOANS_MOST, type LentDef } from '../../../data/steamWorks';
import { WALK_DAY_SEC } from '../../../data/time';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { deserialize, serialize } from '../../save';
import { createInitialState, type GameState } from '../../state';
import { endLife, rebirthState } from '../legacy';
import { borrowIt, bringBack, daysLeft, isLate, lendWhy, loanOf } from './loan';

const NOW = Date.UTC(2026, 9, 6, 12), KEEPER = 'redDust:shed.keeper', OTHER = 'redDust:hut.keeper';
const thing = (id: string, days = 3): LentDef => ({ id, name: id, says: 'x', days, back: 'y' });
const THINGS = ['lamp', 'rope', 'pole', 'kite'].map((x) => thing(x));
let g: Game;
const s = (): GameState => g.state;
const days = (n: number): void => { s().time.worldSec += n * WALK_DAY_SEC; };
beforeEach(() => {
  setClock(() => NOW);
  g = new Game(createInitialState(7, NOW), 'loan-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
});
afterEach(() => { g.dispose(); setClock(null); });

describe('something lent', () => {
  it('is kept as a loan and never as an item, and goes back once', () => {
    const bank = structuredClone(s().bank);
    expect(borrowIt(g, KEEPER, THINGS, 'lamp')).toBe(true);
    expect(borrowIt(g, KEEPER, THINGS, 'lamp')).toBe(false);
    expect(s().kept.world.loans).toHaveLength(1);
    expect(bringBack(g, OTHER, 'lamp')).toBe(false);
    expect([bringBack(g, KEEPER, 'lamp'), bringBack(g, KEEPER, 'lamp')]).toEqual([true, false]);
    expect(s().kept.world.loans).toEqual([]);
    expect(s().bank).toEqual(bank);
  });

  it('is three at the most, from everybody together', () => {
    for (const x of ['lamp', 'rope']) borrowIt(g, KEEPER, THINGS, x);
    expect(borrowIt(g, OTHER, THINGS, 'pole')).toBe(true);
    expect(s().kept.world.loans).toHaveLength(LOANS_MOST);
    expect(lendWhy(s(), OTHER, THINGS, 'kite')).toContain('Bring one back');
    expect(borrowIt(g, OTHER, THINGS, 'kite')).toBe(false);
  });

  it('is late a day after its last, and then its keeper lends nothing more until it is back, and nobody else minds', () => {
    borrowIt(g, KEEPER, THINGS, 'lamp');
    days(3);
    expect([daysLeft(s(), loanOf(s(), 'lamp')!, 3), isLate(s(), KEEPER, THINGS)]).toEqual([0, false]);
    days(1);
    expect(isLate(s(), KEEPER, THINGS)).toBe(true);
    const was = [s().spiritStones, s().player.karma];
    expect(lendWhy(s(), KEEPER, THINGS, 'rope')).toContain('late');
    expect(lendWhy(s(), OTHER, THINGS, 'rope')).toBeNull();
    days(500);
    expect(bringBack(g, KEEPER, 'lamp')).toBe(true);
    expect([s().spiritStones, s().player.karma]).toEqual(was);
    expect(lendWhy(s(), KEEPER, THINGS, 'rope')).toBeNull();
  });

  it('can go back when it is on no list any more, and holds nothing up until then', () => {
    borrowIt(g, KEEPER, THINGS, 'lamp');
    days(99);
    expect(isLate(s(), KEEPER, [thing('rope')])).toBe(false);
    expect(borrowIt(g, KEEPER, [thing('rope')], 'rope')).toBe(true);
    expect(bringBack(g, KEEPER, 'lamp')).toBe(true);
  });

  it('is kept by the save, forgotten by the next life, and not lent in a ranked season or under a name that is none', () => {
    borrowIt(g, KEEPER, THINGS, 'lamp');
    expect(deserialize(serialize(s()))!.kept.world.loans).toEqual(s().kept.world.loans);
    expect(borrowIt(g, KEEPER, THINGS, 'toString')).toBe(false);
    expect(borrowIt(g, 'constructor', THINGS, 'rope')).toBe(false);
    s().legacy.seasonal = true;
    expect(lendWhy(s(), KEEPER, THINGS, 'rope')).toContain('Ranked Ascent');
    s().legacy.seasonal = false;
    expect(s().kept.world.loans).toHaveLength(1);
    endLife(g, 'oldAge');
    expect(rebirthState(s())!.kept.world.loans).toEqual([]);
  });
});
