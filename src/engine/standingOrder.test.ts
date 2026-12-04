import { describe, expect, it } from 'vitest';
import { ORDER_MONTH_DAYS } from '../data/merchants';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { orderBlocker, orderFee, orderPerDay, tickStandingOrder } from './systems/standingOrder';

// Stage 66: the merchants' standing order for an immortal material (docs/STAGE-66-LOOSE-ENDS-PLAN.md).

const LINGZHI = 'cloudsea_lingzhi';

function game(): Game {
  const g = new Game(createInitialState(3, 0), 'test');
  g.createCharacter({ name: 'Order', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = 9;
  g.state.spiritStones = 1e9;
  return g;
}

const day = (g: Game, n = 1) => {
  g.state.time.worldSec += n * DAY_REAL_SEC;
  tickStandingOrder(g);
};

describe('the standing order', () => {
  it('opens at Earth Immortal, and a real hour of it is a third of an hour gathering', () => {
    const g = game();
    g.state.player.realm = 8;
    expect(orderBlocker(g.state, LINGZHI)).toMatch(/Earth Immortal/);
    g.state.player.realm = 9;
    expect(orderBlocker(g.state, LINGZHI)).toBeNull();
    // 19 s a herb: about 189 an hour; 15 world days an hour, so 4 a day, 60 an hour.
    expect(orderPerDay(LINGZHI)).toBe(4);
    expect(orderFee(LINGZHI)).toBe(4 * ORDER_MONTH_DAYS * 6000 * 3);
  });

  it('pays the month now, brings each day once, and charges the next month once', () => {
    const g = game();
    const before = g.state.spiritStones;
    expect(g.placeStandingOrder(LINGZHI)).toBe(true);
    expect(g.state.spiritStones).toBe(before - orderFee(LINGZHI));
    expect(g.state.bank[LINGZHI] ?? 0).toBe(0);
    day(g);
    expect(g.state.bank[LINGZHI]).toBe(4);
    // A reload on the boundary: the same day is not brought twice.
    const again = Game.fromState(deserialize(serialize(g.state))!, 'test', 0);
    tickStandingOrder(again);
    expect(again.state.bank[LINGZHI]).toBe(4);
    // A month on: 30 days brought, and the second month charged once.
    const stones = again.state.spiritStones;
    day(again, ORDER_MONTH_DAYS);
    expect(again.state.bank[LINGZHI]).toBe(4 * (ORDER_MONTH_DAYS + 1));
    expect(again.state.spiritStones).toBe(stones - orderFee(LINGZHI));
  });

  it('away for a long time: each month charged as it comes; one it cannot pay lapses the order', () => {
    const g = game();
    g.placeStandingOrder(LINGZHI);
    g.state.spiritStones = orderFee(LINGZHI); // enough for one more month, no more
    day(g, ORDER_MONTH_DAYS * 3);
    const o = g.state.standingOrder!;
    expect(o.lapsed).toBe(true);
    expect(g.state.bank[LINGZHI]).toBe(4 * ORDER_MONTH_DAYS * 2);
    expect(g.state.spiritStones).toBe(0);
    expect(g.state.log.some((l) => /could not pay/.test(l.text))).toBe(true);
    // Nothing more comes while it is lapsed.
    day(g, 5);
    expect(g.state.bank[LINGZHI]).toBe(4 * ORDER_MONTH_DAYS * 2);
  });

  it('cancelled, the paid days still come, nothing more is charged, then it ends', () => {
    const g = game();
    g.placeStandingOrder(LINGZHI);
    day(g, 3);
    g.cancelStandingOrder();
    const stones = g.state.spiritStones;
    day(g, ORDER_MONTH_DAYS + 5);
    expect(g.state.standingOrder).toBeUndefined();
    expect(g.state.bank[LINGZHI]).toBe(4 * ORDER_MONTH_DAYS);
    expect(g.state.spiritStones).toBe(stones);
  });
});
