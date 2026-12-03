import { describe, expect, it } from 'vitest';
import { ASK_AFFINITY, ASK_FOE_QTY, OUTING_DAYS, OUTING_REST_DAYS } from '../data/companionAsks';
import { COMPANION_BY_ID } from '../data/companions';
import { REGION_MAP_BY_ID } from '../data/map';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type CompanionAsk } from './state';
import { askBlocker, outingBlocker, tickCompanionAsks } from './systems/companionAsks';
import { isDualCultivating } from './systems/companions';
import { currentRegionId } from './systems/place';

// The Dao Companion pass (2026-10-19): your companion and close friends ask things of you, and the
// two of you take to the road.

function game(): Game {
  const g = new Game(createInitialState(33, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = 3;
  g.state.companions.partner = 'huaLian';
  g.state.companions.affinity.huaLian = 90;
  g.state.time.worldSec = 50 * DAY_REAL_SEC + 10;
  g.state.companions.askDay = 50;
  return g;
}

function days(g: Game, n: number): void {
  for (let i = 0; i < n; i++) {
    g.state.time.worldSec += DAY_REAL_SEC;
    tickCompanionAsks(g);
  }
}

const ask = (over: Partial<CompanionAsk>): CompanionAsk => ({ id: 'huaLian', kind: 'gift', itemId: null, qty: 0, monsterId: null, since: 0, regionId: null, untilDay: 60, text: 'asks', ...over });

describe('what your companion asks of you', () => {
  it('somebody asks within a few weeks, and only one thing at a time', () => {
    const g = game();
    let asked = false;
    for (let i = 0; i < 60 && !asked; i++) {
      days(g, 1);
      asked = !!g.state.companions.ask;
    }
    expect(asked).toBe(true);
    expect(g.state.companions.ask!.text.length).toBeGreaterThan(20);
    expect(g.state.companions.ask!.text).not.toMatch(/\{/);
  });

  it('a gift is answered with what was asked, for affinity and bond', () => {
    const g = game();
    const item = COMPANION_BY_ID.huaLian.loves[0];
    g.state.companions.ask = ask({ kind: 'gift', itemId: item, qty: 2 });
    expect(askBlocker(g.state)).toMatch(/need/);
    g.state.bank[item] = 2;
    g.state.companions.affinity.huaLian = 50;
    const bond = g.state.companions.bond;
    expect(g.answerCompanionAsk()).toBeTruthy();
    expect(g.state.bank[item] ?? 0).toBe(0);
    expect(g.state.companions.affinity.huaLian).toBe(50 + ASK_AFFINITY);
    expect(g.state.companions.bond).toBeGreaterThan(bond);
    expect(g.state.companions.ask).toBeNull();
  });

  it('a foe counts only the kills after it was asked; a meeting needs you there', () => {
    const g = game();
    g.state.stats.kill_greyWolf = 10;
    g.state.companions.ask = ask({ kind: 'foe', monsterId: 'greyWolf', qty: ASK_FOE_QTY, since: 10 });
    expect(askBlocker(g.state)).toMatch(/0 of/);
    g.state.stats.hunted_greyWolf = ASK_FOE_QTY;
    expect(askBlocker(g.state)).toBeNull();

    const region = Object.keys(REGION_MAP_BY_ID).find((id) => id !== currentRegionId(g.state))!;
    g.state.companions.ask = ask({ kind: 'meet', regionId: region });
    expect(askBlocker(g.state)).toMatch(/Go to/);
  });

  it('left unanswered, it lapses and cools them', () => {
    const g = game();
    g.state.companions.ask = ask({ kind: 'gift', itemId: 'spirit_grass', qty: 1, untilDay: 51 });
    days(g, 3);
    expect(g.state.companions.ask).toBeNull();
    expect(g.state.companions.affinity.huaLian).toBeLessThan(90);
  });

  // LauCaRo: a two-hour seclusion left companions cross at "ignoring their requests".
  it('waits while you are in seclusion, and no new request comes', () => {
    const g = game();
    g.state.companions.ask = ask({ kind: 'gift', itemId: 'spirit_grass', qty: 1, untilDay: 51 });
    g.state.seclusion.termId = 'short' as never;
    days(g, 30);
    expect(g.state.companions.ask?.untilDay).toBe(81);
    expect(g.state.companions.affinity.huaLian).toBe(90);
    g.state.companions.ask = null;
    days(g, 60);
    expect(g.state.companions.ask).toBeNull();
    g.state.seclusion.termId = null;
    g.state.companions.ask = ask({ kind: 'gift', itemId: 'spirit_grass', qty: 1, untilDay: 150 });
    days(g, 2);
    expect(g.state.companions.ask).not.toBeNull();
  });
});

describe('outings together', () => {
  it('only with a companion, to somewhere you have been; dual cultivation waits; home with goods and bond', () => {
    const g = game();
    const region = g.state.map.visited.find((id) => (REGION_MAP_BY_ID[id]?.natives.length ?? 0) > 0) ?? g.state.map.visited[0];
    expect(outingBlocker(g.state, 'nowhere')).toMatch(/been/);
    g.state.action = { type: 'meditate' } as never;
    expect(isDualCultivating(g.state)).toBe(true);
    expect(g.startOuting(region)).toBe(true);
    expect(isDualCultivating(g.state)).toBe(false);
    expect(outingBlocker(g.state, region)).toMatch(/already/);
    const native = REGION_MAP_BY_ID[region].natives[0];
    const before = native ? (g.state.bank[native.itemId] ?? 0) : 0;
    const bond = g.state.companions.bond;
    days(g, OUTING_DAYS);
    expect(g.state.companions.outing).toBeNull();
    if (native) expect(g.state.bank[native.itemId] ?? 0).toBeGreaterThan(before);
    expect(g.state.companions.bond).toBeGreaterThan(bond);
    expect(outingBlocker(g.state, region)).toMatch(/Again in/);
    days(g, OUTING_REST_DAYS);
    expect(outingBlocker(g.state, region)).toBeNull();
    g.state.companions.partner = null;
    expect(outingBlocker(g.state, region)).toMatch(/Dao companion/);
  });
});

describe('save migration to version 59', () => {
  it('a version 58 save has nobody asking and nobody on the road', () => {
    const g = game();
    const raw = JSON.parse(serialize(g.state));
    delete raw.companions.ask;
    delete raw.companions.askDay;
    delete raw.companions.outing;
    delete raw.companions.outingDoneDay;
    raw.version = 58;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.companions.ask).toBeNull();
    expect(loaded.companions.outing).toBeNull();
  });
});
