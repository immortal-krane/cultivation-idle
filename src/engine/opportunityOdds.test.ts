import { describe, expect, it } from 'vitest';
import { OPPORTUNITY_CHANCE_PER_MIN, OPPORTUNITY_INBOX_MAX, type Check, type OpportunitySource } from '../data/opportunities';
import type { GameContext } from './state';
import { newSimGame } from './balance/sim';

import { MAX_DAO_LEVEL } from '../data/daos';
import { CATCH_UP_CAP, catchUpFactor, checkLuck, describeCheck, discoverOpportunity, luckCheckOdds, outcomeSummary, resolveOpportunity, opportunityChanceAnyPerMin, opportunityChancePerMin, opportunityStatus, passes } from './systems/opportunities';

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
  // Luck counts smoothly since the progression rework: 50 is one draw, every 25 past it one more, and
  // the points between count for their share, so a pass at difficulty d is 1 - d^(1 + (luck - 50) / 25).
  const smooth = (luck: number) => 1 - Math.pow(0.5, 1 + (luck - 50) / 25);

  it('preview rises with the Weaver at 70 luck', () => {
    const g = game(70);
    const w = game(70, true);
    expect(checkLuck(g)).toBe(70);
    expect(checkLuck(w)).toBe(80);
    expect(describeCheck(g, luckCheck, inst).odds).toBeCloseTo(smooth(70), 5);
    expect(describeCheck(w, luckCheck, inst).odds).toBeCloseTo(smooth(80), 5);
    expect(describeCheck(w, luckCheck, inst).odds!).toBeGreaterThan(describeCheck(g, luckCheck, inst).odds!);
  });

  it('preview equals the outcome probability, with and without the Weaver', () => {
    for (const on of [false, true]) {
      const g = game(70, on);
      expect(sample(g)).toBeCloseTo(describeCheck(g, luckCheck, inst).odds!, 1);
    }
  });

  it('every point of luck counts, with no steps: just below, at and just above 75', () => {
    const odds = (l: number) => luckCheckOdds(l, 0.5);
    expect(odds(74)).toBeCloseTo(smooth(74), 5);
    expect(odds(75)).toBeCloseTo(0.75, 5);
    expect(odds(76)).toBeCloseTo(smooth(76), 5);
    expect(odds(74)).toBeLessThan(odds(75));
    expect(odds(75)).toBeLessThan(odds(76));
    // The Weaver's 10 luck counts the same way.
    expect(describeCheck(game(65, true), luckCheck, inst).odds).toBeCloseTo(0.75, 5);
    expect(describeCheck(game(64, true), luckCheck, inst).odds).toBeCloseTo(smooth(74), 5);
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

describe('long unmet encounters catch up', () => {
  /** Over 30 seeds of 1500 finds: when the last encounter that could come was first met, and how lopsided the draw stays. */
  function measure(realm: number, source: OpportunitySource, catchUp: boolean) {
    const lastMet: number[] = [];
    const counts = new Map<string, number>();
    for (let seed = 1; seed <= 30; seed++) {
      const g = newSimGame(seed) as unknown as GameContext;
      g.state.player.realm = realm;
      const first = new Map<string, number>();
      for (let i = 1; i <= 1500; i++) {
        g.state.opportunities.inbox = [];
        if (!catchUp) g.state.opportunities.drought = {};
        discoverOpportunity(g, source);
        const id = g.state.opportunities.inbox[0]?.id;
        if (id && !first.has(id)) first.set(id, i);
        if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
      }
      const pool = Object.keys(g.state.opportunities.drought ?? {}).length;
      lastMet.push(first.size < pool ? Infinity : Math.max(...first.values()));
    }
    lastMet.sort((a, b) => a - b);
    const c = [...counts.values()].sort((a, b) => a - b);
    return { p90: lastMet[26], worst: lastMet[29], lopsided: c[c.length - 1] / c[0] };
  }

  it('meets every encounter of the grade sooner, and keeps the rare ones rare', () => {
    // Measured: Grade 1 exploring (17 encounters) every one met by 66 finds in 9 seeds of 10 (was 123),
    // the slowest seed 72 (was 149); Grade 8 fighting, 199 (was 355) and 254 (was 475).
    for (const [realm, source] of [[1, 'explore'], [8, 'combat']] as const) {
      const before = measure(realm, source, false);
      const after = measure(realm, source, true);
      expect(after.p90).toBeLessThan(before.p90 * 0.75);
      expect(after.worst).toBeLessThan(before.worst * 0.75);
      // The commonest still comes far more often than the rarest, near what it did before.
      expect(after.lopsided).toBeGreaterThan(before.lopsided * 0.85);
    }
  }, 120000);

  it('does nothing until an encounter is overdue, and stops at five times', () => {
    expect(catchUpFactor(0, 0.05)).toBe(1);
    expect(catchUpFactor(20, 0.05)).toBe(1);
    expect(catchUpFactor(30, 0.05)).toBeCloseTo(2, 5);
    expect(catchUpFactor(10000, 0.05)).toBe(CATCH_UP_CAP);
  });
});

describe('the record remembers what each choice did', () => {
  it('keeps a short line of what the last choice gave or cost', () => {
    const g = newSimGame(3) as unknown as GameContext;
    g.state.player.realm = 2;
    g.state.opportunities.inbox = [{ uid: 1, id: 'earthFireVent', foundAt: Date.now(), realm: 2 }];
    g.state.player.hp = 1e9;
    resolveOpportunity(g, 1, 'leave');
    expect(g.state.opportunities.record.earthFireVent.last?.leave).toBe('nothing came of it');
    g.state.opportunities.inbox = [{ uid: 2, id: 'earthFireVent', foundAt: Date.now(), realm: 2 }];
    const r = resolveOpportunity(g, 2, 'reach')!;
    const line = g.state.opportunities.record.earthFireVent.last?.reach ?? '';
    expect(line).toMatch(/^(it went wrong, )?−25% vitality/);
    expect(line.startsWith('it went wrong')).toBe(!r.success);
    expect(line).toContain(r.gained[0]);
  });

  it('keeps the line short when an outcome gives a lot', () => {
    const line = outcomeSummary({ stones: 0, items: [], hpPct: 0 }, ['a', 'b', 'c', 'd', 'e', 'f'], true, false);
    expect(line).toBe('a, b, c, d, and 2 more');
  });
});
