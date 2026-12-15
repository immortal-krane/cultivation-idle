import { MEND_PCT_PER_BEAST, SENT_STRIKES, TOGETHER_MULT } from '../engine/systems/combat';
import { MASTERY_TIERS, PATHS } from '../data/combat';
import { ITEMS } from '../data/items';
import type { TechniqueDef } from '../data/types';
import { describeModifier, duration } from './format';
import { masteredBuff, masteryCooldownMult } from '../engine/systems/combat';

const percent = (share: number) => `${Math.round(share * 100)}%`;
const seconds = (sec: number) => `${Number(sec.toFixed(1))}s`;

/**
 * What a technique does, in words, from its own numbers, so the card can never disagree with the fight.
 * `eff` is what its mastery multiplies its effect by. Players had only the flavour line to go on, and
 * asked what these even were (Laughterer).
 */
export function techniqueEffects(t: TechniqueDef, eff = 1): string[] {
  const path = PATHS[t.path];
  const out: string[] = [];
  if (t.damageMult) {
    const type = t.damageType ?? path.damageType;
    const hits = t.hits && t.hits > 1 ? `${t.hits} strikes, each for` : 'Strikes for';
    // With mastery, the plain figure too: the line above gives the art's own number, and a card saying
    // 560% over 829% read as two different arts (multi and Atyi, 2026-11-22).
    const plain = eff > 1.005 ? ` (${percent(t.damageMult)} before mastery)` : '';
    out.push(`${hits} ${percent(t.damageMult * eff)} of your attack${plain}, as ${type} damage.`);
  }
  if (t.cannotMiss) out.push('Cannot miss.');
  if (t.bossMult) out.push(`${percent(t.bossMult)} damage to bosses.`);
  // For poison the resource is the venom on the foe: a cost there is a wait, not a spend.
  if (path.resource === 'venom' && t.resourceCost) out.push(`Waits for ${t.resourceCost === 'all' ? Math.ceil(path.resourceMax / 2) : t.resourceCost} venom on the foe.`);
  else if (t.resourceCost === 'all') out.push(`Spends all your ${path.resourceName}, and needs at least ${Math.ceil(path.resourceMax / 2)}.`);
  else if (t.resourceCost) out.push(`Spends ${t.resourceCost} ${path.resourceName}.`);
  if (t.damagePerResource) out.push(`+${percent(t.damagePerResource * eff)} of your attack for each ${path.resourceName} spent.`);
  if (t.resourceGain) out.push(`Gives ${t.resourceGain} ${path.resourceName}.`);
  if (t.chainDamagePerLink) out.push(`Spends your element chain: +${percent(t.chainDamagePerLink * eff)} of your attack for each link.`);
  if (t.venomStacks) out.push(`Adds ${Math.round(t.venomStacks * eff)} venom to the foe.`);
  if (t.venomStacks && t.lingerSec) out.push(`The cloud hangs for ${seconds(t.lingerSec)}: each foe that appears in it starts with ${Math.round(t.venomStacks * eff)} venom.`);
  if (t.detonatePerStack)
    out.push(
      t.detonateKeeps
        ? `Bursts the venom on the foe: +${percent(t.detonatePerStack * eff)} of your attack for each stack, and ${percent(t.detonateKeeps)} of it stays.`
        : `Spends all the venom on the foe: +${percent(t.detonatePerStack * eff)} of your attack for each stack.`,
    );
  if (t.dot) out.push(`Burns for ${percent(t.dot.mult * eff)} of your attack a second, for ${seconds(t.dot.sec)}.`);
  if (t.stunSec) out.push(`Stuns the foe for ${seconds(t.stunSec)}.`);
  if (t.suppress) out.push(`The foe hits ${Math.round(t.suppress.pct * eff)}% softer for ${seconds(t.suppress.sec)}.`);
  if (t.shred) out.push(`The foe loses ${Math.round(t.shred.pct * eff)}% of its defence for ${seconds(t.shred.sec)}.`);
  if (t.healPctMaxHp) out.push(`Heals ${Math.round(t.healPctMaxHp * eff)}% of your health.`);
  // The whip's beast arts (roadmap stage 56).
  if (t.beastArt === 'send') out.push(`Each beast at your side strikes ${SENT_STRIKES === 2 ? 'twice' : `${SENT_STRIKES} times`} at once.`);
  if (t.beastArt === 'mend') out.push(`Heals ${Math.round(MEND_PCT_PER_BEAST * eff)}% of your health for each beast at your side.`);
  if (t.beastArt === 'together') out.push(`Each beast at your side lands with it, ${TOGETHER_MULT} times as hard as its own strike.`);
  if (t.beastArt) out.push('Waits for a beast at your side.');
  if (t.hpCostPct) out.push(`Costs ${t.hpCostPct}% of your health.`);
  if (t.buff) out.push(`For ${seconds(t.buff.durationSec)}: ${masteredBuff(t.buff.modifiers, eff).map((m) => describeModifier(m.key, m.value)).join(', ')}.`);
  if (t.flagCost) out.push(`Uses ${t.flagCost.qty}× ${ITEMS[t.flagCost.itemId]?.name ?? t.flagCost.itemId}.`);
  return out;
}

/**
 * Damage as a share of your attack for each second of cooldown, from the same numbers the card shows:
 * every strike counted, over the mastered cooldown, and over the base cooldown for "before mastery".
 * A finisher's extra per resource spent is left out: the card's base is what it shows. Null for an art
 * that deals no damage, or has no cooldown to divide by.
 * @param eff what mastery multiplies its effect by
 * @param cooldownMult what mastery multiplies its cooldown by
 */
export function damagePerSecond(t: TechniqueDef, eff = 1, cooldownMult = 1): { now: number; before: number } | null {
  if (!t.damageMult || t.cooldownSec <= 0) return null;
  const total = t.damageMult * (t.hits && t.hits > 1 ? t.hits : 1);
  return { now: (total * eff * 100) / (t.cooldownSec * cooldownMult), before: (total * 100) / t.cooldownSec };
}

/** The card's one line: "38% of your attack a second (28% before mastery)". Null when there is nothing to say. */
export function damagePerSecondLine(t: TechniqueDef, eff = 1, cooldownMult = 1): string | null {
  const d = damagePerSecond(t, eff, cooldownMult);
  if (!d) return null;
  const now = Math.round(d.now);
  const before = Math.round(d.before);
  return `${now}% of your attack a second${now !== before ? ` (${before}% before mastery)` : ''}`;
}

/**
 * How fast an art's mastery grows while it casts every cooldown: the share of the way to the next tier a
 * second, the figure before mastery shortened the cooldown, and the least time left. "Up to", since qi,
 * the path's resource and the slots above can all hold a cast back. Null once mastery is complete.
 * @param step what one cast adds (systems/disciplines.ts, masteryStep)
 */
export function masteryRateLine(t: TechniqueDef, uses: number, tier: number, step: number): string | null {
  const next = MASTERY_TIERS[tier + 1];
  if (!next || t.cooldownSec <= 0) return null;
  const span = next.uses - MASTERY_TIERS[tier].uses;
  const cooldown = t.cooldownSec * masteryCooldownMult(tier);
  const share = (sec: number) => `${Number(((step / sec / span) * 100).toPrecision(2))}%`;
  const before = tier > 0 ? ` (${share(t.cooldownSec)} before mastery)` : '';
  return `Mastery: up to ${share(cooldown)} a second toward ${next.name}${before}, at least ${duration(Math.ceil(((next.uses - uses) * cooldown) / step))} of casting left.`;
}
