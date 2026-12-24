import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_MANUALS } from '../../../data/manuals';
import { WALK_DAY_SEC } from '../../../data/time';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { createInitialState } from '../../state';
import { bondOf, GIFT_BEST, GIFT_LIKED, GIFTS_MOST, giftWhy, giveGift } from './bond';
import { worldAfterRebirth } from './state';

const WHO = 'redDust:inventedYard.keeper', LIKES = ['spirit_rice', 'spirit_grass'];
const now = Date.UTC(2026, 9, 6, 12);
let g: Game;
beforeEach(() => {
  setClock(() => now);
  g = new Game(createInitialState(7, now), 'bond-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  g.state.bank = { spirit_rice: 20, spirit_grass: 20 };
});
afterEach(() => { g.dispose(); setClock(null); });
const give = (item: string, likes = LIKES) => giveGift(g, WHO, likes, item);
const nextDay = () => { g.state.time.worldSec += WALK_DAY_SEC; };

describe('gifts to somebody', () => {
  it('leave the ring, and are worth more when it is what they like best', () => {
    expect(give('spirit_grass')).toBe(GIFT_LIKED);
    expect(g.state.bank.spirit_grass).toBe(19);
    nextDay();
    expect(give('spirit_rice')).toBe(GIFT_BEST);
    expect(bondOf(g.state, WHO).p).toBe(GIFT_LIKED + GIFT_BEST);
  });

  it('count once a day of the walk, and a second press takes nothing', () => {
    give('spirit_rice');
    const was = JSON.stringify([g.state.bank, g.state.kept.world]);
    expect(give('spirit_rice')).toBeNull();
    expect(give('spirit_grass')).toBeNull();
    expect(JSON.stringify([g.state.bank, g.state.kept.world])).toBe(was);
  });

  it('are worth twelve in all, and then are not taken any more', () => {
    for (let i = 0; i < 9; i++) { give('spirit_grass'); give('spirit_rice'); nextDay(); }
    expect(bondOf(g.state, WHO).p).toBe(GIFTS_MOST);
    const { spirit_grass, spirit_rice } = g.state.bank;
    expect(give('spirit_grass')).toBeNull();
    expect(giftWhy(g.state, WHO, LIKES, 'spirit_grass')).toContain('enough presents');
    expect([g.state.bank.spirit_grass, g.state.bank.spirit_rice]).toEqual([spirit_grass, spirit_rice]);
  });

  it('are refused when it is not liked, not there, locked, or the name is none', () => {
    g.state.bank.spirit_stone_low = 5;
    expect(give('spirit_stone_low')).toBeNull();
    expect(give('constructor', ['constructor'])).toBeNull();
    g.state.bank.spirit_rice = 0;
    expect(giftWhy(g.state, WHO, LIKES, 'spirit_rice')).toContain('You hold 0 of 1');
    g.state.locked.push('spirit_grass');
    expect(give('spirit_grass')).toBeNull();
    expect(g.state.bank.spirit_grass).toBe(20);
    expect(giveGift(g, 'constructor', LIKES, 'spirit_grass')).toBeNull();
    expect(g.state.kept.world.bonds).toEqual({});
  });

  it('are none in a ranked season, and the next life meets a stranger', () => {
    give('spirit_rice');
    expect(worldAfterRebirth(g.state.kept.world).bonds).toEqual({});
    nextDay();
    g.state.legacy.seasonal = true;
    expect(give('spirit_rice')).toBeNull();
    expect(g.state.bank.spirit_rice).toBe(19);
  });
});
