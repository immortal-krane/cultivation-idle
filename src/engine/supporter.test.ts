import { afterEach, describe, expect, it } from 'vitest';
import { REGIONS } from '../data/combat';
import { Game } from './game';
import { createInitialState } from './state';
import { COMBAT_QUEUE_MAX } from './systems/combatQueue';
import { isSupporter, roomFor, setSupporter } from './supporter';

function game(): Game {
  const g = new Game(createInitialState(3, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  return g;
}

afterEach(() => setSupporter(false));

describe('the Supporter Pack', () => {
  it('doubles the room, and only while it is held', () => {
    expect(isSupporter()).toBe(false);
    expect(roomFor(10)).toBe(10);
    setSupporter(true);
    expect(roomFor(10)).toBe(20);
    setSupporter(false);
    expect(roomFor(10)).toBe(10);
  });

  it('gives a supporter twice the combat queue', () => {
    const region = REGIONS[0];
    const fill = (g: Game) => {
      for (let i = 0; i < COMBAT_QUEUE_MAX * 3; i++) g.queueFight(region.id, region.monsters[0], 1);
      return g.state.combatQueue.length;
    };
    expect(fill(game())).toBe(COMBAT_QUEUE_MAX);
    setSupporter(true);
    expect(fill(game())).toBe(COMBAT_QUEUE_MAX * 2);
  });

  it('is nowhere in a save, so a save carries no purchase and editing one opens nothing', () => {
    setSupporter(true);
    const json = JSON.stringify(game().state);
    expect(json).not.toMatch(/supporter/i);
  });
});
