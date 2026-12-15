import { MASTERY_TIERS } from '../data/combat';
import { SAINT_TURNS, SKIN_SOFTENS } from '../data/bodyRoad';
import { MARK_SEC, MARK_SEC_MINOR, REACTIONS } from '../data/moments';
import { BASE_ELEMENTS, ELEMENT_INFO, GENERATES, MASTERY_DAMAGE, MASTERY_RESIST, OVERCOMES } from '../data/roots';
import { damageReduction, elementMultiplier, hitChance, masteryCooldownMult, masteryCostMult, masteryEffectMult, realmSuppression } from '../engine/systems/combat';
import { CRIT_KNEE, CRIT_MULT } from '../engine/stats';
import type { DamageType } from '../data/types';
import { fmt } from './format';

// The Codex's "How it works" (players asked rather than dig through patch notes). Every number is asked
// of the game's own data and functions, so an entry cannot drift from the fight.

const pct = (share: number) => `${Math.round(share * 100)}%`;
const DEFENCE_NAMES: Record<DamageType, string> = { physical: 'Physical defence', qi: 'Qi shield', soul: 'Soul defence' };

/** @param found the reactions this player has set off: the others stay theirs to find, as on the Techniques tab */
export function mechanics(realm: number, defense: Record<DamageType, number>, found: string[]): { title: string; lines: string[] }[] {
  const cap = damageReduction(Number.MAX_VALUE, realm, true);
  const name = (e: (typeof BASE_ELEMENTS)[number]) => ELEMENT_INFO[e].name;
  return [
    {
      title: 'Defence and damage reduction',
      lines: [
        `Physical defence turns physical blows, Qi shield turns qi blows and Soul defence turns soul blows, ${pct(cap)} of a blow at most.`,
        ...(Object.keys(DEFENCE_NAMES) as DamageType[]).map((k) => `Your ${DEFENCE_NAMES[k]}, ${fmt(defense[k])}, turns ${pct(damageReduction(defense[k], realm, true))} of a blow at your realm.`),
        'The same defence turns less as your realm rises, and an art that strips defence cuts it first.',
        `Body cultivation: Skin Tempering softens the first physical blow of each fight by ${pct(SKIN_SOFTENS)}; the Saint Body takes ${pct(SAINT_TURNS)} less from qi and soul blows.`,
      ],
    },
    {
      title: 'Hitting, critical blows and realms',
      lines: [
        `Accuracy against evasion: equal, a strike lands ${pct(hitChance(100, 100))} of the time; twice the foe's evasion, ${pct(hitChance(200, 100))}; half of it, ${pct(hitChance(50, 100))}.`,
        `A critical blow deals ${pct(CRIT_MULT)} damage before bonuses. Critical chance past ${CRIT_KNEE}% counts half, and what still passes 100% becomes critical damage.`,
        `Each realm above your target adds ${pct(realmSuppression(1, 0) - 1)} damage, compounding, to ${pct(realmSuppression(99, 0) - 1)} at most. A foe above you gains the same against you.`,
      ],
    },
    {
      title: 'Elements',
      lines: [
        ...BASE_ELEMENTS.map(
          (e) => `${name(e)} blows: ${pct(elementMultiplier(e, OVERCOMES[e]))} damage against ${name(OVERCOMES[e])}, which it overcomes; ${pct(elementMultiplier(e, GENERATES[e]))} against ${name(GENERATES[e])}, which it feeds.`,
        ),
        `Fire against Wood does ${pct(elementMultiplier('fire', 'wood'))}.`,
        `Ice: ${pct(elementMultiplier('ice', 'wood'))} against Wood, ${pct(elementMultiplier('ice', 'fire'))} against Fire or Ice. Against Ice, Fire does ${pct(elementMultiplier('fire', 'ice'))} and Water ${pct(elementMultiplier('water', 'ice'))}.`,
        `Your root's own element: up to ${pct(MASTERY_DAMAGE)} more damage with it and ${pct(MASTERY_RESIST)} less from it, spread thinner over more elements.`,
      ],
    },
    {
      title: `Elemental reactions (${found.length} of ${REACTIONS.length} found)`,
      lines: [
        `An elemental blow leaves a mark on the foe for ${MARK_SEC} s (${MARK_SEC_MINOR} s from an art at ${MASTERY_TIERS[1].name}). The right element on that mark sets off a reaction and spends it.`,
        ...REACTIONS.filter((x) => found.includes(x.id)).map((x) => `${x.name}: ${x.line}`),
        ...(found.length < REACTIONS.length ? ['The rest are found by fighting. The Techniques tab gives a hint for each.'] : []),
      ],
    },
    {
      title: 'Art mastery',
      lines: [
        'Each cast of an art counts toward its mastery.',
        ...MASTERY_TIERS.slice(1).map((t, i) => {
          const tier = i + 1;
          const cost = masteryCostMult(tier);
          return `${t.name}, at ${t.uses.toLocaleString()} casts: effect +${pct(masteryEffectMult(tier) - 1)}, cooldown ${pct(1 - masteryCooldownMult(tier))} shorter${cost < 1 ? `, qi cost ${pct(1 - cost)} less` : ''}.`;
        }),
      ],
    },
  ];
}
