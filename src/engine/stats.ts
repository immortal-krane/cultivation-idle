import { ITEMS } from '../data/items';
import { REALMS } from '../data/realms';
import type { DamageType } from '../data/types';
import type { GameState, ModifierTotals } from './state';

export const UNARMED_SPEED_SEC = 2.6;
export const BASE_CRIT_CHANCE = 5;
export const CRIT_MULT = 1.5;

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
  lifesteal: number;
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
  const maxQi = base.maxQi * sm + mods.maxQiFlat;

  return {
    realm: p.realm,
    maxHp: Math.round((base.hp * sm + mods.maxHpFlat) * (1 + mods.maxHpPct / 100)),
    attack: (base.attack * sm + mods.attackFlat) * (1 + mods.attackPct / 100),
    accuracy: base.accuracy * sm + mods.accuracyFlat,
    evasion: base.evasion * sm + mods.evasionFlat,
    defense: {
      physical: base.defense * sm + mods.physiqueFlat,
      qi: base.defense * 0.6 * sm + mods.qiShieldFlat,
      soul: base.defense * 0.3 * sm + mods.soulDefenseFlat,
    },
    maxQi,
    qiRegen: 1 + maxQi * 0.02 + mods.qiRegenFlat,
    hpRegen: mods.hpRegenFlat,
    attackIntervalSec: speed / (1 + mods.attackSpeedPct / 100),
    critChance: Math.min(100, BASE_CRIT_CHANCE + mods.critChancePct),
    lifesteal: mods.lifestealPct,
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
