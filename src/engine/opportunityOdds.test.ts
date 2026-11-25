import { describe, expect, it } from 'vitest';
import { OPPORTUNITY_CHANCE_PER_MIN, OPPORTUNITY_INBOX_MAX, type Check } from '../data/opportunities';
import type { GameContext } from './state';
import { newSimGame } from './balance/sim';

import { MAX_DAO_LEVEL } from '../data/daos';
import { checkLuck, describeCheck, luckCheckOdds, opportunityChanceAnyPerMin, opportunityChancePerMin, opportunityStatus, passes } from './systems/opportunities';

const luckCheck: Check = { kind: 'luck', difficulty: 0.5 };
const inst = { uid: 1, id: 'x', foundAt: 0, realm: 0 } as never;

function game(luck: number, weaver = false) {
  const g = newSimGame(7);
  if (weaver) {
    g.state.daos.fate.level = MAX_DAO_LEVEL;
    g.state.beyond = { ...(g.state.beyond ?? {}), throne: ['fate'] } as never;
  }
  g.state.player.luck = luck;
  g.state.daily.fortune = 0;
  return g as unknown as GameContext;
}
function sample(g: GameContext, n = 20000): number {
  let wins = 0;
  for (let i = 0; i < n; i++) if (passes(g, luckCheck, inst)) wins++;
  return wins / n;
}

describe('Fate Unity luck checks', () => {
  it('preview moves from 50% to 75% with the Weaver at 70 luck', () => {
    const g = game(70);
    const w = game(70, true);
    expect(checkLuck(g)).toBe(70);
    expect(checkLuck(w)).toBe(80);
    expect(describeCheck(g, luckCheck, inst).odds).toBeCloseTo(0.5, 5);
    expect(describeCheck(w, luckCheck, inst).odds).toBeCloseTo(0.75, 5);
  });

  it('preview equals the outcome probability, with and without the Weaver', () => {
    for (const on of [false, true]) {
      const g = game(70, on);
      expect(sample(g)).toBeCloseTo(describeCheck(g, luckCheck, inst).odds!, 1);
    }
  });

  it('steps at the 75 luck threshold: just below, at, just above', () => {
    const odds = (l: number) => luckCheckOdds(l, 0.5);
    expect(odds(74)).toBeCloseTo(0.5, 5);
    expect(odds(75)).toBeCloseTo(0.75, 5);
    expect(odds(76)).toBeCloseTo(0.75, 5);
    // The Weaver puts a 65 base luck on the threshold.
    expect(describeCheck(game(64, true), luckCheck, inst).odds).toBeCloseTo(0.5, 5);
    expect(describeCheck(game(65, true), luckCheck, inst).odds).toBeCloseTo(0.75, 5);
    expect(describeCheck(game(66, true), luckCheck, inst).odds).toBeCloseTo(0.75, 5);
  });

  it('the preview never advances the rng', () => {
    const g = game(70);
    const seed = g.state.rng.seed;
    describeCheck(g, luckCheck, inst);
    expect(g.state.rng.seed).toBe(seed);
  });
});

describe('opportunity discovery status', () => {
  it('separates the rate from the chance of at least one find in a minute', () => {
    const g = game(50);
    const rate = opportunityChancePerMin(g);
    expect(rate).toBeCloseTo(OPPORTUNITY_CHANCE_PER_MIN, 6);
    const any = opportunityChanceAnyPerMin(g);
    expect(any).toBeCloseTo(1 - Math.exp(-rate), 4);
    expect(any).toBeLessThan(rate);
  });

  it('says Inbox full when the inbox is full', () => {
    const g = game(50);
    g.state.action = { type: 'meditate' } as never;
    g.state.opportunities.inbox = Array.from({ length: OPPORTUNITY_INBOX_MAX }, (_, i) => ({ uid: i + 1, id: 'spiritSpring', foundAt: 0, realm: 2 })) as never;
    const st = opportunityStatus(g);
    expect(st.state).toBe('full');
    expect(st.note).toMatch(/^Inbox full/);
  });

  it('explains when an ineligible activity resumes', () => {
    const g = game(50);
    g.state.action = null;
    g.state.opportunities.inbox = [];
    const st = opportunityStatus(g);
    expect(st.state).toBe('ineligible');
    expect(st.note).toMatch(/resumes when you meditate/);
  });

  it('is active while meditating and does not move the rng', () => {
    const g = game(50);
    g.state.action = { type: 'meditate' } as never;
    g.state.opportunities.inbox = [];
    const seed = g.state.rng.seed;
    expect(opportunityStatus(g).state).toBe('active');
    expect(g.state.rng.seed).toBe(seed);
  });
});
