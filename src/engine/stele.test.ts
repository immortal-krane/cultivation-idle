import { describe, expect, it } from 'vitest';
import { RIVALS } from '../data/rivals';
import { CHALLENGE_INTERVAL_DAYS } from '../data/stele';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { duelPower } from './systems/power';
import { rivalStats } from './systems/rivals';
import { tickStele } from './systems/stele';

// The slab keeps up with who is strong (the owner's screenshot: a Body Integration rival stood above
// a Great Ascension player for good, with Earth Immortals stuck below, because rivals fought only
// their direct neighbours and never across the player's name).

function game(): Game {
  const g = new Game(createInitialState(71, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 8;
  // Years in: the rivals have grown apart, some far ahead of others.
  g.state.time.worldSec = DAY_REAL_SEC * 365 * 40;
  return g;
}

describe('the slab', () => {
  it('a weak rival above you and strong ones below are sorted out in a few rounds, across your name', () => {
    const g = game();
    const s = g.state;
    const power = (id: string) => duelPower(rivalStats(s, RIVALS.find((r) => r.id === id)!)).power;
    const byPower = RIVALS.map((r) => r.id).sort((a, b) => power(a) - power(b));
    // The worst order there is: weakest at the top, you in the middle, strongest at the bottom.
    const half = Math.floor(byPower.length / 2);
    s.stele.order = [...byPower.slice(0, half), 'you', ...byPower.slice(half)];
    s.stele.lastChallengeDay = 0;
    const stale = byPower[0];
    // Forty rounds (thirty until the painter's and calligrapher's rivals made the slab longer, 2026-11-15):
    // over thirty seeds the slab sorted in 7 to 27 (about 16; the geniuses of
    // data/cast.ts make it quicker). Twelve passed on this seed's luck alone, at 11.
    for (let round = 1; round <= 40; round++) {
      s.time.worldSec += DAY_REAL_SEC * CHALLENGE_INTERVAL_DAYS;
      s.stele.pending = null;
      tickStele(g);
    }
    const order = s.stele.order;
    // Your place is your own: only your duels move it.
    expect(order.indexOf('you')).toBe(half);
    // The weakest has fallen below you, and the strongest has climbed above you.
    expect(order.indexOf(stale)).toBeGreaterThan(order.indexOf('you'));
    expect(order.indexOf(byPower[byPower.length - 1])).toBeLessThan(order.indexOf('you'));
  });
});
