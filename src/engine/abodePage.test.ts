import { describe, expect, it } from 'vitest';
import {
  ABODE_LOCATIONS,
  expansionCost,
  HOLD_CEILING,
  MAX_EXPANSIONS,
  RAID_LINGER_SEC,
  RAID_STONE_LOSS,
  RAID_WARNING_SEC,
  ROOM_BY_ID,
  ROOMS,
  roomUpgradeCost,
} from '../data/abode';
import { ITEMS } from '../data/items';
import { puppetItemId } from '../data/puppets';
import { SKILL_ACTIONS } from '../data/skills';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { ANSWER_SELF, answerOdds, holdChance, raidsBegun, roomCap, tickAbode } from './systems/abode';
import { itemCount } from './systems/inventory';
import { progressPerSession } from './systems/physique';
import { inSeclusion } from './systems/seclusion';

// The Cave Abode's pass: places and rooms to the end of the game, wider grounds, three new rooms,
// raids, and crafting puppets.

function game(realm = 6): Game {
  const g = new Game(createInitialState(21, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  return g;
}

describe('places and rooms to the end of the game', () => {
  it('somewhere to move in every band, each richer than the last', () => {
    expect(ABODE_LOCATIONS.at(-1)!.realmReq).toBeGreaterThanOrEqual(15);
    for (let i = 1; i < ABODE_LOCATIONS.length; i++) {
      expect(ABODE_LOCATIONS[i].realmReq).toBeGreaterThan(ABODE_LOCATIONS[i - 1].realmReq);
      expect(ABODE_LOCATIONS[i].qiDensity).toBeGreaterThan(ABODE_LOCATIONS[i - 1].qiDensity);
      expect(ABODE_LOCATIONS[i].roomCap).toBeGreaterThanOrEqual(ABODE_LOCATIONS[i - 1].roomCap);
    }
  });

  it('rooms go to level 10 (the Spirit Vein to 15), every level priced in things that exist, dearer past level 5', () => {
    for (const room of ROOMS) {
      for (let level = 1; level <= room.maxLevel; level++) {
        const cost = roomUpgradeCost(room, level);
        for (const i of cost.items) expect(ITEMS[i.itemId], `${room.id} ${level}: ${i.itemId}`).toBeDefined();
        if (level > 1) expect(cost.stones).toBeGreaterThan(roomUpgradeCost(room, level - 1).stones);
      }
    }
    expect(ROOM_BY_ID.meditation.maxLevel).toBe(10);
    expect(ROOM_BY_ID.spiritVein.maxLevel).toBe(15);
    expect(roomUpgradeCost(ROOM_BY_ID.meditation, 6).stones / roomUpgradeCost(ROOM_BY_ID.meditation, 5).stones).toBeGreaterThan(10);
  });
});

describe('widening the grounds', () => {
  it('each time lets every room go a level higher, for ten times the stones, five times at most', () => {
    const g = game(4);
    g.state.abode.location = 'dragonVein';
    const meditation = ROOM_BY_ID.meditation;
    expect(roomCap(g.state, meditation)).toBe(5);
    g.state.spiritStones = 1e15;
    for (let i = 0; i < MAX_EXPANSIONS; i++) expect(g.expandGrounds()).toBe(true);
    expect(g.expandGrounds()).toBe(false);
    expect(roomCap(g.state, meditation)).toBe(10);
    expect(roomCap(g.state, ROOM_BY_ID.spiritVein)).toBe(15);
    expect(expansionCost(1)).toBe(expansionCost(0) * 10);
  });
});

describe('the new rooms', () => {
  it('the Tempering Pool speeds every body’s tempering', () => {
    const g = game(4);
    const plain = progressPerSession(g);
    g.state.abode.rooms.temperingPool = 5;
    g.invalidate();
    expect(progressPerSession(g)).toBeCloseTo(plain * 1.4, 5);
  });
});

describe('raids on the abode', () => {
  function sighted(g: Game) {
    g.state.abode.location = 'springValley';
    g.state.abode.nextRaidAt = g.state.time.worldSec;
    tickAbode(g);
    return g.state.abode.raid!;
  }

  it('begin at Foundation Establishment, once you have left the first hollow', () => {
    const g = game(1);
    g.state.abode.location = 'springValley';
    expect(raidsBegun(g.state)).toBe(false);
    g.state.player.realm = 2;
    expect(raidsBegun(g.state)).toBe(true);
    g.state.abode.location = 'hollow';
    expect(raidsBegun(g.state)).toBe(false);
  });

  it('are sighted ahead, and a strong array and a disciple on guard hold nearly all of them', () => {
    const g = game(6);
    const raid = sighted(g);
    expect(raid.dueAt - g.state.time.worldSec).toBe(RAID_WARNING_SEC);
    g.state.abode.rooms.guardianArray = 10;
    g.state.lineage.disciples.push({ uid: 1, name: 'Lin', gender: 'female', grade: 'human', realm: 6, progress: 0, taughtCount: 0, takenAt: 0, background: '', closeness: 0, read: 0, choice: null, timeDate: null });
    g.setAbodeGuard(1);
    expect(holdChance(g.state)).toBe(HOLD_CEILING);
  });

  it('those who get through take a little of your stones and materials, and never a room', () => {
    const g = game(6);
    g.state.abode.rooms = { spiritVein: 6, meditation: 4 };
    g.state.spiritStones = 1_000_000;
    g.state.bank.iron_ore = 100;
    const raid = sighted(g);
    raid.leavesAt = g.state.time.worldSec + RAID_LINGER_SEC;
    g.state.time.worldSec += RAID_LINGER_SEC + 1;
    tickAbode(g);
    expect(g.state.abode.raid).toBeNull();
    expect(g.state.spiritStones).toBe(1_000_000 * (1 - RAID_STONE_LOSS));
    expect(g.state.abode.rooms).toEqual({ spiritVein: 6, meditation: 4 });
    expect(g.state.abode.raidsLost).toBe(1);
  });

  it('those inside can be driven out in person, once', () => {
    const g = game(6);
    const raid = sighted(g);
    raid.leavesAt = g.state.time.worldSec + RAID_LINGER_SEC;
    const won = g.defendAbode();
    expect(won === true || won === false).toBe(true);
    expect(g.state.abode.raid).toBeNull();
    expect(g.defendAbode()).toBeNull();
  });

  it('those inside can be driven out even while you are in seclusion', () => {
    const g = game(6);
    const raid = sighted(g);
    raid.leavesAt = g.state.time.worldSec + RAID_LINGER_SEC;
    g.state.seclusion.termId = 'short' as never;
    expect(inSeclusion(g.state)).toBe(true);
    const won = g.defendAbode();
    expect(won === true || won === false).toBe(true);
    expect(g.state.abode.raid).toBeNull();
  });

  // Xie Yang: at Grade 4 there are no disciples to set on guard.
  it('a puppet you set, or you yourself, answer raiders you did not go home for', () => {
    const g = game(6);
    const id = puppetItemId('heavenSplitting');
    g.state.bank[id] = 1;
    g.setRaidAnswerer(id);
    expect(g.state.abode.answer).toBe(id);
    expect(itemCount(g.state, id)).toBe(0);
    g.setCombatPuppet(id);
    expect(g.state.puppets.combat).toBeNull();
    let fought = 0;
    for (let i = 0; i < 12; i++) {
      const raid = sighted(g);
      raid.leavesAt = g.state.time.worldSec + RAID_LINGER_SEC;
      expect(answerOdds(g)).toBeGreaterThan(0);
      g.state.time.worldSec += RAID_LINGER_SEC + 1;
      tickAbode(g);
      expect(g.state.abode.raid).toBeNull();
      fought++;
    }
    expect(g.state.abode.raidsRepelled + g.state.abode.raidsLost).toBe(fought);
    expect(g.state.abode.raidsRepelled).toBeGreaterThan(0);
    g.setRaidAnswerer(ANSWER_SELF);
    expect(itemCount(g.state, id)).toBe(1);
    const raid = sighted(g);
    raid.leavesAt = g.state.time.worldSec + RAID_LINGER_SEC;
    const duels = (g.state.stats.duelsWon ?? 0) + (g.state.stats.duelsLost ?? 0);
    g.state.time.worldSec += RAID_LINGER_SEC + 1;
    tickAbode(g);
    expect((g.state.stats.duelsWon ?? 0) + (g.state.stats.duelsLost ?? 0)).toBe(duels + 1);
  });
});

describe('crafting puppets', () => {
  it('work a recipe from your storage ring, always at the lowest grade, and wait when it runs out', () => {
    const g = game(2);
    g.state.abode.rooms.puppetWorkshop = 1;
    g.state.bank[puppetItemId('furnaceTender')] = 1;
    g.installWorker(0, puppetItemId('furnaceTender'));
    const recipe = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.level === 1 && a.inputs.length)!;
    g.setWorkerAction(0, recipe.id);
    expect(g.state.puppets.workers[0].actionId).toBe(recipe.id);
    for (const i of recipe.inputs) g.state.bank[i.itemId] = i.qty * 2;
    g.simulate(recipe.intervalSec * 6, 1);
    const out = recipe.outputs[0].itemId;
    expect(itemCount(g.state, out)).toBe(2 * recipe.outputs[0].qty);
    for (const i of recipe.inputs) expect(itemCount(g.state, i.itemId)).toBe(0);
  });
});

describe('a save from before', () => {
  it('gains unwidened grounds, nobody on guard and no raid', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 41;
    raw.abode = { location: 'cloudPeak', rooms: { forge: 3 } };
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.abode).toMatchObject({ location: 'cloudPeak', rooms: { forge: 3 }, expansions: 0, guard: null, raid: null, nextRaidAt: -1 });
  });
});
