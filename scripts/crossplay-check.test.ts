import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { FakeServer } from '../src/crossplay/fakeServer';

// The return trip, from what the Unity build really wrote. The packaged prototype's autotest
// (unity/README.md) plays the route against a test account folder: it reads the late-game fixture,
// walks Cloudrest, the restaurant and the teahouse, takes the Steam-only road to the waystation, claims
// the keeper's errand through a dropped reply, and leaves the cultivator at Red Dust's gate. This check
// loads that folder into the pretend account server (the real one's rules, src/crossplay/fakeServer.ts)
// and opens the cultivator with the website's own code: cloudSaves.ts reads the row, receipts.ts and the
// engine pay what waits.
//
//   UNITY_ACCOUNT=unity/out/full/account npm run crossplay
//
// Runs only with `--mode crossplay` and only when there is Unity output to read.

const dir = process.env.UNITY_ACCOUNT ?? 'unity/out/full/account';
const ready = existsSync(join(dir, 'slot0.json'));
const server = new FakeServer();
vi.mock('../src/platform/supabase', () => ({ cloudConfigured: true, get supabase() { return server.client(); } }));

type Raw = Record<string, unknown>;
let m: {
  cloud: typeof import('../src/platform/cloudSaves');
  receipts: typeof import('../src/platform/receipts');
  game: typeof import('../src/engine/game');
  handoff: typeof import('../src/crossplay/handoff');
  place: typeof import('../src/crossplay/steamPlace');
  commissions: typeof import('../src/data/commissions');
  inventory: typeof import('../src/engine/systems/inventory');
};

describe.skipIf(import.meta.env.MODE !== 'crossplay' || !ready)('the Unity build hands the cultivator back to the website', () => {
  beforeAll(async () => {
    m = {
      cloud: await import('../src/platform/cloudSaves'),
      receipts: await import('../src/platform/receipts'),
      game: await import('../src/engine/game'),
      handoff: await import('../src/crossplay/handoff'),
      place: await import('../src/crossplay/steamPlace'),
      commissions: await import('../src/data/commissions'),
      inventory: await import('../src/engine/systems/inventory'),
    };
    const row = JSON.parse(readFileSync(join(dir, 'slot0.json'), 'utf8')) as { stamp: string; slot: number; data: Raw };
    const d = row.data as { player?: { name?: string; realm?: number; stage?: number }; saveVersion?: number };
    server.rows.set(`${server.user}:0`, {
      user_id: server.user,
      slot: 0,
      data: row.data,
      save_version: d.saveVersion ?? 0,
      character_name: d.player?.name ?? null,
      realm: d.player?.realm ?? 0,
      stage: d.player?.stage ?? 0,
      play_sec: 0,
      updated_at: row.stamp,
    });
    const receiptsFile = join(dir, 'receipts.json');
    const rs = existsSync(receiptsFile) ? (JSON.parse(readFileSync(receiptsFile, 'utf8')) as { id: number; slot: number; commission: string; week: string; at: string; settled: boolean }[]) : [];
    server.receipts = rs.map((r) => ({ id: r.id, user_id: server.user, slot: r.slot, kind: 'commission', commission: r.commission, week: r.week, created_at: r.at, settled_at: r.settled ? r.at : null }));
  }, 120_000);

  it('the save Unity wrote opens on the website as not edited, with every value the fixture had', async () => {
    const fixture = JSON.parse(readFileSync('shared/fixtures/late-game-two-lives.json', 'utf8')) as { data: Raw };
    const written = server.row(0)!.data;
    for (const k of Object.keys(fixture.data)) if (k !== 'csum' && k !== 'steam') expect(written[k], k).toEqual(fixture.data[k]);
    const back = await m.cloud.fetchCloudSave(server.user, 0);
    expect(back).not.toBeNull();
    expect(back!.state.edited ?? false).toBe(false);
    // Same cultivator: realm, arts, look, companion, activity.
    expect(m.handoff.handoffKey(m.handoff.handoffOf(back!.state))).toBe(m.handoff.handoffKey(m.handoff.handoffOf(fixture.data)));
  });

  it('the place Unity left is kept, and the website would send them back there', async () => {
    const back = await m.cloud.fetchCloudSave(server.user, 0);
    const place = m.place.steamPlaceOf(back!.state);
    expect(place).not.toBeNull();
    // The autotest ends at the waystation, a place only the Steam edition has.
    expect(place!.spot).toBe('waystation:yard');
    expect(m.place.returnSpot(back!.state)).toMatchObject({ spot: 'waystation:yard', reason: 'kept' });
    // The places found for fast travel came with it, in the save.
    expect(m.place.steamFoundOf(back!.state)).toEqual(expect.arrayContaining(['road:redDustWaystone', 'waystation:yard', 'road:redDustGate']));
  });

  it('the errand Unity claimed through a dropped reply is one receipt, and the engine pays it once', async () => {
    const forSlot = server.receipts.filter((r) => r.slot === 0 && r.commission === 'waystationTea');
    expect(forSlot).toHaveLength(1);
    const back = await m.cloud.fetchCloudSave(server.user, 0);
    const g = new m.game.Game(back!.state, 'crossplay-check');
    g.save = () => {};
    g.saveNow = () => true;
    const before = g.state.spiritStones;
    const items = (id: string) => m.inventory.itemCount(g.state, id);
    const lotus = items('dew_lotus');
    // Open receipts are only those of this week, as the server's week is; Unity used its own clock.
    server.week = forSlot[0].week;
    await m.receipts.collectWaiting(g, 0);
    const paid = m.commissions.COMMISSIONS.waystationTea.stones(g.state.player.realm);
    // Compared as the engine adds: at 4.35e27 a reward this size is below what a double can hold, so a
    // difference would read 0 even when it was paid.
    expect(g.state.spiritStones).toBe(before + paid);
    expect(items('dew_lotus') - lotus).toBe(2);
    expect(server.receipts.find((r) => r.id === forSlot[0].id)!.settled_at).not.toBeNull();
    const lotusAfter = items('dew_lotus');
    await m.receipts.collectWaiting(g, 0);
    expect(items('dew_lotus')).toBe(lotusAfter);
    expect(g.state.spiritStones).toBe(before + paid);
  });
});
