import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { REGION_MAP } from '../data/map';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import { TERROR_LAIR, TERROR_STUDIED, TERROR_TRAIL, TERRORS, terrorId } from '../data/terrors';
import { DAY_REAL_SEC } from '../data/time';
import { BOARD_SIZE, BOARD_WEEK_DAYS } from '../data/wilds';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { tickInvasion } from './systems/invasion';
import {
  boardFor,
  checkRumours,
  listenBlocker,
  requestProgress,
  requestsHeld,
  rumoursHeld,
  terrorBlocker,
  terrorOf,
  wildsKill,
} from './systems/wilds';

// Roadmap stage 57, Release 2: a world that moves.

function game(realm = 4): Game {
  const g = new Game(createInitialState(23, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  g.state.player.hp = 1e15;
  return g;
}

describe('a named terror in each land', () => {
  it('every mortal land has one, grown from its own lord and worse', () => {
    for (const r of REGION_MAP) {
      const t = TERRORS.find((x) => x.regionId === r.id);
      expect(t, r.id).toBeTruthy();
      const m = MONSTERS[terrorId(r.id)];
      expect(m, r.id).toBeTruthy();
      expect(m.hp).toBeGreaterThan(MONSTERS[t!.from].hp);
      expect(m.guardian).toBe(true);
    }
  });

  it('is tracked by your kills in its land: trail, lair, then studied', () => {
    const g = game();
    const land = 'azureFoothills';
    expect(terrorOf(g.state, land)!.stage).toBe('rumoured');
    for (let i = 0; i < TERROR_TRAIL; i++) wildsKill(g, land, 'greyWolf');
    expect(terrorOf(g.state, land)!.stage).toBe('trail');
    expect(terrorBlocker(g, land)).toMatch(/lair is not found/);
    for (let i = TERROR_TRAIL; i < TERROR_LAIR; i++) wildsKill(g, land, 'greyWolf');
    expect(terrorOf(g.state, land)!.stage).toBe('lair');
    expect(terrorBlocker(g, land)).toBeNull();
    for (let i = TERROR_LAIR; i < TERROR_STUDIED + 5; i++) wildsKill(g, land, 'greyWolf');
    expect(terrorOf(g.state, land)!.tracks).toBe(TERROR_STUDIED);
  });

  it('studied, it meets you weaker; slain, it pays and the fight ends', () => {
    const g = game();
    const land = 'azureFoothills';
    g.state.wilds.terrors[land] = { tracks: TERROR_STUDIED };
    expect(g.fightTerror(land)).toBe(true);
    const m = MONSTERS[terrorId(land)];
    expect(g.state.combat!.enemyHp).toBe(Math.round(m.hp * 0.8));
    const stones = g.state.spiritStones;
    g.state.combat!.enemyHp = 1;
    for (let i = 0; i < 200 && g.state.combat; i++) g.simulate(0.1, 0.05);
    expect(terrorOf(g.state, land)!.stage).toBe('slain');
    expect(g.state.combat).toBeNull();
    expect(g.state.spiritStones).toBeGreaterThan(stones);
    expect(g.fightTerror(land)).toBe(false);
  });
});

describe('teahouse rumours', () => {
  it('one a day in a town, about a land nearby, found out by going there', () => {
    const g = game();
    g.state.map.regionId = 'azureFoothills';
    expect(g.listenInTeahouse()).toBe(true);
    expect(listenBlocker(g.state)).toMatch(/Come back tomorrow/);
    const r = rumoursHeld(g.state)[0];
    expect(r.regionId).not.toBe('azureFoothills');
    g.state.time.worldSec += DAY_REAL_SEC;
    expect(listenBlocker(g.state)).toBeNull();
    const stones = g.state.spiritStones;
    const tracks = terrorOf(g.state, r.regionId)?.tracks ?? 0;
    r.truth = true;
    r.kind = 'cache';
    checkRumours(g, r.regionId);
    expect(rumoursHeld(g.state)).toHaveLength(0);
    expect(g.state.spiritStones).toBeGreaterThan(stones);
    expect(terrorOf(g.state, r.regionId)?.tracks ?? 0).toBe(tracks);
  });

  it('a false one gives nothing', () => {
    const g = game();
    g.state.map.regionId = 'azureFoothills';
    g.listenInTeahouse();
    const r = rumoursHeld(g.state)[0];
    r.truth = false;
    const stones = g.state.spiritStones;
    checkRumours(g, r.regionId);
    expect(g.state.spiritStones).toBe(stones);
    expect(g.state.log.at(-1)!.text).toMatch(/teahouse|talk|not that|wanted/i);
  });
});

describe('the request board', () => {
  it('three a week in each town, the same all week, new the next', () => {
    const g = game();
    const town = SETTLEMENT_BY_REGION.azureFoothills.id;
    const a = boardFor(g.state, town);
    expect(a).toHaveLength(BOARD_SIZE);
    expect(a.map((r) => r.kind)).toEqual(['deliver', 'cull', 'grudge']);
    g.state.time.worldSec += DAY_REAL_SEC * 2;
    expect(boardFor(g.state, town).map((r) => r.text)).toEqual(a.map((r) => r.text));
    g.state.time.worldSec += DAY_REAL_SEC * BOARD_WEEK_DAYS;
    expect(boardFor(g.state, town).map((r) => r.id)).not.toEqual(a.map((r) => r.id));
  });

  it('a cull is paid wherever you are once the kills are made', () => {
    const g = game();
    g.state.map.regionId = 'azureFoothills';
    const town = SETTLEMENT_BY_REGION.azureFoothills.id;
    const cull = boardFor(g.state, town).find((r) => r.kind === 'cull')!;
    expect(g.takeRequest(town, cull.id)).toBe(true);
    expect(boardFor(g.state, town).some((r) => r.id === cull.id)).toBe(false);
    const held = requestsHeld(g.state)[0];
    g.state.stats[`kill_${held.target}`] = (g.state.stats[`kill_${held.target}`] ?? 0) + held.qty - 1;
    expect(requestProgress(g.state, held)).toBe(held.qty - 1);
    const stones = g.state.spiritStones;
    g.simulate(0.1, 0.1);
    expect(requestsHeld(g.state)).toHaveLength(1);
    g.state.stats[`kill_${held.target}`]! += 1;
    g.simulate(0.1, 0.1);
    expect(requestsHeld(g.state)).toHaveLength(0);
    expect(g.state.spiritStones - stones).toBeGreaterThanOrEqual(held.pay);
  });

  it('a delivery is handed over in its town with the goods', () => {
    const g = game();
    g.state.map.regionId = 'azureFoothills';
    const town = SETTLEMENT_BY_REGION.azureFoothills.id;
    const d = boardFor(g.state, town).find((r) => r.kind === 'deliver')!;
    g.takeRequest(town, d.id);
    expect(g.deliverRequest(d.id)).toBe(false);
    g.state.bank[d.target] = d.qty;
    const stones = g.state.spiritStones;
    expect(g.deliverRequest(d.id)).toBe(true);
    expect(g.state.bank[d.target] ?? 0).toBe(0);
    expect(g.state.spiritStones - stones).toBe(d.pay);
  });
});

describe('invasions seen coming', () => {
  it('gather in a land a road away, then strike the town they marched on', () => {
    const g = game();
    g.state.tutorial.announced.push('combat', 'world');
    const now = 10_000_000_000;
    g.state.invasion.nextAt = now + 3_600_000;
    tickInvasion(g, now);
    const coming = g.state.invasion.coming!;
    expect(coming).toBeTruthy();
    tickInvasion(g, now + 3_600_001);
    expect(g.state.invasion.active!.townId).toBe(coming.townId);
    expect(g.state.invasion.coming).toBeNull();
  });
});

describe('save', () => {
  it('a save from before has no terror, rumour or request, and nothing coming', () => {
    const raw = JSON.parse(serialize(game().state));
    delete raw.wilds;
    delete raw.invasion.coming;
    raw.version = 144;
    const out = upgradeRaw(raw);
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.wilds.rumours).toEqual([]);
    expect(out.invasion.coming).toBeNull();
  });
});
