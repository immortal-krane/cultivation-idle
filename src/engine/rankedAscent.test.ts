import { afterEach, describe, expect, it, vi } from 'vitest';
import { deserialize } from './save';
import { commandBlocker, forPlayer, newRankedCharacter, replaySegment, segmentBlocker, type RankedSegment } from './rankedAscent';

// Ranked Ascent (docs/VERIFIED-RANKING-PLAN.md, step 2): the server makes the character from its own
// seed and accepts play only by replaying it. These cases are what the Edge Function relies on.

const START = Date.UTC(2026, 11, 6, 12, 0, 0);
const choice = { name: 'Season', gender: 'female' as const, path: 'jian' as const };

function segment(base: number, at0: number, extra: Partial<RankedSegment> = {}): RankedSegment {
  return {
    id: 'seg-0001-abcd',
    base,
    endAt: at0 + 120_000,
    commands: [
      { at: at0 + 1_000, op: 'meditate', args: [] },
      { at: at0 + 4_000, op: 'guide', args: [] },
      { at: at0 + 60_000, op: 'guide', args: [true] },
    ],
    hash: '',
    ...extra,
  };
}

describe('a ranked season character', () => {
  afterEach(() => vi.restoreAllMocks());

  it('is rolled from the server’s seed: the same seed gives the same fate, another seed another', () => {
    const a = newRankedCharacter(77, START, choice);
    const b = newRankedCharacter(77, START, choice);
    const c = newRankedCharacter(78, START, choice);
    expect(a.hash).toBe(b.hash);
    expect(c.hash).not.toBe(a.hash);
    expect(a.state.player.name).toBe('Season');
    expect(a.state.legacy.lives).toBe(0);
    expect(() => newRankedCharacter(1, START, { ...choice, path: 'nonsense' as never })).toThrow(/martial path/);
  });

  it('the server’s replay is the same every time, whatever the device clock and Math.random say', () => {
    const born = newRankedCharacter(5, START, choice);
    vi.spyOn(Date, 'now').mockReturnValue(1);
    vi.spyOn(Math, 'random').mockReturnValue(0.2);
    const page = replaySegment(born.json, START, segment(0, START));
    vi.spyOn(Date, 'now').mockReturnValue(9e12);
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const server = replaySegment(born.json, START, segment(0, START, { hash: page.hash }));
    expect(server.matched).toBe(true);
    expect(server.json).toBe(page.json);
    expect(deserialize(server.json).stats.qiCultivated ?? 0).toBeGreaterThan(0);
  });

  it('a page that claims a different state is not believed: the server’s replay is what is kept', () => {
    const born = newRankedCharacter(5, START, choice);
    const honest = replaySegment(born.json, START, segment(0, START));
    const claimed = replaySegment(born.json, START, segment(0, START, { hash: 'deadbeef' }));
    expect(claimed.matched).toBe(false);
    expect(claimed.hash).toBe(honest.hash);
  });

  it('commands that bring in a save, a gift or another life are refused and skipped, the rest replay', () => {
    expect(commandBlocker({ at: 0, op: 'importSave', args: ['{}'] })).toMatch(/not allowed/);
    expect(commandBlocker({ at: 0, op: 'receiveGift', args: [] })).toMatch(/not allowed/);
    expect(commandBlocker({ at: 0, op: 'reincarnate', args: [] })).toMatch(/not allowed/);
    expect(commandBlocker({ at: 0, op: 'update', args: [0] })).toMatch(/not allowed/);
    expect(commandBlocker({ at: 0, op: 'guard', args: ['queue', null] })).toMatch(/not allowed/);
    expect(commandBlocker({ at: 0, op: 'noSuchThing', args: [] })).toMatch(/not a command/);
    expect(commandBlocker({ at: 0, op: '__proto__', args: [] })).toBe('not a command');
    expect(commandBlocker({ at: 0, op: 'meditate', args: [] })).toBeNull();
    const born = newRankedCharacter(5, START, choice);
    const seg = segment(0, START);
    seg.commands.splice(1, 0, { at: START + 2_000, op: 'hardReset', args: [] });
    const r = replaySegment(born.json, START, seg);
    expect(r.refused).toEqual([{ index: 1, why: 'hardReset is not allowed in a ranked season' }]);
    expect(deserialize(r.json).player.name).toBe('Season');
  });

  it('time is the server’s: no segment ends after its now, starts before the last, or skips a revision', () => {
    const now = START + 200_000;
    expect(segmentBlocker(segment(0, START), 0, START, now)).toBeNull();
    expect(segmentBlocker(segment(0, START, { endAt: now + 1 }), 0, START, now)).toMatch(/after the server/);
    expect(segmentBlocker(segment(1, START), 0, START, now)).toMatch(/old revision/);
    const early = segment(0, START);
    early.commands[0].at = START - 1;
    expect(segmentBlocker(early, 0, START, now)).toMatch(/out of order/);
    expect(segmentBlocker(segment(0, START, { id: 'x' }), 0, START, now)).toMatch(/id/);
  });

  it('the player’s copy keeps everything but the seed, so the rolls ahead cannot be foreseen', () => {
    const born = newRankedCharacter(5, START, choice);
    const mine = deserialize(forPlayer(born.json));
    expect(mine.rng.seed).toBe(0);
    expect(born.state.rng.seed).not.toBe(0);
    expect(mine.player).toEqual(deserialize(born.json).player);
  });
});
