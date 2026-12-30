import { dayAt, dayEndAt } from '../clock';
import { REALMS, stageRequirement } from '../../data/realms';
import { insightIsSurplus } from './dao';
import { earnStones } from '../state';
import { abilityValue, atUnity } from './daoAbilities';
import { AGELESS_REALM } from './beyond';
import { raceOf } from '../../data/races';
import { DAILY_FORTUNE_RANGE, DAILY_TASK_COUNT, DAILY_TASKS, dailyReward } from '../../data/daily';
import { ITEMS } from '../../data/items';
import { MANUALS } from '../../data/manuals';
import {
  almanacFor,
  DAY_NIGHT_FAVOURED_PCT,
  DAY_NIGHT_OPPOSED_PCT,
  DAY_REAL_SEC,
  DAY_START_HOUR,
  DAYS_PER_MONTH,
  MONTH_NAMES,
  MONTHS_PER_YEAR,
  NIGHT_START_HOUR,
  SEASON_ORDER,
  SHICHEN,
  STARTING_AGE,
  YANG_ELEMENTS,
  YEAR_REAL_SEC,
  YIN_ELEMENTS,
} from '../../data/time';
import { ERAS, ERA_YEARS, type EraDef } from '../../data/eras';
import type { SeasonId, SkillActionDef } from '../../data/types';
import { randInt } from '../rng';
import type { GameContext, GameState } from '../state';
import { addItem } from './inventory';
import { amount } from '../numText';

export interface Calendar {
  year: number;
  month: number;
  monthName: string;
  day: number;
  hour: number;
  minute: number;
  season: SeasonId;
  isDay: boolean;
  shichen: string;
  /** 0..1 progress through the current day. */
  dayProgress: number;
}

export function calendarAt(worldSec: number): Calendar {
  const totalDays = worldSec / DAY_REAL_SEC;
  const dayIndex = Math.floor(totalDays);
  const dayProgress = totalDays - dayIndex;
  const minutesOfDay = Math.floor(dayProgress * 24 * 60);
  const hour = Math.floor(minutesOfDay / 60);
  const monthIndex = Math.floor(dayIndex / DAYS_PER_MONTH);
  const month = (monthIndex % MONTHS_PER_YEAR) + 1;
  return {
    year: Math.floor(monthIndex / MONTHS_PER_YEAR) + 1,
    month,
    monthName: MONTH_NAMES[month - 1],
    day: (dayIndex % DAYS_PER_MONTH) + 1,
    hour,
    minute: minutesOfDay % 60,
    season: SEASON_ORDER[Math.floor((month - 1) / 3)],
    isDay: hour >= DAY_START_HOUR && hour < NIGHT_START_HOUR,
    shichen: SHICHEN[Math.floor(((hour + 1) % 24) / 2)],
    dayProgress,
  };
}

export function calendar(state: GameState): Calendar {
  return calendarAt(state.time.worldSec);
}

export function tickTime(g: GameContext, dt: number, offline: boolean): void {
  const s = g.state;
  s.time.worldSec += dt;
  if (s.created) s.player.livedSec = (s.player.livedSec ?? 0) + dt;
  if (offline) s.time.offlineSec += dt;
  else s.time.onlineSec += dt;
  const realmKey = String(s.player.realm);
  s.time.realmSec[realmKey] = (s.time.realmSec[realmKey] ?? 0) + dt;
  // An Eternal Sovereign stands outside time (systems/beyond.ts): the years go by without them.
  if (s.player.realm >= AGELESS_REALM) s.player.bornWorldSec += dt;
  s.player.ageYears = STARTING_AGE + (s.time.worldSec - s.player.bornWorldSec) / YEAR_REAL_SEC;
}

/** Cultivation bonus from the yin/yang of the hour, by manual element. */
export function dayNightCultivation(state: GameState): { pct: number; label: string } {
  const base = hourCultivation(state);
  // A demon's blood quickens in the dark (data/races.ts), whatever the manual makes of the hour.
  const night = raceOf(state).nightCultivationPct;
  if (!night || calendar(state).isDay) return base;
  return { pct: base.pct + night, label: `${base.label}, and a demon's blood in the dark` };
}

function hourCultivation(state: GameState): { pct: number; label: string } {
  const element = MANUALS[state.player.manual]?.element;
  const { isDay } = calendar(state);
  if (!element) return { pct: 0, label: isDay ? 'Day' : 'Night' };
  if (YANG_ELEMENTS.includes(element)) {
    return isDay ? { pct: DAY_NIGHT_FAVOURED_PCT, label: 'Yang qi by day' } : { pct: DAY_NIGHT_OPPOSED_PCT, label: 'Yang manual at night' };
  }
  if (YIN_ELEMENTS.includes(element)) {
    return isDay ? { pct: DAY_NIGHT_OPPOSED_PCT, label: 'Yin manual by day' } : { pct: DAY_NIGHT_FAVOURED_PCT, label: 'Yin qi at night' };
  }
  return { pct: 0, label: 'Earth is unmoved by the hour' };
}

const SEASON_ELEMENT: Partial<Record<SeasonId, string>> = { summer: 'fire', autumn: 'metal', winter: 'water' };

/** The era the world is in at this world time, and how long it has left (data/eras.ts). */
export function eraAt(worldSec: number): { era: EraDef; leftSec: number; next: EraDef } {
  const span = ERA_YEARS * YEAR_REAL_SEC;
  const n = Math.floor(Math.max(0, worldSec) / span);
  return { era: ERAS[n % ERAS.length], leftSec: span - (Math.max(0, worldSec) % span), next: ERAS[(n + 1) % ERAS.length] };
}

export function currentEra(state: GameState) {
  return eraAt(state.time.worldSec);
}

/** What the era adds to cultivation now. */
export function eraCultivation(state: GameState): { pct: number; label: string } {
  const { era } = currentEra(state);
  return { pct: era.cultivationPct, label: era.name };
}

export function seasonCultivation(state: GameState): { pct: number; label: string } {
  const { season } = calendar(state);
  const element = MANUALS[state.player.manual]?.element;
  if (element && SEASON_ELEMENT[season] === element) return { pct: 10, label: `${season[0].toUpperCase()}${season.slice(1)} favours your manual` };
  return { pct: 0, label: '' };
}

/** Extra chance (%) to double a gathering output from the hour and season. */
export function gatherTimeBonusPct(state: GameState, def: SkillActionDef): number {
  const cal = calendar(state);
  let pct = 0;
  if (!cal.isDay && def.nightBonusPct) pct += def.nightBonusPct;
  pct += def.seasonBonusPct?.[cal.season] ?? 0;
  // The Wheel of Heaven: what the sky is giving already, more of it.
  if (pct > 0) pct *= 1 + abilityValue(state, 'celestialCycle') / 100;
  if (def.skill === 'herbGathering' && cal.season === 'winter') pct -= 10;
  if (def.skill === 'mining' && cal.season === 'autumn') pct += 10;
  // The era (data/eras.ts): ore in an Era of Iron Veins, herbs in one of Rising Qi.
  pct += currentEra(state).era.gather[def.skill] ?? 0;
  // The Turning Year: nothing taken.
  if (pct < 0 && atUnity(state, 'celestialCycle')) return 0;
  return pct;
}

// ── Real-world daily reset ───────────────────────────────

export function localDateKey(now: number): string {
  const { year, month, day } = dayAt(now);
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * How many days the clock can read behind the day in hand and that day still stand: more than any
 * two time zones are apart, so a flight west or a second device elsewhere is covered.
 */
const DAY_HELD_BACK_DAYS = 2;

export function checkDailyReset(g: GameContext, now: number): boolean {
  const s = g.state;
  const key = localDateKey(now);
  if (s.daily.date === key) return false;
  // The clock reads a day or two before the day in hand (put back across midnight, a sync, a flight
  // west): the day in hand stands until the clock passes it. It used to be dealt again as a new day,
  // its fortune and tasks with it, and the days in a row started over; and then once more when
  // midnight came round again. Further back than that, the clock was simply wrong before, and today
  // is a new day. (The keys are year-month-day, zero filled, so they sort as dates do.)
  if (s.daily.date > key && s.daily.date <= localDateKey(now + DAY_HELD_BACK_DAYS * 86_400_000)) return false;

  // Yesterday's tasks finished and not claimed are paid as the day turns (idle audit, Phase 3 row 1):
  // every reward is fixed, and an absence across midnight used to replace them unpaid.
  let paid = 0;
  for (let i = 0; i < s.daily.tasks.length; i++) if (giveDailyReward(s, i)) paid++;
  if (paid > 0) g.log(`Yesterday's finished ${paid === 1 ? 'task is' : 'tasks are'} paid as the day turns: ${dailyRewardText(s, paid)}.`, 'loot');

  const fortune = randInt(s.rng, -DAILY_FORTUNE_RANGE, DAILY_FORTUNE_RANGE);
  // Surplus insight and qi beyond the last stage do not advance these task counters.
  const { realm, stage, cultivation } = s.player;
  const atEnd = realm === REALMS.length - 1 && stage === REALMS[realm].stageNames.length - 1;
  const room = atEnd ? Math.floor(stageRequirement(realm, stage) - cultivation) : Infinity;
  const pool = DAILY_TASKS.filter(t => {
    if (t.stat === 'insightGained') return !insightIsSurplus(s);
    if (t.stat === 'qiCultivated') return room >= t.target(realm);
    return true;
  });
  const tasks = [];
  for (let i = 0; i < DAILY_TASK_COUNT && pool.length; i++) {
    const task = pool.splice(randInt(s.rng, 0, pool.length - 1), 1)[0];
    tasks.push({ id: task.id, target: task.target(s.player.realm), base: s.stats[task.stat] ?? 0, claimed: false });
  }
  // Another day in a row if the last one was yesterday; otherwise the count starts again at one.
  const yesterday = localDateKey(now - 86_400_000);
  const streak = s.daily.date === yesterday ? (s.daily.streak ?? 1) + 1 : 1;
  s.daily = { date: key, fortune, tasks, drawn: false, streak };
  const almanac = almanacFor(fortune);
  g.log(`A new day dawns. The almanac reads: ${almanac.name} (${fortune >= 0 ? '+' : ''}${fortune} luck).`, fortune >= 4 ? 'success' : fortune <= -4 ? 'warning' : 'info');
  g.invalidate();
  return true;
}

/**
 * A task's target as it stands now. The day's tasks are kept across a reincarnation, so one rolled in
 * a far realm would stay at that realm's size in a new life; the target never exceeds what the
 * current realm asks, which also repairs a task already stored too high.
 */
export function dailyTaskTarget(state: GameState, task: { id: string; target: number }): number {
  const def = DAILY_TASKS.find((t) => t.id === task.id);
  return def ? Math.min(task.target, def.target(state.player.realm)) : task.target;
}

export function dailyTaskProgress(state: GameState, index: number): { value: number; target: number; done: boolean } {
  const task = state.daily.tasks[index];
  const def = DAILY_TASKS.find((t) => t.id === task.id)!;
  const target = dailyTaskTarget(state, task);
  const value = Math.max(0, (state.stats[def.stat] ?? 0) - task.base);
  return { value: Math.min(value, target), target, done: value >= target };
}

/** Give one task's reward and mark it claimed, without a log line. Whether it was claimable. */
function giveDailyReward(s: GameState, index: number): boolean {
  const task = s.daily.tasks[index];
  if (!task || task.claimed || !dailyTaskProgress(s, index).done) return false;
  const reward = dailyReward(s.player.realm);
  earnStones(s, reward.spiritStones, 'Daily tasks');
  for (const it of reward.items) addItem(s, it.itemId, it.qty);
  task.claimed = true;
  return true;
}

/** What `count` daily rewards come to, in words: "900 spirit stones and 3× Qi Pill". */
export function dailyRewardText(s: GameState, count: number): string {
  const reward = dailyReward(s.player.realm);
  const itemText = reward.items.map((i) => `${i.qty * count}× ${ITEMS[i.itemId].name}`).join(', ');
  return `${amount(reward.spiritStones * count)} spirit stones${itemText ? ` and ${itemText}` : ''}`;
}

export function claimDailyTask(g: GameContext, index: number): boolean {
  if (!giveDailyReward(g.state, index)) return false;
  g.log(`Daily task complete: ${dailyRewardText(g.state, 1)}.`, 'loot');
  return true;
}

/** The next midnight after `now`, when the day turns (clock.ts: local, or UTC in a season). */
export function nextMidnight(now: number): number {
  return dayEndAt(now);
}

/**
 * Claim every finished daily task at once (the roadmap's stage 52): the same rewards as claiming each,
 * said in one line. Every daily reward is the same fixed reward, with no choice to make. Returns how
 * many were claimed.
 */
export function claimDailyTasks(g: GameContext): number {
  const s = g.state;
  let n = 0;
  for (let i = 0; i < s.daily.tasks.length; i++) if (giveDailyReward(s, i)) n++;
  if (n > 0) g.log(`${n} daily ${n === 1 ? 'task' : 'tasks'} claimed: ${dailyRewardText(s, n)}.`, 'loot');
  return n;
}
