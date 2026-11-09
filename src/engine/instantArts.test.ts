import { expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { simulateFight } from './systems/quickFight';
import { ARTS_FORM_PER_SLOT, floorFighter, type DuelStats } from './systems/rivals';

const foe = { realm: 0, maxHp: 1e12, attack: 0, accuracy: 0, evasion: 0, defense: { physical: 0, qi: 0, soul: 0 }, attackIntervalSec: 1, critChance: 0, element: null, damageType: 'physical' } as DuelStats;

function made() {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

it('counts the arts you carry on a secret realm floor', () => {
  const g = made();
  g.state.player.loadout = [null, null, null, null];
  const bare = floorFighter(g);
  expect(bare.arts).toBe(1);
  g.state.player.loadout = ['a', 'b', 'c', 'd'];
  const armed = floorFighter(g);
  expect(armed.arts).toBe(1 + 4 * ARTS_FORM_PER_SLOT);
  const dealt = (me: DuelStats) => simulateFight({ seed: 3 }, me, me.maxHp, foe, foe.maxHp, 300).damageDealt;
  expect(dealt(armed)).toBeGreaterThan(dealt(bare) * 2);
});
