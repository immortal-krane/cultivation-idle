import { MONSTERS, REGIONS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import {
  GUIDANCE_INSIGHT,
  GUIDANCE_INTERVAL_DAYS,
  MASTER_ACK_FOR_TRIAL,
  MASTER_BY_ID,
  MASTER_FAVOUR_FOR_TRIAL,
  MASTER_SPAR_PROGRESS,
  MASTER_TASK_CHANCE,
  MASTER_TASK_DAYS,
  MASTER_TASK_FETCH,
  MASTER_TASK_HUNT,
  MASTER_TASK_LINES,
  MASTER_TRIAL_EXTRA,
  PARTING_LESSON_SHARE,
  SPAR_LOSS_INSIGHT_SHARE,
  type MasterDef,
} from '../../data/lineage';
import { REGION_MAP_BY_ID } from '../../data/map';
import { sectBand } from '../../data/ownSect';
import { DAY_REAL_SEC } from '../../data/time';
import type { Modifier } from '../../data/types';
import { chance, randInt } from '../rng';
import { addStat, type GameContext, type GameState, type MasterTask } from '../state';
import { giveInsight } from './dao';
import { haveForCost, payCost } from './inventory';
import { currentMaster } from './lineage';
import { effectiveLuck } from './luck';
import { currentRegionId, regionName } from './place';
import { duelOddsAgainst, playerDuelStats, simulateDuel, statsAtProgress, type DuelStats } from './rivals';
import { amount } from '../numText';

// Sparring, tasks and the trial with your master (data/lineage.ts). S3chultzz asked for things to do
// together that make the bond matter; the owner chose these two, and the trial they lead to.

const dayOf = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);
const pick = <T,>(s: GameState, list: T[]): T => list[randInt(s.rng, 0, list.length - 1)];

/** Your master in a bout: past the last realm they teach, and further still at the trial. */
export function masterStats(m: MasterDef, trial = false): DuelStats {
  return statsAtProgress(m.maxRealm + MASTER_SPAR_PROGRESS + (trial ? MASTER_TRIAL_EXTRA : 0), 1.15, null, 'physical', 'earth');
}

export function masterOdds(g: GameContext, trial = false): number {
  const m = currentMaster(g.state);
  return m ? duelOddsAgainst(g, `master:${m.id}:${trial}`, masterStats(m, trial)) : 0;
}

// ── Sparring ─────────────────────────────────────────────────────────

export function sparBlocker(state: GameState): string | null {
  if (!currentMaster(state)) return 'You have no master.';
  if (state.lineage.sparDay === dayOf(state)) return 'You have sparred today. Again tomorrow.';
  return null;
}

/** A bout with your master: win, and they acknowledge you; lose, and you learn something. */
export function spar(ctx: GameContext): { won: boolean; text: string } | null {
  const s = ctx.state;
  if (sparBlocker(s)) return null;
  const m = currentMaster(s)!;
  s.lineage.sparDay = dayOf(s);
  const r = simulateDuel(s.rng, playerDuelStats(ctx), masterStats(m), effectiveLuck(s, ctx.mods()));
  addStat(s, 'masterSpars');
  let text: string;
  if (r.won) {
    s.lineage.ack++;
    text = `You land the touch that ends it. ${m.name} steps back and nods, once. (Acknowledged ${s.lineage.ack} of ${MASTER_ACK_FOR_TRIAL}.)`;
  } else {
    const insight = Math.round(GUIDANCE_INSIGHT * Math.pow(2.1, s.player.realm) * SPAR_LOSS_INSIGHT_SHARE);
    const gave = giveInsight(ctx, insight);
    const taken = Math.round(gave.taken);
    text = taken > 0
      ? `${m.name} puts you on the ground and shows you why. +${amount(taken)} insight to ${gave.where}.`
      : `${m.name} puts you on the ground and shows you why, but every Dao you hold is full at its bottleneck: break through on the Dao page.`;
  }
  ctx.log(`🥋 ${text}`, r.won ? 'success' : 'info');
  ctx.invalidate();
  return { won: r.won, text };
}

// ── Tasks ────────────────────────────────────────────────────────────

const killsOf = (state: GameState, id: string) => (state.stats[`kill_${id}`] ?? 0) + (state.stats[`hunted_${id}`] ?? 0);

function makeTask(s: GameState, m: MasterDef): MasterTask | null {
  const kinds: MasterTask['kind'][] = ['fetch', 'hunt', 'visit'];
  const start = randInt(s.rng, 0, kinds.length - 1);
  for (let i = 0; i < kinds.length; i++) {
    const kind = kinds[(start + i) % kinds.length];
    const t: MasterTask = { kind, itemId: null, qty: 0, monsterId: null, since: 0, regionId: null, untilDay: dayOf(s) + MASTER_TASK_DAYS, text: '' };
    if (kind === 'fetch') {
      const band = sectBand(s.player.realm);
      t.itemId = pick(s, [...band.herbs, ...band.ores]);
      t.qty = MASTER_TASK_FETCH;
    } else if (kind === 'hunt') {
      const near = REGIONS.flatMap((r) => r.monsters).filter((id) => MONSTERS[id] && MONSTERS[id].realm <= s.player.realm && MONSTERS[id].realm >= s.player.realm - 1);
      if (!near.length) continue;
      t.monsterId = pick(s, near);
      t.qty = MASTER_TASK_HUNT;
      t.since = killsOf(s, t.monsterId);
    } else {
      const here = currentRegionId(s);
      const known = s.map.visited.filter((id) => id !== here && (REGION_MAP_BY_ID[id]?.realmReq ?? 99) <= s.player.realm);
      if (!known.length) continue;
      t.regionId = pick(s, known);
    }
    t.text = pick(s, MASTER_TASK_LINES[kind])
      .replaceAll('{master}', m.name)
      .replaceAll('{qty}', String(t.qty))
      .replaceAll('{item}', t.itemId ? (ITEMS[t.itemId]?.name ?? t.itemId) : '')
      .replaceAll('{monster}', t.monsterId ? (MONSTERS[t.monsterId]?.name ?? t.monsterId) : '')
      .replaceAll('{region}', t.regionId ? regionName(t.regionId) : '');
    return t;
  }
  return null;
}

export function taskBlocker(state: GameState): string | null {
  const t = state.lineage.task;
  if (!t) return 'No task is set.';
  if (t.kind === 'fetch' && haveForCost(state, t.itemId!) < t.qty) return `You need ${t.qty} ${ITEMS[t.itemId!]?.name ?? t.itemId}.`;
  if (t.kind === 'hunt') {
    const done = killsOf(state, t.monsterId!) - t.since;
    if (done < t.qty) return `${Math.max(0, done)} of ${t.qty} put down so far (${MONSTERS[t.monsterId!]?.name ?? t.monsterId}).`;
  }
  if (t.kind === 'visit' && currentRegionId(state) !== t.regionId) return `Go to ${regionName(t.regionId!)} first.`;
  return null;
}

/** Report the task done: favour toward the trial, and guidance ready again at once. */
export function reportTask(ctx: GameContext): string | null {
  const s = ctx.state;
  const m = currentMaster(s);
  const t = s.lineage.task;
  if (!m || !t || taskBlocker(s)) return null;
  if (t.kind === 'fetch') payCost(s, t.itemId!, t.qty);
  s.lineage.task = null;
  s.lineage.favourPts++;
  s.lineage.lastGuidanceDay = dayOf(s) - GUIDANCE_INTERVAL_DAYS;
  const text = `${m.name} takes it without a word, then sits you down for an evening's guidance. (Favour ${s.lineage.favourPts} of ${MASTER_FAVOUR_FOR_TRIAL}.)`;
  ctx.log(`📜 ${text}`, 'success');
  ctx.invalidate();
  return text;
}

/** Once a day: a task may be set; one left too long is taken back without comment. */
export function tickMasterBond(ctx: GameContext): void {
  const s = ctx.state;
  const m = currentMaster(s);
  if (!m) return;
  const today = dayOf(s);
  if (s.lineage.taskDay === today) return;
  if (s.lineage.taskDay < 0) {
    s.lineage.taskDay = today;
    return;
  }
  s.lineage.taskDay = today;
  const t = s.lineage.task;
  if (t && today > t.untilDay) {
    s.lineage.task = null;
    ctx.log(`📜 ${m.name} does not mention the task again. Neither do you.`, 'warning');
  } else if (!t && chance(s.rng, MASTER_TASK_CHANCE)) {
    const task = makeTask(s, m);
    if (task) {
      s.lineage.task = task;
      ctx.log(`📜 ${task.text}`, 'info');
    }
  }
}

// ── The trial, and leaving with a blessing ───────────────────────────

export function trialBlocker(state: GameState): string | null {
  if (!currentMaster(state)) return 'You have no master.';
  if (state.lineage.ack < MASTER_ACK_FOR_TRIAL) return `Win ${MASTER_ACK_FOR_TRIAL - state.lineage.ack} more spars first.`;
  if (state.lineage.favourPts < MASTER_FAVOUR_FOR_TRIAL) return `Do ${MASTER_FAVOUR_FOR_TRIAL - state.lineage.favourPts} more of their tasks first.`;
  if (state.lineage.sparDay === dayOf(state)) return 'You have fought them today. Tomorrow.';
  return null;
}

/**
 * The last bout, with nothing held back. Win, and you leave with their blessing and a parting lesson:
 * half of what they gave you, kept. Lose, and you may try again another day.
 */
export function takeTrial(ctx: GameContext): { won: boolean; text: string } | null {
  const s = ctx.state;
  if (trialBlocker(s)) return null;
  const m = currentMaster(s)!;
  s.lineage.sparDay = dayOf(s);
  const r = simulateDuel(s.rng, playerDuelStats(ctx), masterStats(m, true), effectiveLuck(s, ctx.mods()));
  if (!r.won) {
    const text = `${m.name} does not hold back, and neither does the ground when you hit it. Not yet.`;
    ctx.log(`🥋 ${text}`, 'warning');
    ctx.invalidate();
    return { won: false, text };
  }
  if (!s.lineage.lessons.includes(m.id)) s.lineage.lessons.push(m.id);
  s.lineage.formerMasters.push(m.id);
  s.lineage.masterId = null;
  s.lineage.favourArmed = false;
  s.lineage.ack = 0;
  s.lineage.favourPts = 0;
  s.lineage.task = null;
  addStat(s, 'masterTrialsPassed');
  const text = `${m.name} lowers their guard and bows to you first. "Go on up. Take this with you." You leave with their blessing, and half of what they taught you stays.`;
  ctx.log(`🎓 ${text}`, 'realm');
  ctx.invalidate();
  return { won: true, text };
}

/** The parting lessons of masters whose trial you passed, for collectSources. */
export function partingLessonSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  return (state.lineage.lessons ?? [])
    .map((id) => MASTER_BY_ID[id])
    .filter((m): m is MasterDef => !!m)
    .map((m) => ({
      source: `${m.name}'s parting lesson`,
      modifiers: m.modifiers.map((x) => ({ key: x.key, value: Math.round(x.value * PARTING_LESSON_SHARE * 10) / 10 })),
    }));
}
