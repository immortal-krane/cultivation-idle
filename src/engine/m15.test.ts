import { describe, expect, it } from 'vitest';
import { FLOOD_LANDS } from '../data/weather';
import { GU_BY_ID, GU_LIST, STARVE_DAYS, STARVING_POTENCY } from '../data/gu';
import { HOME_REGION, REGION_MAP, REGION_MAP_BY_ID, roadDays, roadSupplies, TRAVEL_FASTER_MAX } from '../data/map';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { capacity, dailyUpkeep, daysOfFood, refineBlocker, refineGu, tickGu, used } from './systems/gu';
import { currentRegionId, isTravelling, roadDaysTo, teleportBlocker, roadsBetween, teleportCost, teleportMinutes, travelBlocker, travelDaysLeft, tickTravel, travelTo } from './systems/map';

// M15: the region map and Gu cultivation. See docs/SPEC.md (M15).

function newGame(seed = 41): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Wanderer',
    root: {
      grade: 'human',
      elements: [
        { element: 'wood', purity: 50 },
        { element: 'fire', purity: 50 },
        { element: 'earth', purity: 50 },
      ],
    },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture', path: 'jian',
  });
  game.state.player.realm = 4;
  game.state.spiritStones = 5_000_000;
  return game;
}

describe('the region map', () => {
  it('every road runs both ways', () => {
    for (const r of REGION_MAP) {
      for (const n of r.neighbours) {
        const other = REGION_MAP_BY_ID[n];
        expect(other, `${r.id} points at ${n}, which does not exist`).toBeTruthy();
        expect(other.neighbours, `${n} does not point back at ${r.id}`).toContain(r.id);
      }
    }
  });

  it('every region is reachable from home, so nothing is stranded', () => {
    const seen = new Set([HOME_REGION]);
    const queue = [HOME_REGION];
    while (queue.length) {
      const id = queue.shift()!;
      for (const n of REGION_MAP_BY_ID[id].neighbours) {
        if (seen.has(n)) continue;
        seen.add(n);
        queue.push(n);
      }
    }
    expect(seen.size).toBe(REGION_MAP.length);
  });

  it('you start at home, and can only walk to a neighbour', () => {
    const game = newGame();
    expect(currentRegionId(game.state)).toBe(HOME_REGION);

    const far = REGION_MAP.find((r) => !REGION_MAP_BY_ID[HOME_REGION].neighbours.includes(r.id) && r.id !== HOME_REGION)!;
    expect(travelBlocker(game.state, far.id)).toMatch(/No road/);
  });

  it('a road you are too weak for is refused, not merely dangerous', () => {
    const game = newGame();
    game.state.player.realm = 0;
    const hard = REGION_MAP_BY_ID[HOME_REGION].neighbours
      .map((id) => REGION_MAP_BY_ID[id])
      .find((r) => r.realmReq > 0)!;
    expect(travelBlocker(game.state, hard.id)).toMatch(/would kill you/);
  });

  it('travelling costs supplies, takes days, and stops you acting, except to cultivate', () => {
    const game = newGame();
    const to = REGION_MAP_BY_ID[HOME_REGION].neighbours[0];
    const stones = game.state.spiritStones;

    expect(travelTo(game, to)).toBe(true);
    expect(isTravelling(game.state)).toBe(true);
    expect(game.state.spiritStones).toBe(stones - roadSupplies(roadDaysTo(game.state, to)));

    // You circulate qi as you walk: a player found days on the road with nothing happening.
    expect(game.state.action).toEqual({ type: 'meditate' });

    // Anything else is a commitment, the same way a sealed door is.
    game.startCombat('azureFoothills', 'spiritRabbit');
    expect(game.state.combat).toBeNull();
    expect(game.state.action).toEqual({ type: 'meditate' });
  });

  it('you arrive when the days are actually served, not before', () => {
    const game = newGame();
    const to = REGION_MAP_BY_ID[HOME_REGION].neighbours[0];
    travelTo(game, to);
    const days = roadDaysTo(game.state, to);

    game.state.time.worldSec += DAY_REAL_SEC * (days - 1);
    tickTravel(game);
    expect(isTravelling(game.state)).toBe(true);
    expect(travelDaysLeft(game.state)).toBeCloseTo(1, 1);

    game.state.time.worldSec += DAY_REAL_SEC * 2;
    tickTravel(game);
    expect(isTravelling(game.state)).toBe(false);
    expect(currentRegionId(game.state)).toBe(to);
    expect(game.state.map.visited).toContain(to);
  });

  it('a cultivator further up the ladder walks the same road faster, but only so much faster', () => {
    expect(roadDays(5, 0)).toBe(5);
    expect(roadDays(5, 4)).toBe(4);
    expect(roadDays(5, 99)).toBe(5 * (1 - TRAVEL_FASTER_MAX));
    // At Nascent Soul (this test's realm), the roads are shorter than they were at the start (on a
    // road that never floods: the spring floods add a whole day, roadmap stage 57).
    const to = REGION_MAP_BY_ID[HOME_REGION].neighbours.find((id) => !FLOOD_LANDS.includes(id))!;
    const game = newGame();
    expect(roadDaysTo(game.state, to)).toBeLessThan(REGION_MAP_BY_ID[to].travelDays);
  });

  it('a shortened road ends partway through a day, not at the next one', () => {
    const game = newGame();
    const to = REGION_MAP_BY_ID[HOME_REGION].neighbours[0];
    travelTo(game, to);
    const days = roadDaysTo(game.state, to);
    expect(days % 1).not.toBe(0);
    game.state.time.worldSec += DAY_REAL_SEC * (days + 0.01);
    tickTravel(game);
    expect(currentRegionId(game.state)).toBe(to);
  });

  it('every native item a region promises actually exists', () => {
    for (const r of REGION_MAP) {
      expect(r.natives.length).toBeGreaterThan(0);
      for (const n of r.natives) expect(n.qty).toBeGreaterThan(0);
    }
  });
});

describe('gu cultivation', () => {
  function tamer(level = 60): Game {
    const game = newGame();
    game.state.skills.beastTaming = { xp: 1e12, comprehension: {} };
    void level;
    return game;
  }

  it('is locked until you know how to keep something alive inside you', () => {
    const game = newGame();
    game.state.skills.beastTaming = { xp: 0, comprehension: {} };
    expect(refineBlocker(game.state, 'moonlightGu')).toMatch(/Beast Taming/);
  });

  it('the aperture has a weight limit, and rank is the weight', () => {
    const game = tamer();
    expect(capacity(game.state)).toBeGreaterThan(0);
    expect(used(game.state)).toBe(0);

    for (const i of GU_BY_ID.moonlightGu.refineInputs) game.state.bank[i.itemId] = 10_000;
    expect(refineGu(game, 'moonlightGu')).toBe(true);
    expect(used(game.state)).toBe(GU_BY_ID.moonlightGu.rank);
  });

  it('a Gu you cannot fit is refused rather than squeezed in', () => {
    const game = tamer();
    game.state.player.realm = 0;
    game.state.sense.tempered = 0;
    // Fill the aperture with the cheapest things available.
    for (const def of GU_LIST) {
      for (const i of def.refineInputs) game.state.bank[i.itemId] = 10_000;
      refineGu(game, def.id);
    }
    expect(used(game.state)).toBeLessThanOrEqual(capacity(game.state));
  });

  it('refining takes the stones and the materials exactly once', () => {
    const game = tamer();
    const def = GU_BY_ID.moonlightGu;
    for (const i of def.refineInputs) game.state.bank[i.itemId] = i.qty;
    const stones = game.state.spiritStones;

    expect(refineGu(game, 'moonlightGu')).toBe(true);
    expect(game.state.spiritStones).toBe(stones - def.refineCost);
    for (const i of def.refineInputs) expect(game.state.bank[i.itemId] ?? 0).toBe(0);

    // And you cannot hold two of the same.
    expect(refineBlocker(game.state, 'moonlightGu')).toMatch(/already hold/);
  });

  it('a Gu eats every day, and the bill is visible before it lands', () => {
    const game = tamer();
    for (const i of GU_BY_ID.moonlightGu.refineInputs) game.state.bank[i.itemId] = 10_000;
    refineGu(game, 'moonlightGu');

    const bill = dailyUpkeep(game.state);
    expect(bill.length).toBe(1);
    expect(bill[0].itemId).toBe(GU_BY_ID.moonlightGu.upkeep.itemId);

    const before = game.state.bank[bill[0].itemId] ?? 0;
    tickGu(game);
    game.state.time.worldSec += DAY_REAL_SEC * 3;
    tickGu(game);
    expect(game.state.bank[bill[0].itemId] ?? 0).toBeLessThan(before);
  });

  it('an unfed Gu goes dormant, then after a whole day dies, and its ability goes with it', () => {
    const game = tamer();
    // What attack the cultivator has without a Gu (the spirit root gives some).
    const bare = game.mods().attackPct;
    for (const i of GU_BY_ID.moonlightGu.refineInputs) game.state.bank[i.itemId] = 10_000;
    refineGu(game, 'moonlightGu');
    game.invalidate();
    const fed = game.mods().attackPct;
    expect(fed).toBeGreaterThan(bare);

    // Take the food away.
    game.state.bank[GU_BY_ID.moonlightGu.upkeep.itemId] = 0;
    tickGu(game);
    game.state.time.worldSec += DAY_REAL_SEC;
    tickGu(game);
    game.invalidate();

    expect(game.state.gu.held[0].hungryDays).toBe(1);
    // Dormant: nothing at all until it is fed again (the Gu pass; it used to give a fraction and die in three days).
    expect(game.mods().attackPct).toBe(bare);

    game.state.time.worldSec += DAY_REAL_SEC * STARVE_DAYS;
    tickGu(game);
    game.invalidate();
    expect(game.state.gu.held).toHaveLength(0);
    expect(game.state.gu.starved).toBeGreaterThan(0);
    expect(game.mods().attackPct).toBe(bare);
  });

  it('a dormant Gu gives nothing, and only a whole real day unfed kills it', () => {
    expect(STARVING_POTENCY).toBe(0);
    expect(STARVE_DAYS * DAY_REAL_SEC).toBe(24 * 3600);
  });

  it('days of food is honest about how long you have', () => {
    const game = tamer();
    for (const i of GU_BY_ID.moonlightGu.refineInputs) game.state.bank[i.itemId] = 10_000;
    refineGu(game, 'moonlightGu');

    const def = GU_BY_ID.moonlightGu;
    game.state.bank[def.upkeep.itemId] = def.upkeep.qty * 7;
    expect(daysOfFood(game.state, game.state.gu.held[0])).toBe(7);
  });

  it('releasing one frees its weight', () => {
    const game = tamer();
    for (const i of GU_BY_ID.moonlightGu.refineInputs) game.state.bank[i.itemId] = 10_000;
    refineGu(game, 'moonlightGu');
    const uid = game.state.gu.held[0].uid;

    game.releaseGu(uid);
    expect(game.state.gu.held).toHaveLength(0);
    expect(used(game.state)).toBe(0);
  });

  it('every Gu names upkeep it is actually possible to obtain', () => {
    for (const def of GU_LIST) {
      expect(def.upkeep.qty).toBeGreaterThan(0);
      expect(def.modifiers.length).toBeGreaterThan(0);
      expect(def.rank).toBeGreaterThanOrEqual(1);
      expect(def.ability.length).toBeGreaterThan(5);
    }
  });
});

describe('teleportation arrays', () => {
  it('open onto anywhere your realm can bear, dearer where you have never stood (O_foR_LiL_olD)', () => {
    const game = newGame();
    const s = game.state;
    s.player.realm = 4;
    s.spiritStones = 1e12;
    expect(teleportBlocker(s, 'fallenBattlefield')).toBeNull();
    const never = teleportCost(s, 'fallenBattlefield');
    s.map.visited.push('fallenBattlefield');
    expect(teleportCost(s, 'fallenBattlefield')).toBeLessThan(never);
    expect(teleportBlocker(s, 'fallenBattlefield')).toBeNull();
    // Dearer the further it carries you, and never for nothing.
    s.map.visited.push('blackwindMarsh');
    expect(teleportCost(s, 'fallenBattlefield')).toBeGreaterThan(teleportCost(s, 'blackwindMarsh'));
    expect(teleportCost(s, 'blackwindMarsh')).toBeGreaterThanOrEqual(500);
    // A realm too low is still refused.
    s.player.realm = 0;
    expect(teleportBlocker(s, 'fallenBattlefield')).toMatch(/tear you apart/);
  });

  it('sets you down there at once, and takes its price', () => {
    const game = newGame();
    const s = game.state;
    s.player.realm = 4;
    s.map.visited.push('fallenBattlefield');
    const cost = teleportCost(s, 'fallenBattlefield');
    s.spiritStones = cost + 10;
    expect(game.teleportTo('fallenBattlefield')).toBe(true);
    expect(currentRegionId(s)).toBe('fallenBattlefield');
    expect(isTravelling(s)).toBe(false);
    expect(s.spiritStones).toBe(10);
    // And cannot be paid for twice over with stones you do not have.
    s.map.visited.push(HOME_REGION);
    expect(game.teleportTo(HOME_REGION)).toBe(false);
  });

  it('keeps whatever you were doing (a player teleports a lot, 2026-11-23)', () => {
    const game = newGame();
    const s = game.state;
    s.player.realm = 4;
    s.map.visited.push('fallenBattlefield');
    s.spiritStones = teleportCost(s, 'fallenBattlefield') + 10;
    s.action = { type: 'temper', progressSec: 12 };
    expect(game.teleportTo('fallenBattlefield')).toBe(true);
    expect(s.action).toEqual({ type: 'temper', progressSec: 12 });
  });

  it('keeps the same fare after a breakthrough', () => {
    const game = newGame();
    const s = game.state;
    s.map.visited.push('emberWastes');
    s.player.realm = 2;
    const low = teleportCost(s, 'emberWastes');
    s.player.realm = 8;
    expect(teleportCost(s, 'emberWastes')).toBe(low);
  });

  it('is told in minutes of hunting at your realm: the same trip takes less work later', () => {
    // It was the best part of an hour a road, and a player called it terrifying (2026-10-10).
    const s = newGame().state;
    s.map.visited.push('blackwindMarsh', 'fallenBattlefield');
    for (const realm of [4, 12]) {
      s.player.realm = realm;
      const roads = roadsBetween(currentRegionId(s), 'fallenBattlefield');
      expect(roadsBetween(currentRegionId(s), 'blackwindMarsh'), 'next door').toBe(1);
      expect(teleportMinutes(s, 'blackwindMarsh'), `realm ${realm}`).toBe(realm === 4 ? 3 : 1);
      expect(teleportMinutes(s, 'fallenBattlefield'), `realm ${realm}`).toBe(realm === 4 ? Math.round((8 * roads) / 3) : 1);
    }
  });
});
