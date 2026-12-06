import { describe, expect, it } from 'vitest';
import { MASTERED_COMPREHENSION } from '../data/crafting';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { canMakeNow, projectQueue, runsAt } from './systems/batchPlan';
import { haveForCost } from './systems/inventory';
import { canPerform, effectiveInterval } from './systems/skills';
import { xpForLevel } from './xp';

// The idle audit (2026-12-06): three queue bugs reproduced with the real engine, each kept here as it
// was found, beside the case that still has to work.

const HIDDEN = SKILL_ACTIONS.hidden_toad_breath_pill;
const HEALING = SKILL_ACTIONS.brew_minor_healing;
const compXp = (level: number) => Math.ceil(xpForLevel(level) / 4);

function game() {
  const g = newSimGame(4);
  for (const k of Object.keys(g.state.bank)) delete g.state.bank[k];
  g.state.skills.alchemy.xp = xpForLevel(20);
  return g;
}

describe('a hidden recipe not yet found', () => {
  it('is never forecast: the queue and the craft both refuse it', () => {
    const g = game();
    const s = g.state;
    expect(HIDDEN).toBeDefined();
    for (const i of HIDDEN.inputs) s.bank[i.itemId] = i.qty * 5;
    expect(canPerform(s, HIDDEN)).toMatchObject({ ok: false, reason: 'A hidden recipe you have not found' });
    expect(canMakeNow(s, HIDDEN)).toBe(false);
    g.queueCraft(HIDDEN.id, 1);
    const p = projectQueue(s);
    expect(p.pool.get('toad_breath_pill') ?? 0).toBe(0);
    expect(p.uncertain.has('toad_breath_pill')).toBe(true);
  });

  it('once found, is forecast like any other', () => {
    const g = game();
    const s = g.state;
    (s.legacy.hiddenFound ??= []).push(HIDDEN.id);
    for (const i of HIDDEN.inputs) s.bank[i.itemId] = i.qty * 5;
    expect(canMakeNow(s, HIDDEN)).toBe(true);
    g.queueCraft(HIDDEN.id, 1);
    expect(projectQueue(s).pool.get('toad_breath_pill')).toBe(1);
  });
});

describe('a mastered recipe with a stock goal', () => {
  it('stops after the first of its pair when that already holds enough', () => {
    const g = game();
    const s = g.state;
    s.skills.alchemy.comprehension[HEALING.id] = compXp(MASTERED_COMPREHENSION);
    s.bank.spirit_grass = 20;
    s.bank.dew_lotus = 10;
    g.queueCraft(HEALING.id, 10, { until: 2 });
    g.runQueue();
    g.simulate(effectiveInterval(g, HEALING) + 0.01, 0.05);
    expect(haveForCost(s, 'minor_healing_pill')).toBe(2);
    expect(s.activityQueue).toHaveLength(0);
  });

  it('still makes two at a time when the goal wants both', () => {
    const g = game();
    const s = g.state;
    s.skills.alchemy.comprehension[HEALING.id] = compXp(MASTERED_COMPREHENSION);
    s.bank.spirit_grass = 20;
    s.bank.dew_lotus = 10;
    g.queueCraft(HEALING.id, 10, { until: 8 });
    g.runQueue();
    g.simulate(effectiveInterval(g, HEALING) + 0.01, 0.05);
    expect(haveForCost(s, 'minor_healing_pill')).toBe(4);
  });
});

describe('a batch that can be ruined', () => {
  it('Fierce fire: its runs are still attempts, but what they make is not counted on', () => {
    const g = game();
    const s = g.state;
    s.bank.spirit_grass = 2;
    s.bank.dew_lotus = 1;
    s.crafting.fireMode = 'fierce';
    g.queueCraft(HEALING.id, 1);
    const p = projectQueue(s);
    expect(p.pool.get('minor_healing_pill') ?? 0).toBe(0);
    expect(p.uncertain.has('minor_healing_pill')).toBe(true);
    // The one attempt is still planned, and spends what it spends.
    expect(runsAt(s, 0)?.affordable).toBe(1);
    expect(p.pool.get('spirit_grass') ?? 0).toBe(0);
  });

  it('Steady fire: the same batch is counted as sure', () => {
    const g = game();
    const s = g.state;
    s.bank.spirit_grass = 2;
    s.bank.dew_lotus = 1;
    s.crafting.fireMode = 'steady';
    g.queueCraft(HEALING.id, 1);
    expect(projectQueue(s).pool.get('minor_healing_pill')).toBe(2);
  });
});

describe('a craft waiting its turn', () => {
  const QI = SKILL_ACTIONS.brew_qi_gathering;
  // Minor Healing (2 Spirit Grass, 1 Dew Lotus) ×5 waits for Dew Lotus; Qi Gathering (3 Spirit Grass) is behind it.
  function queued(grass: number) {
    const g = game();
    const s = g.state;
    s.bank.spirit_grass = grass;
    g.queueCraft(HEALING.id, 5);
    g.queueCraft(QI.id, 3);
    g.runQueue();
    return g;
  }

  it('keeps what it still needs from the craft behind it (idle audit, Phase 3 row 2)', () => {
    const g = queued(10);
    const s = g.state;
    expect(s.action?.type).not.toBe('skill');
    expect(s.activityQueue.find((j) => j.kind === 'craft' && j.actionId === QI.id)?.waiting).toMatch(/^Spirit Grass is set aside for .+, which waits its turn$/);
    expect(haveForCost(s, 'spirit_grass')).toBe(10);
    // The lotus comes: the first craft starts, with all its grass.
    s.bank.dew_lotus = 5;
    g.runQueue();
    expect(s.action).toMatchObject({ type: 'skill', actionId: HEALING.id });
  });

  it('lets the craft behind it go on when there is enough for both', () => {
    const g = queued(19);
    expect(g.state.action).toMatchObject({ type: 'skill', actionId: QI.id });
  });
});
