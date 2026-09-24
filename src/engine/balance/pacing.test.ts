import { describe, expect, it } from 'vitest';
import { simulateProgression } from './sim';

// Pacing guard rails from the M7 balance pass (docs/BALANCE_REPORT.md). The full report runs with `npm run balance`.
describe('pacing', () => {
  it('a pure-meditation cultivator reaches Qi Refining and Foundation Establishment within the design band', () => {
    const run = simulateProgression({ seed: 1, hours: 4, stepSec: 2, decideEverySec: 20, untilRealm: 2 });
    const [, qi, foundation] = run.realmHours;
    expect(qi, 'Qi Refining').not.toBeNull();
    expect(qi!).toBeLessThan(0.5);
    expect(foundation, `Foundation (ended at ${run.finalDetail})`).not.toBeNull();
    expect(foundation!).toBeGreaterThan(0.75);
    expect(foundation!).toBeLessThan(3);
  });
});
