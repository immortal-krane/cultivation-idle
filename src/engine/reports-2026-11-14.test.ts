import { describe, expect, it } from 'vitest';
import { CROPS } from '../data/farming';
import { REGION_MAP_BY_ID } from '../data/map';
import { MANUALS } from '../data/manuals';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { AGELESS_REALM } from './systems/beyond';
import { manualCompatibility } from './systems/cultivation';
import { teleportBlocker, teleportCost } from './systems/map';

// Player reports, 2026-11-14.

describe('stepping outside time (Mostnongenericname)', () => {
  it('lasts its two hours through the end of a fight', () => {
    const game = newSimGame(3) as unknown as Game;
    game.state.player.realm = AGELESS_REALM;
    expect(game.stepOutsideTime('cultivation')).toBe(true);
    // Meditating ends any fight, which sweeps away the fight's own technique buffs.
    game.meditate();
    expect(game.state.buffs.some((b) => b.id === 'outsideTime')).toBe(true);
  });
});

describe('the teleportation array (O_foR_LiL_olD)', () => {
  it('can send you somewhere you have never been', () => {
    const game = newSimGame(3) as unknown as Game;
    const s = game.state;
    s.player.realm = 30;
    s.spiritStones = 1e30;
    // Any region not yet visited that a road reaches.
    const candidates = Object.keys(REGION_MAP_BY_ID).filter(
      (id) => id !== s.map.regionId && !s.map.visited.includes(id) && Number.isFinite(teleportCost(s, id)),
    );
    expect(candidates.length).toBeGreaterThan(0);
    expect(teleportBlocker(s, candidates[0])).toBeNull();
  });
});

describe('ginseng crops (Laughterer)', () => {
  it('every ginseng-family crop that gathering can give a Hundred-Year Jade Ginseng can give one on the farm', () => {
    for (const id of ['jadeGinseng', 'earthMarrow', 'emberGinseng', 'purpleLingzhi']) {
      expect(CROPS.find((c) => c.id === id)?.bonus?.itemId, id).toBe('hundred_year_ginseng');
    }
  });
});

describe('the Five Elements Primordial Sutra (flawzz, WNGMN05)', () => {
  it('says what it comes to, rather than "for the extra ones"', () => {
    const root = { grade: 'pseudo', elements: ['metal', 'wood', 'water', 'fire', 'earth'].map((element) => ({ element, purity: 50 })) };
    const c = manualCompatibility(root as never, 'fiveElementsPrimordialSutra');
    expect(c.label).toContain('All 5 of its elements held');
    // With its own ×3.6 it is at least as quick as a matched single-element manual of its realm.
    const single = MANUALS.azureDragonArt.cultivationMult * 1.5;
    expect(MANUALS.fiveElementsPrimordialSutra.cultivationMult * c.mult).toBeGreaterThanOrEqual(single);
  });
});
