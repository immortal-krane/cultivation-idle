// Roadmap stage 47, Fairer balance: the fixes the owner chose from docs/FAIRNESS_REPORT.md.
import { describe, expect, it } from 'vitest';
import { TECHNIQUE_LIST } from '../data/combat';
import { dailyPill, dailyReward } from '../data/daily';
import { ITEMS } from '../data/items';
import { DISCIPLE_LAG, DISCIPLE_MAX_REALM, discipleRealmCap, MAX_GROUNDS } from '../data/ownSect';
import { LAST_OPEN_REALM } from '../data/realms';
import { gearUp, newSimGame } from './balance/sim';
import { COMMON_PURITY_FLOOR, rollSpiritRoot } from './systems/character';
import { ARTS_FORM_PER_SLOT, artsForm, artWorth, duelArts, floorFighter, playerDuelStats, TYPICAL_ARTS } from './systems/rivals';

describe('a common root is a slow road, not a wall', () => {
  it('no Human, Mixed or Pseudo Root rolls purity below the floor', () => {
    const rng = { seed: 12345 };
    let common = 0;
    for (let i = 0; i < 3000; i++) {
      const r = rollSpiritRoot(rng);
      if (r.grade !== 'human' && r.grade !== 'mixed' && r.grade !== 'pseudo') continue;
      common++;
      for (const e of r.elements) expect(e.purity).toBeGreaterThanOrEqual(COMMON_PURITY_FLOOR);
    }
    expect(common).toBeGreaterThan(1000);
  });
});

describe('arts count in every fight', () => {
  const g = () => {
    const game = newSimGame(3);
    game.state.player.realm = 5;
    gearUp(game, 5);
    return game;
  };

  it('a stronger art is worth more than a weaker one, within bounds', () => {
    const damaging = TECHNIQUE_LIST.filter((t) => t.damageMult);
    const worths = damaging.map((t) => artWorth(t.id));
    expect(Math.min(...worths)).toBeCloseTo(ARTS_FORM_PER_SLOT * 0.5);
    expect(Math.max(...worths)).toBeCloseTo(ARTS_FORM_PER_SLOT * 2);
    // An art that guards or heals counts as an ordinary one.
    const other = TECHNIQUE_LIST.find((t) => !t.damageMult)!;
    expect(artWorth(other.id)).toBe(ARTS_FORM_PER_SLOT);
  });

  it('a full set of a path’s own arts fights where it always did; none slotted, a little worse', () => {
    expect(duelArts(1 + TYPICAL_ARTS)).toBeCloseTo(1);
    expect(duelArts(1)).toBeGreaterThan(0.75);
    expect(duelArts(1)).toBeLessThan(0.85);
    expect(duelArts(1 + 4 * ARTS_FORM_PER_SLOT * 2)).toBeGreaterThan(1.2);
  });

  it('world bosses, rivals and the rest read your slotted arts', () => {
    const game = g();
    const armed = playerDuelStats(game).arts!;
    game.state.player.loadout = game.state.player.loadout.map(() => null);
    const bare = playerDuelStats(game).arts!;
    expect(armed).toBeGreaterThan(bare);
    expect(bare).toBeCloseTo(duelArts(1));
  });

  it('a secret realm’s floor counts them whole', () => {
    const game = g();
    expect(floorFighter(game).arts).toBeCloseTo(artsForm(game.state));
    expect(floorFighter(game).arts!).toBeGreaterThan(playerDuelStats(game).arts!);
  });
});

describe('the late game keeps up', () => {
  it('the daily pill changes past Nascent Soul, and every one is a real pill', () => {
    const seen = new Set<string>();
    for (let r = 0; r <= LAST_OPEN_REALM; r++) {
      const id = dailyReward(r).items[0].itemId;
      expect(ITEMS[id], id).toBeDefined();
      expect(ITEMS[id].pill?.breakthroughBonus ?? 0, `${id} stands in for a breakthrough pill`).toBe(0);
      seen.add(id);
    }
    expect(dailyPill(4)).not.toBe(dailyPill(5));
    expect(dailyPill(12)).not.toBe(dailyPill(8));
    expect(seen.size).toBeGreaterThan(5);
  });

  it('ordinary disciples follow their master past the grounds, never past them', () => {
    expect(discipleRealmCap(0, 3)).toBe(DISCIPLE_MAX_REALM);
    expect(discipleRealmCap(0, 7)).toBe(DISCIPLE_MAX_REALM);
    expect(discipleRealmCap(MAX_GROUNDS, 30)).toBe(30 - DISCIPLE_LAG);
    for (let r = 0; r <= LAST_OPEN_REALM; r++) for (let gr = 0; gr <= MAX_GROUNDS; gr++) expect(discipleRealmCap(gr, r)).toBeLessThanOrEqual(Math.max(DISCIPLE_MAX_REALM, r));
  });
});
