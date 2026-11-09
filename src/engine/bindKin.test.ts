import { expect, it } from 'vitest';
import { MAX_BOUND } from '../data/beasts';
import { Game } from './game';
import { createInitialState } from './state';
import { bindBeast, bindBlocker, bindTarget } from './systems/beasts';

const beast = (uid: number, xp: number, bound = 0) => ({ uid, species: 'jadeRabbit', xp, bound });

function made() {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

it('a spare goes into the next of its kind with room, once the strongest is full', () => {
  const g = made();
  const s = g.state;
  s.beasts.owned = [beast(1, 9000, MAX_BOUND), beast(2, 50), beast(3, 10)];
  expect(bindTarget(s, 3)?.uid).toBe(2);
  expect(bindBlocker(s, 3)).toBeNull();
  expect(bindBeast(g, 3)).toBe(true);
  expect(s.beasts.owned.find((b) => b.uid === 2)?.bound).toBe(1);
});

it('says so when every one of its kind is full', () => {
  const g = made();
  g.state.beasts.owned = [beast(1, 9000, MAX_BOUND), beast(3, 10)];
  expect(bindBlocker(g.state, 3)).toMatch(/taken in all/);
});
