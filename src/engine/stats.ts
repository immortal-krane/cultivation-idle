import { bodyMight } from '../data/bodyRoad';
import { ITEMS } from '../data/items';
import { REALMS } from '../data/realms';
import type { DamageType } from '../data/types';
import type { GameState, ModifierTotals } from './state';

export const UNARMED_SPEED_SEC = 2.6;
export const BASE_CRIT_CHANCE = 5;
export const CRIT_MULT = 1.5;
/**
 * Crit chance stops at 100%; what is over it goes into how hard a crit lands, each point a point
 * of crit damage (a player asked whether 120% was wasted: it was).
 */
export const critMultOf = (s: { critMult?: number }) => s.critMult ?? CRIT_MULT;

export interface CombatStats {
  realm: number;
  maxHp: number;
  attack: number;
  accuracy: number;
  evasion: number;
  defense: Record<DamageType, number>;
  maxQi: number;
  qiRegen: number;
  hpRegen: number;
  attackIntervalSec: number;
  critChance: number;
  /** A crit's damage, ×: 1.5, and more once crit chance passes 100%. */
  critMult?: number;
  lifesteal: number;
  /** Body Might (data/bodyRoad.ts): already in `attack`, shown on its own. */
  might?: number;
}

export function stageMult(stage: number): number {
  return 1 + 0.1 * stage;
}

export function playerStats(state: GameState, mods: ModifierTotals): CombatStats {
  const p = state.player;
  const base = REALMS[p.realm].stats;
  const sm = stageMult(p.stage);
  const weapon = state.equipment.weapon ? ITEMS[state.equipment.weapon]?.equip : undefined;
  const speed = weapon?.attackSpeedSec ?? UNARMED_SPEED_SEC;
  // A flat bonus first, then a share of the whole: the share is what keeps a bonus worth having
  // realms after it was earned (the Daos' percentages, Zyrteq's ask for the Dao of Earth).
  const pct = (n: number) => 1 + n / 100;
  const maxQi = (base.maxQi * sm + mods.maxQiFlat) * pct(mods.maxQiPct);
  // Blood Burning (data/lifespan.ts) multiplies on its own, as Life Fire does for qi.
  const maxHp = Math.round((base.hp * sm + mods.maxHpFlat) * pct(mods.maxHpPct) * pct(Math.max(0, mods.maxHpMorePct)));
  const physical = (base.defense * sm + mods.physiqueFlat) * pct(mods.physiquePct);
  // Body Might (the Body Road, from Bone Forging): added to Attack once, after every multiplier, so
  // nothing that reads Attack gets it twice.
  const might = bodyMight(state.bodyRoad?.realm ?? 0, p.activePath === 'quan', physical, maxHp, base);

  return {
    realm: p.realm,
    maxHp,
    attack: (base.attack * sm + mods.attackFlat) * (1 + mods.attackPct / 100) * pct(Math.max(0, mods.attackMorePct)) + might,
    accuracy: (base.accuracy * sm + mods.accuracyFlat) * pct(mods.accuracyPct),
    evasion: (base.evasion * sm + mods.evasionFlat) * pct(mods.evasionPct),
    defense: {
      physical,
      qi: (base.defense * 0.6 * sm + mods.qiShieldFlat) * pct(mods.qiShieldPct),
      soul: (base.defense * 0.3 * sm + mods.soulDefenseFlat) * pct(mods.soulDefensePct),
    },
    maxQi,
    qiRegen: (1 + maxQi * 0.02 + mods.qiRegenFlat) * pct(mods.qiRegenPct),
    hpRegen: mods.hpRegenFlat + (maxHp * mods.hpRegenPct) / 100 / 60,
    attackIntervalSec: speed / (1 + mods.attackSpeedPct / 100),
    critChance: Math.min(100, BASE_CRIT_CHANCE + mods.critChancePct),
    critMult: CRIT_MULT + Math.max(0, BASE_CRIT_CHANCE + mods.critChancePct - 100) / 100,
    lifesteal: mods.lifestealPct,
    ...(might ? { might } : {}),
  };
}

export const BASE_TOXICITY_THRESHOLD = 40;

export function toxicityThreshold(mods: ModifierTotals): number {
  return BASE_TOXICITY_THRESHOLD + mods.toxicityThreshold;
}

/** Pill efficacy falls off once toxicity passes the threshold. */
export function pillEfficacy(toxicity: number, mods: ModifierTotals): number {
  const over = Math.max(0, toxicity - toxicityThreshold(mods));
  return Math.max(0.1, 1 - over / 100);
}
