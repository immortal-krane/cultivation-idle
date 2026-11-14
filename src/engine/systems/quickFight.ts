import { LAST_STAND_BELOW, LAST_STAND_SPEED, SHELL_EVERY_SEC, SHELL_SEC, SHELL_TAKES, TIDE_DRAIN_PCT, TIDE_EVERY_SEC, TIDE_MAX_STACKS, type HabitId } from '../../data/bossHabits';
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
 * The habits a quick fight can play out (data/bossHabits.ts; the world bosses past Dao Ancestor,
 * roadmap stage 38, the owner's choice of quick assaults with habits). Soul backlash punishes arts
 * cast close together, and a quick fight has no arts, so it is not among them.
 */
export type QuickHabit = Exclude<HabitId, 'soulBacklash'>;

/** Whether the stone shell is up at this second of the fight: the last SHELL_SEC of every SHELL_EVERY_SEC. */
export const shellUp = (t: number) => t % SHELL_EVERY_SEC >= SHELL_EVERY_SEC - SHELL_SEC;

/** Venom tide stacks at this second of the fight. */
export const tideStacks = (t: number) => Math.min(TIDE_MAX_STACKS, Math.floor(t / TIDE_EVERY_SEC));

/**
 * Both sides attack until one reaches 0 vitality or time runs out. It goes from blow to blow rather
 * than in fixed steps, so a long fight (a guardian with a deep well of vitality) costs no more to
 * work out than a short one. A habit, when the foe has one, plays out as it does in a full fight:
 * the venom tide drains you between blows, the stone shell turns blows of your kind, and the last
 * stand quickens it below LAST_STAND_BELOW of its vitality.
 */
export function simulateFight(rng: RngState, player: DuelStats, playerHp: number, enemy: DuelStats, enemyHp: number, maxSec: number, habit: QuickHabit | null = null): FightResult {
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
    if (habit === 'venomTide') {
      // The tide drains a share of your vitality every second, by the stacks it has built.
      const drain = (tideStacks(t) * TIDE_DRAIN_PCT * player.maxHp * next) / 100;
      php -= drain;
      taken += drain;
      if (php <= 0) {
        t += next;
        break;
      }
    }
    t += next;
    pt -= next;
    et -= next;
    if (pt <= 1e-9) {
      pt += player.attackIntervalSec;
      const blow = strike(rng, player, enemy, player.arts ?? 1) * (habit === 'stoneShell' && shellUp(t) ? SHELL_TAKES[player.damageType] : 1);
      const d = Math.min(ehp, blow);
      ehp -= d;
      dealt += d;
    }
    if (et <= 1e-9 && ehp > 0) {
      const quick = habit === 'lastStand' && ehp < enemy.maxHp * LAST_STAND_BELOW;
      et += enemy.attackIntervalSec / (quick ? LAST_STAND_SPEED : 1);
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
