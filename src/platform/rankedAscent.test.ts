import { afterEach, describe, expect, it } from 'vitest';
import { wallClock } from '../engine/clock';
import { localDateKey } from '../engine/systems/time';
import { Game } from '../engine/game';
import { forPlayer, newRankedCharacter, replaySegment, segmentBlocker, type RankedSegment } from '../engine/rankedAscent';
import { deserialize } from '../engine/save';
import { RankedPlay, RETRY_FAILED_MS, SEGMENT_EVERY_MS, SEGMENT_MAX_MS, type RankedSend } from './rankedAscent';

// Ranked Ascent, step 3: the page plays a season character and the server's replay decides. The
// "server" here is the same core the Edge Function runs (engine/rankedAscent.ts), with its own clock.

const START = Date.UTC(2026, 11, 6, 12, 0, 0);
const choice = { name: 'Season', gender: 'male' as const, path: 'jian' as const };

function fakeServer(seed: number, serverNow: () => number) {
  const born = newRankedCharacter(seed, START, choice);
  const store = { revision: 0, lastAt: START, full: born.json, seen: new Map<string, unknown>(), calls: 0, down: false };
  const send: RankedSend = async (body) => {
    store.calls++;
    if (store.down) throw new Error('offline');
    const seg = body.segment as RankedSegment;
    const seen = store.seen.get(seg.id);
    if (seen) return { status: 200, answer: { ...(seen as object), now: serverNow() } };
    const why = segmentBlocker(seg, store.revision, store.lastAt, serverNow());
    if (why) return { status: 409, answer: { error: why, revision: store.revision, lastAt: store.lastAt, state: forPlayer(store.full), now: serverNow() } };
    const r = replaySegment(store.full, store.lastAt, seg);
    store.full = r.json;
    store.revision++;
    store.lastAt = seg.endAt;
    const answer = { revision: store.revision, lastAt: seg.endAt, state: forPlayer(r.json), matched: r.matched, refused: r.refused };
    store.seen.set(seg.id, answer);
    return { status: 200, answer: { ...answer, now: serverNow() } };
  };
  return { store, send, player: forPlayer(born.json) };
}

describe('playing a ranked season character', () => {
  let play: RankedPlay | null = null;
  afterEach(() => {
    play?.stop();
    play?.game.dispose();
    play = null;
  });

  it('runs on the server’s clock, sends what was played, and takes the server’s state', async () => {
    // This device's clock is an hour fast; the server's is the one that counts.
    let server = START;
    const device = () => server + 3_600_000;
    const s = fakeServer(3, () => server);
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, s.send, device);
    expect(Math.abs(wallClock() - server)).toBeLessThan(5);

    server += 2_000;
    game.meditate();
    server += SEGMENT_EVERY_MS;
    game.update(play.clock());
    play.tick();
    await play.flush();
    expect(s.store.revision).toBe(1);
    expect(play.revision).toBe(1);
    expect(play.status.problem).toBeNull();
    // The page now holds what the server reached, its seed still kept back.
    expect(game.state.rng.seed).not.toBe(deserialize(s.store.full).rng.seed);
    expect(deserialize(s.store.full).action?.type).toBe('meditate');
    expect(game.state.action?.type).toBe('meditate');
  });

  it('offline, the same segment goes again with the same id and is counted once', async () => {
    let server = START;
    const s = fakeServer(4, () => server);
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, s.send, () => server);
    server += 60_000;
    game.meditate();
    server += 60_000;
    s.store.down = true;
    await play.flush();
    expect(play.status.problem).toMatch(/Could not reach/);
    expect(s.store.revision).toBe(0);
    s.store.down = false;
    server += 10_000;
    await play.flush();
    expect(s.store.revision).toBe(1);
    expect(play.revision).toBe(1);
    expect(play.status.problem).toBeNull();
  });

  it('a segment built on an old revision (a second tab) is refused, and the page takes the server’s state', async () => {
    let server = START;
    const s = fakeServer(5, () => server);
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, s.send, () => server);
    // Another tab moved the character on.
    s.store.revision = 7;
    server += 30_000;
    await play.flush();
    expect(play.revision).toBe(7);
    expect(play.status.problem).toMatch(/did not take/);
  });

  it('stopping gives the engine the device clock back and stops noting', () => {
    const server = START;
    const s = fakeServer(6, () => server);
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, s.send, () => server);
    play.stop();
    expect(Math.abs(wallClock() - Date.now())).toBeLessThan(1_000);
    expect(Object.prototype.hasOwnProperty.call(game, 'meditate')).toBe(false);
  });

  it('a burst of play past what one segment takes goes in two, and none of it is lost (onko342, 2026-12-05)', async () => {
    let server = START;
    const s = fakeServer(7, () => server);
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, s.send, () => server);
    for (let i = 0; i < 2_500; i++) {
      server += 10;
      game.guide();
    }
    game.meditate();
    server += 10_000;
    game.update(play.clock());
    await play.flush();
    expect(play.status.problem).toBeNull();
    await play.flush();
    expect(play.status.problem).toBeNull();
    expect(s.store.revision).toBe(2);
    expect(deserialize(s.store.full).action?.type).toBe('meditate');
  });

  it('ten minutes of play a frame at a time: the server keeps what the page reached', async () => {
    let server = START;
    const s = fakeServer(3, () => server);
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, s.send, () => server);
    server += 1_000;
    game.guide();
    game.meditate();
    for (let i = 0; i < 10 * 60 * 4; i++) {
      server += 250;
      game.update(play.clock());
      play.tick();
      await Promise.resolve();
    }
    await play.flush();
    const kept = deserialize(s.store.full);
    expect(kept.action?.type).toBe('meditate');
    expect(kept.player.stage).toBe(game.state.player.stage);
    expect(kept.stats.qiCultivated).toBeGreaterThan(100);
  });

  it('an action that rolls dice goes to the server within seconds, and the page says a verdict is coming', async () => {
    let server = START;
    const s = fakeServer(8, () => server);
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, s.send, () => server);
    server += 5_000;
    game.meditate();
    server += 1_000;
    play.tick();
    await Promise.resolve();
    expect(s.store.calls).toBe(0);
    game.listenInTeahouse();
    play.tick();
    expect(play.status.verdict).toBe(true);
    for (let i = 0; i < 10 && s.store.revision === 0; i++) {
      server += 250;
      game.update(play.clock());
      play.tick();
      await new Promise((r) => setTimeout(r, 0));
    }
    expect(s.store.revision).toBe(1);
    expect(server - START).toBeLessThan(10_000);
    play.tick();
    expect(play.status.verdict).toBe(false);
  });

  it('a segment a moment ahead of the server’s clock is sent again, not thrown away', async () => {
    let server = START;
    let ahead = 0;
    const s = fakeServer(9, () => server);
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, s.send, () => server + ahead);
    server += 10_000;
    game.meditate();
    ahead = 5_000;
    server += 1_000;
    await play.flush();
    expect(s.store.revision).toBe(0);
    expect(game.state.action?.type).toBe('meditate');
    server += 6_000;
    play.tick();
    await new Promise((r) => setTimeout(r, 0));
    expect(s.store.revision).toBe(1);
    expect(deserialize(s.store.full).action?.type).toBe('meditate');
  });

  it('counts days as the server does while the season is played, and local days after (gifts undone, 2026-12-12)', () => {
    const late = Date.UTC(2026, 11, 13, 2, 0, 0);
    const local = localDateKey(late);
    const s = fakeServer(12, () => START);
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: START }, s.send, () => START);
    expect(localDateKey(late)).toBe('2026-12-13');
    play.stop();
    expect(localDateKey(late)).toBe(local);
  });

  it('a backlog goes in pieces the server can replay, and a failed one waits (CPU limit, 2026-12-12)', async () => {
    let server = START;
    const s = fakeServer(10, () => server);
    const spans: number[] = [];
    let last = START;
    const send: RankedSend = async (body) => {
      const got = await s.send(body);
      spans.push((body.segment as RankedSegment).endAt - last);
      last = s.store.lastAt;
      return got;
    };
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, send, () => server);
    s.store.down = true;
    server += 1_000;
    game.listenInTeahouse();
    server += 2_000;
    play.tick();
    await new Promise((r) => setTimeout(r, 0));
    expect(s.store.calls).toBe(1);
    // A waiting roll does not hammer a server that cannot answer.
    game.listenInTeahouse();
    for (let i = 0; i < 5; i++) {
      server += 1_000;
      play.tick();
      await new Promise((r) => setTimeout(r, 0));
    }
    expect(s.store.calls).toBe(1);
    // Half an hour more of play while the server is unreachable.
    for (let i = 0; i < 30; i++) {
      server += 60_000;
      game.meditate();
    }
    s.store.down = false;
    server += RETRY_FAILED_MS;
    await play.flush();
    await play.flush();
    expect(Math.max(...spans)).toBeLessThanOrEqual(SEGMENT_MAX_MS);
    expect(server - s.store.lastAt).toBeLessThan(5_000);
    expect(deserialize(s.store.full).action?.type).toBe('meditate');
  });
});
