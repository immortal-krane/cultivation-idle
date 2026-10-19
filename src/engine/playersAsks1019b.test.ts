import { describe, expect, it } from 'vitest';
import { FORMATIONS } from '../data/formations';
import { MAX_FRIEND_BONUSES } from '../data/friendship';
import { COMPANIONS } from '../data/companions';
import { TEMPER_MIN_HP_PCT } from '../data/physiques';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { playerStats } from './stats';
import { CORE_BODY } from './systems/ascent';
import { TOXICITY_DECAY_PER_SEC, toxicityDecayPerSec } from './systems/cultivation';
import { domainFor } from './systems/domain';
import { bonusFriends } from './systems/friendship';

// Players' asks of 2026-10-19, the second batch: toxicity that took too long to clear, eating by
// hand while tempering, and choosing which friends and which Dao count.

function game(): Game {
  const g = new Game(createInitialState(12, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'quan',
  });
  g.state.action = null;
  g.state.player.realm = 3;
  g.invalidate();
  return g;
}

describe('the Body Cleansing Array', () => {
  it('doubles how fast toxicity falls', () => {
    const g = game();
    expect(FORMATIONS.bodyCleansing.modifiers).toEqual([{ key: 'toxicityDecayPct', value: 100 }]);
    expect(toxicityDecayPerSec(g.mods())).toBeCloseTo(TOXICITY_DECAY_PER_SEC, 6);
    expect(toxicityDecayPerSec({ ...g.mods(), toxicityDecayPct: 100 })).toBeCloseTo(TOXICITY_DECAY_PER_SEC * 2, 6);
  });
});

describe('eating while tempering', () => {
  it('eats the chosen food below its share instead of resting, one a session at most', () => {
    const g = game();
    expect(g.chooseAscent('ironSkin')).toBe(true);
    g.temper(CORE_BODY);
    expect(g.state.action?.type).toBe('temper');
    const maxHp = playerStats(g.state, g.mods()).maxHp;
    g.state.bank.roast_beast_meat = 50;
    g.setTemperFood('roast_beast_meat', 60);
    g.state.player.hp = maxHp * ((TEMPER_MIN_HP_PCT + 1) / 100);
    g.simulate(200, 1);
    const eaten = 50 - (g.state.bank.roast_beast_meat ?? 0);
    expect(eaten).toBeGreaterThan(0);
    // Ten sessions of twenty seconds: never more than one a session.
    expect(eaten).toBeLessThanOrEqual(10);
    expect(g.state.action?.type === 'temper' && g.state.action.resting).toBeFalsy();
  });

  it('a pill is never eaten for it', () => {
    const g = game();
    g.chooseAscent('ironSkin');
    g.temper(CORE_BODY);
    expect(g.state.action?.type).toBe('temper');
    g.state.bank.qi_gathering_pill = 5;
    g.setTemperFood('qi_gathering_pill', 90);
    g.state.player.hp = 1;
    g.simulate(60, 1);
    expect(g.state.bank.qi_gathering_pill).toBe(5);
  });
});

describe('choosing which close friends count', () => {
  it('the chosen first, then the closest, never more than the limit', () => {
    const g = game();
    const ids = COMPANIONS.slice(0, MAX_FRIEND_BONUSES + 1).map((c) => c.id);
    for (const id of ids) {
      g.state.companions.met.push(id);
      g.state.companions.affinity[id] = 90;
    }
    const last = ids[ids.length - 1];
    g.state.companions.affinity[last] = 61;
    expect(bonusFriends(g.state).map((d) => d.id)).not.toContain(last);
    g.pickBonusFriend(last, true);
    expect(bonusFriends(g.state).map((d) => d.id)[0]).toBe(last);
    expect(bonusFriends(g.state)).toHaveLength(MAX_FRIEND_BONUSES);
    g.pickBonusFriend(last, false);
    expect(bonusFriends(g.state).map((d) => d.id)).not.toContain(last);
  });
});

describe('choosing the Dao a domain takes its shape from', () => {
  it('takes the chosen Dao while it is past its first level, else the best', () => {
    const g = game();
    g.state.player.realm = 6;
    g.state.daos.sword.level = 3;
    g.state.daos.water.level = 1;
    expect(domainFor(g.state)!.daoId).toBe('sword');
    g.chooseDomainDao('water');
    expect(domainFor(g.state)!.daoId).toBe('water');
    g.state.daos.water.level = 0;
    expect(domainFor(g.state)!.daoId).toBe('sword');
  });
});

describe('save migration to version 56', () => {
  it('a version 55 save has chosen nothing', () => {
    const g = game();
    const raw = JSON.parse(serialize(g.state));
    delete raw.physique.autoEat;
    delete raw.companions.bonusPick;
    delete raw.domainDao;
    raw.version = 55;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.physique.autoEat).toEqual({ itemId: null, thresholdPct: 50 });
    expect(loaded.companions.bonusPick).toEqual([]);
    expect(loaded.domainDao).toBeNull();
  });
});
