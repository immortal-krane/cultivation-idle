import { DAILY_FORTUNE_RANGE } from '../../data/daily';
import { chance } from '../rng';
import { abilityValue, atUnity } from './daoAbilities';
import { OPPORTUNITY_INBOX_MAX } from '../../data/opportunities';
import { contemplationRate, feedDaos, focusDao, gainInsightSpilling } from './dao';
import { attuneCost, CONSTELLATIONS, MANSION_BY_ID, MANSION_RANK_LEVELS, MAX_MANSION_RANK, READING_BY_ID, REROLL_THREADS_PER_REALM } from '../../data/divination';
import type { Modifier } from '../../data/types';
import { addStat, type GameContext, type GameState, type ModifierTotals } from '../state';
import { addItem, itemCount, removeItem } from './inventory';
import { discoverOpportunity, opportunitySource } from './opportunities';
import { gainTreasureLead, leadBlocker } from './treasureLeads';
import { effectiveLuck, luckyRoll } from './luck';
import { skillLevel } from './skills';
import { localDateKey } from './time';
import { readHeavensCalendar } from './heavensWill';
import { amount } from '../numText';
import { spendYears, yearsBlocker, yearsPrice } from './legacy';
import { grantInsight, heldInsight } from './enlightenment';
import { wallClock } from '../clock';

// Divination. See docs/SPEC.md (M6) §4.

export function mansionRank(state: GameState, id: string): number {
  return state.divination.mansions[id] ?? 0;
}

/** How far a mansion can be attuned: a rank more for a diviner past 99, at each of MANSION_RANK_LEVELS. */
export function mansionCap(state: GameState): number {
  const level = skillLevel(state, 'divination');
  return MAX_MANSION_RANK + MANSION_RANK_LEVELS.filter((l) => level >= l).length;
}

/** What a reading asks at your realm. */
export function readingCost(state: GameState, id: string): { threads: number; fragments: number; years: number } {
  const r = READING_BY_ID[id];
  const years = r.years ? yearsPrice(state, r.years) : 0;
  // Fixed Stars: the first of the day (threads only: years are never free).
  if (atUnity(state, 'constellation') && state.daoPowers.readDay !== localDateKey(wallClock())) return { threads: 0, fragments: r.fragments, years };
  return { threads: Math.ceil(r.threads * rerollCost(state) * (1 - abilityValue(state, 'constellation') / 100)), fragments: r.fragments, years };
}

/** Why this reading cannot be cast now, or null. */
export function readingBlocker(state: GameState, id: string, now: number, mods?: ModifierTotals): string | null {
  const r = READING_BY_ID[id];
  if (!r) return 'No such reading.';
  if (skillLevel(state, 'divination') < r.level) return `Requires Divination ${r.level}.`;
  if (state.divination.readings?.[id] === localDateKey(now)) return 'Cast today already. The stars move on by tomorrow.';
  const cost = readingCost(state, id);
  if (itemCount(state, 'fate_thread') < cost.threads) return `Needs ${amount(cost.threads)} Fate Threads.`;
  if (itemCount(state, 'star_fragment') < cost.fragments) return `Needs ${cost.fragments} Star Fragment${cost.fragments === 1 ? '' : 's'}.`;
  if (id === 'fatedMeeting' && state.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) return 'Too many opportunities wait on you already.';
  if (id === 'hiddenTreasure' && leadBlocker(state)) return leadBlocker(state);
  if (cost.years && mods) {
    const why = yearsBlocker(state, mods, cost.years);
    if (why) return why;
  }
  if (id === 'futureGlimpsed' && heldInsight(state, now)) return 'You already hold an insight. Spend it first.';
  if (id === 'heavenLooksAway' && state.player.heavenAway) return 'Heaven already looks away from your next storm.';
  return null;
}

/** Cast a reading: its price paid, and what the stars say. The words, or null if it cannot be cast. */
export function castReading(g: GameContext, id: string, now: number): string | null {
  const s = g.state;
  if (readingBlocker(s, id, now, g.mods())) return null;
  const r = READING_BY_ID[id];
  const source = opportunitySource(s) ?? 'meditate';
  // What can come to nothing is tried first, so the price is never paid for nothing.
  let text = '';
  if (id === 'fatedMeeting') {
    if (!discoverOpportunity(g, source, now)) return 'The stars have nothing for you today. Nothing is spent.';
    text = 'The stalks settle, and somebody is already on the road to you.';
  } else if (id === 'hiddenTreasure') {
    const lead = gainTreasureLead(g);
    if (!lead) return 'The stars show nothing to follow today. Nothing is spent.';
    text = lead;
  } else if (id === 'heavensCalendar') {
    text = readHeavensCalendar(s, now);
  } else if (id === 'threadsToStars') {
    // Ten Thousand Lamps: now and then the weaving gives two.
    addItem(s, 'star_fragment', chance(s.rng, abilityValue(s, 'star') / 100) ? 2 : 1);
    text = 'A Star Fragment comes out of the weaving.';
  } else if (id === 'secretOfDao') {
    const into = gainInsightSpilling(g, focusDao(s), contemplationRate(g) * 3600);
    if (into <= 0) return 'Every Dao you hold is full. Nothing is spent.';
    text = 'For a moment you understand what an hour of stillness would have shown you.';
  } else if (id === 'futureGlimpsed') {
    text = 'You see a little of what you will become.';
  } else if (id === 'heavenLooksAway') {
    s.player.heavenAway = true;
    text = 'Heaven turns its face aside. Your next storm will come gently.';
  } else if (r.buff) {
    s.buffs = s.buffs.filter((b) => b.id !== r.id);
    const lastsSec = r.buff.durationSec * (1 + abilityValue(s, 'eternity') / 100);
    s.buffs.push({ id: r.id, name: r.buff.name, kind: 'pill', modifiers: r.buff.modifiers, remainingSec: lastsSec });
    text = `${r.buff.name}, for ${readingLasts(lastsSec)}.`;
  }
  const cost = readingCost(s, id);
  removeItem(s, 'fate_thread', cost.threads);
  if (cost.fragments) removeItem(s, 'star_fragment', cost.fragments);
  if (cost.years) spendYears(g, cost.years);
  if (atUnity(s, 'constellation')) s.daoPowers.readDay = localDateKey(now);
  s.divination.readings = { ...(s.divination.readings ?? {}), [id]: localDateKey(now) };
  addStat(s, 'readingsCast');
  feedDaos(g, ['star', 'constellation'], 50 * (1 + s.player.realm));
  g.log(`🌟 ${r.name}: ${text}`, 'success');
  // The insight after the reading's own line, so the log reads in the order it happened.
  if (id === 'futureGlimpsed') grantInsight(g, now, 'The stars showed you what you would come to understand.');
  g.invalidate();
  return text;
}

/** How long a reading's buff lasts, in words: "an hour" at the base, "1 hour 15 minutes" with Eternity. */
export function readingLasts(sec: number): string {
  const mins = Math.round(sec / 60);
  if (mins === 60) return 'an hour';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const hours = h ? `${h} hour${h === 1 ? '' : 's'}` : '';
  const minutes = m ? `${m} minute${m === 1 ? '' : 's'}` : '';
  return [hours, minutes].filter(Boolean).join(' ');
}

export function attuneCheck(state: GameState, id: string): { ok: boolean; reason?: string; cost: { threads: number; fragments: number } | null } {
  const m = Object.hasOwn(MANSION_BY_ID, id) ? MANSION_BY_ID[id] : undefined;
  if (!m) return { ok: false, reason: 'Unknown mansion', cost: null };
  const rank = mansionRank(state, id);
  if (rank >= mansionCap(state)) return { ok: false, reason: 'Fully attuned', cost: null };
  const cost = attuneCost(id, rank);
  if (skillLevel(state, 'divination') < m.level) return { ok: false, reason: `Requires Divination ${m.level}`, cost };
  if (itemCount(state, 'fate_thread') < cost.threads) return { ok: false, reason: 'Not enough Fate Threads', cost };
  if (itemCount(state, 'star_fragment') < cost.fragments) return { ok: false, reason: 'Not enough Star Fragments', cost };
  return { ok: true, cost };
}

export function attuneMansion(g: GameContext, id: string): boolean {
  const s = g.state;
  const check = attuneCheck(s, id);
  if (!check.ok || !check.cost) return false;
  removeItem(s, 'fate_thread', check.cost.threads);
  if (check.cost.fragments) removeItem(s, 'star_fragment', check.cost.fragments);
  s.divination.mansions[id] = mansionRank(s, id) + 1;
  addStat(s, 'mansionAttunements');
  feedDaos(g, ['star', 'constellation'], 50 * (1 + s.player.realm));
  const m = MANSION_BY_ID[id];
  g.log(`The ${m.name} mansion ${m.glyph} of the ${m.constellation.name} answers you. (Rank ${s.divination.mansions[id]})`, 'success');
  g.invalidate();
  return true;
}

export function divinationModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  for (const c of CONSTELLATIONS) {
    const modifiers: Modifier[] = [];
    for (const m of c.mansions) {
      const rank = mansionRank(state, m.id);
      if (rank > 0) modifiers.push(...m.perRank.map((x) => ({ key: x.key, value: x.value * rank })));
    }
    if (modifiers.length) out.push({ source: `${c.name} mansions`, modifiers });
  }
  return out;
}

export function rerollCost(state: GameState): number {
  return REROLL_THREADS_PER_REALM * (1 + state.player.realm);
}

export function rerollCheck(state: GameState, now: number): { ok: boolean; reason?: string } {
  if (state.divination.rerollDate === localDateKey(now)) return { ok: false, reason: 'The heavens have already answered today' };
  if (itemCount(state, 'fate_thread') < rerollCost(state)) return { ok: false, reason: 'Not enough Fate Threads' };
  return { ok: true };
}

/** Cast the stalks again: a fresh, luck-biased roll of today's fortune. It can come out worse. */
export function rerollFortune(g: GameContext, now: number): number | null {
  const s = g.state;
  if (!rerollCheck(s, now).ok) return null;
  removeItem(s, 'fate_thread', rerollCost(s));
  const before = s.daily.fortune;
  const luckWithoutFortune = effectiveLuck(s, g.mods()) - before;
  const fortune = Math.round(-DAILY_FORTUNE_RANGE + luckyRoll(s.rng, luckWithoutFortune) * 2 * DAILY_FORTUNE_RANGE);
  s.daily.fortune = fortune;
  s.divination.rerollDate = localDateKey(now);
  addStat(s, 'fortuneRerolls');
  const sign = (n: number) => `${n >= 0 ? '+' : ''}${n}`;
  g.log(`You cast the yarrow stalks again. Today's fortune shifts from ${sign(before)} to ${sign(fortune)} luck.`, fortune > before ? 'success' : fortune < before ? 'warning' : 'info');
  g.invalidate();
  return fortune;
}
