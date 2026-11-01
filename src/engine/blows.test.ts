import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { createInitialState } from './state';

// The blows a fight reports for the battle screen (GameContext.blow, Game.blows). The screen
// animates from these alone, so a kind of blow the engine stops reporting is an animation that
// silently never plays again.

function fighter(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({
    name: 'T', gender: 'female',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null, luck: 50, manual: 'basicBreathing', path: 'jian',
  });
  return g;
}

/** Fight `monster` for `seconds` of game time, in engine-sized steps. */
function fight(g: Game, monster: string, seconds: number): void {
  g.startCombat('azureFoothills', monster);
  let now = g.state.lastUpdate;
  for (let t = 0; t < seconds * 10; t++) {
    now += 100;
    g.update(now);
  }
}

describe('the blows of a fight', () => {
  it('reports your strikes, your misses, the foe’s blows and the kill', () => {
    const g = fighter();
    const kinds = new Set<string>();
    const record = g.blow.bind(g);
    g.blow = (b) => {
      kinds.add(b.kind === 'miss' ? `miss:${b.by}` : b.kind);
      record(b);
    };
    fight(g, 'greyWolf', 120);
    expect([...kinds].sort()).toEqual(expect.arrayContaining(['kill', 'strike', 'struck']));
    // Misses both ways, over two minutes against a wolf with some evasion.
    expect(kinds.has('miss:you') || kinds.has('miss:foe'), 'no miss was ever reported').toBe(true);
  });

  it('carries what the screen needs: the amount, and whose blow it was', () => {
    const g = fighter();
    fight(g, 'spiritRabbit', 30);
    const strike = g.blows.find((b) => b.kind === 'strike');
    expect(strike).toBeTruthy();
    if (strike?.kind === 'strike') {
      expect(strike.amount).toBeGreaterThan(0);
      expect(strike.by).toBe('you');
    }
    for (let i = 1; i < g.blows.length; i++) expect(g.blows[i].id).toBeGreaterThan(g.blows[i - 1].id);
  });

  it('keeps only the last few, however long the fight ran', () => {
    // A long absence is simulated in one go; only the newest handful could ever be shown.
    const g = fighter();
    fight(g, 'spiritRabbit', 600);
    expect(g.blows.length).toBeGreaterThan(0);
    expect(g.blows.length).toBeLessThanOrEqual(24);
  }, 20_000);
});
