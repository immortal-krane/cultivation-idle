import { ITEMS } from '../../data/items';
import { eldersOf } from '../../data/sectElders';
import { elderStats } from './elders';
import { RIVAL_BY_ID } from '../../data/rivals';
import { SECT_BY_ID, SECT_RANKS, type SectDef } from '../../data/sects';
import {
  enemySectFor,
  SECT_CHAMPIONS,
  WAR_BATTLES_PER_DAY,
  WAR_CHEST_THRESHOLD,
  WAR_DISCIPLES,
  WAR_LOSS_DAMAGE_PCT,
  WAR_MERIT_PER_LOSS,
  WAR_MERIT_PER_WIN,
  weekIndex,
} from '../../data/sectWar';
import type { DamageType } from '../../data/types';
import { randInt } from '../rng';
import { addStat, type GameContext, type GameState, earnStones } from '../state';
import { playerStats } from '../stats';
import { addItem } from './inventory';
import { addKarma } from './karma';
import { effectiveLuck } from './luck';
import { changeRelation, duelRival, npcProgress, rivalGone, playerDuelStats, rivalStats, simulateDuel, statsAtProgress, type DuelStats } from './rivals';
import { addContribution, currentSect, treasuryEntries } from './sect';
import { localDateKey } from './time';
import { amount } from '../numText';

// Sect wars. See docs/SPEC.md (M5) §4.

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
    // A champion the story has killed sends no one: an elder stands in (systems/rivals.ts, rivalGone).
    if (rival && !rivalGone(state, rival.id)) return { name: `${rival.name}, champion of the ${enemy.name}`, stats: rivalStats(state, rival), rivalId: rival.id };
    // The Upper Lands' sects send an elder of their own: none of your generation fights for them.
    const elder = eldersOf(enemy.id).find((e) => e.role === 'elder');
    if (elder) return { name: `Elder ${elder.name} of the ${enemy.name}`, stats: elderStats(state, elder), rivalId: null };
  }
  // A disciple on the world's clock, not a copy of you (data/sectWar.ts, WAR_DISCIPLES).
  const d = WAR_DISCIPLES[Math.min(WAR_DISCIPLES.length - 1, index)];
  const progress = npcProgress(state, `war:${enemy.id}:${index}`, d.talent, d.root);
  return {
    name: `${enemy.name} ${d.title}`,
    stats: statsAtProgress(progress, d.talent, null, SECT_DAMAGE[enemy.id] ?? 'physical', d.root),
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
  // Pay is for the realm of whoever you beat, not your own: beating an outer disciple far below you
  // is worth what an outer disciple is worth.
  const realm = opponent.stats.realm;
  let merit = WAR_MERIT_PER_LOSS;
  let stones = 0;
  if (won) {
    s.sectWar.bestRealm = Math.max(s.sectWar.bestRealm ?? -1, realm);
    merit = WAR_MERIT_PER_WIN * (1 + realm) * (opponent.rivalId ? 2 : 1);
    stones = Math.round(15 * Math.pow(4, realm));
    earnStones(s, stones, 'Sect war');
    addContribution(s, merit);
    s.sectWar.wins++;
    if (sect.alignment === 'righteous' && enemy.alignment === 'demonic') addKarma(g, 1, `Fought the ${enemy.name} in a sect war`);
    if (sect.alignment === 'demonic' && enemy.alignment === 'righteous') addKarma(g, -1, `Fought the ${enemy.name} in a sect war`);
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
    // The chest is sized by the strongest foe beaten this week, not by your own realm.
    const stones = Math.round(200 * Math.pow(4, Math.max(0, s.sectWar.bestRealm ?? 0)) * SECT_RANKS[s.sect.rank].stipend);
    earnStones(s, stones, 'Sect war');
    const prizes = treasuryEntries(sect).filter((e) => e.rank <= s.sect.rank);
    const prize = prizes[randInt(s.rng, 0, prizes.length - 1)];
    addItem(s, prize.itemId, prize.qty ?? 1);
    g.log(`The week’s war is over. For ${s.sectWar.weekMerit} merit the sect awards ${amount(stones)} spirit stones and ${ITEMS[prize.itemId].name}.`, 'loot');
  }
  s.sectWar = { ...s.sectWar, week, weekMerit: 0, bestRealm: -1 };
}
