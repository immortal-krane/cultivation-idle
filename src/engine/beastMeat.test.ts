import { describe, expect, it } from 'vitest';
import { FOUND_COST } from '../data/ownSect';
import { SETTLEMENTS, marketStock } from '../data/settlements';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState, type DiscipleState } from './state';
import { tickOwnSect } from './systems/ownSect';

// Beast meat came only from killing a few kinds of beast (a player's Gu nearly starved): it is on
// every market's shelves now, and the Beast Garden's herders bring it in.

describe('beast meat', () => {
  it('every market sells it', () => {
    for (const town of SETTLEMENTS) expect(marketStock(town).some((e) => e.itemId === 'beast_meat'), town.name).toBe(true);
  });

  it('the Beast Garden brings it in from disciples herding', () => {
    const g = new Game(createInitialState(3, 0), 'test');
    g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
    g.state.player.realm = 4;
    g.state.spiritStones = FOUND_COST;
    g.foundOwnSect('Meat Test', 'neutral', 'sword');
    const d = (uid: number): DiscipleState => ({ uid, name: `D${uid}`, gender: 'male', grade: 'human', realm: 3, progress: 0, loyalty: 60, duty: 'herding', joinedAt: 0, trait: 'quiet', story: [], away: null, bond: null });
    g.state.ownSect.disciples = [d(1), d(2), d(3)];
    g.state.ownSect.halls = { discipleHall: 2, beastGarden: 2 };
    g.state.time.worldSec = 100 * DAY_REAL_SEC + 10;
    g.state.ownSect.incomeDay = 100;
    for (let i = 0; i < 3; i++) {
      g.state.time.worldSec += DAY_REAL_SEC;
      tickOwnSect(g, 0);
    }
    expect(g.state.ownSect.pending.items.beast_meat ?? 0).toBeGreaterThan(10);
  });

  it('the herders bring a lower core tier when asked, twice as many for each tier down (roadmap stage 66)', () => {
    const run = (tier: number | null) => {
      const g = new Game(createInitialState(3, 0), 'test');
      g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
      g.state.player.realm = 4;
      g.state.spiritStones = FOUND_COST;
      g.foundOwnSect('Core Test', 'neutral', 'sword');
      const d = (uid: number): DiscipleState => ({ uid, name: `D${uid}`, gender: 'male', grade: 'human', realm: 4, progress: 0, loyalty: 60, duty: 'herding', joinedAt: 0, trait: 'quiet', story: [], away: null, bond: null });
      g.state.ownSect.disciples = Array.from({ length: 12 }, (_, i) => d(i + 1));
      g.state.ownSect.halls = { discipleHall: 5, beastGarden: 5 };
      g.setHerdCore(tier);
      g.state.time.worldSec = 100 * DAY_REAL_SEC + 10;
      g.state.ownSect.incomeDay = 100;
      for (let i = 0; i < 40; i++) {
        g.state.time.worldSec += DAY_REAL_SEC;
        tickOwnSect(g, 0);
      }
      return g.state.ownSect.pending.items;
    };
    const own = run(null);
    expect(own.beast_core_4 ?? 0).toBeGreaterThan(0);
    const lower = run(2);
    expect(lower.beast_core_4 ?? 0).toBe(0);
    expect(lower.beast_core_2 ?? 0).toBeGreaterThan((own.beast_core_4 ?? 0) * 2.5);
    // Never above the band's own.
    const higher = run(8);
    expect(higher.beast_core_8 ?? 0).toBe(0);
    expect(higher.beast_core_4 ?? 0).toBeGreaterThan(0);
  });
});
