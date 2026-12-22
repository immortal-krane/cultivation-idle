import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { newSimGame } from './balance/sim';
import { planBatch } from './systems/batchPlan';
import { planGathering } from './systems/puppetGather';
import { workerSlotCount } from './systems/puppets';
import { keyOf } from './systems/queueProjection';

// "Gather what this craft needs" (the owner's list, 2026-12-22).

/** A game with every worker slot open and a jade worker, which gathers anything, in the first `n`. */
function workshop(n: number) {
  const g = newSimGame(1);
  const s = g.state;
  s.player.realm = 6;
  for (const k of Object.keys(s.skills)) s.skills[k as keyof typeof s.skills].xp = 1e7;
  (s.abode.rooms as Record<string, number>).puppetWorkshop = 5;
  expect(workerSlotCount(s), 'slots to test with').toBeGreaterThanOrEqual(n);
  s.puppets.workers.forEach((w, i) => {
    w.puppet = i < n ? 'puppet_spiritJadeWorker' : null;
    w.actionId = null;
  });
  return g;
}

/** A recipe with an ingredient that is gathered for nothing. */
const gathered = new Set(Object.values(SKILL_ACTIONS).filter((a) => !a.inputs.length && !a.fishing && a.realmReq === undefined).flatMap((a) => a.outputs.map((o) => keyOf(o.itemId))));
const recipe = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'alchemy' && a.level < 30 && a.realmReq === undefined && a.inputs.length >= 2 && a.inputs.every((i) => gathered.has(keyOf(i.itemId))))!;

describe('puppets sent for what a batch is short of', () => {
  it('idle puppets go to the missing things, each to one the batch needs', () => {
    const g = workshop(2);
    const plan = planBatch(g.state, recipe.id, 50);
    const to = planGathering(g, plan);
    expect(to.posts.length).toBeGreaterThan(0);
    const missing = new Set(plan.lines.filter((l) => l.short > 0).map((l) => keyOf(l.itemId)));
    for (const p of to.posts) {
      expect(missing.has(p.itemId), ITEMS[p.itemId].name).toBe(true);
      expect(SKILL_ACTIONS[p.actionId].outputs.some((o) => keyOf(o.itemId) === p.itemId)).toBe(true);
    }
    expect(g.gatherForBatch(recipe.id, 50, 0)).toBe(to.posts.length);
    for (const p of to.posts) expect(g.state.puppets.workers[p.slot].actionId).toBe(p.actionId);
    // Asked again with everyone in place, nobody is moved.
    const again = planGathering(g, planBatch(g.state, recipe.id, 50));
    expect(again.posts).toEqual([]);
    expect(again.already).toBe(to.posts.length);
  });

  it('a puppet busy crafting is left alone, and one gathering something else is named before it moves', () => {
    const g = workshop(2);
    const s = g.state;
    const plan = planBatch(s, recipe.id, 50);
    const needed = new Set(plan.lines.map((l) => keyOf(l.itemId)));
    const other = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'mining' && !a.inputs.length && a.level === 1 && !a.outputs.some((o) => needed.has(keyOf(o.itemId))))!;
    s.puppets.workers[0].puppet = 'puppet_furnaceTender';
    s.puppets.workers[0].actionId = recipe.id;
    s.puppets.workers[1].actionId = other.id;
    const { posts } = planGathering(g, plan);
    expect(posts.map((p) => p.slot)).toEqual([1]);
    expect(posts[0].from).toBe(other.id);
  });

  it('with too few puppets, what nobody is free for is not called impossible', () => {
    const g = workshop(1);
    const plan = planBatch(g.state, recipe.id, 50);
    const missing = new Set(plan.lines.filter((l) => l.short > 0).map((l) => keyOf(l.itemId)));
    const to = planGathering(g, plan);
    expect(to.posts.length).toBe(1);
    expect(to.waiting.length).toBe(missing.size - 1);
    expect(to.left).toEqual([]);
  });
});
