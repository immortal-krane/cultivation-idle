import { DAILY_FORTUNE_RANGE } from '../../data/daily';
import { feedDaos } from './dao';
import { attuneCost, CONSTELLATIONS, MANSION_BY_ID, MAX_MANSION_RANK, REROLL_THREADS_PER_REALM } from '../../data/divination';
import type { Modifier } from '../../data/types';
import { addStat, type GameContext, type GameState } from '../state';
import { itemCount, removeItem } from './inventory';
import { effectiveLuck, luckyRoll } from './luck';
import { skillLevel } from './skills';
import { localDateKey } from './time';

// Divination. See docs/SPEC.md (M6) §4.

export function mansionRank(state: GameState, id: string): number {
  return state.divination.mansions[id] ?? 0;
}

export function attuneCheck(state: GameState, id: string): { ok: boolean; reason?: string; cost: { threads: number; fragments: number } | null } {
  const m = MANSION_BY_ID[id];
  if (!m) return { ok: false, reason: 'Unknown mansion', cost: null };
  const rank = mansionRank(state, id);
  if (rank >= MAX_MANSION_RANK) return { ok: false, reason: 'Fully attuned', cost: null };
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
