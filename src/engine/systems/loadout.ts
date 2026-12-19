import { PATHS, TECHNIQUES } from '../../data/combat';
import type { TechniqueDef } from '../../data/types';
import type { CombatStats } from '../stats';
import type { GameState } from '../state';
import { masteryCooldownMult, masteryCostMult, masteryTier, techniqueQiCost } from './combat';
import { atUnity } from './daoAbilities';
// What a stalled slot is short of (the Foundations audit, 8 Dec 2026).
import { AMMO } from '../../data/ammo';
import { ITEMS } from '../../data/items';
import { ammoHeld } from './ammo';
import { activeCompanions } from './beasts';
import { resourceValue } from './combat';
import { itemCount } from './inventory';
import { voidQi } from './namedRoots';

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
  /** Why it is conditional, in the player's words, or null when it casts steadily. */
  conditionalWhy: string | null;
}

export interface LoadoutEconomy {
  resourceName: string;
  resourceIncomePerMin: number;
  resourceDemandPerMin: number;
  qiIncomePerMin: number;
  qiDemandPerMin: number;
  slots: SlotEconomy[];
  /** Yang at Unity: one cast in five across the whole belt costs no qi, and the qi figures already count it. */
  fifthCastFree: boolean;
  /** The first slot that cannot be paid for, or -1 when the belt is affordable. */
  firstStarved: number;
}

/** A technique that only fires in a particular situation, so it is not a steady drain. */
function conditionalWhy(state: GameState, t: TechniqueDef): string | null {
  const rule = state.player.artRules?.[t.id];
  if (rule && rule.when !== 'always') {
    const v = rule.value ?? 0;
    switch (rule.when) {
      case 'bosses': return 'your rule: bosses only';
      case 'hpBelow': return `your rule: only below ${v}% health`;
      case 'qiAbove': return `your rule: only above ${v}% qi`;
      case 'stacks': return `your rule: only with ${v} or more stacks`;
      case 'windup': return 'your rule: as the foe gathers for its blow';
      case 'finisher': return 'your rule: just before a finisher';
    }
  }
  if (t.healPctMaxHp && !t.damageMult && rule?.when !== 'always') return 'only in the right moment'; // a heal waits for you to be hurt
  if (t.detonatePerStack) return 'only in the right moment'; // waits for stacks
  if (t.chainDamagePerLink) return 'only in the right moment'; // waits for a chain
  if (t.buff && !t.damageMult) return 'only in the right moment'; // will not re-apply while it is up
  return null;
}

export function loadoutEconomy(state: GameState, stats: CombatStats): LoadoutEconomy {
  const path = PATHS[state.player.activePath];
  const attacksPerMin = stats.attackIntervalSec > 0 ? 60 / stats.attackIntervalSec : 0;

  // Steady arts that give the resource back (Cloud-Piercing Thrust's Sword Intent) count at their cast rate.
  let artGainPerMin = 0;
  for (const id of state.player.loadout) {
    const t = id ? TECHNIQUES[id] : undefined;
    if (!t?.resourceGain || conditionalWhy(state, t) !== null) continue;
    const cd = t.cooldownSec * masteryCooldownMult(masteryTier(state, t.id));
    if (cd > 0) artGainPerMin += (t.resourceGain / cd) * 60;
  }
  const resourceIncomePerMin = (path.resourceRegenPerSec ?? 0) * 60 + (path.basicGain ?? 0) * attacksPerMin + artGainPerMin;
  const qiIncomePerMin = stats.qiRegen * 60;

  let resourceLeft = resourceIncomePerMin;
  let qiLeft = qiIncomePerMin;
  let resourceDemandPerMin = 0;
  let qiDemandPerMin = 0;
  let firstStarved = -1;
  // One cast in five, whichever art it is, costs no qi: spread over the belt, that is a fifth off every art.
  const fifthCastFree = atUnity(state, 'yang');
  const fifthShare = fifthCastFree ? 0.8 : 1;

  const slots: SlotEconomy[] = state.player.loadout.map((id, slot) => {
    const t = id ? TECHNIQUES[id] : undefined;
    if (!t) {
      return {
        slot, technique: null, cooldownSec: 0, qiPerMin: 0, resourcePerMin: 0,
        flagsPerMin: null, starvedOfResource: false, starvedOfQi: false, conditional: false, conditionalWhy: null,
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

    const qiPerMin = perMin(techniqueQiCost(state, t) * fifthShare);
    const resourcePerMin = perMin(resourceCost);
    const why = conditionalWhy(state, t);
    const conditional = why !== null;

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
      starvedOfResource, starvedOfQi, conditional, conditionalWhy: why,
    };
  });

  return {
    resourceName: path.resourceName,
    resourceIncomePerMin,
    resourceDemandPerMin,
    qiIncomePerMin,
    qiDemandPerMin,
    slots,
    fifthCastFree,
    firstStarved,
  };
}

/**
 * What a belted art is waiting on right now, in one line, or null when nothing it pays is short
 * (the Foundations audit, 8 Dec 2026). The same checks combat makes before a cast (combat.ts,
 * techniqueReady), each with its figure: "Waiting: needs 40 qi, you have 12". The path's own
 * resource is only judged in a fight, where it is built; out of one it is always empty.
 */
export function beltSlotShortfall(state: GameState, t: TechniqueDef): string | null {
  const qiCost = techniqueQiCost(state, t);
  const qiHave = state.player.qi + voidQi(state);
  if (qiCost > 0 && qiHave < qiCost) return `Waiting: needs ${Math.ceil(qiCost)} qi, you have ${Math.floor(qiHave)}.`;
  if (t.ammo) {
    const held = ammoHeld(state, t.path);
    const names = AMMO[t.path];
    if (held < t.ammo) return held === 0 ? `Waiting: no ${names?.many ?? 'ammunition'} left.` : `Waiting: needs ${t.ammo} ${names?.many ?? 'ammunition'}, you have ${held}.`;
  }
  if (t.flagCost) {
    const held = itemCount(state, t.flagCost.itemId);
    const name = ITEMS[t.flagCost.itemId]?.name ?? t.flagCost.itemId;
    if (held < t.flagCost.qty) return held === 0 ? `Waiting: no ${name} left.` : `Waiting: needs ${t.flagCost.qty} ${name}, you have ${held}.`;
  }
  if (t.beastArt && activeCompanions(state).length === 0) return 'Waiting: no beast at your side.';
  if (state.combat && t.resourceCost !== undefined) {
    const path = PATHS[t.sixPath ? state.player.activePath : t.path];
    const need = t.resourceCost === 'all' ? path.resourceMax / 2 : t.resourceCost * masteryCostMult(masteryTier(state, t.id));
    const have = resourceValue(state);
    if (have < need) return `Waiting: needs ${Math.ceil(need)} ${path.resourceName}, you have ${Math.floor(have)}.`;
  }
  return null;
}
