import { ITEMS } from '../../data/items';
import { RIVAL_BY_ID } from '../../data/rivals';
import { SECT_BY_ID, SECT_RANKS, type SectDef } from '../../data/sects';
import {
  DISCIPLE_TITLES,
  enemySectFor,
  SECT_CHAMPIONS,
  WAR_BATTLES_PER_DAY,
  WAR_CHEST_THRESHOLD,
  WAR_LOSS_DAMAGE_PCT,
  WAR_MERIT_PER_LOSS,
  WAR_MERIT_PER_WIN,
  weekIndex,
} from '../../data/sectWar';
import type { DamageType } from '../../data/types';
import { randInt } from '../rng';
import { addStat, type GameContext, type GameState } from '../state';
import { playerStats } from '../stats';
import { addItem } from './inventory';
import { addKarma } from './karma';
import { effectiveLuck } from './luck';
import { changeRelation, duelRival, playerDuelStats, playerProgress, rivalStats, simulateDuel, statsAtProgress, type DuelStats } from './rivals';
import { addContribution, currentSect, treasuryEntries } from './sect';
import { localDateKey } from './time';

// Sect wars. See docs/M5_SPEC.md §4.

const SECT_DAMAGE: Record<string, DamageType> = { bloodMoon: 'soul', hundredPills: 'qi', nineStar: 'qi', myriadBeast: 'qi' };

export function enemySect(state: GameState, now: number): SectDef | null {
  const sect = currentSect(state);
  return sect ? SECT_BY_ID[enemySectFor(sect.id, weekIndex(now))] : null;
}

export function battlesLeft(state: GameState, now: number): number {
  return state.sectWar.date === localDateKey(now) ? Math.max(0, WAR_BATTLES_PER_DAY - state.sectWar.battles) : WAR_BATTLES_PER_DAY;
}

export interface WarOpponent {
  name: string;
  stats: DuelStats;
  rivalId: string | null;
}

export function nextOpponent(state: GameState, now: number): WarOpponent | null {
  const enemy = enemySect(state, now);
  if (!enemy) return null;
  const index = WAR_BATTLES_PER_DAY - battlesLeft(state, now);
  if (index >= WAR_BATTLES_PER_DAY) return null;
  if (index === WAR_BATTLES_PER_DAY - 1) {
    const rival = RIVAL_BY_ID[SECT_CHAMPIONS[enemy.id]];
    return { name: `${rival.name}, champion of the ${enemy.name}`, stats: rivalStats(state, rival), rivalId: rival.id };
  }
  return {
    name: `${enemy.name} ${DISCIPLE_TITLES[Math.min(DISCIPLE_TITLES.length - 1, index)]}`,
    stats: statsAtProgress(playerProgress(state) + (index - 2) * 0.08, 0.9 + 0.05 * index, null, SECT_DAMAGE[enemy.id] ?? 'physical'),
    rivalId: null,
  };
}

export interface WarBattleResult {
  opponent: string;
  won: boolean;
  merit: number;
  stones: number;
}

export function fightWarBattle(g: GameContext, now: number): WarBattleResult | null {
  const s = g.state;
  const sect = currentSect(s);
  const enemy = enemySect(s, now);
  const opponent = nextOpponent(s, now);
  if (!sect || !enemy || !opponent) return null;

  const key = localDateKey(now);
  if (s.sectWar.date !== key) s.sectWar = { ...s.sectWar, date: key, battles: 0, wins: 0 };

  const won = opponent.rivalId
    ? duelRival(g, opponent.rivalId).won
    : simulateDuel(s.rng, playerDuelStats(g), opponent.stats, effectiveLuck(s, g.mods())).won;
  const realm = s.player.realm;
  let merit = WAR_MERIT_PER_LOSS;
  let stones = 0;
  if (won) {
    merit = WAR_MERIT_PER_WIN * (1 + realm) * (opponent.rivalId ? 2 : 1);
    stones = Math.round(15 * Math.pow(4, realm));
    s.spiritStones += stones;
    addContribution(s, merit);
    s.sectWar.wins++;
    if (sect.alignment === 'righteous' && enemy.alignment === 'demonic') addKarma(g, 1);
    if (sect.alignment === 'demonic' && enemy.alignment === 'righteous') addKarma(g, -1);
    if (opponent.rivalId) changeRelation(g, opponent.rivalId, -5);
  } else {
    s.player.hp = Math.max(1, s.player.hp - playerStats(s, g.mods()).maxHp * WAR_LOSS_DAMAGE_PCT);
    if (opponent.rivalId) changeRelation(g, opponent.rivalId, 2);
  }
  s.sectWar.battles++;
  s.sectWar.weekMerit += merit;
  s.sectWar.totalMerit += merit;
  addStat(s, won ? 'warWins' : 'warLosses');
  g.log(`Sect war, ${won ? 'victory' : 'defeat'} against the ${opponent.name}: +${merit} merit.`, won ? 'success' : 'warning');
  return { opponent: opponent.name, won, merit, stones };
}

/** At the turn of the week, pay out the war chest for enough merit. */
export function tickSectWar(g: GameContext, now: number): void {
  const s = g.state;
  const week = weekIndex(now);
  if (s.sectWar.week === week) return;
  const sect = currentSect(s);
  if (sect && s.sectWar.week !== -1 && s.sectWar.weekMerit >= WAR_CHEST_THRESHOLD) {
    const stones = Math.round(200 * Math.pow(4, s.player.realm) * SECT_RANKS[s.sect.rank].stipend);
    s.spiritStones += stones;
    const prizes = treasuryEntries(sect).filter((e) => e.rank <= s.sect.rank);
    const prize = prizes[randInt(s.rng, 0, prizes.length - 1)];
    addItem(s, prize.itemId, prize.qty ?? 1);
    g.log(`The week’s war is over. For ${s.sectWar.weekMerit} merit the sect awards ${stones.toLocaleString()} spirit stones and ${ITEMS[prize.itemId].name}.`, 'loot');
  }
  s.sectWar = { ...s.sectWar, week, weekMerit: 0 };
}
