import { describe, expect, it } from 'vitest';
import { PATHS } from '../data/combat';
import { newSimGame } from './balance/sim';
import { Game, MAX_OFFLINE_SEC, OFFLINE_THRESHOLD_SEC } from './game';
import { handSoulEnergy } from './systems/hunt';
import { checkDailyReset, localDateKey } from './systems/time';

// The device's clock put back under the running game (an audit, 2026-11-26, AD-0021). The game used
// to stand still, saying nothing, until the clock had caught up with where it had been: five
// minutes back was five minutes of nothing. It carries on from the new time now, counts nothing for
// the gap, and does not let back-and-forward be turned into time away.

const SEC = 1000;
const MIN = 60 * SEC;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
/** Local noon, well clear of midnight, so the day does not turn under a test that is not about it. */
const NOON = new Date(2026, 5, 15, 12).getTime();

/** A cultivator in meditation whose game last ticked at `now`, with today's day already dealt. */
function meditating(now = NOON): Game {
  const g = newSimGame(7);
  g.meditate();
  g.state.lastUpdate = now;
  // The character was made by the real clock; the day is dealt afresh by the test's own.
  g.state.daily.date = '';
  g.settleAfterAway(now);
  return g;
}

const qi = (g: Game) => g.state.stats.qiCultivated ?? 0;
/** How far the qi has been turned: whole laps and the part of the one under way. Qi itself comes a lap at a time. */
const laps = (g: Game) => (g.state.stats.cycles ?? 0) + g.state.circulation.lapProgress;

/** Tick once a second for `seconds`, the clock starting at `from`. Returns the clock at the end. */
function play(g: Game, from: number, seconds: number): number {
  let now = from;
  for (let i = 0; i < seconds; i++) {
    now += SEC;
    g.update(now);
    expect(g.state.lastUpdate).toBeLessThanOrEqual(now);
  }
  return now;
}

describe('the clock put back while the game is running', () => {
  it('does not stop the game: play time and cultivation move on the very next tick', () => {
    const g = meditating();
    let now = play(g, NOON, 5);
    const playSec = g.state.playSec;
    const cultivated = qi(g);
    const turned = laps(g);

    // Five minutes back. The tick that finds it out counts nothing; the next one is a second of play.
    now -= 5 * MIN;
    g.update(now);
    expect(g.state.lastUpdate).toBe(now);
    expect(g.state.playSec).toBe(playSec);
    expect(laps(g)).toBe(turned);
    g.update(now + SEC);
    expect(g.state.playSec).toBeCloseTo(playSec + 1, 6);
    expect(laps(g)).toBeGreaterThan(turned);

    // And it goes on second by second, where it used to stand still for all three hundred.
    play(g, now + SEC, 299);
    expect(g.state.playSec).toBeCloseTo(playSec + 300, 4);
    expect(qi(g)).toBeGreaterThan(cultivated);
  });

  it('never leaves the game’s own time ahead of the clock', () => {
    const g = meditating();
    for (const back of [1, 30 * SEC, 5 * MIN, 3 * HOUR, 40 * DAY]) {
      const now = g.state.lastUpdate - back;
      g.update(now);
      expect(g.state.lastUpdate).toBe(now);
      play(g, now, 3);
    }
  });

  it('counts nothing for the gap and takes nothing away', () => {
    const g = meditating();
    play(g, NOON, 10);
    const held = () => ({ playSec: g.state.playSec, qi: qi(g), laps: laps(g), cultivation: g.state.player.cultivation, worldSec: g.state.time.worldSec });
    const before = held();
    g.update(g.state.lastUpdate - 5 * MIN);
    expect(held()).toEqual(before);
    expect(g.offlineSummary).toBeNull();
  });

  it('says so once, when the step is long enough to matter', () => {
    const g = meditating();
    const said = () => g.state.log.filter((e) => e.text.includes('clock on this device went back'));
    // A sync of a few seconds is nobody's business.
    g.update(g.state.lastUpdate - 5 * SEC);
    expect(said()).toHaveLength(0);
    const now = g.state.lastUpdate - 5 * MIN;
    g.update(now);
    expect(said()).toHaveLength(1);
    expect(said()[0].text).toContain('5 minutes');
    play(g, now, 5);
    expect(said()).toHaveLength(1);
  });
});

describe('the clock put back and then forward again', () => {
  it('is not time away: only the time that really passed is counted', () => {
    const g = meditating();
    const playSec = g.state.playSec;
    // A day back, and two seconds later a day forward again: two seconds have passed, not a day.
    g.update(NOON - DAY);
    g.update(NOON + 2 * SEC);
    expect(g.offlineSummary).toBeNull();
    expect(g.state.time.offlineSec).toBe(0);
    expect(g.state.playSec - playSec).toBeLessThanOrEqual(2 + 1e-6);
    expect(g.state.lastUpdate).toBe(NOON + 2 * SEC);
  });

  it('cannot be done over and over for a day’s cultivation each time', () => {
    const g = meditating();
    const playSec = g.state.playSec;
    let now = NOON;
    for (let i = 0; i < 5; i++) {
      g.update(now - DAY);
      now += SEC;
      g.update(now);
    }
    expect(g.offlineSummary).toBeNull();
    expect(g.state.playSec - playSec).toBeLessThanOrEqual(5 + 1e-6);
  });

  it('counts play while the clock was back once, as play, and not again when it comes forward', () => {
    const g = meditating();
    const playSec = g.state.playSec;
    // Five minutes back at noon, two minutes of play, then the clock put right: 12:02 by the true time.
    const back = NOON - 5 * MIN;
    g.update(back);
    const now = play(g, back, 120);
    g.update(now + 5 * MIN);
    expect(g.state.playSec - playSec).toBeCloseTo(120, 4);
    expect(g.offlineSummary).toBeNull();
  });

  it('still counts a real absence afterwards, less what the clock was put back', () => {
    const g = meditating();
    const playSec = g.state.playSec;
    // Five minutes back for good (the clock had been fast), then half an hour really away.
    const back = NOON - 5 * MIN;
    g.update(back);
    g.update(back + 30 * MIN);
    expect(g.offlineSummary?.seconds).toBeCloseTo(25 * 60, 6);
    expect(g.state.playSec - playSec).toBeCloseTo(25 * 60, 4);
    // Made up once: the absence after that is counted whole.
    g.dismissOfflineSummary();
    g.update(back + 60 * MIN);
    expect(g.offlineSummary?.seconds).toBeCloseTo(30 * 60, 6);
  });

  it('a new game on the same save owes nothing: loading starts from now, as before', () => {
    const g = meditating();
    g.state.lastUpdate = NOON + 5 * MIN;
    const playSec = g.state.playSec;
    // A save whose time is ahead of this device's clock (a cloud save from a fast clock).
    const loaded = Game.fromState(g.state, 'test', NOON);
    expect(loaded.state.lastUpdate).toBe(NOON);
    expect(loaded.offlineSummary).toBeNull();
    loaded.update(NOON + SEC);
    expect(loaded.state.playSec).toBeCloseTo(playSec + 1, 6);
  });
});

describe('the clock going forward, as it always did', () => {
  it('a tick is a tick: the time between two updates is played', () => {
    const g = meditating();
    const playSec = g.state.playSec;
    const cultivated = qi(g);
    g.update(NOON + 100);
    expect(g.state.playSec).toBeCloseTo(playSec + 0.1, 6);
    play(g, NOON + 100, 30);
    expect(g.state.playSec).toBeCloseTo(playSec + 30.1, 4);
    expect(qi(g)).toBeGreaterThan(cultivated);
    expect(g.state.time.offlineSec).toBe(0);
    expect(g.offlineSummary).toBeNull();
  });

  it('the same time again does nothing', () => {
    const g = meditating();
    const version = g.getVersion();
    g.update(NOON);
    expect(g.getVersion()).toBe(version);
  });

  it('a gap up to the threshold is played live, and a longer one is time away with its report', () => {
    const live = meditating();
    live.update(NOON + OFFLINE_THRESHOLD_SEC * SEC);
    expect(live.offlineSummary).toBeNull();
    expect(live.state.time.offlineSec).toBe(0);

    const away = meditating();
    const playSec = away.state.playSec;
    away.update(NOON + 2 * HOUR);
    expect(away.offlineSummary?.seconds).toBe(2 * 3600);
    expect(away.offlineSummary?.simulatedSeconds).toBe(2 * 3600);
    expect(away.state.playSec - playSec).toBeCloseTo(2 * 3600, 3);
    expect(away.state.time.offlineSec).toBeCloseTo(2 * 3600, 3);
    expect(away.state.lastUpdate).toBe(NOON + 2 * HOUR);
  });

  it('a long absence is still capped at a day', () => {
    // Asked of the catch-up itself, not run: a day of it takes a while (engine.test.ts runs one).
    const g = meditating();
    const run = g.startCatchUp(NOON + 3 * DAY)!;
    expect(run.seconds).toBe(3 * 86_400);
    expect(run.simulated).toBe(MAX_OFFLINE_SEC);
    expect(g.state.lastUpdate).toBe(NOON + 3 * DAY);
  });
});

describe('the day, when the clock goes back across midnight', () => {
  const midnight = new Date(2026, 5, 16).getTime();
  const justAfterMidnight = midnight + 2 * MIN;

  it('is not dealt again as a new day, and the days in a row are kept', () => {
    const g = meditating(justAfterMidnight);
    g.state.daily.streak = 7;
    const day = structuredClone(g.state.daily);
    const dawns = () => g.state.log.filter((e) => e.text.startsWith('A new day dawns')).length;
    const dawned = dawns();

    // Five minutes back, into yesterday by the clock: the day in hand stands.
    const back = justAfterMidnight - 5 * MIN;
    g.update(back);
    expect(localDateKey(back)).not.toBe(day.date);
    expect(g.state.daily).toEqual(day);
    // Midnight comes round again: still the same day, not a second one.
    play(g, midnight - 2 * SEC, 4);
    expect(g.state.daily).toEqual(day);
    expect(dawns()).toBe(dawned);
    // And the day after is the next in the row.
    expect(checkDailyReset(g, justAfterMidnight + DAY)).toBe(true);
    expect(g.state.daily.streak).toBe(8);
  });

  it('a clock that was simply wrong before is taken at its word: today is a new day', () => {
    const g = meditating(justAfterMidnight);
    const wrong = g.state.daily.date;
    expect(checkDailyReset(g, justAfterMidnight - 30 * DAY)).toBe(true);
    expect(g.state.daily.date).not.toBe(wrong);
    expect(g.state.daily.streak).toBe(1);
  });
});

describe('soul energy in the hunt, when the clock goes back', () => {
  it('is never less than was held', () => {
    const g = meditating();
    g.state.handSoul = { energy: 40, at: NOON };
    expect(handSoulEnergy(g.state, NOON - 5 * MIN)).toBe(40);
    // Forward, it fills as before.
    expect(handSoulEnergy(g.state, NOON + 5 * SEC)).toBeGreaterThan(40);
    expect(handSoulEnergy(g.state, NOON + DAY)).toBe(PATHS.soul.resourceMax);
  });
});
