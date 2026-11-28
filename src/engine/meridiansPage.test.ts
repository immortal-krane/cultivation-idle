import { describe, expect, it } from 'vitest';
import { HEAVENLY_GATES, IMMORTAL_GATES, MINOR_BENEFITS, REFINE_MAX, REFINE_REALMS, ROUTES } from '../data/cycles';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { addRefinePressure, gateRequirements, keptPressure, lowestRefinable, refineBlocker, refineCost, refinedRank } from './systems/gates';

// The Meridians pass: the Immortal Gates, refining acupoints, the later routes.

function game(realm = 9): Game {
  const g = new Game(createInitialState(31, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  return g;
}

describe('the Immortal Gates', () => {
  it('go on from the eight to Dao Ancestor, each behind the one before', () => {
    expect(HEAVENLY_GATES).toHaveLength(8);
    expect(IMMORTAL_GATES.length).toBeGreaterThanOrEqual(8);
    expect(IMMORTAL_GATES[0].requiresMajor).toEqual(['primordial']);
    for (let i = 1; i < IMMORTAL_GATES.length; i++) {
      expect(IMMORTAL_GATES[i].requiresMajor).toEqual([IMMORTAL_GATES[i - 1].id]);
      expect(IMMORTAL_GATES[i].realmReq).toBeGreaterThan(IMMORTAL_GATES[i - 1].realmReq);
    }
    expect(IMMORTAL_GATES.at(-1)!.realmReq).toBe(17);
    const g = game(5);
    expect(gateRequirements(g.state, IMMORTAL_GATES[0]).find((r) => r.label.includes('Primordial'))!.met).toBe(false);
  });
});

describe('refining acupoints', () => {
  it('goes straight on to the next rank, as far as your realm allows (O_foR_LiL_olD)', () => {
    const g = game(17);
    const point = 'tanzhong';
    g.state.circulation.opened.push(point);
    g.startRefine(point);
    for (let r = 0; r < REFINE_MAX; r++) {
      expect(g.state.gates.refining?.point, `rank ${r}`).toBe(point);
      addRefinePressure(g, refineCost(g.state, point));
    }
    expect(refinedRank(g.state, point)).toBe(REFINE_MAX);
    expect(g.state.gates.refining).toBeNull();
  });

  it('a rank at a time with the later realms, never failing, each rank the point’s bonus again', () => {
    const g = game(4);
    const point = 'tanzhong';
    g.state.circulation.opened.push(point);
    expect(refineBlocker(g.state, point)).toMatch(/opens at/);
    g.state.player.realm = REFINE_REALMS[0];
    expect(refineBlocker(g.state, point)).toBeNull();
    const before = g.mods().cultivationPct;
    g.startRefine(point);
    addRefinePressure(g, refineCost(g.state, point));
    expect(refinedRank(g.state, point)).toBe(1);
    expect(g.state.gates.refining).toBeNull();
    g.invalidate();
    const each = MINOR_BENEFITS[point].find((m) => m.key === 'cultivationPct')!.value;
    expect(g.mods().cultivationPct).toBeCloseTo(before + each, 5);
    expect(refineBlocker(g.state, point)).toMatch(/opens at/);
    g.state.player.realm = 17;
    for (let r = 1; r < REFINE_MAX; r++) {
      g.startRefine(point);
      addRefinePressure(g, refineCost(g.state, point));
    }
    expect(refinedRank(g.state, point)).toBe(REFINE_MAX);
    expect(refineBlocker(g.state, point)).toMatch(/as far as it goes/);
  });

  it('takes its share of the laps only while no gate is under assault', () => {
    const g = game(REFINE_REALMS[0]);
    g.state.circulation.opened = [...new Set([...g.state.circulation.opened, 'qihai', 'huiyin', 'mingmen', 'jiaji', 'dazhui', 'baihui', 'yintang', 'tanzhong'])];
    g.startRefine('tanzhong');
    g.meditate();
    g.simulate(30, 1);
    expect(g.state.gates.refining!.pressure).toBeGreaterThan(0);
    const p = g.state.gates.refining!.pressure;
    g.state.gates.assault = { target: 'weilu', pressure: 0 };
    g.simulate(30, 1);
    expect(g.state.gates.refining!.pressure).toBe(p);
  });

  it('keeps what you put in when you turn to another acupoint or stop (Blackshard, 2026-11-27)', () => {
    const g = game(REFINE_REALMS[0]);
    g.state.circulation.opened.push('tanzhong', 'yintang');
    g.startRefine('tanzhong');
    const half = Math.floor(refineCost(g.state, 'tanzhong') / 2);
    addRefinePressure(g, half);
    // A press on another acupoint: the first keeps its half.
    g.startRefine('yintang');
    expect(g.state.gates.refining).toEqual({ point: 'yintang', pressure: 0 });
    expect(keptPressure(g.state, 'tanzhong')).toBe(half);
    addRefinePressure(g, 10);
    // Back to the first: it goes on from its half, and the second keeps its ten.
    g.startRefine('tanzhong');
    expect(g.state.gates.refining).toEqual({ point: 'tanzhong', pressure: half });
    expect(keptPressure(g.state, 'tanzhong')).toBe(0);
    expect(keptPressure(g.state, 'yintang')).toBe(10);
    // Stopping keeps it too, and it survives a save.
    g.cancelRefine();
    expect(g.state.gates.refining).toBeNull();
    expect(keptPressure(g.state, 'tanzhong')).toBe(half);
    const back = upgradeRaw(JSON.parse(serialize(g.state)));
    expect(back.gates.refineKept.tanzhong).toBe(half);
    // The rest of the rank finishes it; nothing is left over to count twice.
    g.startRefine('tanzhong');
    addRefinePressure(g, refineCost(g.state, 'tanzhong') - half);
    expect(refinedRank(g.state, 'tanzhong')).toBe(1);
    expect(keptPressure(g.state, 'tanzhong')).toBe(0);
  });

  it('least refined first: each rank done, it moves to the acupoint furthest behind (Blackshard)', () => {
    const g = game(17);
    g.state.circulation.opened = ['tanzhong', 'yintang'];
    g.state.gates.refined = { tanzhong: 2 };
    g.setRefineLowest(true);
    // Switched on with nothing being refined, it starts on the one behind.
    expect(g.state.gates.refining?.point).toBe('yintang');
    addRefinePressure(g, refineCost(g.state, 'yintang'));
    addRefinePressure(g, refineCost(g.state, 'yintang'));
    // Level at rank 2 each: the first on the chart goes next, then the other, never one far ahead.
    expect(refinedRank(g.state, 'yintang')).toBe(2);
    const first = g.state.gates.refining!.point;
    addRefinePressure(g, refineCost(g.state, first));
    expect(g.state.gates.refining!.point).not.toBe(first);
    expect(lowestRefinable(g.state)).toBe(g.state.gates.refining!.point);
    // Switched off, it stays on the acupoint in hand, as before.
    g.setRefineLowest(false);
    const hand = g.state.gates.refining!.point;
    addRefinePressure(g, refineCost(g.state, hand));
    expect(g.state.gates.refining!.point).toBe(hand);
  });

  it('a save from before progress was kept has nothing waiting', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(5, 0)));
    delete raw.gates.refineKept;
    raw.version = 139;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.gates.refineKept).toEqual({});
  });
});

describe('the later routes', () => {
  it('trade rather than outrun: a little more qi, steadier and cleaner laps', () => {
    const macro = ROUTES.find((r) => r.id === 'macrocosmic')!;
    const later = ROUTES.filter((r) => r.realmReq > macro.realmReq);
    expect(later.length).toBe(3);
    for (const r of later) {
      expect(r.yield / macro.yield).toBeLessThan(1.2);
      expect(r.stability).toBeGreaterThan(macro.stability);
      expect(r.turbulence).toBeLessThan(macro.turbulence);
      expect(r.purity ?? 0).toBeGreaterThan(0);
    }
  });
});

describe('a save from before', () => {
  it('has no acupoint refined and nothing being refined', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 42;
    raw.gates = { opened: ['weilu'], assault: null };
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.gates).toEqual({ opened: ['weilu'], assault: null, refined: {}, refining: null, refineKept: {}, refineLowest: false, failed: {} });
  });
});
