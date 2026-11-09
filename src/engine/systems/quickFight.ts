import type { MonsterDef } from '../../data/types';
import { nextFloat, type RngState } from '../rng';
import { strike, type DuelStats } from './rivals';

// Instant, simulated fights to the death (secret realm floors, world boss assaults).

export function monsterDuelStats(m: Pick<MonsterDef, 'realm' | 'hp' | 'attack' | 'accuracy' | 'evasion' | 'defense' | 'attackIntervalSec' | 'element' | 'damageType'>, scale = 1): DuelStats {
  // Scaling makes a monster tougher and harder-hitting, not harder to hit.
  return {
    realm: m.realm,
    maxHp: m.hp * scale,
    attack: m.attack * scale,
    accuracy: m.accuracy,
    evasion: m.evasion,
    defense: { physical: m.defense * scale, qi: m.defense * 0.8 * scale, soul: m.defense * 0.5 * scale },
    attackIntervalSec: m.attackIntervalSec,
    critChance: 0,
    element: m.element,
    damageType: m.damageType,
  };
}

export interface FightResult {
  won: boolean;
  died: boolean;
  damageDealt: number;
  damageTaken: number;
  seconds: number;
  playerHp: number;
  enemyHp: number;
}

/**
 * Both sides attack until one reaches 0 vitality or time runs out. It goes from blow to blow rather
 * than in fixed steps, so a long fight (a guardian with a deep well of vitality) costs no more to
 * work out than a short one.
 */
export function simulateFight(rng: RngState, player: DuelStats, playerHp: number, enemy: DuelStats, enemyHp: number, maxSec: number): FightResult {
  let php = playerHp;
  let ehp = enemyHp;
  let pt = player.attackIntervalSec * nextFloat(rng) * 0.5;
  let et = enemy.attackIntervalSec * (0.5 + nextFloat(rng) * 0.5);
  let t = 0;
  let dealt = 0;
  let taken = 0;
  while (php > 0 && ehp > 0) {
    const next = Math.min(pt, et);
    if (t + next > maxSec) {
      t = maxSec;
      break;
    }
    t += next;
    pt -= next;
    et -= next;
    if (pt <= 1e-9) {
      pt += player.attackIntervalSec;
      const d = Math.min(ehp, strike(rng, player, enemy, player.arts ?? 1));
      ehp -= d;
      dealt += d;
    }
    if (et <= 1e-9 && ehp > 0) {
      et += enemy.attackIntervalSec;
      const d = strike(rng, enemy, player, 1);
      php -= d;
      taken += d;
    }
  }
  return { won: ehp <= 0, died: php <= 0, damageDealt: dealt, damageTaken: taken, seconds: t, playerHp: Math.max(0, php), enemyHp: Math.max(0, ehp) };
}

/** Estimated win chance for a fight from the given vitality (private RNG). */
export function fightOdds(player: DuelStats, playerHp: number, enemy: DuelStats, maxSec: number, runs = 60): number {
  const rng = { seed: 0xf16 };
  let wins = 0;
  for (let i = 0; i < runs; i++) if (simulateFight(rng, player, playerHp, enemy, enemy.maxHp, maxSec).won) wins++;
  return wins / runs;
}
