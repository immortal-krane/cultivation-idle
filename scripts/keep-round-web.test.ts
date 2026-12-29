import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { FakeServer } from '../src/crossplay/fakeServer';
import { steamFoundOf, steamPlaceOf } from '../src/crossplay/steamPlace';
import type { GameState } from '../src/engine/state';

// The website's half of unity/tools/keep-round.mjs: the save the packaged Unity game wrote after one find, one hunt
// and one journey is opened by the website's own code, asked for the same rewards again, played for two minutes and
// written back for the game to open. Then the same cultivator is taken into the next life.
//
//   KEEP_ROUND=<the account folder> npx vitest run scripts/keep-round-web.test.ts --mode keepround
//
// Runs only in that mode, and only on a folder with the mark `throwaway` in it.

const dir = process.env.KEEP_ROUND ?? '';
const on = import.meta.env.MODE === 'keepround';
const server = new FakeServer();
vi.mock('../src/platform/supabase', () => ({ cloudConfigured: true, get supabase() { return server.client(); } }));

type Raw = Record<string, unknown>;
interface Told { find: string; land: string; counts: string; secretsFound: number; huntKills: number; kills: number; hour: number; travel: number }
const GRASS = 'spirit_grass';
const at = (name: string) => join(dir, name);
const read = <T,>(name: string) => JSON.parse(readFileSync(at(name), 'utf8')) as T;
const travelFrom = (s: GameState, hour: number) => s.ledger.filter((h) => h.hour >= hour).reduce((n, h) => n + (h.spent.Travel ?? 0), 0);
/** Everything they own and have done, but for what runs on by itself. */
const owned = (s: GameState) => JSON.stringify([s.bank, s.spiritStones, s.stats.secretsFound, s.stats.huntKills, s.stats.kills, s.walk]);

async function fetchRow(file: string, slot: number) {
  const { SAVE_VERSION } = await import('../src/engine/state');
  const cloud = await import('../src/platform/cloudSaves');
  const row = read<{ stamp: string; data: Raw }>(file);
  server.rows.set(`${server.user}:${slot}`, { user_id: server.user, slot, data: row.data, save_version: SAVE_VERSION, character_name: null, realm: 0, stage: 0, play_sec: 0, updated_at: row.stamp });
  return { cloud, raw: row.data, got: (await cloud.fetchCloudSave(server.user, slot))! };
}

describe.skipIf(!on)('one find, one hunt and one journey made in Unity, on the website', () => {
  it('has a throwaway save to look at', () => {
    expect(dir, 'KEEP_ROUND names no folder').not.toBe('');
    expect(existsSync(at('throwaway')), 'the folder has no mark: it may be a real cultivator').toBe(true);
    expect(existsSync(at('slot0.json')) && existsSync(at('once-told.json')), 'the game has not run -once there').toBe(true);
  });

  it('counts each of them once, pays none again, plays on and hands it back', async () => {
    const { Game } = await import('../src/engine/game');
    const told = read<Told>('once-told.json');
    const { cloud, raw, got } = await fetchRow('slot0.json', 0);
    const s = got.state;
    expect(s.edited ?? false, 'taken for a save changed by hand').toBe(false);
    expect({ find: s.walk.secrets.filter((x) => x === told.find).length, secretsFound: s.stats.secretsFound ?? 0, huntKills: s.stats.huntKills ?? 0, kills: s.stats.kills ?? 0 })
      .toEqual({ find: 1, secretsFound: told.secretsFound, huntKills: told.huntKills, kills: told.kills });
    expect(s.map.regionId, 'counted where the journey ended').toBe(told.counts);
    expect(s.map.travellingTo ?? null).toBeNull();
    expect(steamPlaceOf(s)?.regionId).toBe(told.land);
    expect(s.bank, 'the bag as Unity wrote it').toEqual((raw as unknown as GameState).bank);

    const g = Game.fromState(s, 'keep-round', Date.now());
    g.save = () => {};
    g.saveNow = () => true;
    expect(travelFrom(g.state, told.hour), 'the journey is not paid again on opening').toBeCloseTo(told.travel, 0);
    // The same find asked for again, from where they are and from the land it lies in.
    const had = owned(g.state);
    expect(g.claimSecret(told.find)).toBe(false);
    const here = g.state.map.regionId;
    g.state.map.regionId = 'azureFoothills';
    expect(g.claimSecret(told.find), 'found in Unity, it is not there to find on the website').toBe(false);
    g.state.map.regionId = here;
    expect(owned(g.state)).toBe(had);

    // Two minutes at a herb bed there. The clock is moved, not waited for, and never past the present.
    const before = g.state.bank[GRASS] ?? 0;
    g.startSkill('gather_spirit_grass');
    expect(g.state.action, 'the website gathers').toMatchObject({ type: 'skill', actionId: 'gather_spirit_grass' });
    const real = Date.now();
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      g.state.lastUpdate = real - 120_000;
      for (let t = real - 120_000; t <= real; t += 250) {
        vi.setSystemTime(t);
        g.update(t);
      }
    } finally {
      vi.useRealTimers();
    }
    const after = g.state.bank[GRASS] ?? 0;
    expect(after).toBeGreaterThan(before);
    expect(g.state.stats.secretsFound ?? 0).toBe(told.secretsFound);
    expect(g.state.stats.huntKills ?? 0).toBe(told.huntKills);
    expect(travelFrom(g.state, told.hour)).toBeCloseTo(told.travel, 0);

    // Laid down again, so that nothing is fought or gathered before Unity counts.
    g.stopAction();
    g.state.lastUpdate = Date.now();
    expect((await cloud.pushCloudSave(server.user, g.state, 0, got.stamp)).ok).toBe(true);
    const row = server.row(0)!;
    expect(steamPlaceOf(row.data as Raw), 'the place they left in Unity is kept').toEqual(steamPlaceOf(raw));
    expect(steamFoundOf(row.data as Raw)).toEqual(steamFoundOf(raw));
    writeFileSync(at('slot0.json'), JSON.stringify({ stamp: row.updated_at, slot: 0, data: row.data }));
    writeFileSync(at('web-told.json'), JSON.stringify({ gathered: GRASS, before, had: after }));
  }, 120_000);

  it('and the next life, begun on the website', async () => {
    const { Game } = await import('../src/engine/game');
    const { cloud, raw, got } = await fetchRow('slot0.json', 1);
    const g = Game.fromState(got.state, 'keep-round', Date.now());
    g.save = () => {};
    g.saveNow = () => true;
    const old = g.state.player;
    const lives = g.state.legacy.lives;
    g.endLife();
    g.reincarnate();
    expect(g.state.legacy.lives).toBe(lives + 1);
    const { STARTER_MANUALS } = await import('../src/data/manuals');
    g.createCharacter({ name: old.name, gender: old.gender, root: old.root, physique: null, luck: 10, manual: STARTER_MANUALS[0], path: 'jian', race: 'human' });
    expect(g.state.created).toBe(true);
    expect(g.state.walk.secrets, 'a new life has found nothing yet').toEqual([]);
    expect(g.state.wilds.terrors.azureFoothills?.slain ?? false).toBe(false);
    expect((await cloud.pushCloudSave(server.user, g.state, 1, got.stamp)).ok).toBe(true);
    const row = server.row(1)!;
    writeFileSync(at('next-life.json'), JSON.stringify({ stamp: row.updated_at, slot: 0, data: row.data }));
    writeFileSync(at('life-told.json'), JSON.stringify({ lives: lives + 1, kept: steamPlaceOf(row.data as Raw) !== null }));
  }, 120_000);
});
