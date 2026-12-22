import { afterEach, describe, expect, it } from 'vitest';
import { TECHNIQUES } from '../data/combat';
import { wallClock } from '../engine/clock';
import { localDateKey } from '../engine/systems/time';
import { Game } from '../engine/game';
import { awayStep, forPlayer, newRankedCharacter, replaySegment, segmentBlocker, type RankedSegment } from '../engine/rankedAscent';
import { deserialize, serialize } from '../engine/save';
import { mergePreview } from '../engine/systems/gearForge';
import { CATCHING_UP, OFFLINE, PLAY_KEPT, PLAY_LATE, PLAY_OUTDATED, RankedPlay, RETRY_FAILED_MS, SEGMENT_EVERY_MS, SEGMENT_MAX_MS, setOnSeasonBoard, type RankedSend, type UnsentStore } from './rankedAscent';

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
    const r = replaySegment(store.full, store.lastAt, seg, undefined, undefined, undefined, serverNow());
    store.full = r.json;
    store.revision++;
    store.lastAt = seg.endAt;
    const answer = { revision: store.revision, lastAt: seg.endAt, state: forPlayer(r.json), matched: r.matched, refused: r.refused, tribulation: r.tribulation };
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

  it('a gamble shows nothing until the server has rolled it, and a second press waits for the first', async () => {
    let server = START;
    const s = fakeServer(8, () => server);
    // A weapon pair to merge, the same on the page and the server.
    const ready = (json: string) => {
      const st = deserialize(json);
      st.bank.iron_sword = 8;
      st.spiritStones = 1e9;
      const p = mergePreview(st, 'iron_sword')!;
      st.bank[p.catalyst] = 100;
      return serialize(st);
    };
    s.store.full = ready(s.store.full);
    const game = new Game(deserialize(ready(s.player)), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, s.send, () => server);
    server += 2_000;
    expect(game.mergeWeapons('iron_sword')).toBeNull();
    expect(game.mergeWeapons('iron_sword')).toBeNull();
    // Nothing is spent or won on the page's own dice.
    expect(game.state.bank.iron_sword).toBe(8);
    play.tick();
    expect(play.status.verdict).toBe(true);
    for (let i = 0; i < 10 && s.store.revision === 0; i++) {
      server += 250;
      play.tick();
      await new Promise((r) => setTimeout(r, 0));
    }
    expect(s.store.revision).toBe(1);
    // One merge, the server's, and its Chronicle line.
    expect(game.state.bank.iron_sword).toBe(6);
    expect(game.state.log.some((l) => /The merge (holds|fails)/.test(l.text))).toBe(true);
    // Answered, it can be pressed again.
    game.mergeWeapons('iron_sword');
    server += 2_000;
    await play.flush();
    expect(game.state.bank.iron_sword).toBe(4);
  });

  it('shows the storm the server rolled', async () => {
    let server = START;
    const s = fakeServer(8, () => server);
    const storm = { success: true } as unknown as NonNullable<Game['tribulationReport']>;
    const game = new Game(deserialize(s.player), 'ranked-test');
    const send: RankedSend = async (b) => {
      const r = await s.send(b);
      return { ...r, answer: { ...r.answer, tribulation: storm } };
    };
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, send, () => server);
    server += 5_000;
    await play.flush();
    expect(game.tribulationReport).toBe(storm);
  });

  it('what was done since is played again at the times it was done, not all at once (2026-12-22)', async () => {
    let now = START;
    const s = fakeServer(12, () => now);
    const healer = Object.values(TECHNIQUES).find((t) => t.healPctMaxHp && !t.damageMult && !t.flagCost && !t.hpCostPct && !t.ammo)!;
    const full = deserialize(s.store.full);
    full.player.learnedTechniques.push(healer.id);
    full.player.loadout = [healer.id, null, null, null];
    full.player.qi = 1e9;
    s.store.full = serialize(full);
    const game = new Game(deserialize(forPlayer(s.store.full)), 'ranked-test');
    // The server answers, with its clock as it is then, only once it is let.
    let answer = () => {};
    const slow: RankedSend = async (body) => {
      await new Promise<void>((go) => (answer = go));
      return s.send(body);
    };
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now }, slow, () => now);
    now += 5_000;
    game.meditate();
    now += 5_000;
    const going = play.flush();
    // Three casts, each after its wait, while the segment is on its way.
    const cd = healer.cooldownSec * 1000;
    for (let i = 0; i < 3; i++) {
      now += cd + 100;
      expect(game.castArt(0, null)).not.toBeNull();
    }
    answer();
    await going;
    expect(game.state.techniqueMastery[healer.id]).toBe(3);
    // And the next is ready when it should be.
    now += cd + 100;
    expect(game.castArt(0, null)).not.toBeNull();
  });

  it('leaves the season board and comes back, as the server answers', async () => {
    const asked: unknown[] = [];
    const send: RankedSend = async (b) => {
      asked.push(b);
      return { status: 200, answer: { hidden: !b.on } };
    };
    expect(await setOnSeasonBoard('season-1', false, send)).toBe(false);
    expect(await setOnSeasonBoard('season-1', true, send)).toBe(true);
    expect(asked[0]).toEqual({ action: 'board', season: 'season-1', on: false });
    await expect(setOnSeasonBoard('season-1', true, async () => ({ status: 400, answer: { error: 'No such action.' } }))).rejects.toThrow();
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

  it('a long time away is caught up over several requests, and what was done since is kept (2026-12-15)', async () => {
    let server = START;
    const s = fakeServer(13, () => server);
    let pieces = 0;
    const said: (string | null)[] = [];
    // The Edge Function's own first step, on a server with time for one piece a request.
    const send: RankedSend = async (body) => {
      const seg = body.segment as RankedSegment;
      let ms = 0;
      const step = awayStep(s.store.full, s.store.lastAt, seg, () => (ms += 1_000));
      if (!step) return s.send(body);
      pieces++;
      s.store.full = step.json;
      s.store.lastAt = step.lastAt;
      return { status: 409, answer: { error: 'Catching up on time away: this ends after the server has reached, so it goes again.', now: server } };
    };
    server += 60 * 60_000;
    const game = new Game(deserialize(s.player), 'ranked-test');
    play = new RankedPlay(game, 'season-1', { revision: 0, lastAt: START, now: server }, send, () => server);
    server += 1_000;
    game.meditate();
    server += 2_000;
    for (let i = 0; i < 40 && s.store.revision === 0; i++) {
      await play.flush();
      said.push(play.status.problem);
      server += 2_000;
    }
    expect(pieces).toBeGreaterThan(5);
    expect(said[0]).toBe(CATCHING_UP);
    expect(s.store.revision).toBe(1);
    expect(play.status.problem).toBeNull();
    expect(deserialize(s.store.full).action?.type).toBe('meditate');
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

  describe('play the server has not taken, after the page is closed (ZeroGravitas, 2026-12-15)', () => {
    const device = () => {
      const kept: { text: string | null } = { text: null };
      const store: UnsentStore = { read: () => kept.text, write: (t) => void (kept.text = t) };
      return { kept, store };
    };
    /** Open the season as a fresh page does, from what the server has stored. */
    const open = (s: ReturnType<typeof fakeServer>, now: () => number, store: UnsentStore, send = s.send) => {
      const game = new Game(deserialize(forPlayer(s.store.full)), 'ranked-test');
      play = new RankedPlay(game, 'season-1', { revision: s.store.revision, lastAt: s.store.lastAt, now: now() }, send, now, store);
      return { game, play };
    };
    /** The page goes without a word: no goodbye, no last write. */
    const vanish = () => {
      const gone = play!;
      const text = (gone as unknown as { store: UnsentStore }).store.read();
      gone.stop();
      (gone as unknown as { store: UnsentStore }).store.write(text);
    };

    it('a reload while the server is down loses nothing, and a gamble is still rolled once', async () => {
      let server = START;
      const s = fakeServer(8, () => server);
      const ready = (json: string) => {
        const st = deserialize(json);
        st.bank.iron_sword = 8;
        st.spiritStones = 1e9;
        st.bank[mergePreview(st, 'iron_sword')!.catalyst] = 100;
        return serialize(st);
      };
      s.store.full = ready(s.store.full);
      const { kept, store } = device();
      const first = open(s, () => server, store);
      s.store.down = true;
      server += 2_000;
      first.game.meditate();
      await first.play.flush();
      expect(first.play.status.problem).toMatch(/Could not reach/);
      for (let i = 0; i < 60; i++) {
        server += 60_000;
        first.game.guide();
        first.play.tick();
        await new Promise((r) => setTimeout(r, 0));
      }
      expect(first.game.mergeWeapons('iron_sword')).toBeNull();
      server += 2_000;
      first.play.tick();
      vanish();
      expect(kept.text).not.toBeNull();

      server += 20 * 60_000;
      const again = open(s, () => server, store);
      expect(again.play.status.problem).toBe(PLAY_KEPT);
      // Shown at once as it was left, the gamble still the server's.
      expect(again.game.state.action?.type).toBe('meditate');
      expect(again.game.mergeWeapons('iron_sword')).toBeNull();
      expect(again.game.state.bank.iron_sword).toBe(8);
      s.store.down = false;
      again.play.tick();
      for (let i = 0; i < 200 && kept.text !== null; i++) await new Promise((r) => setTimeout(r, 0));
      expect(kept.text).toBeNull();
      const full = deserialize(s.store.full);
      expect(full.action?.type).toBe('meditate');
      expect(full.bank.iron_sword).toBe(6);
      await again.play.flush();
      expect(again.play.status.problem).toBeNull();
      expect(again.game.state.bank.iron_sword).toBe(6);
    });

    it('a segment that arrived as the page closed is not counted twice, and what came after it follows', async () => {
      let server = START;
      const s = fakeServer(4, () => server);
      const { store } = device();
      // The server takes it; the answer never comes back.
      const lost: RankedSend = async (b) => {
        await s.send(b);
        throw new Error('closed');
      };
      const first = open(s, () => server, store, lost);
      server += 60_000;
      first.game.guide();
      server += 2_000;
      await first.play.flush();
      expect(s.store.revision).toBe(1);
      server += 5_000;
      first.game.meditate();
      first.play.tick();
      vanish();

      server += 5_000;
      const again = open(s, () => server, store);
      expect(again.play.status.problem).toBe(PLAY_KEPT);
      await again.play.flush();
      expect(s.store.revision).toBe(2);
      expect(again.play.status.problem).toBeNull();
      expect(deserialize(s.store.full).action?.type).toBe('meditate');
    });

    it('past the allowance, play sent late is time away, and the page says so once the backlog is in (2026-12-22)', async () => {
      let now = START;
      const s = fakeServer(9, () => now);
      const { store } = device();
      const { game, play: p } = open(s, () => now, store);
      s.store.down = true;
      // Seven hours offline, looking in every twenty minutes.
      for (let i = 0; i < 21; i++) {
        now += 20 * 60_000;
        game.update(p.clock());
        game.meditate();
      }
      await p.flush();
      expect(p.status.problem).toBe(OFFLINE);
      s.store.down = false;
      now += 60_000;
      for (let i = 0; i < 40 && s.store.lastAt < now - 5_000; i++) await p.flush();
      expect(p.status.problem).toBe(PLAY_LATE);
      expect(p.status.refused).toEqual([]);
      // Said once: the next check in is an ordinary one.
      now += SEGMENT_EVERY_MS;
      game.update(p.clock());
      await p.flush();
      expect(p.status.problem).toBeNull();
    });

    it('kept play is let go, and said, when the character was played elsewhere since', () => {
      let server = START;
      const s = fakeServer(5, () => server);
      const { kept, store } = device();
      const first = open(s, () => server, store);
      server += 5_000;
      first.game.meditate();
      first.play.keep();
      vanish();
      expect(kept.text).not.toBeNull();
      s.store.revision = 7;
      s.store.lastAt = server += 60_000;
      const again = open(s, () => server, store);
      expect(again.play.status.problem).toBe(PLAY_OUTDATED);
      expect(kept.text).toBeNull();
    });

    it('a backlog goes on after a piece the server took in parts, without waiting minutes for each', async () => {
      let server = START;
      const s = fakeServer(10, () => server);
      let early = 0;
      // Every segment is sent back once, as the server does when it is too much for one request.
      const asked = new Set<string>();
      const send: RankedSend = async (b) => {
        const id = (b.segment as RankedSegment).id;
        if (!asked.has(id)) {
          asked.add(id);
          early++;
          return { status: 409, answer: { error: 'Part of the way through: this ends after the server has reached, so it goes again.', now: server } };
        }
        return s.send(b);
      };
      const { game, play: p } = open(s, () => server, device().store, send);
      for (let i = 0; i < 30; i++) {
        server += 60_000;
        game.meditate();
      }
      const began = server;
      while (server - s.store.lastAt > 5_000 && server - began < 10 * 60_000) {
        server += 500;
        p.tick();
        await new Promise((r) => setTimeout(r, 0));
      }
      expect(early).toBeGreaterThan(10);
      expect(server - began).toBeLessThan(60_000);
    });
  });
});
