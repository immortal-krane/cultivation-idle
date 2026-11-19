import { MONSTERS, REGIONS, TECHNIQUES } from '../data/combat';
import { Game } from './game';
import { deserialize, serialize } from './save';
import type { GameState } from './state';
import { playerStats } from './stats';
import { newCombatState, tickCombat } from './systems/combat';

/**
 * Practice against a boss (a review, 2026-11-18, after Yi Xian's builds tried against a fight): after
 * a defeat, the fight is fought again on a copy of your cultivator, as you are or in one of your saved
 * sets, by the ordinary rules of combat. Nothing of it reaches the real game: not a pill eaten, not a
 * kill, not a reward. Two sets meet the same foe with the same luck (a fixed seed), so the difference
 * between them is the sets, and the result says how long you lasted, how much of the foe was left and
 * which arts did the most.
 */

/** How long a practice fight may run, in fight seconds, before it is called. */
export const PRACTICE_MAX_SEC = 600;
/** The step a practice fight is fought in: the same as the game's own ticks at a steady pace. */
const STEP = 0.2;
/** The luck both sides of a comparison meet: the same opening attacks for every set. */
const PRACTICE_SEED = 20261118;

export interface PracticeResult {
  /** What was worn: a saved set's name, or "As you are". */
  label: string;
  outcome: 'won' | 'lost' | 'held';
  /** Fight seconds until it ended (or the limit). */
  seconds: number;
  /** The foe's vitality left, 0 to 1. */
  foeLeft: number;
  /** Your vitality left, 0 to 1. */
  hpLeft: number;
  /** Damage by source, most first: each art by name, then your own blows and your allies'. */
  damage: { source: string; amount: number }[];
  total: number;
}

/** Fight `monsterId` on a copy of `source`, wearing saved set `setIndex` (or as you are, for null). */
export function practiceFight(source: GameState, monsterId: string, setIndex: number | null, maxSec = PRACTICE_MAX_SEC): PracticeResult | null {
  const m = MONSTERS[monsterId];
  if (!m) return null;
  // A copy through the save format: nothing shared with the real state, nothing written back.
  const state = deserialize(serialize(source));
  state.rng.seed = PRACTICE_SEED;
  const g = new Game(state, 'practice');
  g.saveNow = () => false;
  const set = setIndex !== null ? state.gearSets[setIndex] : null;
  if (setIndex !== null) {
    if (!set) return null;
    g.wearGearSet(setIndex);
  }
  // Rested and ready, as for a fight you chose to start.
  const stats = playerStats(state, g.mods());
  state.player.hp = stats.maxHp;
  state.player.qi = stats.maxQi;
  state.buffs = state.buffs.filter((b) => b.kind !== 'technique');
  const region = REGIONS.find((r) => r.monsters.includes(monsterId))?.id ?? REGIONS[0].id;
  state.action = { type: 'combat', regionId: region, monsterId } as GameState['action'];
  state.combat = newCombatState(monsterId);
  const foeMax = Math.max(1, state.combat.enemyHp);

  const damage = new Map<string, number>();
  let killed = false;
  g.blow = (b) => {
    if (b.kind === 'kill') killed = true;
    if (b.kind !== 'strike') return;
    const source = b.technique ? (TECHNIQUES[b.technique]?.name ?? b.technique) : b.by === 'ally' ? 'Your beasts and puppets' : 'Your own blows';
    damage.set(source, (damage.get(source) ?? 0) + b.amount);
  };

  let t = 0;
  let foeLeft = 1;
  while (t < maxSec) {
    tickCombat(g, STEP);
    t += STEP;
    if (killed) {
      foeLeft = 0;
      break;
    }
    if (state.action?.type !== 'combat' || !state.combat) break;
    foeLeft = Math.max(0, state.combat.enemyHp / foeMax);
  }
  const lost = !killed && state.action?.type !== 'combat';
  const hpMax = playerStats(state, g.mods()).maxHp;
  const list = [...damage.entries()].map(([source, amount]) => ({ source, amount })).sort((a, b) => b.amount - a.amount);
  return {
    label: set ? set.name : 'As you are',
    outcome: killed ? 'won' : lost ? 'lost' : 'held',
    seconds: Math.round(t * 10) / 10,
    foeLeft,
    hpLeft: lost ? 0 : Math.max(0, Math.min(1, state.player.hp / Math.max(1, hpMax))),
    damage: list,
    total: list.reduce((n, d) => n + d.amount, 0),
  };
}
