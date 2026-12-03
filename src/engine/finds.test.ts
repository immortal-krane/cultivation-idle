import { describe, expect, it } from 'vitest';
import { CUTS, GHOST_LOTS, MASTER_WAIT_DAYS, ROUGH_STONES } from '../data/finds';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import {
  arenaBlocker,
  ghostLots,
  graveBlocker,
  gravesHere,
  lookInside,
  masterBlocker,
  openSealBlocker,
  roughStones,
  sealBlocker,
  sealPlan,
  sealStillHeld,
  sealWaiting,
  tickFinds,
} from './systems/finds';
import { stonesPerKill } from './systems/map';
import { endLife, rebirthState } from './systems/legacy';

// Roadmap stage 57, Release 3: things to find.

function game(realm = 3): Game {
  const g = new Game(createInitialState(31, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.save = () => {};
  g.state.player.realm = realm;
  g.state.player.hp = 1e15;
  return g;
}

function reborn(g: Game): Game {
  endLife(g, 'voluntary');
  const next = new Game(rebirthState(g.state)!, 'test');
  next.save = () => {};
  return next;
}

describe('stone gambling', () => {
  it('bought blind it pays back a little less than it costs', () => {
    const total = CUTS.reduce((n, c) => n + c.weight, 0);
    const ev = CUTS.reduce((n, c) => n + (c.weight / total) * c.mult, 0);
    expect(ev).toBeGreaterThan(0.9);
    expect(ev).toBeLessThan(1);
  });

  it('three rough stones a day in a market, the same all day; a cut one is gone', () => {
    const g = game();
    g.state.map.regionId = 'azureFoothills';
    const a = roughStones(g.state);
    expect(a).toHaveLength(ROUGH_STONES);
    expect(roughStones(g.state).map((x) => x.cut)).toEqual(a.map((x) => x.cut));
    g.state.spiritStones = 1e9;
    expect(g.buyAndCut(a[0].id)).toBe(true);
    expect(roughStones(g.state)).toHaveLength(ROUGH_STONES - 1);
  });

  it('a keen enough sense sees inside, a dull one does not', () => {
    const g = game(0);
    g.state.map.regionId = 'redDust';
    const stone = roughStones(g.state)[0];
    expect(lookInside(g.state, stone)).toBeNull();
    g.state.player.realm = 6;
    expect(lookInside(g.state, stone)).toBe(CUTS.find((c) => c.id === stone.cut)!.seen);
  });
});

describe('hidden masters', () => {
  it('a year waited in their land teaches; leaving ends the wait', () => {
    const g = game();
    g.state.map.regionId = 'southernWilds';
    expect(g.waitOnMaster('southernWilds')).toBe(true);
    g.state.map.regionId = 'kunlun';
    g.simulate(0.1, 0.1);
    expect(g.state.finds.waiting).toBeNull();
    g.state.map.regionId = 'southernWilds';
    g.waitOnMaster('southernWilds');
    g.state.time.worldSec += DAY_REAL_SEC * MASTER_WAIT_DAYS;
    g.simulate(0.1, 0.1);
    expect(g.state.finds.masters).toContain('southernWilds');
    expect(masterBlocker(g.state, 'southernWilds')).toMatch(/taught you/);
  });

  it('a challenge lost sends you away for a season', () => {
    const g = game();
    g.state.map.regionId = 'cloudpiercer';
    g.state.player.hp = 10;
    expect(g.challengeMaster('cloudpiercer')).toBe(false);
    expect(masterBlocker(g.state, 'cloudpiercer')).toMatch(/will not see you/);
  });
});

describe('graves and the bloodline’s seal', () => {
  it('a life leaves a grave where it ended, opened by a later life of its realm', () => {
    const g = game(5);
    g.state.map.regionId = 'kunlun';
    g.state.spiritStones = 100_000;
    g.state.bank.spirit_grass = 400;
    const next = reborn(g);
    const grave = gravesHere(next.state, 'kunlun')[0];
    expect(grave.stones).toBe(10_000);
    expect(grave.realm).toBe(5);
    next.state.map.regionId = 'kunlun';
    expect(graveBlocker(next.state, grave)).toMatch(/answers only/);
    next.state.player.realm = 5;
    const before = next.state.spiritStones;
    expect(next.openGrave(grave.life)).toBe(true);
    expect(next.state.spiritStones - before).toBe(10_000);
    expect(gravesHere(next.state, 'kunlun')).toHaveLength(0);
  });

  it('a clan seals up to half for the next of its blood, opened at the realm sealed in', () => {
    const g = game(4);
    g.state.spiritStones = 1000;
    expect(sealBlocker(g.state, 100)).toMatch(/clan/);
    g.state.clan = { ...g.state.clan, founded: true, name: 'Feng', seat: 'azureFoothills' };
    expect(sealBlocker(g.state, 600)).toMatch(/half/);
    expect(g.sealInheritance(500)).toBe(true);
    expect(sealBlocker(g.state, 10)).toMatch(/already/);
    g.state.legacy.clanLine = { name: 'Feng', seat: 'azureFoothills', tier: 0 };
    const next = reborn(g);
    expect(sealWaiting(next.state)!.stones).toBe(500);
    // Released realm by realm (Aaru, Legion): a part at birth, a part at each realm, the rest at realm 4.
    const plan = sealPlan(sealWaiting(next.state)!);
    expect(plan.map((p) => p.realm)).toEqual([0, 1, 2, 3, 4]);
    expect(plan.reduce((a, p) => a + p.stones, 0)).toBe(500);
    const start = next.state.spiritStones;
    let got = 0;
    for (let realm = 0; realm <= 4; realm++) {
      next.state.player.realm = realm;
      const before = next.state.spiritStones;
      tickFinds(next);
      expect(next.state.spiritStones - before).toBe(plan[realm].stones);
      got += plan[realm].stones;
      if (realm < 4) {
        expect(openSealBlocker(next.state)).toMatch(/next part opens at/);
        expect(sealStillHeld(next.state).held).toBe(500 - got);
      }
    }
    expect(next.state.spiritStones - start).toBe(500);
    expect(sealWaiting(next.state)).toBeNull();
  });

  it('a seal: a tenth at birth, the rest by the play each realm is worth, never shrinking, none lost', () => {
    const plan = sealPlan({ stones: 1_000_000, realm: 6 });
    expect(plan.reduce((a, p) => a + p.stones, 0)).toBe(1_000_000);
    expect(plan[0].stones).toBe(100_000);
    for (let r = 2; r <= 6; r++) expect(plan[r].stones).toBeGreaterThanOrEqual(plan[r - 1].stones);
    // Sized by stones per kill where they rise: a realm worth more play gets more.
    expect(plan[4].stones / plan[1].stones).toBeCloseTo(stonesPerKill(4) / stonesPerKill(1), 1);
  });

  it('lost recipes are known again, and a sect risen in remembers you', () => {
    const g = game(4);
    g.state.roads.recipes = ['someRecipe'];
    g.state.sect = { ...g.state.sect, id: 'azureCloud', rank: 3, totalContribution: 1000 };
    const next = reborn(g);
    expect(next.state.roads.recipes).toContain('someRecipe');
    expect(next.state.legacy.inheritance.sectLine).toMatchObject({ id: 'azureCloud', total: 1000 });
  });
});

describe('the World Below', () => {
  it('the Ghost Market has four lots a day below, the last contested; nothing above', () => {
    const g = game(4);
    g.state.map.regionId = 'azureFoothills';
    expect(ghostLots(g.state)).toHaveLength(0);
    g.state.map.regionId = 'ghostGateHollow';
    const lots = ghostLots(g.state);
    expect(lots).toHaveLength(GHOST_LOTS);
    expect(lots.at(-1)!.contested).toBe(true);
    expect(lots.at(-1)!.price).toBeLessThan(lots[0].price * 10);
  });

  it('the arena is fought once a week', () => {
    const g = game(4);
    g.state.map.regionId = 'ghostGateHollow';
    expect(arenaBlocker(g.state)).toBeNull();
    expect(g.fightArena()).toBe(true);
    expect(arenaBlocker(g.state)).toMatch(/this week/);
    g.state.time.worldSec += DAY_REAL_SEC * 7;
    g.state.player.hp = 1e15;
    expect(arenaBlocker(g.state)).toBeNull();
  });
});

describe('save', () => {
  it('a save from before has nothing found and nothing inherited', () => {
    const raw = JSON.parse(serialize(game().state));
    delete raw.finds;
    delete raw.legacy.inheritance;
    raw.version = 145;
    const out = upgradeRaw(raw);
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.finds.masters).toEqual([]);
    expect(out.legacy.inheritance.graves).toEqual([]);
  });
});
