import { ITEMS } from '../../data/items';
import { feedDaos } from './dao';
import {
  WORLD_BOSS_ASSAULT_SEC,
  WORLD_BOSS_ATTEMPTS_PER_DAY,
  WORLD_BOSS_BY_ID,
  WORLD_BOSS_RESPAWN_HOURS,
  WORLD_BOSS_TIERS,
  WORLD_BOSSES,
  WORLD_DAMAGE_PCT_PER_HOUR,
  type WorldBossDef,
} from '../../data/worldBosses';
import { randInt, weightedPick } from '../rng';
import { addStat, type GameContext, type GameState, type WorldBossState, earnStones } from '../state';
import { playerStats } from '../stats';
import { addItem } from './inventory';
import { partnerAssaultAttack } from './companions';
import { monsterDuelStats, simulateFight } from './quickFight';
import { playerDuelStats } from './rivals';
import { localDateKey } from './time';
import { amount } from '../numText';

// World bosses. See docs/SPEC.md (M5) §3.

/** The strongest world boss at or below your realm. */
export function bossForRealm(realm: number): WorldBossDef {
  const fitting = WORLD_BOSSES.filter((b) => b.realm <= Math.max(1, realm));
  return fitting.reduce((best, b) => (b.realm > best.realm ? b : best), fitting[0]);
}

export function currentWorldBoss(state: GameState): WorldBossDef | null {
  return state.worldBoss.bossId ? (WORLD_BOSS_BY_ID[state.worldBoss.bossId] ?? null) : null;
}

function spawn(g: GameContext, now: number): void {
  const s = g.state;
  const def = bossForRealm(s.player.realm);
  Object.assign(s.worldBoss, { bossId: def.id, hp: def.hp, maxHp: def.hp, spawnedAt: now, lastWorldTick: now, playerDamage: 0, slainAt: null, claimed: false });
  g.log(`${def.icon} A world boss appears: the ${def.name}! Cultivators everywhere rush to fight it.`, 'realm');
}

export function tickWorldBoss(g: GameContext, now: number): void {
  const s = g.state;
  const wb = s.worldBoss;
  if (s.player.realm < 1) return;
  if (!wb.bossId) return spawn(g, now);
  // A boss that stood before its vitality was recalibrated (roadmap stage 38): scaled to the new
  // number, its wounds and your share of them kept as they were.
  const def = WORLD_BOSS_BY_ID[wb.bossId];
  if (def && wb.maxHp > 0 && wb.maxHp !== def.hp) {
    const k = def.hp / wb.maxHp;
    wb.hp *= k;
    wb.playerDamage *= k;
    wb.maxHp = def.hp;
  }
  if (wb.slainAt !== null) {
    if (now - wb.slainAt < WORLD_BOSS_RESPAWN_HOURS * 3_600_000) return;
    // The next one comes on time whether or not the last was claimed: a share left unclaimed is
    // paid out as it goes, and one too small to earn anything no longer holds the next back (review F36).
    if (!wb.claimed) claimWorldBoss(g);
    spawn(g, now);
    return;
  }
  const hours = (now - wb.lastWorldTick) / 3_600_000;
  if (hours <= 0) return;
  wb.hp -= wb.maxHp * (WORLD_DAMAGE_PCT_PER_HOUR / 100) * hours;
  wb.lastWorldTick = now;
  if (wb.hp <= 0) slay(g, now);
}

function slay(g: GameContext, now: number): void {
  const wb = g.state.worldBoss;
  wb.hp = 0;
  wb.slainAt = now;
  g.log(`The ${currentWorldBoss(g.state)?.name} has fallen! Claim your share of the spoils.`, 'loot');
}

export function attemptsLeft(state: GameState, now: number): number {
  const wb = state.worldBoss;
  return wb.attemptsDate === localDateKey(now) ? Math.max(0, WORLD_BOSS_ATTEMPTS_PER_DAY - wb.attempts) : WORLD_BOSS_ATTEMPTS_PER_DAY;
}

export function playerShare(wb: WorldBossState): number {
  return wb.maxHp > 0 ? wb.playerDamage / wb.maxHp : 0;
}

export function rewardTier(share: number) {
  return WORLD_BOSS_TIERS.find((t) => share >= t.share) ?? null;
}

export interface WorldBossAssault {
  damage: number;
  seconds: number;
  died: boolean;
  slain: boolean;
}

export function assaultWorldBoss(g: GameContext, now: number): WorldBossAssault | null {
  const s = g.state;
  const wb = s.worldBoss;
  const def = currentWorldBoss(s);
  if (!def || wb.slainAt !== null || attemptsLeft(s, now) <= 0) return null;
  const maxHp = playerStats(s, g.mods()).maxHp;
  if (s.player.hp < maxHp * 0.5) return null;

  // Your Dao companion fights beside you, adding to your strikes.
  const me = playerDuelStats(g);
  const r = simulateFight(s.rng, { ...me, attack: me.attack + partnerAssaultAttack(s) }, s.player.hp, monsterDuelStats(def), wb.hp, WORLD_BOSS_ASSAULT_SEC, def.habit ?? null);
  const key = localDateKey(now);
  wb.attempts = wb.attemptsDate === key ? wb.attempts + 1 : 1;
  wb.attemptsDate = key;
  wb.hp -= r.damageDealt;
  wb.playerDamage += r.damageDealt;
  s.player.hp = Math.max(1, r.playerHp);
  addStat(s, 'worldBossAssaults');
  feedDaos(g, ['destruction'], 100 * (1 + s.player.realm));
  addStat(s, 'worldBossDamage', r.damageDealt);
  g.log(`You strike the ${def.name} for ${amount(Math.round(r.damageDealt))} damage${r.died ? ' before it smashes you aside' : ''}.`, r.died ? 'warning' : 'info');
  if (wb.hp <= 0) slay(g, now);
  return { damage: r.damageDealt, seconds: r.seconds, died: r.died, slain: wb.slainAt !== null };
}

export function claimWorldBoss(g: GameContext): string[] | null {
  const s = g.state;
  const wb = s.worldBoss;
  const def = currentWorldBoss(s);
  if (!def || wb.slainAt === null || wb.claimed) return null;
  wb.claimed = true;
  const tier = rewardTier(playerShare(wb));
  if (!tier) {
    g.log(`You did too little against the ${def.name} to claim a share.`, 'warning');
    return [];
  }
  const gained: string[] = [];
  const stones = Math.round(def.stones * tier.stoneMult);
  earnStones(s, stones, 'World bosses');
  gained.push(`💠 ${amount(stones)} spirit stones`);
  const tables = tier.id === 'gold' ? [def.silver, def.gold] : tier.id === 'silver' ? [def.silver] : [];
  for (const table of tables) {
    const pick = weightedPick(s.rng, table, (e) => e.weight);
    const qty = randInt(s.rng, pick.min, pick.max);
    addItem(s, pick.itemId, qty);
    gained.push(`${ITEMS[pick.itemId].icon} ${qty}× ${ITEMS[pick.itemId].name}`);
  }
  wb.kills++;
  addStat(s, `worldBoss_${tier.id}`);
  g.log(`${tier.name} share of the ${def.name}: ${gained.join(', ')}.`, 'loot');
  return gained;
}
