import { describe, expect, it } from 'vitest';
import { boutStakes, boutStakesText } from './boutStakes';

// Each kind of fight says who, the win and the loss in its own words (the Foundations audit, 8 Dec 2026).
describe('bout stakes', () => {
  it('a friendly bout, a wager, life and death and the Ward each say who, the win and the loss in their own words', () => {
    const friendly = boutStakes({ kind: 'friendly', who: 'Lin Yue', myRank: 5, theirRank: 4 });
    expect(boutStakesText(friendly)).toBe('A friendly bout. Against Lin Yue. Win: you take their place at 4, and they bow. Lose: your place holds. Nobody is hurt and nothing is taken.');
    expect(friendly.tone).toBe('muted');

    const wager = boutStakes({ kind: 'stones', who: 'Lin Yue', myRank: 3, theirRank: 6, wager: 7200 });
    expect(wager.tone).toBe('warning-text');
    expect(wager.lose).toContain('spirit stones go to them, and they take your place at 3');

    const blood = boutStakes({ kind: 'setback', who: 'Lin Yue', myRank: 3, theirRank: 6, answering: true });
    expect(blood.tone).toBe('danger-text');
    expect(blood.label).toBe('Life and death.');
    expect(blood.lose).toContain('you lose 12% of your cultivation and fight injured for an hour');
    // Their terms: winning makes no new grudge.
    expect(blood.win).not.toContain('not forget');

    const ward = boutStakes({ kind: 'ward', rounds: 3, perRound: 300 });
    expect(ward.label).toBe('A protective bout.');
    expect(ward.lose).toContain('Nobody is wounded and nothing is taken');
    expect(boutStakesText(ward)).not.toMatch(/death|broken|injur/);
  });
});
