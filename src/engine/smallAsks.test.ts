import { expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';
import { renameCharacter } from './systems/character';

function made() {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'Lin Yuan', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  g.save = () => {};
  return g;
}

it('renames, and children carrying the family name follow', () => {
  const g = made();
  const child = (name: string) => ({ uid: 1, name, named: false }) as never;
  g.state.clan.children = [child('Lin Mei'), child('Someone Else')];
  expect(renameCharacter(g, '  Wu   Kong ')).toBe(true);
  expect(g.state.player.name).toBe('Wu Kong');
  expect(g.state.clan.children.map((c) => c.name)).toEqual(['Wu Mei', 'Someone Else']);
});

it('refuses an empty name or the same one', () => {
  const g = made();
  expect(renameCharacter(g, '   ')).toBe(false);
  expect(renameCharacter(g, 'Lin Yuan')).toBe(false);
});
