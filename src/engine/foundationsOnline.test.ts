import { describe, expect, it } from 'vitest';
import { hallGoalReward, hallWarReward } from '../data/sectHalls';
import { amount } from './numText';
import { dayWord, hallClaimsWaiting, hallShareLines, lastCollectedLine, OPPONENT_KINDS, type HallNumbers, type HallWorkNumbers } from './systems/foundationsOnline';

// The Foundations audit, 8 Dec 2026: who you face online, and what in a sect hall is yours.

const standing = (over: Partial<HallNumbers> = {}): HallNumbers => ({
  week_gifts: 12,
  goal_target: 30,
  goal_claimed: false,
  in_war: true,
  our_points: 3400,
  war_to_claim: false,
  roster: [
    { id: 'me', gifts: 4, strikes: 3 },
    { id: 'other', gifts: 8, strikes: 5 },
  ],
  ...over,
});
const work = (over: Partial<HallWorkNumbers['order']> = {}, shares = 0): HallWorkNumbers => ({
  shares_waiting: shares,
  order: { kind: 'pill',target: 200, pieces: 80, mine: 12, to_claim: false, ...over },
});

describe('foundations online', () => {
  it('names each kind of opponent', () => {
    expect(OPPONENT_KINDS.npc.tag).toMatch(/game/);
    expect(OPPONENT_KINDS.snapshot.says).toMatch(/real player/);
    expect(OPPONENT_KINDS.snapshot.says).toMatch(/not live/);
    expect(OPPONENT_KINDS.shared.tag).toMatch(/Shared/);
  });

  it('puts your part beside the hall’s', () => {
    const lines = hallShareLines(standing(), null, 'me');
    expect(lines.find((l) => l.id === 'gifts')).toMatchObject({ mine: 'Your gifts this week: 4', hall: 'The hall’s: 12 of 30' });
    expect(lines.find((l) => l.id === 'war')?.hall).toBe(`The hall’s war points: ${amount(3400)}`);
    expect(lines.find((l) => l.id === 'war')?.mine).toBe('Your strikes this week: 3');
    expect(hallShareLines(standing({ in_war: false }), null, 'me').some((l) => l.id === 'war')).toBe(false);
  });

  it('says each claim that waits', () => {
    expect(hallClaimsWaiting(standing(), null)).toEqual([]);
    const all = hallClaimsWaiting(standing({ week_gifts: 30, war_to_claim: true }), work({ to_claim: true }, 2));
    expect(all).toContain('A war reward waits: claim it below.');
    expect(all.some((l) => l.startsWith('The week’s goal is met'))).toBe(true);
    expect(all.some((l) => l.startsWith('The week’s order is filled'))).toBe(true);
    expect(all.some((l) => l.startsWith('2 expeditions are back'))).toBe(true);
    expect(hallClaimsWaiting(standing({ week_gifts: 30, goal_claimed: true }), null)).toEqual([]);
  });

  it('says the last share collected, with what it paid', () => {
    const now = new Date(2026, 11, 10, 12).getTime(); // a Thursday
    const tuesday = new Date(2026, 11, 8, 9).toISOString();
    const older = new Date(2026, 11, 1, 9).toISOString();
    const line = lastCollectedLine(
      [
        { what: 'sect_goal', settled: true, at: older },
        { what: 'sect_war', settled: true, outcome: 'won', at: tuesday },
        { what: 'gift', settled: true, at: now.toString() },
      ],
      () => 5,
      now,
    );
    expect(line).toBe(`Collected Tuesday: the week’s war (won), ${amount(hallWarReward(5, 'won'))} spirit stones.`);
    expect(lastCollectedLine([{ what: 'sect_goal', settled: true, at: older }], () => 5, now)).toBe(
      `Collected 1 Dec: the week’s goal, ${amount(hallGoalReward(5))} spirit stones.`,
    );
    expect(lastCollectedLine([{ what: 'sect_war', settled: false, at: tuesday }], () => 5, now)).toBeNull();
    expect(dayWord(now, now)).toBe('today');
  });
});
