import { describe, expect, it } from 'vitest';
import { MONSTERS, realmLords } from '../data/combat';
import { DUNGEON_BY_ID, DUNGEONS, VAULT_DUNGEONS } from '../data/dungeons';
import { HIDDEN_PLACE_BY_ID, HIDDEN_PLACES } from '../data/hiddenPlaces';
import { OPPORTUNITY_BY_ID } from '../data/opportunities';
import { GLINT_CHANCE, LOST_RECIPES, ROAD_BOSS_CHANCE, VAULTS } from '../data/roads';
import { SKILL_ACTIONS } from '../data/skills';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { completeDungeon, startDungeon } from './systems/combat';
import { addItem, itemCount } from './systems/inventory';
import { canPerform } from './systems/skills';
import { resolveOpportunity, arriveFollowUps } from './systems/opportunities';
import { bossRoadFind, followRoad, glintToday, glintWaiting, hermitArt, meetWanderer, pickGlint, reachHiddenPlace, roadBlocker, wandererToday } from './systems/roads';
import { WANDERER_CHANCE } from '../data/wanderers';
import { hiddenLayout, siteFor } from '../world3d/site';
import { WALK_RADIUS } from '../world3d/terrain';

// Rare finds that open new roads (roadmap stage 46, release 3).

function made(realm = 3): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.map.regionId = 'azureFoothills';
  g.state.map.travellingTo = null;
  return g;
}

describe('glints in the walk', () => {
  it('show in about the share of days the data says, the same for everyone', () => {
    const g = made();
    let days = 0;
    for (let d = 0; d < 1000; d++) if (glintToday(g.state, 'azureFoothills', d)) days++;
    expect(days / 1000).toBeGreaterThan(GLINT_CHANCE - 0.06);
    expect(days / 1000).toBeLessThan(GLINT_CHANCE + 0.06);
    expect(glintToday(made().state, 'azureFoothills', 77)).toBe(glintToday(g.state, 'azureFoothills', 77));
  });

  it('are picked once, by hand, standing in their land', () => {
    const g = made();
    let day = 0;
    while (!glintToday(g.state, 'azureFoothills', day)) day++;
    g.state.time.worldSec = day * DAY_REAL_SEC;
    expect(pickGlint(g, 'blackwindMarsh')).toBeNull();
    const got = pickGlint(g, 'azureFoothills')!;
    expect(itemCount(g.state, got)).toBe(1);
    expect(glintWaiting(g.state, 'azureFoothills')).toBe(false);
    expect(pickGlint(g, 'azureFoothills')).toBeNull();
  });

  it('Wayfarer’s Rice makes something glint here today', () => {
    const g = made();
    let day = 0;
    while (glintToday(g.state, 'azureFoothills', day)) day++;
    g.state.time.worldSec = day * DAY_REAL_SEC;
    addItem(g.state, 'wayfarers_rice', 1);
    expect(followRoad(g, 'wayfarers_rice')).toBeTruthy();
    expect(glintWaiting(g.state, 'azureFoothills')).toBe(true);
  });
});

describe('travellers in the walk', () => {
  it('are out on about the share of days the data says, met once a day in their land, answered there', () => {
    const g = made();
    let days = 0;
    for (let d = 0; d < 1000; d++) if (wandererToday(g.state, 'azureFoothills', d)) days++;
    expect(days / 1000).toBeGreaterThan(WANDERER_CHANCE - 0.07);
    expect(days / 1000).toBeLessThan(WANDERER_CHANCE + 0.07);
    let day = 0;
    while (!wandererToday(g.state, 'azureFoothills', day)) day++;
    g.state.time.worldSec = day * DAY_REAL_SEC;
    g.state.opportunities.inbox = Array.from({ length: 5 }, (_, i) => ({ uid: 100 + i, id: 'earthFireVent', foundAt: 0, realm: 3 }));
    const uid = meetWanderer(g, 'azureFoothills')!;
    expect(uid).not.toBeNull();
    expect(meetWanderer(g, 'azureFoothills')).toBeNull();
    const inst = g.state.opportunities.inbox.find((o) => o.uid === uid)!;
    expect(OPPORTUNITY_BY_ID[inst.id].wanderer).toBe(true);
    const choice = OPPORTUNITY_BY_ID[inst.id].choices.find((c) => !c.cost)!;
    expect(resolveOpportunity(g, uid, choice.id)).not.toBeNull();
  });
});

describe('hidden places in the walk', () => {
  it('stand somewhere in every land they belong to, the same each time, apart from its landmarks', () => {
    for (const regionId of new Set(HIDDEN_PLACES.map((p) => p.regionId))) {
      const site = siteFor(regionId);
      const spots = hiddenLayout(site);
      expect(spots.length).toBe(HIDDEN_PLACES.filter((p) => p.regionId === regionId).length);
      for (const h of spots) {
        expect(Math.hypot(h.x, h.z)).toBeLessThan(WALK_RADIUS);
        // What is built there stops you (site.test.ts walks into it), so every place has walls to its stones.
        if (h.pieces.some((p) => p.solid)) expect(h.solids.length, h.id).toBeGreaterThan(0);
        for (const l of site.landmarks) expect(Math.hypot(h.x - l.x, h.z - l.z)).toBeGreaterThan(8);
      }
    }
  });
});

describe('the four roads', () => {
  it('a map marks a hidden place, the one in the land you stand in first, and it is found once', () => {
    const g = made();
    addItem(g.state, 'old_map_fragment', 1);
    followRoad(g, 'old_map_fragment');
    const id = g.state.roads.revealed[0];
    expect(HIDDEN_PLACE_BY_ID[id].regionId).toBe('azureFoothills');
    expect(reachHiddenPlace(g, id)).toBe(true);
    expect(reachHiddenPlace(g, id)).toBe(false);
    expect(g.state.roads.found).toEqual([id]);
  });

  it('a hidden place not marked cannot be found', () => {
    const g = made();
    expect(reachHiddenPlace(g, HIDDEN_PLACES[0].id)).toBe(false);
  });

  it('a page teaches a lost recipe, which is made only once taught', () => {
    const g = made();
    const r = LOST_RECIPES[0];
    g.state.skills[r.skill] = { ...g.state.skills[r.skill], xp: 1e12 };
    expect(canPerform(g.state, SKILL_ACTIONS[r.id]).reason).toMatch(/lost recipe/);
    addItem(g.state, 'torn_recipe_page', 1);
    followRoad(g, 'torn_recipe_page');
    expect(g.state.roads.recipes).toEqual([r.id]);
    expect(canPerform(g.state, SKILL_ACTIONS[r.id]).reason ?? '').not.toMatch(/lost recipe/);
  });

  it('a key opens a sealed vault of your realm or below, and is used up', () => {
    const g = made(VAULTS[0].realm);
    const vault = VAULT_DUNGEONS[0];
    g.state.player.hp = 1e12;
    expect(startDungeon(g, vault.id)).toBe(false);
    addItem(g.state, 'sealed_key', 1);
    expect(startDungeon(g, vault.id, 1)).toBe(true);
    expect(itemCount(g.state, 'sealed_key')).toBe(0);
    expect(g.state.action).toMatchObject({ type: 'dungeon', dungeonId: vault.id, runs: 0 });
    const deep = made(0);
    addItem(deep.state, 'sealed_key', 1);
    deep.state.player.hp = 1e12;
    expect(startDungeon(deep, VAULT_DUNGEONS[VAULT_DUNGEONS.length - 1].id)).toBe(false);
  });

  it('a sealed vault runs again while the keys last, a key a run (Laughterer)', () => {
    const g = made(VAULTS[0].realm);
    // Its chest and guardian with nothing in them: a key found inside would muddle the count.
    const vault = { ...VAULT_DUNGEONS[0], chest: { ...VAULT_DUNGEONS[0].chest, loot: [] }, firstClear: [] };
    const guardian = MONSTERS[vault.monsters[vault.monsters.length - 1]];
    const boss = { ...guardian, loot: [] };
    g.state.player.hp = 1e12;
    g.state.spiritStones = vault.entryStones * 10;
    addItem(g.state, 'sealed_key', 3);
    expect(startDungeon(g, vault.id)).toBe(true);
    expect(itemCount(g.state, 'sealed_key')).toBe(2);
    completeDungeon(g, vault, boss);
    expect(g.state.action?.type).toBe('dungeon');
    expect(itemCount(g.state, 'sealed_key')).toBe(1);
    completeDungeon(g, vault, boss);
    expect(itemCount(g.state, 'sealed_key')).toBe(0);
    expect(g.state.action?.type).toBe('dungeon');
    // The third run was the last key's: out when it is done.
    completeDungeon(g, vault, boss);
    expect(g.state.action?.type).toBe('meditate');
    // A run count set lower than the keys still stops there.
    addItem(g.state, 'sealed_key', 3);
    expect(startDungeon(g, vault.id, 2)).toBe(true);
    completeDungeon(g, vault, boss);
    completeDungeon(g, vault, boss);
    expect(g.state.action?.type).toBe('meditate');
    expect(itemCount(g.state, 'sealed_key')).toBe(1);
  });

  it('the vaults stand apart from the ordinary dungeons, and their guardians are no realm’s lord', () => {
    for (const v of VAULT_DUNGEONS) {
      expect(DUNGEONS.includes(v)).toBe(false);
      expect(DUNGEON_BY_ID[v.id]).toBe(v);
      const guardian = MONSTERS[v.monsters[v.monsters.length - 1]];
      expect(guardian.boss).toBe(true);
      expect(realmLords(guardian.realm)).not.toContain(guardian);
    }
  });

  it('a token calls a hermit within the hour, who teaches the art your path keeps for later', () => {
    const g = made(3);
    addItem(g.state, 'hermit_token', 1);
    const art = hermitArt(g.state)!;
    expect(art).toBeTruthy();
    followRoad(g, 'hermit_token');
    expect(roadBlocker(g.state, 'hermit_token')).toBeTruthy();
    g.state.time.worldSec += 3600;
    arriveFollowUps(g);
    const inst = g.state.opportunities.inbox.find((o) => OPPORTUNITY_BY_ID[o.id].choices.some((c) => c.success.hermit))!;
    resolveOpportunity(g, inst.uid, 'art');
    expect(g.state.player.learnedTechniques).toContain(art.id);
  });

  it('a boss leaves a road now and then, about as often as the data says, and the same each time', () => {
    const boss = Object.values(MONSTERS).find((m) => m.boss && m.realm === 3)!;
    const g = made();
    for (let i = 0; i < 5000; i++) {
      g.state.stats[`kill_${boss.id}`] = i;
      bossRoadFind(g, boss);
    }
    const got = ['old_map_fragment', 'torn_recipe_page', 'sealed_key', 'hermit_token'].reduce((n, id) => n + itemCount(g.state, id), 0);
    expect(got / 5000).toBeGreaterThan(ROAD_BOSS_CHANCE / 3);
    expect(got / 5000).toBeLessThan(ROAD_BOSS_CHANCE * 3);
  });
});
