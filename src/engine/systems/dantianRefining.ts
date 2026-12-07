import {
  CORE_STEPS,
  type DantianTarget,
  FOUNDATION_STEPS,
  REFINE_INJURY_CULTIVATION_PCT,
  REFINE_INJURY_SEC,
  REFINE_ODDS,
  REFINE_RETRY_MS,
  type RefineStep,
} from '../../data/dantianRefining';
import { ITEMS } from '../../data/items';
import { CORE_GRADES, FOUNDATION_GRADES, realmTitle } from '../../data/realms';
import { nextFloat } from '../rng';
import { addStat, type GameContext, type GameState, spendStones } from '../state';
import { haveForCost, payCost } from './inventory';
import { effectiveLuck } from './luck';
import { amount } from '../numText';
import { wallClock } from '../clock';
import { foundationStone, gradeHeldBefore, impNow, impOf, noteGrades, owns } from './imprints';

// Refining the dantian (data/dantianRefining.ts): a Foundation or a Golden Core raised one grade at
// a time, by hours of refining in the meditation slot and then a trial that can fail.

export const TARGET_NAME: Record<DantianTarget, string> = { foundation: 'Foundation', core: 'Golden Core' };

function gradeName(target: DantianTarget, id: string | null): string {
  const list: readonly { id: string; name: string }[] = target === 'foundation' ? FOUNDATION_GRADES : CORE_GRADES;
  return list.find((g) => g.id === id)?.name ?? `no ${TARGET_NAME[target]}`;
}

export function currentGradeName(state: GameState, target: DantianTarget): string {
  return gradeName(target, target === 'foundation' ? state.player.foundationGrade : state.player.coreGrade);
}

/** The next step for this part of the dantian, or null when it has not formed or is at the top. */
export function refineStep(state: GameState, target: DantianTarget): RefineStep | null {
  const id = target === 'foundation' ? state.player.foundationGrade : state.player.coreGrade;
  if (!id) return null;
  return (target === 'foundation' ? FOUNDATION_STEPS : CORE_STEPS)[id] ?? null;
}

export function nextGradeName(state: GameState, target: DantianTarget): string | null {
  const step = refineStep(state, target);
  return step ? gradeName(target, step.to) : null;
}

export function refineStones(step: RefineStep): number {
  return step.stonesBase * 5 ** step.realmReq;
}

/** Why this part cannot be refined now, or null. */
export function refineBlocker(state: GameState, target: DantianTarget): string | null {
  const formed = target === 'foundation' ? state.player.foundationGrade : state.player.coreGrade;
  if (!formed) return `Your ${TARGET_NAME[target]} has not formed yet.`;
  const step = refineStep(state, target);
  if (!step) return `${currentGradeName(state, target)} is the highest there is.`;
  if (state.player.realm < step.realmReq) return `Refining it to ${gradeName(target, step.to)} asks for ${realmTitle(step.realmReq)}.`;
  const wait = state.dantianWork.retryAt - wallClock();
  if (wait > 0) {
    const hours = Math.ceil(wait / 3_600_000);
    return `Your dantian is still settling from the last trial, for ${hours === 1 ? 'up to an hour' : `about ${hours} hours`} more.`;
  }
  return null;
}

export function refineProgress(state: GameState): { target: DantianTarget; progress: number; need: number } | null {
  const w = state.dantianWork;
  if (!w.target) return null;
  const step = refineStep(state, w.target);
  if (!step) return null;
  return { target: w.target, progress: Math.min(w.progress, step.refineSec), need: step.refineSec };
}

/**
 * Begin (or go back to) refining. Turning to the other part lets go of the refining done on the
 * first, so the page says so before it happens.
 */
export function startRefining(g: GameContext, target: DantianTarget): boolean {
  const s = g.state;
  if (refineBlocker(s, target)) return false;
  const w = s.dantianWork;
  if (w.target !== target) {
    w.target = target;
    w.progress = 0;
  }
  const step = refineStep(s, target)!;
  if (w.progress >= step.refineSec) return false;
  s.action = { type: 'refineDantian' };
  return true;
}

export function tickRefining(g: GameContext, dt: number): void {
  const s = g.state;
  const w = s.dantianWork;
  if (!w.target || refineBlocker(s, w.target)) {
    s.action = { type: 'meditate' };
    return;
  }
  const step = refineStep(s, w.target)!;
  w.progress = Math.min(step.refineSec, w.progress + dt);
  if (w.progress >= step.refineSec) {
    g.log(`🏛️ Your ${TARGET_NAME[w.target]} is refined as far as it can be. Its trial waits on the Cultivation page.`, 'info');
    s.action = { type: 'meditate' };
  }
}

export interface RefineTrial {
  chance: number;
  parts: { label: string; value: number }[];
  cost: { itemId: string; qty: number; have: number }[];
  stones: number;
  ready: boolean;
  reason: string | null;
}

/** The trial at the end of the refining: its odds, what it spends, and whether it can be faced. */
export function refineTrial(g: GameContext): RefineTrial | null {
  const s = g.state;
  const w = s.dantianWork;
  if (!w.target) return null;
  const step = refineStep(s, w.target);
  if (!step) return null;
  const c = s.circulation;
  const luck = effectiveLuck(s, g.mods());
  const parts = [
    { label: 'This step', value: step.baseChance },
    { label: `Qi purity ${Math.round(c.purity)}`, value: (c.purity - 80) * REFINE_ODDS.purity },
    { label: `Dao Heart ${Math.round(s.player.daoHeart)}`, value: (s.player.daoHeart - 50) * REFINE_ODDS.heart },
    { label: `Luck ${Math.round(luck)}`, value: (luck - 50) * REFINE_ODDS.luck },
  ];
  if (c.flaws > 0) parts.push({ label: `${c.flaws} ${c.flaws === 1 ? 'flaw' : 'flaws'} in your base`, value: c.flaws * REFINE_ODDS.flaw });
  // Foundation Stone (Unshaken Base): one grade short of the finest Foundation a life held, it cannot fail.
  const stone = w.target === 'foundation' && foundationStone(s, step.to);
  if (stone) parts.push({ label: 'Foundation Stone (Unshaken Base)', value: 1 });
  const raw = parts.reduce((sum, p) => sum + p.value, 0);
  const chance = stone ? 1 : Math.max(0.02, Math.min(step.cap, raw));
  const cost = step.items.map((i) => ({ ...i, have: haveForCost(s, i.itemId) }));
  const stones = refineStones(step);
  let reason = refineBlocker(s, w.target);
  if (!reason && w.progress < step.refineSec) reason = 'Refine it fully first.';
  if (!reason) {
    const short = cost.find((x) => x.have < x.qty);
    if (short) reason = `Needs ${short.qty} ${ITEMS[short.itemId]?.name ?? short.itemId} (you have ${short.have}).`;
    else if (s.spiritStones < stones) reason = `Needs 💠 ${amount(stones)} spirit stones.`;
  }
  return { chance, parts, cost, stones, ready: reason === null, reason };
}

/** Face the trial. The materials and stones are spent either way. */
export function attemptRefining(g: GameContext): { ok: boolean; text: string } | null {
  const s = g.state;
  const w = s.dantianWork;
  const trial = refineTrial(g);
  if (!trial || !trial.ready || !w.target) return null;
  const target = w.target;
  const step = refineStep(s, target)!;
  spendStones(s, trial.stones, 'Dantian refining');
  for (const c of trial.cost) payCost(s, c.itemId, c.qty);
  addStat(s, 'dantianTrials');
  w.progress = 0;
  w.target = null;
  // Clear as Jade (Purity Remembered): once a life, a trial toward a grade a life before held is rolled twice.
  const jade = clearAsJade(s, target, step.to);
  if (jade) impOf(s).jade = true;
  if (nextFloat(s.rng) < trial.chance || (jade && nextFloat(s.rng) < trial.chance)) {
    if (target === 'foundation') s.player.foundationGrade = step.to;
    else s.player.coreGrade = step.to;
    noteGrades(s);
    if (jade) g.log('💎 Clear as Jade: the grade a life before held is found again.', 'success');
    const text = `Your ${TARGET_NAME[target]} holds through the trial, and rises: ${gradeName(target, step.to)}.`;
    g.log(`🏛️ ${text}`, 'realm');
    g.invalidate();
    return { ok: true, text };
  }
  w.retryAt = wallClock() + REFINE_RETRY_MS;
  s.buffs = s.buffs.filter((b) => b.id !== 'dantianBacklash');
  s.buffs.push({
    id: 'dantianBacklash',
    name: 'Dantian Backlash',
    kind: 'injury',
    remainingSec: REFINE_INJURY_SEC,
    modifiers: [{ key: 'cultivationPct', value: REFINE_INJURY_CULTIVATION_PCT }],
  });
  const text = `Your ${TARGET_NAME[target]} shudders and holds, but does not rise. The refining is lost, and the dantian needs a day to settle.`;
  g.log(text, 'danger');
  g.invalidate();
  return { ok: false, text };
}

/** Clear as Jade (Purity Remembered): whether this trial is rolled twice, once a life, toward a grade a life before held. */
export function clearAsJade(state: GameState, target: DantianTarget, to: string): boolean {
  return owns(state, 'purityRemembered') && !impNow(state).jade && gradeHeldBefore(state, target, to);
}
