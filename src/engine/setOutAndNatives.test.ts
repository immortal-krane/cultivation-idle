import { describe, expect, it } from 'vitest';
import { REGIONS } from '../data/combat';
import { HOME_REGION, REGION_MAP, REGION_MAP_BY_ID } from '../data/map';
import { SKILL_ACTIONS } from '../data/skills';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { queueRunning, queueWaiting } from './systems/activityQueue';
import { itemCount } from './systems/inventory';
import { currentRegionId, isTravelling, regionGatherBonus, roadDaysTo, tickTravel, travelBlocker, travelTo } from './systems/map';

// Two findings from an audit of the map (AD-0122, AD-0123): the road refused a cultivator who was
// only meditating, and the native find of a region was not an even pick.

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

const NEXT_DOOR = REGION_MAP_BY_ID[HOME_REGION].neighbours[0];
const REFUSED = 'Finish what you are doing first.';

/** Refused, and nothing moved: not on the road, nothing paid, still doing what you were doing. */
function expectRefused(game: Game, why: string | RegExp = REFUSED): void {
  const s = game.state;
  const action = structuredClone(s.action);
  const stones = s.spiritStones;
  if (typeof why === 'string') expect(travelBlocker(s, NEXT_DOOR)).toBe(why);
  else expect(travelBlocker(s, NEXT_DOOR)).toMatch(why);
  expect(travelTo(game, NEXT_DOOR)).toBe(false);
  expect(isTravelling(s)).toBe(false);
  expect(s.spiritStones).toBe(stones);
  expect(s.action).toEqual(action);
  if (action?.type === 'combat') expect(s.combat).not.toBeNull();
}

describe('setting out on a road', () => {
  it('is open from meditation, and open again when you arrive still meditating', () => {
    const game = newGame();
    const s = game.state;
    game.meditate();
    expect(s.action).toEqual({ type: 'meditate' });

    expect(travelBlocker(s, NEXT_DOOR)).toBeNull();
    expect(travelTo(game, NEXT_DOOR)).toBe(true);
    expect(isTravelling(s)).toBe(true);
    expect(s.action).toEqual({ type: 'meditate' });

    s.time.worldSec += DAY_REAL_SEC * (roadDaysTo(s, NEXT_DOOR) + 0.01);
    tickTravel(game);
    expect(isTravelling(s)).toBe(false);
    expect(currentRegionId(s)).toBe(NEXT_DOOR);
    // The road leaves you meditating, which used to refuse the next leg.
    expect(s.action).toEqual({ type: 'meditate' });

    const onward = REGION_MAP_BY_ID[NEXT_DOOR].neighbours.filter((id) => REGION_MAP_BY_ID[id].realmReq <= s.player.realm);
    expect(onward).toContain(HOME_REGION);
    for (const id of onward) expect(travelBlocker(s, id), id).toBeNull();
    expect(travelTo(game, HOME_REGION)).toBe(true);
  });

  it('is still refused in a fight', () => {
    const game = newGame();
    // The helper raises the realm by hand, which leaves vitality at a mortal's: too wounded to fight.
    game.state.player.hp = playerStats(game.state, game.mods()).maxHp;
    game.startCombat(HOME_REGION, REGIONS.find((r) => r.id === HOME_REGION)!.monsters[0]);
    expect(game.state.action?.type).toBe('combat');
    expect(game.state.combat).not.toBeNull();
    expectRefused(game);
  });

  it('is still refused in a craft, yours or the queue\'s', () => {
    const actionId = Object.keys(SKILL_ACTIONS)[0];
    const game = newGame();
    game.state.action = { type: 'skill', actionId, progressSec: 2 };
    expectRefused(game);
    game.state.action = { type: 'skill', actionId, progressSec: 2, queued: true };
    expectRefused(game);
  });

  it('is still refused in tempering or soul work you started yourself', () => {
    const game = newGame();
    game.state.action = { type: 'temper', progressSec: 3 };
    expectRefused(game);
    game.state.action = { type: 'nurtureSoul' };
    expectRefused(game);
    game.state.action = { type: 'temper', progressSec: 3, queued: true };
    expectRefused(game);
  });

  it('is still refused behind a sealed door, where you meditate too', () => {
    const game = newGame();
    game.state.seclusion.termId = 'short';
    game.state.action = { type: 'meditate' };
    expectRefused(game, /door is sealed/);
  });

  it('is open from the default activity, which is taken up again on arrival', () => {
    const game = newGame();
    const s = game.state;
    s.action = { type: 'temper', progressSec: 3, idle: true };
    expect(travelBlocker(s, NEXT_DOOR)).toBeNull();
    expect(travelTo(game, NEXT_DOOR)).toBe(true);
    // On the road only qi circulates; the mark is what brings the default back at the far end.
    expect(s.action).toEqual({ type: 'meditate', idle: true });
  });

  it('does not stop a queue: its hours of meditation keep counting on the road', () => {
    const game = newGame();
    const s = game.state;
    expect(game.queueTimed('meditate', 1)).toBe(true);
    game.runQueue();
    expect(queueRunning(s)).toBe(true);

    expect(travelTo(game, NEXT_DOOR)).toBe(true);
    expect(s.action).toEqual({ type: 'meditate', queued: true });
    expect(queueRunning(s)).toBe(true);
    expect(s.activityQueue).toHaveLength(1);
  });

  it('does not stop a queue that is waiting its turn', () => {
    const game = newGame();
    const s = game.state;
    expect(game.queueTimed('nurtureSoul', 1)).toBe(true);
    // The queue waiting for a job it cannot start yet, filling in meanwhile.
    for (const waiting of [
      { type: 'meditate', queued: true, idle: true },
      { type: 'temper', progressSec: 3, queued: true, idle: true },
    ] as const) {
      s.map.travellingTo = null;
      s.action = { ...waiting };
      expect(queueWaiting(s)).toBe(true);
      expect(travelTo(game, NEXT_DOOR)).toBe(true);
      expect(s.action).toEqual({ type: 'meditate', queued: true, idle: true });
      expect(queueWaiting(s)).toBe(true);
      expect(s.activityQueue).toHaveLength(1);
    }
  });
});

describe.each([2, 3])('gathering where %i things grow', (count) => {
  it('turns each of them up about as often as the others', () => {
    const region = REGION_MAP.find((r) => r.natives.length === count && new Set(r.natives.map((n) => n.itemId)).size === count)!;
    expect(region, `no region with ${count} natives`).toBeTruthy();

    for (const seed of [1, 41, 977]) {
      const game = newGame(seed);
      const s = game.state;
      s.map.regionId = region.id;
      const before = region.natives.map((n) => itemCount(s, n.itemId));
      for (let i = 0; i < 60_000; i++) regionGatherBonus(game);
      const finds = region.natives.map((n, i) => (itemCount(s, n.itemId) - before[i]) / n.qty);
      const total = finds.reduce((a, b) => a + b, 0);
      // About one swing in eight finds something.
      expect(total).toBeGreaterThan(6_000);
      expect(total).toBeLessThan(8_400);
      for (const [i, n] of finds.entries()) {
        expect(Math.abs(n / total - 1 / count), `${region.id} seed ${seed}: ${region.natives[i].itemId} is ${((n / total) * 100).toFixed(1)}% of finds`).toBeLessThan(0.03);
      }
    }
  });
});
