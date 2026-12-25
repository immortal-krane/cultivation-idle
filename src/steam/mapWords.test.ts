import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { COMPANION_BY_ID } from '../data/companions';
import { HUNTING_GROUND_BY_ID } from '../data/hunt';
import { REGION_MAP_BY_ID } from '../data/map';
import { RIVALS } from '../data/rivals';
import { ELDER_BY_ID } from '../data/sectElders';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import type { GameState, HeldRequest } from '../engine/state';
import { HOME } from './folk';
import { APART, BENCHES_AT, BOARDS, BOATS, GROUNDS_AT, KITCHENS, type LandWords, type MarkWords, PEOPLE_AT, TOWNS } from './mapWords';

// What the map says of its places, asked for as the client asks: text out, and nothing about the cultivator changed by it.

const UNITY = join('unity', 'AscendantDaoSteam', 'Assets');
const words = () => JSON.parse(steam.mapWords()) as { lands: LandWords[]; marks: MarkWords[] };
const state = () => JSON.parse(steam.stateJson()) as GameState;
const mark = (land: string, id: string) => words().marks.find((m) => m.land === land && m.id === id);
const land = (id: string) => words().lands.find((l) => l.id === id)!;

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const grown = (change: (s: GameState) => void = () => {}) => (s: GameState) => {
  s.player.realm = 2;
  s.player.stage = 7;
  change(s);
};
const request = (r: Partial<HeldRequest>): HeldRequest => ({ id: 'x:1:0', kind: 'deliver', townId: SETTLEMENT_BY_REGION.azureFoothills!.id, regionId: 'azureFoothills', target: 'spirit_grass', qty: 5, since: 0, pay: 10, text: '', ...r });

describe('the words on the Steam map', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('tells what a town, a sect, a bench and a pier offer', () => {
    open(grown());
    expect(mark('azureFoothills', 'arrival')).toEqual({ land: 'azureFoothills', id: 'arrival', line: 'Trade, a doctor, tea, meals, requests.', closed: '', tags: ['services'] });
    // The marsh has a teahouse on the website, and nobody in the world who keeps one, nor a guard with a board.
    expect(mark('blackwindMarsh', 'arrival')!.line).toBe('Trade, a doctor.');
    expect(mark('azureFoothills', 'sect:supreme')).toMatchObject({ line: 'Sect business with Lu Changfeng and Fang Yuqing.', tags: ['services', 'people'] });
    expect(mark('leviathanCoast', 'ferryPier')!.line).toBe('A boat to Pearlhaven, in the Thousand Isles.');
    expect(mark('kunlun', 'swordCourt')).toMatchObject({ line: 'Hunting at the Broken Halls.', tags: ['danger'] });
    expect(mark('soulValley', 'arrival')).toBeUndefined(); // no settlement of the website's: nobody there deals with them
  });

  it('says what opens a place that is not open yet, and does not call it a service', () => {
    open();
    const town = mark('azureFoothills', 'arrival')!;
    expect(town.line).toBe('');
    expect(town.closed).toMatch(/ before the town deals with you\.$/);
    expect(town.tags).toEqual([]);
    expect(mark('azureFoothills', 'sect:supreme')).toMatchObject({ line: '', closed: expect.stringMatching(/ before a sect will hear you\.$/), tags: [] });
    expect(mark('azureFoothills', 'altar')!.closed).toMatch(/^Divination opens: /);
  });

  it('warns of a land above their realm in the doors’ words, on the road as well', () => {
    open(grown((s) => void (s.spiritStones = 5000)));
    expect(land('azureFoothills')).toMatchObject({ warn: '', danger: 'Quiet' });
    expect(land('venomJungle')).toMatchObject({ danger: 'Hostile', warn: expect.stringMatching(/^The road there would kill you\. It wants .+\.$/) });
    expect(steam.road('blackwindMarsh')).toBe('');
    expect(state().map.travellingTo).toBe('blackwindMarsh');
    expect(land('venomJungle').warn).toMatch(/^The road there would kill you/);
    expect(land('blackwindMarsh').warn).toBe('');
  });

  it('shuts a fallen town’s doors and leaves its board', () => {
    open(grown((s) => {
      s.invasion = { ...s.invasion, fallen: { [SETTLEMENT_BY_REGION.emberWastes!.id]: Date.now() + 5 * 3_600_000 } };
    }));
    expect(mark('emberWastes', 'arrival')).toMatchObject({ line: 'Requests.', closed: expect.stringContaining('has fallen to invaders') });
    expect(mark('azureFoothills', 'arrival')!.closed).toBe('');
  });

  it('names nobody they have not met, and no lair whose trail they have not followed', () => {
    open(grown());
    expect(mark('leviathanCoast', 'tidewatchPier')).toBeUndefined();
    expect(steam.mapWords()).not.toContain(COMPANION_BY_ID.yunQingxuan.name);
    expect(steam.mapWords()).not.toContain('lair of');
    open(grown((s) => {
      s.companions.met.push('shangYinniang', 'yunQingxuan');
      s.wilds.terrors.azureFoothills = { tracks: 40 };
    }));
    expect(mark('leviathanCoast', 'tidewatchPier')).toMatchObject({ line: `${COMPANION_BY_ID.shangYinniang.name}.`, tags: ['people'] });
    expect(land('azureFoothills').under.people).toContain(COMPANION_BY_ID.yunQingxuan.name);
    expect(mark('azureFoothills', 'den')).toMatchObject({ line: expect.stringContaining('he lair of Greymane'), tags: ['danger'] });
  });

  it('tells what is hunted and what grows only in lands they have been to', () => {
    open(grown());
    expect(land('azureFoothills').line).toMatch(/^Hunting at the Lower Terraces and Moonshadow Ridge\. What grows here: Spirit Grass and .+\.$/);
    expect(land('azureFoothills').under.resources).toContain('Spirit Grass');
    expect(land('blackwindMarsh').line).toBe('');
    expect(land('blackwindMarsh').under.resources).toBeUndefined();
  });

  it('marks requests taken and rumours followed, and never whether a rumour is true', () => {
    open(grown());
    expect(words().marks.filter((m) => m.tags.includes('business'))).toEqual([]);
    open(grown((s) => {
      s.wilds.requests.push(request({}), request({ id: 'x:1:1', kind: 'cull', regionId: 'kunlun', target: 'highlandVulture', qty: 8 }));
      s.wilds.rumours.push({ id: 1, kind: 'cache', regionId: 'redDust', truth: false, day: 0 });
    }));
    const held = words().marks.filter((m) => m.tags.includes('business')).map((m) => `${m.land} ${m.id}`);
    expect(held).toEqual(expect.arrayContaining(['azureFoothills arrival', 'azureFoothills town:hunter', 'kunlun swordCourt', 'kunlun arrival']));
    expect(land('kunlun')).toMatchObject({ under: { business: '1 request' }, begun: [expect.stringMatching(/^Asked of you: .+ put down, 0 of 8\.$/)] });
    expect(land('azureFoothills').begun[0]).toMatch(/^Asked of you: Spirit Grass for .+, \d of 5\.$/);
    expect(steam.mapWords()).not.toMatch(/truth|false|true/);
  });

  it('changes nothing, says nothing broken, and bears a save with stale names in it', () => {
    open(grown((s) => {
      s.wilds.requests.push(request({ townId: 'nowhere', regionId: 'nowhere', target: 'nothing' }), request({ id: 'y', townId: 'nowhere', target: 'nothing' }));
    }));
    const before = steam.stateJson();
    const told = steam.mapWords();
    expect(steam.stateJson()).toBe(before);
    const { lands, marks } = JSON.parse(told) as ReturnType<typeof words>;
    expect(lands).toHaveLength(16);
    expect(marks.filter((m) => m.line).length).toBeGreaterThan(90);
    expect(told).not.toMatch(/undefined|NaN|null|\p{Extended_Pictographic}/u);
    for (const m of marks) expect(m.line.length, `${m.land} ${m.id}`).toBeLessThan(110);
    for (const l of lands) for (const u of Object.values(l.under)) expect(u.length, l.id).toBeLessThan(75);
  });

  it('knows the client’s own towns, boats, benches and people', () => {
    const plans = readdirSync(join(UNITY, 'World', 'Regions')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(UNITY, 'World', 'Regions', f), 'utf8')) as { land?: string; ferries?: { where: string }[]; hunts?: Record<string, unknown> });
    for (const [at, boats] of Object.entries(BOATS)) expect(Object.values(boats).sort()).toEqual(plans.find((p) => p.land === at)!.ferries!.map((f) => f.where).sort());
    expect(plans.filter((p) => p.ferries?.length).map((p) => p.land).sort()).toEqual(Object.keys(BOATS).sort());
    expect(Object.keys(TOWNS).sort()).toEqual(Object.keys(REGION_MAP_BY_ID).filter((r) => SETTLEMENT_BY_REGION[r] && TOWNS[r]).sort());
    for (const [at, ids] of [...Object.entries(BOARDS), ...Object.entries(KITCHENS).map(([l, k]) => [l, Object.keys(k).filter((id) => !id.endsWith(':door'))] as const)]) for (const id of ids) expect(TOWNS[at], `${at} ${id}`).toContain(id);
    for (const [at, grounds] of Object.entries(GROUNDS_AT)) for (const id of Object.values(grounds)) expect(HUNTING_GROUND_BY_ID[id].regionId).toBe(at);

    const acts = readFileSync(join(UNITY, 'Scripts', 'Game', 'Acts.cs'), 'utf8');
    const stations = [...acts.matchAll(/new Station\("(\w+)", "(\w+)", "(\w+)"/g)].map((m) => `${m[1]} ${m[2]} ${m[3]}`);
    const ours = Object.entries(BENCHES_AT).filter(([at]) => at !== 'azureFoothills').flatMap(([at, all]) => Object.entries(all).flatMap(([id, crafts]) => crafts.filter((c) => c !== 'cuisine').map((c) => `${at} ${id} ${c}`)));
    expect(ours.sort()).toEqual(stations.sort());

    const folk = readFileSync(join(UNITY, 'Scripts', 'Game', 'Folk.cs'), 'utf8');
    const stands = [...folk.matchAll(/\{ "(\w+)", new Stand\("(\w+)"/g)].map((m) => `${m[2]} ${m[1]}`);
    const told = [...Object.entries(PEOPLE_AT).flatMap(([at, all]) => Object.values(all).flat().map((id) => `${at} ${id}`)), ...Object.entries(APART).flatMap(([at, all]) => all.map((id) => `${at} ${id}`))];
    expect(stands.length).toBeGreaterThan(30);
    expect(told.sort()).toEqual(stands.sort());
    for (const id of told.map((t) => t.split(' ')[1])) expect(!!ELDER_BY_ID[id] || !!HOME[id] || RIVALS.some((r) => r.id === id), id).toBe(true);
  });
});
