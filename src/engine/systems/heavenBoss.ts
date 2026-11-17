import { CALAMITY_BY_ID, CALAMITY_STRIKE_MAX, CALAMITY_STRIKE_SEC, type CalamityForm } from '../../data/heavenBoss';
import type { WorldBossDef } from '../../data/worldBosses';
import { addStat, type GameContext } from '../state';
import { playerStats } from '../stats';
import { feedDaos } from './dao';
import { partnerAssaultAttack } from './companions';
import { monsterDuelStats, simulateFight } from './quickFight';
import { playerDuelStats } from './rivals';
import { bossForRealm } from './worldBoss';

// Heaven's Calamity (data/heavenBoss.ts, supabase/migrations/021_heaven_calamity.sql): the week's foe
// that every signed-in player strikes together. The game fights each strike against the form at the
// striker's own realm and sends the share of its vitality taken; the server keeps the shared pool.

/** The Calamity as it meets a cultivator of this realm: the world boss of that realm, in its form. */
export function calamityFoe(realm: number, form: CalamityForm): WorldBossDef {
  const base = bossForRealm(realm);
  const f = CALAMITY_BY_ID[form];
  return { ...base, id: form, name: f.name, icon: f.icon, element: f.element, habit: f.habit, description: f.says };
}

/** Why this cultivator cannot strike now, or null. */
export function calamityBlocker(g: GameContext): string | null {
  const s = g.state;
  if (s.player.realm < 1) return 'The Calamity only shows itself to cultivators of Qi Refining or higher.';
  if (s.player.hp < playerStats(s, g.mods()).maxHp * 0.5) return 'Recover to half vitality first.';
  return null;
}

export interface CalamityStrike {
  /** The share of its vitality at your realm taken, in hundredths, as the server counts it. */
  points: number;
  damage: number;
  seconds: number;
  died: boolean;
}

/**
 * One strike, fought here: up to a minute, your Dao companion beside you, its habit played out. Your
 * vitality pays for it as an assault on the world boss does. Null when you cannot strike.
 */
export function strikeCalamity(g: GameContext, form: CalamityForm): CalamityStrike | null {
  if (calamityBlocker(g)) return null;
  const s = g.state;
  const foe = calamityFoe(s.player.realm, form);
  const me = playerDuelStats(g);
  const r = simulateFight(s.rng, { ...me, attack: me.attack + partnerAssaultAttack(s) }, s.player.hp, monsterDuelStats(foe), foe.hp, CALAMITY_STRIKE_SEC, foe.habit ?? null);
  s.player.hp = Math.max(1, r.playerHp);
  addStat(s, 'worldBossAssaults');
  addStat(s, 'worldBossDamage', r.damageDealt);
  feedDaos(g, ['destruction'], 100 * (1 + s.player.realm));
  const points = Math.round(Math.min(CALAMITY_STRIKE_MAX, (r.damageDealt / foe.hp) * 100) * 100) / 100;
  g.log(`${foe.icon} You strike ${foe.name}: ${points.toFixed(2)} points${r.died ? ', before it smashes you aside' : ''}.`, r.died ? 'warning' : 'info');
  g.invalidate();
  return { points, damage: r.damageDealt, seconds: r.seconds, died: r.died };
}
