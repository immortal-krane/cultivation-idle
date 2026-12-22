import { ITEMS } from '../../data/items';
import { PUPPET_BY_ITEM } from '../../data/puppets';
import { SKILL_ACTIONS } from '../../data/skills';
import type { SkillActionDef } from '../../data/types';
import type { GameContext } from '../state';
import type { BatchPlan } from './batchPlan';
import { setWorkerAction, workerCanTake, workerSlotCount, workerSpeed } from './puppets';
import { keyOf } from './queueProjection';
import { effectiveInterval } from './skills';

// "Gather what this craft needs" (the owner's list, 2026-12-22): a batch plan knows what is missing, and
// setting each worker puppet to it by hand is a dozen presses. This shares the gathering among the worker
// puppets that can do it, the longest job getting the most hands. Puppets busy crafting are left to it.

export interface GatherPost {
  slot: number;
  actionId: string;
  itemId: string;
  /** What the puppet was doing, when this takes it off something else. */
  from: string | null;
}

export interface GatherPlan {
  /** Puppets to set, with what each goes to gather. Those already at it are not listed. */
  posts: GatherPost[];
  /** Puppets already gathering something the batch needs. */
  already: number;
  /** Missing things a puppet of yours could gather, with none free to go. */
  waiting: string[];
  /** Missing things no puppet of yours can gather. */
  left: string[];
}

/** Gathered with nothing spent. Fishing rolls its own catch, so a cast never promises a fish. */
const GATHERING = Object.values(SKILL_ACTIONS).filter((a) => a.inputs.length === 0 && !a.fishing);

/** How many of an item one run of this gives, on average. */
const perRun = (a: SkillActionDef, itemId: string) =>
  a.outputs.reduce((n, o) => n + (keyOf(o.itemId) === keyOf(itemId) ? o.qty * Math.min(1, o.chance ?? 1) : 0), 0);

/** Who goes to gather what, for everything a plan is short of. Nothing is changed. */
export function planGathering(g: GameContext, plan: BatchPlan): GatherPlan {
  const s = g.state;
  const missing = new Map<string, number>();
  for (const l of plan.lines) {
    if (l.short <= 0) continue;
    // What another craft of the plan makes is its business: only what that craft needs is gathered.
    if (l.recipe && SKILL_ACTIONS[l.recipe].inputs.length > 0) continue;
    missing.set(keyOf(l.itemId), (missing.get(keyOf(l.itemId)) ?? 0) + l.short);
  }
  const slots: number[] = [];
  for (let i = 0; i < workerSlotCount(s); i++) {
    const w = s.puppets.workers[i];
    const doing = w?.actionId ? SKILL_ACTIONS[w.actionId] : undefined;
    if (w?.puppet && !(doing && doing.inputs.length > 0)) slots.push(i);
  }
  const speed = (slot: number) => workerSpeed(s, PUPPET_BY_ITEM[s.puppets.workers[slot].puppet!]);
  /** The quickest way this puppet can gather the item, and how many a second it brings. */
  const best = (slot: number, itemId: string) => {
    let top: { actionId: string; rate: number } | null = null;
    for (const a of GATHERING) {
      const each = perRun(a, itemId);
      if (each <= 0 || !workerCanTake(s, slot, a.id).ok) continue;
      const rate = (each * speed(slot)) / effectiveInterval(g, a, true);
      if (!top || rate > top.rate) top = { actionId: a.id, rate };
    }
    return top;
  };

  const rates = new Map<string, number>([...missing.keys()].map((id) => [id, 0]));
  const free: number[] = [];
  let already = 0;
  // Those already at something the batch needs stay where they are, and count.
  for (const slot of slots) {
    const now = s.puppets.workers[slot].actionId;
    const item = now ? [...missing.keys()].find((id) => perRun(SKILL_ACTIONS[now], id) > 0) : undefined;
    if (!now || !item) free.push(slot);
    else {
      already++;
      rates.set(item, rates.get(item)! + (perRun(SKILL_ACTIONS[now], item) * speed(slot)) / effectiveInterval(g, SKILL_ACTIONS[now], true));
    }
  }
  // Idle puppets are sent before any is taken off other work.
  free.sort((a, b) => Number(!!s.puppets.workers[a].actionId) - Number(!!s.puppets.workers[b].actionId) || a - b);
  const posts: GatherPost[] = [];
  for (const slot of free) {
    // To whatever would take longest as things stand; something nobody is on yet comes first.
    const wait = (id: string) => (rates.get(id)! > 0 ? missing.get(id)! / rates.get(id)! : Infinity);
    const wanted = [...missing.keys()].sort((a, b) => (wait(a) === wait(b) ? missing.get(b)! - missing.get(a)! : wait(b) - wait(a)));
    for (const itemId of wanted) {
      const way = best(slot, itemId);
      if (!way) continue;
      posts.push({ slot, actionId: way.actionId, itemId, from: s.puppets.workers[slot].actionId ?? null });
      rates.set(itemId, rates.get(itemId)! + way.rate);
      break;
    }
  }
  const nobody = [...missing.keys()].filter((id) => rates.get(id) === 0);
  const could = (id: string) => s.puppets.workers.some((w, slot) => slot < workerSlotCount(s) && !!w.puppet && best(slot, id) !== null);
  return { posts, already, waiting: nobody.filter(could), left: nobody.filter((id) => !could(id)) };
}

/** Sends the puppets. Returns how many were set to work. */
export function sendGatherers(g: GameContext, plan: BatchPlan, forWhat: string): number {
  const { posts } = planGathering(g, plan);
  for (const p of posts) setWorkerAction(g, p.slot, p.actionId);
  if (posts.length) {
    const what = [...new Set(posts.map((p) => ITEMS[p.itemId]?.name ?? p.itemId))];
    g.log(`${posts.length} ${posts.length === 1 ? 'puppet goes' : 'puppets go'} to gather for ${forWhat}: ${what.join(', ')}.`, 'success');
  }
  return posts.length;
}
