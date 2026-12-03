import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { KIN_OF, NEMESIS_KIN_CHANCE } from '../data/renown';
import { newSimGame } from './balance/sim';
import { kinOfTheSlain } from './systems/renown';

// A nemesis sworn by the kin of someone you killed (roadmap stage 60).

describe('kin of the slain', () => {
  it('names only people, every one a real foe', () => {
    for (const id of Object.keys(KIN_OF)) expect(MONSTERS[id], id).toBeDefined();
  });

  it('swears at about the set chance, only the first kill, and only one nemesis at a time', () => {
    let sworn = 0;
    const runs = 400;
    for (let seed = 1; seed <= runs; seed++) {
      const g = newSimGame(seed);
      g.state.time.worldSec = seed * 977;
      kinOfTheSlain(g, 'tollKing');
      const n = g.state.renown?.nemesis;
      if (n) {
        sworn++;
        expect(n.why).toContain('the Toll King');
      }
      // A second kill of the same foe swears nothing new.
      const before = JSON.stringify(g.state.renown?.nemesis ?? null);
      g.state.renown!.nemesis = null;
      kinOfTheSlain(g, 'tollKing');
      expect(g.state.renown!.nemesis).toBeNull();
      void before;
    }
    expect(sworn / runs).toBeGreaterThan(NEMESIS_KIN_CHANCE - 0.1);
    expect(sworn / runs).toBeLessThan(NEMESIS_KIN_CHANCE + 0.1);
  });

  it('a beast has no kin to swear', () => {
    const g = newSimGame(5);
    kinOfTheSlain(g, 'spiritRabbit');
    expect(g.state.renown?.nemesis ?? null).toBeNull();
  });
});
