import type { DaoId } from './daos';
import type { Modifier } from './types';

/**
 * Dao abilities (docs/DAO-ABILITY-IDEAS.md): a Dao at Dao Seed gives an ability of its own, Dao Intent
 * and Dao Domain strengthen it, and it works only while it sits in a slot. All the numbers are here;
 * the working is in systems/daoAbilities.ts and at the moments in systems/combat.ts that read them.
 */

export type DaoAbilitySlot = 'combat' | 'utility';

/** The value at Dao Seed, Dao Intent, and Dao Domain and past it. */
export type DaoTiers = [number, number, number];

export interface DaoAbilityDef {
  dao: DaoId;
  slot: DaoAbilitySlot;
  name: string;
  values: DaoTiers;
  /** A second number, for an ability that has two. */
  extra?: DaoTiers;
  says: (value: number, extra: number) => string;
}

/** The Dao level an ability wakes at: Dao Seed. */
export const ABILITY_LEVEL = 6;

/** Slots of each kind by realm: one at your first Dao Seed, two at Earth Immortal, three at Dao Ancestor. */
export const ABILITY_SLOT_REALMS = [0, 9, 17];
export const ABILITY_SLOTS_MAX = ABILITY_SLOT_REALMS.length;

/** Below this share of your health, Rooted lets go. */
export const ROOTED_HOLD_SHARE = 0.5;
export const ROOTED_AFTER_SEC = 10;
/** A hit this share of your health is a big one, to Flow Around. */
export const BIG_HIT_SHARE = 0.15;
export const FLOW_GUARD_SEC = 5;
export const BURN_SEC = 6;
export const BURN_STACKS = 6;
export const SLOW_STACKS = 3;
export const DEATH_STACKS = 10;
export const SABER_PAUSE_SEC = 8;
export const CHAOS_SEC = 30;
export const LIFE_COOLDOWN_SEC = 1800;
export const PAINTING_SEC = 300;
export const STORM_ATTACK_MAX_PCT = 30;

/** Before the Places: a set list, so that it can be strong and still be tested. */
export const CHAOS_EFFECTS: { name: string; modifier: Modifier }[] = [
  { name: 'The edge', modifier: { key: 'attackPct', value: 15 } },
  { name: 'The opening', modifier: { key: 'critChancePct', value: 8 } },
  { name: 'The quick hand', modifier: { key: 'attackSpeedPct', value: 10 } },
  { name: 'The long breath', modifier: { key: 'maxHpPct', value: 20 } },
  { name: 'The mended wound', modifier: { key: 'hpRegenPct', value: 30 } },
  { name: 'The full sea', modifier: { key: 'qiRegenPct', value: 30 } },
];

const combat = (dao: DaoId, name: string, values: DaoTiers, says: DaoAbilityDef['says'], extra?: DaoTiers): DaoAbilityDef => ({ dao, slot: 'combat', name, values, extra, says });

export const DAO_ABILITIES: DaoAbilityDef[] = [
  // Elemental
  combat('fire', 'Lingering Burn', [15, 25, 35], (v) => `Your strikes set a burn: ${v}% of your attack over ${BURN_SEC} seconds, up to ${BURN_STACKS} burns at once.`),
  combat('water', 'Flow Around', [33, 40, 50], (v, x) => `The first big hit from each foe is cut by ${v}%, and for ${FLOW_GUARD_SEC} seconds after it you take ${x}% less.`, [10, 15, 20]),
  combat('earth', 'Rooted', [10, 15, 20], (v) => `After ${ROOTED_AFTER_SEC} seconds of fighting you take ${v}% less, until you are knocked below half health.`),
  combat('metal', 'Severing Edge', [10, 15, 20], (v) => `Your blows ignore ${v}% of the enemy's defence.`),
  combat('lightning', 'Forked Strike', [30, 40, 50], (v, x) => `A crit jumps for ${v}% of its damage again, and you have +${x}% tribulation resistance.`, [5, 8, 12]),
  combat('ice', 'Slowing Cold', [3, 4, 5], (v) => `Each hit delays the enemy's next attack by ${v}% of its time, up to ${SLOW_STACKS} times.`),
  combat('mist', 'Half-There', [4, 6, 8], (v) => `A ${v}% chance that any hit misses you, even a sure one.`),
  combat('crystal', 'See Through', [5, 8, 12], (v) => `Blows of an element the enemy is weak to do ${v}% more.`),
  combat('darkness', 'Before It Was Shown', [50, 65, 80], (v) => `Your first strike against each foe does ${v}% more damage.`),
  // Conceptual
  combat('life', 'The Door Held Open', [10, 15, 20], (v) => `Once per ${LIFE_COOLDOWN_SEC / 60} minutes of fighting, a fatal blow leaves you at ${v}% health instead.`),
  combat('death', 'The Other Door', [1, 1.5, 2], (v) => `Each kill adds ${v}% damage, up to ${DEATH_STACKS} kills, until you stop fighting.`),
  combat('karma', 'The Thread Pulled', [8, 12, 16], (v) => `A foe that strikes you takes ${v}% of the blow back.`),
  combat('balance', 'Neither Side', [20, 35, 50], (v) => `Your weakest defence (physical, qi or soul) closes ${v}% of the gap to the average of the three.`),
  combat('chaos', 'Before the Places', [100, 125, 150], (v) => `Every ${CHAOS_SEC} seconds of fighting, one of six effects at ${v}% strength: attack, crit chance, attack speed, health, health regeneration or qi regeneration.`),
  combat('illusion', 'Be Believed', [60, 45, 30], (v) => `An image takes one hit for you, then needs ${v} seconds of fighting to form again.`),
  // Cosmological
  combat('primordial', 'Before Told Apart', [1, 4, 8], (v) => `A plain strike uses whichever of your root's elements strikes hardest, and does ${v}% more.`),
  combat('infinity', 'More, Always', [2, 3, 4], (v) => `Burn, slow, venom and The Other Door each hold ${v} more stacks.`),
  combat('yang', 'The Giving', [8, 12, 16], (v) => `Your techniques cost ${v}% less qi.`),
  combat('taiji', 'Each the Other\'s Root', [0.3, 0.5, 0.7], (v) => `With Yin and Yang both at Dao Seed, whichever of your qi and health is lower refills by ${v}% a second in a fight.`),
  combat('gravity', 'Holds Everything', [10, 15, 20], (v, x) => `Enemies lose ${v}% of their evasion, and bosses ${x}%.`, [20, 30, 40]),
  combat('tribulation', 'Taken In', [0.5, 0.75, 1], (v) => `Each bolt you came through in your last storm adds ${v}% attack, up to +${STORM_ATTACK_MAX_PCT}%, until the next storm.`),
  // Specialized
  combat('sword', 'One Edge', [25, 40, 60], (v) => `On the Sword path, sword intent starts each foe at ${v}% at least.`),
  combat('saber', 'All the Weight', [100, 150, 200], (v) => `A strike after ${SABER_PAUSE_SEC} seconds without one of these does ${v}% more damage.`),
  combat('spear', 'The Straightest Line', [5, 4, 3], (v) => `Every ${v === 3 ? 'third' : v === 4 ? 'fourth' : 'fifth'} plain strike ignores all armour.`),
  combat('bow', 'The Only Moment', [40, 55, 70], (v, x) => `Your first strike against each foe has +${v}% crit chance and +${x}% crit damage.`, [25, 35, 50]),
  combat('staff', 'A Firm Stand', [10, 15, 20], (v) => `When hit, a ${v}% chance to answer at once with a strike.`),
  combat('fist', 'Nothing Between', [20, 30, 40], (v) => `+${v}% attack while you hold no weapon.`),
  combat('palm', 'Strikes Inward', [6, 9, 12], (v) => `Each blow also sends ${v}% of your attack to the soul, past all armour.`),
  combat('shield', 'So Others Need Not', [5, 8, 12], (v) => `While a beast or puppet fights beside you, you take ${v}% less.`),
  combat('poison', 'How Little', [5, 8, 10], (v) => `Your plain strikes add venom to the enemy, on any path, up to ${v} stacks.`),
  combat('soul', 'What Looks Out', [15, 25, 35], (v, x) => `Your soul blows do ${v}% more, and soul blows against you do ${x}% less.`, [10, 15, 20]),
  combat('blood', 'The River Inside', [3, 5, 7], (v) => `In a fight, you also heal ${v}% of your lifesteal as a share of your health each second.`),
  combat('music', 'A Note Held True', [10, 15, 20], (v) => `Your beasts and puppets strike ${v}% faster.`),
  combat('painting', 'The Mountain Moves', [50, 75, 100], (v) => `Once a day, the strongest beast you have killed this life is painted beside you for ${PAINTING_SEC / 60} minutes, striking for ${v}% of your attack.`),
];

export const DAO_ABILITY_BY_DAO: Partial<Record<DaoId, DaoAbilityDef>> = Object.fromEntries(DAO_ABILITIES.map((a) => [a.dao, a]));
