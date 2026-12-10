import { TECHNIQUES } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { ORDER_MONTH_DAYS } from '../../data/merchants';
import { SKILL_ACTIONS } from '../../data/skills';
import { TREASURE_BY_ID } from '../../data/treasures';
import { DAY_REAL_SEC } from '../../data/time';
import type { EquipSlot, SkillActionDef } from '../../data/types';
import type { GameState, GearSet, QueueJob } from '../state';
import { jobName, jobProgress } from './activityQueue';
import { planBatch } from './batchPlan';
import { usableSources } from './codex';
import { ruinChance } from './crafting';
import { ALL_PARTS } from './presets';
import { certain, runsAt } from './queueProjection';
import type { RoutinePlan } from './routines';
import { orderFee } from './standingOrder';

// The Foundations audit, 8 Dec 2026: planning said plainly. A craft's batches paid for now, what they
// should give, and the one thing that pays for the rest, counted the same way on the queue card, the
// batch plan, the outlook and the away report. A routine or a set says what it leaves in place or
// takes off, and what cannot run. A purchase says what of your stones is already promised. Read-only.

const itemName = (id: string) => ITEMS[id]?.name ?? id;
const n = (x: number) => Math.floor(x).toLocaleString('en-US');

// ── Funded now, expected, next ──────────────────────────────────────────────────────────────────

export interface Funding {
  /** The job's name, as the queue calls it (activityQueue.ts, jobName). */
  job: string;
  /** Batches still wanted, and how many of them what you will hold then pays for (its reserve kept). */
  wanted: number;
  funded: number;
  /** What the funded batches should give: none ruined is surely more, a ruinous fire makes it "about". */
  expect: { itemId: string; qty: number; about: boolean } | null;
  /** The first ingredient short for the rest, how many, and the way you can get it now. */
  next: { verb: string; itemId: string; qty: number; more: number } | null;
}

/** The verb for getting an item, from the first place you can use now (codex.ts, usableSources). */
export function getVerb(state: GameState, itemId: string): string {
  const src = usableSources(state, itemId).find((x) => x.ok);
  if (!src) return 'find';
  if (src.hint.startsWith('Made')) return 'make';
  if (src.hint.startsWith('Gathered')) return 'gather';
  if (src.hint === 'Sold at a market' || src.merchant) return 'buy';
  if (src.hint.startsWith('Dropped')) return 'hunt for';
  return 'get';
}

function fundingOf(state: GameState, def: SkillActionDef, job: string, wanted: number, funded: number, missing: { itemId: string; qty: number }[]): Funding {
  const out = def.fishing ? undefined : def.outputs.find((o) => certain(o));
  const ruin = ruinChance(state, def);
  const first = missing.find((m) => m.qty > 0);
  return {
    job,
    wanted,
    funded: Math.min(wanted, funded),
    expect: out ? { itemId: out.itemId, qty: Math.floor(Math.min(wanted, funded) * out.qty * (1 - ruin)), about: ruin > 0 } : null,
    next: first && funded < wanted ? { verb: getVerb(state, first.itemId), itemId: first.itemId, qty: first.qty, more: missing.filter((m) => m.qty > 0).length - 1 } : null,
  };
}

/** A queued craft counted where it stands (queueProjection.ts, runsAt). Null for anything else, or one with nothing left. */
export function queuedFunding(state: GameState, index: number): Funding | null {
  const job = state.activityQueue[index];
  if (job?.kind !== 'craft') return null;
  const def = SKILL_ACTIONS[job.actionId];
  const at = runsAt(state, index);
  if (!def || !at || at.left <= 0) return null;
  return fundingOf(state, def, jobName(job), at.left, at.affordable, at.missing);
}

/** A batch being planned, after the queue (batchPlan.ts, planBatch): what you hold pays for, before any feeding craft. */
export function batchFunding(state: GameState, actionId: string, runs: number, keep = 0): Funding | null {
  const def = SKILL_ACTIONS[actionId];
  if (!def || runs <= 0) return null;
  const top = planBatch(state, actionId, runs, keep).lines.filter((l) => l.depth === 0);
  let funded = runs;
  def.inputs.forEach((input, i) => {
    const l = top[i];
    if (l) funded = Math.min(funded, Math.floor(l.have / Math.max(1, input.qty)));
  });
  const missing = top.filter((l) => l.short > 0).map((l) => ({ itemId: l.itemId, qty: l.short }));
  return fundingOf(state, def, def.name, runs, funded, missing);
}

/** "Funded now: 12 of 20 batches · Expect about 11 Iron Bar · Next: buy 8 Iron Ore to fund the rest". */
export function fundingLine(f: Funding): string {
  const parts = [f.funded >= f.wanted ? `Funded now: all ${n(f.wanted)} ${f.wanted === 1 ? 'batch' : 'batches'}` : `Funded now: ${f.funded > 0 ? n(f.funded) : 'none'} of ${n(f.wanted)} ${f.wanted === 1 ? 'batch' : 'batches'}`];
  if (f.expect && f.expect.qty > 0) parts.push(`Expect ${f.expect.about ? 'about ' : ''}${n(f.expect.qty)} ${itemName(f.expect.itemId)}`);
  if (f.next) parts.push(`Next: ${f.next.verb} ${n(f.next.qty)} ${itemName(f.next.itemId)}${f.next.more > 0 ? ` and ${f.next.more} more` : ''} to fund the rest`);
  return parts.join(' · ');
}

// ── Routines and sets: what stays, what comes off, what cannot run ─────────────────────────────

export interface RoutineEffect {
  /** Loading never replaces a job: it goes in behind these, by name and progress. */
  behind: string[];
  /** Jobs it adds that will run short or not at all, said with the first thing they lack. */
  cannot: string[];
}

export function routineEffect(state: GameState, plan: RoutinePlan): RoutineEffect {
  const behind = state.activityQueue.map((j: QueueJob) => `${jobName(j)} (${jobProgress(j)})`);
  const base = state.activityQueue.length;
  const view = { ...state, activityQueue: [...state.activityQueue, ...plan.jobs] } as GameState;
  const cannot: string[] = [];
  plan.jobs.forEach((job, i) => {
    if (job.kind !== 'craft') return;
    const at = runsAt(view, base + i);
    const m = at?.missing[0];
    if (!at || !m || at.affordable >= at.left) return;
    cannot.push(`${jobName(job)}, ${at.affordable > 0 ? `${n(at.affordable)} of ${n(at.left)} batches,` : 'none of it,'} short ${n(m.qty)} ${itemName(m.itemId)}`);
  });
  return { behind, cannot };
}

/** "Smithing (2 / 5), Iron Bar (0 / 9) and 3 more". */
export function behindText(behind: string[], most = 2): string {
  return behind.length <= most ? behind.join(', ') : `${behind.slice(0, most).join(', ')} and ${behind.length - most} more`;
}

/** What changing into a set takes off you: the gear, arts and title it puts something else in place of. */
export function setTakesOff(state: GameState, set: GearSet): string[] {
  const on = set.parts ?? ALL_PARTS;
  const off: string[] = [];
  if (on.gear) {
    for (const slot of ['weapon', 'robe', 'treasure'] as EquipSlot[]) {
      const now = state.equipment[slot];
      if (now && (set.gear[slot] ?? null) !== now) off.push(itemName(now));
    }
  }
  if (on.belt) for (const id of state.player.loadout) if (id && !set.belt.includes(id)) off.push(TECHNIQUES[id]?.name ?? id);
  if (on.title && state.player.title && (set.title ?? null) !== state.player.title) off.push('your title');
  return off;
}

// ── Stones: what is spendable, and what is promised ────────────────────────────────────────────

export interface Spendable {
  have: number;
  /** Your stones less what is promised (never below nothing). */
  spendable: number;
  /** Lots you lead: each is paid at the hammer when the hall closes. */
  promised: { label: string; stones: number }[];
  /** A standing order's next month, charged when its first day comes (standingOrder.ts). */
  due: { itemId: string; stones: number; inSec: number } | null;
}

/**
 * The stones a purchase can take without breaking a promise. `exceptLot` is the lot being bid on:
 * raising your own lead replaces it, so it is not counted twice.
 */
export function spendableStones(state: GameState, exceptLot?: number): Spendable {
  const have = Math.max(0, Math.floor(state.spiritStones));
  const promised = state.auction.lots
    .filter((l) => !l.settled && l.leader === 'you' && l.uid !== exceptLot)
    .map((l) => ({ label: l.kind === 'treasure' ? (TREASURE_BY_ID[l.defId]?.name ?? l.defId) : `${l.qty > 1 ? `${l.qty}× ` : ''}${itemName(l.defId)}`, stones: l.bid }));
  const o = state.standingOrder;
  const due = o && !o.lapsed && !o.ends ? { itemId: o.itemId, stones: orderFee(o.itemId), inSec: Math.max(0, o.paidTo * DAY_REAL_SEC - state.time.worldSec) } : null;
  const held = promised.reduce((sum, p) => sum + p.stones, 0);
  return { have, spendable: Math.max(0, have - held), promised, due };
}

/** Whether there is anything to say beside a purchase: a promise or a fee within a world month. */
export function spendableMatters(sp: Spendable): boolean {
  return sp.promised.length > 0 || (!!sp.due && sp.due.inSec <= ORDER_MONTH_DAYS * DAY_REAL_SEC);
}
