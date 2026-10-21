import { describe, expect, it } from 'vitest';
import { ALL_DAO_ORDER, DAO_PERCENT_MAX, daoOpen, MAX_DAO_LEVEL } from '../data/daos';
import { MASTERS } from '../data/lineage';
import { Game } from './game';
import { createInitialState } from './state';
import { giveInsight } from './systems/dao';

// Max4: guidance and spars said they gave insight, and it landed nowhere. The best Dao below Unity
// was full at a bottleneck its next realm had not opened, and the insight was dropped.

function game(realm: number): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  g.invalidate();
  return g;
}

describe('a lesson’s insight lands where it can', () => {
  it('passes a maxed Dao and one full at its bottleneck, and lands on one that can learn', () => {
    const g = game(13);
    const open = ALL_DAO_ORDER.filter((id) => daoOpen(13, id));
    g.state.daos[open[0]].level = MAX_DAO_LEVEL;
    g.state.daos[open[1]].level = 8;
    g.state.daos[open[1]].percent = DAO_PERCENT_MAX;
    g.state.daos[open[2]].level = 2;
    g.state.daos[open[2]].percent = 0;
    const before = g.state.daos[open[2]].percent;
    expect(giveInsight(g, 1000)).toBeGreaterThan(0);
    expect(g.state.daos[open[2]].percent).toBeGreaterThan(before);
  });

  it('says so when every Dao is full, instead of claiming insight it did not give', () => {
    const g = game(13);
    for (const id of ALL_DAO_ORDER) {
      g.state.daos[id].level = Math.min(MAX_DAO_LEVEL, 3);
      g.state.daos[id].percent = DAO_PERCENT_MAX;
    }
    expect(giveInsight(g, 1000)).toBe(0);
    const m = MASTERS.find((x) => x.minRealm <= 13 && x.maxRealm >= 13)!;
    g.takeMaster(m.id);
    expect(g.askGuidance()).toMatch(/full at its bottleneck/);
  });
});
