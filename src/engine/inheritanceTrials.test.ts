import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { gearUp, newSimGame } from './balance/sim';
import { trialPathLevel, trialSealer } from './systems/secretRealm';
import { playerDuelStats } from './systems/rivals';
import { simulateFight } from './systems/quickFight';
import { REALM_FIGHT_MAX_SEC, SECRET_REALMS } from '../data/secretRealms';
import { DEVIATIONS_COUNTED, heartDemonParts } from './systems/tribulation';

// The inheritance trials (mrityunjay: "I never seem to succeed", with power to cross realms): a
// path level no path could hold past Earth Immortal, an echo that strength could never beat, and a
// root too poor to pass at all.

describe('the Trial of the Path', () => {
  it('never asks for a path level the realm cannot hold', () => {
    for (let r = 0; r < REALMS.length; r++) expect(trialPathLevel({ minRealm: r }), REALMS[r].name).toBeLessThanOrEqual(REALMS[r].skillCap);
  });

  it('sets the path requirement at the entrance tier for every secret realm', () => {
    for (const def of SECRET_REALMS) {
      const cap = REALMS[def.minRealm].skillCap;
      expect(trialPathLevel(def)).toBe(Math.min(10 * (def.minRealm + 1), Math.floor(cap * 0.6)));
    }
  });

  it('is won more often than not by a cultivator prepared for their realm, and almost always by one far stronger', () => {
    for (const realm of [2, 4, 6, 9, 12]) {
      const g = newSimGame(7);
      g.state.player.realm = realm;
      g.state.player.stage = 0;
      gearUp(g, realm);
      const me = playerDuelStats(g);
      const sealer = trialSealer(g.state);
      let wins = 0;
      for (let i = 0; i < 60; i++) if (simulateFight(g.state.rng, me, me.maxHp, sealer, sealer.maxHp, REALM_FIGHT_MAX_SEC).won) wins++;
      expect(wins / 60, REALMS[realm].name).toBeGreaterThan(0.5);
      const strong = { ...me, attack: me.attack * 3, maxHp: me.maxHp * 3 };
      let strongWins = 0;
      for (let i = 0; i < 30; i++) if (simulateFight(g.state.rng, strong, strong.maxHp, sealer, sealer.maxHp, REALM_FIGHT_MAX_SEC).won) strongWins++;
      expect(strongWins / 30, `${REALMS[realm].name}, three times as strong`).toBeGreaterThan(0.9);
    }
  });
});

describe('a heart demon at a tribulation', () => {
  it('feeds on the last ten qi deviations, not every one in a long life (Rjeiv)', () => {
    const g = newSimGame(3);
    g.state.player.deviations = 70;
    const many = heartDemonParts(g.state, 0).demon.reduce((n, x) => n + x.value, 0);
    g.state.player.deviations = DEVIATIONS_COUNTED;
    const ten = heartDemonParts(g.state, 0).demon.reduce((n, x) => n + x.value, 0);
    expect(many).toBe(ten);
    g.state.player.deviations = 2;
    expect(heartDemonParts(g.state, 0).demon.reduce((n, x) => n + x.value, 0)).toBeLessThan(ten);
  });
});
