import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeServer, NetworkDropped } from './fakeServer';

// One cultivator crossing between the website and the Steam edition (docs/CROSSPLAY-DESIGN.md), against
// a pretend account server with the real one's rules (fakeServer.ts). The website side is the real
// code: cloudSaves.ts, syncRules.ts, receipts.ts and the engine. The Steam side is the TypeScript
// statement of what the C# client does (steamWrite.ts, steamPlace.ts); the C# client is held to the same
// bytes by the shared vectors (shared/vectors, unity/Core.Tests).
//
// Isolated: no network, no real account, no save of anyone's but the ones made here.

const server = new FakeServer();
vi.mock('../platform/supabase', () => ({ cloudConfigured: true, get supabase() { return server.client(); } }));

type Mods = {
  cloud: typeof import('../platform/cloudSaves');
  sync: typeof import('../platform/syncRules');
  receipts: typeof import('../platform/receipts');
  save: typeof import('../engine/save');
  game: typeof import('../engine/game');
  sim: typeof import('../engine/balance/sim');
  state: typeof import('../engine/state');
  handoff: typeof import('./handoff');
  place: typeof import('./steamPlace');
  write: typeof import('./steamWrite');
  choice: typeof import('./accountChoice');
  commissions: typeof import('../data/commissions');
};
let m: Mods;

beforeAll(async () => {
  m = {
    cloud: await import('../platform/cloudSaves'),
    sync: await import('../platform/syncRules'),
    receipts: await import('../platform/receipts'),
    save: await import('../engine/save'),
    game: await import('../engine/game'),
    sim: await import('../engine/balance/sim'),
    state: await import('../engine/state'),
    handoff: await import('./handoff'),
    place: await import('./steamPlace'),
    write: await import('./steamWrite'),
    choice: await import('./accountChoice'),
    commissions: await import('../data/commissions'),
  };
}, 120_000);

beforeEach(() => {
  server.rows.clear();
  server.receipts = [];
  server.dropNextReply = false;
});

const USER = 'test-user-a';
type Raw = Record<string, unknown>;

/** A lived-in cultivator: a realm, two arts, a beast at its side, an activity. Made here, never a real save. */
function cultivator(seed = 7) {
  const g = m.sim.newSimGame(seed);
  const s = g.state;
  s.player.name = 'Test Cultivator';
  s.player.realm = 3;
  s.player.stage = 2;
  s.player.loadout = ['cloudPiercingThrust', null, null, null];
  s.beasts.owned.push({ uid: 1, species: 'cloudFox', xp: 0, bound: true } as never);
  s.beasts.nextUid = 2;
  s.beasts.companions = [1, null, null, null];
  s.action = { type: 'meditate' };
  s.lastUpdate = Date.parse('2026-12-04T09:00:00Z');
  return g;
}

/** What the Steam client does to leave the cultivator somewhere: rewrite its own record over the stamp it read. */
async function steamLeaves(slot: number, place: import('./steamPlace').SteamPlace) {
  const row = server.row(slot)!;
  const read = { data: JSON.parse(JSON.stringify(server.client() && row.data)) as Raw, stamp: row.updated_at };
  const out = m.write.steamPatch(read.data, place, m.state.SAVE_VERSION);
  if (!out.ok) return out;
  const { data } = (await server.client().from('saves').update({ data: out.data }).eq('user_id', USER).eq('slot', slot).eq('updated_at', read.stamp).select('updated_at')) as unknown as {
    data: { updated_at: string }[];
  };
  return { ok: data.length === 1, stamp: data[0]?.updated_at };
}

const placeIn = (regionId: string, life: number, spot = 'teahouse:door'): import('./steamPlace').SteamPlace => ({
  regionId,
  spot,
  x: 12.5,
  z: -4,
  life,
  realmReq: 0,
  at: Date.parse('2026-12-04T11:00:00Z'),
});

describe('one cultivator across the website and Steam', () => {
  it('case 1: web to Steam, realm, arts, look, companion and activity agree', async () => {
    const g = cultivator();
    const pushed = await m.cloud.pushCloudSave(USER, g.state, 0, null);
    expect(pushed.ok).toBe(true);
    // The Steam client reads the row as the server keeps it: keys reordered, csum alongside.
    const raw = server.row(0)!.data;
    const web = m.handoff.handoffOf(g.state);
    const steam = m.handoff.handoffOf(raw);
    expect(m.handoff.handoffKey(steam)).toBe(m.handoff.handoffKey(web));
    expect(steam).toMatchObject({ realm: 3, stage: 2, arts: ['cloudPiercingThrust', null, null, null], companions: ['cloudFox', null, null, null], activity: { type: 'meditate', detail: null } });
    // And the website reads its own row back as not edited, after the round trip through JSONB.
    const back = await m.cloud.fetchCloudSave(USER, 0);
    expect(back!.state.edited ?? false).toBe(false);
  });

  it('case 1b: a Steam write keeps the save the website wrote, value for value, and still reads as not edited', async () => {
    const g = cultivator();
    (g.state as unknown as Raw).aFieldFromTheFuture = { kept: [1, 2.5, 'x'] };
    await m.cloud.pushCloudSave(USER, g.state, 0, null);
    const before = JSON.parse(JSON.stringify(server.row(0)!.data)) as Raw;
    const left = await steamLeaves(0, placeIn('azureFoothills', 0));
    expect(left.ok).toBe(true);
    const after = server.row(0)!.data;
    for (const k of Object.keys(before)) if (k !== 'csum' && k !== 'steam') expect(after[k]).toEqual(before[k]);
    const back = await m.cloud.fetchCloudSave(USER, 0);
    expect(back!.state.edited ?? false).toBe(false);
    expect((back!.state as unknown as Raw).aFieldFromTheFuture).toEqual({ kept: [1, 2.5, 'x'] });
    expect(m.place.steamPlaceOf(back!.state)?.spot).toBe('teahouse:door');
    // The check has teeth: the same row changed without signing it again reads as edited.
    (server.row(0)!.data as Raw).spiritStones = 999_999_999;
    expect((await m.cloud.fetchCloudSave(USER, 0))!.state.edited).toBe(true);
  });

  it('case 2: a Steam reward survives a dropped reply, and the retry grants it once', async () => {
    const g = cultivator();
    await m.cloud.pushCloudSave(USER, g.state, 0, null);
    // The Steam client claims; the server makes the receipt; the reply is lost.
    server.dropNextReply = true;
    await expect(server.client().rpc('claim_commission', { which: 'waystationTea', for_slot: 0 })).rejects.toBeInstanceOf(NetworkDropped);
    // The retry answers with the same receipt, not a second one.
    const retry = (await server.client().rpc('claim_commission', { which: 'waystationTea', for_slot: 0 })).data as { id: number };
    const again = (await server.client().rpc('claim_commission', { which: 'waystationTea', for_slot: 0 })).data as { id: number };
    expect(retry.id).toBe(again.id);
    expect(server.receipts).toHaveLength(1);
    // The website opens the cultivator: the engine pays it once, and only then is it settled.
    const before = g.state.spiritStones;
    g.saveNow = () => true;
    await m.receipts.collectWaiting(g, 0);
    const paid = m.commissions.COMMISSIONS.waystationTea.stones(g.state.player.realm);
    expect(g.state.spiritStones - before).toBe(paid);
    expect(server.receipts[0].settled_at).not.toBeNull();
    // The same receipt handed back again (a settle that never arrived) pays nothing more.
    server.receipts[0].settled_at = null;
    await m.receipts.collectWaiting(g, 0);
    expect(g.state.spiritStones - before).toBe(paid);
  });

  it('case 2b: a receipt this version cannot pay is not settled, so a newer version still pays it', async () => {
    const g = cultivator();
    g.saveNow = () => true;
    server.receipts.push({ id: 90, user_id: USER, slot: 0, kind: 'commission', commission: 'aFutureErrand', week: server.week, created_at: 'x', settled_at: null });
    await m.receipts.collectWaiting(g, 0);
    expect(server.receipts[0].settled_at).toBeNull();
    expect(g.state.online.receipts).not.toContain(90);
  });

  it('case 2c: an errand the game does not have, or a cultivator the account does not have, gets no receipt', async () => {
    const g = cultivator();
    await m.cloud.pushCloudSave(USER, g.state, 0, null);
    const made = await server.client().rpc('claim_commission', { which: 'freeStones', for_slot: 0 });
    expect(made.error?.message).toBe('no such errand');
    const empty = await server.client().rpc('claim_commission', { which: 'waystationTea', for_slot: 4 });
    expect(empty.error?.message).toBe('no such cultivator');
    expect(server.receipts).toHaveLength(0);
  });

  it('case 3: a browser tab left open cannot write over newer progress, and says so', async () => {
    const g = cultivator();
    const first = await m.cloud.pushCloudSave(USER, g.state, 0, null);
    if (!first.ok) throw new Error('first write');
    // Steam plays and writes.
    expect((await steamLeaves(0, placeIn('azureFoothills', 0))).ok).toBe(true);
    // The old tab, still holding the first version, tries to save.
    g.state.playSec += 120;
    const stale = await m.cloud.pushCloudSave(USER, g.state, 0, first.stamp);
    expect(stale.ok).toBe(false);
    // Opening again: untouched, it takes the account's copy; played meanwhile, the player is asked.
    const cloud = await m.cloud.fetchCloudSave(USER, 0);
    const cl = { playSec: cloud!.state.playSec, updatedAt: cloud!.meta.updatedAt, stamp: cloud!.stamp };
    expect(m.sync.resolveOpening(g.state, { stamp: first.stamp, touched: false }, cl)).toBe('cloud');
    expect(m.sync.resolveOpening(g.state, { stamp: first.stamp, touched: true }, cl)).toBe('ask');
  });

  it('case 4: a newer website save is never written by an older Steam build', async () => {
    const g = cultivator();
    await m.cloud.pushCloudSave(USER, g.state, 0, null);
    const row = server.row(0)!;
    row.data = { ...row.data, version: m.state.SAVE_VERSION + 1, aNewerField: true };
    const out = m.write.steamPatch(row.data, placeIn('azureFoothills', 0), m.state.SAVE_VERSION);
    expect(out).toEqual({ ok: false, reason: 'update-required' });
    // The website of that older version also refuses to open it rather than guess.
    await expect(m.cloud.fetchCloudSave(USER, 0)).rejects.toThrow(/newer version/);
  });

  it('case 5: two cultivators keep their own progress, place and rewards', async () => {
    const a = cultivator(7);
    const b = cultivator(8);
    b.state.player.name = 'Second Test Cultivator';
    b.state.createdAt += 1;
    await m.cloud.pushCloudSave(USER, a.state, 0, null);
    await m.cloud.pushCloudSave(USER, b.state, 1, null);
    await steamLeaves(1, placeIn('azureFoothills', 0, 'waystation:yard'));
    await server.client().rpc('claim_commission', { which: 'waystationTea', for_slot: 1 });
    const zero = await m.cloud.fetchCloudSave(USER, 0);
    const one = await m.cloud.fetchCloudSave(USER, 1);
    expect(m.place.steamPlaceOf(zero!.state)).toBeNull();
    expect(m.place.steamPlaceOf(one!.state)?.spot).toBe('waystation:yard');
    expect((await server.client().rpc('open_receipts', { for_slot: 0 })).data).toEqual([]);
    expect((await server.client().rpc('open_receipts', { for_slot: 1 })).data).toHaveLength(1);
    expect(zero!.state.player.name).toBe('Test Cultivator');
    expect(one!.state.player.name).toBe('Second Test Cultivator');
  });

  it('case 6: Steam returns to the last valid place, or somewhere fitting after the web moved on', () => {
    const g = cultivator();
    const s = g.state as unknown as Raw;
    s.steam = { place: placeIn('azureFoothills', 0) };
    expect(m.place.returnSpot(s)).toMatchObject({ reason: 'kept', spot: 'teahouse:door' });
    // Map travel on the website meanwhile.
    g.state.map.regionId = 'willowmere';
    expect(m.place.returnSpot(s)).toMatchObject({ reason: 'moved', regionId: 'willowmere', spot: 'arrival' });
    g.state.map.regionId = 'azureFoothills';
    // Left in the World Below, then the realm fell away (a new life keeps no realm).
    s.steam = { place: { ...placeIn('ghostGateHollow', 0, 'below:landing'), realmReq: 6 } };
    g.state.map.regionId = 'ghostGateHollow';
    expect(m.place.returnSpot(s)).toMatchObject({ reason: 'sealed', spot: 'arrival' });
    // Reincarnated on the website: a new life begins where it was born.
    s.steam = { place: placeIn('azureFoothills', 0) };
    g.state.legacy.lives = 1;
    expect(m.place.returnSpot(s)).toMatchObject({ reason: 'reborn', spot: 'arrival' });
  });

  it('case 6b: a rebirth on the website leaves no stale Steam place behind', async () => {
    const legacy = await import('../engine/systems/legacy');
    const g = cultivator();
    (g.state as unknown as Raw).steam = { place: placeIn('ghostGateHollow', 0, 'below:landing') };
    g.state.legacy.ending = { cause: 'test', at: g.state.lastUpdate } as never;
    const next = legacy.rebirthState(g.state);
    if (!next) throw new Error('no rebirth');
    expect(m.place.steamPlaceOf(next)).toBeNull();
    expect(m.place.returnSpot(next).spot).toBe('arrival');
  });

  // 33 hours caught up on a late-game save, twice: slow by nature, like the engine's other long runs.
  it('case 7: both editions advanced offline: one write lands, the other is refused, kept and explained', async () => {
    const g = cultivator();
    const base = await m.cloud.pushCloudSave(USER, g.state, 0, null);
    if (!base.ok) throw new Error('base');
    const saved = m.save.serialize(g.state);
    // Two copies of the same version, each away for a different time, each caught up by the one engine.
    const web = new m.game.Game(m.save.deserialize(saved), 'test-web');
    const pc = new m.game.Game(m.save.deserialize(saved), 'test-pc');
    web.save = pc.save = () => {};
    const t0 = web.state.lastUpdate;
    const offWeb0 = web.state.time.offlineSec;
    web.catchUp(t0 + 3 * 3600 * 1000);
    pc.catchUp(t0 + 30 * 3600 * 1000);
    // Each records what it awarded in the save, so the other edition reads it rather than recomputing it.
    expect(web.state.time.offlineSec - offWeb0).toBe(3 * 3600);
    expect(pc.state.time.offlineSec - offWeb0).toBe(m.game.MAX_OFFLINE_SEC);
    // The PC reconnects first and its write lands; the website's, over the same base, is refused.
    expect((await m.cloud.pushCloudSave(USER, pc.state, 0, base.stamp)).ok).toBe(true);
    expect((await m.cloud.pushCloudSave(USER, web.state, 0, base.stamp)).ok).toBe(false);
    const cloud = await m.cloud.fetchCloudSave(USER, 0);
    const cl = { playSec: cloud!.state.playSec, updatedAt: cloud!.meta.updatedAt, stamp: cloud!.stamp };
    expect(m.sync.resolveOpening(web.state, { stamp: base.stamp, touched: true }, cl)).toBe('ask');
    // The copy not chosen stays recoverable: its export string reads back as the same cultivator.
    const kept = m.save.exportString(web.state);
    expect(m.handoff.handoffOf(m.save.importString(kept)).identity).toBe(m.handoff.handoffOf(web.state).identity);
    expect(cloud!.state.time.offlineSec - offWeb0).toBe(m.game.MAX_OFFLINE_SEC);
  }, 30_000);

  it('linking: a PC-only and an account cultivator are both kept until the player chooses', () => {
    const acct = [{ identity: 100, slot: 0 }];
    expect(m.choice.linkStep({ identity: 100 }, acct, 6)).toEqual({ kind: 'same', slot: 0 });
    expect(m.choice.linkStep({ identity: 200 }, acct, 6)).toEqual({ kind: 'newSlot', slot: 1 });
    expect(m.choice.linkStep({ identity: 200 }, [0, 1, 2, 3, 4, 5].map((slot) => ({ identity: slot, slot })), 6)).toEqual({ kind: 'full' });
    const cards = m.choice.accountCards(
      [{ identity: 200, name: 'PC One', realm: 2, stage: 1, realmName: 'x', lastPlayed: 5 }, { identity: 100, name: 'Both', realm: 3, stage: 0, realmName: 'y', lastPlayed: 9 }],
      [{ identity: 100, name: 'Both', realm: 3, stage: 0, realmName: 'y', slot: 0, lastPlayed: 7 }],
    );
    expect(cards.map((c) => [c.name, c.where, c.slot])).toEqual([
      ['Both', 'both', 0],
      ['PC One', 'pc', null],
    ]);
  });
});
