// Shared content and test vectors for the Steam edition (docs/CROSSPLAY-DESIGN.md). Written from the
// game's own data and engine, never by hand, into shared/: the Unity client (unity/) and its C# tests
// (unity/Core.Tests) read them. Skipped in the normal test run, like the balance report:
//
//   npm run shared            (vitest run scripts/export-shared.test.ts --mode shared)
//
// The town layout is read from the walk code in WALK_SRC (default: this checkout's src/world3d). The
// newest walk work is in another worktree until it is merged; point WALK_SRC at its src/world3d.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, it, vi } from 'vitest';
import { REGIONS, TECHNIQUE_LIST } from '../src/data/combat';
import { SKILL_ACTIONS } from '../src/data/skills';
import { BEAST_BY_ID } from '../src/data/beasts';
import { ITEM_LIST } from '../src/data/items';
import { ALL_MAP_REGIONS } from '../src/data/map';
import { REALMS } from '../src/data/realms';
import { SETTLEMENTS } from '../src/data/settlements';
import { COMMISSIONS } from '../src/data/commissions';
import { cloudSum, serialize, deserialize } from '../src/engine/save';
import { createInitialState, earnStones, SAVE_VERSION, type GameState } from '../src/engine/state';
import { Game, MAX_OFFLINE_SEC } from '../src/engine/game';
import { newSimGame } from '../src/engine/balance/sim';
import { rebirthState } from '../src/engine/systems/legacy';
import { handoffKey, handoffOf } from '../src/crossplay/handoff';
import { returnSpot, type SteamPlace } from '../src/crossplay/steamPlace';
import { steamPatch } from '../src/crossplay/steamWrite';
import { resolveOpening } from '../src/platform/syncRules';
import { linkStep } from '../src/crossplay/accountChoice';
import { FakeServer } from '../src/crossplay/fakeServer';

const RUN = import.meta.env.MODE === 'shared';
const OUT = resolve(__dirname, '../shared');
const WALK = resolve(process.env.WALK_SRC ?? resolve(__dirname, '../src/world3d'));
const MODELS = resolve(WALK, '../assets/models');

function write(rel: string, value: unknown) {
  const file = join(OUT, rel);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 1)}\n`);
}

/** A lived-in test cultivator, made here from a fixed seed. Not anyone's save. */
function testCultivator(seed = 11): Game {
  const g = newSimGame(seed);
  const s = g.state;
  s.player.name = 'Test Cultivator';
  s.player.realm = 4;
  s.player.stage = 3;
  s.player.loadout = ['cloudPiercingThrust', null, null, null];
  s.beasts.owned.push({ uid: 1, species: 'cloudFox', xp: 0, bound: true } as never);
  s.beasts.nextUid = 2;
  s.beasts.companions = [1, null, null, null];
  s.action = { type: 'meditate' };
  return g;
}

describe.skipIf(!RUN)('shared content and vectors', () => {
  it('writes shared/', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.parse('2026-12-04T10:00:00Z'));

    // ---- Content: the stable ids both editions use. Names travel with them; ids never change.
    write('content/ids.json', {
      saveVersion: SAVE_VERSION,
      maxOfflineSec: MAX_OFFLINE_SEC,
      realms: REALMS.map((r) => ({ index: r.index, id: r.id, name: r.name })),
      arts: TECHNIQUE_LIST.map((t) => ({ id: t.id, name: t.name })),
      beasts: Object.values(BEAST_BY_ID).map((b) => ({ id: b.id, name: b.name })),
      items: ITEM_LIST.filter((i) => !i.baseId).map((i) => ({ id: i.id, name: i.name, category: i.category })),
      regions: ALL_MAP_REGIONS.map((r) => ({ id: r.id, name: REGIONS.find((x) => x.id === r.id)?.name ?? r.id, realmReq: r.realmReq, travelDays: r.travelDays, neighbours: r.neighbours })),
      skillActions: Object.values(SKILL_ACTIONS).map((a) => ({ id: a.id, name: a.name, skill: a.skill })),
      settlements: SETTLEMENTS.map((t) => ({ id: t.id, name: t.name, regionId: t.regionId, tier: t.tier, venues: t.venues })),
      commissions: Object.values(COMMISSIONS).map((c) => ({ id: c.id, name: c.name, at: c.at, item: c.item })),
    });

    // ---- Vectors: numbers as JSON text, exactly as JSON.stringify writes them.
    const numbers = [0, -0, 1, -1, 0.1, 0.1 + 0.2, 1 / 3, 2 / 3, 123.456, 1e-7, 1.5e-7, 0.000001, 1e20, 1e21, 1.2345678901234567e21,
      9007199254740991, 9007199254740993, 2 ** 64, 123456789012345680000, 4.35e27, 7.77e33, 1.7976931348623157e308, 5e-324, 2.2250738585072014e-308,
      1234.5, 99.99, 1e15, 1e16, 123456789.123, 0.5, 25.000000000000004, 3.14159265358979, 6.02214076e23];
    write('vectors/numbers.json', numbers.map((n) => ({ bits: Buffer.from(new Float64Array([n]).buffer).toString('hex'), json: JSON.stringify(n) })));

    // ---- Vectors: the cloud checksum, over values with sorted keys (save.ts cloudSum).
    const g = testCultivator();
    const fixture = JSON.parse(serialize(g.state)) as Record<string, unknown>;
    delete fixture.sum;
    const sums = [
      { name: 'empty object', value: {} },
      { name: 'strings', value: { b: 'Cloudrest Town', a: 'tea "and" \\ rice', c: 'line\nbreak\ttab\u0001\u001f', d: '云歇镇 🍵', e: '\ud83c' } },
      { name: 'numbers', value: { big: 1.2345678901234567e21, small: 1e-7, neg: -0, n: [0.1 + 0.2, 9007199254740993, 4.35e27] } },
      { name: 'nesting', value: { z: [{ b: 1, a: [null, true, false] }], a: { y: {}, x: [] } } },
      { name: 'test cultivator', value: fixture },
    ];
    write('vectors/cloudsum.json', sums.map((v) => ({ name: v.name, json: JSON.stringify(v.value), sum: cloudSum(v.value) })));

    // ---- Vectors: the hand-off reading, from the save as the server returns it (keys reordered).
    const server = new FakeServer();
    const reordered = (v: unknown): unknown =>
      Array.isArray(v) ? v.map(reordered) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().reverse().map((k) => [k, reordered((v as Record<string, unknown>)[k])])) : v;
    void server;
    const handoffs = [testCultivator(11), testCultivator(12)].map((c, i) => {
      if (i === 1) {
        c.state.player.loadout = [null, 'cloudPiercingThrust', null, null];
        c.state.action = null;
        c.state.player.gender = 'female';
      }
      const row = reordered({ ...JSON.parse(serialize(c.state)), csum: cloudSum(c.state) });
      return { save: JSON.stringify(row), key: handoffKey(handoffOf(row as GameState)), handoff: handoffOf(row as GameState) };
    });
    write('vectors/handoff.json', handoffs);

    // ---- Vectors: what the Steam client may write (steamWrite.ts), byte for byte.
    const place: SteamPlace = { regionId: 'azureFoothills', spot: 'teahouse:door', x: 12.5, z: -4.25, life: 0, realmReq: 0, at: 1764842400000 };
    const rowIn = reordered({ ...JSON.parse(serialize(g.state)), csum: cloudSum(g.state), aFieldFromTheFuture: { kept: [1, 2.5, 'x', 1.2345678901234567e21] } }) as Record<string, unknown>;
    delete rowIn.sum;
    const withSteam = { ...rowIn, steam: { settings: { keep: true }, place: { ...place, spot: 'old' } } };
    write('vectors/steamPatch.json', [
      { name: 'first write', knownVersion: SAVE_VERSION, place, row: JSON.stringify(rowIn), out: JSON.stringify(steamPatch(rowIn, place, SAVE_VERSION)) },
      { name: 'over an earlier place', knownVersion: SAVE_VERSION, place, row: JSON.stringify(withSteam), out: JSON.stringify(steamPatch(withSteam, place, SAVE_VERSION)) },
      { name: 'with found places', knownVersion: SAVE_VERSION, place, found: ['arrival', 'road:redDustWaystone', 'waystation:yard'], row: JSON.stringify(withSteam), out: JSON.stringify(steamPatch(withSteam, place, SAVE_VERSION, ['arrival', 'road:redDustWaystone', 'waystation:yard'])) },
      { name: 'newer save', knownVersion: SAVE_VERSION, place, row: JSON.stringify({ ...rowIn, version: SAVE_VERSION + 1 }), out: JSON.stringify(steamPatch({ ...rowIn, version: SAVE_VERSION + 1 }, place, SAVE_VERSION)) },
    ]);

    // ---- Vectors: where the Steam client puts the cultivator back (steamPlace.ts).
    const spot = (mut: (s: GameState & { steam?: unknown }) => void) => {
      const s = JSON.parse(serialize(g.state)) as GameState & { steam?: unknown };
      s.steam = { place };
      mut(s);
      return { save: JSON.stringify({ map: s.map, legacy: { lives: s.legacy.lives }, player: { realm: s.player.realm }, steam: s.steam }), expect: returnSpot(s) };
    };
    write('vectors/returnSpot.json', [
      spot(() => {}),
      spot((s) => (s.map.regionId = 'willowmere')),
      spot((s) => (s.legacy.lives = 2)),
      spot((s) => (s.map.travellingTo = 'redDust')),
      spot((s) => {
        s.map.regionId = 'ghostGateHollow';
        s.steam = { place: { ...place, regionId: 'ghostGateHollow', realmReq: 9 } };
      }),
      spot((s) => delete s.steam),
    ]);

    // ---- Vectors: opening a cultivator that is on the PC and on the account (syncRules.ts).
    const T = Date.parse('2026-12-04T10:00:00Z');
    const S1 = '2026-12-04T10:00:00.000123+00:00';
    const S2 = '2026-12-04T11:00:00.000456+00:00';
    const openings = [
      { local: { playSec: 100, lastUpdate: T }, base: { stamp: S1, touched: true }, cloud: { playSec: 90, updatedAt: T - 1000, stamp: S1 } },
      { local: { playSec: 100, lastUpdate: T }, base: { stamp: '2026-12-04T10:00:00.000123Z', touched: false }, cloud: { playSec: 90, updatedAt: T - 1000, stamp: S1 } },
      { local: { playSec: 100, lastUpdate: T }, base: { stamp: S1, touched: false }, cloud: { playSec: 500, updatedAt: T + 1000, stamp: S2 } },
      { local: { playSec: 100, lastUpdate: T }, base: { stamp: S1, touched: true }, cloud: { playSec: 500, updatedAt: T + 1000, stamp: S2 } },
      { local: { playSec: 100, lastUpdate: T }, base: { stamp: 'unknown', touched: true }, cloud: { playSec: 110, updatedAt: T - 9000, stamp: S2 } },
      { local: { playSec: 1000, lastUpdate: T }, base: null, cloud: { playSec: 100, updatedAt: T - 2000, stamp: S2 } },
      { local: { playSec: 100, lastUpdate: T - 60000 }, base: null, cloud: { playSec: 1000, updatedAt: T, stamp: S2 } },
      { local: { playSec: 1000, lastUpdate: T - 60000 }, base: null, cloud: { playSec: 100, updatedAt: T, stamp: S2 } },
      { local: { playSec: 100, lastUpdate: T }, base: { stamp: 'unknown', touched: false }, cloud: { playSec: 5000, updatedAt: T, stamp: S2 } },
    ] as const;
    write('vectors/opening.json', openings.map((o) => ({ ...o, expect: resolveOpening(o.local, o.base as never, o.cloud) })));

    write('vectors/linkStep.json', [
      { pc: 5, account: [[5, 0]], max: 6 },
      { pc: 7, account: [[5, 0], [6, 2]], max: 6 },
      { pc: 7, account: [0, 1, 2, 3, 4, 5].map((s) => [s + 100, s]), max: 6 },
      { pc: 7, account: [0, 1, 2, 3, 4, 5].map((s) => [s + 100, s]), max: 8 },
    ].map((c) => ({ ...c, expect: linkStep({ identity: c.pc }, c.account.map(([identity, slot]) => ({ identity, slot })), c.max) })));

    // ---- Engine vectors: known inputs and outputs of the one engine, for the engine embedded in the
    // Steam client to reproduce exactly (docs/CROSSPLAY-DESIGN.md, "One engine"). Checked by
    // `npm run crossplay`, not the normal suite: a balance change regenerates them on purpose.
    const engine: Record<string, unknown>[] = [];
    // A breakthrough, from a seeded save standing at the gate of the next realm.
    {
      const b = newSimGame(21);
      b.state.player.stage = REALMS[0].stageNames.length - 1;
      b.state.player.cultivation = 1e12;
      b.state.circulation.phase = 'stabilize';
      b.state.circulation.stability = 100;
      const before = serialize(b.state);
      const outcome = b.attemptBreakthrough([]);
      engine.push({ name: 'breakthrough', save: before, call: 'attemptBreakthrough([])', expect: { ok: !!outcome?.success, outcome: outcome ? Object.keys(outcome) : null, realm: b.state.player.realm, stage: b.state.player.stage, cultivation: b.state.player.cultivation } });
    }
    // An offline activity: three hours of meditation caught up.
    {
      const o = newSimGame(22);
      o.meditate();
      o.state.lastUpdate = Date.parse('2026-12-04T07:00:00Z');
      const before = serialize(o.state);
      o.catchUp(Date.parse('2026-12-04T10:00:00Z'));
      engine.push({ name: 'offline meditation, 3 h', save: before, call: 'catchUp(2026-12-04T10:00:00Z)', expect: { offlineSec: o.state.time.offlineSec, realm: o.state.player.realm, stage: o.state.player.stage, cultivation: o.state.player.cultivation, lastUpdate: o.state.lastUpdate } });
    }
    // A large late-game amount: spirit stones past 2^53, where a careless conversion changes the balance.
    {
      const l = deserialize(serialize(createInitialState(5, Date.parse('2026-12-04T10:00:00Z'))));
      l.spiritStones = 4.35e27;
      earnStones(l, 1.2345678901234567e21, 'Test');
      earnStones(l, 7, 'Test');
      engine.push({ name: 'large currency', start: 4.35e27, add: [1.2345678901234567e21, 7], expect: { spiritStones: l.spiritStones, json: JSON.stringify(l.spiritStones) } });
    }
    // Reincarnation: a life ended, and the next one begun.
    {
      const r = newSimGame(23);
      r.state.player.realm = 6;
      r.state.createdAt = Date.parse('2026-11-01T08:00:00Z');
      r.state.legacy.ending = { cause: 'test', at: r.state.lastUpdate } as never;
      const before = serialize(r.state);
      const next = rebirthState(r.state)!;
      engine.push({ name: 'reincarnation', save: before, call: 'rebirthState', expect: { lives: next.legacy.lives, realm: next.player.realm, createdAt: next.createdAt, imprints: next.legacy.imprints } });
    }
    write('vectors/engine.json', engine);

    // ---- Fixtures: a late-game cultivator in its second life, as the account would hold it. Made here
    // from a fixed seed; never anyone's real save. The Unity prototype loads it as its test account.
    {
      const f = newSimGame(31);
      const st = f.state;
      st.player.name = 'Lan Wuxie (test)';
      st.player.gender = 'male';
      st.player.realm = 9;
      st.player.stage = REALMS[9].stageNames.length - 1; // the top stage: a higher one is clamped on loading
      st.player.loadout = ['cloudPiercingThrust', null, null, null];
      st.legacy.lives = 1;
      st.legacy.imprints = 340;
      st.legacy.totalImprints = 1200;
      st.legacy.highestRealm = 11;
      st.spiritStones = 4.35e27;
      st.beasts.owned.push({ uid: 1, species: 'chaosQiongqi', xp: 0, bound: true } as never, { uid: 2, species: 'cloudFox', xp: 0, bound: true } as never);
      st.beasts.nextUid = 3;
      st.beasts.companions = [1, null, null, null];
      st.action = { type: 'skill', actionId: 'gather_dew_lotus', progressSec: 1.25 };
      st.idleActivity = 'meditate' as never;
      st.map.regionId = 'azureFoothills';
      st.map.visited = ['azureFoothills', 'willowmere', 'redDust', 'blackwindMarsh'];
      st.createdAt = Date.parse('2026-09-12T08:30:00Z');
      st.lastUpdate = Date.parse('2026-12-04T09:00:00Z');
      st.playSec = 1_234_567.5;
      const data = { ...JSON.parse(serialize(st)), csum: '' } as Record<string, unknown>;
      delete data.sum;
      delete data.csum;
      data.csum = cloudSum(data);
      write('fixtures/late-game-two-lives.json', { note: 'Test cultivator for the Steam prototype. Made by scripts/export-shared.test.ts; not a real save.', stamp: '2026-12-04T09:00:00.000123+00:00', slot: 0, data });
    }

    // ---- The town: Cloudrest as the walk lays it out, for the Unity scene to stand the same models on.
    const site = (await import(/* @vite-ignore */ join(WALK, 'site.ts'))) as typeof import('../src/world3d/site');
    const terrain = (await import(/* @vite-ignore */ join(WALK, 'terrain.ts'))) as typeof import('../src/world3d/terrain');
    const models = (await import(/* @vite-ignore */ join(WALK, 'buildingModels.ts'))) as typeof import('../src/world3d/buildingModels');
    const has = new Set(readdirSync(join(MODELS, 'buildings')).map((f) => f.replace(/\.glb$/, '')));
    const town = site.siteFor('azureFoothills');
    const R = 150;
    const STEP = 2;
    const heights: number[] = [];
    for (let z = -R; z <= R; z += STEP) for (let x = -R; x <= R; x += STEP) heights.push(Math.round(terrain.heightAt(town.land, x, z) * 1000) / 1000);
    const pieces = town.pieces.map((p) => ({
      kind: p.kind,
      model: models.buildingModelName(p, (n) => has.has(n)) ?? (p.model && has.has(p.model) ? p.model : null),
      x: p.x, y: p.y, z: p.z, rot: p.rot, w: p.w, d: p.d, venue: p.venue ?? null, label: p.label ?? null, solid: p.solid,
    }));
    const trees = terrain
      .scatter(town.land, Math.round(town.land.trees.count * 1.6), 1, {})
      .filter((t) => !town.pieces.some((p) => p.solid && Math.hypot(p.x - t.x, p.z - t.z) < Math.max(p.w, p.d) / 2 + 3))
      .map((t) => ({ x: t.x, z: t.z, y: terrain.heightAt(town.land, t.x, t.z) }));
    write('layout/cloudrest.json', {
      regionId: town.regionId,
      note: 'Exported from the web walk (scripts/export-shared.test.ts). Do not edit: change the walk and export again.',
      walkSource: WALK,
      eaves: 2,
      spawn: town.spawn,
      route: town.route,
      doors: town.doors,
      places: town.places,
      pieces,
      planted: town.planted,
      trees,
      grove: town.land.trees,
      colours: town.land.colours,
      heightGrid: { min: -R, step: STEP, size: (2 * R) / STEP + 1, heights },
    });
  }, 300_000);
});
