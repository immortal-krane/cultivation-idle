// The Foundations audit, 8 Dec 2026: the time left on an epoch follows a season's 12-hour epochs.
import { describe, expect, it } from 'vitest';
import { SEASON_EPOCH_HOURS } from '../data/rankedStart';
import { UNIVERSE_REALM } from '../data/universe';
import { Game } from './game';
import { createInitialState } from './state';
import { beginEpoch, currentEpoch, epochSecondsLeft, shapingSpeed } from './systems/universe';
import { addItem } from './systems/inventory';

function ancestor(seasonal: boolean): Game {
  const g = new Game(createInitialState(6, 0), 'test');
  g.createCharacter({ name: 'Ancestor', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = UNIVERSE_REALM;
  g.state.legacy.seasonal = seasonal;
  const e = currentEpoch(g.state)!;
  for (const id of e.daos) g.state.daos[id] = { ...(g.state.daos[id] ?? { percent: 0, epiphany: false, confusionSec: 0 }), level: 9 } as never;
  addItem(g.state, 'dao_fragment', e.fragments);
  expect(beginEpoch(g)).toBe(true);
  return g;
}

describe('epochSecondsLeft', () => {
  it('counts down a season epoch from 12 hours, not the epoch’s own length', () => {
    const g = ancestor(true);
    g.state.legacy.universe.hours = 2;
    expect(currentEpoch(g.state)!.hours).toBeGreaterThan(SEASON_EPOCH_HOURS);
    expect(epochSecondsLeft(g.state)).toBeCloseTo(((SEASON_EPOCH_HOURS - 2) * 3600) / shapingSpeed(g.state), 3);
  });

  it('keeps an epoch’s own length outside a season', () => {
    const g = ancestor(false);
    g.state.legacy.universe.hours = 2;
    const own = currentEpoch(g.state)!.hours;
    expect(epochSecondsLeft(g.state)).toBeCloseTo(((own - 2) * 3600) / shapingSpeed(g.state), 3);
  });
});
