import { an, sentence } from '../engine/numText';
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
export const FLOW_GUARD_SEC = 5;
export const BURN_SEC = 6;
export const BURN_STACKS = 6;
export const SLOW_STACKS = 3;
export const DEATH_STACKS = 10;
export const SABER_PAUSE_SEC = 8;
export const CHAOS_SEC = 30;
export const LIFE_COOLDOWN_SEC = 1800;
export const PAINTING_SEC = 120;
export const STORM_ATTACK_MAX_PCT = 30;
/** The Only Moment holds for this many strikes against each foe. */
export const BOW_STRIKES = 3;
/** The Wall (Shield's Unity) halves the first hit from each foe, at most once in this many seconds of fighting. */
export const WALL_SEC = 12;
/** The share of that hit The Wall takes (all of it was still worth four times a Dao on the puppeteer, 2026-12-10). */
export const WALL_SHARE = 0.5;
/** Through and Through (Spear's Unity): a share of the foe's health, up to this many times your attack (1× was still worth three times a Dao, 2026-12-10). */
export const SPEAR_UNITY_HP_SHARE = 0.05;
export const SPEAR_UNITY_ATTACK_CAP = 0.5;
/** The share of armour The Straightest Line's strike goes through (all of it was worth three times a Dao, 2026-12-10). */
export const SPEAR_PIERCE = 0.5;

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
  combat('fire', 'Lingering Burn', [10, 17, 25], (v) => `Your strikes set a burn: ${v}% of your attack over ${BURN_SEC} seconds, up to ${BURN_STACKS} burns at once.`),
  combat('water', 'Flow Around', [33, 40, 50], (v, x) => `The first hit from each foe is cut by ${v}%, and for ${FLOW_GUARD_SEC} seconds after it you take ${x}% less.`, [10, 15, 20]),
  combat('earth', 'Rooted', [10, 15, 20], (v) => `After ${ROOTED_AFTER_SEC} seconds of fighting you take ${v}% less, until you are knocked below half health.`),
  combat('metal', 'Severing Edge', [10, 15, 20], (v) => `Your blows ignore ${v}% of the enemy's defence.`),
  combat('lightning', 'Forked Strike', [30, 40, 50], (v, x) => `A crit jumps for ${v}% of its damage again, and you have +${x}% tribulation resistance.`, [5, 8, 12]),
  combat('ice', 'Slowing Cold', [5, 7, 10], (v) => `Each plain strike delays the enemy's next attack by ${v}% of its time, up to ${SLOW_STACKS} times.`),
  combat('mist', 'Half-There', [4, 6, 8], (v) => `A ${v}% chance that any hit misses you, even a sure one.`),
  combat('crystal', 'See Through', [5, 8, 12], (v) => `Blows of an element the enemy is weak to, or of one of your root's elements, do ${v}% more.`),
  combat('darkness', 'Before It Was Shown', [50, 65, 80], (v) => `Your first strike against each foe does ${v}% more damage.`),
  // Conceptual
  combat('life', 'The Door Held Open', [10, 15, 20], (v) => `Once per ${LIFE_COOLDOWN_SEC / 60} minutes of fighting, a fatal blow leaves you at ${v}% health instead.`),
  combat('death', 'The Other Door', [1, 1.5, 2], (v) => `Each kill adds ${v}% to your plain strikes, up to ${DEATH_STACKS} kills, until you stop fighting.`),
  combat('karma', 'The Thread Pulled', [15, 22, 30], (v) => `A foe that strikes you takes ${v}% of the blow back.`),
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
  combat('saber', 'All the Weight', [100, 150, 200], (v) => `Once every ${SABER_PAUSE_SEC} seconds, your next strike lands with all its weight: ${v}% more damage.`),
  combat('spear', 'The Straightest Line', [5, 4, 3], (v) => `Every ${v === 3 ? 'third' : v === 4 ? 'fourth' : 'fifth'} plain strike ignores ${SPEAR_PIERCE * 100}% of the enemy's armour.`),
  combat('bow', 'The Only Moment', [40, 55, 70], (v, x) => `Your first ${BOW_STRIKES} strikes against each foe have +${v}% crit chance and +${x}% crit damage.`, [25, 35, 50]),
  combat('whip', 'The Crack at the End', [20, 30, 40], (v) => `When a plain strike crits, your next comes ${v}% of its time sooner.`),
  combat('fan', 'A Breath of Air', [2, 3, 4], (v) => `Each blow that misses you gives back ${v}% of your qi.`),
  combat('staff', 'A Firm Stand', [25, 35, 50], (v) => `When hit, ${an(`${v}%`)} chance to answer at once with a strike.`),
  combat('fist', 'Nothing Between', [20, 30, 40], (v) => `+${v}% attack while your hand is empty or holds a fist weapon.`),
  combat('palm', 'Strikes Inward', [4, 6, 8], (v) => `Each blow also sends ${v}% of your attack to the soul, past all armour.`),
  combat('shield', 'So Others Need Not', [5, 8, 12], (v) => `While a beast or puppet fights beside you, you take ${v}% less.`),
  combat('poison', 'How Little', [5, 8, 10], (v) => `Your plain strikes add venom to the enemy, on any path, up to ${v} stacks.`),
  combat('soul', 'What Looks Out', [10, 18, 25], (v, x) => `Your soul blows do ${v}% more, and soul blows against you do ${x}% less.`, [10, 15, 20]),
  combat('blood', 'The River Inside', [3, 5, 7], (v, x) => `+${x}% lifesteal, and in a fight you also heal ${v}% of your lifesteal as a share of your health each second.`, [2, 3, 4]),
  combat('music', 'A Note Held True', [25, 35, 50], (v) => `Your beasts and puppets strike ${v}% faster.`),
  combat('painting', 'The Mountain Moves', [30, 45, 60], (v) => `The strongest beast you have killed this life is painted beside you for ${PAINTING_SEC / 60} minutes, once each in-game day (four real minutes), striking for ${v}% of your attack.`),
];

const utility = (dao: DaoId, name: string, values: DaoTiers, says: DaoAbilityDef['says'], extra?: DaoTiers): DaoAbilityDef => ({ dao, slot: 'utility', name, values, extra, says });

/** How much of its limit The Wheel keeps of what is left, for each life lived. */
export const SAMSARA_KEEP_PER_LIFE = 0.85;
/** Below this realm, Where Roads Begin still carries you. */
export const ORIGIN_UNTIL_REALM = 2;
export const SUN_HOURS: [number, number] = [6, 12];
export const MOON_HOURS: [number, number] = [18, 24];

DAO_ABILITIES.push(
  // Elemental
  utility('wood', 'Regrowth', [10, 15, 20], (v) => `A ${v}% chance that a harvested plot grows back by itself, with no seed.`),
  utility('wind', 'Tailwind', [20, 25, 30], (v) => `Roads between towns take ${v}% less time.`),
  utility('snow', 'Covered Tracks', [40, 60, 75], (v) => `Ambushes on the road and after the auction come ${v}% less often.`),
  utility('cloud', 'Carry the Sky', [10, 15, 20], (v) => `+${v}% chance of loot from what you kill.`),
  utility('rain', 'What Falls Gives', [25, 40, 60], (v) => `Your crops grow ${v}% faster.`),
  utility('stone', 'A Thousand Years', [25, 40, 60], (v) => `Breaking a seclusion term early keeps ${v}% more of what you have served.`),
  utility('sand', 'Every Grain', [15, 25, 40], (v) => `Rare finds when gathering come ${v}% more often.`),
  utility('magma', 'The Earth\'s Blood', [15, 25, 35], (v) => `Refining gear costs ${v}% fewer spirit stones.`),
  utility('light', 'What Shows', [25, 40, 60], (v) => `Treasure leads cost ${v}% less.`),
  // Conceptual
  utility('creation', 'Something New', [8, 12, 18], (v) => `${sentence(an(`${v}%`))} chance that a graded craft comes out a grade higher.`),
  utility('destruction', 'To Unmake', [25, 40, 60], (v) => `The market pays ${v}% more for gear you sell.`),
  utility('fate', 'Knotted Thread', [1, 1, 2], (v) => `${v === 1 ? 'Once' : 'Twice'} a day, a failed check in an opportunity passes instead.`),
  utility('fortune', 'Ready for It', [15, 25, 40], (v) => `Opportunities come ${v}% more often.`),
  utility('order', 'A Place for Everything', [10, 15, 20], (v) => `While your queue runs, its crafts go ${v}% faster.`),
  utility('truth', 'What Is So', [50, 75, 100], (v) => `Traps in secret realms hurt ${v}% less.`),
  utility('dream', 'The Other Life', [10, 15, 20], (v) => `While you are away, you learn Dao insight at ${v}% of the pace of contemplation.`),
  utility('wisdom', 'Knowing What to Do', [25, 40, 60], (v) => `Your lessons take a disciple ${v}% further.`),
  utility('emotion', 'What Moves the Heart', [25, 40, 60], (v) => `Your bond with your Dao companion grows ${v}% faster.`),
  utility('desire', 'What Wanting Makes', [15, 25, 35], (v) => `Rivals at auction want each lot ${v}% less, and give up sooner.`),
  utility('freedom', 'No Master', [25, 30, 35], (v) => `A gathering job of your choice runs beside whatever you are doing, at ${v}% of its speed.`),
  utility('oblivion', 'Cannot Be Hurt', [25, 50, 75], (v, x) => `Injuries heal ${v}% faster, and +${x} resistance to the heart demon.`, [10, 15, 25]),
  utility('eternity', 'What Does Not End', [25, 40, 50], (v) => `What pills and readings of the stars give you lasts ${v}% longer.`),
  utility('samsara', 'The Wheel', [10, 15, 20], (v) => `Every life you have lived adds to your cultivation speed, less each time, up to +${v}%. Works from birth once this Dao has reached Dao Seed in any life.`),
  // Cosmological
  utility('heaven', 'The Law Above', [1, 2, 3], (v) => `Your tribulations have ${v} ${v === 1 ? 'bolt' : 'bolts'} fewer.`),
  utility('origin', 'Where Roads Begin', [25, 40, 60], (v) => `+${v}% cultivation speed until Foundation Establishment. Works from birth once this Dao has reached Dao Seed in any life.`),
  utility('time', 'The River\'s Bank', [5, 10, 15], (v) => `The game's waits run ${v}% faster: crafting, crops, incubators and seclusion terms.`),
  utility('space', 'Distance Is a Habit', [50, 60, 70], (v) => `Teleporting costs ${v}% less.`),
  utility('spacetime', 'River and Banks', [30, 45, 60], (v) => `Once a day, step ${v} minutes ahead on the wait with the most left: an egg, or else a crop.`),
  utility('void', 'Not Nothing', [1, 1, 2], (v) => `${v} more ${v === 1 ? 'Void Rift opens' : 'Void Rifts open'} each day.`),
  utility('yin', 'The Receiving', [10, 15, 25], (v) => `+${v}% stability, and turbulence settles ${v}% faster.`),
  utility('sun', 'Lights Every Other', [5, 8, 12], (v) => `From ${SUN_HOURS[0]} in the morning to noon by your own clock, +${v}% to cultivation, attack and skill speed.`),
  utility('moon', 'Rules the Tides', [10, 15, 25], (v) => `From ${MOON_HOURS[0] - 12} in the evening to midnight by your own clock, +${v}% cultivation speed.`),
  utility('star', 'Ten Thousand Lamps', [25, 50, 75], (v) => `Star Fragments come ${v}% more often.`),
  utility('constellation', 'What They Mean', [10, 20, 30], (v) => `A reading of the stars costs ${v}% fewer threads.`),
  utility('celestialCycle', 'The Wheel of Heaven', [50, 75, 100], (v) => `What the hour and the season add to your gathering is ${v}% more.`),
  utility('world', 'Held Whole', [5, 10, 15], (v) => `Your worlds in the Three Thousand are tended ${v}% faster, and your universe takes shape ${v}% faster.`),
  utility('astral', 'Between the Stars', [10, 20, 30], (v) => `Your soul is nurtured ${v}% faster.`),
  // Specialized
  utility('alchemy', 'True to All of Them', [5, 8, 12], (v) => `A ${v}% chance that a pill comes out as two.`),
  utility('forging', 'Beaten Into One', [5, 8, 12], (v, x) => `+${v}% chance to refine gear, and ${an(`${x}%`)} chance that a failure at a high level holds where it was.`, [25, 40, 60]),
  utility('formation', 'Arranged', [10, 15, 25], (v) => `Your sect's gate is ${v}% stronger.`),
  utility('talisman', 'Holds a Storm', [10, 15, 25], (v) => `A ${v}% chance that a talisman on your belt is not used up.`),
  utility('medicine', 'How Much', [10, 20, 30], (v) => `Pills give ${v}% less toxicity.`),
  utility('beastTaming', 'Two Minds', [25, 40, 60], (v) => `What you feed your beasts gives ${v}% more experience.`),
  utility('puppet', 'A Borrowed Will', [1, 1, 2], (v) => `${v} more ${v === 1 ? 'puppet' : 'puppets'} at work, if you have built that many puppets.`),
  utility('gu', 'Kept and Fed', [25, 40, 50], (v) => `Your Gu eat ${v}% less, never below one.`),
  utility('strength', 'The Vessel', [20, 35, 50], (v) => `Tempering your body goes ${v}% faster. (It does not change a trial's odds.)`),
  utility('calligraphy', 'Means What It Says', [10, 15, 25], (v) => `+${v}% experience on your martial paths.`),
  utility('cooking', 'The Right Moment', [25, 40, 60], (v, x) => `Meals last ${v}% longer, and ${an(`${x}%`)} chance that a dish comes out as two.`, [5, 8, 12]),
);

export const DAO_ABILITY_BY_DAO: Partial<Record<DaoId, DaoAbilityDef>> = Object.fromEntries(DAO_ABILITIES.map((a) => [a.dao, a]));

/**
 * The shadow clone (stage 66, O_foR: "the shadow becomes a 10% clone"): the Dao of Darkness's own
 * reward, for those who walk it. From Earth Immortal, with Darkness at Dao Seed, your shadow stands up
 * and strikes beside you as an ally does (systems/allies.ts): a share of your attack, plain and sure,
 * on the allies' timer. It never crits, steals life, marks, chains or casts, and a kill it lands is
 * your kill, paid once; nothing it does can call up another shadow.
 */
export const SHADOW_CLONE_REALM = 9;
export const SHADOW_CLONE_POWER = 0.1;
/** What each realm past Earth Immortal adds, up to the most. */
export const SHADOW_CLONE_PER_REALM = 0.01;
export const SHADOW_CLONE_MAX = 0.2;
