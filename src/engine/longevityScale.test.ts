import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { newSimGame } from './balance/sim';
import { useItem } from './systems/inventory';
import { longevityPillYears, wholeLifespan } from './systems/legacy';

// A longevity pill adds the same share of a life in every realm (Shinobi, allhailgingging and Legion,
// 2026-12-05: 10 years against a burn that costs thousands).

function at(realm: number) {
  const g = newSimGame(4);
  g.state.player.realm = realm;
  g.state.player.toxicity = 0;
  g.state.bank.longevity_pill = 5;
  g.invalidate();
  return g;
}

describe('longevity pills keep their share of a life', () => {
  it('at Qi Refining a pill is its plain 10 years, the second 5', () => {
    const g = at(1);
    const before = wholeLifespan(g.state, g.mods());
    useItem(g, 'longevity_pill');
    expect(wholeLifespan(g.state, g.mods()) - before).toBeCloseTo(10, 5);
    // The second is half as strong, less a little for the first one's toxicity.
    useItem(g, 'longevity_pill');
    const two = wholeLifespan(g.state, g.mods()) - before;
    expect(two).toBeGreaterThan(14);
    expect(two).toBeLessThanOrEqual(15.0001);
    expect(longevityPillYears(g.state)).toBe(0);
  });

  it('at Nascent Soul the same pill is the same sixteenth of the realm’s longer life', () => {
    const g = at(4);
    const before = wholeLifespan(g.state, g.mods());
    useItem(g, 'longevity_pill');
    const gained = wholeLifespan(g.state, g.mods()) - before;
    expect(gained).toBeCloseTo((10 * REALMS[4].lifespan) / 160, 3);
  });

  it('a pill taken early is worth as much later: nothing is gained by hoarding', () => {
    const early = at(1);
    useItem(early, 'longevity_pill');
    early.state.player.realm = 6;
    early.invalidate();
    const late = at(6);
    useItem(late, 'longevity_pill');
    expect(wholeLifespan(early.state, early.mods())).toBeCloseTo(wholeLifespan(late.state, late.mods()), 3);
  });
});
