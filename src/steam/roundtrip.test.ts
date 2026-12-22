import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeServer } from '../crossplay/fakeServer';
import { steamFoundOf, steamPlaceOf } from '../crossplay/steamPlace';
import { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { xpForLevel } from '../engine/xp';
import { stageRequirement } from '../data/realms';
import * as steam from './engine';

// A save made while working in the Steam world, there and back: the Steam engine writes it, the website's
// own code (platform/cloudSaves.ts, engine/game.ts) reads, plays and writes it, and the Steam engine opens
// it again. Against the pretend account server, which reorders every key as the real one does.

const server = new FakeServer();
vi.mock('../platform/supabase', () => ({ cloudConfigured: true, get supabase() { return server.client(); } }));
const cloud = await import('../platform/cloudSaves');

const START = Date.parse('2026-12-15T10:00:00Z');
type Raw = Record<string, unknown>;
type Site = [string, string, string];
const GRASS: Site = ['spot_azureFoothills_0', 'herb', 'gather_spirit_grass'];
const FURNACE: Site = ['bench_alchemy', 'bench', 'alchemy'];
const DESK: Site = ['desk_talismans_1_2', 'bench', 'talismans'];
const SEAT: Site = ['seatKnoll', 'seat', ''];
const PILL = 'brew_qi_gathering';
const CRAFTS = ['herbGathering', 'mining', 'woodcutting', 'alchemy', 'forging', 'fishing', 'cuisine', 'talismans'] as const;

const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const onSteam = () => JSON.parse(steam.stateJson()) as GameState;
/** The save without what is not the cultivator's own progress: the Steam client's record and the signature. */
const progress = (s: object) => {
  const { steam: _steam, csum: _csum, ...rest } = copy(s) as Raw;
  return rest;
};
const pass = (sec: number, tick: () => void) => {
  for (let i = 0; i < sec * 4; i++) {
    vi.setSystemTime(Date.now() + 250);
    tick();
  }
};
const openOnSteam = (data: object) => {
  steam.open(JSON.stringify(data));
  while (steam.catchUp(1000) < 1);
};
/** As the page's session opens it: time away caught up, the day settled. */
const openOnWeb = (s: GameState) => Game.fromState(s, 'web', Date.now());

/** Where the client says they stand, as SteamWrite.cs and Account.cs write it. */
const standing = (s: GameState) => ({
  place: { regionId: 'azureFoothills', spot: 'teahouse', x: 12.5, z: -4, y: 3.2, facing: 90, hour: 9, life: s.legacy.lives, realmReq: 0, at: Date.now() },
  found: ['teahouse', 'bench_alchemy'],
});

/** A cultivator with every one of these crafts open and the makings of a few things. */
function start(): GameState {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = onSteam();
  s.rng = { seed: 7 };
  s.player.realm = 2;
  s.player.stage = 3;
  s.stats.cycles = 50;
  s.tutorial.announced = [...new Set([...s.tutorial.announced, ...CRAFTS.map((k) => `skill:${k}`)])];
  for (const k of CRAFTS) s.skills[k].xp = xpForLevel(30);
  s.bank = { ...s.bank, spirit_grass: 300, dew_lotus: 60, spirit_wood: 100 };
  openOnSteam(s);
  return onSteam();
}

/** Steam saves to the account, and the website opens it with its own reader. */
async function toWebsite(closed?: GameState['action']) {
  const was = onSteam();
  if (closed) was.action = closed;
  const left = standing(was);
  const data = JSON.parse(steam.row(JSON.stringify(left))) as Raw;
  server.rows.set(`${server.user}:0`, {
    user_id: server.user, slot: 0, data, save_version: was.version, character_name: was.player.name,
    realm: was.player.realm, stage: was.player.stage, play_sec: was.playSec, updated_at: new Date(Date.now()).toISOString(),
  });
  const got = (await cloud.fetchCloudSave(server.user, 0))!;
  expect(got.state.edited ?? false, 'not marked as edited').toBe(false);
  expect(progress(got.state), 'the website reads the same cultivator').toEqual(progress(was));
  expect(steamPlaceOf(got.state)).toEqual(left.place);
  return { ...got, left };
}

/** The website saves to the account over what it read, and Steam opens that. */
async function toSteam(g: Game, stamp: string, left: ReturnType<typeof standing>) {
  g.state.lastUpdate = Date.now();
  expect((await cloud.pushCloudSave(server.user, g.state, 0, stamp)).ok).toBe(true);
  const { data } = (await server.client().from('saves').select('data, updated_at').eq('user_id', server.user).eq('slot', 0).maybeSingle()) as unknown as { data: { data: Raw } };
  openOnSteam(data.data);
  const s = onSteam();
  expect(s.edited ?? false, 'not marked as edited').toBe(false);
  expect(progress(s), 'Steam reads the same cultivator').toEqual(progress(g.state));
  expect(steamPlaceOf(s), 'where they stood on Steam is kept').toEqual(left.place);
  expect(steamFoundOf(s)).toEqual(left.found);
  return s;
}

/** Every name in the save, down to the things kept by id. */
const names = (v: unknown, at = ''): string[] =>
  v && typeof v === 'object' && !Array.isArray(v) ? Object.entries(v).flatMap(([k, x]) => [`${at}${k}`, ...names(x, `${at}${k}.`)]) : [];

describe('a save made at work in the Steam world, on the website and back', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
    server.rows.clear();
  });
  afterEach(() => vi.useRealTimers());

  it('saved while at work at a herb bed: the website goes on with it, and Steam goes on from there', async () => {
    start();
    expect(steam.work(...GRASS, '')).toBe('');
    pass(30, steam.tick);
    const { state, stamp, left } = await toWebsite();
    expect(state.action).toMatchObject({ type: 'skill', actionId: 'gather_spirit_grass' });
    const had = state.bank.spirit_grass;
    const xp = state.skills.herbGathering.xp;
    const g = openOnWeb(state);
    pass(60, () => g.update(Date.now()));
    expect(g.state.bank.spirit_grass, 'the website gathers on').toBeGreaterThan(had);
    expect(g.state.skills.herbGathering.xp).toBeGreaterThan(xp);
    const back = await toSteam(g, stamp, left);
    expect(back.action).toMatchObject({ type: 'skill', actionId: 'gather_spirit_grass' });
    pass(30, steam.tick);
    expect(onSteam().bank.spirit_grass).toBeGreaterThan(back.bank.spirit_grass);
  });

  it('closed with a brew laid down: they go back to cultivating, here and on the website, and the batch is neither lost nor finished', async () => {
    start();
    expect(steam.work(...FURNACE, PILL)).toBe('');
    pass(20, steam.tick);
    expect(steam.leave()).toContain('is paused');
    const { state, stamp, left } = await toWebsite({ type: 'meditate' });
    expect(onSteam().action, 'saving alone starts nothing: they still rest until the game closes').toBeNull();
    const bank = copy(state.bank);
    const cycles = state.stats.cycles ?? 0;
    const g = openOnWeb(state);
    pass(60, () => g.update(Date.now()));
    expect(g.state.stats.cycles).toBeGreaterThan(cycles);
    expect(g.state.bank.spirit_grass, 'no herb is spent on it').toBe(bank.spirit_grass);
    g.startSkill(PILL);
    pass(60, () => g.update(Date.now()));
    expect(g.state.bank.spirit_grass).toBeLessThan(bank.spirit_grass);
    const back = await toSteam(g, stamp, left);
    expect(back.action).toMatchObject({ type: 'skill', actionId: PILL });
    // What was laid down is forgotten with the game that was closed: nothing is taken up twice.
    expect(JSON.parse(steam.place(...FURNACE))).toMatchObject({ paused: false });
  });

  it('nothing under way at all (stopped on the website): saved as nothing, and still nothing after the trip', async () => {
    const s = start();
    openOnSteam({ ...s, action: null });
    const { state, stamp, left } = await toWebsite();
    expect(state.action).toBeNull();
    const g = openOnWeb(state);
    pass(30, () => g.update(Date.now()));
    expect((await toSteam(g, stamp, left)).action).toBeNull();
  });

  it('closed at the peak of a realm with work laid down: hours of cultivating away never break through a major realm', () => {
    const s = start();
    Object.assign(s.player, { realm: 1, stage: 8, cultivation: 1000 });
    Object.assign(s.circulation, { phase: 'stabilize', stability: 100 });
    s.bank = { ...s.bank, foundation_establishment_pill: 2 };
    openOnSteam(s);
    expect(steam.work(...SEAT, '')).toBe('');
    pass(5, steam.tick);
    steam.leave();
    const row = JSON.parse(steam.row('')) as GameState;
    expect(row.action).toEqual({ type: 'meditate' });
    vi.setSystemTime(Date.now() + 6 * 3_600_000);
    openOnSteam(row);
    const back = onSteam();
    expect(back.stats.cycles).toBeGreaterThan((row.stats.cycles ?? 0) + 100);
    expect(back.player).toMatchObject({ realm: 1, stage: 8 });
    // Nothing is lost by it: the peak is full, the base whole, and everything held is still held.
    expect(back.player.cultivation).toBe(stageRequirement(1, 8));
    expect(back.circulation).toMatchObject({ phase: 'stabilize', stability: 100 });
    for (const [id, n] of Object.entries(row.bank)) expect(back.bank[id] ?? 0, id).toBeGreaterThanOrEqual(n);
    expect(back.player.breakthroughLog ?? []).toEqual(row.player.breakthroughLog ?? []);
  }, 60_000);

  it('closed early in a realm with work laid down: the minor stages go by while away as they do on the website, to the peak and no further', () => {
    const s = start();
    Object.assign(s.player, { realm: 1, stage: 2, cultivation: 0 });
    Object.assign(s.circulation, { phase: 'accumulate', stability: 0 });
    s.bank = { ...s.bank, foundation_establishment_pill: 2 };
    openOnSteam(s);
    expect(steam.work(...FURNACE, PILL)).toBe('');
    pass(5, steam.tick);
    steam.leave();
    const row = JSON.parse(steam.row('')) as GameState;
    expect(row.action).toEqual({ type: 'meditate' });
    let was = row;
    for (let i = 0; i < 4; i++) {
      vi.setSystemTime(Date.now() + 20 * 3_600_000);
      const t = Date.now();
      const web = openOnWeb(copy(was));
      vi.setSystemTime(t);
      openOnSteam(copy(was));
      const back = onSteam();
      expect(progress(back), 'the same as the website makes of it').toEqual(progress(web.state));
      expect(back.player.realm).toBe(1);
      expect(back.player.stage).toBeGreaterThanOrEqual(was.player.stage);
      was = back;
    }
    expect(was.player.stage, 'stages went by').toBeGreaterThan(2);
    expect(was.bank.foundation_establishment_pill).toBe(2);
  }, 60_000);

  it('saved after a craft and a pill taken: the pill is spent once and what it gave stays', async () => {
    start();
    expect(steam.work(...FURNACE, PILL)).toBe('');
    for (let i = 0; i < 40 && !((onSteam().bank.qi_gathering_pill ?? 0) >= 2); i++) pass(10, steam.tick);
    steam.leave();
    const before = onSteam();
    expect(before.bank.qi_gathering_pill ?? 0).toBeGreaterThanOrEqual(2);
    steam.use('qi_gathering_pill');
    const after = onSteam();
    expect(after.bank.qi_gathering_pill).toBe(before.bank.qi_gathering_pill - 1);
    const { state, stamp, left } = await toWebsite({ type: 'meditate' });
    const g = openOnWeb(state);
    g.usePill('qi_gathering_pill');
    expect(g.state.bank.qi_gathering_pill ?? 0).toBe(after.bank.qi_gathering_pill - 1);
    g.meditate();
    pass(60, () => g.update(Date.now()));
    const back = await toSteam(g, stamp, left);
    expect(back.bank.qi_gathering_pill ?? 0).toBe(after.bank.qi_gathering_pill - 1);
    expect(back.action).toMatchObject({ type: 'meditate' });
  });

  it('the same work on the website and in the Steam world makes the same save, value for value, with no name the other lacks', () => {
    const first = start();
    const t = Date.now();
    expect(steam.work(...SEAT, '')).toBe('');
    pass(45, steam.tick);
    steam.leave();
    expect(steam.work(...GRASS, '')).toBe('');
    pass(30, steam.tick);
    steam.leave();
    for (const [site, recipe] of [[FURNACE, PILL], [DESK, 'ins_paper']] as const) {
      expect(steam.work(...site, recipe)).toBe('');
      pass(90, steam.tick);
      steam.leave();
    }
    steam.use('qi_gathering_pill');
    const world = onSteam();
    expect(world.stats.made_qi_gathering_pill, 'pills were made').toBeGreaterThan(0);
    expect(world.skills.talismans.xp).toBeGreaterThan(first.skills.talismans.xp);
    expect(Object.keys(world.walk.picked)).toEqual(['azureFoothills:0']);

    // The same by the website's own buttons, the herbs picked on its walk.
    vi.setSystemTime(t);
    const g = openOnWeb(copy(first));
    const tick = () => g.update(Date.now());
    g.meditate();
    pass(45, tick);
    g.stopAction();
    g.startSkill('gather_spirit_grass');
    g.gatherSpot('azureFoothills', 0);
    pass(30, tick);
    g.stopAction();
    for (const recipe of [PILL, 'ins_paper']) {
      g.startSkill(recipe);
      pass(90, tick);
      g.stopAction();
    }
    g.usePill('qi_gathering_pill');
    expect(progress(world)).toEqual(progress(g.state));
    expect(names(progress(world)).sort()).toEqual(names(progress(g.state)).sort());
  });

  it('places found, told by their land: the website keeps every one as it stands, and Steam reads them back', async () => {
    start();
    const found = ['arrival', 'cliffPavilion', 'kunlun:cliffPavilion', 'willowmere:arrival', 'willowmere:town:greyheron'];
    const was = onSteam();
    const left = { ...standing(was), found };
    server.rows.set(`${server.user}:0`, {
      user_id: server.user, slot: 0, data: JSON.parse(steam.row(JSON.stringify(left))) as Raw, save_version: was.version, character_name: was.player.name,
      realm: was.player.realm, stage: was.player.stage, play_sec: was.playSec, updated_at: new Date(Date.now()).toISOString(),
    });
    const got = (await cloud.fetchCloudSave(server.user, 0))!;
    expect(got.state.edited ?? false, 'not marked as edited').toBe(false);
    expect(got.state.version, 'no new save version').toBe(was.version);
    expect(steamFoundOf(got.state)).toEqual(found);
    const g = openOnWeb(got.state);
    pass(10, () => g.update(Date.now()));
    await toSteam(g, got.stamp, left);
  });

  it('left at work and opened two hours later: the website and Steam make the same of the time away', async () => {
    start();
    expect(steam.work(...FURNACE, PILL)).toBe('');
    pass(20, steam.tick);
    const row = JSON.parse(steam.row('')) as Raw;
    const { state } = await toWebsite();
    vi.setSystemTime(Date.now() + 2 * 3_600_000);
    const t = Date.now();
    const g = openOnWeb(state);
    vi.setSystemTime(t);
    openOnSteam(row);
    expect(progress(onSteam())).toEqual(progress(g.state));
  }, 60_000);
});

// What the packaged game itself wrote: unity/out/handover/acts/acts-check.py leaves it here. Skipped until it has run.
const wrote = join(process.env.UNITY_ACTS ?? 'unity/out/actscheck/acc', 'slot0.json');
describe.skipIf(!existsSync(wrote))('what the packaged game saved after its round of the places', () => {
  it('opens on the website unedited, plays, and opens again on Steam', async () => {
    server.rows.clear();
    const row = JSON.parse(readFileSync(wrote, 'utf8')) as { data: Raw };
    server.rows.set(`${server.user}:0`, { user_id: server.user, slot: 0, data: row.data, save_version: row.data.version as number, character_name: null, realm: 0, stage: 0, play_sec: 0, updated_at: '2026-12-15T10:00:00.000001+00:00' });
    const got = (await cloud.fetchCloudSave(server.user, 0))!;
    expect(got.state.edited ?? false).toBe(false);
    expect(got.state.action, 'closed with work laid down, they cultivate').toEqual({ type: 'meditate' });
    const place = steamPlaceOf(got.state);
    expect(place).not.toBeNull();
    const g = openOnWeb(got.state);
    g.meditate();
    for (let i = 1; i <= 120; i++) g.update(Date.now() + i * 250);
    g.state.lastUpdate = Date.now();
    expect((await cloud.pushCloudSave(server.user, g.state, 0, got.stamp)).ok).toBe(true);
    openOnSteam((server.row(0)!.data));
    const s = onSteam();
    expect(s.edited ?? false).toBe(false);
    expect(steamPlaceOf(s)).toEqual(place);
    expect(s.skills).toEqual(g.state.skills);
    expect(s.player.realm).toBe(g.state.player.realm);
  }, 60_000);
});
