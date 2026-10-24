import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_BY_ID } from '../data/achievements';
import { MONSTERS, REGIONS } from '../data/combat';
import { BURST, HUNTING_GROUNDS, STRIKE_SEC } from '../data/hunt';
import { REGION_MAP } from '../data/map';
import { Game } from './game';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { blowAt, killExperience, killSpoils } from './systems/combat';
import { burstCost, huntBlocker } from './systems/hunt';

// M19.6: hunting by hand. See docs/SPEC.md (M19) and data/hunt.ts.

function newGame(seed = 23): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Hunter',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }, { element: 'earth', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return game;
}

describe('the hunting grounds', () => {
  it('give every region two grounds, and put every monster it has in one of them', () => {
    for (const r of REGION_MAP) {
      const grounds = HUNTING_GROUNDS.filter((g) => g.regionId === r.id);
      expect(grounds, r.id).toHaveLength(2);
      const roaming = grounds.flatMap((g) => [...g.monsters, ...(g.king ? [g.king] : [])]);
      expect(roaming.sort(), `${r.id}: what can be hunted idle is what can be hunted on foot`).toEqual([...REGIONS.find((x) => x.id === r.id)!.monsters].sort());
      // The far ground has the king; the near one has none.
      expect(grounds.filter((g) => g.king)).toHaveLength(1);
    }
  });

  it('put the lesser creatures near the town and the stronger far out', () => {
    for (const r of REGION_MAP) {
      const [near, far] = HUNTING_GROUNDS.filter((g) => g.regionId === r.id).sort((a, b) => a.dist - b.dist);
      const top = (ids: string[]) => Math.max(...ids.map((id) => MONSTERS[id].realm * 10 + MONSTERS[id].stage));
      expect(top(near.monsters), r.id).toBeLessThanOrEqual(top(far.monsters));
      expect(far.king).toBeDefined();
    }
  });
});

describe('a blow by hand', () => {
  it('is the idle strike, in proportion: the same over a minute', () => {
    const a = newGame(7);
    const b = newGame(7);
    const stats = playerStats(a.state, a.mods());
    const mult = STRIKE_SEC / Math.max(STRIKE_SEC, stats.attackIntervalSec);
    const wolf = MONSTERS.greyWolf;
    for (let i = 0; i < 40; i++) {
      // The same roll, by the idle formula at that share, and by hand.
      const idle = blowAt(a, wolf, mult);
      const hand = b.huntStrike('greyWolf')!;
      expect(hand).toEqual(idle);
    }
    expect(mult).toBeLessThanOrEqual(1);
  });

  it('bursts for BURST.mult strikes, paid in qi, and not without it', () => {
    const a = newGame(9);
    const b = newGame(9);
    const stats = playerStats(a.state, a.mods());
    const mult = (STRIKE_SEC / Math.max(STRIKE_SEC, stats.attackIntervalSec)) * BURST.mult;
    b.state.player.qi = stats.maxQi;
    const idle = blowAt(a, MONSTERS.greyWolf, mult);
    expect(b.huntStrike('greyWolf', true)).toEqual(idle);
    expect(b.state.player.qi).toBe(stats.maxQi - burstCost(b));
    b.state.player.qi = burstCost(b) - 1;
    expect(b.huntStrike('greyWolf', true)).toBeNull();
    expect(b.state.player.qi).toBe(burstCost(b) - 1);
  });

  it('is only at what lives where you stand, and not on the road', () => {
    const game = newGame();
    expect(huntBlocker(game.state, 'greyWolf')).toBeNull();
    expect(game.huntStrike('frostWolf')).toBeNull();
    expect(huntBlocker(game.state, 'frostWolf')).toMatch(/Nothing like that lives/);
    game.state.map.travellingTo = 'blackwindMarsh';
    expect(game.huntStrike('greyWolf')).toBeNull();
    expect(game.huntKill('greyWolf')).toBeNull();
  });
});

describe('its blow, and being driven off', () => {
  it('takes your health, and at none leaves you standing on one point, doing whatever you were', () => {
    const game = newGame();
    const s = game.state;
    s.action = { type: 'meditate' };
    s.player.hp = 1e9;
    let hits = 0;
    for (let i = 0; i < 30; i++) {
      const before = s.player.hp;
      const r = game.huntStruck('moonshadowWolfKing')!;
      if (r.hit) {
        hits++;
        expect(before - s.player.hp).toBe(r.amount);
      }
    }
    expect(hits).toBeGreaterThan(0);
    s.player.hp = 1;
    let r = game.huntStruck('moonshadowWolfKing')!;
    while (!r.hit) r = game.huntStruck('moonshadowWolfKing')!;
    expect(r.fell).toBe(true);
    expect(s.player.hp).toBe(1);
    expect(s.stats.huntDefeats).toBe(1);
    // The idle life goes on: a defeat on foot does not stop what you were doing.
    expect(s.action).toEqual({ type: 'meditate' });
  });
});

describe('a kill by hand', () => {
  it('pays exactly what an idle kill pays', () => {
    const a = newGame(31);
    const b = newGame(31);
    const wolf = MONSTERS.greyWolf;
    killExperience(a, wolf);
    killSpoils(a, wolf);
    const got = b.huntKill('greyWolf')!;
    expect(b.state.spiritStones).toBe(a.state.spiritStones);
    expect(b.state.bank).toEqual(a.state.bank);
    expect(b.state.paths).toEqual(a.state.paths);
    expect(b.state.daos).toEqual(a.state.daos);
    expect(b.state.stats.kills).toBe(1);
    expect(b.state.stats.kill_greyWolf).toBe(1);
    expect(b.state.stats.huntKills).toBe(1);
    expect(got.stones).toBeGreaterThanOrEqual(wolf.spiritStones[0]);
  });

  it('counts a king brought down on foot, and only on foot', () => {
    const game = newGame();
    const s = game.state;
    // An idle kill of the king is a kill, but not a king hunted by hand.
    killExperience(game, MONSTERS.moonshadowWolfKing);
    expect(ACHIEVEMENT_BY_ID.regicide.progress(s)).toEqual([0, 1]);
    game.huntKill('moonshadowWolfKing');
    expect(s.stats.hunted_moonshadowWolfKing).toBe(1);
    expect(ACHIEVEMENT_BY_ID.regicide.progress(s)).toEqual([1, 1]);
    expect(ACHIEVEMENT_BY_ID.everyThrone.progress(s)).toEqual([1, HUNTING_GROUNDS.filter((g) => g.king).length]);
  });
});
