import { PATHS, TECHNIQUES } from '../../data/combat';
import type { TechniqueDef } from '../../data/types';
import type { CombatStats } from '../stats';
import type { GameState } from '../state';
import { masteryCooldownMult, masteryCostMult, masteryTier } from './combat';

/**
 * What the belt costs to run, against what the path earns.
 *
 * Techniques auto-cast in slot order, which makes the order the single biggest decision on the
 * Techniques page — and, until now, an invisible one. Formation's level-34 array never fired at
 * any point in the game's life, not because it was expensive but because the level-1 array in the
 * first slot drank every charge before it could save up. Soul's finisher had the same problem.
 * Both took a fight simulation to find, because nothing on screen said a word about it.
 *
 * This is the arithmetic a player would have to do by hand to see that coming.
 *
 * It is an estimate and says so: real cooldowns interleave, fights end, and a technique that is
 * gated on something else (a heal at full health, a detonation with no stacks) will not fire as
 * often as its cooldown allows. It is right about the thing that matters — whether the slots above
 * a technique consume more than the path brings in.
 */

export interface SlotEconomy {
  slot: number;
  technique: TechniqueDef | null;
  /** Cooldown after mastery, in seconds. */
  cooldownSec: number;
  qiPerMin: number;
  resourcePerMin: number;
  flagsPerMin: { itemId: string; qty: number } | null;
  /** True when the slots above this one already spend everything the path earns. */
  starvedOfResource: boolean;
  starvedOfQi: boolean;
  /** Fires only in particular circumstances, so its cost is not steady demand. */
  conditional: boolean;
}

export interface LoadoutEconomy {
  resourceName: string;
  resourceIncomePerMin: number;
  resourceDemandPerMin: number;
  qiIncomePerMin: number;
  qiDemandPerMin: number;
  slots: SlotEconomy[];
  /** The first slot that cannot be paid for, or -1 when the belt is affordable. */
  firstStarved: number;
}

/** A technique that only fires in a particular situation, so it is not a steady drain. */
function isConditional(t: TechniqueDef): boolean {
  if (t.healPctMaxHp && !t.damageMult) return true; // a heal waits for you to be hurt
  if (t.detonatePerStack) return true; // waits for stacks
  if (t.chainDamagePerLink) return true; // waits for a chain
  if (t.buff && !t.damageMult) return true; // will not re-apply while it is up
  return false;
}

export function loadoutEconomy(state: GameState, stats: CombatStats): LoadoutEconomy {
  const path = PATHS[state.player.activePath];
  const attacksPerMin = stats.attackIntervalSec > 0 ? 60 / stats.attackIntervalSec : 0;

  const resourceIncomePerMin = (path.resourceRegenPerSec ?? 0) * 60 + (path.basicGain ?? 0) * attacksPerMin;
  const qiIncomePerMin = stats.qiRegen * 60;

  let resourceLeft = resourceIncomePerMin;
  let qiLeft = qiIncomePerMin;
  let resourceDemandPerMin = 0;
  let qiDemandPerMin = 0;
  let firstStarved = -1;

  const slots: SlotEconomy[] = state.player.loadout.map((id, slot) => {
    const t = id ? TECHNIQUES[id] : undefined;
    if (!t) {
      return {
        slot, technique: null, cooldownSec: 0, qiPerMin: 0, resourcePerMin: 0,
        flagsPerMin: null, starvedOfResource: false, starvedOfQi: false, conditional: false,
      };
    }

    const tier = masteryTier(state, t.id);
    const cooldownSec = t.cooldownSec * masteryCooldownMult(tier);
    const costMult = masteryCostMult(tier);
    const perMin = (cost: number) => (cooldownSec > 0 ? (cost / cooldownSec) * 60 : 0);

    // A finisher that spends the whole pool is not a steady drain of a fixed number; what it
    // actually needs is half a pool saved up, which is what the engine gates it on.
    const resourceCost =
      t.resourceCost === 'all' ? path.resourceMax / 2 : typeof t.resourceCost === 'number' ? t.resourceCost * costMult : 0;

    const qiPerMin = perMin(t.qiCost * costMult);
    const resourcePerMin = perMin(resourceCost);
    const conditional = isConditional(t);

    // Only steady demand competes for the budget; a heal that waits for low health is not
    // standing between the slot below it and its resource.
    const starvedOfResource = !conditional && resourcePerMin > 0 && resourcePerMin > resourceLeft + 1e-9;
    const starvedOfQi = !conditional && qiPerMin > 0 && qiPerMin > qiLeft + 1e-9;

    if (!conditional) {
      resourceDemandPerMin += resourcePerMin;
      qiDemandPerMin += qiPerMin;
      resourceLeft = Math.max(0, resourceLeft - resourcePerMin);
      qiLeft = Math.max(0, qiLeft - qiPerMin);
    }
    if ((starvedOfResource || starvedOfQi) && firstStarved === -1) firstStarved = slot;

    return {
      slot, technique: t, cooldownSec, qiPerMin, resourcePerMin,
      flagsPerMin: t.flagCost ? { itemId: t.flagCost.itemId, qty: perMin(t.flagCost.qty) } : null,
      starvedOfResource, starvedOfQi, conditional,
    };
  });

  return {
    resourceName: path.resourceName,
    resourceIncomePerMin,
    resourceDemandPerMin,
    qiIncomePerMin,
    qiDemandPerMin,
    slots,
    firstStarved,
  };
}
