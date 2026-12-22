import { andList } from '../engine/numText';
import { TECHNIQUES } from '../data/combat';
import { FORMATIONS } from '../data/formations';
import { ITEMS } from '../data/items';
import { MANUALS } from '../data/manuals';
import { PUPPET_BY_ITEM } from '../data/puppets';
import { SKILLS } from '../data/skills';
import { realmTitle } from '../data/realms';
import type { Modifier } from '../data/types';
import { setOf } from '../engine/systems/equipSets';
import { scrollKindLead } from '../engine/systems/foundationsScrolls'; // the Foundations audit, 8 Dec 2026
import { describeModifier, duration, fmt } from './format';

const list = (mods: Modifier[]) => mods.map((m) => describeModifier(m.key, m.value)).join(', ');

/**
 * What an item does, in plain lines, at its face value (flawzz: more on items, in the codex and on the
 * sects' shelves): a card said where a thing came from, and not what it was for. Used by the hover
 * card, the codex and the shelves. What a pill does for you today, with toxicity and resistance
 * counted, is pillEffects.ts.
 */
export function itemStatLines(id: string): string[] {
  const def = ITEMS[id];
  if (!def) return [];
  const out: string[] = [];
  if (def.equip) {
    if (def.equip.modifiers.length) out.push(list(def.equip.modifiers));
    if (def.equip.attackSpeedSec) out.push(`Attack speed ${def.equip.attackSpeedSec}s`);
    out.push(`Requires ${realmTitle(def.equip.realmReq)}`);
    const set = setOf(id);
    if (set) {
      out.push(`${set.name} set, two pieces: ${list(set.two)}`);
      out.push(`All three: ${list(set.three)}`);
    }
  }
  const pill = def.pill;
  if (pill) {
    if (pill.cultivation) out.push('Gives qi, more at each realm');
    if (pill.heal) out.push(`Restores ${fmt(pill.heal)} vitality`);
    if (pill.breakthroughBonus) out.push(`+${Math.round(pill.breakthroughBonus * 100)}% breakthrough chance${pill.breakthroughRealm !== undefined ? ` into ${realmTitle(pill.breakthroughRealm)}` : ''}`);
    if (pill.breachBonus) out.push(`+${Math.round(pill.breachBonus * 100)}% to breach a Heavenly Gate`);
    if (pill.purity) out.push(`+${pill.purity} Qi Purity`);
    if (pill.stability) out.push(`+${pill.stability} stability`);
    if (pill.turbulence) out.push(pill.turbulence < 0 ? `Calms turbulence by ${-pill.turbulence}` : `+${pill.turbulence} turbulence`);
    if (pill.buff) out.push(`${pill.buff.name} for ${duration(pill.buff.durationSec)}: ${list(pill.buff.modifiers)}`);
    if (pill.lifespan) out.push(`Up to +${pill.lifespan} years of lifespan, less each time`);
    if (pill.rootPurity) out.push(`+${pill.rootPurity} purity to every spirit root`);
    if (pill.cleanse?.length) out.push(`Cures ${andList(pill.cleanse.map((c) => c.replace(/([A-Z])/g, ' $1').toLowerCase()))}`);
    if (pill.toxicity) out.push(`${pill.toxicity} toxicity`);
  }
  if (def.food) {
    out.push(`Heals ${fmt(def.food.heal)}`);
    if (def.food.buff) out.push(`${def.food.buff.name} for ${duration(def.food.buff.durationSec)}: ${list(def.food.buff.modifiers)}`);
  }
  if (def.tool) out.push(`Quality +${def.tool.quality} at the ${def.tool.kind}`);
  const t = def.talisman;
  if (t?.buff) out.push(`${t.buff.name} for ${duration(t.buff.durationSec)}: ${list(t.buff.modifiers)}`);
  if (t?.combat?.kind === 'attack') out.push(`A blow of ${t.combat.mult}× your attack, every ${t.combat.cooldownSec}s`);
  if (t?.combat?.kind === 'shield') out.push(`Below ${Math.round(t.combat.hpBelowPct)}% vitality, for ${duration(t.combat.durationSec)}: ${list(t.combat.modifiers)}`);
  if (t?.combat?.kind === 'escape') out.push('Gets you out of a fight');
  if (def.formation && FORMATIONS[def.formation]) {
    const f = FORMATIONS[def.formation];
    out.push(`While set: ${list(f.modifiers)}`);
    out.push(`Burns ${fmt(f.upkeepPerHour)} spirit stones an hour`);
  }
  // A puppet said what it looked like and not what it did: nothing gave its bonuses, its blow or its
  // pace until it was built and set in a slot (a review, 2026-11-29).
  const puppet = PUPPET_BY_ITEM[id];
  if (puppet?.kind === 'combat') {
    if (puppet.modifiers?.length) out.push(`While it fights beside you: ${list(puppet.modifiers)}`);
    out.push(`Strikes for ${Math.round((puppet.combatPower ?? 0) * 100)}% of your attack every 2.5 s`);
  }
  if (puppet?.kind === 'worker') {
    out.push(`Works at ${Math.round((puppet.speed ?? 0) * 100)}% speed`);
    if (puppet.skills?.length) out.push(`Can work at: ${puppet.skills.map((k) => SKILLS[k].name).join(', ')}`);
    if (puppet.modifiers?.length) out.push(`While it works: ${list(puppet.modifiers)}`);
  }
  if (def.daoCatalyst) out.push(`+${Math.round(def.daoCatalyst.bonus * 100)}% to a Dao breakthrough`);
  // What reading it does, first (the Foundations audit, 8 Dec 2026): a combat art or a meditation rate.
  const lead = scrollKindLead(id);
  if (lead) out.push(`${lead}.`);
  if (def.teaches?.kind === 'technique' && TECHNIQUES[def.teaches.id]) {
    const art = TECHNIQUES[def.teaches.id];
    out.push(`Teaches ${art.name}: ${art.description}`);
  }
  if (def.teaches?.kind === 'manual' && MANUALS[def.teaches.id]) {
    const m = MANUALS[def.teaches.id];
    out.push(`Teaches ${m.name}${m.modifiers?.length ? `: ${list(m.modifiers)}` : ''}`);
  }
  return out;
}
