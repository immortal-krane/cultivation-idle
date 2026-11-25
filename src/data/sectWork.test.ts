import { describe, expect, it } from 'vitest';
import { expeditionReward, expeditionScoreText, expeditionShare } from './sectWork';
describe('expedition score against payout', () => {
  it('a 20% party strength pays 40% of the full reward, labelled the same everywhere', () => {
    expect(expeditionShare(0.2)).toBeCloseTo(0.4);
    expect(expeditionScoreText(0.2)).toBe('party strength 20% · pays 40% of the full reward');
    expect(expeditionScoreText(0)).toBe('party strength 0% · pays 25% of the full reward');
    expect(expeditionScoreText(1)).toBe('party strength 100% · pays 100% of the full reward');
    for (const score of [0, 0.01, 0.2, 0.99, 1]) {
      const full = expeditionReward(5, 8, 1);
      expect(Math.abs(expeditionReward(5, 8, score) - full * expeditionShare(score))).toBeLessThanOrEqual(0.5);
    }
  });
});
