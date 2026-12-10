import { describe, expect, it } from 'vitest';
import { SECRET_REALMS, TRAP_DAMAGE } from '../data/secretRealms';
import { Game } from './game';
import { createInitialState } from './state';
import { chooseFloor, fightOddsNote, floorChoices, trapDamage } from './systems/secretRealm';
import { playerStats } from './stats';
import { ABILITY_LEVEL } from '../data/daoAbilities';
import { MAX_DAO_LEVEL } from '../data/daos';

const NOW = Date.UTC(2026, 10, 20, 12);
const def = SECRET_REALMS[0];

function treasure(truthLevel: number): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = def.minRealm;
  if (truthLevel > 0) {
    g.state.daos.truth = { ...(g.state.daos.truth ?? { xp: 0 }), level: truthLevel } as never;
    g.state.beyond.throne = ['truth'] as never;
  }
  g.state.secretRealms.run = {
    realmId: def.id, openingId: 1, closesAt: NOW + 3_600_000, floor: 2, hp: 1e9, supplies: 5,
    bag: {}, secured: {}, bagStones: 0, securedStones: 0, steleUsed: false,
    event: { type: 'treasure', resolved: false, result: null, success: null },
  };
  return g;
}

const search = (g: Game) => floorChoices(g).find((c) => c.id === 'search')!;

describe('the treasure search preview', () => {
  it('shows the full trap with no protection', () => {
    const g = treasure(0);
    expect(trapDamage(g.state)).toBe(TRAP_DAMAGE);
    expect(search(g).detail).toBe('Failure: a trap for 25% vitality');
  });

  it('shows the protected cost, and the outcome takes exactly that much', () => {
    const g = treasure(ABILITY_LEVEL);
    expect(trapDamage(g.state)).toBeCloseTo(0.125);
    expect(search(g).detail).toBe('Failure: a trap for 12.5% vitality');
    expect(search(g).guaranteed).toBeFalsy();
    // Search until one fails (the trap): it must cost exactly what the preview said.
    for (const protectedRun of [true, false]) {
      let cost = -1;
      for (let seed = 1; seed < 400 && cost < 0; seed++) {
        const h = treasure(protectedRun ? ABILITY_LEVEL : 0);
        h.state.rng = createInitialState(seed, 0).rng;
        h.state.secretRealms.run!.floor = 20;
        const max = playerStats(h.state, h.mods()).maxHp;
        const preview = trapDamage(h.state);
        h.state.secretRealms.run!.hp = max;
        chooseFloor(h, 'search', NOW);
        const run = h.state.secretRealms.run;
        if (run && /trap formation/.test(run.event.result ?? '')) {
          cost = (max - run.hp) / max;
          expect(cost).toBeCloseTo(preview, 6);
        }
      }
      expect(cost).toBeGreaterThan(0);
    }
  });

  it('Truth Unity guarantees the search and drops the warning', () => {
    const g = treasure(MAX_DAO_LEVEL);
    const c = search(g);
    expect(c.guaranteed).toBe(true);
    expect(c.detail).toBeUndefined();
    chooseFloor(g, 'search', NOW);
    expect(g.state.secretRealms.run!.event.result).toMatch(/Hidden in the dust/);
  });
});

describe('fight odds say what they count', () => {
  it('a floor with a fight says the odds are an estimate that leaves out lifesteal and regeneration; others say nothing', () => {
    for (const type of ['beast', 'guardian', 'rival']) expect(fightOddsNote(type), type).toMatch(/estimate.*lifesteal and regeneration is not counted/);
    for (const type of ['herbs', 'treasure', 'spring', 'fork', 'trap']) expect(fightOddsNote(type), type).toBeNull();
  });
});
