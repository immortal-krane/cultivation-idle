import { afterEach, describe, expect, it, vi } from 'vitest';
import { deserialize, serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { SEASON_CLOSED_CARRY } from '../data/rankedStart';
import { perkBuyCheck } from './systems/legacy';
import { awayStep, commandBlocker, forPlayer, RANKED_AWAY_BUDGET_MS, RANKED_AWAY_CHUNK_MS, newRankedCharacter, replaySegment, SEASON_CLOSED, segmentBlocker, segmentLeft, segmentShapeBlocker, type RankedSegment } from './rankedAscent';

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

  it('is born with the season’s one hard fate whatever the server’s seed: the seed is only the luck to come', () => {
    const a = newRankedCharacter(77, START, choice);
    const b = newRankedCharacter(77, START, choice);
    const c = newRankedCharacter(78, START, choice);
    expect(a.hash).toBe(b.hash);
    expect(c.hash).not.toBe(a.hash);
    for (const x of [a, c]) {
      expect(x.state.player.root).toEqual({ grade: 'pseudo', elements: ['metal', 'wood', 'water', 'fire', 'earth'].map((element) => ({ element, purity: 30 })) });
      expect(x.state.player.luck).toBe(1);
      expect(x.state.player.physique).toBe('ordinaryBody');
    }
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

  it('what is not a segment, or a command with odd arguments, is refused before replay (audit F9)', () => {
    expect(segmentShapeBlocker(segment(0, START))).toBeNull();
    expect(segmentShapeBlocker(null)).toMatch(/id/);
    expect(segmentShapeBlocker({ ...segment(0, START), base: 0.5 })).toMatch(/revision/);
    expect(segmentShapeBlocker({ ...segment(0, START), endAt: 'soon' })).toMatch(/end/);
    expect(segmentShapeBlocker({ ...segment(0, START), commands: [{ at: START, op: 'meditate' }] })).toBe('not a command');
    expect(segmentShapeBlocker({ ...segment(0, START), commands: [7] })).toBe('not a command');
    expect(commandBlocker({ at: 0, op: 'meditate', args: [1e400] })).toBe('bad arguments');
    expect(commandBlocker({ at: 0, op: 'meditate', args: ['x'.repeat(201)] })).toBe('bad arguments');
    expect(commandBlocker({ at: 0, op: 'meditate', args: [[[[[1]]]]] })).toBe('bad arguments');
    expect(commandBlocker({ at: 0, op: 'startDungeon', args: ['wolfDen', { until: { itemId: 'x', qty: 3 }, chaos: false }] })).toBeNull();
  });

  it('the player’s copy keeps everything but the seed, so the rolls ahead cannot be foreseen', () => {
    const born = newRankedCharacter(5, START, choice);
    const mine = deserialize(forPlayer(born.json));
    expect(mine.rng.seed).toBe(0);
    expect(born.state.rng.seed).not.toBe(0);
    expect(mine.player).toEqual(deserialize(born.json).player);
  });
});

describe('the season’s wheel', () => {
  /** A season cultivator at `realm`, as the server holds it. */
  function at(realm: number, pastRealms: number[] = []): string {
    const s = deserialize(newRankedCharacter(5, START, choice).json);
    s.player.realm = realm;
    s.player.stage = 0;
    for (const r of pastRealms) s.legacy.pastLives.push({ ...(s.legacy.pastLives[0] ?? {}), life: s.legacy.pastLives.length + 1, realm: r } as never);
    return JSON.stringify(s);
  }
  const wheel = (json: string, ops: [string, unknown[]][]) =>
    deserialize(replaySegment(json, START, { id: 'seg-wheel-0001', base: 0, endAt: START + 60_000, commands: ops.map(([op, args], i) => ({ at: START + 1_000 * (i + 1), op, args })), hash: '' }).json);

  it('from Nascent Soul a life ends and the next is born to the same fate; fate perks stay closed', () => {
    const s = wheel(at(4), [['endLife', []], ['buyPerk', ['innateLuck']], ['buyPerk', ['cultivationMemory']], ['turnSeasonWheel', []]]);
    expect(s.legacy.lives).toBe(1);
    expect(s.legacy.seasonal).toBe(true);
    expect(s.legacy.ending).toBeNull();
    expect(s.player.realm).toBe(0);
    expect(s.player.name).toBe('Season');
    expect(s.player.root).toEqual({ grade: 'pseudo', elements: ['metal', 'wood', 'water', 'fire', 'earth'].map((element) => ({ element, purity: 30 })) });
    expect(s.player.luck).toBe(1);
    expect(s.player.physique).toBe('ordinaryBody');
    expect(s.legacy.perks.cultivationMemory).toBe(1);
    expect(s.legacy.perks.innateLuck ?? 0).toBe(0);
  });

  it('carried perks stay closed in a season, and open outside one', () => {
    const season = createInitialState(1, START);
    season.legacy.seasonal = true;
    const regular = createInitialState(1, START);
    for (const id of SEASON_CLOSED_CARRY) {
      expect(perkBuyCheck(season, id).reason, id).toMatch(/Closed in a season/);
      expect(perkBuyCheck(regular, id).reason ?? '', id).not.toMatch(/Closed in a season/);
    }
  });

  it('no life ends before Nascent Soul, nor at a realm an earlier life already ended at', () => {
    expect(wheel(at(3), [['endLife', []]]).legacy.ending).toBeNull();
    expect(wheel(at(4, [4]), [['endLife', []]]).legacy.ending).toBeNull();
    expect(wheel(at(5, [4]), [['endLife', []]]).legacy.ending).not.toBeNull();
    // The ordinary wheel, with its creation screen, is never a season command.
    expect(commandBlocker({ at: START, op: 'reincarnate', args: [] })).toMatch(/not allowed/);
  });
});

describe('saves from before the season’s wheel', () => {
  it('are no season cultivator', () => {
    const raw = JSON.parse(serialize(createInitialState(1, START)));
    delete raw.legacy.seasonal;
    raw.version = 162;
    const out = upgradeRaw(raw);
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.legacy.seasonal).toBe(false);
  });
});

describe('a long time away', () => {
  const HOUR = 3600_000;
  const seg = (endAt: number): RankedSegment => ({ id: 'away-segment', base: 0, endAt, commands: [], hash: '' });
  const meditating = () => {
    const born = newRankedCharacter(11, START, choice);
    return replaySegment(born.json, START, { ...seg(START + 1_000), commands: [{ at: START, op: 'meditate', args: [] }] }).json;
  };
  /** Every piece the server would take before the segment itself, and what it reached. */
  const caughtUp = (full: string, endAt: number) => {
    let at = START + 1_000;
    let pieces = 0;
    for (let step = awayStep(full, at, seg(endAt)); step; step = awayStep(full, at, seg(endAt))) {
      expect(step.lastAt).toBeGreaterThan(at);
      ({ json: full, lastAt: at } = step);
      pieces++;
    }
    return { pieces, at, state: deserialize(replaySegment(full, at, seg(endAt)).json) };
  };

  it('is taken in pieces one request can manage, and counted (CPU limit, 2026-12-12)', () => {
    const full = meditating();
    expect(awayStep(full, START + 1_000, seg(START + RANKED_AWAY_CHUNK_MS))).toBeNull();
    const whole = caughtUp(full, START + 10 * HOUR);
    // All of it, so the play after it is replayed in a request of its own.
    expect(whole.at).toBe(START + 10 * HOUR);
    expect(whole.state.lastUpdate).toBe(START + 10 * HOUR);
    expect(whole.state.stats.qiCultivated).toBeGreaterThan(deserialize(full).stats.qiCultivated ?? 0);
  });

  it('stops when the request has used its time, however slow the character, and still moves on (2026-12-15)', () => {
    const full = meditating();
    const at = START + 1_000;
    // A server so slow that one piece is all the time there is.
    let ms = 0;
    const slow = () => (ms += RANKED_AWAY_BUDGET_MS);
    expect(awayStep(full, at, seg(START + 10 * HOUR), slow)!.lastAt).toBe(at + RANKED_AWAY_CHUNK_MS);
    // Four pieces' worth of time, four pieces.
    ms = 0;
    const steady = () => (ms += RANKED_AWAY_BUDGET_MS / 4);
    expect(awayStep(full, at, seg(START + 10 * HOUR), steady)!.lastAt).toBe(at + 4 * RANKED_AWAY_CHUNK_MS);
  });

  it('play too heavy for one request is done over several, each command once, and ends where one request would (2026-12-15)', () => {
    const born = newRankedCharacter(11, START, choice);
    const guides = Array.from({ length: 12 }, (_, i) => ({ at: START + 5_000 + i * 15_000, op: 'guide', args: [] }));
    const play: RankedSegment = { ...seg(START + 4 * 60_000), commands: [{ at: START, op: 'meditate', args: [] }, ...guides] };
    const whole = replaySegment(born.json, START, play);
    expect(whole.stoppedAt).toBeNull();
    let full = born.json;
    let at = START;
    let pieces = 0;
    const done: number[] = [];
    for (;;) {
      // A clock that moves a little each time it is asked: the time is up after some two hundred frames.
      let ms = 0;
      const left = segmentLeft(play, at);
      expect(segmentBlocker(left, 0, at, play.endAt)).toBeNull();
      const r = replaySegment(full, at, left, 200, () => ms++);
      done.push(...left.commands.filter((c) => c.at < (r.stoppedAt ?? Infinity)).map((c) => c.at));
      full = r.json;
      pieces++;
      if (r.stoppedAt === null) break;
      expect(r.stoppedAt).toBeGreaterThan(at);
      at = r.stoppedAt;
    }
    expect(pieces).toBeGreaterThan(3);
    expect(done).toEqual(play.commands.map((c) => c.at));
    const [a, b] = [deserialize(full), deserialize(whole.json)];
    expect(a.lastUpdate).toBe(b.lastUpdate);
    expect(a.playSec).toBeCloseTo(b.playSec, 3);
    expect(a.action?.type).toBe('meditate');
    expect(a.stats.qiCultivated / b.stats.qiCultivated).toBeCloseTo(1, 1);
  });

  it('commands at the same moment are never parted, whatever the time left', () => {
    const born = newRankedCharacter(11, START, choice);
    const burst: RankedSegment = { ...seg(START + 10_000), commands: ['meditate', 'guide', 'guide'].map((op) => ({ at: START + 1_000, op, args: [] })) };
    const r = replaySegment(born.json, START, burst, 0);
    // Stopped before them, with none done, or after them, with all done.
    const rest = segmentLeft(burst, r.stoppedAt!).commands.length;
    expect([0, 3]).toContain(rest);
    const on = replaySegment(r.json, r.stoppedAt!, segmentLeft(burst, r.stoppedAt!));
    expect(deserialize(on.json).action?.type).toBe('meditate');
  });

  it('never counts more of it than the game does, however it is cut', () => {
    const full = meditating();
    const day = caughtUp(full, START + 24 * HOUR);
    const week = caughtUp(full, START + 7 * 24 * HOUR);
    expect(week.state.lastUpdate).toBe(START + 7 * 24 * HOUR);
    expect(week.state.playSec).toBeCloseTo(day.state.playSec, -2);
  }, 30_000); // Two long absences replayed: about five seconds on the laptop, the usual limit.
});

describe('season choices the screens offer (players, 2026-12-14)', () => {
  it('takes trades, sect gifts, profile words and letting a past weapon rest', () => {
    for (const op of ['tradeWithFriend', 'letEchoRest', 'pickBonusFriend', 'sendSectGift', 'setProfileStatus']) expect(commandBlocker({ at: 0, op, args: ['x'] }), op).toBeNull();
    expect(commandBlocker({ at: 0, op: 'setBio', args: ['a'.repeat(900)] })).toBeNull();
    expect(commandBlocker({ at: 0, op: 'setBio', args: ['a'.repeat(1001)] })).toBe('bad arguments');
    // Still not another player's gift.
    expect(commandBlocker({ at: 0, op: 'receiveGift', args: [] })).toMatch(/not allowed/);
  });

  it('never does on screen what the server will undo: the page refuses it instead', () => {
    const screens = import.meta.glob(['../ui/**/*.tsx', '../ui/**/*.ts', '!../ui/**/*.test.*'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    // The game's own workings, the other players' things the server hands over, and lives the season ends another way.
    const notChoices = new Set([
      'createCharacter', 'emit', 'log', 'mods', 'update', 'save', 'saveNow', 'exportSave', 'startCatchUp', 'settleAfterAway', 'dispose', 'replaceState',
      'giftSent', 'receiveGift', 'payReceipts', 'earnHallReward', 'payHallGift', 'setRanked', 'reincarnate',
    ]);
    const undone = new Set<string>();
    for (const code of Object.values(screens)) {
      for (const [, op] of code.matchAll(/\bgame\??\.([a-z]\w*)\(/g)) {
        const why = commandBlocker({ at: 0, op, args: [] });
        if (why?.includes('not allowed') && !SEASON_CLOSED.has(op) && !notChoices.has(op)) undone.add(op);
      }
    }
    expect(Object.keys(screens).length).toBeGreaterThan(50);
    expect([...undone]).toEqual([]);
  });
});
