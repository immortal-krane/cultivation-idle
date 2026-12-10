import { describe, expect, it } from 'vitest';
import { AWAKENED_RANK, STILL_PACE } from '../data/soul';
import { TYRANTS_FRAME_ID } from '../data/roots';
import { Game } from './game';
import { createInitialState } from './state';
import { sittingCompare, soulClosedReason, soulFuel, soulSealDetail } from './systems/soul';

// The Soul page's clarity lines (the Foundations audit, 8 Dec 2026): Still against Deep side by side,
// and the exact body that seals the Soul Road with what lifts it.

function game(realm = 4): Game {
  const g = new Game(createInitialState(17, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  return g;
}

describe('the Soul page audit', () => {
  it('shows Still against Deep and names the body that seals the road', () => {
    const g = game();
    g.state.soul.rank = AWAKENED_RANK;
    const none = sittingCompare(g.state)!;
    expect(none.stillSec * STILL_PACE).toBeCloseTo(none.deepSec, 3);
    expect(none.deepEssence).toBeGreaterThan(0);
    expect(none.fundedSec).toBe(0);
    g.state.bank[soulFuel(g.state)] = 5;
    expect(sittingCompare(g.state)!.fundedSec).toBeGreaterThan(0);
    expect(soulSealDetail(g.state)).toBeNull();
    g.state.player.physique = TYRANTS_FRAME_ID;
    expect(soulSealDetail(g.state)?.body).toBe('Tyrant’s Frame');
    expect(soulClosedReason(g.state)).toMatch(/Tyrant’s Frame.*King rank/);
  });
});
