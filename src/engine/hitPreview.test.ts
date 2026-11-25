import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import type { MonsterDef } from '../data/types';
import { DAO_ABILITY_BY_DAO } from '../data/daoAbilities';
import type { DaoId } from '../data/daos';
import { Game } from './game';
import { createInitialState } from './state';
import { abilityValue } from './systems/daoAbilities';
import { enemyStrikeChance, hitChance, yourStrikeChance } from './systems/combat';
import { playerStats } from './stats';

function game(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.state.created = true;
  return g;
}
function slot(g: Game, id: DaoId): void {
  g.state.daos[id].level = 100;
  g.state.legacy.daoBuild[DAO_ABILITY_BY_DAO[id]!.slot] = [id];
  g.invalidate();
}
const base = Object.values(MONSTERS).find((m) => !m.boss)!;

describe('combat hit chance previews', () => {
  it('match the real formula and never touch the RNG', () => {
    const g = game();
    slot(g, 'gravity');
    const acc = playerStats(g.state, g.mods()).accuracy;
    const ground = abilityValue(g.state, 'gravity') / 100;
    const foe: MonsterDef = { ...base, evasion: acc, accuracy: acc };
    const rng = JSON.stringify(g.state.rng);
    expect(yourStrikeChance(g, foe)).toBeCloseTo(hitChance(acc, acc * (1 - ground)), 10);
    expect(yourStrikeChance(g, foe)).toBeGreaterThan(0.5);
    const boss: MonsterDef = { ...foe, boss: true };
    expect(yourStrikeChance(g, boss)).not.toBeCloseTo(yourStrikeChance(g, foe), 6);
    expect(JSON.stringify(g.state.rng)).toBe(rng);
  });

  it('a ten percent evasion cut turns an even 50% into 55%', () => {
    expect(hitChance(100, 90)).toBeCloseTo(0.55, 10);
    expect(hitChance(100, 100)).toBeCloseTo(0.5, 10);
  });

  it('Mist multiplies incoming hits, sure ones too', () => {
    const g = game();
    slot(g, 'mist');
    const mist = abilityValue(g.state, 'mist') / 100;
    const ev = playerStats(g.state, g.mods()).evasion;
    const foe: MonsterDef = { ...base, accuracy: ev };
    expect(enemyStrikeChance(g, foe)).toBeCloseTo(0.5 * (1 - mist), 10);
    expect(enemyStrikeChance(g, foe, undefined, true)).toBeCloseTo(1 - mist, 10);
  });
});

describe('Cloud Sea loot estimate', () => {
  it('counts 1.1 items per successful drop only with the Cloud Sea', async () => {
    const { lootDoubling, CLOUD_DOUBLE_CHANCE } = await import('./systems/combat');
    const g = game();
    expect(lootDoubling(g.state)).toBe(1);
    slot(g, 'cloud');
    expect(lootDoubling(g.state)).toBeCloseTo(1.1, 10);
    expect(CLOUD_DOUBLE_CHANCE).toBe(0.1);
  });
});
