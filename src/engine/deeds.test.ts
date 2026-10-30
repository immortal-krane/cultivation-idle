import { describe, expect, it } from 'vitest';
import { COMPANION_BY_ID } from '../data/companions';
import { DEED_EVERY_DAYS, DEEDS_KEPT, FEATS_COUNTED } from '../data/deeds';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { liveADeed, tickCast } from './systems/cast';
import { companionStats, FEAT_STRENGTH } from './systems/companions';

// Lives of their own (El): the people you know do things, and a feat makes them a little stronger.

function knowing(ids: string[]): Game {
  const g = new Game(createInitialState(99, 0), 'test');
  g.createCharacter({
    name: 'Friend',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = 5;
  g.state.companions.met = ids;
  return g;
}

describe('lives of their own', () => {
  it('everyone you know does something every month or so, kept on their page', () => {
    const g = knowing(['huaLian', 'fengXiao', 'shenYue']);
    for (let d = 0; d < DEED_EVERY_DAYS * 6; d++) {
      g.state.time.worldSec += DAY_REAL_SEC;
      tickCast(g);
    }
    for (const id of ['huaLian', 'fengXiao', 'shenYue']) {
      const deeds = g.state.cast.deeds[id] ?? [];
      expect(deeds.length, id).toBeGreaterThanOrEqual(4);
      expect(deeds.length).toBeLessThanOrEqual(DEEDS_KEPT);
      for (const d of deeds) expect(d.text, id).not.toMatch(/\{|\}/);
    }
  });

  it('only the close are told of in the Chronicle', () => {
    const g = knowing(['huaLian', 'fengXiao']);
    g.state.companions.affinity.huaLian = 90;
    for (let d = 0; d < DEED_EVERY_DAYS * 4; d++) {
      g.state.time.worldSec += DAY_REAL_SEC;
      tickCast(g);
    }
    const said = g.state.log.map((e) => e.text);
    expect(said.some((t) => t.startsWith('📣 Hua Lian:'))).toBe(true);
    expect(said.some((t) => t.startsWith('📣 Feng Xiao:'))).toBe(false);
  });

  it('a feat makes one of the cast stronger, up to a point', () => {
    const g = knowing(['huaLian']);
    const before = companionStats(g.state, 'huaLian').attack;
    g.state.cast.feats.huaLian = 3;
    expect(companionStats(g.state, 'huaLian').attack).toBeCloseTo(before * (1 + 3 * FEAT_STRENGTH));
    g.state.cast.feats.huaLian = 99;
    expect(companionStats(g.state, 'huaLian').attack).toBeCloseTo(before * (1 + FEATS_COUNTED * FEAT_STRENGTH));
    expect(liveADeed(g, 'nobody', 0)).toBeNull();
    expect(COMPANION_BY_ID.huaLian.kind).toBe('wanderer');
  });
});
