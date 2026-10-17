import { describe, expect, it } from 'vitest';
import { CORE_STEPS, FOUNDATION_STEPS, REFINE_RETRY_MS } from '../data/dantianRefining';
import { ITEMS } from '../data/items';
import { CORE_GRADES, FOUNDATION_GRADES } from '../data/realms';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { refineBlocker, refineStep, refineStones, refineTrial } from './systems/dantianRefining';

// Refining the Foundation and the Golden Core (data/dantianRefining.ts), as the owner chose: hours
// of refining in the meditation slot, then a trial; a failure spends the materials, loses the
// refining and leaves a day's injury and wait; and both can reach the very top.

function game(realm: number, foundation: string | null, core: string | null = null): Game {
  const g = new Game(createInitialState(23, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.ageYears = 30;
  g.state.player.foundationGrade = foundation;
  g.state.player.coreGrade = core;
  return g;
}

/** Everything the step's trial asks for, and the refining done. */
function readyForTrial(g: Game, target: 'foundation' | 'core') {
  const step = refineStep(g.state, target)!;
  for (const i of step.items) g.state.bank[i.itemId] = (g.state.bank[i.itemId] ?? 0) + i.qty;
  g.state.spiritStones += refineStones(step);
  g.startRefining(target);
  g.state.dantianWork.progress = step.refineSec;
}

describe('the steps', () => {
  it('climb every grade to the very top, one at a time, asking for real materials', () => {
    const foundation = FOUNDATION_GRADES.map((f) => f.id);
    for (let i = 0; i < foundation.length - 1; i++) expect(FOUNDATION_STEPS[foundation[i]]?.to).toBe(foundation[i + 1]);
    expect(FOUNDATION_STEPS.heavenly).toBeUndefined();
    const core = CORE_GRADES.map((c) => c.id).reverse();
    for (let i = 0; i < core.length - 1; i++) expect(CORE_STEPS[core[i]]?.to).toBe(core[i + 1]);
    expect(CORE_STEPS.flawless).toBeUndefined();
    for (const step of [...Object.values(FOUNDATION_STEPS), ...Object.values(CORE_STEPS)]) {
      for (const i of step.items) expect(ITEMS[i.itemId], i.itemId).toBeDefined();
    }
  });

  it('get harder as they climb: longer, later, and less likely', () => {
    const steps = Object.values(CORE_STEPS);
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i].refineSec).toBeGreaterThanOrEqual(steps[i - 1].refineSec);
      expect(steps[i].realmReq).toBeGreaterThanOrEqual(steps[i - 1].realmReq);
      expect(steps[i].baseChance).toBeLessThanOrEqual(steps[i - 1].baseChance);
    }
    expect(CORE_STEPS.grade1.cap).toBeLessThan(0.5);
    expect(FOUNDATION_STEPS.perfect.cap).toBeLessThanOrEqual(0.5);
  });
});

describe('refining', () => {
  it('takes the meditation slot, fills, and then waits for its trial', () => {
    const g = game(3, 'flawed', 'grade5');
    g.startRefining('foundation');
    expect(g.state.action?.type).toBe('refineDantian');
    g.simulate(FOUNDATION_STEPS.flawed.refineSec + 60, 10);
    expect(g.state.dantianWork.progress).toBe(FOUNDATION_STEPS.flawed.refineSec);
    expect(g.state.action?.type).toBe('meditate');
  });

  it('asks for the realm the step names, and nothing before the grade has formed', () => {
    expect(refineBlocker(game(2, 'standard').state, 'foundation')).toMatch(/asks for/);
    expect(refineBlocker(game(2, 'cracked').state, 'core')).toMatch(/not formed/);
    expect(refineBlocker(game(17, 'heavenly', 'flawless').state, 'core')).toMatch(/highest/);
  });

  it('turning to the other part lets go of the refining done', () => {
    const g = game(4, 'flawed', 'grade7');
    g.startRefining('foundation');
    g.simulate(600, 10);
    expect(g.state.dantianWork.progress).toBeGreaterThan(0);
    g.startRefining('core');
    expect(g.state.dantianWork).toMatchObject({ target: 'core', progress: 0 });
  });
});

describe('the trial', () => {
  it('a pass raises the grade one step, and spends what it asks for', () => {
    const g = game(4, 'flawed', 'grade9');
    g.state.circulation.purity = 100;
    g.state.circulation.flaws = 0;
    g.state.player.daoHeart = 100;
    readyForTrial(g, 'core');
    const trial = refineTrial(g)!;
    expect(trial.ready).toBe(true);
    expect(trial.chance).toBeGreaterThan(0.75);
    let r = null;
    for (let i = 0; i < 40 && !r?.ok; i++) {
      if (r && !r.ok) {
        g.state.dantianWork.retryAt = 0;
        readyForTrial(g, 'core');
      }
      r = g.attemptRefining();
    }
    expect(r?.ok).toBe(true);
    expect(g.state.player.coreGrade).toBe('grade8');
    expect(g.state.dantianWork).toMatchObject({ target: null, progress: 0 });
    expect(g.state.bank.golden_essence_ore ?? 0).toBe(0);
  });

  it('a fail spends the materials, loses the refining, and leaves a day hurt and waiting; the grade holds', () => {
    const g = game(11, 'perfect', 'grade1');
    g.state.circulation.purity = 0;
    g.state.circulation.flaws = 9;
    g.state.player.daoHeart = 0;
    readyForTrial(g, 'core');
    expect(refineTrial(g)!.chance).toBe(0.02);
    let r = g.attemptRefining();
    for (let i = 0; i < 10 && r?.ok; i++) {
      g.state.player.coreGrade = 'grade1';
      readyForTrial(g, 'core');
      r = g.attemptRefining();
    }
    expect(r?.ok).toBe(false);
    expect(g.state.player.coreGrade).toBe('grade1');
    expect(g.state.dantianWork.progress).toBe(0);
    expect(g.state.dantianWork.retryAt).toBeGreaterThan(Date.now() + REFINE_RETRY_MS - 60_000);
    expect(g.state.buffs.find((b) => b.id === 'dantianBacklash')?.modifiers[0]).toMatchObject({ key: 'cultivationPct', value: -20 });
    expect(refineBlocker(g.state, 'core')).toMatch(/settling/);
  });

  it('cannot be faced without its materials', () => {
    const g = game(3, 'cracked');
    g.startRefining('foundation');
    g.state.dantianWork.progress = FOUNDATION_STEPS.cracked.refineSec;
    expect(refineTrial(g)!.reason).toMatch(/Needs/);
    expect(g.attemptRefining()).toBeNull();
    expect(g.state.player.foundationGrade).toBe('cracked');
  });
});

describe('a save from before', () => {
  it('is refining nothing', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 51;
    delete raw.dantianWork;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.dantianWork).toEqual({ target: null, progress: 0, retryAt: 0 });
  });
});
