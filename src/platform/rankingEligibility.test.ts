import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '../engine/game';
import { cloudSum, deserialize, exportString, importString, serialize, upgradeRaw, withCloudSum } from '../engine/save';
import { createInitialState, type GameState } from '../engine/state';
import { EDITED_INELIGIBLE, challengeBlocker, rankingIneligible, rankingRow } from '../engine/systems/heavenlyRanking';

// An edited save and the public boards (a player's report, 2026-11-30: a first life with the Imprint
// Tree full and quadrillions of stones, by editing the save). The edited cultivator plays on, saves
// and restores as before; it is never published to the Heavenly Ranking or the sects' board, a
// standing it already had is taken down from both, and a failed withdrawal is tried again. Nothing
// here touches another slot or the account. The server is a stand-in that records what it is asked.

type Call = { table: string; op: 'delete' | 'update' | 'insert'; filters: Record<string, unknown> };
let calls: Call[] = [];
/** Tables whose deletes fail, and how many times more. */
let failing: Record<string, number> = {};
/** Whether the standing being updated is still on the server (an update then finds its row). */
let standingThere = false;

function query(table: string, op: Call['op']) {
  const call: Call = { table, op, filters: {} };
  calls.push(call);
  const failNow = op === 'delete' && (failing[table] ?? 0) > 0;
  if (failNow) failing[table]--;
  const found = op === 'update' && standingThere ? [{ slot: 0 }] : [];
  const result = failNow ? { data: null, error: { code: '08006', message: 'connection failure' } } : { data: op === 'update' ? found : null, error: null };
  const chain: Record<string, unknown> = {
    eq(col: string, v: unknown) {
      call.filters[col] = v;
      return chain;
    },
    select() {
      return chain;
    },
    then(resolve: (r: unknown) => unknown) {
      return Promise.resolve(result).then(resolve);
    },
  };
  return chain;
}

vi.mock('./supabase', () => ({
  supabase: {
    from: (table: string) => ({
      delete: () => query(table, 'delete'),
      update: () => query(table, 'update'),
      insert: () => query(table, 'insert'),
    }),
    rpc: async () => ({ data: null, error: null }),
  },
}));

async function platform() {
  vi.resetModules();
  return import('./heavenlyRanking');
}

const ME = 'me-uuid';

function cultivator(seed = 9): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({ name: 'Lin Yuan', gender: 'male', root: { grade: 'earth', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = 3;
  return g;
}

/** An export string changed by hand: a fortune in stones, with the checksum left as it was. */
function editedExport(state: GameState): string {
  const json = serialize(state).replace(/"spiritStones":\s*[\d.e+]+/, '"spiritStones":4000000000000000');
  return btoa(json);
}

beforeEach(() => {
  calls = [];
  failing = {};
  standingThere = false;
});

describe('an honest save stays eligible', () => {
  it('through an export and import, a backup and repeated saving', () => {
    const g = cultivator();
    g.setRanked(true);
    let state = importString(exportString(g.state));
    for (let i = 0; i < 3; i++) state = deserialize(serialize(state));
    expect(state.edited).toBeUndefined();
    expect(state.online.ranked).toBe(true);
    expect(rankingIneligible(state)).toBeNull();
  });

  it('through the cloud, whose JSONB reorders every key', () => {
    const g = cultivator();
    g.state.player.cultivation = 1234.5678;
    g.state.spiritStones = 1e21; // written as 1e+21 by the game, 1000000000000000000000 by Postgres
    const row = JSON.parse(JSON.stringify(withCloudSum(g.state)));
    const reordered = reorder(row);
    const back = upgradeRaw(reordered, 'cloud');
    expect(back.edited).toBeUndefined();
    // And again from the copy it came back as: switching devices twice.
    expect(upgradeRaw(reorder(JSON.parse(JSON.stringify(withCloudSum(back)))), 'cloud').edited).toBeUndefined();
  });

  it('when the cloud row was written by an older page, without the cloud checksum', () => {
    const g = cultivator();
    expect(upgradeRaw(JSON.parse(JSON.stringify(g.state)), 'cloud').edited).toBeUndefined();
  });

  it('when an export from before checksums existed is imported', () => {
    const old = JSON.parse(serialize(cultivator().state));
    delete old.sum;
    old.version = 20;
    // Not accused (it may still be refused for its age, which is not what is being tested).
    try {
      expect(upgradeRaw(old, 'export').edited).toBeUndefined();
    } catch (e) {
      expect((e as Error).message).not.toMatch(/edited/);
    }
  });
});

describe('a detected edit', () => {
  it('stays marked and off the ranking after reload, export and cloud restore', () => {
    const g = cultivator();
    g.setRanked(true);
    const edited = importString(editedExport(g.state));
    expect(edited.edited).toBe(true);
    expect(edited.online.ranked).toBe(false);
    expect(edited.spiritStones).toBe(4e15);
    const reloaded = deserialize(serialize(edited));
    expect(reloaded.edited).toBe(true);
    const restored = upgradeRaw(reorder(JSON.parse(JSON.stringify(withCloudSum(reloaded)))), 'cloud');
    expect(restored.edited).toBe(true);
    expect(rankingIneligible(restored)).toBe(EDITED_INELIGIBLE);
  });

  it('is found when the checksum was taken out of an export string', () => {
    const json = JSON.parse(serialize(cultivator().state));
    delete json.sum;
    json.spiritStones = 4e15;
    expect(importString(btoa(JSON.stringify(json))).edited).toBe(true);
  });

  it('is found in a cloud row changed by hand', () => {
    const row = JSON.parse(JSON.stringify(withCloudSum(cultivator().state)));
    row.spiritStones = 4e15;
    expect(upgradeRaw(row, 'cloud').edited).toBe(true);
    // Clearing the mark by hand is itself an edit.
    const marked = cultivator().state;
    marked.edited = true;
    const cleared = JSON.parse(JSON.stringify(withCloudSum(marked)));
    delete cleared.edited;
    expect(upgradeRaw(cleared, 'cloud').edited).toBe(true);
  });

  it('cannot join the ranking or duel, and plays on otherwise', () => {
    const g = new Game(importString(editedExport(cultivator().state)), 'test');
    g.setRanked(true);
    expect(g.state.online.ranked).toBe(false);
    const them = { user_id: 'them', slot: 0, ...rankingRow(cultivator(4)) };
    expect(challengeBlocker(g.state, them, { userId: ME, slot: 0 }, Date.now())).toBe(EDITED_INELIGIBLE);
    const before = g.state.playSec;
    g.step(5);
    expect(g.state.playSec).toBeGreaterThan(before);
  });
});

describe('publishing', () => {
  it('refuses an edited save when joining by hand', async () => {
    const p = await platform();
    const g = new Game(importString(editedExport(cultivator().state)), 'test');
    await expect(p.publishStanding(ME, 0, g)).rejects.toThrow(/edited/);
    expect(calls.filter((c) => c.op !== 'delete')).toEqual([]);
  });

  it('never puts an edited save up after a cloud save, and takes down both boards for that slot only', async () => {
    const p = await platform();
    const g = new Game(importString(editedExport(cultivator().state)), 'test');
    // The flag says off, as an import leaves it; the server may still hold the old standing.
    expect(g.state.online.ranked).toBe(false);
    await p.keepStandingFresh(ME, 2, g, 1_000);
    expect(calls.filter((c) => c.op !== 'delete')).toEqual([]);
    expect(calls).toEqual([
      { table: 'cultivators', op: 'delete', filters: { user_id: ME, slot: 2 } },
      { table: 'player_sects', op: 'delete', filters: { user_id: ME, slot: 2 } },
    ]);
    // Once is enough for this page.
    calls = [];
    await p.keepStandingFresh(ME, 2, g, 999_999);
    expect(calls).toEqual([]);
  });

  it('tries a failed withdrawal again on a later save, both boards each time', async () => {
    const p = await platform();
    const g = new Game(importString(editedExport(cultivator().state)), 'test');
    failing = { cultivators: 1 };
    await p.keepStandingFresh(ME, 0, g, 1_000);
    expect(calls.map((c) => c.table)).toEqual(['cultivators', 'player_sects']);
    // Too soon: the wait after a failure.
    calls = [];
    await p.keepStandingFresh(ME, 0, g, 1_000 + p.WITHDRAW_RETRY_MS - 1);
    expect(calls).toEqual([]);
    // Back online and saved again: it goes through.
    await p.keepStandingFresh(ME, 0, g, 1_000 + p.WITHDRAW_RETRY_MS);
    expect(calls.map((c) => `${c.op} ${c.table} ${c.filters.slot}`)).toEqual(['delete cultivators 0', 'delete player_sects 0']);
    calls = [];
    await p.keepStandingFresh(ME, 0, g, 10_000_000);
    expect(calls).toEqual([]);
  });

  it('a sects-board failure alone is also tried again', async () => {
    const p = await platform();
    failing = { player_sects: 1 };
    await expect(p.withdrawStanding(ME, 0)).rejects.toBeTruthy();
    expect(calls.map((c) => c.table)).toEqual(['cultivators', 'player_sects']);
    await expect(p.withdrawStanding(ME, 0)).resolves.toBeUndefined();
  });

  it('leaves another cultivator on the same account on the ranking', async () => {
    const p = await platform();
    const edited = new Game(importString(editedExport(cultivator().state)), 'test');
    const honest = cultivator(12);
    honest.setRanked(true);
    await p.keepStandingFresh(ME, 0, edited, 1_000);
    calls = [];
    standingThere = true;
    await p.keepStandingFresh(ME, 1, honest, 1e12);
    // Slot 1 is brought up to date, and nothing is deleted.
    // (A cultivator with no sect of its own clears its own slot's sect row, as it always has.)
    expect(calls.some((c) => c.op === 'delete' && (c.table === 'cultivators' || c.filters.slot !== 1))).toBe(false);
    expect(calls.filter((c) => c.table === 'cultivators').every((c) => c.filters.slot === 1)).toBe(true);
    expect(calls.some((c) => c.table === 'cultivators' && c.op === 'update')).toBe(true);
    expect(honest.state.online.ranked).toBe(true);
  });

  it('publishes an honest ranked cultivator as before', async () => {
    const p = await platform();
    const g = cultivator();
    g.setRanked(true);
    standingThere = true;
    await p.keepStandingFresh(ME, 0, g, 1e12);
    expect(calls.some((c) => c.table === 'cultivators' && c.op === 'update')).toBe(true);
    expect(calls.some((c) => c.op === 'insert' && c.table === 'cultivators')).toBe(false);
  });
});

describe('one cultivator per account (migration 028)', () => {
  it('joining by hand adds the standing when there is none', async () => {
    const p = await platform();
    await expect(p.publishStanding(ME, 1, cultivator())).resolves.toBe(true);
    expect(calls.some((c) => c.table === 'cultivators' && c.op === 'insert')).toBe(true);
  });

  it('a cultivator taken down by another on the account does not put itself back, and is marked off', async () => {
    const p = await platform();
    const g = cultivator();
    g.setRanked(true);
    await p.keepStandingFresh(ME, 0, g, 1e12);
    expect(calls.some((c) => c.op === 'insert')).toBe(false);
    expect(calls.some((c) => c.table === 'player_sects')).toBe(false);
    expect(g.state.online.ranked).toBe(false);
    // Off, it is not published again.
    calls = [];
    await p.keepStandingFresh(ME, 0, g, 2e12);
    expect(calls).toEqual([]);
  });

  it('the server takes the other down on insert, refuses its sect, and holds one row per account', () => {
    const sql = readFileSync('supabase/migrations/028_one_cultivator_per_account.sql', 'utf8');
    expect(sql).toMatch(/before insert on public\.cultivators/);
    expect(sql).toMatch(/delete from public\.cultivators where user_id = new\.user_id and slot <> new\.slot/);
    expect(sql).toMatch(/delete from public\.player_sects where user_id = new\.user_id and slot <> new\.slot/);
    expect(sql).toMatch(/before insert or update on public\.player_sects/);
    expect(sql).toMatch(/unique index if not exists \w+ on public\.cultivators \(user_id\)/);
    expect(sql).toMatch(/unique index if not exists \w+ on public\.player_sects \(user_id\)/);
    expect(sql).toMatch(/revoke all on function public\.one_standing_per_account\(\) from public, anon, authenticated/);
    expect(sql).toMatch(/revoke all on function public\.refuse_sect_of_another_slot\(\) from public, anon, authenticated/);
  });
});

describe('the server keeps the same rule (migration 027)', () => {
  const sql = readFileSync('supabase/migrations/027_edited_saves_off_the_boards.sql', 'utf8');
  it('withdraws and refuses by account and slot, and bans nobody', () => {
    expect(sql).toMatch(/after insert or update on public\.saves/);
    expect(sql).toMatch(/before insert or update on public\.cultivators/);
    expect(sql).toMatch(/before insert or update on public\.player_sects/);
    expect(sql.match(/user_id = new\.user_id and (s\.)?slot = new\.slot/g)?.length).toBeGreaterThanOrEqual(3);
    expect(sql).not.toMatch(/insert into public\.ranking_blocked/);
    expect(sql).toMatch(/revoke all on function public\.withdraw_edited_standing\(\) from public, anon, authenticated/);
    expect(sql).toMatch(/revoke all on function public\.refuse_edited_standing\(\) from public, anon, authenticated/);
  });
});

describe('the cloud checksum', () => {
  it('ignores key order and nothing else', () => {
    expect(cloudSum({ a: 1, b: { c: 2, d: [3, { e: 4, f: 5 }] } })).toBe(cloudSum({ b: { d: [3, { f: 5, e: 4 }], c: 2 }, a: 1 }));
    expect(cloudSum({ a: 1, b: 2 })).not.toBe(cloudSum({ a: 1, b: 3 }));
    expect(cloudSum({ a: [1, 2] })).not.toBe(cloudSum({ a: [2, 1] }));
  });
});

/** Every object's keys in another order, as JSONB returns them (shortest first, then by bytes). */
function reorder(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(reorder);
  if (!v || typeof v !== 'object') return v;
  const out: Record<string, unknown> = {};
  const keys = Object.keys(v).sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0));
  for (const k of keys) out[k] = reorder((v as Record<string, unknown>)[k]);
  return out;
}
