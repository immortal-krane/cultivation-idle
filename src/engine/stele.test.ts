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
    // Sixty rounds. It was forty (thirty until the painter's and calligrapher's rivals made the slab
    // longer, 2026-11-15), measured then at 7 to 27 over thirty seeds. Measured again on 2026-11-29 it
    // was 17 to 42 (about 29), this seed at 38 of its 40; and with the fourth and fifth root slowed
    // less (data/roots.ts, ROOT_TIME) the slow-rooted rivals stand closer to the rest and it is 21 to
    // 48 (about 34), this seed at 41. The slab still sorts; forty was this seed's luck.
    for (let round = 1; round <= 60; round++) {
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

describe('a challenge cut against you (2026-11-16)', () => {
  // A player answered a stone challenge while meditating: the counter went up and nothing else, no
  // bout, no stones and nothing in the log, because a duel is refused while you are busy.
  const pendingStones = (g: Game) => {
    const s = g.state;
    const rivalId = s.stele.order?.find((id) => id !== 'you') ?? RIVALS[0].id;
    g.answerSteleChallenge(false); // clear any left from setup
    s.rivals[rivalId].brokenUntilDay = -1;
    s.rivals[rivalId].purse = 1e15;
    s.spiritStones = 1e15;
    s.stele.pending = { rivalId, stake: 'stones', atDay: 0 };
    return rivalId;
  };

  it('is fought while you meditate, and the stones change hands', () => {
    const g = game();
    g.state.stele.order = ['you', ...RIVALS.map((r) => r.id)];
    pendingStones(g);
    g.state.action = { type: 'meditate' } as typeof g.state.action;
    const before = g.state.spiritStones;
    const answered = g.state.stele.answered;
    const r = g.answerSteleChallenge(true);
    expect(r && typeof r !== 'string').toBe(true);
    expect(g.state.spiritStones).not.toBe(before);
    expect(g.state.stele.answered).toBe(answered + 1);
    expect(g.state.log.some((l) => /defeat/.test(l.text))).toBe(true);
  });

  it('logs what changed hands, win or lose', () => {
    const g = game();
    g.state.stele.order = ['you', ...RIVALS.map((r) => r.id)];
    pendingStones(g);
    g.answerSteleChallenge(true);
    expect(g.state.log.some((l) => /spirit stones/.test(l.text) && /(defeat)/.test(l.text))).toBe(true);
  });

  it('says so when the stones cannot be staked, instead of paying nothing in silence', () => {
    const g = game();
    g.state.stele.order = ['you', ...RIVALS.map((r) => r.id)];
    pendingStones(g);
    g.state.spiritStones = 0;
    const r = g.answerSteleChallenge(true);
    expect(r && typeof r !== 'string' && /No stones were staked/.test(r.text)).toBe(true);
    expect(g.state.log.some((l) => /friendly bout with no stones/.test(l.text))).toBe(true);
  });

  it('when no bout can be fought, says why and is not counted as answered', () => {
    const g = game();
    g.state.stele.order = ['you', ...RIVALS.map((r) => r.id)];
    const rivalId = pendingStones(g);
    g.state.rivals[rivalId].brokenUntilDay = 1e9;
    const answered = g.state.stele.answered;
    const r = g.answerSteleChallenge(true);
    expect(typeof r).toBe('string');
    expect(r).toMatch(/lapses/);
    expect(g.state.stele.answered).toBe(answered);
    expect(g.state.stele.pending).toBeNull();
  });
});
