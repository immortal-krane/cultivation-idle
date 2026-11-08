import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { gearUp, newSimGame } from './balance/sim';
import { playerStats } from './stats';
import { estimateTribulation, stormMeasure } from './systems/tribulation';

// Heaven measures the one who calls it (XjoeCZ): a body far past its realm draws a storm sized to it.
describe('a storm', () => {
  it('is its realm’s own for a cultivator in realm gear, at every tribulation', () => {
    expect(stormMeasure(1, 5)).toBe(1);
    for (let r = 1; r < REALMS.length; r++) {
      const t = REALMS[r].tribulation;
      if (!t || REALMS[r].locked) continue;
      const g = newSimGame(7);
      g.state.player.realm = r - 1;
      g.state.player.stage = REALMS[r - 1].stageNames.length - 1;
      gearUp(g, r - 1);
      expect(stormMeasure(playerStats(g.state, g.mods()).maxHp, r - 1), REALMS[r].name).toBe(1);
    }
  });

  it('still presses a body many times its realm’s, unless it comes prepared', () => {
    const target = 9;
    const g = newSimGame(7);
    g.state.player.realm = target - 1;
    g.state.player.stage = REALMS[target - 1].stageNames.length - 1;
    gearUp(g, target - 1);
    g.state.autoHeal = { itemId: null, thresholdPct: 50, heldDay: -1 };
    g.state.buffs.push({ id: 'testBody', name: 'Test body', kind: 'pill', remainingSec: 1e9, modifiers: [{ key: 'maxHpPct', value: 3000 }] });
    g.invalidate();
    g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
    // Thirty times the health once walked through this storm; now it is a real risk bare.
    expect(estimateTribulation(g, target).lightning).toBeLessThan(0.9);
  });
});
