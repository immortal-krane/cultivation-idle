import { describe, expect, it } from 'vitest';
import { ACQUIRED_BY_ID, FUSED_BY_ID, gradeProgress, gradeTrialCost, sessionMaterials, TEMPER_SESSION_SEC } from '../data/physiques';
import type { Element } from '../data/types';
import { Game } from './game';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { acquiredModifierSources, attemptTrial, fusedModifierSource, progressPerSession, fusedProgressTarget, progressOf, sessionCost, tickTempering, trialPreview } from './systems/physique';

// A fused body keeps growing after fusion (Harimi, 2026-12-10): fusing early is never a mistake,
// and never a shortcut either.

function newGame(elements: Element[] = ['wood', 'fire']): Game {
  const game = new Game(createInitialState(4, 0), 'test');
  game.createCharacter({
    name: 'Smith',
    root: { grade: 'human', elements: elements.map((element) => ({ element, purity: 60 })) },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'quan',
  });
  game.state.action = null;
  game.state.player.realm = 9;
  return game;
}

/** Fire and Wood bodies at `grade`, fused into the Phoenix Body. */
function fusedAt(grade: number): Game {
  const g = newGame();
  for (const id of ['fireBody', 'woodBody']) {
    g.beginForging(id);
    g.state.physique.bodies.find((b) => b.id === id)!.stage = grade;
  }
  expect(g.fuseBodies('phoenixBody')).toBe(true);
  return g;
}

/** Every material a body's or the fused body's tempering would spend, by item. */
function stock(g: Game, n = 100000): void {
  const items = new Set<string>();
  for (const p of FUSED_BY_ID.phoenixBody.parents) for (const m of ACQUIRED_BY_ID[p].materials) items.add(m.itemId);
  for (let gr = 3; gr < 6; gr++) for (const c of gradeTrialCost(gr)) items.add(c.itemId);
  g.state.bank = Object.fromEntries([...items].map((i) => [i, n]));
}

/** Temper the fused body to its trial, counting what the sessions spent. */
function temperToTrial(g: Game): { sessions: number; spent: Record<string, number> } {
  const s = g.state;
  const spent: Record<string, number> = {};
  g.temper('phoenixBody');
  let sessions = 0;
  while (s.action?.type === 'temper' && sessions < 100000) {
    for (const m of sessionCost(s, 'phoenixBody')) spent[m.itemId] = (spent[m.itemId] ?? 0) + m.qty;
    s.player.hp = playerStats(s, g.mods()).maxHp;
    tickTempering(g, TEMPER_SESSION_SEC);
    sessions++;
  }
  return { sessions, spent };
}

/** Raise the fused body a grade: temper, then try the trial until it holds. */
function raise(g: Game): void {
  for (let i = 0; i < 50; i++) {
    temperToTrial(g);
    if (attemptTrial(g, 'phoenixBody')) return;
  }
  throw new Error('trial never held');
}

describe('fused bodies keep growing', () => {
  it('a fused body tempers on and passes trials to higher grades', () => {
    const g = fusedAt(3);
    stock(g);
    expect(g.state.physique.fusedGrade).toBe(3);
    temperToTrial(g);
    expect(progressOf(g.state, 'phoenixBody')).toBe(fusedProgressTarget(g.state));
    expect(trialPreview(g, 'phoenixBody').ready).toBe(true);
    raise(g);
    expect(g.state.physique.fusedGrade).toBe(4);
    expect(g.state.physique.fusedProgress).toBe(0);
  });

  it('fused at Grade 3 and raised to Grade 5 is exactly the one fused at Grade 5', () => {
    const early = fusedAt(3);
    stock(early);
    raise(early);
    raise(early);
    const late = fusedAt(5);
    expect(early.state.physique.fusedGrade).toBe(5);
    expect(fusedModifierSource(early.state)).toEqual(fusedModifierSource(late.state));
    // The whole of what the bodies give, not only the fused one's line. (Total stats differ a little
    // for an honest reason: the hours of tempering fed the Strength and Blood Daos.)
    expect(acquiredModifierSources(early.state)).toEqual(acquiredModifierSources(late.state));
  });

  it('a grade costs at least what both halves would have unfused', () => {
    const g = fusedAt(3);
    stock(g);
    const halves = FUSED_BY_ID.phoenixBody.parents.map((p) => ACQUIRED_BY_ID[p]);
    // Tempering asked: both halves' together.
    expect(fusedProgressTarget(g.state)).toBe(halves.reduce((n, d) => n + gradeProgress(d, 3), 0));
    // Sessions and materials: exactly each half's own sessions at its own materials, as unfused.
    const gain = progressPerSession(g);
    const { sessions, spent } = temperToTrial(g);
    const unfused: Record<string, number> = {};
    let unfusedSessions = 0;
    for (const d of halves) {
      const n = Math.ceil(gradeProgress(d, 3) / gain);
      unfusedSessions += n;
      for (const m of sessionMaterials(d, 3)) unfused[m.itemId] = (unfused[m.itemId] ?? 0) + m.qty * n;
    }
    expect(sessions).toBeGreaterThanOrEqual(unfusedSessions);
    for (const [item, qty] of Object.entries(unfused)) expect(spent[item] ?? 0).toBeGreaterThanOrEqual(qty);
    // The trial spends both halves' trial materials.
    const cost = trialPreview(g, 'phoenixBody').cost;
    for (const c of gradeTrialCost(3)) expect(cost.find((x) => x.itemId === c.itemId)?.qty).toBe(c.qty * 2);
  });
});
